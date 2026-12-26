/* Consulta somente links públicos dos provedores explicitamente autorizados.
 * Nenhum cookie, cabeçalho de autenticação ou redirecionamento do visitante é repassado. */
const {parseLink,parsePage,convert}=require('../js/fenda-import-24.js');
const LIMIT=4*1024*1024;
async function readBounded(response){
 const length=Number(response.headers.get('content-length'));
 if(length>LIMIT)throw Error('A ficha é grande demais para consulta direta.');
 const reader=response.body?.getReader();if(!reader)throw Error('A resposta está vazia.');
 let used=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;used+=value.length;if(used>LIMIT){await reader.cancel();throw Error('A ficha é grande demais para consulta direta.')}chunks.push(Buffer.from(value))}}finally{reader.releaseLock()}
 return Buffer.concat(chunks).toString('utf8');
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store, private');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'Use POST.'});
 let link;
 try{const b=typeof req.body==='string'?JSON.parse(req.body):req.body;link=parseLink(b?.link)}catch(e){return res.status(400).json({error:e.message})}
 if(link.kind==='slot')return res.status(403).json({fallback:true,error:'Este endereço do César pertence à sessão do jogador. Abra a ficha e use a cópia assistida.'});
 const target=link.provider==='cesar'?'https://cesarop.com/api/ficha-compartilhada/'+encodeURIComponent(link.id):link.url;
 try{
  const signal=AbortSignal.timeout(9500);
  async function fetchPublic(url,headers){
   let response=await fetch(url,{method:'GET',redirect:'manual',signal,headers});
   if([301,302,303,307,308].includes(response.status)){
    const location=response.headers.get('location');await response.body?.cancel();
    // Só aceita a versão www ou sem www da mesma ficha pública. Nunca segue login ou outro domínio.
    let next;try{next=new URL(location,url)}catch{return null}
    const original=new URL(url),allowed=[original.hostname,'www.'+original.hostname.replace(/^www\./,'')];
    if(next.protocol!=='https:'||next.username||next.password||next.port||!allowed.includes(next.hostname)||next.pathname.replace(/\/$/,'')!==original.pathname.replace(/\/$/,'')||next.search!==original.search)return null;
    response=await fetch(next.href,{method:'GET',redirect:'manual',signal,headers});
   }
   return response;
  }
  const standard={Accept:link.provider==='cesar'?'application/json':'text/html, application/json'};
  const response=await fetchPublic(target,standard);
  if(!response||!response.ok){
   // O link de cópia pode ser desativado pelo proprietário. Não tente contornar o acesso.
   await response?.body?.cancel();
   const status=response?.status;
   return res.status(422).json({fallback:true,error:status===401||status===403?'A ficha requer acesso autorizado ou o servidor bloqueou a consulta. Abra sua ficha e use a transferência pela sessão.':status===404?'Ficha não encontrada. Confira o link ou abra a ficha na sua sessão.':'O site não disponibilizou a ficha por consulta direta. Use a transferência pela sessão.'})
  }
  let result;
  try{
   const type=response.headers.get('content-type')||'';
   if(!/json|text\/html/i.test(type)){await response.body?.cancel();throw Error('Formato de resposta inesperado.')}
   result=convert(link.provider,parsePage(await readBounded(response)));
  }catch(e){
   // Inertia oferece uma representação JSON da mesma página pública. Só tentamos depois de HTTP 200.
   if(link.provider!=='fichas')throw e;
   const alternate=await fetchPublic(target,{Accept:'text/html, application/xhtml+xml','X-Inertia':'true'});
   if(!alternate?.ok){await alternate?.body?.cancel();throw e}
   result=convert(link.provider,parsePage(await readBounded(alternate)));
  }
  return res.status(200).json({format:'fenda-link-24',...result});
 }catch(e){return res.status(422).json({fallback:true,error:'Não foi possível ler esse link diretamente. Abra a ficha original e use a cópia assistida.'})}
};

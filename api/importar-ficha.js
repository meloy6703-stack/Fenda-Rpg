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
  const response=await fetch(target,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(9500),headers:{Accept:link.provider==='cesar'?'application/json':'text/html, application/json'}});
  if(!response.ok){await response.body?.cancel();return res.status(422).json({fallback:true,error:'O site de origem não disponibilizou a ficha publicamente. Abra-a com sua conta autorizada e use a cópia assistida.'})}
  const type=response.headers.get('content-type')||'';
  if(!/json|text\/html/i.test(type)){await response.body?.cancel();throw Error('Formato de resposta inesperado.')}
  const raw=parsePage(await readBounded(response)),result=convert(link.provider,raw);
  return res.status(200).json({format:'fenda-link-24',...result});
 }catch(e){return res.status(422).json({fallback:true,error:'Não foi possível ler esse link diretamente. Abra a ficha original e use a cópia assistida.'})}
};

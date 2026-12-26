/* Only the FENDA tab can communicate with this content script. */
(() => {
 const origin='https://fenda-rpg-omega.vercel.app';
 if(location.origin!==origin)return;
 const post=data=>window.postMessage(data,origin);
 window.addEventListener('message',async e=>{
  if(e.source!==window||e.origin!==origin)return;
  const m=e.data;
  if(m?.type==='fenda-connector-ping28'){post({type:'fenda-connector-ready28',version:'1.0.0'});return}
  if(m?.type!=='fenda-connector-start28'||typeof m.request!=='string'||m.request.length>100)return;
  try{
   const result=await chrome.runtime.sendMessage({type:'import28',request:m.request,link:m.link});
   if(!result?.ok)post({type:'fenda-connector-status28',request:m.request,error:true,text:result?.error||'O conector não respondeu.'});
  }catch{post({type:'fenda-connector-status28',request:m.request,error:true,text:'Recarregue o FENDA após instalar ou atualizar a extensão.'})}
 });
 chrome.runtime.onMessage.addListener((m,sender)=>{
  if(sender.id!==chrome.runtime.id)return;
  if(['fenda-connector-status28','fenda-connector-result28'].includes(m?.type))post(m);
 });
 post({type:'fenda-connector-ready28',version:'1.0.0'});
})();

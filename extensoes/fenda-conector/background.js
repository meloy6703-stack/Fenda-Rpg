importScripts('converter.js','extract.js');
const api=globalThis.FendaImport24;
const FENDA='https://fenda-rpg-omega.vercel.app';
const PREFIX='fenda28:';
const MAX_AGE=15*60*1000;
const running=new Map();
const key=id=>PREFIX+id;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function jobFor(id){return (await chrome.storage.session.get(key(id)))[key(id)]}
async function send(job,m){
 try{await chrome.tabs.sendMessage(job.fendaTab,{request:job.request,...m})}catch{}
}
async function status(job,text,error=false){await send(job,{type:'fenda-connector-status28',text,error})}
async function current(job){
 const stored=await jobFor(job.sourceTab);
 return !!stored&&stored.request===job.request&&Date.now()-stored.at<MAX_AGE;
}
async function readSource(job){
 if(!await current(job)||running.get(job.sourceTab)===job.request)return;
 running.set(job.sourceTab,job.request);
 try{
  for(let attempt=0;attempt<4;attempt++){
   if(!await current(job))return;
   const tab=await chrome.tabs.get(job.sourceTab);
   let origin;try{origin=new URL(tab.url).origin}catch{}
   if(!api.matchesTransfer(job.link,origin,tab.url)){
    await status(job,'Entre na conta do site de origem e abra a ficha solicitada. Se necessário, volte ao FENDA e clique em Tentar novamente.',true);return
   }
   try{
    const target={tabId:job.sourceTab,frameIds:[0]};
    await chrome.scripting.executeScript({target,files:['converter.js']});
    let result;
    try{
     [{result}={}]=await chrome.scripting.executeScript({target,func:extractAuthorizedSheet,args:[job.link]});
     if(!result)throw Error('Ficha ainda não carregada.');
    }catch(e){
     const link=api.parseLink(job.link);if(link.provider!=='cesar'||link.kind!=='slot')throw e;
     // The fallback is limited to data already present in the opened César slot.
     if(!await current(job))return;
     await chrome.scripting.executeScript({target,world:'MAIN',files:['converter.js']});
     [{result}={}]=await chrome.scripting.executeScript({target,world:'MAIN',func:extractDisplayedCesarSlot,args:[job.link]});
     if(!result)throw e;
    }
    const normalized=api.validateCopy(result);
    const pack={format:'fenda-link-24',...normalized};
    if(pack.provider!==api.parseLink(job.link).provider||JSON.stringify(pack).length>3000000)throw Error('Ficha inválida ou grande demais.');
    if(!await current(job))return;
    await send(job,{type:'fenda-connector-result28',link:job.link,pack});
    await chrome.storage.session.remove(key(job.sourceTab));
    // Preserve the original tab. Return to the FENDA for review, never auto-save.
    try{await chrome.tabs.update(job.fendaTab,{active:true})}catch{}
    return;
   }catch(e){
    if(attempt===3){await status(job,'Não foi possível ler a ficha. Confira se ela está aberta e se você tem acesso. Depois clique em Tentar novamente no FENDA.',true);return}
    await delay(1200);
   }
  }
 }catch{await status(job,'A aba de origem foi fechada ou o navegador não permitiu a leitura.',true)}
 finally{if(running.get(job.sourceTab)===job.request)running.delete(job.sourceTab)}
}
async function start(sender,message){
 const fendaTab=sender.tab?.id;
 if(!Number.isInteger(fendaTab)||sender.frameId!==0||new URL(sender.url).origin!==FENDA)throw Error('Abra o FENDA RPG oficial.');
 if(typeof message.request!=='string'||!/^[a-zA-Z0-9-]{1,100}$/.test(message.request))throw Error('Solicitação inválida.');
 const link=api.parseLink(message.link);
 const all=await chrome.storage.session.get(null);
 const older=Object.entries(all).filter(([k,j])=>k.startsWith(PREFIX)&&(j.fendaTab===fendaTab||Date.now()-j.at>=MAX_AGE));
 let reuse=null;
 for(const [k,j] of older){
  if(j.fendaTab===fendaTab&&j.link===link.url&&Date.now()-j.at<MAX_AGE){try{await chrome.tabs.get(j.sourceTab);reuse=j.sourceTab}catch{}}
  await chrome.storage.session.remove(k);
 }
 const tab=reuse===null?await chrome.tabs.create({url:link.url,active:true}):await chrome.tabs.update(reuse,{url:link.url,active:true});
 const job={sourceTab:tab.id,fendaTab,link:link.url,request:message.request,at:Date.now()};
 await chrome.storage.session.set({[key(tab.id)]:job});
 await status(job,'Aguardando a ficha na aba do site de origem. Se for necessário, entre com a sua conta.');
 // A fast navigation may finish before the job is recorded.
 const latest=await chrome.tabs.get(tab.id);
 if(latest.status==='complete')void readSource(job);
 return {ok:true};
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
 if(m?.type!=='import28')return;
 start(sender,m).then(reply,e=>reply({ok:false,error:e.message||'Falha ao abrir ficha.'}));return true;
});
chrome.tabs.onUpdated.addListener((id,change)=>{
 if(change.status!=='complete')return;
 void (async()=>{const j=await jobFor(id);if(j)await readSource(j)})();
});
chrome.tabs.onRemoved.addListener(id=>{
 void (async()=>{const all=await chrome.storage.session.get(null);const keys=Object.entries(all).filter(([k,j])=>k.startsWith(PREFIX)&&(j.sourceTab===id||j.fendaTab===id)).map(([k])=>k);if(keys.length)await chrome.storage.session.remove(keys)})();
});

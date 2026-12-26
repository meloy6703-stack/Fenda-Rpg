/* A fonte usa a API pública somente de leitura. Nenhuma sessão de conta é carregada. */
(async()=>{
const localMode=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('obs')==='local';
const debug=new URLSearchParams(location.search).get('debug')==='1';
let panel,lastEvent='nenhum',pollCount=0,received=0,stored=0;
if(debug){panel=document.createElement('pre');panel.style.cssText='position:fixed;top:0;left:0;z-index:99999;background:#111;color:#fff;padding:8px;font:14px monospace;white-space:pre-wrap';document.body.append(panel)}
const report=(status)=>{if(panel)panel.textContent='FENDA 22 | '+status+'\nConsultas: '+pollCount+'\nRolagens na fonte: '+stored+'\nEventos novos: '+received+'\nÚltimo dado: '+lastEvent};
const host=document.getElementById('portrait'), cfg=window.FENDA_CONFIG, token=location.hash.slice(1), recv=FendaPortrait09.receiver(host,{preview:localMode,onEvent:e=>{received++;lastEvent=String(e.total)+' | exibição: '+e.visible+(e.error?' | '+e.error:'');report('Evento recebido')}});
if(!/^[0-9a-f]{64}$/.test(token)||(!localMode&&!cfg)){report('Link inválido ou configuração ausente');return;}
let revision='',failures=0,stopped=false;
const timeoutSignal=()=>{if(typeof AbortSignal.timeout==='function')return AbortSignal.timeout(8000);const c=new AbortController();setTimeout(()=>c.abort(),8000);return c.signal};
addEventListener('pagehide',()=>{stopped=true;recv.reset()});
const poll=async()=>{
 if(stopped)return;
 try{
  const requestedRevision=pollCount%5===0?'':revision;
  const response=localMode?await fetch('/__fenda_portrait',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'read',token,revision:requestedRevision}),cache:'no-store',signal:timeoutSignal()}):await fetch(cfg.supabaseUrl+'/rest/v1/rpc/fenda_portrait_get',{method:'POST',headers:{apikey:cfg.supabaseKey,'Content-Type':'application/json'},body:JSON.stringify({p_token:token,p_revision:requestedRevision}),cache:'no-store',referrerPolicy:'no-referrer',signal:timeoutSignal()});
  pollCount++;if(!response.ok)throw Error('HTTP '+response.status);
  const data=await response.json();if(!data){recv.reset();revision='';failures=0;stored=0;report('Fonte não encontrada. Confira o link atual.');return}
  else if(data.content){const c=data.content;stored=(c.characters||[]).reduce((sum,a)=>sum+(a.rolls?.length||0),0);host.style.setProperty('--ratio',c.layout?c.layout.width/c.layout.height:600/800);recv.apply(c);revision=data.revision;failures=0}
  else failures=0;report('Conectado')
 }catch(error){report('Erro: '+error.message);failures++;if(failures>=2){revision=''}}
 finally{if(!stopped)setTimeout(poll,failures?2500:1000)}
};poll()
})();

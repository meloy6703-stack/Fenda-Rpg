window.criarRetratos09=site=>{
'use strict';
const {settings,layout,snapshot,renderDeck,enqueue,photoKeys,states,names,defaults,templates,portraitSize,state}=FendaPortrait09;
const account=()=>window.FendaConta;
const db=()=>site.db;
const escape=site.h;
const byId=id=>db().agents.find(a=>a.id===id);
const localMode=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('obs')==='local';
const localSources=new Map(),localSent=new Map();
const rowKey=(k,id)=>'fenda-obs:'+(localMode?'local:':'')+(account()?.userId||'sem-conta')+':'+k+':'+id;
async function localRequest(action,t,content){
 const response=await fetch('/__fenda_portrait',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token:t,content}),cache:'no-store'});
 if(!response.ok)throw Error('Abra o FENDA pelo iniciador local para usar esta fonte.');
 return response.json()
}
const localResolve=async key=>{
 const src=site.getPhoto(key);
 if(!src.startsWith('blob:'))return src;
 const blob=await (await fetch(src)).blob();
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})
};
const stored=(k,id)=>{try{return localStorage.getItem(rowKey(k,id))||''}catch{return ''}};
const store=(k,id,t)=>{try{t?localStorage.setItem(rowKey(k,id),t):localStorage.removeItem(rowKey(k,id))}catch{}};
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
const hash=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))),v=>v.toString(16).padStart(2,'0')).join('');
const url=t=>new URL('portrait.html'+(localMode?'?obs=local':'')+'#'+t,location.href).href;
const config=a=>settings(a.portrait09);
const safe=async k=>{if(!k)return '';const r=await account().portraitImage(k);if(!r)throw Error('Uma imagem do Portrait está apenas no dispositivo. Envie-a novamente com a conta conectada.');return r};
const local=async k=>site.getPhoto(k);
const eligible=c=>c.members.filter(id=>!!byId(id)).slice(0,10);
async function remoteFor(c){
 const remote=c.fendaMesa10?await window.FendaMesa10.remote(c):[];
 return new Map(remote.map(a=>[a.id,a]))
}
const sourceErrors=new Map(),pending=new Map();
let rows=null,busy=false,queued=false,lastSync=0,lastError='',timer,retryAt=0;
const sourceKey=(kind,id)=>kind+':'+id;
const problem=e=>['PGRST205','42P01'].includes(e?.code)||/fenda_portrait_sources.*(schema cache|does not exist|not find)/i.test(e?.message||'')?'A estrutura Portrait ainda não foi instalada no Supabase (migração 002). A prévia local funciona.':(e?.message||'Falha de sincronização');
// Campaign appearance is independent of the original character and of public roll data.
const appearanceOnly=value=>{const o=settings(value);for(const k of photoKeys)delete o[k];return o};
async function campaignAppearance(snap,override,resolve){
 if(!override?.style)return snap;
 const visual=appearanceOnly(override.style),images={...(snap.images||{})};
 for(const k of photoKeys){
  if(!Object.hasOwn(override.images||{},k))continue;
  const key=override.images[k];
  images[k]=key?await resolve(key):'';
 }
 return {...snap,settings:visual,images,state:state({...snap,fenda10:{noSan:!!snap.noSan}},visual)};
}
async function source(kind,id,resolve){
 if(kind==='agent'){const a=byId(id);if(!a)return null;return {characters:[await snapshot(a,db().history,resolve,site.theme(a))],layout:{...portraitSize(config(a)),slots:[{id:a.id,x:0,y:0,w:100,h:100}]}}}
 const c=db().campaigns.find(x=>x.id===id);if(!c)return null;
 const remote=await remoteFor(c);
 const l=layout(c.portraitLayout09,[...eligible(c),...remote.keys()].slice(0,10));
 const characters=await Promise.all(l.slots.map(async s=>{
  const a=byId(s.id),snap=remote.get(s.id)||await snapshot(a,db().history,resolve,site.theme(a));
  return campaignAppearance(snap,c.portraitOverrides26?.[s.id],resolve);
 }));
 return {layout:l,characters}
}
async function syncSource(key,force,action){
 const previous=sourceErrors.get(key);
 if(!force&&previous&&Date.now()<previous.retryAt)return;
 try{
  await action();
  sourceErrors.delete(key);
 }catch(error){
  sourceErrors.set(key,{message:problem(error),retryAt:Date.now()+5000});
 }
}
async function syncLocal(force){
 const records={agent:db().agents,campaign:db().campaigns};
 for(const [kind,entries] of Object.entries(records))for(const a of entries){
  const t=stored(kind,a.id);
  if(t)localSources.set(sourceKey(kind,a.id),{kind,id:a.id,t});
 }
 for(const [key,{kind,id,t}] of localSources)await syncSource(key,force,async()=>{
  const content=await source(kind,id,localResolve);
  if(!content){
   await localRequest('revoke',t);
   localSources.delete(key);localSent.delete(key);store(kind,id,'');
   return;
  }
  const value=JSON.stringify(content);
  if(force||localSent.get(key)!==value){
   await localRequest('publish',t,content);
   localSent.set(key,value);
  }
 });
}
async function syncCloud(force){
 if(force||!rows||Date.now()-lastSync>60000){rows=await account().portraitRows();lastSync=Date.now()}
 for(const row of rows){
  const {source_id:id,source_kind:kind}=row,key=sourceKey(kind,id);
  await syncSource(key,force,async()=>{
   const value=await source(kind,id,safe);
   if(!value){
    await account().portraitRevoke(kind,id);
    pending.delete(key);
    return;
   }
   const json=JSON.stringify(value);
   if(!force&&pending.get(key)===json)return;
   const updated=await account().portraitUpdate(row,value);
   if(updated.length)pending.set(key,json);
   else{pending.delete(key);rows=null}
  });
 }
}
async function sync(force=false){
 if(!site.ready||site.conflict||(!localMode&&!account()?.active)||(!force&&Date.now()<retryAt))return;
 if(busy){queued=true;return}
 busy=true;
 try{
  if(localMode)await syncLocal(force);
  else await syncCloud(force);
  lastError='';retryAt=0;
 }catch(error){
  lastError=problem(error);retryAt=Date.now()+5000;rows=null;
 }finally{
  busy=false;
  if(queued){queued=false;schedule()}
 }
}
function schedule(){if(timer)return;timer=setTimeout(()=>{timer=null;void sync()},80)}
window.addEventListener('online',()=>{
 retryAt=0;
 // Depois de uma reconexão, republica fontes locais que podem ter sido apagadas ao reiniciar o iniciador.
 localSent.clear();
 void sync(true);
});
setInterval(()=>{if(document.visibilityState!=='hidden')void sync(true)},60000);
setInterval(()=>{
 if(sourceErrors.size||lastError||(localMode&&localSources.size)||
  rows?.some(r=>r.source_kind==='campaign'&&db().campaigns.some(c=>c.id===r.source_id&&c.fendaMesa10)))void sync();
},1500);
async function readSource(t){
 if(localMode)return localRequest('read',t);
 const cfg=window.FENDA_CONFIG;
 if(!cfg?.supabaseUrl||!cfg?.supabaseKey)throw Error('Supabase não configurado.');
 const response=await fetch(cfg.supabaseUrl+'/rest/v1/rpc/fenda_portrait_get',{
  method:'POST',headers:{apikey:cfg.supabaseKey,'Content-Type':'application/json'},
  body:JSON.stringify({p_token:t,p_revision:''}),cache:'no-store',signal:AbortSignal.timeout(8000)
 });
 if(!response.ok)throw Error('A fonte online não respondeu. Confira a conexão e tente novamente.');
 return response.json();
}
const inp=(name,title,value,type='number',extra='')=>'<label>'+title+'<input name="'+name+'" type="'+type+'" value="'+escape(value)+'" '+extra+'></label>';
const chk=(name,title,value)=>'<label class="fp-check"><input type="checkbox" name="'+name+'" '+(value?'checked':'')+'>'+title+'</label>';
const choice=(name,title,value,options)=>'<label>'+title+'<select name="'+name+'">'+options.map(([v,t])=>'<option value="'+escape(v)+'" '+(v===value?'selected':'')+'>'+escape(t)+'</option>').join('')+'</select></label>';
const button=(id,title,primary=false)=>'<button type="button" class="btn '+(primary?'fp-primary':'outline')+' small" data-fp="'+id+'">'+title+'</button>';
const stageHead=title=>'<div class="fp-stage-head"><h3>'+title+'</h3><span class="fp-dimensions" data-fp-size></span></div>';
const previewInfo='<p class="fp-stage-note">A prévia tem fundo quadriculado apenas para indicar transparência. Testes locais não aparecem na transmissão.</p>';
function stageSize(d,size,count){const out=d.querySelector('[data-fp-size]');if(out)out.textContent=size.width+' × '+size.height+(count==null?'':' · '+count+' retrato(s)')}
function previewRoll(d,host){const cards=[...host.querySelectorAll('.fp-card')].filter(card=>card._fpConfig?.showRoll);const note=d.querySelector('[data-fp-test-status]');if(note)note.textContent=cards.length?'Teste local de '+cards.length+' retrato(s).':'Ative a exibição de dados ou inclua um retrato.';for(const card of cards)enqueue(card,{id:'test',total:22})}
const files=(a)=>photoKeys.map(k=>{const st=k.replace('Photo',''),v=a[k];return '<div><label>'+escape(names[st]||({frame:'Moldura PNG',background:'Fundo opcional'})[st])+'<input type="file" name="'+k+'" accept="image/png,image/jpeg,image/webp"></label>'+(v?chk('remove_'+k,'Remover imagem',false):'')+'</div>'}).join('');
function linkTools(kind,id){
 const t=stored(kind,id),err=sourceErrors.get(sourceKey(kind,id))?.message||lastError;
 return '<section class="fp-source"><div class="fp-section-title"><h3>Fonte de navegador</h3><span class="fp-source-badge" data-fp-badge data-state="'+(err?'error':t?'saved':'new')+'">'+(err?'Atenção':t?'Link salvo':'Sem link')+'</span></div><p class="fp-status" role="status" data-fp-status>'+escape(err||(t?'Link salvo neste dispositivo. Verifique antes de transmitir.':localMode?'Gere uma fonte local para o OBS neste computador.':'Gere um link com a conta conectada.'))+'</p><div class="fp-buttons fp-source-actions">'+button('copy','Copiar link OBS',!!t)+button('verify','Verificar fonte')+button('open','Abrir Portrait')+button('generate',t?'Gerar novo link':'Gerar link',!t)+button('revoke','Revogar link')+'</div><details class="fp-obs-help"><summary>Preparar a transmissão no OBS</summary><ol><li>Gere e copie o link do Portrait.</li><li>No OBS, adicione uma Fonte de navegador e cole a URL.</li><li>Use as dimensões mostradas na prévia. Mantenha o fundo transparente.</li><li>Verifique a fonte e faça uma rolagem real na ficha.</li></ol><p>O link permite visualizar o Portrait. Compartilhe apenas com quem deve vê-lo.</p></details></section>'
}
function attachLinks(d,kind,id,persist){
 const status=d.querySelector('[data-fp-status]');
 const badge=d.querySelector('[data-fp-badge]');
 const set=(t,state)=>{status.textContent=t;if(state){badge.dataset.state=state;badge.textContent=({error:'Atenção',saved:'Link salvo',ready:'Fonte respondendo',new:'Sem link'})[state]}};
 const refreshButtons=()=>{const available=!!stored(kind,id);for(const key of ['copy','verify','open','revoke'])d.querySelector('[data-fp="'+key+'"]').disabled=!available;const generate=d.querySelector('[data-fp="generate"]');generate.textContent=available?'Gerar novo link':'Gerar link';generate.classList.toggle('fp-primary',!available);generate.classList.toggle('outline',available);const copy=d.querySelector('[data-fp="copy"]');copy.classList.toggle('fp-primary',available);copy.classList.toggle('outline',!available)};
 refreshButtons();
 const on=(action,fn)=>{d.querySelector('[data-fp="'+action+'"]').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await fn()}catch(err){set(problem(err),'error')}finally{b.disabled=false;refreshButtons()}}};
 on('generate',async()=>{
  if(!localMode&&!account()?.active)throw Error('Entre na conta e salve a ficha para gerar um link.');
  if(!/^https?:$/.test(location.protocol))throw Error('Abra o FENDA por HTTP ou HTTPS para usar o OBS.');
  if(stored(kind,id)&&!confirm('Substituir o link atual? O anterior deixará de funcionar.'))return;
  await persist();const content=await source(kind,id,localMode?localResolve:safe);const t=token();
  if(localMode){
   const key=kind+':'+id,old=stored(kind,id);
   await localRequest('publish',t,content);
   if(old)await localRequest('revoke',old);
   localSources.set(key,{kind,id,t});localSent.set(key,JSON.stringify(content));
  }else await account().portraitCreate(kind,id,await hash(t),content);
  store(kind,id,t);rows=null;set('Link criado. Copie e cole em uma Fonte de navegador no OBS.','saved');
 });
 on('copy',async()=>{const t=stored(kind,id);if(!t)throw Error('Gere um link neste dispositivo primeiro.');await navigator.clipboard.writeText(url(t));set('Link copiado.')});
 on('verify',async()=>{
  const t=stored(kind,id);
  if(!t)throw Error('Gere um link neste dispositivo primeiro.');
  set('Verificando a publicação…');
  let row=await readSource(t);
  if(localMode&&!row){
   localSent.delete(sourceKey(kind,id));
   await sync(true);
   row=await readSource(t);
  }
  if(!row?.content)throw Error('O link não está publicando. Gere um novo link ou atualize a fonte.');
  const {characters,layout}=row.content;
  const size=layout?.width&&layout?.height?' · '+layout.width+' × '+layout.height:'';
  set('Fonte respondendo · '+(characters?.length||0)+' Portrait(s)'+size+'. Abra no OBS para conferir a imagem.','ready');
 });
 on('open',async()=>{const t=stored(kind,id);if(!t)throw Error('Gere um link neste dispositivo primeiro.');window.open(url(t),'_blank','noopener,noreferrer')});
 on('revoke',async()=>{if(!localMode&&!account()?.active)throw Error('Entre na conta para revogar.');if(!confirm('Revogar a fonte de navegador?'))return;
 if(localMode){const t=stored(kind,id);if(t)await localRequest('revoke',t);localSources.delete(kind+':'+id);localSent.delete(kind+':'+id)}
 else await account().portraitRevoke(kind,id);store(kind,id,'');rows=null;set('Link revogado. A fonte ficará vazia na próxima consulta.','new')});
}
function editor(a){
 if(!a||!byId(a.id))return;
 const c=config(a),pairs=[['name','Nome'],['hp','PV'],['san','PS'],['pe','PE'],['die','Dados']];
 const ranges=(key,title,v,min,max)=>inp(key,title,v,'number','step="any" min="'+min+'" max="'+max+'"');
 const priorities=[['dying','insane','hurt'],['dying','hurt','insane'],['insane','dying','hurt'],['insane','hurt','dying'],['hurt','dying','insane'],['hurt','insane','dying']];
 const html='<div class="fp-editor"><div class="fp-preview">'+stageHead('Prévia de '+escape(a.name))+'<div class="fp-stage"><div class="fp-deck"></div></div><div class="fp-buttons fp-state-actions">'+button('live','Estado real',true)+states.map(k=>button('test-'+k,names[k])).join('')+button('test-roll','Testar rolagem')+'</div><p class="fp-stage-note" role="status" data-fp-test-status></p>'+previewInfo+'</div><div class="fp-fields">'+linkTools('agent',a.id)+'<section class="fp-setting">'+choice('template','Modelo de Portrait',c.template,[['shrine','Santuário'],['compact','Moldura roxa']])+'</section><details><summary>Imagens e estados</summary><div class="fp-files">'+files(c)+'</div>'+choice('priority','Prioridade',c.priority.join(','),priorities.map(p=>[p.join(','),p.map(s=>names[s]).join(' → ')]))+'</details>'+
 '<details><summary>Posição e zoom por imagem</summary>'+states.map(k=>'<h4>'+names[k]+'</h4><div class="fp-group">'+ranges(k+'_x','Horizontal',c.transforms[k].x,0,100)+ranges(k+'_y','Vertical',c.transforms[k].y,0,100)+ranges(k+'_zoom','Zoom %',c.transforms[k].zoom,50,250)+'</div>').join('')+'</details><details><summary>Aparência do texto e moldura</summary><div class="fp-group">'+['frameColor','nameColor','hpColor','sanColor','peColor'].map((k,i)=>inp(k,['Moldura','Nome','PV','PS','PE'][i],c[k],'color')).join('')+ranges('textSize','Tamanho do texto',c.textSize,3,12)+choice('font','Fonte',c.font,['Arial','Georgia','Trebuchet MS','Courier New','Fraunces'].map(x=>[x,x]))+'</div>'+pairs.map(([k,t])=>'<div class="fp-group">'+ranges(k+'X',t+' X%',c[k+'X'],0,100)+ranges(k+'Y',t+' Y%',c[k+'Y'],0,100)+'</div>').join('')+chk('shadow','Sombra',c.shadow)+['showName','showHP','showSAN','showPE'].map((k,i)=>chk(k,['Mostrar nome','Mostrar PV','Mostrar PS','Mostrar PE'][i],c[k])).join('')+'</details><details><summary>Dados</summary><div class="fp-group">'+ranges('dieSize','Tamanho',c.dieSize,8,32)+ranges('spin','Giro (ms)',c.spin,100,1800)+ranges('hold','Exibir (segundos)',c.hold,1,15)+'</div>'+chk('showRoll','Exibir dado com resultado final',c.showRoll)+'</details></div></div>';
 let d,override=null,seq=0,previews=new Map();
 function model(){const f=d.querySelector('form'),o={...c};for(const k in defaults){if(k==='priority')o[k]=f.elements[k].value.split(',');else if(f.elements[k])o[k]=f.elements[k].type==='checkbox'?f.elements[k].checked:f.elements[k].value}
  o.transforms=Object.fromEntries(states.map(k=>[k,{x:f.elements[k+'_x'].value,y:f.elements[k+'_y'].value,zoom:f.elements[k+'_zoom'].value}]));
  for(const k of photoKeys)if(f.elements['remove_'+k]?.checked)o[k]='';return settings(o)
 }
 async function persist(){
  const f=d.querySelector('form'),o=model();
  for(const k of photoKeys){const file=f.elements[k].files[0];if(file){o[k]=await site.upload(await site.setPicture(file,false,true));f.elements[k].value='';c[k]=o[k]}else c[k]=o[k]||''}
  a.portrait09=o;site.save(true);schedule()
 }
 d=site.modal('Portrait / OBS',html,persist,'Salvar configurações','large fp-dialog');
 const host=d.querySelector('.fp-deck');
 const layoutField=d.querySelector('[name=template]');
 layoutField.addEventListener('change',()=>{
  const preset=templates[layoutField.value],fields=d.querySelector('form').elements;
  for(const key of ['nameX','nameY','hpX','hpY','sanX','sanY','peX','peY','dieX','dieY','dieSize','spin','textSize','nameColor','hpColor','sanColor','peColor','font'])fields[key].value=preset[key];
 });
 async function preview(){
  const version=++seq,o=model(),f=d.querySelector('form');
  const snap=await snapshot({...a,portrait09:o},[],local,site.theme(a));
  for(const k of photoKeys){const file=f.elements[k].files[0];if(file){let old=previews.get(k);if(old?.file!==file){if(old)URL.revokeObjectURL(old.url);old={file,url:URL.createObjectURL(file)};previews.set(k,old)}snap.images[k]=old.url}}
  if(override)snap.state=override;if(version===seq&&d.isConnected){stageSize(d,portraitSize(o));renderDeck(host,{characters:[snap]},{preview:true})}
 }
 const oldClose=()=>{for(const o of previews.values())URL.revokeObjectURL(o.url)};
 d.addEventListener('close',oldClose,{once:true});d.querySelector('form').addEventListener('input',()=>preview().catch(console.warn));d.querySelector('form').addEventListener('change',()=>preview().catch(console.warn));
 d.querySelectorAll('[data-fp^=test-]').forEach(b=>b.onclick=()=>{const k=b.dataset.fp.slice(5);if(k==='roll'){previewRoll(d,host);return}override=k;d.querySelectorAll('.fp-state-actions button').forEach(el=>el.classList.toggle('fp-active',el===b));preview()});
 d.querySelector('[data-fp=live]').onclick=e=>{override=null;d.querySelectorAll('.fp-state-actions button').forEach(el=>el.classList.toggle('fp-active',el===e.currentTarget));preview()};attachLinks(d,'agent',a.id,persist);preview()
}
// The collective editor uses the same options and ranges as the individual editor.
// Each slot stores settings in the campaign, never in the player's sheet.
const campaignPresetKeys=['nameX','nameY','hpX','hpY','sanX','sanY','peX','peY','dieX','dieY','dieSize','spin','textSize','nameColor','hpColor','sanColor','peColor','font'];
function campaignFields(p,c,record){
 const range=(k,title,v,min,max)=>inp(p+k,title,v,'number','step="any" min="'+min+'" max="'+max+'"');
 const priorities=[['dying','insane','hurt'],['dying','hurt','insane'],['insane','dying','hurt'],['insane','hurt','dying'],['hurt','dying','insane'],['hurt','insane','dying']];
 const pairs=[['name','Nome'],['hp','PV'],['san','PS'],['pe','PE'],['die','Dados']];
 const imageInputs=photoKeys.map(k=>{
  const st=k.replace('Photo',''),title=names[st]||({frame:'Moldura PNG',background:'Fundo opcional'})[st],has=Object.hasOwn(record?.images||{},k),own=has&&record.images[k];
  return '<div class="fp-image-choice"><strong>'+escape(title)+'</strong>'+choice(p+'mode_'+k,'Imagem',has?(own?'custom':'hidden'):'inherit',[['inherit','Usar imagem do jogador'],['custom','Usar imagem do mestre'],['hidden','Sem esta imagem']])+'<label>Enviar outra imagem<input type="file" name="'+p+k+'" accept="image/png,image/jpeg,image/webp"></label></div>';
 }).join('');
 return '<div class="fp-campaign-custom-fields">'+choice(p+'template','Modelo de Portrait',c.template,[['shrine','Santuário'],['compact','Moldura roxa']])+
 '<details><summary>Imagens e estados</summary><div class="fp-files">'+imageInputs+'</div>'+choice(p+'priority','Prioridade',c.priority.join(','),priorities.map(v=>[v.join(','),v.map(k=>names[k]).join(' → ')]))+'</details>'+
 '<details><summary>Posição e zoom por imagem</summary>'+states.map(k=>'<h4>'+names[k]+'</h4><div class="fp-group">'+range(k+'_x','Horizontal',c.transforms[k].x,0,100)+range(k+'_y','Vertical',c.transforms[k].y,0,100)+range(k+'_zoom','Zoom %',c.transforms[k].zoom,50,250)+'</div>').join('')+'</details>'+
 '<details><summary>Aparência do texto e moldura</summary><div class="fp-group">'+['frameColor','nameColor','hpColor','sanColor','peColor'].map((k,i)=>inp(p+k,['Moldura','Nome','PV','PS','PE'][i],c[k],'color')).join('')+range('textSize','Tamanho do texto',c.textSize,3,12)+choice(p+'font','Fonte',c.font,['Arial','Georgia','Trebuchet MS','Courier New','Fraunces'].map(x=>[x,x]))+'</div>'+pairs.map(([k,t])=>'<div class="fp-group">'+range(k+'X',t+' X%',c[k+'X'],0,100)+range(k+'Y',t+' Y%',c[k+'Y'],0,100)+'</div>').join('')+chk(p+'shadow','Sombra',c.shadow)+['showName','showHP','showSAN','showPE'].map((k,i)=>chk(p+k,['Mostrar nome','Mostrar PV','Mostrar PS','Mostrar PE'][i],c[k])).join('')+'</details>'+
 '<details><summary>Dados</summary><div class="fp-group">'+range('dieSize','Tamanho',c.dieSize,8,32)+range('spin','Giro (ms)',c.spin,100,1800)+range('hold','Exibir (segundos)',c.hold,1,15)+'</div>'+chk(p+'showRoll','Exibir dado com resultado final',c.showRoll)+'</details></div>';
}
function readCampaignStyle(f,p,base){
 const o={...base};
 for(const k in defaults){const field=f[p+k];if(!field)continue;o[k]=k==='priority'?field.value.split(','):field.type==='checkbox'?field.checked:field.value}
 o.transforms=Object.fromEntries(states.map(k=>[k,{x:f[p+k+'_x'].value,y:f[p+k+'_y'].value,zoom:f[p+k+'_zoom'].value}]));
 return appearanceOnly(o)
}
async function campaign(c){
 let remote;try{remote=await remoteFor(c)}catch(e){site.modal('Portrait / Transmissão','<p>Não foi possível carregar os jogadores da campanha. Confira a conexão e abra o editor novamente.</p>',null,'');return}
 const ids=[...eligible(c),...remote.keys()].slice(0,10),l=layout(c.portraitLayout09,ids),saved=c.portraitOverrides26||{};
 const baseById=new Map(ids.map(id=>[id,appearanceOnly(remote.get(id)?.settings||(byId(id)?config(byId(id)):{}))]));
 const controls=ids.map((id,i)=>{
  const a=byId(id)||remote.get(id),s=l.slots.find(x=>x.id===id)||{x:0,y:0,w:20,h:40},record=saved[id],p='p'+i+'_',base=baseById.get(id),visual=appearanceOnly(record?.style||base);
  return '<details class="fp-seat"><summary>'+escape(a.name)+'</summary>'+chk('seat'+i,'Incluir no layout',l.slots.some(x=>x.id===id))+
  '<div class="fp-group">'+['x','y','w','h'].map((k,j)=>inp(k+i,['X %','Y %','Largura %','Altura %'][j],s[k],'number','step="any" min="0" max="100"')).join('')+'</div>'+
  '<div class="fp-seat-appearance">'+chk(p+'custom','Personalizar neste layout',!!record?.style)+'</div><div data-fp-custom="'+i+'" '+(!record?.style?'hidden':'')+'>'+campaignFields(p,visual,record)+'</div>'+
  '<div class="fp-group">'+choice(p+'testState','Prévia de estado','live',[['live','Estado real'],...states.map(k=>[k,names[k]])])+'</div><div class="fp-buttons">'+button('test-seat-'+i,'Testar rolagem')+'</div></details>'
 }).join('');
 const html='<div class="fp-editor"><div class="fp-preview fp-campaign-preview">'+stageHead('Prévia da transmissão')+'<div class="fp-stage"><div class="fp-deck"></div></div><div class="fp-buttons">'+button('test-all','Testar dados na prévia',true)+'</div><p class="fp-stage-note" role="status" data-fp-test-status></p><p class="fp-stage-note">Arraste os retratos para posicionar. O mapa e as webcams podem ficar nas áreas transparentes.</p>'+previewInfo+'</div><div class="fp-fields">'+linkTools('campaign',c.id)+'<section class="fp-setting"><h3>Resolução e grade</h3><div class="fp-buttons">'+button('resolution-1920-1080','1080p')+button('resolution-1280-720','720p')+button('resolution-1080-1920','Vertical')+'</div><div class="fp-group">'+inp('width','Largura',l.width,'number','min="480" max="3840"')+inp('height','Altura',l.height,'number','min="360" max="2160"')+inp('columns','Colunas',l.columns,'number','min="1" max="10"')+'</div>'+button('grid','Organizar em grade')+'</section><section class="fp-setting"><h3>Agentes no layout</h3><p class="fp-stage-note">Abra um retrato para personalizar o visual da transmissão. PV, SAN, PE e rolagens continuam ligados à ficha original.</p>'+(controls||'<p>Nenhum agente vinculado. Adicione fichas à campanha e abra novamente.</p>')+'<p class="fp-stage-note">Até 10 retratos. Abra novamente após a entrada de novos jogadores.</p></section></div></div>';
 let d,seq=0,previews=new Map(),persisted={...saved};
 const read=()=>{const f=d.querySelector('form').elements;return layout({width:f.width.value,height:f.height.value,columns:f.columns.value,slots:ids.flatMap((id,i)=>f['seat'+i].checked?[{id,...Object.fromEntries(['x','y','w','h'].map(k=>[k,f[k+i].value]))}]:[])},ids)};
 const objectUrl=(name,file)=>{let old=previews.get(name);if(old?.file!==file){if(old)URL.revokeObjectURL(old.url);old={file,url:URL.createObjectURL(file)};previews.set(name,old)}return old.url};
 const readOverride=async(id,i,upload=false)=>{
  const f=d.querySelector('form').elements,p='p'+i+'_';
  if(!f[p+'custom'].checked)return null;
  const visual=readCampaignStyle(f,p,baseById.get(id)),images={},temp={};
  for(const k of photoKeys){
   const mode=f[p+'mode_'+k].value,file=f[p+k].files[0];
   if(mode==='hidden'){images[k]='';continue}
   if(mode==='inherit')continue;
   if(file){
    if(upload){images[k]=await site.upload(await site.setPicture(file,false,true));}
    else temp[k]=objectUrl(p+k,file);
   }else if(persisted[id]?.images?.[k])images[k]=persisted[id].images[k];
   else if(upload)throw Error('Envie uma imagem ou selecione Usar imagem do jogador.');
  }
  return {style:visual,images,temp};
 };
 const persist=async()=>{
  const next={...persisted},f=d.querySelector('form').elements;
  for(const [i,id] of ids.entries()){
   const record=await readOverride(id,i,true);
   if(record){next[id]={style:record.style,images:record.images};}
   else delete next[id];
  }
  persisted=next;c.portraitOverrides26=next;c.portraitLayout09=read();
  for(const [i,id] of ids.entries())for(const k of photoKeys){f['p'+i+'_'+k].value='';}
  site.save(true);schedule();
 };
 d=site.modal('Portrait / Transmissão',html,persist,'Salvar layout e retratos','large fp-dialog');
 const host=d.querySelector('.fp-deck'),form=d.querySelector('form');
 async function preview(){
  const ver=++seq,l=read(),characters=await Promise.all(l.slots.map(async s=>{
   const i=ids.indexOf(s.id),a=byId(s.id),base=remote.get(s.id)||await snapshot(a,[],local,site.theme(a)),record=await readOverride(s.id,i);
   const snap=await campaignAppearance(base,record,local);
   const test=form.elements['p'+i+'_testState'].value;
   return {...snap,images:{...snap.images,...record?.temp},state:test==='live'?snap.state:test,rolls:[]};
  }));
  if(ver===seq&&d.isConnected){stageSize(d,l,characters.length);renderDeck(host,{layout:l,characters},{preview:true})}
 }
 const repaint=()=>preview().catch(e=>{const n=d.querySelector('[data-fp-test-status]');if(n)n.textContent=problem(e)});
 for(const [i,id] of ids.entries()){
  const p='p'+i+'_',f=form.elements,custom=d.querySelector('[data-fp-custom="'+i+'"]');
  f[p+'custom'].addEventListener('change',()=>{custom.hidden=!f[p+'custom'].checked;repaint()});
  f[p+'template'].addEventListener('change',()=>{const preset=templates[f[p+'template'].value];for(const k of campaignPresetKeys)f[p+k].value=preset[k];repaint()});
  for(const k of photoKeys)f[p+k].addEventListener('change',()=>{if(f[p+k].files.length)f[p+'mode_'+k].value='custom';repaint()});
  d.querySelector('[data-fp=test-seat-'+i+']').onclick=()=>{
   const card=[...host.querySelectorAll('.fp-card')].find(x=>x.dataset.actor===id),note=d.querySelector('[data-fp-test-status]');
   if(card?._fpConfig?.showRoll){enqueue(card,{id:'test',total:22});note.textContent='Teste local de '+(byId(id)||remote.get(id)).name+'.'}
   else note.textContent='Inclua o retrato e ative a exibição de dados.';
  }
 }
 d.addEventListener('close',()=>{for(const o of previews.values())URL.revokeObjectURL(o.url)},{once:true});
 form.addEventListener('input',repaint);form.addEventListener('change',repaint);
 d.querySelector('[data-fp=test-all]').onclick=()=>previewRoll(d,host);
 d.querySelectorAll('[data-fp^=resolution-]').forEach(b=>b.onclick=()=>{const [,w,h]=b.dataset.fp.split('-');const f=form.elements;f.width.value=w;f.height.value=h;repaint()});
 d.querySelector('[data-fp=grid]').onclick=()=>{const f=form.elements,r=read(),g=layout({width:r.width,height:r.height,columns:r.columns},r.slots.map(s=>s.id));for(const s of g.slots){const i=ids.indexOf(s.id);for(const k of ['x','y','w','h'])f[k+i].value=s[k]}repaint()};
 host.addEventListener('pointerdown',e=>{const card=e.target.closest('.fp-card');if(!card)return;const i=ids.indexOf(card.dataset.actor);if(i<0)return;const f=form.elements,r=host.getBoundingClientRect(),x=e.clientX,y=e.clientY,ox=+f['x'+i].value,oy=+f['y'+i].value;card.setPointerCapture(e.pointerId);
  card.onpointermove=ev=>{f['x'+i].value=Math.max(0,Math.min(100-Number(f['w'+i].value),ox+100*(ev.clientX-x)/r.width)).toFixed(1);f['y'+i].value=Math.max(0,Math.min(100-Number(f['h'+i].value),oy+100*(ev.clientY-y)/r.height)).toFixed(1);card.style.left=f['x'+i].value+'%';card.style.top=f['y'+i].value+'%'};
  card.onpointerup=card.onpointercancel=()=>{card.onpointermove=null;repaint()}
 });attachLinks(d,'campaign',c.id,persist);repaint()
}
return {editor,campaign,schedule,sync,campaignAppearance,appearanceOnly,get error(){return lastError}};
};

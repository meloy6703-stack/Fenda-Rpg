window.criarMesa10=site=>{
'use strict';
const {h,btn,link,modal,go,toast,db,theme,formula,test,skill}=site;
const isId=v=>/^[a-f0-9-]{36}$/i.test(v||'');
const account=()=>window.FendaConta;
const call=(op,data)=>account().mesa(op,data);
const activeKey=()=> 'fenda-mesa-10:'+account().userId;
let sharedTab="Visão geral", panel, route, currentId, table, board, sharedBrew, brewError, poll, selected, signature='',busy=false, revision=0;
const roomCall=(op,data={})=>call(op,{room:currentId,...data});
const snapshot=(a,history=[])=>FendaPortrait09.snapshot(a,history,async key=>{
 try{return await account().portraitImage(key)}catch{return ''}
},theme(a));
function remember(room=currentId,choice=selected){
 try{localStorage.setItem(activeKey(),JSON.stringify({room,agent:choice}));if(room)localStorage.setItem(activeKey()+':'+room,choice||'')}catch{}
}
function roomChoice(room){try{return localStorage.getItem(activeKey()+':'+room)}catch{return null}}
const localCampaign=room=>(db().campaigns||[]).find(c=>c.fendaMesa10===room);
function publicSheet(a){const i=skill(a,'Iniciativa');return {id:a.id,name:a.name,player:a.player||db().profile||'',class:a.class||'',origin:a.origin||'',nex:a.nex,
 hp:a.hp,hpMax:a.hpMax,san:a.san,sanMax:a.sanMax,pe:a.pe,peMax:a.peMax,
 initiativeAttr:i.at,initiativeBonus:i.total,initiativeDice:FendaRitual08.attribute(a,i.at.toLowerCase())}}
function sharedAgents(data){
 return (data.members||[]).flatMap(m=>{const s=m.snapshot?.sheet;if(!s)return [];
 const rows=Array.isArray(s.roster)?s.roster:[s];return rows.filter(a=>a?.name).map((a,i)=>({member:m,agent:a,id:a.id?m.id+':'+a.id:m.id,photo:a.id===s.id||!s.id?m.snapshot?.portrait?.images?.normalPhoto:''}))});
}
function recalled(){
 try{return JSON.parse(localStorage.getItem(activeKey())||'null')}catch{return null}
}
function agent(){return db().agents.find(a=>a.id===selected)}
function roster(data){return (data.members||[]).filter(m=>m.snapshot?.sheet)}
const meters=s=>'<span>PV '+h(s.hp)+'/'+h(s.hpMax)+'</span> <span>PS '+h(s.san)+'/'+h(s.sanMax)+'</span> <span>PE '+h(s.pe)+'/'+h(s.peMax)+'</span>';
function linkFor(invite){return new URL('#convite-fenda/'+invite,location.href).href}
function activeChoice(){
 const a=agent();return a?'<span>Transmitindo a ficha de '+h(a.name)+'</span>':'<span>Nenhuma ficha compartilhada</span>'
}
let publishTail=Promise.resolve();
function publish(){
 const room=currentId,id=selected;
 const job=async()=>{
 if(!account()?.active||site.conflict()||!room||room!==currentId||id!==selected||!table)return;
 const a=agent(),local=table.host?localCampaign(room):null;
 const agents=local?.members?.map(id=>db().agents.find(a=>a.id===id)).filter(Boolean)||[];
 if(a&&!agents.some(v=>v.id===a.id))agents.unshift(a);
 const rows=agents.map(publicSheet),primary=a||agents[0];
 let data=primary?{sheet:{...publicSheet(primary),roster:rows}}:{portrait:{participantName:String(db().profile||'Jogador').slice(0,80)}};
 if(primary){
  try{data.portrait=await snapshot(primary,[]);data.portrait.participantName=String(db().profile||'Jogador').slice(0,80)}catch{}
 }
 if(room!==currentId||id!==selected)return;
 const stamp=JSON.stringify(data);
 if(stamp===signature)return;
 await call('snapshot',{room,snapshot:data});
 if(room===currentId&&id===selected)signature=stamp
 };
 const run=publishTail.catch(()=>{}).then(job);publishTail=run;return run
}
function mount(page,id){
 const ticket=++revision;clearTimeout(poll);panel=document.querySelector('#fenda-mesa-10');route=page;
 if(!panel||!site.ready())return;
 if(!account()?.active){const back=location.hash;try{sessionStorage.setItem('fenda-mesa-return',back)}catch{}
  panel.innerHTML='<p>Entre na conta do FENDA para acessar a mesa.</p>'+link('entrar','Entrar na conta','btn');return}
 if(!isId(id)){panel.textContent='Endereço de mesa inválido.';return}
 if(page==='convite-fenda'){
  call('invite',{invite:id}).then(info=>{
   if(ticket!==revision)return;
   panel.innerHTML='<section class="banner5"><h1>'+h(info.title)+'</h1></section><p>Escolha a ficha que deseja compartilhar, ou entre sem ficha.</p><label class="field">Minha ficha<select data-join-agent><option value="">Entrar sem ficha</option>'+db().agents.map(a=>'<option value="'+h(a.id)+'">'+h(a.name)+'</option>').join('')+'</select></label><button class="btn" data-mesa="join">Entrar na campanha</button>';
   panel.onclick=e=>{if(e.target.closest('[data-mesa=join]'))run(async()=>{const choice=panel.querySelector('[data-join-agent]').value;const r=await call('join',{invite:id});remember(r.id,choice);go('mesa-fenda/'+r.id)})}
  }).catch(e=>{if(ticket===revision)panel.textContent=e.message});return
 }
 if(currentId!==id){currentId=id;table=null;board=null;sharedBrew=null;brewError='';signature='';const old=recalled();selected=roomChoice(id)??(old?.room===id?old.agent:'');sharedTab='Visão geral'}
 const update=async()=>{
  if(ticket!==revision)return;
  try{
   const data=await call('read',{room:id});
   if(ticket!==revision)return;
   table=data;
   if(roomChoice(id)===null){const linked=data.members.find(m=>m.mine)?.snapshot?.sheet?.id;if(linked&&db().agents.some(a=>a.id===linked))selected=linked}remember(id,selected)
   render(data);
   await publish();
   if(ticket!==revision)return;
   await Promise.all([loadBoard(id,ticket),loadHomebrew(id,ticket)]);
  }catch(e){if(ticket===revision)status(e)}
  finally{if(ticket===revision)poll=setTimeout(update,2500)}
 };
 panel.onclick=e=>{const action=e.target.closest('[data-mesa]');if(action)run(()=>handle(action.dataset.mesa,action))};
 panel.onchange=e=>{if(e.target.matches('[data-mesa-agent]'))run(async()=>{
  selected=e.target.value;signature='';remember();await publish();await refresh();
 })};
 panel.onsubmit=e=>{e.preventDefault();run(async()=>{
  const field=e.target.elements.message,value=field.value.trim();if(!value)return;
  if(e.target.dataset.mesaForm==='chat'){await roomCall('event',{payload:{kind:'chat',text:value}});field.value=''}
  else{const r=formula(value);if(!r?.dice?.length)throw Error('Informe uma fórmula de dados, como 1d20+5.');await event(value,r)}
  await refresh()
 })};
 update()
}
function status(e){
 const box=panel?.querySelector('[data-mesa-status]');
 if(box)box.textContent=e.message||'Falha ao acessar a mesa.';
 else if(panel?.isConnected)panel.textContent=e.message||'Falha ao acessar a mesa.';
}
async function run(fn){
 if(busy)return;busy=true;
 try{await fn()}catch(e){status(e);toast(e.message||'Falha na mesa.')}finally{busy=false}
}
async function refresh(){
 const id=currentId,result=await call('read',{room:id});if(id!==currentId||route!=='mesa-fenda')return;
 table=result;render(table);await Promise.all([loadBoard(id,revision),loadHomebrew(id,revision)])
}
function render(data){
 if(!panel?.isConnected)return;
 if(!panel.querySelector('[data-mesa-members]')){
  panel.innerHTML='<section class="banner5"><h1 data-mesa-title></h1></section><div class="tabs fm-tabs">'+['Visão geral','Agentes','Jogadores','Ameaças','Combates','Rolagens','Anotações','Portrait','Homebrew'].map(t=>'<button type="button" data-mesa="tab:'+t+'">'+t+'</button>').join('')+'</div><div class="fm-controls"><label>Minha ficha <select data-mesa-agent></select></label><span data-mesa-sharing></span></div><div class="campaignActions" data-mesa-host></div><section class="fp-camp-section" data-mesa-portrait hidden></section><section class="fm-board" data-mesa-board aria-label="Painel da mesa"></section><section class="fm-board" data-mesa-homebrew aria-label="Homebrew da mesa"></section><div class="fm-grid"><section><div data-fm-combat><h2>Iniciativa</h2><div data-mesa-combat></div></div><div data-fm-members><h2>Jogadores</h2><div data-mesa-members></div></div><div data-fm-agents><h2>Agentes</h2><div class="cards" data-mesa-agents></div></div></section><section class="fm-chat"><h2>Diário da mesa</h2><div data-mesa-events></div><form data-mesa-form="chat"><input name="message" maxlength="500" aria-label="Mensagem" placeholder="Mensagem" required><button class="btn small">Enviar</button></form><form data-mesa-form="roll"><input name="message" value="1d20" maxlength="70" aria-label="Fórmula de dados" required><button class="btn small">Rolar dados</button></form></section></div><p role="status" data-mesa-status></p>'
 }
 const node=k=>panel.querySelector('[data-mesa-'+k+']');
 node('title').textContent=data.title;node('status').textContent='';
 const local=data.host?localCampaign(data.id||currentId):null;
 const banner=panel.querySelector('.banner5');const photo=local&&site.getPhoto?.(local.photo);
 let cover=banner.querySelector('img');if(photo){if(!cover){cover=document.createElement('img');cover.alt='';banner.prepend(cover)}if(cover.getAttribute('src')!==photo)cover.src=photo}else cover?.remove();
 
 renderBoard();renderHomebrew();
 const options='<option value="">Sem ficha</option>'+db().agents.map(a=>'<option value="'+h(a.id)+'">'+h(a.name)+'</option>').join('');
 const select=node('agent');if(select._options!==options){select.innerHTML=options;select._options=options}
 if(document.activeElement!==select)select.value=selected||'';
 node('sharing').innerHTML=activeChoice();
 const button=(action,label)=>'<button type="button" class="btn outline small" data-mesa="'+action+'">'+label+'</button>';
 node('host').innerHTML=data.host?button('invite','Copiar convite')+(local?link('campaigns/'+local.id,'Gerenciar / adicionar agentes','btn outline small'):'')+button('rotate','Renovar convite')+button('close','Encerrar mesa'):button('leave','Sair da mesa');
 node('portrait').innerHTML=local?'<h2>Portrait / Transmissão</h2>'+button('portrait-local','Configurar Portrait coletivo'):'<h2>Portrait / Transmissão</h2>'+(agent()?link('agents/'+agent().id,'Abrir minha ficha para configurar o Portrait','btn outline'):'<p>Compartilhe sua ficha primeiro.</p>');
 
 const c=data.combat;
 node('combat').innerHTML=(c.order.length?'<p>Rodada '+h(c.round)+' · Vez de '+h(c.order[c.turn]?.name||'')+'</p><ol>'+c.order.map(o=>'<li>'+h(o.name)+' · '+h(o.value)+'</li>').join('')+'</ol>':'<p>Combate ainda não iniciado.</p>')+
 (data.host?(c.order.length?button('next','Próximo turno')+button('stop','Encerrar combate'):button('start','Rolar iniciativa')):'');
 node('members').innerHTML=data.members.map(m=>'<article class="fm-member"><strong>'+h(m.snapshot?.portrait?.participantName||m.snapshot?.sheet?.player|| (m.mine?'Você':'Jogador '+m.id.slice(0,8)))+'</strong><div>'+(m.snapshot?.sheet?'Ficha compartilhada: '+h(m.snapshot.sheet.name):'Entrou na campanha · aguardando ficha')+'</div>'+
 (m.mine&&agent()?link('agents/'+agent().id,'Abrir ficha','text'):'')+(data.host&&!m.mine?button('kick:'+m.id,'Remover'):'')+'</article>').join('')||'<p>Aguardando fichas.</p>';
 const entries=sharedAgents(data);
 node('agents').innerHTML=entries.map(({member:m,agent:a,photo})=>{
 const own=m.mine&&db().agents.find(v=>v.id===a.id);
 if(own&&site.card)return site.card(own,'agents');
 const image=FendaPortrait09.safeImage(photo);
 return '<article class="agentcard"><span class="face"><span class="portrait">'+(image?'<img src="'+h(image)+'" alt="">':'')+'</span></span><div class="cardtxt"><div class="cardname"><b>'+h(a.name)+'</b></div><div>'+h(a.class||'Agente')+(a.nex!=null?' · NEX '+h(a.nex)+'%':'')+'</div><small>'+meters(a)+'</small>'+button('sheet:'+m.id+':'+(a.id||''),'Ver resumo')+'</div></article>'
 }).join('')||'<p>Nenhum agente vinculado à campanha.</p>';
  const log=node('events');const last=data.events.at(-1)?.id||0;
 if(log.dataset.last!==String(last)){
  const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<60;
  log.innerHTML=data.events.map(e=>{const p=e.payload,t=new Date(e.at);return '<article><small>'+h(p.name)+' · '+h(t.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))+'</small><div>'+h(p.text)+(p.kind==='roll'?' <strong>'+h(p.total)+'</strong><span> '+h((Array.isArray(p.dice)?p.dice:[]).join(', '))+'</span>':'')+'</div></article>'}).join('');
  if(bottom)log.scrollTop=log.scrollHeight;log.dataset.last=last
 }
 applyTab();
}
function applyTab(){
 if(!panel)return;
 const all=sharedTab==='Visão geral';
 for(const [selector,visible] of [['[data-fm-members]',all||sharedTab==='Jogadores'],['[data-fm-agents]',all||sharedTab==='Agentes'],['[data-mesa-members]',all||sharedTab==='Jogadores'],['[data-mesa-portrait]',sharedTab==='Portrait'],['[data-fm-combat]',all||sharedTab==='Combates'],['.fm-chat',all||sharedTab==='Rolagens'],['[data-mesa-board]',all||['Ameaças','Anotações'].includes(sharedTab)],['[data-mesa-homebrew]',all||sharedTab==='Homebrew'],['[data-fm-notes]',all||sharedTab==='Anotações'],['[data-fm-threats]',all||sharedTab==='Ameaças']]){
  const el=panel.querySelector(selector);if(el)el.hidden=!visible;
 }
 for(const b of panel.querySelectorAll('.fm-tabs button'))b.classList.toggle('on',b.dataset.mesa==='tab:'+sharedTab);
}
async function loadBoard(id,ticket){
 try{
  const data=await account().mesaBoard('read',{room:id});
  if(id!==currentId||ticket!==revision||route!=='mesa-fenda')return;
  if(!board||data.revision>=board.revision)board=data;
  renderBoard();
 }catch(error){
  if(id!==currentId||ticket!==revision)return;
  const node=panel?.querySelector('[data-mesa-board]');
  if(node&&!board)node.textContent='Painel adicional indisponível · '+(error.message||'verifique a conexão');
 }
}
const boardButton=(action,label)=>'<button type="button" class="btn outline small" data-mesa="'+h(action)+'">'+h(label)+'</button>';
function renderBoard(){
 const node=panel?.querySelector('[data-mesa-board]');
 if(!node||!table||!board)return;
 const tag=String(board.revision)+':'+String(table.host);
 if(node.dataset.version===tag)return;
 node.dataset.version=tag;
 const shared='<h3>Anotações compartilhadas</h3>'+(board.publicNotes?'<p>'+h(board.publicNotes)+'</p>':'<p>Nenhuma anotação publicada.</p>');
 const privateNotes=table.host?'<h3>Privadas do mestre</h3>'+(board.masterNotes?'<p>'+h(board.masterNotes)+'</p>':'<p>Nenhuma anotação privada.</p>')+boardButton('board-notes','Editar anotações'):'';
 const threats=board.threats.filter(t=>table.host||t.visible).map(t=>'<article class="fm-threat"><strong>'+h(t.name)+'</strong><span> PV '+h(t.hp)+'/'+h(t.hpMax)+'</span>'+
  (table.host?'<span> · '+(t.visible?'Revelada':'Oculta')+'</span>'+boardButton('board-threat:'+t.id,'Editar')+boardButton('board-remove:'+t.id,'Remover'):'')+'</article>').join('');
 const threatHelp=table.host?'<p class="muted">Ameaças reveladas com PV entram na próxima iniciativa.</p>':'';
 node.innerHTML='<section data-fm-notes>'+shared+privateNotes+'</section><section data-fm-threats><h3>Ameaças</h3>'+threatHelp+
  (threats||'<p>Nenhuma ameaça visível.</p>')+(table.host?boardButton('board-threat','Adicionar ameaça'):'')+'</section>';applyTab();
}
async function saveBoard(base,patch,room=currentId){
 if(room!==currentId||!table?.host)throw Error('Abra novamente o painel desta mesa.');
 const {publicNotes,masterNotes,threats}={...base,...patch};
 const result=await account().mesaBoard('write',{room,expected:base.revision,publicNotes,masterNotes,threats});
 if(room!==currentId)return;
 board={revision:result.revision,publicNotes,masterNotes,threats};
 renderBoard();
 toast('Painel salvo.');
}
function editBoardNotes(){
 if(!table?.host||!board)return;
 const base=board,room=currentId;
 modal('Anotações da mesa','<label class="field">Compartilhadas com os jogadores<textarea name="publicNotes" maxlength="8000" rows="4">'+h(base.publicNotes)+'</textarea></label>'+
  '<label class="field">Privadas do mestre<textarea name="masterNotes" maxlength="8000" rows="4">'+h(base.masterNotes)+'</textarea></label>',
  async(_,form)=>saveBoard(base,{publicNotes:form.elements.publicNotes.value,masterNotes:form.elements.masterNotes.value},room));
}
function editBoardThreat(id){
 if(!table?.host||!board)return;
 const base=board,room=currentId,existing=base.threats.find(t=>t.id===id);
 if(id&&!existing)return;
 const t=existing||{name:'',hp:10,hpMax:10,initiative:10,visible:false};
 const field=(key,label,min,max)=>'<label class="field">'+label+'<input name="'+key+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+h(t[key])+'" required></label>';
 modal(existing?'Editar ameaça':'Adicionar ameaça','<label class="field">Nome<input name="name" maxlength="80" required value="'+h(t.name)+'"></label>'+
  field('hp','PV atual',0,99999)+field('hpMax','PV máximo',0,99999)+field('initiative','Resultado de iniciativa',-999,999)+
  '<label><input type="checkbox" name="visible" '+(t.visible?'checked':'')+'> Revelar aos jogadores</label>',
  async(_,form)=>{
   const name=form.elements.name.value.trim(),hp=form.elements.hp.valueAsNumber,hpMax=form.elements.hpMax.valueAsNumber,initiative=form.elements.initiative.valueAsNumber;
   if(!name)throw Error('Informe o nome da ameaça.');
   if(!Number.isInteger(hp)||!Number.isInteger(hpMax)||hp<0||hp>hpMax)throw Error('Confira o PV atual e o máximo.');
   if(!Number.isInteger(initiative)||Math.abs(initiative)>999)throw Error('Informe um resultado de iniciativa válido.');
   const item={id:existing?.id||('threat-'+crypto.randomUUID()),name,hp,hpMax,initiative,visible:form.elements.visible.checked};
   const threats=existing?base.threats.map(v=>v.id===id?item:v):[...base.threats,item];
   await saveBoard(base,{threats},room);
  });
}
const brewTypes=new Set(['Habilidade','Ritual','Item','Arma']);
function shareableEntry(record){
 if(!record||!brewTypes.has(record.type)||!String(record.name||'').trim())return null;
 const out={name:String(record.name).trim().slice(0,100),type:record.type};
 for(const [key,limit] of Object.entries({desc:12000,element:35,range:60,category:8,group:40,disc:3000,trueDesc:3000})){
  if(typeof record[key]==='string')out[key]=record[key].slice(0,limit);
 }
 for(const [key,min,max] of [['circle',1,4],['cost',0,99],['crit',1,20],['mult',1,20],['weight',0,999],['qty',0,999]]){
  if(record[key]==null||record[key]==='')continue;
  const value=Number(record[key]);
  if(Number.isFinite(value))out[key]=Math.min(max,Math.max(min,key==='weight'?value:Math.trunc(value)));
 }
 for(const key of ['damage','discDamage','trueDamage']){
  if(typeof record[key]==='string'&&/^[0-9dDkhlHLa-z+*()/ -]{1,100}$/.test(record[key]))out[key]=record[key];
 }
 return out;
}
async function loadHomebrew(id,ticket){
 try{
  const data=await account().mesaHomebrew('read',{room:id});
  if(id!==currentId||ticket!==revision||route!=='mesa-fenda')return;
  sharedBrew=data;brewError='';renderHomebrew();
 }catch(error){
  if(id!==currentId||ticket!==revision)return;
  brewError=error.message||'Conexão indisponível';renderHomebrew();
 }
}
function renderHomebrew(){
 const node=panel?.querySelector('[data-mesa-homebrew]');
 if(!node||!table)return;
 const version=JSON.stringify([table.host,sharedBrew,brewError]);
 if(node.dataset.version===version)return;
 node.dataset.version=version;
 const entries=(sharedBrew||[]).flatMap(row=>{
  const item=shareableEntry(row.entry);
  if(!item||!isId(row.id))return [];
  return ['<article class="fm-threat"><strong>'+h(item.name)+'</strong><span>'+h(item.type)+'</span>'+
   boardButton('brew-view:'+row.id,'Ver')+boardButton('brew-copy:'+row.id,'Copiar ao Homebrew')+
   (table.host?boardButton('brew-remove:'+row.id,'Retirar da mesa'):'')+'</article>'];
 }).join('');
 node.innerHTML='<section><h3>Homebrew da campanha</h3>'+(brewError?'<p>Homebrew indisponível · '+h(brewError)+'</p>':entries||'<p>Nenhum conteúdo publicado.</p>')+
  (table.host&&sharedBrew?boardButton('brew-share','Compartilhar Homebrew'):'')+'</section>';
}
async function brewAction(action){
 const [mode,id]=action.split(':');
 const room=currentId;
 if(mode==='brew-share'){
  if(!table.host)return;
  const choices=db().brew.filter(record=>isId(record.id)&&shareableEntry(record));
  if(!choices.length){toast('Crie uma habilidade, ritual, arma ou item no Homebrew primeiro.');return}
  modal('Compartilhar Homebrew','<label class="field">Conteúdo<select name="entry" required>'+choices.map(record=>
   '<option value="'+h(record.id)+'">'+h(record.name)+' · '+h(record.type)+'</option>').join('')+'</select></label><p>Os jogadores poderão ver e copiar os dados básicos desta criação.</p>',
  async(_,form)=>{
   if(room!==currentId||!table.host)throw Error('Abra novamente o painel desta mesa.');
   const record=choices.find(item=>item.id===form.elements.entry.value),entry=shareableEntry(record);
   if(!entry)throw Error('Escolha um conteúdo válido.');
   await account().mesaHomebrew('share',{room,id:record.id,entry});
   await loadHomebrew(room,revision);
  },'Compartilhar');
  return;
 }
 const entry=shareableEntry(sharedBrew?.find(row=>row.id===id)?.entry);
 if(!entry)return;
 if(mode==='brew-view'){
  modal(entry.name,'<p>'+h(entry.type)+'</p><p class="pre">'+h(entry.desc||'Sem descrição.')+'</p>',null,'');
 }else if(mode==='brew-copy'){
  const marker=room+':'+id;
  if(db().brew.some(item=>item.mesaSource18===marker)){toast('Esta criação já foi copiada.');return}
  db().brew.unshift({...entry,id:crypto.randomUUID(),book:'Homebrew',homebrew10:true,mesaSource18:marker});
  site.save();toast('Criação copiada ao seu Homebrew.');
 }else if(mode==='brew-remove'&&table.host&&confirm('Retirar este conteúdo da mesa?')){
  await account().mesaHomebrew('remove',{room,id});
  await loadHomebrew(room,revision);
 }
}
async function event(label,result,room=currentId){
 return call('event',{room,payload:{kind:'roll',text:String(label).slice(0,150),total:Number(result.total)||0,
  dice:(result.dice||[]).slice(0,60),sides:(result.diceSides09||[]).slice(0,60),notation:String(result.notation||'').slice(0,120),agentId:String(result.actor||selected||'').slice(0,64)}})
}
async function handle(action,button){
 if(action.startsWith('tab:')){sharedTab=action.slice(4);applyTab();return}
 if(action==='portrait-local'){const c=table.host&&localCampaign(currentId);if(c)window.FendaPortraitEditor09?.campaign(c);return}
 if(action.startsWith('sheet:')){const [,member,id]=action.split(':');const entry=sharedAgents(table).find(x=>x.member.id===member&&String(x.agent.id||'')===id);if(entry){const a=entry.agent;modal(a.name,'<p>'+h(a.class||'')+' · '+h(a.origin||'')+'</p><p>'+meters(a)+'</p><p>NEX '+h(a.nex??'—')+'%</p><p>Resumo compartilhado pelo dono da ficha.</p>',null,'')}return}
 
 if(action.startsWith('brew-'))return brewAction(action);
 if(action==='board-notes'){editBoardNotes();return}
 if(action==='board-threat'){editBoardThreat('');return}
 if(action.startsWith('board-threat:')){editBoardThreat(action.slice(13));return}
 if(action.startsWith('board-remove:')){
  if(!table.host||!board)return;
  const id=action.slice(13),threat=board.threats.find(x=>x.id===id);
  if(threat&&confirm('Remover '+threat.name+' do painel?'))await saveBoard(board,{threats:board.threats.filter(x=>x.id!==id)});
  return
 }
 if(action==='invite'){
  const url=linkFor(table.invite);
  try{await navigator.clipboard.writeText(url);toast('Convite copiado.')}catch{modal('Convite da mesa','<input readonly value="'+h(url)+'">')};return
 }
 if(action==='rotate'){if(confirm('Renovar o convite da mesa?'))await roomCall('rotate')}
 if(action==='close'||action==='leave'){
  if(!confirm(action==='close'?'Encerrar a mesa e apagar o diário?':'Sair da mesa?'))return;
  await roomCall(action);if(action==='close'){const local=localCampaign(currentId);if(local){delete local.fendaMesa10;site.save()}}try{localStorage.removeItem(activeKey()+':'+currentId)}catch{}currentId='';table=null;board=null;sharedBrew=null;brewError='';selected='';remember();go('campaigns');return
 }
 if(action.startsWith('kick:')&&confirm('Remover este jogador e renovar o convite?'))await roomCall('kick',{member:action.slice(5)});
 if(['start','next','stop'].includes(action)){
  const old=table.combat,next=structuredClone(old);
  if(action==='start'){
   next.order=sharedAgents(table).map(({agent:s,id})=>{
    const n=Math.max(-30,Math.min(50,Math.trunc(Number(s.initiativeDice)||0)));
    return {id,name:s.name,value:test({roll:n},'ROLL',Number(s.initiativeBonus)||0).total}
   });
   for(const threat of board?.threats||[]){
    if(threat.visible&&threat.hp>0)next.order.push({id:threat.id,name:threat.name,value:threat.initiative});
   }
   next.order.sort((a,b)=>b.value-a.value);next.turn=0;next.round=1;
   if(!next.order.length)throw Error('Compartilhe ao menos uma ficha antes de iniciar o combate.')
  }
  if(action==='next'&&next.order.length){next.turn++;if(next.turn>=next.order.length){next.turn=0;next.round++}}
  if(action==='stop'){next.order=[];next.turn=0;next.round=1}
  await roomCall('combat',{expected:old,combat:next})
 }
 await refresh()
}
function open(c){
 if(!account()?.active){toast('Entre na sua conta para abrir a mesa.');go('entrar');return}
 run(async()=>{const r=await call('open',{campaign:c.id,title:c.name});c.fendaMesa10=r.id;remember(r.id,roomChoice(r.id)||'');site.save();go('mesa-fenda/'+r.id)})
}
function joinBox(){
 if(!account()?.active){go('entrar');return}
 modal('Entrar por convite','<label>Link da mesa <input type="url" name="invite" required placeholder="https://…"></label>',v=>{
  const match=new URL(v.invite).hash.match(/^#convite-fenda\/([a-f0-9-]{36})$/i);
  if(!match||!isId(match[1]))throw Error('Cole um convite do FENDA.');
  go('convite-fenda/'+match[1])
 },'Abrir convite')
}
async function list(){
 const box=document.querySelector('#mesa-list-10');if(!box||!account()?.active)return;
 try{
  const rooms=await call('list',{});if(!box.isConnected)return;
  box.innerHTML=rooms.length?'<h2>Mesas compartilhadas</h2>'+'<div class="campaign-grid">'+rooms.filter(r=>!db().campaigns.some(c=>c.fendaMesa10===r.id)).map(r=>'<article class="ccard"><div class="coverpattern"></div><footer><div><b>'+h(r.title)+'</b><small>Campanha compartilhada</small></div>'+link('mesa-fenda/'+r.id,'Acessar','btn')+'</footer></article>').join('')+'</div>':'';
 }catch(e){if(box.isConnected)box.textContent=e.message}
}
async function sheetChanged(){
 if(!account()?.active)return;
 const old=recalled();
 if(!old?.room||site.conflict())return;
 if(currentId!==old.room||!table){currentId=old.room;selected=old.agent;table=await call('read',{room:old.room});signature=''}
 if(old.room===currentId&&old.agent===selected)await publish()
}
function report(a,label,result){
 if(!account()?.active||!a||result.secret||result.private||result.hidden)return;
 const old=recalled();if(!old?.room||!(old.agent===a.id||localCampaign(old.room)?.members?.includes(a.id)))return;
 event(label,result,old.room).catch(e=>toast('Rolagem feita. Envio à mesa falhou: '+e.message))
}
let scheduled;
function schedule(){clearTimeout(scheduled);scheduled=setTimeout(()=>sheetChanged().catch(()=>{}),600)}
async function remote(c){
 if(!c.fendaMesa10||!account()?.active)return [];
 const data=await call('read',{room:c.fendaMesa10});
 return roster(data).filter(m=>!m.mine&&m.snapshot.portrait).map(m=>{
  const id='mesa-'+m.id,portrait=m.snapshot.portrait;
  const rolls=data.events.flatMap(e=>{
   const p=e.payload;if(p.kind!=='roll'||p.seat!==m.id||(p.agentId&&portrait.id&&p.agentId!==portrait.id))return [];
   const r=FendaPortrait09.publicRoll({portraitPublic09:true,rollId09:'mesa-'+e.id,at:Date.parse(e.at),label:p.text,dice:p.dice,diceSides09:p.sides,notation:p.notation,total:p.total,portraitColor09:portrait.theme?.color,portraitSkin09:portrait.theme?.skin});
   return r?[r]:[]
  }).slice(-12);
  return {...portrait,id,rolls}
 })
}
return {mount,list,open,joinBox,schedule,report,remote,shareableEntry,sharedAgents};
};

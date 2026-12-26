/* Importa somente os dados da ficha selecionada. Não transporta dados de login. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FendaImport24=api;
})(globalThis,function factory(){
'use strict';
const hosts={cesar:['cesarop.com','www.cesarop.com'],fichas:['fichasop.com','www.fichasop.com']};
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const str=(v,max=16000)=>typeof v==='string'||typeof v==='number'?String(v).trim().slice(0,max):'';
const num=(v,fallback=0)=>{if(v==null||v==='')return fallback;const n=Number(String(v).replace(',','.').replace(/%$/,''));return Number.isFinite(n)?Math.max(-99999,Math.min(99999,n)):fallback};
const integer=(v,f=0)=>Math.round(num(v,f));
const bounded=(v,min,max,f)=>Math.max(min,Math.min(max,integer(v,f)));
const uid=()=>globalThis.crypto?.randomUUID?.()||'import-'+Math.random().toString(36).slice(2)+Date.now().toString(36);
const list=v=>Array.isArray(v)?v.slice(0,500):[];
const keys={'Acrobacia':'AGI','Adestramento':'PRE','Artes':'PRE','Atletismo':'FOR','Atualidades':'INT','Ciências':'INT','Crime':'AGI','Diplomacia':'PRE','Enganação':'PRE','Fortitude':'VIG','Furtividade':'AGI','Iniciativa':'AGI','Intimidação':'PRE','Intuição':'PRE','Investigação':'INT','Luta':'FOR','Medicina':'INT','Ocultismo':'INT','Percepção':'PRE','Pilotagem':'AGI','Pontaria':'AGI','Profissão':'INT','Reflexos':'AGI','Religião':'PRE','Sobrevivência':'INT','Tática':'INT','Tecnologia':'INT','Vontade':'PRE'};
const attr={agi:'AGI',agilidade:'AGI',agility:'AGI',for:'FOR',forca:'FOR',strength:'FOR',int:'INT',intelecto:'INT',intellect:'INT',pre:'PRE',presenca:'PRE',presence:'PRE',vig:'VIG',vigor:'VIG'};
const canonical=v=>Object.keys(keys).find(k=>norm(k)===norm(str(v).replace(/[+*]/g,'')));
function parseLink(input){
 let value=str(input,1200);
 const md=value.match(/^\[[^\]]*\]\((https?:\/\/[^\s)]+)\)$/i);if(md)value=md[1];
 if(/^(?:www\.)?(?:cesarop\.com|fichasop\.com)\//i.test(value))value='https://'+value;
 let u;try{u=new URL(value)}catch{throw Error('Cole um link completo, começando com https://.')}
 if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Use um link HTTPS oficial.');
 if(hosts.fichas.includes(u.hostname)){
  const m=u.pathname.match(/^\/fichas\/([a-z0-9-]{16,80})\/?$/i);if(m)return {provider:'fichas',kind:'shared',id:m[1],url:'https://fichasop.com/fichas/'+m[1]};
  // Link de cópia oficial: leitura pública autorizada pelo proprietário.
  const copy=u.pathname.match(/^\/copiar-ficha\/([A-Za-z0-9_-]{16,128})\/?$/);if(copy)return {provider:'fichas',kind:'copy',id:copy[1],url:'https://fichasop.com/copiar-ficha/'+copy[1]};
 }
 if(hosts.cesar.includes(u.hostname)){
  const m=u.pathname.match(/^\/ficha\/([\w-]{16,80})\/?$/);if(m)return {provider:'cesar',kind:'shared',id:m[1],url:'https://cesarop.com/ficha/'+m[1]};
  const slot=u.searchParams.get('slot');if(u.pathname==='/'&&slot&&/^[\w-]{1,64}$/.test(slot))return {provider:'cesar',kind:'slot',id:slot,url:'https://cesarop.com/?slot='+encodeURIComponent(slot)};
 }
 throw Error('Use o Link de cópia do Fichas OP (/copiar-ficha/…), o link público da ficha (/fichas/…) ou o endereço do César OP (/ficha/… ou ?slot=…).');
}
const cat=v=>['0','I','II','III','IV'].includes(str(v).toUpperCase())?str(v).toUpperCase():['0','I','II','III','IV'][bounded(v,0,4,0)];
const damage=v=>str(v,100);
const desc=v=>str(v);
const image=v=>typeof v==='string'&&v.length<=1500000&&/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(v)?v:'';
const skillRow=(bag,name,at,train,other,warnings)=>{const k=canonical(name);if(!k){if(str(name))warnings.add('Perícias personalizadas sem campo equivalente foram omitidas.');return}const t=integer(train),o=num(other);bag[k]={at:attr[norm(at)]||keys[k],train:[0,5,10,15].includes(t)?t:0,other:o+([0,5,10,15].includes(t)?0:t)}};
const make=(provider,name,fields,warnings)=>{
 if(!str(name,140))throw Error('Não foi encontrado um personagem válido no link.');
 if(['agi','for','int','pre','vig'].some(k=>fields[k]==null))throw Error('Não foi possível identificar os cinco atributos da ficha.');
 const a={id:uid(),name:str(name,140),player:'',photo:'',created:new Date().toLocaleDateString('pt-BR'),class:'Mundano',origin:'',path:'',rank:'Recruta',nex:0,movement:'9 m / 6 q',agi:1,for:1,int:1,pre:1,vig:1,armor:0,extra:0,protection:'',profs:'',resist:'',description:'',personality:'',historyText:'',goal:'',notes:'',skills:{},items:[],limit:1,auto:false,element:'',vd:20,def:10,penalty:0,capacity:null,dtBonus:0,conditions:[],hp:0,hpMax:0,san:0,sanMax:0,pe:0,peMax:0,...fields};
 if([a.hpMax,a.sanMax,a.peMax].some(x=>!Number.isFinite(x)))throw Error('Não foi possível identificar os recursos da ficha.');
 a.extra=a.def-10-a.agi-a.armor;
 return {agent:a,warnings:[...warnings],provider};
};
function fromCesar(raw){
 const d=raw?.data||raw,a=d?.attributes;if(!a||!d.name)throw Error('A página do César OP não disponibilizou a ficha.');
 const warnings=new Set(),skills={},items=[];
 const training={destreinado:0,treinado:5,veterano:10,expert:15};
 for(const x of list(d.skills))skillRow(skills,x.name,x.attribute,training[norm(x.training)]??num(x.training),num(x.otherBonus),warnings);
 for(const [key,type] of [['weapons','Arma'],['powers','Habilidade'],['rituals','Ritual'],['equipment','Item']]){
  for(const x of list(d[key])){
   const name=str(x.name||x.nome,140);if(!name)continue;
   const item={id:uid(),type,name,desc:desc(x.description||x.descricao||x.desc||x.effect),damage:damage(x.damage||x.dano),qty:bounded(x.quantity??x.quantidade,0,9999,1),weight:num(x.weight??x.espacos),category:cat(x.category??x.categoria)};
   if(type==='Arma')Object.assign(item,{skill:canonical(x.skill||x.pericia)||(/pontaria|fogo/i.test(str(x.attack||x.type))?'Pontaria':'Luta'),crit:bounded(x.critMargin??x.critico??x.crit,1,20,20),mult:bounded(x.critMultiplier??x.mult,1,10,2),bonus:num(x.bonus),range:str(x.range||x.alcance),damageType:str(x.damageType||x.tipoDano)});
   if(type==='Ritual')Object.assign(item,{circle:bounded(x.circle??x.circulo,1,4,1),element:str(x.element||x.elemento),cost:num(x.cost??x.custo,1),execution:str(x.execution||x.execucao),range:str(x.range||x.alcance),duration:str(x.duration||x.duracao),resistance:str(x.resistance||x.resistencia),disc:str(x.disc||x.discente),trueDesc:str(x.trueDesc||x.verdadeiro)});
   items.push(item);
  }
 }
 const nex=bounded(d.nex,0,99,5),photo=image(d.imageUrl);
 if(d.imageUrl&&!photo)warnings.add('A foto externa não foi incorporada. Adicione-a na ficha se necessário.');
 if(d.optRegrasPD)warnings.add('Determinação foi importada no campo de esforço. Confira a regra alternativa.');
 return make('cesar',d.name,{player:str(d.player,100),photo,class:str(d.classe,80)||'Mundano',origin:str(d.origin,100),path:str(d.trilha,100),rank:str(d.patente||d.prestigio,80)||'Recruta',nex,movement:str(d.deslocamento,80)||'9 m / 6 q',agi:num(a.agilidade,null),for:num(a.forca,null),int:num(a.intelecto,null),pre:num(a.presenca,null),vig:num(a.vigor,null),def:num(d.defesa,10+num(a.agilidade,1)),profs:str(d.proficiencias),resist:str(d.resistencias),description:str(d.aparencia),personality:str(d.personalidade),historyText:str(d.historico),goal:str(d.objetivo),notes:str(d.notes),skills,items,limit:Math.max(1,Math.floor(nex/5)),hp:num(d.hpCurrent),hpMax:num(d.hpMax,null),san:num(d.sanCurrent),sanMax:num(d.sanMax,null),pe:num(d.optRegrasPD?d.pdCurrent:d.ppCurrent),peMax:num(d.optRegrasPD?d.pdMax:d.ppMax,null)},warnings);
}
function fromFichas(raw){
 const p=raw?.props||raw,c=p?.character,s=p?.stats,n=p?.narrativa||{};if(!c?.name||!s)throw Error('A página do Fichas OP não disponibilizou a ficha.');
 const warnings=new Set(),items=[],skills={},seen=new Set();
 const add=x=>{if(str(x.name))items.push({id:uid(),...x,name:str(x.name,140)})};
 const weapons=list(p.armas),ids=new Set(weapons.map(w=>w.inventory_item?.id).filter(x=>x!=null));
 for(const i of list(p.itens))if(!ids.has(i.id))add({type:'Item',name:i.name,desc:desc(i.description),damage:'',qty:bounded(i.quantity,0,9999,1),weight:num(i.weight),category:cat(i.prestige_category)});
 for(const w of weapons){const i=w.inventory_item||{};add({type:'Arma',name:w.name||i.name||'Arma',desc:desc(w.description||i.description),damage:damage(w.damage),qty:bounded(i.quantity,0,9999,1),weight:num(i.weight),category:cat(i.prestige_category),skill:/pont|fogo/i.test(str(w.attack)+' '+str(w.type))?'Pontaria':'Luta',crit:bounded(w.crit_margin,1,20,20),mult:bounded(str(w.crit).match(/\d+/)?.[0],1,10,2),range:str(w.range),damageType:str(w.special),bonus:0,strength:false})}
 for(const h of [...list(p.habilidades),...list(p.poderes)]){const k=norm(h.name);if(seen.has(k))continue;seen.add(k);add({type:'Habilidade',name:h.name,desc:desc(h.description),damage:'',source:str(h.kind),cost:0})}
 for(const r of list(p.rituais)){const circle=bounded(str(r.circle).match(/\d+/)?.[0],1,4,1);add({type:'Ritual',name:r.name,desc:desc(r.effect),damage:damage(r.damage),circle,element:str(r.element),cost:[0,1,3,6,10][circle],execution:str(r.casting),range:str(r.range),duration:str(r.duration),resistance:str(r.resistance),discDamage:damage(r.damage2),trueDamage:damage(r.damage3),disc:str(r.discente_effect),trueDesc:str(r.verdadeiro_effect)})}
 for(const r of list(p.pericias?.linhas)){const train=num(r.bonus_treino);skillRow(skills,r.nome,r.atributo||r.atributo_padrao,train,num(r.bonus_total??r.bonus)-train,warnings)}
 const nex=bounded(c.level,0,99,5),limit=num(c.energy_per_round,1),pre=num(s.presence,null),dt=num(c.ritual_dt_override,10+num(c.ritual_dt_step)+num(pre)),photo=image(c.photo_url);
 if(c.photo_url&&!photo)warnings.add('A foto externa não foi incorporada. Adicione-a na ficha se necessário.');
 if(c.uses_determination)warnings.add('Determinação e regras alternativas devem ser conferidas manualmente.');
 return make('fichas',c.name,{player:str(c.player_name,100),photo,class:str(c.class,80)||'Mundano',origin:str(c.origin,100),path:str(c.path,100),rank:str(c.rank,80)||'Recruta',nex,movement:num(c.movement,9)+' m / '+num(c.movement,9)/1.5+' q',agi:num(s.agility,null),for:num(s.strength,null),int:num(s.intellect,null),pre,vig:num(s.vigor,null),def:num(s.passive,10+num(s.agility)),protection:list(p.itens).filter(i=>i.item_group==='protection').map(i=>str(i.name,120)).join(', '),profs:list(p.proficiencias).map(i=>str(i.name,120)).join(', '),resist:Object.entries(s).filter(([k,v])=>/^(resistance_|element_|mental$|physical$|ballistic$)/.test(k)&&num(v)).map(([k,v])=>k+': '+num(v)).join(', '),description:str(n.appearance),historyText:str(n.history),notes:[n.notes,n.quotes,n.fears,n.encounter,n.worst_nightmare].map(v=>str(v)).filter(Boolean).join('\n\n'),skills,items,limit,element:str(c.affinity),capacity:num(p.carga?.maxima,null),dtBonus:dt-10-num(pre)-limit,hp:num(s.hp_current),hpMax:num(s.hp_max,null),san:num(s.sanity_current),sanMax:num(s.sanity_max,null),pe:num(s.energy_current),peMax:num(s.energy_max,null)},warnings);
}
function convert(provider,raw){if(provider==='cesar')return fromCesar(raw);if(provider==='fichas')return fromFichas(raw);throw Error('Origem da ficha não reconhecida.')}
const decodeHtml=v=>v.replace(/&(?:quot|apos|amp|lt|gt|#\d+|#x[0-9a-f]+);/gi,e=>{const v=e.slice(1,-1);const chars={quot:'"',apos:"'",amp:'&',lt:'<',gt:'>'};if(chars[v]!=null)return chars[v];try{return String.fromCodePoint(v[1]==='x'||v[1]==='X'?parseInt(v.slice(2),16):Number(v.slice(1)))}catch{return e}});
function parsePage(text){
 try{return JSON.parse(text)}catch{}
 const m=String(text).match(/\bdata-page\s*=\s*(["'])([\s\S]*?)\1/i);
 if(m){try{return JSON.parse(decodeHtml(m[2]))}catch{}}
 throw Error('O site não devolveu os dados da ficha. Abra a ficha no navegador e use a cópia assistida.');
}
function validateCopy(pack){
 if(!pack||pack.format!=='fenda-link-24'||!['cesar','fichas'].includes(pack.provider)||!pack.agent)throw Error('Cole os dados gerados pelo favorito Copiar ficha para FENDA.');
 const x=pack.agent,warnings=new Set(list(pack.warnings).map(v=>str(v,300)).filter(Boolean).slice(0,20)),fields={};
 for(const k of ['player','class','origin','path','rank','movement','protection','profs','resist','description','personality','historyText','goal','notes','element'])fields[k]=str(x[k],['description','personality','historyText','goal','notes','resist','profs','protection'].includes(k)?16000:140);
 for(const k of ['agi','for','int','pre','vig','hp','hpMax','san','sanMax','pe','peMax','nex','def','armor','limit','dtBonus']){fields[k]=num(x[k],null);if(fields[k]==null)throw Error('Ficha incompleta. Copie os dados novamente.')}
 fields.nex=bounded(fields.nex,0,99,0);fields.capacity=num(x.capacity,null);fields.photo=image(x.photo);fields.skills={};fields.items=[];
 for(const [name,v] of Object.entries(x.skills||{}).slice(0,100))if(v&&typeof v==='object')skillRow(fields.skills,name,v.at,v.train,v.other,warnings);
 for(const i of list(x.items)){
  if(!i||!['Arma','Item','Ritual','Habilidade'].includes(i.type)||!str(i.name))continue;
  const item={id:uid(),type:i.type,name:str(i.name,140),desc:desc(i.desc),damage:damage(i.damage)};
  for(const k of ['range','damageType','source','element','execution','duration','resistance','disc','trueDesc','discDamage','trueDamage'])if(i[k]!=null)item[k]=str(i[k],k.endsWith('Damage')?100:16000);
  for(const k of ['cost','qty','weight','crit','mult','bonus','circle'])if(i[k]!=null)item[k]=num(i[k]);
  if(i.category!=null)item.category=cat(i.category);
  if(i.type==='Arma')item.skill=canonical(i.skill)||'Luta';
  if(i.strength===true)item.strength=true;
  fields.items.push(item);
 }
 return make(pack.provider,x.name,fields,warnings);
}
// Also accepts the provider's original response copied by the user. All parsing
// happens locally and only the selected sheet is passed to the preview.
function parseCopied(text){
 if(typeof text!=='string'||!text.trim())throw Error('Cole os dados da ficha.');
 if(text.length>3000000)throw Error('Os dados copiados são grandes demais. Importe um JSON.');
 const raw=parsePage(text.trim());
 if(raw?.format==='fenda-link-24')return {format:'fenda-link-24',...validateCopy(raw)};
 const p=raw?.props||raw,d=raw?.data||raw;
 if(p?.character?.name&&p?.stats)return {format:'fenda-link-24',...convert('fichas',raw)};
 if(d?.name&&d?.attributes)return {format:'fenda-link-24',...convert('cesar',raw)};
 throw Error('O conteúdo não contém os dados completos de uma ficha do César OP ou Fichas OP.');
}
function matchesTransfer(expected,origin,link){
 try{
  const a=typeof expected==='string'?parseLink(expected):expected,b=parseLink(link);
  return !!a&&a.provider===b.provider&&a.kind===b.kind&&a.id===b.id&&hosts[b.provider].some(h=>origin==='https://'+h);
 }catch{return false}
}
function bookmarklet(){
 // Injetamos apenas este conversor local; não carregamos scripts remotos na página de origem.
 const work=async function(api){
  try{
   const link=api.parseLink(location.href);let raw;
   if(link.provider==='cesar'){
    raw=window.OP?.S?.data;
    if(!raw?.name){const path=link.kind==='slot'?'/api/fichas/':'/api/ficha-compartilhada/';const r=await fetch(path+encodeURIComponent(link.id),{credentials:'same-origin',redirect:'error'});if(!r.ok)throw Error('Abra a ficha com sua conta autorizada.');raw=await r.json()}
   }else{
    const node=document.querySelector('[data-page]');if(node){try{raw=JSON.parse(node.getAttribute('data-page'))}catch{}}
    if(!raw?.props?.character&&!raw?.character){const r=await fetch(location.pathname,{credentials:'same-origin',redirect:'error',headers:{Accept:'text/html'}});if(!r.ok)throw Error('Abra a ficha com sua conta autorizada.');raw=api.parsePage(await r.text())}
   }
   const data=api.convert(link.provider,raw),payload={format:'fenda-link-24',...data},pack=JSON.stringify(payload);
   // A transferência só é enviada ao domínio FENDA conhecido, sem sessão, cookies ou HTML bruto.
   const origin='https://fenda-rpg-omega.vercel.app';
   if(window.opener&&!window.opener.closed){
    const request=globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random();
    const delivered=await new Promise(resolve=>{
     let timer;const done=value=>{clearTimeout(timer);window.removeEventListener('message',ack);resolve(value)};
     const ack=e=>{if(e.source===window.opener&&e.origin===origin&&e.data?.type==='fenda-import-ack27'&&e.data.request===request)done(true)};
     window.addEventListener('message',ack);timer=setTimeout(()=>done(false),1500);
     try{window.opener.postMessage({type:'fenda-import-sheet27',request,link:link.url,pack:payload},origin)}catch{done(false)}
    });
    if(delivered){alert('Ficha enviada! Volte à aba FENDA para conferir e salvar.');return}
   }
   try{await navigator.clipboard.writeText(pack);alert('Ficha copiada! Volte ao FENDA e cole os dados no campo de cópia assistida.')}
   catch{const box=document.createElement('textarea');box.value=pack;box.setAttribute('readonly','');box.style.cssText='position:fixed;inset:10%;width:80%;height:80%;z-index:2147483647;background:white;color:black;';document.body.append(box);box.focus();box.select();alert('Copie o texto selecionado e volte ao FENDA.');box.addEventListener('blur',()=>box.remove(),{once:true})}
  }catch(e){alert('FENDA: '+e.message)}
 };
 return 'javascript:'+encodeURIComponent('void(('+work.toString()+')(('+factory.toString()+')()))');
}
return {parseLink,convert,parsePage,validateCopy,bookmarklet,matchesTransfer,parseCopied};
});

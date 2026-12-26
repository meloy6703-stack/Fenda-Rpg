/* FENDA Portrait: modelo e renderizador compartilhados pelo editor e OBS. */
(function(root){
'use strict';
const states=['dying','insane','hurt','normal'], names={normal:'Normal',hurt:'Machucado',dying:'Morrendo',insane:'Enlouquecendo'};
const photoKeys=['normalPhoto','hurtPhoto','dyingPhoto','insanePhoto','framePhoto','backgroundPhoto'];
const n=(x,d=0)=>Number.isFinite(Number(x))?Number(x):d;
const clamp=(x,min,max,d)=>Math.max(min,Math.min(max,n(x,d)));
const col=(x,d)=>/^#[0-9a-f]{6}$/i.test(x||'')?x:d;
const label=x=>String(x??'').slice(0,100);
const compact={priority:['dying','insane','hurt'],showName:true,showHP:true,showSAN:true,showPE:true,showRoll:true,hold:4,spin:650,zoom:100,x:50,y:50,dieSize:18,dieX:50,dieY:48,nameX:95,nameY:6,hpX:95,hpY:25,sanX:95,sanY:47,peX:5,peY:88,textSize:7,frameColor:'#9b68d8',nameColor:'#ffffff',hpColor:'#ff525e',sanColor:'#62bdfa',peColor:'#ffd45c',font:'Arial',shadow:true};
const shrine={...compact,template:'shrine',nameX:47,nameY:6,hpX:43,hpY:44,sanX:43,sanY:65,peX:5,peY:70,dieX:26.5,dieY:56.5,dieSize:30,spin:1050,textSize:8,font:'Georgia',nameColor:'#ffe4ed',hpColor:'#fff0f0',sanColor:'#edf5ff',peColor:'#ffe175'};
const defaults=shrine;
const templates={shrine,compact:{...compact,template:'compact'}};
function portraitSize(c){return c?.template==='compact'?{width:600,height:800}:{width:1344,height:756}}
function fitSlot(c,slot,layout){
 if(c.template==='compact')return slot;
 const scale=(16/9)*layout.height/layout.width;
 const w=Math.min(slot.w,slot.h*scale);
 return {...slot,w,h:w/scale}
}
function settings(v={}){
 const standard=templates[v.template]===templates.compact?templates.compact:shrine;
 const r={...standard};
 // Os padrões gravados pelo checkpoint anterior acompanham o novo tema; ajustes manuais permanecem.
 if(v.template==='shrine'&&v.designRev!==15){
  const previous={dieX:25,dieY:55,dieSize:23,spin:650};
  if(v.designRev===14){
   Object.assign(previous,{nameY:4,hpX:43.5,hpY:40,sanX:43.5,sanY:61.5,peX:5.4,peY:68.5,textSize:10,font:'Fraunces'});
  }else if(v.designRev===12)previous.dieSize=16;
  else if(!v.designRev)Object.assign(previous,{nameY:5,hpX:46,hpY:43,sanX:46,dieSize:13});
  v={...v};
  for(const k of Object.keys(previous))if(v[k]===previous[k])delete v[k];
 }
 r.designRev=15;
 if(!v.template){
  v={...v};
  for(const k of ['nameX','nameY','hpX','hpY','sanX','sanY','peX','peY','dieX','dieY','dieSize','spin','textSize','nameColor','hpColor','sanColor','peColor','font']){
   if(v[k]===compact[k])delete v[k];
  }
 }
 for(const k of ['showName','showHP','showSAN','showPE','showRoll','shadow'])if(typeof v[k]==='boolean')r[k]=v[k];
 for(const k of ['x','y','dieX','dieY','nameX','nameY','hpX','hpY','sanX','sanY','peX','peY'])r[k]=clamp(v[k],0,100,standard[k]);
 for(const [k,min,max] of [['hold',1,15],['spin',100,1800],['zoom',50,250],['textSize',3,12],['dieSize',8,32]])r[k]=clamp(v[k],min,max,standard[k]);
 for(const k of ['frameColor','nameColor','hpColor','sanColor','peColor'])r[k]=col(v[k],standard[k]);
 if(['Fraunces','Arial','Georgia','Trebuchet MS','Courier New'].includes(v.font))r.font=v.font;
 if(Array.isArray(v.priority)&&v.priority.length===3&&new Set(v.priority).size===3&&v.priority.every(x=>states.slice(0,3).includes(x)))r.priority=v.priority.slice();
 for(const k of photoKeys)if(typeof v[k]==='string')r[k]=v[k];
 r.transforms={};
 for(const st of states){const t=v.transforms?.[st]||{};r.transforms[st]={x:clamp(t.x,0,100,r.x),y:clamp(t.y,0,100,r.y),zoom:clamp(t.zoom,50,250,r.zoom)}}
 return r
}
function state(a,c=settings(a.portrait09)){
 const active={dying:n(a.hp)<=0,insane:!a.fenda10?.noSan&&n(a.san)<=0,hurt:n(a.hpMax)>0&&n(a.hp)*2<=n(a.hpMax)};
 return c.priority.find(k=>active[k])||'normal'
}
function publicRoll(x){
 if(!x?.portraitPublic09||x.secret||x.private||x.hidden||x.message8)return null;
 return {id:label(x.rollId09),at:n(x.at),label:label(x.label),dice:(Array.isArray(x.dice)?x.dice:[]).filter(Number.isFinite).slice(0,60),sides:(Array.isArray(x.diceSides09)?x.diceSides09:[]).slice(0,60).map(v=>clamp(v,2,10000,20)),modifiers:(String(x.notation||'').match(/[+-]?[^+-]+/g)||[]).filter(v=>/^[+-]?\d+$/.test(v)).map(Number).filter(Number.isFinite).slice(0,20),total:n(x.total),color:col(x.portraitColor09,'#b487f5'),skin:typeof x.portraitSkin09==='number'?x.portraitSkin09:-1}
}
function publicSettings(c){const o=settings(c);for(const k of photoKeys)delete o[k];return o}
function layout(v={},ids=[]){
 const width=Math.round(clamp(v.width,480,3840,1920)),height=Math.round(clamp(v.height,360,2160,1080)),columns=Math.round(clamp(v.columns,1,10,Math.min(5,Math.max(1,ids.length))));
 const roster=Array.isArray(v.slots)?v.slots:ids.map(id=>({id}));
 const selected=roster.filter(s=>ids.includes(s.id)).filter((s,i,a)=>a.findIndex(x=>x.id===s.id)===i).slice(0,10);
 return {width,height,columns,slots:selected.map((s,i)=>{
 const rows=Math.max(1,Math.ceil(selected.length/columns)),w=clamp(s.w,5,100,100/columns),h=clamp(s.h,5,100,100/rows);
 return {id:s.id,x:clamp(s.x,0,100-w,100*(i%columns)/columns),y:clamp(s.y,0,100-h,100*Math.floor(i/columns)/rows),w,h}
 })}
}
function safeImage(src,allowLocal=false){
 if(typeof src!=='string')return '';
 if(allowLocal&&(/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/=]+$/i.test(src)||src.startsWith('blob:')))return src;
 try{const u=new URL(src);if(u.protocol==='https:'&&u.hostname==='qufupokahtkclzpuaujt.supabase.co'&&u.pathname.startsWith('/storage/v1/object/sign/fenda-imagens/'))return u.href}catch{}
 return ''
}
async function snapshot(a,history,resolve,theme={}){
 const c=settings(a.portrait09),imageKeys=Object.fromEntries(photoKeys.map(k=>[k,c[k]||'']));
 imageKeys.normalPhoto||=a.photo||'';
 const images={};await Promise.all(Object.entries(imageKeys).map(async([k,v])=>{if(v)images[k]=await resolve(v)||''}));
 const roll=history.filter(x=>x.actor===a.id).map(publicRoll).filter(x=>x?.id&&Date.now()-x.at<900000).slice(0,12).reverse();
 return {id:label(a.id),name:label(a.name),hp:n(a.hp),hpMax:n(a.hpMax),san:n(a.san),sanMax:n(a.sanMax),pe:n(a.pe),peMax:n(a.peMax),noSan:!!a.fenda10?.noSan,state:state(a,c),settings:publicSettings(c),images,rolls:roll,theme:{color:col(theme.color,'#b487f5'),skin:n(theme.id,-1)}}
}
function renderDeck(host,snap,{preview=false}={}){
 if(!host||!snap)return;
 const doc=host.ownerDocument, cfg=snap.layout||{...portraitSize(settings(snap.characters[0]?.settings)),slots:[{id:snap.characters[0]?.id,x:0,y:0,w:100,h:100}]};
 host.style.aspectRatio=cfg.width+'/'+cfg.height;
 const existing=new Map([...host.querySelectorAll('.fp-card')].map(el=>[el.dataset.actor,el]));
 for(const a of snap.characters||[]){
  const slot=cfg.slots.find(s=>s.id===a.id);if(!slot)continue;
  let card=existing.get(a.id);existing.delete(a.id);
  if(!card){card=doc.createElement('div');card.className='fp-card';card.dataset.actor=a.id;
   for(const k of ['background','photo','frame']){const img=doc.createElement('img');img.className='fp-'+k;img.alt='';img.hidden=true;
    if(k==='photo'){const mask=doc.createElement('div');mask.className='fp-photo-mask';mask.append(img);card.append(mask)}
    else card.append(img);
   }
   const ornament=doc.createElement('div');ornament.className='fp-ornament';ornament.setAttribute('aria-hidden','true');card.append(ornament);
   for(const k of ['name','hp','san','pe']){const text=doc.createElement('div');text.className='fp-stat fp-'+k;card.append(text)}
   const roll=doc.createElement('div');roll.className='fp-roll';roll.hidden=true;card.append(roll);host.append(card)}
  const c=settings(a.settings), st=states.includes(a.state)&&safeImage(a.images?.[a.state+'Photo'],preview)?a.state:'normal',tr=c.transforms[st]||c.transforms.normal;
  card.dataset.template=c.template;card.dataset.customFrame=String(!!safeImage(a.images?.framePhoto,preview));
  const box=fitSlot(c,slot,cfg);
  Object.assign(card.style,{left:box.x+'%',top:box.y+'%',width:box.w+'%',height:box.h+'%',fontFamily:c.font});
  card.style.setProperty('--frame',c.frameColor);card.style.setProperty('--text',c.textSize+'cqw');card.style.setProperty('--die-size',c.dieSize+'cqw');
  const setImage=(k,src)=>{const img=card.querySelector('.fp-'+k),u=safeImage(src,preview);if(u){if(img.getAttribute('src')!==u)img.src=u;img.hidden=false}else{img.hidden=true;img.removeAttribute('src')}};
  setImage('background',a.images?.backgroundPhoto);setImage('frame',a.images?.framePhoto);setImage('photo',a.images?.[st+'Photo']||a.images?.normalPhoto);
  // Carrega antecipadamente as demais imagens sem alterar o retrato.
  const urls=Object.values(a.images||{}).map(u=>safeImage(u,preview)).filter(Boolean);
  card._fpPreload??=new Map();for(const u of urls)if(!card._fpPreload.has(u)){const im=new Image();im.src=u;card._fpPreload.set(u,im)}
  for(const u of card._fpPreload.keys())if(!urls.includes(u))card._fpPreload.delete(u);
  const photo=card.querySelector('.fp-photo');photo.style.objectPosition=tr.x+'% '+tr.y+'%';photo.style.transform='scale('+tr.zoom/100+')';photo.style.transformOrigin=tr.x+'% '+tr.y+'%';
  const stat=(k,text,show,color,x,y)=>{const el=card.querySelector('.fp-'+k);el.hidden=!show;el.textContent=text;el.style.color=color;el.style.left=x+'%';el.style.top=y+'%';el.style.transform=c.template==='compact'?'translate('+(-x)+'%,0)':'';el.style.textShadow=!c.shadow?'none':c.template==='compact'?'0 2px 3px #000,0 0 5px #000':''};
  stat('name',label(a.name),c.showName,c.nameColor,c.nameX,c.nameY);
  const resources=resourceText(a);
  stat('hp',resources.hp,c.showHP,c.hpColor,c.hpX,c.hpY);
  stat('san',resources.san,c.showSAN&&!a.noSan,c.sanColor,c.sanX,c.sanY);
  stat('pe',resources.pe,c.showPE,c.peColor,c.peX,c.peY);
  card.querySelector('.fp-hp').setAttribute('aria-label','Vida '+resources.hp);
  card.querySelector('.fp-san').setAttribute('aria-label','Sanidade '+resources.san);
  card.querySelector('.fp-pe').setAttribute('aria-label','Esforço '+resources.pe);
  const roll=card.querySelector('.fp-roll');roll.style.left=c.dieX+'%';roll.style.top=c.dieY+'%';
  if(!c.showRoll){clearTimeout(card._fpTimer);card._fpQueue=[];card._fpBusy=false;roll.hidden=true}
  card._fpConfig=c;
  // Pixel dimensions also work on older OBS Chromium builds without cqw.
  const resize=()=>{const width=card.getBoundingClientRect().width;if(width>0){card.style.setProperty('--die-size',width*card._fpConfig.dieSize/100+'px');card.style.setProperty('--text',width*card._fpConfig.textSize/100+'px')}};
  resize();
  if(!card._fpResize&&typeof ResizeObserver==='function'){card._fpResize=new ResizeObserver(resize);card._fpResize.observe(card)}
 }
 for(const card of existing.values()){clearTimeout(card._fpTimer);card._fpResize?.disconnect();card.remove()}
}
function resourceText(a){
 return {hp:n(a.hp)+'/'+n(a.hpMax),san:n(a.san)+'/'+n(a.sanMax),pe:String(n(a.pe))};
}
const subtract3=(a,b)=>a.map((value,i)=>value-b[i]);
const dot3=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const cross3=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
function unit3(vector){
 const size=Math.hypot(...vector);
 return vector.map(value=>value/size);
}
function buildD20(){
 const golden=(1+Math.sqrt(5))/2;
 const points=[];
 for(const a of [-1,1])for(const b of [-golden,golden])points.push([0,a,b],[b,0,a],[a,b,0]);
 const edge=(a,b)=>Math.abs(Math.hypot(...subtract3(points[a],points[b]))-2)<1e-7;
 const faces=[];
 for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++){
  if(!edge(a,b))continue;
  for(let c=b+1;c<points.length;c++){
   if(!edge(a,c)||!edge(b,c))continue;
   const normal=cross3(subtract3(points[b],points[a]),subtract3(points[c],points[a]));
   faces.push(dot3(normal,points[a])>0?[a,b,c]:[a,c,b]);
  }
 }
 // A face que recebe o resultado termina voltada para a câmera, com a ponta para cima.
 const [a,b,c]=faces[0].map(i=>points[i]);
 const forward=unit3(cross3(subtract3(b,a),subtract3(c,a)));
 const right=unit3(subtract3(b,c));
 const up=unit3(cross3(forward,right));
 const vertices=points.map(point=>[dot3(point,right),dot3(point,up),dot3(point,forward)]);
 if(vertices[faces[0][0]][1]<vertices[faces[0][1]][1]){
  for(const point of vertices){point[0]*=-1;point[1]*=-1}
 }
 return {vertices,faces};
}
const d20Mesh=buildD20();
const dieLight=unit3([-.5,.75,1]);
function drawD20(context,progress,shrinking=false){
 const remaining=(1-progress)**2;
 const ax=remaining*5.6,ay=remaining*8.7,az=remaining*4.2;
 const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az);
 const points=d20Mesh.vertices.map(([x,y,z])=>{
  const ry=y*cx-z*sx,rz=y*sx+z*cx;
  const tx=x*cy+rz*sy,tz=-x*sy+rz*cy;
  return [tx*cz-ry*sz,tx*sz+ry*cz,tz];
 });
 const size=context.canvas.width,center=size/2;
 const scale=size*.245*(shrinking?progress:.66+.34*Math.min(1,progress*3));
 const screen=points.map(([x,y,z])=>{
  const perspective=8/(8-z);
  return [center+x*scale*perspective,center-y*scale*perspective];
 });
 const visible=[];
 for(const face of d20Mesh.faces){
  const [a,b,c]=face.map(index=>points[index]);
  const normal=unit3(cross3(subtract3(b,a),subtract3(c,a)));
  const z=(a[2]+b[2]+c[2])/3;
  if(dot3(normal,[-a[0],-a[1],8-a[2]])>0)visible.push({face,normal,z});
 }
 visible.sort((a,b)=>a.z-b.z);
 context.clearRect(0,0,size,size);
 context.globalAlpha=Math.min(1,progress*10);
 for(const {face,normal} of visible){
  const tone=Math.round(15+45*Math.max(0,dot3(normal,dieLight)));
  const [a,b,c]=face.map(index=>screen[index]);
  context.beginPath();
  context.moveTo(...a);context.lineTo(...b);context.lineTo(...c);context.closePath();
  context.fillStyle='rgb('+tone+','+(tone+8)+','+(tone+12)+')';
  context.strokeStyle='rgba(154,177,184,.52)';
  context.lineWidth=2.4;
  context.lineJoin='round';
  context.fill();context.stroke();
 }
 context.globalAlpha=1;
}
const dieAnimations=new WeakMap();
function addD20Mesh(doc,die,spin){
 const win=doc.defaultView;
 if(!win?.requestAnimationFrame)return;
 const canvas=doc.createElement('canvas');
 canvas.width=384;
 canvas.height=384;
 canvas.setAttribute('aria-hidden','true');
 let context;try{context=canvas.getContext('2d')}catch{return}
 if(!context)return;
 die.classList.add('fp-die-mesh');
 die.append(canvas);
 dieAnimations.set(die,{win,context});
 if(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  drawD20(context,1);
  return;
 }
 drawD20(context,1);
 animateD20(die,spin);
}
function animateD20(die,duration,reversed=false){
 const mesh=dieAnimations.get(die);
 if(!mesh)return;
 const {win,context}=mesh;
 if(mesh.frame)win.cancelAnimationFrame(mesh.frame);
 const started=win.performance.now();
 function frame(time){
  mesh.frame=0;
  if(!die.isConnected||die.closest('.fp-roll')?.hidden)return;
  const elapsed=Math.max(0,Math.min(1,(time-started)/duration));
  drawD20(context,reversed?1-elapsed:elapsed,reversed);
  if(elapsed<1)mesh.frame=win.requestAnimationFrame(frame);
 }
 mesh.frame=win.requestAnimationFrame(frame);
}
function startDieExit(die,spin){
 if(die.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return 0;
 const duration=Math.round(spin*.72);
 die.style.setProperty('--exit',duration+'ms');
 die.classList.add('fp-die-leaving');
 animateD20(die,duration,true);
 return duration;
}
function makeTotalDie(doc,roll,spin){
 const die=doc.createElement('span');
 die.className='fp-die fp-die-total';
 die.style.setProperty('--spin',spin+'ms');
 addD20Mesh(doc,die,spin);
 const value=doc.createElement('b');
 value.textContent=String(n(roll.total));
 value.style.setProperty('--result-size',Math.min(0.48,0.95/Math.max(2,value.textContent.length)));
 die.append(value);
 return die;
}
function enqueue(card,roll){
 if(!card||!card._fpConfig?.showRoll)return;
 card._fpQueue??=[];card._fpQueue.push(roll);if(card._fpQueue.length>30)card._fpQueue.shift();
 if(card._fpBusy)return;
 const next=()=>{
  const x=card._fpQueue.shift(),c=card._fpConfig,box=card.querySelector('.fp-roll');
  if(!x||!c.showRoll){card._fpBusy=false;box.hidden=true;box.replaceChildren();return}
  card._fpBusy=true;box.hidden=false;box.replaceChildren();
  let die;
  try{die=makeTotalDie(card.ownerDocument,x,c.spin)}catch(error){die=card.ownerDocument.createElement('span');die.className='fp-die fp-die-total';die.style.setProperty('--spin',c.spin+'ms');const b=card.ownerDocument.createElement('b');b.textContent=String(n(x.total));die.append(b)}
  const size=(card.getBoundingClientRect?.().width||0)*c.dieSize/100;
  if(size>0){die.style.width=size+'px';die.style.height=size+'px';die.querySelector('b').style.fontSize=(size*Math.min(.32,.95/Math.max(2,String(n(x.total)).length)))+'px'}
  box.append(die);
  card._fpTimer=setTimeout(()=>{
   if(!card.isConnected||box.hidden)return;
   const duration=startDieExit(die,c.spin);
   if(duration>0)card._fpTimer=setTimeout(next,duration);
   else next();
  },c.spin+c.hold*1000)
 };next()
}
function rollInbox(){
 let seeded=false,seen=new Set();
 return {reset(){seeded=false;seen.clear()},take(snap,now=Date.now()){
 const events=(snap.characters||[]).flatMap(a=>(Array.isArray(a.rolls)?a.rolls:[]).filter(r=>r?.id&&Number.isFinite(Number(r.total))).map(r=>({a,r}))).sort((x,y)=>x.r.at-y.r.at);
 const result=[];
 for(const event of events){const {a,r}=event,key=a.id+':'+r.id;if(seen.has(key))continue;
 seen.add(key);if((seeded&&now-Number(r.at)<900000)||(!seeded&&Math.abs(now-Number(r.at))<20000))result.push(event)}
 if(seen.size>1000)seen=new Set([...seen].slice(-500));seeded=true;return result
 }}
}
function receiver(host,{preview=false,onEvent=()=>{}}={}){
 const inbox=rollInbox();
 return {reset(){inbox.reset();for(const c of host.querySelectorAll('.fp-card')){clearTimeout(c._fpTimer);c._fpResize?.disconnect()}host.replaceChildren()},apply(snap){
  renderDeck(host,snap,{preview});
  for(const {a,r} of inbox.take(snap)){const card=[...host.querySelectorAll('.fp-card')].find(c=>c.dataset.actor===a.id);
  try{enqueue(card,r);onEvent({id:r.id,total:r.total,visible:!!card?._fpConfig?.showRoll})}catch(error){onEvent({id:r.id,total:r.total,visible:false,error:error.message})}}
 }}
}
const api={states,names,photoKeys,defaults,templates,portraitSize,fitSlot,settings,state,resourceText,makeTotalDie,buildD20,drawD20,layout,publicRoll,safeImage,snapshot,renderDeck,enqueue,receiver,rollInbox};
if(typeof module==='object'&&module.exports)module.exports=api;else root.FendaPortrait09=api;
})(globalThis);

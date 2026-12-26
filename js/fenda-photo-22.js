/* Editor de enquadramento local. Não envia a imagem até o usuário salvar. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function cropRect(w,h,ratio,zoom=1,x=50,y=50){
 const cw=Math.min(w,h*ratio)/zoom,ch=cw/ratio;
 return {x:(w-cw)*clamp(x,0,100)/100,y:(h-ch)*clamp(y,0,100)/100,w:cw,h:ch};
}
function encode(canvas){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Não foi possível gerar a imagem.')),'image/webp',.88))}
function attach(container,{input,source='',initial=null,preserveSource=false,ratio=1,onChange=()=>{}}={}){
 const panel=document.createElement('section');panel.className='crop22';
 panel.innerHTML='<div class="crop22-preview"><canvas width="320" height="'+Math.round(320/ratio)+'" aria-label="Prévia do recorte"></canvas></div><p class="muted" data-crop-status>Escolha uma foto para ajustar.</p><div class="crop22-sliders"><label>Zoom <input type="range" min="1" max="4" step=".01" value="1" data-crop="zoom"></label><label>Horizontal <input type="range" min="0" max="100" value="50" data-crop="x"></label><label>Vertical <input type="range" min="0" max="100" value="50" data-crop="y"></label></div><button type="button" class="btn outline small" data-crop-reset>Centralizar</button>';
 container.append(panel);
 const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),status=panel.querySelector('[data-crop-status]'),fields=Object.fromEntries([...panel.querySelectorAll('[data-crop]')].map(e=>[e.dataset.crop,e]));
 let img=null,changed=false,replaced=false,seq=0,loading=false,drag=null;
 const settings=()=>({zoom:Number(fields.zoom.value),x:Number(fields.x.value),y:Number(fields.y.value)});
 function paint(){ctx.clearRect(0,0,canvas.width,canvas.height);if(!img)return;const {zoom,x,y}=settings(),r=cropRect(img.width,img.height,ratio,zoom,x,y);ctx.drawImage(img,r.x,r.y,r.w,r.h,0,0,canvas.width,canvas.height)}
 function mark(){if(img){changed=true;paint();onChange()}}
 function set(v){for(const k of Object.keys(fields))fields[k].value=v?.[k]??(k==='zoom'?1:50);paint()}
 async function load(blob,isNew=false){
  const version=++seq;loading=true;status.textContent='Carregando foto…';
  try{if(!blob||blob.size>16000000||!/^image\/(png|jpeg|webp|gif|avif)$/.test(blob.type))throw Error('Use PNG, JPG, WebP, AVIF ou GIF de até 16 MB.');
   const candidate=await createImageBitmap(blob);if(version!==seq){candidate.close();return}
   img?.close();img=candidate;replaced=isNew;changed=isNew;set(isNew?null:initial);status.textContent='Arraste a foto ou use os controles para enquadrar.';onChange();
  }catch(e){if(version===seq){status.textContent=e.message;throw e}}
  finally{if(version===seq)loading=false}
 }
 input?.addEventListener('change',()=>{if(input.files[0])load(input.files[0],true).catch(()=>{})});
 Object.values(fields).forEach(e=>e.addEventListener('input',mark));
 panel.querySelector('[data-crop-reset]').onclick=()=>{set(null);mark()};
 canvas.addEventListener('pointerdown',e=>{if(!img)return;drag={x:e.clientX,y:e.clientY,...{start:settings()}};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag||!img)return;const r=cropRect(img.width,img.height,ratio,drag.start.zoom,drag.start.x,drag.start.y),box=canvas.getBoundingClientRect();
  fields.x.value=clamp(drag.start.x-(e.clientX-drag.x)*r.w/box.width/Math.max(1,img.width-r.w)*100,0,100);
  fields.y.value=clamp(drag.start.y-(e.clientY-drag.y)*r.h/box.height/Math.max(1,img.height-r.h)*100,0,100);mark()});
 canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
 let ready=source?fetch(source).then(r=>{if(!r.ok)throw Error('Não foi possível abrir a foto atual.');return r.blob()}).then(b=>{if(seq===0)return load(b)}).catch(e=>{if(seq===0)status.textContent=e.message}):Promise.resolve();
 return {load,ready,async save(){
  await ready;if(loading)throw Error('Aguarde a foto carregar.');if(!changed||!img)return null;
  const options=settings(),r=cropRect(img.width,img.height,ratio,options.zoom,options.x,options.y),out=document.createElement('canvas');out.width=ratio===1?480:960;out.height=Math.round(out.width/ratio);out.getContext('2d').drawImage(img,r.x,r.y,r.w,r.h,0,0,out.width,out.height);
  let original=null;if(replaced||preserveSource){const raw=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.width,img.height));raw.width=Math.max(1,Math.round(img.width*scale));raw.height=Math.max(1,Math.round(img.height*scale));raw.getContext('2d').drawImage(img,0,0,raw.width,raw.height);original=await encode(raw)}
  return {blob:await encode(out),original,options};
 },dispose(){seq++;img?.close();img=null}}
}
const api={cropRect,attach};if(typeof module==='object'&&module.exports)module.exports=api;else root.FendaPhoto22=api;
})(globalThis);

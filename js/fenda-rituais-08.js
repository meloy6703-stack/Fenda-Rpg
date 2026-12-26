/* Efeitos temporários da ficha: não altera atributos ou bônus permanentes. */
(function(root){
 'use strict';
 const versions=['Normal','Discente','Verdadeiro'];
 const num=v=>Number.isFinite(Number(v))?Number(v):0;
 const key=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const defaultConfig=(ritual,version)=>{
  const name=key(ritual.name),tier=Math.max(0,versions.indexOf(version));
  const base={dt:0,reduction:0,max:false,area:false};
  if(ritual.homebrew10)return base;
  if(name==='cineraria')return {dt:5,reduction:tier?2:0,max:tier===2,area:true};
  if(name==='armadura de sangue')return {...base,defense:[5,10,15][tier],physicalRD:[0,5,10][tier]};
  if(name==='coincidencia forcada')return {...base,skillBonus:tier===2?5:2};
  if(name==='amaldicoar arma'||name.startsWith('amaldicoar arma ('))return {...base,weapon:{damage:[1,2,4][tier]+'d6',element:ritual.element||'Paranormal'}};
  if(name==='arma atroz')return {...base,weapon:{attack:[2,5,5][tier],margin:tier===2?2:1,mult:tier===2?2:0}};
  return base;
 };
 const config=(ritual,version)=>{
  const base=defaultConfig(ritual,version), c=ritual.automation08?.[version];
  if(!c)return base;
  const result={dt:num(c.dt),reduction:Math.max(0,num(c.reduction)),max:!!c.max,area:!!c.area};
  const attribute=String(c.attribute||'').toLowerCase();
  if(['agi','for','int','pre','vig'].includes(attribute)){
   result.attribute=attribute;result.amount=Math.max(-30,Math.min(30,Math.trunc(num(c.amount))));
  }
  if(num(c.defense))result.defense=Math.max(-99,Math.min(99,Math.trunc(num(c.defense))));
  if(num(c.rounds)>0)result.rounds=Math.min(100,Math.trunc(num(c.rounds)));
  return result;
 };
 const choices=r=>r.homebrew10?[]:key(r.name)==='aprimorar mente'?['INT','PRE']:key(r.name)==='aprimorar fisico'?['AGI','FOR']:[];
 const weaponEffect=(r,version)=>!!config(r,version).weapon;
 const list=a=>Array.isArray(a.activeRituals08)?a.activeRituals08:[];
 const aggregate=a=>{
  const active=list(a).filter(e=>!e.area||e.inArea);
  return {dt:active.reduce((s,e)=>s+num(e.dt),0),reduction:active.reduce((s,e)=>s+num(e.reduction),0),max:active.some(e=>e.max)};
 };
 const cost=(a,base)=>num(base)<=0?0:Math.max(1,num(base)-aggregate(a).reduction);
 const attribute=(a,k)=>num(a[k])+list(a).filter(e=>!e.area||e.inArea).filter(e=>e.attribute===k).reduce((v,e)=>v+num(e.amount),0);
 const active=a=>list(a).filter(e=>!e.area||e.inArea);
 const bonus=(a,field)=>active(a).reduce((sum,e)=>sum+num(e[field]),0);
 const weapon=(a,id)=>active(a).filter(e=>e.weapon?.id===id).reduce((out,e)=>{
  const w=e.weapon;
  out.attack+=num(w.attack);out.margin+=num(w.margin);out.mult+=num(w.mult);
  if(w.damage)out.extra.push([w.element,w.damage]);
  return out;
 },{attack:0,margin:0,mult:0,extra:[]});
 const activate=(a,ritual,version,inArea,choice,weaponId)=>{ 
  const c=config(ritual,version), opts=choices(ritual);
  const selected=c.attribute||(opts.includes(choice)?choice.toLowerCase():null);
  if(!c.dt&&!c.reduction&&!c.max&&!selected&&!c.defense&&!c.skillBonus&&!(c.weapon&&weaponId))return false;
  if(c.weapon&&!weaponId)return false;
  if(c.weapon)c.weapon={...c.weapon,id:weaponId};
  const id=key(ritual.name);
  a.activeRituals08=[...list(a).filter(e=>e.key!==id),{key:id,itemId:ritual.id,name:ritual.name,version,...c,inArea:!!inArea,attribute:selected,amount:c.attribute?c.amount:selected?Math.max(1,versions.indexOf(version)+1):0}];
  return true;
 };
 const end=(a,k)=>{a.activeRituals08=list(a).filter(e=>e.key!==k)};
 const area=(a,k)=>{const e=list(a).find(e=>e.key===k);if(e&&e.area)e.inArea=!e.inArea};
 const tick=a=>{
  const effects=list(a);if(!effects.some(e=>Number.isInteger(e.rounds)&&e.rounds>0))return [];
  const expired=effects.filter(e=>e.rounds===1).map(e=>e.name);
  a.activeRituals08=effects.filter(e=>e.rounds!==1).map(e=>e.rounds>1?{...e,rounds:e.rounds-1}:e);
  return expired;
 };
 const dt=a=>10+num(a.limit)+attribute(a,'pre')+num(a.dtBonus)+aggregate(a).dt;
 const api={versions,config,list,aggregate,cost,activate,end,area,dt,attribute,choices,tick,weaponEffect,weapon,bonus};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.FendaRitual08=api;
})(globalThis);

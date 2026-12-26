export function rngSeguro(n){const c=globalThis.crypto,b=new Uint32Array(1),l=4294967296-4294967296%n;do c.getRandomValues(b);while(b[0]>=l);return b[0]%n+1}
const FORM=/^(\d{1,3})d(\d{1,4})((?:[+-]\d+)*)(?:[×x](\d+))?$/i;
export function rolar(expr,{maximo=false,multDados=1,extra=[],rng=rngSeguro}={}){
 const partes=[expr,...extra].map(e=>{const m=FORM.exec(String(e).replace(/\s/g,''));if(!m||+m[1]<1||+m[2]<2)throw Error('Dados inválidos: '+e);return m});
 let total=0;const grupos=partes.map(m=>{const q=+m[1]*multDados,f=+m[2],dados=Array.from({length:q},()=>maximo?f:rng(f)),mod=(m[3].match(/[+-]\d+/g)||[]).reduce((a,v)=>a+Number(v),0);
  const sub=(dados.reduce((a,b)=>a+b,0)+mod)*Number(m[4]||1);total+=sub;return {faces:f,dados,mod,subtotal:sub}});
 return {total,grupos,maximo}}
/** Teste de Ordem: atributo + dadosExtras d20; se o total de dados for <=0 rola 2+|n| e fica com o menor. */
export function teste({atributo,bonus=0,dadosExtras=0,margem=20,rng=rngSeguro}){
 const n=atributo+dadosExtras,pior=n<=0,q=pior?2-n:n,dados=Array.from({length:q},()=>rng(20)),escolhido=pior?Math.min(...dados):Math.max(...dados);
 return {dados,escolhido,pior,bonus,total:escolhido+bonus,critico:escolhido>=margem}}

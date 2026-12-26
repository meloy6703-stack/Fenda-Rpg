export const nivelDeNex=nex=>nex>=99?20:Math.max(0,Math.floor(nex/5));
export const circuloMaximo=nex=>nex>=85?4:nex>=55?3:nex>=25?2:1;
export const CLASSES={combatente:{pv:[20,4],pe:[2,2],san:[12,3]},especialista:{pv:[16,3],pe:[3,3],san:[16,4]},ocultista:{pv:[12,2],pe:[4,4],san:[20,5]},mundano:{pv:[8,0],pe:[1,0],san:[8,0]}};
/** Recursos pela tabela da classe. nivel pode ser informado (regra opcional de nível separado do NEX). */
export function recursos({classe,nex=5,nivel,estagio=1,vig=1,pre=1}){
 if(classe==='sobrevivente'){const m=Math.max(0,estagio-1);return {pvMax:8+vig+2*m,peMax:2+pre+m,sanMax:8+2*m,limitePE:1}}
 const c=CLASSES[classe];if(!c)throw Error('Classe sem progressão automática: '+classe);
 const n=nivel??nivelDeNex(nex),m=Math.max(0,n-1);
 return {pvMax:c.pv[0]+vig+m*(c.pv[1]+(c.pv[1]?vig:0)),peMax:c.pe[0]+pre+m*(c.pe[1]+(c.pe[1]?pre:0)),sanMax:c.san[0]+m*c.san[1],limitePE:Math.max(1,n)}}

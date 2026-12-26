import {efeitosDe} from './adaptador.mjs';
const AUTO=/equipad|empunhad|vestid|usando|portad|arma modificada|^$/i;
export class Inventario{
 constructor(ficha,itens=[]){this.ficha=ficha;this.itens=structuredClone(itens)}
 adicionar(reg,quantidade=1){const i={uid:`${reg.id}@${this.itens.length+1}`,reg:structuredClone(reg),quantidade,equipado:false,modificacoes:[],maldicoes:[]};this.itens.push(i);return i}
 get(uid){const i=this.itens.find(x=>x.uid===uid);if(!i)throw Error('Item não encontrado');return i}
 equipar(uid){const i=this.get(uid);if(i.equipado)return;i.equipado=true;this.#efeitos(i);this.ficha.emitir('item:equipado',{uid})}
 desequipar(uid){this.get(uid).equipado=false;this.ficha.removerFonte(uid);this.ficha.emitir('item:desequipado',{uid})}
 remover(uid){this.desequipar(uid);this.itens=this.itens.filter(x=>x.uid!==uid)}
 consumir(uid,n=1){const i=this.get(uid);if(i.quantidade<n)throw Error('Quantidade insuficiente');i.quantidade-=n;if(!i.quantidade&&i.equipado)this.desequipar(uid);return i.quantidade}
 modificar(uid,mod,tipo='modificacoes'){const i=this.get(uid);if(i[tipo].some(m=>m.id===mod.id))throw Error('Iguais não se acumulam');i[tipo].push(structuredClone(mod));if(i.equipado)this.#efeitos(i)}
 retirar(uid,modId){const i=this.get(uid);i.modificacoes=i.modificacoes.filter(m=>m.id!==modId);i.maldicoes=i.maldicoes.filter(m=>m.id!==modId);if(i.equipado)this.#efeitos(i)}
 #efeitos(i){this.ficha.removerFonte(i.uid);let n=0;for(const reg of [i.reg,...i.modificacoes,...i.maldicoes]){
   for(const e of efeitosDe(reg).automaticos){if(e.condicao&&!AUTO.test(e.textoCondicao||''))continue;if(/^(dados_dano|dano|ataque|margem_ameaca|multiplicador_critico|espacos|categoria_item)/.test(e.alvo))continue;this.ficha.aplicar({...e,fonte:i.uid,indice:n++,condicao:null})}}}
 categoria(uid){const i=this.get(uid),R={'0':0,I:1,II:2,III:3,IV:4};const base=R[i.reg.categoriaItem]??0;return base+i.modificacoes.length+(i.maldicoes.length?i.maldicoes.length+1:0)}
 /** Números finais da arma: base + modificações + maldições + efeitos ativos. */
 arma(uid,contexto={}){const i=this.get(uid),r=i.reg;const a={dano:r.danos?.[0]?.dados,tipo:(r.danos?.[0]?.tipo||'').toLowerCase(),margem:r.critico?.margem??20,multiplicador:r.critico?.multiplicador??2,ataque:0,bonusDano:0,danoExtra:[],avisos:[]};
  let ampliaMargem=0,dobra=false,dadosMais=0;
  for(const m of [...i.modificacoes,...i.maldicoes])for(const e of m.automacao||[]){
   if(e.natureza!=='condicional'||(e.condicao||'').startsWith('contra')){if(/dano|ataque|margem|multiplicador/.test(e.alvo||''))a.avisos.push(`${m.nome}: aplicar ao ativar`);continue}
   if(e.alvo==='ataque')a.ataque+=e.valor;else if(e.alvo==='dano'){typeof e.valor==='string'?a.danoExtra.push(e.valor):a.bonusDano+=e.valor}
   else if(e.alvo==='margem_ameaca')ampliaMargem+=e.valor;else if(e.alvo==='margem_ameaca_multiplicador')dobra=true;else if(e.alvo==='multiplicador_critico')a.multiplicador+=e.valor;else if(e.alvo==='dados_dano')dadosMais+=e.valor}
  for(const e of this.ficha.efeitos.filter(e=>!e.suspenso&&(!e.condicao||contexto[e.condicao])&&e.alvo.endsWith('.arma.'+uid))){
   const g=e.alvo.split('.')[0];if(g==='ataque')a.ataque+=e.valor;else if(g==='margem')ampliaMargem+=e.valor;else if(g==='multiplicador')a.multiplicador+=e.valor;else if(g==='dano')a.danoExtra.push(e.valor)}
  if(dobra)ampliaMargem+=21-a.margem;a.margem=Math.max(2,a.margem-ampliaMargem);
  if(dadosMais&&a.dano)a.dano=a.dano.replace(/^(\d+)/,q=>+q+dadosMais);
  return a}
 carga(){const usado=this.itens.reduce((s,i)=>s+Math.max(0,(i.reg.espacos||0)-(i.modificacoes.some(m=>/discret/i.test(m.nome))?1:0))*i.quantidade,0),max=this.ficha.calcular().capacidade;
  return {usado,max,sobrecarregado:usado>max,excedido:usado>max*2}}
 /** Aplica ou retira a penalidade de sobrecarga. */
 atualizarCarga(){this.ficha.removerFonte('sobrecarga');const c=this.carga();if(c.sobrecarregado)for(const [alvo,v] of [['defesa',5],['deslocamento',3],['pericias_carga',5]])this.ficha.aplicar({fonte:'sobrecarga',alvo,operacao:'subtrair',valor:v});return c}
}

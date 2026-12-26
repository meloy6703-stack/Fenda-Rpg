import {avaliar} from '../efeitos/formulas.mjs';
import {recursos,nivelDeNex} from './progressao.mjs';
const clone=x=>structuredClone(x);
export const OPERACOES=['somar','subtrair','multiplicar','dividir','definir','adicionar_dados','remover_dados','maximizar','aplicar_condicao','remover_condicao','conceder_resistencia','conceder_imunidade','alterar_custo','conceder_acao','recuperar','consumir'];
export const DURACOES=['permanente','instantanea','rodadas','cena','missao','sustentado','manual'];
const RECURSO={pv:'pvMax',pe:'peMax',san:'sanMax'};
const COMPOSTAS={con_fatigado:['con_fraco','con_vulneravel'],con_exausto:['con_debilitado','con_lento','con_vulneravel'],con_cego:['con_desprevenido','con_lento'],con_agarrado:['con_desprevenido','con_imovel'],con_enredado:['con_lento'],con_atordoado:['con_desprevenido'],con_surpreendido:['con_desprevenido']};
export class Ficha{
 static condicoesCatalogo={};
 static carregarCondicoes(registros){for(const c of registros)Ficha.condicoesCatalogo[c.id]=c.automacao.filter(r=>r.natureza!=='manual')}
 constructor(dados={},emitir=()=>{}){
  this.base={classe:'mundano',nex:0,nivel:null,automatica:true,atributos:{agi:1,for:1,int:1,vig:1,pre:1},pericias:{},defesa:null,deslocamento:9,atual:{},manual:{},afinidade:null,...clone(dados)};
  this.efeitos=[];this.emitir=emitir;this.seq=0;this.rodada=1;this.peTurno=0;this.usos={};this.historico=[];this.tokens=new Set();
  const d=this.calcular();for(const k in RECURSO)this.base.atual[k]??=d[RECURSO[k]];}
 /** Valores derivados; nunca altera this.base. contexto: {chaveCondicao:true}. */
 calcular(contexto={}){
  const b=this.base,at={...b.atributos},ativos=this.efeitos.filter(e=>!e.suspenso&&(!e.condicao||contexto[e.condicao]===true));
  const escolhidos=this.#acumular(ativos),num=(v,a)=>avaliar(v,{...a,nex:b.nex,nivel:b.nivel??nivelDeNex(b.nex)});
  const op=(x,e,a)=>{const v=num(e.valor??0,a);return e.operacao==='somar'||e.operacao==='alterar_custo'?x+v:e.operacao==='subtrair'?x-v:e.operacao==='multiplicar'?x*v:e.operacao==='dividir'&&v?Math.trunc(x/v):e.operacao==='definir'?v:x};
  const recalc={vig:b.atributos.vig,pre:b.atributos.pre};
  for(const e of escolhidos){const m=/^atributo\.(\w+)$/.exec(e.alvo);if(m&&m[1] in at){at[m[1]]=op(at[m[1]],e,b.atributos);if(e.recalculaRecursos&&m[1] in recalc)recalc[m[1]]=at[m[1]]}}
  const r=b.automatica?recursos({classe:b.classe,nex:b.nex,nivel:b.nivel??undefined,estagio:b.estagio??1,...recalc}):{pvMax:0,peMax:0,sanMax:0,limitePE:Math.max(1,b.nivel??nivelDeNex(b.nex))};
  Object.assign(r,b.manual);
  const s={...r,atributos:at,pericias:{...b.pericias},defesa:b.defesa??10+at.agi,deslocamento:b.deslocamento,dtRitual:0,dtHabilidade:0,capacidade:at.for?at.for*5:2,custoPE:0,custoRitual:0,resistencias:{},imunidades:[],condicoes:[],acoes:{padrao:1,movimento:1,reacao:1},dadosExtras:{},maximizados:[],outros:{}};
  s.dtRitual=s.dtHabilidade=10+s.limitePE+at.pre;
  const conds=new Set([...(b.condicoes||[]),...escolhidos.filter(e=>e.operacao==='aplicar_condicao').map(e=>e.valor)]);
  for(const c of conds)for(const x of COMPOSTAS[c]??[])conds.add(x);
  const deCond=[...conds].flatMap(c=>(Ficha.condicoesCatalogo[c]??[]).filter(r=>r.alvo).map(r=>({...r,fonte:c,alvo:r.alvo})));
  s.condicoes=[...conds];
  for(const e of [...escolhidos,...deCond]){const [g,n]=e.alvo.split('.');if(g==='atributo'||e.operacao==='aplicar_condicao')continue;
   if(e.operacao==='remover_condicao'){s.condicoes=s.condicoes.filter(c=>c!==e.valor);continue}
   if(e.operacao==='conceder_imunidade'){s.imunidades.push(n??e.valor);continue}
   if(e.operacao==='adicionar_dados'){(s.dadosExtras[e.alvo]??=[]).push(e.valor);continue}
   if(e.operacao==='maximizar'){s.maximizados.push(e.alvo);continue}
   if(e.operacao==='conceder_acao'){s.acoes[n]=(s.acoes[n]||0)+num(e.valor,at);continue}
   if(g==='resistencia'){s.resistencias[n]=op(s.resistencias[n]||0,e,at);continue}
   if(g==='pericia'){s.pericias[n]=op(s.pericias[n]||0,e,at);continue}
   if(Object.hasOwn(s,e.alvo)&&typeof s[e.alvo]==='number')s[e.alvo]=op(s[e.alvo],e,at);else s.outros[e.alvo]=op(s.outros[e.alvo]||0,e,at);}
  return s}
 /** Mesma fonte+alvo não acumula. grupo 'maior': só o maior valor do grupo. */
 #acumular(lista){const vistos=new Map(),soltos=[];for(const e of lista){
   const chave=e.grupo?`g:${e.grupo}:${e.alvo}`:`f:${e.fonte}:${e.alvo}:${e.operacao}:${e.indice??0}`,ant=vistos.get(chave);
   if(!ant||Math.abs(Number(e.valor)||0)>Math.abs(Number(ant.valor)||0))vistos.set(chave,e)}
  return [...vistos.values(),...soltos]}
 aplicar(efeito,{escolha}={}){
  const e=clone(efeito);if(!e.fonte||!e.alvo||!OPERACOES.includes(e.operacao))throw Error('Efeito inválido');
  e.duracao??={tipo:'manual'};if(!DURACOES.includes(e.duracao.tipo))throw Error('Duração inválida');
  if(e.escolhas){if(!e.escolhas.includes(escolha))throw Error('Escolha obrigatória: '+e.escolhas.join('/'));e.alvo=e.alvo.replace('?',escolha)}
  e.instancia=++this.seq;e.restantes=e.duracao.tipo==='rodadas'?e.duracao.n:null;this.efeitos.push(e);
  this.emitir('efeito:aplicado',{...e});if(e.operacao==='aplicar_condicao')this.emitir('condicao:aplicada',{condicao:e.valor});return e.instancia}
 remover(filtro){const sai=this.efeitos.filter(filtro);this.efeitos=this.efeitos.filter(e=>!sai.includes(e));for(const e of sai)this.emitir('efeito:encerrado',{...e});this.#limitar();return sai.length}
 removerFonte(f){return this.remover(e=>e.fonte===f)}
 suspender(i,v=true){const e=this.efeitos.find(x=>x.instancia===i);if(e)e.suspenso=v;this.#limitar()}
 fimCena(){this.remover(e=>['cena','sustentado','rodadas'].includes(e.duracao.tipo));for(const k in this.usos)if(k.startsWith('cena:'))delete this.usos[k]}
 fimMissao(){this.fimCena();this.remover(e=>e.duracao.tipo==='missao');this.usos={}}
 novaRodada(){this.rodada++;for(const e of this.efeitos)if(e.restantes!=null)e.restantes--;this.remover(e=>e.restantes!=null&&e.restantes<=0);for(const k in this.usos)if(k.startsWith('rodada:'))delete this.usos[k]}
 novoTurno(){this.peTurno=0}
 usar(id,periodo,limite=1){const k=`${periodo}:${id}`;if((this.usos[k]||0)>=limite)throw Error('Limite de uso por '+periodo);this.usos[k]=(this.usos[k]||0)+1}
 alterar(rec,delta){if(!(rec in RECURSO)||!Number.isFinite(delta))throw Error('Recurso inválido');
  const antes=this.base.atual[rec],max=this.calcular()[RECURSO[rec]];this.base.atual[rec]=Math.max(0,delta>0?Math.min(Math.max(max,antes),antes+delta):antes+delta);
  const d=this.base.atual[rec]-antes;this.emitir('recurso',{recurso:rec,delta:d});return d}
 /** Verifica limite de PE por turno e saldo antes de descontar. */
 gastarPE(custo,{contexto={},ignorarLimite=false}={}){
  const lim=this.calcular(contexto).limitePE;if(!ignorarLimite&&this.peTurno+custo>lim)throw Error(`Limite de PE por turno (${lim})`);
  if(this.base.atual.pe<custo)throw Error('PE insuficiente');this.peTurno+=custo;this.alterar('pe',-custo)}
 #limitar(){const d=this.calcular();for(const k in RECURSO)if(d[RECURSO[k]]>0&&this.base.atual[k]>d[RECURSO[k]])this.base.atual[k]=d[RECURSO[k]]}
 exportar(){return clone({versao:2,base:this.base,efeitos:this.efeitos,seq:this.seq,rodada:this.rodada,peTurno:this.peTurno,usos:this.usos,historico:this.historico,tokens:[...this.tokens]})}
 static importar(j,emitir){const d=typeof j==='string'?JSON.parse(j):j;if(d.versao!==2)throw Error('Versão de estado não suportada');const f=new Ficha(d.base,emitir);Object.assign(f,{efeitos:clone(d.efeitos),seq:d.seq,rodada:d.rodada,peTurno:d.peTurno,usos:clone(d.usos),historico:clone(d.historico),tokens:new Set(d.tokens)});return f}
}

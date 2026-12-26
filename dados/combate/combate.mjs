import {teste,rolar,rngSeguro} from '../rolagens/dados.mjs';
export class Combate{
 constructor({emitir=()=>{},multiplicadorVulnerabilidade=null}={}){this.emitir=emitir;this.mult=multiplicadorVulnerabilidade;this.ordem=[];this.turno=0;this.rodada=0;this.ativo=false;this.log=[]}
 /** participantes: [{ficha,id,atributo,bonus,dadosExtras}] */
 iniciar(ps,rng=rngSeguro){this.ordem=ps.map(p=>({...p,iniciativa:p.iniciativa??teste({atributo:p.atributo??p.ficha.calcular().atributos.agi,bonus:p.bonus??0,dadosExtras:p.dadosExtras??0,rng}).total})).sort((a,b)=>b.iniciativa-a.iniciativa||(b.bonus??0)-(a.bonus??0));
  this.rodada=1;this.turno=0;this.ativo=true;this.#abrir();this.emitir('combate:iniciado',{ordem:this.ordem.map(p=>p.id)})}
 get atual(){return this.ordem[this.turno]}
 #abrir(){const p=this.atual;p.ficha.novoTurno();p.acoes={...p.ficha.calcular().acoes};p.reacaoUsada=false}
 gastarAcao(tipo){const a=this.atual.acoes;if(tipo==='livre')return;if(tipo==='completa'){if(a.padrao<1||a.movimento<1)throw Error('Sem ação completa');a.padrao--;a.movimento--;return}
  if(tipo==='movimento'&&a.movimento<1&&a.padrao>0){a.padrao--;return}if(!(a[tipo]>0))throw Error('Sem ação '+tipo);a[tipo]--}
 avancar(){this.turno++;if(this.turno>=this.ordem.length){this.turno=0;this.rodada++;for(const p of this.ordem)p.ficha.novaRodada()}this.#abrir();this.emitir('combate:turno',{id:this.atual.id,rodada:this.rodada})}
 /** Dano: escudo temporário → RD do tipo (e geral) → PV. Perda de vida ignora RD. */
 dano(ficha,valor,tipo='geral',{perdaDeVida=false,rdExtra=0,contexto={}}={}){
  const s=ficha.calcular(contexto);let v=Math.max(0,Math.trunc(valor)),manual=null;const fisico=['balistico','corte','impacto','perfuracao'].includes(tipo);
  if((s.imunidades||[]).includes(tipo))v=0;
  if((ficha.base.vulnerabilidades||[]).includes(tipo)){if(this.mult)v*=this.mult;else manual='Vulnerabilidade: aplique o multiplicador definido pelo mestre.'}
  if(!perdaDeVida){for(const e of ficha.efeitos.filter(e=>e.alvo==='escudo.fisico'&&!e.suspenso&&fisico)){const a=Math.min(e.valor,v);e.valor-=a;v-=a}ficha.remover(e=>e.alvo==='escudo.fisico'&&e.valor<=0);
   v=Math.max(0,v-(s.resistencias[tipo]||0)-(s.resistencias.dano||0)-(fisico?s.resistencias.fisica||0:0)-rdExtra)}
  if(v)ficha.alterar('pv',-v);
  const massivo=v>0&&ficha.base.atual.pv>0&&v>=s.pvMax/2?{teste:'Fortitude',dt:15+2*Math.floor(v/10)}:null;
  const r={sofrido:v,massivo,morrendo:ficha.base.atual.pv===0,manual};this.emitir('dano',{alvo:ficha.base.id,tipo,...r});return r}
 cura(ficha,v){const d=ficha.alterar('pv',Math.max(0,v));this.emitir('cura',{alvo:ficha.base.id,valor:d});return d}
 /** reacao: {tipo:'esquiva'|'bloqueio'|'contra-ataque', treinado, bonus} */
 atacar({atacante,alvo,arma,atributo,bonus=0,dadosExtras=0,reacao,corpoACorpo=true,rng=rngSeguro}){
  if(reacao){if(!reacao.treinado)throw Error('Reação exige treinamento');const p=this.ordem.find(x=>x.ficha===alvo);if(p?.reacaoUsada)throw Error('Reação já usada');if(p)p.reacaoUsada=true}
  if(reacao&&reacao.tipo!=='esquiva'&&!corpoACorpo)throw Error('Só contra ataque corpo a corpo');
  const s=atacante.calcular(),def=alvo.calcular().defesa+(reacao?.tipo==='esquiva'?reacao.bonus:0);
  const t=teste({atributo:atributo??s.atributos[corpoACorpo?'for':'agi'],bonus:bonus+(arma.ataque||0),dadosExtras,margem:arma.margem,rng});
  const acertou=t.total>=def,critico=acertou&&t.critico;let rolagem=null,resultado=null;
  if(acertou){rolagem=rolar(arma.dano,{multDados:critico?arma.multiplicador:1,extra:arma.danoExtra||[],rng});
   resultado=this.dano(alvo,rolagem.total+(arma.bonusDano||0),arma.tipo,{rdExtra:reacao?.tipo==='bloqueio'?reacao.bonus:0})}
  const r={teste:t,defesa:def,acertou,critico,rolagem,resultado,contraAtaque:!acertou&&reacao?.tipo==='contra-ataque'};this.log.push({em:Date.now(),...r});this.emitir(critico?'critico':'ataque',r);return r}
 encerrar(){for(const p of this.ordem)p.ficha.fimCena();this.ativo=false;this.emitir('combate:encerrado',{rodadas:this.rodada})}
}

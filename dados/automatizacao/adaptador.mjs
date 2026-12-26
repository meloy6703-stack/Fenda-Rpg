/** Converte automacao do catálogo (natureza/alvo/operacao/valor) em efeitos do motor. */
const MAPA={defesa:'defesa',pv_max:'pvMax',pe_max:'peMax',san_max:'sanMax',limite_pe:'limitePE',deslocamento:'deslocamento',dt_rituais:'dtRitual',dt_habilidades:'dtHabilidade',custo_pe_ritual:'custoRitual',custo_pe:'custoPE',capacidade_carga:'capacidade'};
export function efeitosDe(reg,{contexto}={}){
 const automaticos=[],ativaveis=[],manuais=[];
 (reg.automacao||[]).forEach((r,i)=>{
  if(r.natureza==='manual')return manuais.push(r.motivo);
  if(typeof r.valor==='string'&&!/^(int|vig|pre|agi|for|\d+d\d+)$/.test(r.valor))return manuais.push(`${r.alvo}: ${r.valor}`);
  const escala=/por (5% de )?n[ií]vel|por 5% de NEX/i.test(r.condicao||''),dado=/^\d+d\d+$/.test(r.valor);
  const e={id:`${reg.id}#${i}`,fonte:reg.id,indice:i,nome:reg.nome,alvo:MAPA[r.alvo]??r.alvo.replace(/^testes_resistencia$/,'resistencia_testes'),operacao:dado?'adicionar_dados':r.operacao,
   valor:escala?`${r.valor}*nivel`:r.valor,custoPE:r.custoPE||0,textoCondicao:r.condicao,
   condicao:r.natureza==='condicional'&&!escala?`${reg.id}#${i}`:null,duracao:{tipo:r.natureza==='temporario'?'manual':'permanente'}};
  (r.natureza==='temporario'||r.custoPE?ativaveis:automaticos).push(e)});
 return {automaticos,ativaveis,manuais}}
/** Ganhar conteúdo (passivos) / equipar. Idempotente por fonte. */
export function adicionar(ficha,reg){ficha.removerFonte(reg.id);for(const e of efeitosDe(reg).automaticos)ficha.aplicar(e)}
export function ativar(ficha,reg){const {ativaveis}=efeitosDe(reg);if(!ativaveis.length)throw Error('Sem efeito ativável automatizado');
 const custo=Math.max(0,...ativaveis.map(e=>e.custoPE));if(custo)ficha.gastarPE(custo);ficha.remover(e=>e.fonte===reg.id&&e.ativavel);
 for(const e of ativaveis)ficha.aplicar({...e,ativavel:true});ficha.emitir('habilidade:ativada',{id:reg.id,custo})}

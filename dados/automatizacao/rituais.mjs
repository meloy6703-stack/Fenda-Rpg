import {rolar} from '../rolagens/dados.mjs';
import {circuloMaximo} from './progressao.mjs';
import CONFIG from './rituais_config.mjs';
export const configRitual=(id,versao)=>CONFIG[id]?.[versao]??null;
export function custoRitual(ficha,ritual,versao,contexto={}){const v=ritual.versoes[versao];const s=ficha.calcular(contexto);return Math.max(1,v.custo.pe+s.custoPE+s.custoRitual)}
/**
 * Conjura uma vez por token (protege contra clique duplo). Valida tudo antes de gastar.
 * opcoes: token, versao, alvos:[Ficha], escolha, armaId, forcar (autorização do mestre p/ requisitos).
 */
export function conjurar(ficha,ritual,{token,versao='normal',alvos=[],escolha,armaId,forcar=false,contexto={},resultado}={}){
 const v=ritual.versoes?.[versao];if(!v)throw Error('Versão inexistente');
 if(!token)throw Error('token obrigatório');if(ficha.tokens.has(token))return {duplicada:true};
 if(!forcar){const circ=Math.max(ritual.circulo,...v.requisitos.map(r=>parseInt(r)||0));
  if(circ>circuloMaximo(ficha.base.nex))throw Error(`Requer ${circ}º círculo`);
  if(v.requisitos.includes('afinidade')&&(!ficha.base.afinidade||(ritual.elemento!=='Variável'&&ficha.base.afinidade!==ritual.elemento)))throw Error('Requer afinidade');}
 const cfg=configRitual(ritual.id,versao),porRes=cfg?.porResultado,efeitos=porRes?porRes[resultado]:cfg?.efeitos??[],receptores=alvos.length?alvos:[ficha];
 if(!efeitos)throw Error('Informe o resultado do teste de resistência: falha ou passa');
 for(const e of efeitos){if(e.escolhas&&!e.escolhas.includes(escolha))throw Error('Escolha obrigatória: '+e.escolhas.join('/'));if(e.alvo.includes('{arma}')&&!armaId)throw Error('Selecione a arma')}
 const custo=custoRitual(ficha,ritual,versao,contexto);ficha.gastarPE(custo,{contexto});ficha.tokens.add(token);
 const sustentado=/sustentad/i.test(cfg?.duracao??ritual.duracao??'');
 if(sustentado){const limite=ficha.base.fluxoDePoder?2:1,ativos=[...new Set(ficha.historico.filter(h=>h.sustentado&&!h.encerrado).map(h=>h.token))];
  while(ativos.length>=limite)encerrar(ficha,ativos.shift(),receptores)}
 const tipo=sustentado?'sustentado':cfg?.rodadas?'rodadas':/cena/.test(cfg?.duracao??ritual.duracao??'')?'cena':'manual';
 for(const alvo of receptores)for(const [i,e] of efeitos.entries()){
  alvo.remover(x=>x.fonte===ritual.id&&x.indice===i);
  alvo.aplicar({...e,alvo:e.alvo.replace('{arma}',armaId),fonte:ritual.id,indice:i,nome:ritual.nome,elemento:ritual.elemento,versao,token,conjurador:ficha.base.id??null,duracao:{tipo,n:cfg?.rodadas}},{escolha})}
 const reg={token,ritualId:ritual.id,versao,custo,sustentado,alvos:receptores.map(a=>a.base.id??null),encerrado:false,rodada:ficha.rodada};ficha.historico.push(reg);
 ficha.emitir('ritual:conjurado',{...reg,elemento:ritual.elemento,nome:ritual.nome});
 return {duplicada:false,custo,aplicados:efeitos.length,cobertura:cfg?.cobertura??'manual',chat:{tipo:'ritual',autor:ficha.base.nome??null,texto:`${ritual.nome} (${versao}), ${custo} PE`,em:Date.now()}}}
export function encerrar(ficha,token,alvos=[]){const h=ficha.historico.find(x=>x.token===token);if(h)h.encerrado=true;for(const a of new Set([ficha,...alvos]))a.remover(e=>e.token===token)}
/** Paga 1 PE no início do turno; sem pagar, o ritual termina. */
export function sustentar(ficha,token,alvos=[]){try{ficha.gastarPE(1);return true}catch{encerrar(ficha,token,alvos);return false}}
/** Rola dano/cura da versão sem gastar PE. maximo vem da Cinerária (ficha.calcular().maximizados). */
export function rolarRitual(ficha,ritual,versao,{indice=0,contexto={},rng}={}){
 const d=ritual.versoes[versao].danos[indice];if(!d)throw Error('Sem rolagem nesta versão');
 const s=ficha.calcular(contexto),r=rolar(d.dados,{maximo:s.maximizados.includes('dano_ritual'),rng});ficha.emitir('rolagem',{ritualId:ritual.id,versao,...r});return {...r,tipo:d.tipo}}

import {avaliar} from '../efeitos/formulas.mjs';
import {OPERACOES,DURACOES} from '../automatizacao/ficha.mjs';
export const CAMPOS=[['gatilho','opcoes',['passivo','ativar','conjurar','equipar','reacao','inicio_turno','fim_turno']],['alvo','texto'],['operacao','opcoes',OPERACOES],['valor','formula'],['duracao.tipo','opcoes',DURACOES],['duracao.n','numero'],['custoPE','numero'],['condicao','texto'],['requisitos','lista'],['grupo','texto'],['frequencia.periodo','opcoes',['','rodada','cena','missao']],['frequencia.limite','numero'],['aoEncerrar','lista'],['animacao','texto']].map(([nome,tipo,opcoes])=>({nome,tipo,opcoes}));
export function validarEfeito(e){const erros=[];if(!e.alvo||!/^[\wÀ-ú.?{}]+$/.test(e.alvo))erros.push('Alvo inválido');if(!OPERACOES.includes(e.operacao))erros.push('Operação inválida');if(!DURACOES.includes(e.duracao?.tipo))erros.push('Duração inválida');
 if(!/condicao|imunidade|maximizar|_dados/.test(e.operacao)&&!['maximizar','conceder_imunidade'].includes(e.operacao))try{avaliar(e.valor,{int:1,vig:1,pre:1,agi:1,for:1,nex:5,nivel:1})}catch(x){erros.push(x.message)}
 if(e.duracao?.tipo==='rodadas'&&!(e.duracao.n>0))erros.push('Informe o número de rodadas');return erros}
export function criarConteudo({id,nome,categoria,descricao='',efeitos=[]}){if(!id?.startsWith('hb_')||!nome)throw Error('id deve começar com hb_ e ter nome');
 const erros=efeitos.flatMap((e,i)=>validarEfeito(e).map(m=>`efeito ${i+1}: ${m}`));if(erros.length)throw Error(erros.join('; '));
 return {id,nome,categoria,descricao,homebrew:true,efeitos:efeitos.map((e,i)=>({...e,fonte:id,indice:i}))}}
export function aplicarConteudo(ficha,c,opcoes){ficha.removerFonte(c.id);for(const e of c.efeitos){if(e.custoPE)ficha.gastarPE(e.custoPE);if(e.frequencia?.periodo)ficha.usar(e.fonte+e.indice,e.frequencia.periodo,e.frequencia.limite);ficha.aplicar(e,opcoes)}}

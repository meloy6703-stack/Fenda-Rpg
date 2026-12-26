import fs from 'node:fs';import {efeitosDe,configRitual} from '../index.mjs';
const u=p=>new URL('../'+p,import.meta.url),cat=JSON.parse(fs.readFileSync(u('catalogos/catalogo_cris.json'))).catalogos;
const COMPLETOS=['Patrulha','Reflexos Defensivos','Precognição','Calejado','Cicatrizes Psicológicas','Rituais Eficientes','Sangue de Ferro','Potencial Aprimorado','Mobilidade Acrobática'];
const N={t:'Totalmente automatizado',p:'Parcialmente automatizado',a:'Automatização assistida',m:'Aplicação manual necessária',i:'Pendente de implementação',c:'Pendente de confirmação das regras'};
function classe(n,x){
 if(x.pendencias?.length)return ['c',x.pendencias[0]];
 if(n==='rituais'){const cfg=['normal','discente','verdadeira'].filter(v=>x.versoes[v]).map(v=>configRitual(x.id,v));
  if(cfg.every(c=>c?.cobertura==='total'))return ['t','efeitos de todas as versões configurados'];if(cfg.some(Boolean))return ['p','parte dos efeitos ou versões depende da mesa'];
  return Object.values(x.versoes).some(v=>v.danos.length)?['a','custo e rolagens automáticos; efeitos pela descrição']:['m','só custo de PE é automático; efeito pela descrição']}
 if(n==='classes')return ['p','recursos automáticos; escolhas e treinamentos manuais'];
 if(n==='pericias')return ['a','rolagem automática; usos e DT escolhidos na mesa'];
 if(n==='condicoes')return x.automacao[0].natureza==='manual'?['m','efeito sem regra numérica']:['p','parte numérica aplicada'];
 if(n==='trilhas'||n==='origens')return ['i','agrupador; ver os registros de habilidade'];
 const e=efeitosDe(x),auto=e.automaticos.length+e.ativaveis.length;
 if(!auto)return ['m',e.manuais[0]??'sem regra estruturada'];
 if(COMPLETOS.includes(x.nome))return ['t','todo o efeito é numérico e permanente'];
 if(e.ativaveis.length||e.automaticos.some(y=>y.condicao))return ['a','exige ativação ou confirmação de condição'];
 return ['p','bônus numérico aplicado; conferir o restante da descrição']}
const linhas=[],tot={};for(const [n,l] of Object.entries(cat)){if(n.startsWith('poderes'))continue;for(const x of l){const [k,m]=classe(n,x);tot[k]=(tot[k]||0)+1;linhas.push(`| ${n} | ${x.id} | ${x.nome} | ${N[k]} | ${m} |`)}}
const t=linhas.length,res=Object.keys(N).map(k=>`| ${N[k]} | ${tot[k]||0} | ${((tot[k]||0)*100/t).toFixed(1)}% |`);
fs.writeFileSync(u('documentacao/COBERTURA.md'),`# Cobertura (${t} conteúdos)\n\n| Situação | Qtde | % |\n|---|---|---|\n${res.join('\n')}\n\n"Totalmente" só é usado quando o efeito inteiro foi conferido. Nada foi testado na interface.\n\n| Catálogo | ID | Nome | Situação | Motivo |\n|---|---|---|---|---|\n${linhas.join('\n')}\n`);
console.log(t,res.join(' '))

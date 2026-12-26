
const clone=x=>JSON.parse(JSON.stringify(x));
const num=x=>typeof x==="number"&&Number.isFinite(x);
export class FendaMotor {
 constructor(base, emit=()=>{}) {this.base=clone(base);this.ativos=[];this.emit=emit;this.seq=0;}
 calcular(contexto={}) {
  const s=clone(this.base), avisos=[];
  for(const a of this.ativos) for(const e of a.efeitos){
   if(e.condicao && contexto[e.condicao]!==true) continue;
   if(e.naoAcumulaCom || e.tipos || e.naoRecalcular && e.campo!=="atributo"){avisos.push(e);continue;}
   const k=e.campo==="atributo"?e.escolhido:e.campo;
   if(e.operacao==="maximizar"){s[k+"Maximo"]=true;continue;}
   if(!k||!num(e.valor)||!num(s[k])){avisos.push(e);continue;}
   if(e.operacao==="somar")s[k]+=e.valor;
   else if(e.operacao==="subtrair")s[k]-=e.valor;
   else if(e.operacao==="multiplicar")s[k]*=e.valor;
   else if(e.operacao==="definir")s[k]=e.valor;
   else avisos.push(e);
  } return {valores:s,avisos};
 }
 gastar(campo,quantia){if(!["PE","PV","SAN"].includes(campo)||!num(quantia)||quantia<0||!num(this.base[campo])||this.base[campo]<quantia)throw Error("Recurso insuficiente ou inválido");this.base[campo]-=quantia;this.emit("recurso",{campo,delta:-quantia});}
 recuperar(campo,quantia){if(!["PE","PV","SAN"].includes(campo)||!num(quantia)||quantia<0||!num(this.base[campo+"Max"]))throw Error("Recurso inválido");const antes=this.base[campo];this.base[campo]=Math.min(this.base[campo+"Max"],antes+quantia);this.emit("recurso",{campo,delta:this.base[campo]-antes});}
 ativar({id,efeitos=[],duracao="manual",escolhas={},confirmado=false}){
  if(!confirmado)throw Error("Confirme regras, alvo e acúmulo");
  if(this.ativos.some(a=>a.id===id))throw Error("Efeito já ativo");
  const es=efeitos.map((e,i)=>{const v=clone(e);if(v.escolha){v.escolhido=escolhas[i];if(!v.escolha.includes(v.escolhido))throw Error("Escolha inválida");}return v;});
  const a={instancia:++this.seq,id,efeitos:es,duracao};this.ativos.push(a);this.emit("ativar",a);return a;
 }
 conjurar(ritual,versao,{confirmado=false,contexto={},escolhas={},aprovarEfeitos=false}={}){
  const v=ritual.versoes?.[versao], a=v?.automatizacao;
  if(!v||!confirmado||!num(v.custo?.pe)||v.custo.variavel)throw Error("Confirme requisitos, alcance e custo");
  const mod=this.calcular(contexto).valores.custoPE||0;
  const custo=Math.max(1,v.custo.pe+mod);
  if(num(this.base.limitePE)&&custo>this.base.limitePE)throw Error("Limite de PE");
  if(this.base.PE<custo)throw Error("PE insuficiente");
  const id=ritual.id;
  if(a?.registrarAtivo&&this.ativos.some(x=>x.id===id))throw Error("Ritual já ativo");
  const efeitos=a?.estado==="configurado"||aprovarEfeitos?a?.efeitos||[]:[];
  for(const [i,e] of efeitos.entries())if(e.escolha&&!e.escolha.includes(escolhas[i]))throw Error("Escolha inválida");
  this.gastar("PE",custo);
  if(a?.registrarAtivo)this.ativar({id,efeitos,duracao:a.duracao,escolhas,confirmado:true});
  this.emit("conjurar",{id,versao,custo,elemento:ritual.elemento});
  return {custo,danos:v.danos||[],revisaoManual:!efeitos.length};
 }
 encerrar(instancia){const a=this.ativos.find(x=>x.instancia===instancia);this.ativos=this.ativos.filter(x=>x.instancia!==instancia);if(a)this.emit("encerrar",a);}
 fimCena(){for(const a of [...this.ativos])if(a.duracao==="cena")this.encerrar(a.instancia);}
 rolar(expressao,maximo=false,rng=Math.random){const m=/^(\d+)d(\d+)([+-]\d+)?$/i.exec(expressao);if(!m||+m[1]>100||+m[2]>1000||+m[1]<1||+m[2]<2)throw Error("Dados inválidos");const dados=Array.from({length:+m[1]},()=>maximo?+m[2]:1+Math.floor(rng()*+m[2]));const total=dados.reduce((a,b)=>a+b,Number(m[3]||0));this.emit("rolagem",{dados,total});return {dados,total};}
 exportar(){return clone({base:this.base,ativos:this.ativos,seq:this.seq});}
}

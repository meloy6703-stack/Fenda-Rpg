/** Avaliador aritmético sem eval: números, variáveis, + - * / e parênteses. */
export function avaliar(expr,vars={}){
 if(typeof expr==='number')return expr;const s=String(expr).replace(/\s/g,''),t=s.match(/\d+(?:\.\d+)?|[a-z_]+|[()+\-*/]/gi)||[];
 if(t.join('')!==s||!t.length||t.length>60)throw Error('Fórmula inválida: '+expr);let i=0;
 const fator=()=>{const x=t[i++];if(x==='-')return -fator();if(x==='('){const v=soma();if(t[i++]!==')')throw Error('Parênteses');return v}
  if(/^\d/.test(x))return Number(x);if(Object.hasOwn(vars,x)&&Number.isFinite(vars[x]))return vars[x];throw Error('Variável desconhecida: '+x)};
 const termo=()=>{let v=fator();while(t[i]==='*'||t[i]==='/'){const o=t[i++],w=fator();if(o==='/'&&!w)throw Error('Divisão por zero');v=o==='*'?v*w:v/w}return v};
 const soma=()=>{let v=termo();while(t[i]==='+'||t[i]==='-'){const o=t[i++],w=termo();v=o==='+'?v+w:v-w}return v};
 const r=soma();if(i!==t.length)throw Error('Fórmula inválida: '+expr);return Math.trunc(r)}

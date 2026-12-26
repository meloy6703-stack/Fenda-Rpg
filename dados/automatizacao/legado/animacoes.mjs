
export function animar(el,evento){if(!el)return;const c=evento==="dano"?"fenda-hit":evento==="encerrar"?"fenda-exit":["adicionar","equipar","abrir"].includes(evento)?"fenda-enter":"fenda-pulse";el.classList.remove(c);void el.offsetWidth;el.classList.add(c);el.addEventListener("animationend",()=>el.classList.remove(c),{once:true});}

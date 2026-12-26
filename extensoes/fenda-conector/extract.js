/* Executed only in the authorized source tab. The returned object is normalized;
   HTML, authentication information and cookies are never returned. */
async function extractAuthorizedSheet(expected){
 const api=globalThis.FendaImport24;
 if(!api)throw Error('Conversor não carregado.');
 if(!api.matchesTransfer(expected,location.origin,location.href))throw Error('Abra a ficha solicitada na aba de origem.');
 const link=api.parseLink(expected);
 let raw;
 if(link.provider==='fichas'){
  const node=document.querySelector('[data-page]');
  if(node){try{raw=JSON.parse(node.getAttribute('data-page'))}catch{}}
  try{
   if(raw)return {format:'fenda-link-24',...api.convert(link.provider,raw)};
  }catch{}
 }
 if(link.provider==='cesar'){
  const path=(link.kind==='slot'?'/api/fichas/':'/api/ficha-compartilhada/')+encodeURIComponent(link.id);
  const r=await fetch(path,{credentials:'same-origin',redirect:'error',cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('Entre na sua conta do César e abra a ficha autorizada.');
  raw=await r.json();
 }else{
  const r=await fetch(location.pathname,{credentials:'same-origin',redirect:'error',cache:'no-store',headers:{Accept:'text/html, application/json'},signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('Entre na sua conta do Fichas OP e abra a ficha autorizada.');
  raw=api.parsePage(await r.text());
  try{return {format:'fenda-link-24',...api.convert(link.provider,raw)}}catch{}
  const alternate=await fetch(location.pathname,{credentials:'same-origin',redirect:'error',cache:'no-store',headers:{Accept:'text/html, application/xhtml+xml','X-Inertia':'true'},signal:AbortSignal.timeout(10000)});
  if(!alternate.ok)throw Error('O Fichas OP não disponibilizou os dados da ficha.');
  raw=api.parsePage(await alternate.text());
 }
 return {format:'fenda-link-24',...api.convert(link.provider,raw)};
}

/* César's already loaded local slot may expose the displayed character in its
   page state. This fallback never reads authentication storage or credentials. */
function extractDisplayedCesarSlot(expected){
 const api=globalThis.FendaImport24;
 if(!api||!api.matchesTransfer(expected,location.origin,location.href))throw Error('Ficha diferente da solicitada.');
 const link=api.parseLink(expected);
 if(link.provider!=='cesar'||link.kind!=='slot')throw Error('Apenas o slot aberto pode ser lido desta forma.');
 const raw=window.OP?.S?.data;
 if(!raw?.name||!raw?.attributes)throw Error('A ficha ainda não está carregada.');
 return {format:'fenda-link-24',...api.convert('cesar',raw)};
}

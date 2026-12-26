const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const I=require('../../js/fenda-import-24.js');
const handler=require('../../api/importar-ficha.js');
const raw={props:{character:{name:'Teste',class:'Combatente',level:5},stats:{agility:1,strength:1,intellect:1,presence:1,vigor:1,hp_current:10,hp_max:10,sanity_current:10,sanity_max:10,energy_current:2,energy_max:2}}};
const url='https://fichasop.com/fichas/819a71e9-16f4-4cb6-a230-fb6478b40497';
const response=()=>({code:0,body:null,setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}});
test('Link copiado sem protocolo e link Markdown são reconhecidos',()=>{
 assert.equal(I.parseLink(url.slice(8)).url,url);
 assert.equal(I.parseLink('[Minha ficha]('+url+')').url,url);
 assert.throws(()=>I.parseLink('fichasop.com.evil/fichas/abcdefghijklmnop'));
});
test('Transferência aceita somente a mesma ficha e origem oficial',()=>{
 assert.equal(I.matchesTransfer(url,'https://fichasop.com',url),true);
 assert.equal(I.matchesTransfer(url,'https://www.fichasop.com',url),true);
 assert.equal(I.matchesTransfer(url,'https://evil.example',url),false);
 assert.equal(I.matchesTransfer(url,'https://fichasop.com',url.replace('819a','999a')),false);
 assert.equal(I.matchesTransfer('https://cesarop.com/?slot=ficha1','https://cesarop.com','https://cesarop.com/?slot=ficha2'),false);
});
test('Inertia JSON só é consultado após uma resposta pública 200 sem dados',async()=>{
 const original=global.fetch;let calls=0;
 global.fetch=async(u,o)=>{calls++;assert.equal(o.headers.Cookie,undefined);assert.equal(o.redirect,'manual');
  if(calls===1)return new Response('<html>shell</html>',{headers:{'content-type':'text/html'}});
  assert.equal(o.headers['X-Inertia'],'true');return Response.json(raw)};
 try{const r=response();await handler({method:'POST',body:{link:url}},r);assert.equal(r.code,200);assert.equal(r.body.agent.name,'Teste');assert.equal(calls,2)}finally{global.fetch=original}
});
test('Redirecionamento para login ou outra ficha não é seguido',async()=>{
 const original=global.fetch;let calls=0;
 global.fetch=async()=>{calls++;return new Response(null,{status:302,headers:{location:'https://fichasop.com/login'}})};
 try{const r=response();await handler({method:'POST',body:{link:url}},r);assert.equal(r.code,422);assert.equal(calls,1)}finally{global.fetch=original}
});
test('Favorito envia pacote ao FENDA e aguarda confirmação com alternativa de clipboard',()=>{
 const code=decodeURIComponent(I.bookmarklet().slice(11));new vm.Script(code);
 assert.match(code,/fenda-import-sheet27/);assert.match(code,/fenda-import-ack27/);assert.match(code,/https:\/\/fenda-rpg-omega\.vercel\.app/);assert.match(code,/navigator\.clipboard\.writeText/);
});
test('Transferência em aba autorizada envia ficha convertida e não envia a sessão',async()=>{
 const code=decodeURIComponent(I.bookmarklet().slice(11));let sent,alerted,listener,clipboard=false;
 const opener={closed:false,postMessage(message,origin){
  sent=message;assert.equal(origin,'https://fenda-rpg-omega.vercel.app');
  queueMicrotask(()=>listener({source:opener,origin,data:{type:'fenda-import-ack27',request:message.request}}));
 }};
 const ctx={location:{href:url},URL,window:{opener,addEventListener:(k,fn)=>{listener=fn},removeEventListener(){}},
  document:{querySelector:()=>({getAttribute:()=>JSON.stringify({...raw,props:{...raw.props,auth:{token:'PRIVATE'}}})})},
  navigator:{clipboard:{writeText:async()=>{clipboard=true}}},alert:x=>{alerted=x},setTimeout,clearTimeout,crypto:globalThis.crypto};
 vm.runInNewContext(code,ctx);
 await new Promise(r=>setTimeout(r,30));
 assert.equal(sent.pack.agent.name,'Teste');assert.equal(JSON.stringify(sent).includes('PRIVATE'),false);assert.equal(clipboard,false);assert.match(alerted,/Ficha enviada/);
});

const test=require('node:test'),assert=require('node:assert/strict');
const I=require('../../js/fenda-import-24.js'),handler=require('../../api/importar-ficha.js');
const link='https://fichasop.com/copiar-ficha/TesteAutorizadoABC1234567890';
const fake={props:{character:{name:'Agente teste',class:'Ocultista',level:35},stats:{agility:5,strength:1,intellect:5,presence:0,vigor:3,hp_current:74,hp_max:74,sanity_current:36,sanity_max:55,energy_current:65,energy_max:74,passive:27},auth:{token:'NAO_EXPORTAR'}}};
const response=()=>({code:0,body:null,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}});
test('Link oficial de cópia é reconhecido preservando maiúsculas e sem parâmetros extras',()=>{
 const r=I.parseLink(link+'?x=1');assert.equal(r.kind,'copy');assert.equal(r.provider,'fichas');assert.equal(r.url,link);
 for(const l of ['https://evil.example/copiar-ficha/TesteAutorizadoABC1234567890','https://fichasop.com/copiar-ficha/curto','https://fichasop.com/copiar-ficha/TesteAutorizadoABC1234567890/extra','http://fichasop.com/copiar-ficha/TesteAutorizadoABC1234567890'])assert.throws(()=>I.parseLink(l));
});
test('Servidor importa link de cópia anônimo, sem repassar cookies ou dados de autenticação',async()=>{
 const original=global.fetch;let calls=0;
 global.fetch=async(url,o)=>{calls++;assert.equal(url,link);assert.equal(o.redirect,'manual');assert.equal(o.headers.Cookie,undefined);assert.equal(o.headers.Authorization,undefined);return new Response('<div data-page="'+JSON.stringify(fake).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"></div>',{headers:{'Content-Type':'text/html'}})};
 try{const r=response();await handler({method:'POST',headers:{cookie:'private'},body:{link}},r);assert.equal(r.code,200);assert.equal(r.body.agent.name,'Agente teste');assert.equal(r.body.agent.hp,74);assert.equal(r.body.agent.pre,0);assert.equal(r.headers['Cache-Control'],'no-store, private');assert.ok(!JSON.stringify(r.body).includes('NAO_EXPORTAR'));assert.equal(calls,1)}finally{global.fetch=original}
});
test('Link desativado não é contornado nem seguido para login ou ficha privada',async()=>{
 const original=global.fetch;let calls=0;
 global.fetch=async()=>{calls++;return new Response('',{status:302,headers:{location:'https://fichasop.com/login'}})};
 try{const r=response();await handler({method:'POST',body:{link}},r);assert.equal(r.code,422);assert.equal(r.body.fallback,true);assert.equal(calls,1)}finally{global.fetch=original}
});

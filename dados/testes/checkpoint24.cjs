const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const I=require('../../js/fenda-import-24.js');
const cesar={data:{name:'Exemplo',classe:'Combatente',nex:'20%',attributes:{agilidade:2,forca:3,intelecto:1,presenca:1,vigor:2},hpCurrent:18,hpMax:30,sanCurrent:10,sanMax:15,ppCurrent:4,ppMax:8,defesa:17,skills:[{name:'Luta',attribute:'FOR',training:'treinado',otherBonus:2}],weapons:[{name:'Arma teste',damage:'1d8',skill:'Luta'}]}};
const fichas={props:{character:{name:'Exemplo OP',class:'Ocultista',level:35,energy_per_round:7,movement:9},stats:{agility:3,strength:1,intellect:4,presence:3,vigor:2,hp_current:25,hp_max:30,sanity_current:20,sanity_max:30,energy_current:10,energy_max:18,passive:15},pericias:{linhas:[{nome:'Ocultismo',atributo:'intellect',bonus_treino:5,bonus_total:12}]},itens:[{id:1,name:'Item',quantity:1},{id:2,name:'Arma',quantity:1}],armas:[{name:'Arma',damage:'2d6',attack:'PONTARIA',inventory_item:{id:2}}],rituais:[{name:'Ritual de teste',circle:1,element:'Energia',damage:'1d6'}]}};
test('Links aceitam apenas os provedores e formatos permitidos',()=>{
 assert.equal(I.parseLink('https://cesarop.com/?slot=ficha1').kind,'slot');
 assert.equal(I.parseLink('https://cesarop.com/ficha/abcdefghijklmnop').provider,'cesar');
 assert.equal(I.parseLink('https://fichasop.com/fichas/819a71e9-16f4-4cb6-a230-fb6478b40497').provider,'fichas');
 for(const u of ['http://fichasop.com/fichas/1234567890123456','https://fichasop.com.ev.il/fichas/1234567890123456','https://cesarop.com@localhost/ficha/abcdefghijklmnop','https://cesarop.com:444/ficha/abcdefghijklmnop','https://cesarop.com/api/users'])assert.throws(()=>I.parseLink(u));
});
test('César: preserva atributos, recursos, defesa, bônus e arma',()=>{
 const a=I.convert('cesar',cesar).agent;assert.equal(a.for,3);assert.equal(a.hp,18);assert.equal(a.extra,5);assert.equal(a.skills.Luta.train,5);assert.equal(a.skills.Luta.other,2);assert.equal(a.items[0].damage,'1d8');assert.equal(a.auto,false);
});
test('Fichas OP: mantém o bônus total, ritual e evita duplicar arma de inventário',()=>{
 const a=I.convert('fichas',fichas).agent;assert.equal(a.skills.Ocultismo.at,'INT');assert.equal(a.skills.Ocultismo.train+a.skills.Ocultismo.other,12);assert.equal(a.items.filter(x=>x.name==='Arma').length,1);assert.equal(a.items.find(x=>x.type==='Ritual').circle,1);assert.equal(a.pe,10);
});
test('HTML Inertia é lido sem executar scripts ou enviar dados de autenticação',()=>{
 const html='<div data-page="'+JSON.stringify(fichas).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"></div>';assert.equal(I.convert('fichas',I.parsePage(html)).agent.name,'Exemplo OP');
 assert.throws(()=>I.parsePage('<html>Login</html>'));
});
test('Cópia assistida remove propriedades não permitidas, gera novo ID e rejeita dados incompletos',()=>{
 const r=I.convert('cesar',cesar); r.agent.token='do-not-use';r.agent.photo='https://outside.example/pic';
 const a=I.validateCopy({format:'fenda-link-24',...r}).agent;
 assert.notEqual(a.id,r.agent.id);assert.equal(a.token,undefined);assert.equal(a.photo,'');assert.throws(()=>I.validateCopy({format:'fenda-link-24',provider:'cesar',agent:{name:'incompleto'}}));
});
test('Favorito é um javascript: URL válido e usa a sessão apenas na página de origem',()=>{
 const code=I.bookmarklet();assert.ok(code.startsWith('javascript:'));new vm.Script(decodeURIComponent(code.slice(11)));
 assert.match(decodeURIComponent(code.slice(11)),/window\.OP\?\.S\?\.data/);
});
test('Servidor não busca slot privado nem repassa cookies; bloqueios sugerem cópia assistida',async()=>{
 const handler=require('../../api/importar-ficha.js');const original=global.fetch;let calls=0;
 global.fetch=async(url,opts)=>{calls++;assert.equal(opts.redirect,'manual');assert.equal(opts.headers.Cookie,undefined);return new Response('Login',{status:401,headers:{'content-type':'text/html'}})};
 const res=()=>({code:0,body:null,setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}});
 try{let r=res();await handler({method:'POST',body:{link:'https://cesarop.com/?slot=ficha1'}},r);assert.equal(r.code,403);assert.equal(calls,0);r=res();await handler({method:'POST',body:{link:'https://cesarop.com/ficha/abcdefghijklmnop'}},r);assert.equal(r.code,422);assert.equal(r.body.fallback,true);assert.equal(calls,1)}finally{global.fetch=original}
});

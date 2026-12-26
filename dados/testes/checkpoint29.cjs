const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const I=require('../../js/fenda-import-24.js');
const cesar={data:{name:'Agente',attributes:{agilidade:1,forca:2,intelecto:1,presenca:1,vigor:1},hpCurrent:4,hpMax:10,sanCurrent:3,sanMax:10,ppCurrent:2,ppMax:3,authToken:'DO_NOT_EXPORT'}};
const fichas={props:{character:{name:'Agente OP'},stats:{agility:1,strength:2,intellect:1,presence:1,vigor:1,hp_current:4,hp_max:10,sanity_current:3,sanity_max:10,energy_current:2,energy_max:3},auth:{token:'DO_NOT_EXPORT'}}};
test('Colar resposta original do César funciona localmente e não expõe tokens',()=>{
 const r=I.parseCopied(JSON.stringify(cesar));assert.equal(r.provider,'cesar');assert.equal(r.agent.name,'Agente');assert.ok(!JSON.stringify(r).includes('DO_NOT_EXPORT'));
});
test('Colar resposta JSON ou HTML Inertia da ficha OP funciona localmente',()=>{
 const body=JSON.stringify(fichas),html='<div data-page="'+body.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"></div>';
 for(const x of [body,html]){const r=I.parseCopied(x);assert.equal(r.provider,'fichas');assert.equal(r.agent.name,'Agente OP');assert.ok(!JSON.stringify(r).includes('DO_NOT_EXPORT'))}
});
test('Favorito existente continua aceito e texto aleatório não é inventado como ficha',()=>{
 const r=I.parseCopied(JSON.stringify({format:'fenda-link-24',...I.convert('cesar',cesar)}));assert.equal(r.agent.name,'Agente');
 assert.throws(()=>I.parseCopied('login'));assert.throws(()=>I.parseCopied('{"name":"perfil"}'));
});
test('Extensão só é executada no botão opcional, não na busca pública',()=>{
 const full=fs.readFileSync(require.resolve('../../index.html'),'utf8'),s=full.slice(full.indexOf('function openImportLink24(){'),full.indexOf('function previewAgent(raw)'));
 const submit=s.slice(s.indexOf("d=modal('Importar ficha por link'"),s.indexOf("d.querySelector('[data-li24-open]')"));
 assert.doesNotMatch(submit,/useConnector\(/);assert.match(submit,/fetch\('\/api\/importar-ficha'/);
 assert.match(s,/Usar extensão FENDA \(opcional\)/);assert.match(s,/openPreview\(api.parseCopied\(body\)\)/);
});

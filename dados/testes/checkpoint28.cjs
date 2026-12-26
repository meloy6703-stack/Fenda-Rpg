const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../../extensoes/fenda-conector');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const I=require(path.join(root,'converter.js'));
const cesar={name:'Agente',attributes:{agilidade:1,forca:2,intelecto:1,presenca:1,vigor:1},hpCurrent:4,hpMax:10,sanCurrent:3,sanMax:10,ppCurrent:2,ppMax:3,authToken:'DO_NOT_EXPORT'};
const fichas={props:{character:{name:'Agente OP'},stats:{agility:1,strength:2,intellect:1,presence:1,vigor:1,hp_current:4,hp_max:10,sanity_current:3,sanity_max:10,energy_current:2,energy_max:3},auth:{token:'DO_NOT_EXPORT'}}};
const slot='https://cesarop.com/?slot=ficha1',op='https://fichasop.com/fichas/819a71e9-16f4-4cb6-a230-fb6478b40497';
function sourceContext(url,options={}){
 const ctx={URL,location:{href:url,origin:new URL(url).origin,pathname:new URL(url).pathname},FendaImport24:I,AbortSignal,document:{querySelector:()=>null},...options};
 vm.createContext(ctx);vm.runInContext(read('extract.js'),ctx);return ctx;
}
test('Manifest: permissões limitadas, sem acesso a cookies, histórico ou todos os sites',()=>{
 const m=JSON.parse(read('manifest.json'));assert.equal(m.manifest_version,3);assert.deepEqual(m.permissions,['scripting','storage']);
 assert.equal(m.host_permissions.length,5);assert.ok(m.host_permissions.every(x=>/^https:\/\/(?:www\.)?(?:fenda-rpg-omega\.vercel\.app|cesarop\.com|fichasop\.com)\/\*$/.test(x)));
 for(const name of ['background.js','bridge.js','extract.js','converter.js'])assert.doesNotThrow(()=>new vm.Script(read(name)));
});
test('César: lê somente slot autorizado com sessão local, sem devolver credenciais',async()=>{
 const ctx=sourceContext(slot,{fetch:async(u,o)=>{assert.equal(u,'/api/fichas/ficha1');assert.equal(o.credentials,'same-origin');assert.equal(o.redirect,'error');return Response.json({data:cesar})}});
 const result=await ctx.extractAuthorizedSheet(slot);assert.equal(result.agent.name,'Agente');assert.ok(!JSON.stringify(result).includes('DO_NOT_EXPORT'));
 await assert.rejects(ctx.extractAuthorizedSheet('https://cesarop.com/?slot=ficha2'));
});
test('Fichas OP: lê dados renderizados da ficha sem consultar autenticação ou exportar HTML bruto',async()=>{
 const ctx=sourceContext(op,{document:{querySelector:()=>({getAttribute:()=>JSON.stringify(fichas)})},fetch:()=>{throw Error('Não esperado')}});
 const result=await ctx.extractAuthorizedSheet(op);assert.equal(result.agent.name,'Agente OP');assert.ok(!JSON.stringify(result).includes('DO_NOT_EXPORT'));
});
test('Login obrigatório é respeitado, sem tentar outro slot, endpoint ou identidade',async()=>{
 let calls=0;const ctx=sourceContext(slot,{fetch:async()=>{calls++;return new Response('Login',{status:401})}});
 await assert.rejects(ctx.extractAuthorizedSheet(slot));assert.equal(calls,1);
});
test('César: fallback lê só a ficha já exibida no slot correto',()=>{
 const ctx=sourceContext(slot,{window:{OP:{S:{data:cesar}}}});
 const result=ctx.extractDisplayedCesarSlot(slot);assert.equal(result.agent.name,'Agente');assert.ok(!JSON.stringify(result).includes('DO_NOT_EXPORT'));
 assert.throws(()=>ctx.extractDisplayedCesarSlot('https://cesarop.com/?slot=ficha2'));
});
test('FENDA conecta somente após ação do usuário, valida pacote e preserva a prévia',()=>{
 const full=fs.readFileSync(path.resolve(root,'../../index.html'),'utf8'),html=full.slice(full.indexOf('function openImportLink24(){'),full.indexOf('function previewAgent(raw)'));
 assert.match(html,/fenda-connector-ping28/);assert.match(html,/if\(extensionReady\)\{useConnector\(link\);return false\}/);
 assert.match(html,/m\?\.request!==extensionRequest/);assert.match(html,/openPreview\(m\.pack\)/);
 assert.match(html,/FENDA_Conector_28\.zip/);
});

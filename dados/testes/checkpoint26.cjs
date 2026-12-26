const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../../js/fenda-portrait-09.js');
const editorSource=fs.readFileSync(require.resolve('../../js/fenda-portrait-editor-09.js'),'utf8');
function editor(){
 const ctx={window:{addEventListener(){}},location:{hostname:'localhost',search:''},URLSearchParams,Map,Set,Object,Promise,console,setInterval(){} ,FendaPortrait09:P};
 vm.runInNewContext(editorSource,ctx);
 return ctx.window.criarRetratos09({});
}
test('Personalização coletiva mantém identidade, valores atuais e rolagens da ficha original',async()=>{
 const api=editor(),rolls=[{id:'r1',total:26}],snap={id:'mesa-1',name:'Agente',hp:2,hpMax:20,san:0,sanMax:10,pe:1,peMax:3,rolls,settings:P.settings({template:'shrine'}),images:{normalPhoto:'original',hurtPhoto:'ferido'},theme:{color:'#abcdef'},state:'hurt'};
 const next=await api.campaignAppearance(snap,{style:{template:'compact',priority:['insane','hurt','dying'],showRoll:true,dieSize:25},images:{normalPhoto:'mestre',hurtPhoto:''}},async k=>'url-'+k);
 assert.equal(next.id,snap.id);assert.equal(next.hp,2);assert.equal(next.san,0);assert.equal(next.pe,1);
 assert.equal(next.rolls,rolls);assert.equal(next.theme,snap.theme);assert.equal(next.state,'insane');
 assert.equal(next.settings.template,'compact');assert.equal(next.settings.dieSize,25);assert.equal(next.images.normalPhoto,'url-mestre');assert.equal(next.images.hurtPhoto,'');
 assert.equal(snap.images.normalPhoto,'original');assert.equal(snap.settings.template,'shrine');
});
test('Sem configuração personalizada, o coletivo conserva o Portrait original',async()=>{
 const api=editor(),snap={settings:P.settings({}),images:{normalPhoto:'original'},rolls:[{id:'r'}]};
 assert.equal(await api.campaignAppearance(snap,null,async()=>{throw Error('unexpected resolve')}),snap);
});
test('A aparência coletiva não publica chaves privadas de imagem nem substitui dados da ficha',async()=>{
 const api=editor(),snap={id:'x',hp:0,hpMax:20,san:1,pe:1,images:{},rolls:[{id:'r'}]};
 const next=await api.campaignAppearance(snap,{style:{hp:100,rolls:[],normalPhoto:'private-key',backgroundPhoto:'private-key',showRoll:false}},async()=>{throw Error('unexpected resolve')});
 assert.equal(next.hp,0);assert.equal(next.rolls.length,1);assert.equal(next.state,'dying');assert.equal(next.settings.showRoll,false);assert.equal(next.settings.normalPhoto,undefined);assert.equal(next.settings.backgroundPhoto,undefined);
});
test('A opção de estilo é aplicada tanto na publicação OBS quanto na prévia e salva apenas na campanha',()=>{
 assert.match(editorSource,/campaignAppearance\(snap,c\.portraitOverrides26\?\.\[s\.id\],resolve\)/);
 assert.match(editorSource,/campaignAppearance\(base,record,local\)/);
 assert.match(editorSource,/c\.portraitOverrides26=next/);
 assert.match(editorSource,/Salvar layout e retratos/);
 assert.match(editorSource,/Testar rolagem/);
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../../js/fenda-portrait-09.js');
const editorSource=fs.readFileSync(require.resolve('../../js/fenda-portrait-editor-09.js'),'utf8');
test('Resumo da campanha distingue membros, fichas e rolagens reais de mensagens',()=>{
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../../js/fenda-mesa-10.js'),'utf8'),ctx);
 const api=ctx.window.criarMesa10({});
 const data={members:[{id:'m',snapshot:{sheet:{id:'a',name:'A',roster:[{id:'a',name:'A'},{id:'b',name:'B'}]}}},{id:'p',snapshot:{sheet:{id:'c',name:'C'}}},{id:'empty',snapshot:{}}],events:[{payload:{kind:'chat'}},{payload:{kind:'roll'}},{payload:{kind:'roll'}}]};
 assert.deepEqual({...api.overview(data)},{players:3,agents:3,waiting:1,rolls:2});
});
test('Teste de rolagem no editor não envia eventos à rede; ignora retratos com dados desativados',()=>{
 const ctx={sent:[],enqueue:(card,roll)=>ctx.sent.push([card,roll]),note:{},cards:[{_fpConfig:{showRoll:true}},{_fpConfig:{showRoll:false}}]};
 const start=editorSource.indexOf('function previewRoll('),end=editorSource.indexOf('const files=',start);
 vm.runInNewContext(editorSource.slice(start,end),ctx);
 ctx.previewRoll({querySelector:()=>ctx.note},{querySelectorAll:()=>ctx.cards});
 assert.equal(ctx.sent.length,1);assert.equal(ctx.sent[0][1].total,22);assert.equal(ctx.sent[0][0],ctx.cards[0]);
 assert.match(ctx.note.textContent,/Teste local/);
});
test('Presets de transmissão aceitos sem modificar proporções do Portrait original',()=>{
 for(const [width,height] of [[1920,1080],[1280,720],[1080,1920]]){const l=P.layout({width,height,columns:2},['a','b']);assert.equal(l.width,width);assert.equal(l.height,height);assert.equal(l.slots.length,2)}
 assert.deepEqual(P.portraitSize(P.settings({template:'shrine'})),{width:1344,height:756});
 assert.deepEqual(P.portraitSize(P.settings({template:'compact'})),{width:600,height:800});
});
test('O editor tem conferência OBS e controle de dados visíveis sem modificar a API de transmissão',()=>{
 assert.match(editorSource,/data-fp-badge/);assert.match(editorSource,/Verificar fonte/);assert.match(editorSource,/resolution-1920-1080/);assert.match(editorSource,/Testar dados na prévia/);
 assert.match(editorSource,/await account\(\).portraitUpdate\(row,value\)/);
});

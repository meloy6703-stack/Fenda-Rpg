const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../../js/fenda-portrait-09.js'), C=require('../../js/fenda-photo-22.js');
const now=Date.now(),roll=(id,at=now,total=35)=>({id,at,total}),snap=(...rolls)=>({characters:[{id:'kain',rolls}]});
test('OBS recebe evento recente na primeira consulta e nunca duplica na consulta seguinte',()=>{
 const rx=P.rollInbox();assert.deepEqual(rx.take(snap(roll('old',now-30000),roll('first')),now).map(x=>x.r.id),['first']);
 assert.deepEqual(rx.take(snap(roll('old',now-30000),roll('first'),roll('next')),now).map(x=>x.r.id),['next']);
 assert.equal(rx.take(snap(roll('next')),now).length,0);
});
test('Após conexão, recebe resultados atrasados ainda dentro da janela de retenção',()=>{const rx=P.rollInbox();rx.take(snap(),now);assert.equal(rx.take(snap(roll('queued',now-130000)),now).length,1);assert.equal(rx.take(snap(roll('expired',now-910000)),now).length,0)});
test('Uma atualização de PV não apaga rolagens já publicadas; não mistura personagens',()=>{
 const src=fs.readFileSync(require.resolve('../../js/fenda-conta.js'),'utf8'),code=src.slice(src.indexOf('function mergePortraitRolls'),src.indexOf('async function portraitUpdate'));
 const ctx=vm.createContext({Date});vm.runInContext(code,ctx);
 const previous={characters:[{id:'kain',rolls:[roll('first'),roll('old',now-990000)]},{id:'other',rolls:[roll('wrong')]}]};
 const updated=ctx.mergePortraitRolls(previous,{characters:[{id:'kain',hp:73,rolls:[roll('new')]}]},now);
 assert.equal(updated.characters[0].hp,73);assert.deepEqual(Array.from(updated.characters[0].rolls,x=>x.id),['first','new']);
});
test('Recorte de foto respeita proporção, zoom e limites do arraste',()=>{assert.deepEqual(C.cropRect(1200,600,1,1,50,50),{x:300,y:0,w:600,h:600});assert.deepEqual(C.cropRect(1200,600,1,2,100,100),{x:900,y:300,w:300,h:300});assert.equal(C.cropRect(600,1200,1,1,0,100).y,600)});
test('Agentes do mestre e do jogador aparecem uma vez, jogador sem ficha não vira agente',()=>{const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../../js/fenda-mesa-10.js'),'utf8'),ctx);
 const api=ctx.window.criarMesa10({});
 const data={members:[{id:'master',snapshot:{sheet:{id:'a',name:'A',roster:[{id:'a',name:'A'},{id:'b',name:'B'}]}}},{id:'guest',snapshot:{sheet:{id:'c',name:'C'}}},{id:'new',snapshot:{}}]};
 assert.deepEqual(Array.from(api.sharedAgents(data),x=>x.agent.name),['A','B','C']);
});

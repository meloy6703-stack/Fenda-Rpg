const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const source=fs.readFileSync(require.resolve('../../js/fenda-portrait-editor-09.js'),'utf8');
test('Uma fonte com falha não impede outra e pode ser recuperada',async()=>{
 const calls=[];
 let failFirst=true;
 const rows=[
  {source_id:'a',source_kind:'agent',token_hash:'old'},
  {source_id:'b',source_kind:'agent',token_hash:'valid'}
 ];
 const context={
  URLSearchParams,location:{hostname:'example.com',search:''},
  window:{addEventListener(){},FendaConta:{
   active:true,portraitRows:async()=>rows,
   portraitUpdate:async row=>{
    calls.push(row.source_id);
    if(row.source_id==='a'&&failFirst)throw Error('Falha simulada');
    return [row];
   }
  }},
  document:{visibilityState:'visible'},
  setInterval(){},
  FendaPortrait09:{
   settings:a=>a||{},snapshot:async a=>({id:a.id}),portraitSize:()=>({width:1344,height:756})
  }
 };
 vm.runInNewContext(source,context);
 const editor=context.window.criarRetratos09({ready:true,h:String,theme:()=>({}),db:{agents:[{id:'a'},{id:'b'}],history:[]}});
 await editor.sync();
 assert.deepEqual(calls,['a','b']);
 failFirst=false;
 await editor.sync(true);
 assert.deepEqual(calls,['a','b','a','b']);
});

const html=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const block=html.slice(html.indexOf('function campaignThreats17'),html.indexOf('function campaignEditor(c)'));
test('Visão geral exclui rolagens secretas, privadas e de outras campanhas',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(block,ctx);
 const history=[
  {label:'Nova',actor:'agente'},
  {label:'Secreta',actor:'agente',secret:true},
  {label:'Privada',camp:'mesa',private:true},
  {label:'Outra',camp:'outra'},
  {label:'Antiga',camp:'mesa'},
 ];
 const recent=ctx.campaignRecent17({id:'mesa',members:['agente']},history);
 assert.equal(Array.from(recent,x=>x.label).join(','),'Antiga,Nova');
});
test('Campanha mostra uma vez cada ameaça de encontros e membros',()=>{
 const ctx=vm.createContext({isThreat:record=>record.threat});
 vm.runInContext(block,ctx);
 const campaign={members:['agente','creature'],encounters:[{mobs:['creature','other','missing']}]};
 const records={agente:{id:'agente'},creature:{id:'creature',threat:true},other:{id:'other',threat:true}};
 const threats=ctx.campaignThreats17(campaign,id=>records[id]);
 assert.equal(Array.from(threats,x=>x.id).join(','),'creature,other');
});

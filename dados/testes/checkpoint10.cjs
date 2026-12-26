const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../js/fenda-rituais-08.js');
test('Homebrew de atributo expira após as rodadas configuradas',()=>{
 const a={agi:2,limit:3,pre:2},x={id:'r',name:'Dança de Névoa',homebrew10:true,automation08:{Normal:{attribute:'AGI',amount:2,rounds:2}}};
 assert.equal(R.activate(a,x,'Normal',true),true);
 assert.equal(R.attribute(a,'agi'),4);
 assert.deepEqual(R.tick(a),[]);
 assert.equal(R.attribute(a,'agi'),4);
 assert.deepEqual(R.tick(a),['Dança de Névoa']);
 assert.equal(R.attribute(a,'agi'),2);
});
test('Efeito sem duração configurada continua ativo para encerramento manual',()=>{
 const a={pre:2,limit:3};
 R.activate(a,{name:'Cinerária',id:'cin'},'Discente',true);
 assert.deepEqual(R.tick(a),[]);
 assert.equal(R.dt(a),20);
});
test('Armadura de Sangue substitui a versão sem somar a anterior',()=>{
 const a={},r={id:'sangue',name:'Armadura de Sangue'};
 R.activate(a,r,'Discente',true);
 assert.equal(R.bonus(a,'defense'),10);
 assert.equal(R.bonus(a,'physicalRD'),5);
 R.activate(a,r,'Verdadeiro',true);
 assert.equal(R.bonus(a,'defense'),15);
 assert.equal(R.bonus(a,'physicalRD'),10);
});
test('Rituais de arma afetam exclusivamente a arma escolhida',()=>{
 const a={},r={id:'1',name:'Arma Atroz'};
 assert.equal(R.activate(a,r,'Verdadeiro',true),false);
 R.activate(a,r,'Verdadeiro',true,null,'a');
 R.activate(a,{id:'2',name:'Amaldiçoar Arma',element:'Energia'},'Discente',true,null,'a');
 assert.deepEqual(R.weapon(a,'a'),{attack:5,margin:2,mult:2,extra:[['Energia','2d6']]});
 assert.deepEqual(R.weapon(a,'b'),{attack:0,margin:0,mult:0,extra:[]});
 R.end(a,'arma atroz');
 assert.equal(R.weapon(a,'a').attack,0);
});

const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const Portrait=require('../../js/fenda-portrait-09.js');
const moduleText=fs.readFileSync(path.join(__dirname,'../../js/fenda-mesa-10.js'),'utf8');
function mesaContext(mesa){
 const c={window:{FendaConta:{active:true,userId:'owner',mesa}},FendaPortrait09:Portrait,
  localStorage:{getItem:()=>JSON.stringify({room:'r',agent:'a'})}};
 vm.runInNewContext(moduleText,c);
 return c.window.criarMesa10({h:String,toast:()=>{},db:()=>({agents:[]})});
}
test('Mesa encaminha apenas rolagem pública da ficha selecionada',async()=>{
 const calls=[],m=mesaContext(async(op,body)=>calls.push([op,body]));
 m.report({id:'a'},'Percepção',{secret:true,total:20});
 m.report({id:'b'},'Percepção',{total:15});
 m.report({id:'a'},'Percepção',{total:16,dice:[16],diceSides09:[20]});
 assert.equal(calls.length,1);
 assert.equal(calls[0][0],'event');
 assert.equal(calls[0][1].room,'r');
 assert.equal(calls[0][1].payload.total,16);
});
test('Portrait coletivo recebe as rolagens dos convidados e ignora mensagens',async()=>{
 const now=new Date().toISOString();
 const m=mesaContext(async()=>({members:[
  {id:'m',mine:true,snapshot:{sheet:{name:'Mestre'},portrait:{name:'Mestre'}}},
  {id:'j',mine:false,snapshot:{sheet:{name:'Convidado'},portrait:{name:'Convidado',theme:{color:'#a067ee',skin:3}}}}
 ],events:[
  {id:1,at:now,payload:{seat:'j',kind:'chat',text:'Mensagem'}},
  {id:2,at:now,payload:{seat:'j',kind:'roll',text:'Ocultismo',dice:[14],sides:[20],total:19,notation:'1d20+5'}},
  {id:3,at:now,payload:{seat:'m',kind:'roll',text:'Teste do mestre',dice:[19],sides:[20],total:19}}
 ]}));
 const remote=await m.remote({fendaMesa10:'r'});
 assert.equal(remote.length,1);
 assert.equal(remote[0].rolls.length,1);
 assert.equal(remote[0].rolls[0].total,19);
 assert.deepEqual(remote[0].rolls[0].modifiers,[5]);
});

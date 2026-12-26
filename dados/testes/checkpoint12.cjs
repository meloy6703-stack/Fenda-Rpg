const {test}=require('node:test');
const assert=require('node:assert/strict');
const portrait=require('../../js/fenda-portrait-09.js');
test('Portrait substitui PV e PS por atual/máximo e PE pelo valor atual',()=>{
 assert.deepEqual(portrait.resourceText({hp:8,hpMax:14,san:76,sanMax:80,pe:6,peMax:10}),{hp:'8/14',san:'76/80',pe:'6'});
 assert.deepEqual(portrait.resourceText({hp:0,hpMax:14,san:0,sanMax:80,pe:0}),{hp:'0/14',san:'0/80',pe:'0'});
});
test('Dado do OBS recebe o total do sistema e omite os dados, os modificadores e a categoria',()=>{
 const doc={createElement(tag){return {tag,children:[],style:{setProperty(){}},append(node){this.children.push(node)}}}};
 const die=portrait.makeTotalDie(doc,{total:22,dice:[17,9,4],modifiers:[5],label:'Normal'},650);
 assert.equal(die.className,'fp-die fp-die-total');
 assert.equal(die.children.length,1);
 assert.equal(die.children[0].textContent,'22');
});
test('Migração dos padrões conserva posição personalizada do Portrait',()=>{
 const prefs=portrait.settings({template:'shrine',hpX:49,nameY:5,dieSize:13});
 assert.equal(prefs.hpX,49);
 assert.equal(prefs.nameY,6);
 assert.equal(prefs.dieSize,30);
 assert.equal(portrait.settings({...prefs,dieSize:13}).dieSize,13);
});

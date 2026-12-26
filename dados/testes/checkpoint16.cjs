const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

const source=fs.readFileSync(path.join(__dirname,'../../js/fenda-portrait-09.js'),'utf8');
test('Saída gira, encolhe e termina sem superfície visível',()=>{
 const {drawD20}=require('../../js/fenda-portrait-09.js');
 let extent=0,alpha=0;
 const context={canvas:{width:384},clearRect(){extent=0},beginPath(){},moveTo(x,y){this.lineTo(x,y)},lineTo(x,y){extent=Math.max(extent,Math.abs(x-192),Math.abs(y-192))},closePath(){},fill(){alpha=this.globalAlpha},stroke(){}};
 drawD20(context,1,true);
 const initial=extent;
 drawD20(context,.4,true);
 assert.ok(extent<initial*.7);
 drawD20(context,0,true);
 assert.equal(extent,0);
 assert.equal(alpha,0);
});

test('Próximo resultado espera a saída inversa terminar',()=>{
 const scheduled=[];
 const ctx={module:{exports:{}},setTimeout(fn,ms){scheduled.push({fn,ms});return scheduled.length}};
 vm.runInNewContext(source,ctx);
 const front=new Set();
 const doc={defaultView:null,createElement(){
  return {children:[],style:{setProperty(){}},classList:{add(name){front.add(name)}},ownerDocument:doc,append(n){this.children.push(n)}};
 }};
 const box={hidden:true,die:null,append(die){this.die=die},replaceChildren(){this.die=null}};
 const card={isConnected:true,_fpConfig:{showRoll:true,spin:1050,hold:4},ownerDocument:doc,querySelector(){return box}};
 ctx.module.exports.enqueue(card,{total:23});
 ctx.module.exports.enqueue(card,{total:18});
 const show=scheduled.shift();
 assert.equal(show.ms,5050);
 show.fn();
 assert.ok(front.has('fp-die-leaving'));
 assert.equal(box.die.children[0].textContent,'23');
 const exit=scheduled.shift();
 assert.equal(exit.ms,756);
 exit.fn();
 assert.equal(box.die.children[0].textContent,'18');
});

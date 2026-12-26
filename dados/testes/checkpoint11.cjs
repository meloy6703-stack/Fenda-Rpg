const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('../../js/fenda-portrait-09.js');
test('Santuário carrega em 16:9 com dados centralizados sobre a imagem à esquerda',()=>{
 const c=P.settings();
 assert.equal(c.template,'shrine');
 assert.equal(c.dieX,26.5);
 assert.deepEqual(P.portraitSize(c),{width:1344,height:756});
});
test('Ajustes antigos personalizados ficam preservados e o layout roxo segue disponível',()=>{
 assert.equal(P.settings({dieX:61,dieY:48}).dieX,61);
 assert.equal(P.settings({dieX:61,dieY:48}).dieY,56.5);
 const c=P.settings({template:'compact'});
 assert.equal(c.nameX,95);
 assert.deepEqual(P.portraitSize(c),{width:600,height:800});
});
test('A moldura mantém proporção e cabe na célula da campanha',()=>{
 const layout={width:1920,height:1080},slot={x:2,y:3,w:50,h:25};
 assert.deepEqual(P.fitSlot(P.settings(),slot,layout),{x:2,y:3,w:25,h:25});
});

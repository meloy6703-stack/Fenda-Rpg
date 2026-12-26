const test=require('node:test');
const assert=require('node:assert/strict');
const P=require('../../js/fenda-portrait-09.js');
test('Santuário restaura texto anterior e mantém tamanho e velocidade do dado no centro',()=>{
 const p=P.settings({template:'shrine',designRev:14,dieX:25,dieY:55,dieSize:30,spin:1050,font:'Fraunces',textSize:10,nameY:4,hpX:43.5,hpY:40,sanX:43.5,sanY:61.5,peX:5.4,peY:68.5});
 assert.deepEqual([p.dieX,p.dieY,p.dieSize,p.spin],[26.5,56.5,30,1050]);
 assert.deepEqual([p.font,p.textSize,p.nameY,p.hpX,p.hpY,p.sanX,p.sanY,p.peX,p.peY],['Georgia',8,6,43,44,43,65,5,70]);
});
test('A posição ajustada manualmente permanece na atualização',()=>{
 const p=P.settings({template:'shrine',designRev:14,dieX:28,dieY:58,hpY:42});
 assert.deepEqual([p.dieX,p.dieY,p.hpY],[28,58,42]);
});

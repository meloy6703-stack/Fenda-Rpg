const {test}=require('node:test');
const assert=require('node:assert/strict');
const portrait=require('../../js/fenda-portrait-09.js');
test('D20 tem vinte faces triangulares com doze vértices',()=>{
 const {vertices,faces}=portrait.buildD20();
 assert.equal(vertices.length,12);
 assert.equal(faces.length,20);
 const allEdges=new Set(faces.flatMap(([a,b,c])=>[[a,b],[b,c],[a,c]].map(edge=>edge.sort((x,y)=>x-y).join(','))));
 assert.equal(allEdges.size,30);
 const [a,b,c]=faces[0].map(i=>vertices[i]);
 assert.ok(Math.max(a[2],b[2],c[2])-Math.min(a[2],b[2],c[2])<1e-6);
 assert.ok(a[1]>b[1]&&a[1]>c[1]);
});
test('A projeção muda ao girar e renderiza somente as faces visíveis',()=>{
 let faces=[],current;
 const ctx={canvas:{width:384},clearRect(){faces=[]},beginPath(){current=[]},moveTo(x,y){current.push([x,y])},lineTo(x,y){current.push([x,y])},closePath(){},fill(){faces.push(current)},stroke(){}};
 portrait.drawD20(ctx,.3);
 const rotating=faces;
 portrait.drawD20(ctx,1);
 assert.ok(faces.length>=5&&faces.length<20);
 assert.notDeepEqual(faces,rotating);
 assert.ok(faces.flat(2).every(n=>Number.isFinite(n)&&n>=0&&n<=384));
});
test('Atualiza o tamanho do dado padrão e preserva ajustes personalizados',()=>{
 assert.equal(portrait.settings({template:'shrine',designRev:12,dieSize:16}).dieSize,30);
 assert.equal(portrait.settings({template:'shrine',designRev:12,dieSize:19}).dieSize,19);
});

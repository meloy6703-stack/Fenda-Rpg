const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../../js/fenda-mesa-10.js'),'utf8');
test('Homebrew compartilhado exclui notas, imagens, efeitos privados e dados do dono',()=>{
 const ctx={window:{}};
 vm.runInNewContext(source,ctx);
 const {shareableEntry}=ctx.window.criarMesa10({});
 const data=shareableEntry({name:'Ritual de teste',type:'Ritual',desc:'Um efeito',cost:3,damage:'2d6+4',
  privateNotes:'segredo',automation08:{test:true},owner:'conta',photo:'foto'});
 assert.deepEqual(JSON.parse(JSON.stringify(data)),{name:'Ritual de teste',type:'Ritual',desc:'Um efeito',cost:3,damage:'2d6+4'});
 assert.equal(shareableEntry({name:'Ameaça',type:'Outro'}),null);
});

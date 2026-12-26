
import assert from "node:assert/strict";
import {FendaMotor} from "./motor.mjs";
const m=new FendaMotor({PE:20,PEMax:20,PV:10,PVMax:20,SAN:10,SANMax:10,INT:2,PRE:2,dtRitual:20,custoPE:0,limitePE:10});
const r={id:"mente",versoes:{normal:{custo:{pe:3},automatizacao:{estado:"configurado",registrarAtivo:true,duracao:"cena",efeitos:[{campo:"atributo",operacao:"somar",valor:1,escolha:["INT","PRE"]}]}}}};
assert.throws(()=>m.conjurar(r,"normal",{confirmado:true}));
assert.equal(m.base.PE,20);
m.conjurar(r,"normal",{confirmado:true,escolhas:{0:"INT"}});
assert.equal(m.base.PE,17);assert.equal(m.calcular().valores.INT,3);
assert.throws(()=>m.conjurar(r,"normal",{confirmado:true,escolhas:{0:"INT"}}));
assert.equal(m.base.PE,17);
assert.equal(m.rolar("2d6+1",true).total,13);assert.equal(m.base.PE,17);
m.fimCena();assert.equal(m.calcular().valores.INT,2);
m.recuperar("PV",50);assert.equal(m.base.PV,20);
assert.throws(()=>m.gastar("PE",99));
console.log("Testes de conjuração, escolha, duplicação, rolagem, duração e recursos: OK");

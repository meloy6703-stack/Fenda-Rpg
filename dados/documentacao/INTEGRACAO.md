# Integração
`import * as Fenda from './index.mjs'` (módulos ES, sem dependências). Testes: `node testes/testes.mjs`; cobertura: `node testes/cobertura.mjs`.

## Funções
- `Ficha.carregarCondicoes(condicoes.registros)` antes de criar fichas.
- `new Ficha({id,nome,classe,nex,nivel?,afinidade,atributos,pericias,manual?}, emitir)`; `calcular(contexto)`, `alterar('pv'|'pe'|'san',delta)`, `gastarPE`, `aplicar`, `remover`, `removerFonte`, `suspender`, `novaRodada`, `novoTurno`, `fimCena`, `fimMissao`, `usar(id,periodo,limite)`, `exportar()`, `Ficha.importar(json)`. `automatica:false` usa `manual` para PV/PE/SAN (edição manual).
- `adicionar(ficha,registro)` (passivas) e `ativar(ficha,registro)`.
- `conjurar(ficha,ritual,{token,versao,alvos,escolha,armaId,resultado,contexto,forcar})`; `token` é um ID por clique. `rolarRitual`, `sustentar(ficha,token,alvos)`, `encerrar(ficha,token,alvos)`.
- `new Inventario(ficha)`: `adicionar, equipar, desequipar, consumir, remover, modificar, retirar, arma, categoria, carga, atualizarCarga`.
- `new Combate({emitir,multiplicadorVulnerabilidade})`: `iniciar, gastarAcao, avancar, atacar, dano, cura, encerrar`.
- `rolar, teste, avaliar, criarConteudo, validarEfeito, aplicarConteudo, CAMPOS` (campos do editor visual).
- `new Animador({modo})`: modos completo, reduzido, desempenho, desligado; `emissor((evento,dados)=>elemento)` liga o motor ao DOM; importar `animacoes/animacoes.css`.

## Eventos
recurso, efeito:aplicado, efeito:encerrado, condicao:aplicada, habilidade:ativada, ritual:conjurado, rolagem, item:equipado, item:desequipado, combate:iniciado, combate:turno, combate:encerrado, ataque, critico, dano, cura.

## Contexto de condições
Efeitos condicionais só valem quando o contexto traz a chave (`{naArea:true}` para Cinerária; `{"idDoRegistro#indice":true}` para os demais).

## Persistência
`exportar()` gera JSON para armazenamento local ou uma coluna jsonb no Supabase. Inventário: salvar `inventario.itens`.

## Limites conhecidos
Sem interface; animações não testadas visualmente. Patente/limite de categoria, munição automática, penalidade de não proficiência, progressão de escolhas (poderes, trilha, atributos) e expiração em minutos ou dias são manuais ou pendentes. A sustentação considera o histórico de um conjurador.

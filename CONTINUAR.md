# Checkpoint 09 experimental

Leia primeiro RELATORIO_TESTES_09.md: ele substitui os status antigos abaixo. A prévia Portrait foi implementada, junto com a migração 002 preparada mas NÃO aplicada. Não publique nem implante mudanças no banco sem autorização específica. Continue pelas prioridades do relatório.

---
# Atualização de continuidade: checkpoint 08 experimental

O próximo checkpoint será 09. Leia primeiro PROMPT_CLAUDE.md e RELATORIO_TESTES_08.md. Preserve o checkpoint 07 e a versão oficial. A validação real das contas, integração integral do motor, catálogos, campanhas, importador e Portrait permanecem pendentes. Os relatórios do checkpoint 07 abaixo são históricos.

---
# Como continuar

## Contexto
FENDA RPG: fichas, rolagens e campanhas de Ordem Paranormal. Não reconstruir. O pedido completo está em `PEDIDO.md` (prompt mestre, 55 seções). Objetivo: versão experimental usável em campanha; não publicar sem autorização.

## Última tarefa concluída
Sistema de contas (etapas 1 e 2). Próximo checkpoint: 08.

## Tarefa em andamento
Nenhuma. Próxima: finalizar a adição de habilidades (categorias, filtros, adquiridas, Homebrew), sobre o `picker10` do checkpoint 06.

## Antes de tudo
Perguntar ao usuário o resultado do roteiro real de INSTRUCOES_CONTAS.md e corrigir o que falhar.

## Arquivos importantes
- index.html (~24 MB; mídia em base64; script principal dentro de uma IIFE). Para ler, remover base64 com sed.
- Pontos: die(), test(), attempt6, recordCard6, rituals10, rich(), picker10, DESC10, start()/flush()/render().
- js/fenda-conta.js: recebe funções do site por `criarFendaConta(site)` no fim do index.html.
- dados/: motor, combate, inventário, rituais e Homebrew em módulos, **ainda não ligados ao site**.

## Decisões técnicas
- Sem login: IndexedDB `fenda-rpg-teste-01`, chave `main`. Com login: `fenda_archives` (um JSON por usuário, coluna revision) e chaves `cloud:<uid>` / `conflito:<uid>:<hora>` no IndexedDB.
- Imagens na nuvem: campo guarda uuid; URL assinada (7 dias).
- Campanhas compartilhadas exigirão tabelas próprias (não usar o JSON do mestre), com RLS por participante; rolagens secretas filtradas no banco.
- Portrait/OBS: função SQL com token revogável, expondo só nome, imagens, PV/PS/PE e rolagens públicas. Referências em referencias/.

## Outra conversa ou conta
Anexar o ZIP mais recente, o livro v1.3, o suplemento e os zips de descrições; pedir para ler PROGRESSO.md e este arquivo. Em outra conta, conectar o mesmo Supabase (ou criar projeto e aplicar sql/001 e trocar js/fenda-config.js).

## Pendências, em ordem
3 habilidades · 4 rituais (abas, filtros, editor, ativos) · 5 equipamentos · 6 campanhas · 7 suplemento (trilhas, poderes, equipamentos, amaldiçoados, ameaças, regras; precisa do PDF) · 8 motor · 9 importador C.R.I.S. (precisa de fichas exportadas com modificações/maldições) · 10-11 Portrait individual e de campanha · 12-14 Supabase, responsividade, testes.

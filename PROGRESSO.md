# Checkpoint 09 · 43 testes automatizados aprovados

Portrait individual e de campanha, página OBS, rolagens privadas, novas abas da campanha e Aprimorar Mente/Físico implementados. Migração 002 testada e revertida, instalação permanente pendente de autorização. Consulte RELATORIO_TESTES_09.md para os detalhes e próximos passos. A versão oficial permanece inalterada.

---
# Checkpoint 08 (25/12/2026): correções experimentais

- Corrigido cache offline de arquivo na abertura online e proteção contra perda silenciosa de imagens no backup.
- Histórico local em ordem cronológica, mantendo a estrutura de armazenamento.
- Ritual ativo Cinerária na própria ficha, controle de área e encerramento; efeitos configuráveis por versão de DT, custo e maximização. Integração parcial, não é o motor completo.
- Filtro por aquisição no catálogo, limpar filtros inclui fonte/Homebrew e capas compactadas.
- 18 testes originais + 12 novos aprovados; sem navegador real. Ver RELATORIO_TESTES_08.md.
- Nenhuma mudança no banco, publicação ou versão oficial. Próximas tarefas: PROMPT_CLAUDE.md.

---
# Checkpoint 07 (26/12/2026): contas e nuvem

## Concluído (ver RELATORIO_TESTES.md para o que foi e não foi testado)
- Verificação do checkpoint 06: telas principais sem erro de JavaScript.
- Cadastro, login, permanecer conectado, recuperação/redefinição, Google (se ativado), logout, Minha conta.
- Fichas na nuvem com controle de revisão, cópia pendente sem rede, sincronização entre dispositivos; imagens em bucket privado.
- Backup/importação passam a incluir banner e capa.

## Em desenvolvimento
Nada pela metade.

## Arquivos
Novos: js/ (fenda-conta.js, fenda-config.js, supabase-2.121.0.js), css/fenda-conta.css, sql/001_contas.sql, INSTRUCOES_CONTAS.md, RELATORIO_TESTES.md, RELATORIO_DESCRICOES.md.
Alterado: index.html (ganchos de contas; o motor e os catálogos não mudaram).

## Banco
Migração aditiva `fenda_contas` aplicada: fenda_profiles, fenda_archives, bucket fenda-imagens, RLS, gatilho, Realtime. Tabelas cris_* intactas (vazias).

## Observações
- As campanhas multiplayer antigas dependem de /api/mesa, que não existe neste pacote: continuam inativas. Precisam ser refeitas sobre Supabase (etapa 6).
- Validar o roteiro real de contas antes de usar em campanha.

---
# FENDA RPG: progresso (checkpoint 01, 22/12/2026)
Base: FENDA_RPG_TESTE_08.html, agora `index.html`. Nada publicado.

## Concluído
- Sorteio em `die(n)`: crypto.getRandomValues com rejeição (ver TESTES.md).
- Conferido no código: maior d20; atributo 0 = 2d20 menor; -1 = 3d20 menor.
- Antes, no TESTE_08: rachaduras finas nas barras e modificador junto do último dado.

## Parcial
- `dados/` (banco revisado pelo livro v1.3): NÃO integrado ao index.html.
  Faltavam: catalogo_cris.json, IDs, perícias, condições (38, p. 310-311), efeitos estruturados,
  esquema, validação, transição do Mundano (p. 172). 8 origens, Barganha Insana e Faixas da Vidência
  não estão no livro. Perícias: p. 38-49.

## Pendente (seções do pedido)
1 descrições no site; 2-4 importador C.R.I.S. (ainda não analisado); 5 crítico e multiplicadores;
6 animações/chat (conferir); 7 editor de imagem; 8-9 Supabase Auth/banco (projeto qufupokahtkclzpuaujt,
ainda não inspecionado); 10 NEX; 11 efeitos; 12 campanhas; 13-14 interface e homebrews;
15 Vercel; 16 testes.

## Erros conhecidos
Os relatados no pedido (importação) seguem sem correção. O chat online depende de `/api/mesa`, que não está no HTML.

## Testes pendentes
Navegador (desktop e celular), ataque/dano na tela, tudo de 16 além da distribuição.

## Arquivos alterados / dependências
index.html (função die). Sem dependências novas; `node teste_dados.js` repete o teste.

## Próxima etapa
Importador do C.R.I.S. (precisa de arquivos exportados reais).

## Nota (links do CRIS)
- Links não abrem daqui. `agentFavorite` está definido no index.html mas não aparece na tela; criado exportar-cris.html. Aguardando os 3 JSON.

## Importador (checkpoint 02)
- Itens do inventário agora guardam dano, crítico, multiplicador, tipo, alcance, munição e defesa. Testado no Chromium com as 4 fichas (parseAgent + verify).
- Ataques já importavam margem/multiplicador certos nessas 4 fichas.
- O JSON não traz modificações/maldições separadas nem trilha; falta mudar o exportador (precisa ver o HTML do CRIS).
- Testar na tela e reimportar fichas já salvas. Itens com espaços negativos viram 0.

## Entrega a pedido (checkpoint 03)
- index.html igual ao checkpoint 02; exportadores em ferramentas/.
- Próximo: ler o campo completo dos cartões (exportador ampliado) para vincular modificações e maldições aos itens.

## Checkpoint 04 (suplemento no site)
Feito: 20 origens de Sobrevivendo ao Horror em `originCatalog` e nova aba de livro. Testado no Chromium: 69 origens, 20 novas com poder, sem erro de página. Não testado: clicar na criação de ficha, celular.
`dados/` = catálogo do ZIP parcial anexado (16 rituais, 11 armas e 9 trilhas em `complemento_suplemento/`, ainda sem revisão contra o PDF e fora do site). Motor e animações também ainda não integrados.
Pendente: revisar e integrar os 16 rituais (SaH p.48-56), 11 armas (p.37-38), 9 trilhas (p.14-29), Sobrevivente com estágios, poderes, equipamentos, itens amaldiçoados, ameaças, regras opcionais, motor, animações, efeitos ativos, Homebrew, campanhas/Supabase.
Próxima tarefa: conferir os 16 rituais no PDF (PDF = impresso + 1) e adicioná-los ao catálogo de rituais do site.

## Checkpoint 05 (descrições)
- Textos dos ZIPs aplicados por um bloco central DESC10 no index.html. Ver RELATORIO_DESCRICOES.md.
- Pendente: adicionar ao site as habilidades/rituais sem correspondência; conferir texto x automação; testar nas telas e com fichas salvas.

## Checkpoint 06 (janelas de adicionar)
- picker10: três painéis, contador, limpar filtros, detalhe, marca de já adicionado (habilidades, rituais, itens). Testado só Rituais no Chromium (1280 e 390 px).
- Ajuste pendente: capas dos livros ocupam muito a coluna; filtros restantes por rolagem.
- Pendente: contas com Supabase Auth e RLS, categorias e filtros novos, configurar item antes de adicionar, abas do editor, animações. Pedido chegou cortado em "Sele" (seção 6).

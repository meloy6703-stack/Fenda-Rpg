# Checkpoint 08 — teste experimental (25/12/2026)

Base: checkpoint 07, preservado. Não foi publicada nenhuma versão, não houve alterações ao Supabase.
- 18/18 testes do motor original aprovados, via node dados/testes/testes.mjs.
- 12/12 testes novos aprovados via node --test dados/testes/checkpoint08.cjs (Node/VM, interface de conjuração simulada, cache mock). 
- Extração do script interno do HTML e node --check: aprovados.
- node --check dos dois módulos alterados e novos: aprovados.
- Não foram testados os cliques reais, responsividade, e-mail, upload, sincronização real e OBS. O executável Chromium local não estava instalado de fato. Os testes VM não substituem navegador real.
- Filtro de aquisição e compactação visual de capas: alteração inspecionada no código, sem teste de navegador.
- Cinerária usa regras do motor fornecido: +5 DT dentro da área, redução 2 nas versões superiores, maximização de dano na verdadeira (confirmação no botão de rolagem, opção na conjuração, para não maximizar cura). Estado próprio e não empilha versões do mesmo ritual; não altera DT permanente. A duração não é automática; encerre manualmente no painel. Efeitos só na ficha atual; alvos externos, círculo/afinidade e limite de rodada do motor completo não integrados.
- Novos efeitos configuráveis de DT, redução de PE e maximização por versão; a redução não baixa um custo positivo de 1 PE. As configurações anteriores e descrições foram preservadas. Não é um editor genérico de todos os efeitos.
- Cópia offline de JSON corrigida; não garante disponibilidade offline das imagens assinadas. Backup não descarta silenciosamente uma foto indisponível.
- Ordem do histórico local corrigida; o painel lateral de chat já revertia a lista, preservado.
- Capturas PNG dentro do pacote vieram do checkpoint 07; não são validação visual destas alterações.

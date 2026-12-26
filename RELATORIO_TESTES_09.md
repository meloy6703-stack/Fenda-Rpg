# FENDA RPG · Checkpoint 09 experimental

Base: checkpoint 08. A versão publicada não foi alterada. O checkpoint 07 e o 08 permanecem intactos.

## Implementado

- Portrait individual na engrenagem da ficha: imagens normal, machucado (PV ≤ metade), morrendo (PV ≤ 0), enlouquecendo (PS ≤ 0), prioridade configurável, moldura, fundo, ajuste de imagem, posição/cores/tamanho dos textos, prévia e simulação dos estados.
- Portrait de campanha: até 10 agentes, grade ajustável, posições arrastáveis, dimensões, inclusão/exclusão de agentes e prévia.
- Página separada portrait.html para OBS: proposta de link revogável com token aleatório, somente dados de apresentação, fundo transparente, atualização em dois segundos. Somente a rolagem é animada, com valores, modificadores e resultado reais. Sem animação da imagem ou dos recursos; a troca de retrato é imediata.
- Preferência de rolagens privadas: não envia ao chat ou ao Portrait. Mantém na ficha do próprio usuário.
- Novas abas da campanha: Rolagens, Anotações e Portrait. Abas antigas preservadas.
- Aprimorar Mente e Aprimorar Físico: escolha do atributo, bônus temporários de +1/+2/+3, sem alteração permanente do atributo, PE máximo ou treinamento.
- Cinerária e os demais ajustes do checkpoint 08 preservados.
- Exportação/importação JSON inclui fotos e configuração de Portrait; links e tokens não entram no backup.

## Testes executados

| Roteiro | Resultado |
|---|---|
| dados/testes/testes.mjs | 18/18 |
| dados/testes/checkpoint08.cjs | 12/12 |
| dados/testes/checkpoint09.cjs | 13/13 |
| Sintaxe JavaScript da página principal e dos módulos | Sem erros |
| Supabase: migração em transação de teste + RLS, isolamento de 2 contas fictícias, token válido, token inválido, leitura direta anônima bloqueada, cache de revisão, revogação | Passou; ROLLBACK completo |
| Supabase: verificação posterior | Mesmas 5 tabelas públicas, mesmas 3 migrações; nova tabela inexistente |

O teste do banco foi executado com dados inteiramente fictícios. O SQL do teste está em sql/testes/002_portrait_rollback.sql para auditoria. Não executar esse teste depois de instalar a migração permanente, pois ele recria a tabela. O instalador permanente NÃO foi executado: o controle de segurança bloqueou a autorização, já que a nova função permite leitura anônima por token. Requer autorização específica.

## Como abrir a versão de teste

Extraia o ZIP inteiro. Não copie só o index.html, porque os módulos, CSS e imagens das skins estão em pastas separadas. Para prévia local, abra index.html. Para contas e links, sirva a pasta por HTTP/HTTPS (em um terminal na pasta, `python -m http.server 8000`, depois http://localhost:8000). Não exponha o diretório com arquivos privados fora do computador.

1. Abra um agente real e entre na engrenagem. Clique Portrait / OBS.
2. Envie as imagens de cada estado e use os botões de simulação. Configure posição, enquadramento e textos. Salve.
3. Abra uma campanha e use Portrait / Transmissão. Configure a grade e salve.
4. Somente após autorização e instalação validada de sql/002_portrait.sql: gere o link com a conta conectada e cole em Fonte de navegador do OBS. Escolha a resolução correspondente ao layout.
5. Não envie o link a pessoas não autorizadas. Quem tiver o link poderá visualizar nome, PV/PS/PE, imagens e rolagens públicas. A revogação interrompe a fonte, mas URLs assinadas de imagens obtidas anteriormente podem continuar válidas por até 1 hora. Nenhuma senha ou chave secreta é necessária ao OBS.

## Limitações e pendências

- Não houve execução visual em navegador desktop/celular nesta rodada; também não foi possível testar no OBS real. As verificações do editor e da integração são de código e automatizadas.
- A página OBS ainda não consegue consultar os dados sem a instalação da migração 002. Não confundir a prévia local com uma transmissão funcionando.
- A sincronização exige que o FENDA do proprietário esteja aberto e conectado. A imagem alternativa ausente usa a imagem normal. Os portraits ainda não recebem automaticamente alterações de outros jogadores em uma mesa remota.
- Tests do importador pelo link CRIS continuam bloqueados pela indisponibilidade externa reportada. O importador não foi removido. Testar com a fonte operante.
- Contas reais, cadastro, confirmação de email, login, recuperação e isolamento em dois navegadores ainda exigem teste completo do usuário.
- Campanhas multiplayer de verdade, RLS por participante, sincronização de fichas/rolagens entre donos e permissões do mestre precisam de backend próprio. A campanha atual continua compatível com a edição local.
- Integrar/revisar o catálogo de suplemento que ainda está em dados/, testar os efeitos de todos os poderes/habilidades/equipamentos/rituais, completar automações e cobertura. Não afirmar que todo o conteúdo oficial está verificado.
- O motor em dados/ ainda é parcialmente separado do HTML. Não passar a impressão de que seus 18 testes cobrem o site inteiro.
- Não publicar o teste antes da aprovação do usuário.

## Próximas prioridades

1. Aprovar e instalar a migração 002, testar fonte com duas contas e OBS.
2. Revisar fluxo de contas e campanha compartilhada (sem mexer nas tabelas existentes sem aprovação específica).
3. Revisar catálogos fornecidos e integração das automações existentes, com regras editáveis e testes por efeito.
4. Validar interface responsiva, importador, backup/restauração e publicação experimental separada.

# Relatório de testes (checkpoint 07)

## Aprovados
**Banco real (SQL em transação, sem deixar dados):** gatilho cria perfil; usuário vê a própria ficha e só o próprio perfil; outro usuário não vê ficha nem imagem, não altera, não grava como o primeiro, não envia na pasta dele; exclusão de fichas bloqueada; anônimo sem acesso. Verificador de segurança do Supabase: 0 avisos.

**Navegador (Chromium) com Supabase SIMULADO em memória (22):** salvar sem conta; validação de campos, senha fraca e confirmação; mostrar senha; aviso de confirmação; erro de login em português; oferta de cópia das fichas locais; conta nova vazia; persistência após recarregar; gravação na conta; lista de agentes; cópia sem apagar; aviso de falha de rede e reenvio; atualização vinda de outro dispositivo; logout; separação entre dois usuários; "permanecer conectado" desmarcado; tela logada; celular sem rolagem horizontal; recuperação.

**Outros:** 18 testes do motor (`dados/testes`); telas principais e janelas de adicionar sem erro de JavaScript; sem rede, o login mostra erro em português.

## Não executados (o servidor do Supabase não é alcançável do ambiente de desenvolvimento)
Cadastro, e-mail de confirmação, login, recuperação/redefinição, Google, upload real de imagens, Realtime. Roteiro em INSTRUCOES_CONTAS.md.

## Reprovados
Nenhum dos executados.

## Erros encontrados e corrigidos
- Durante o desenvolvimento, o módulo de contas não acessava as funções do site (script principal é fechado); corrigido passando-as explicitamente.
- `RELATORIO_DESCRICOES.md` faltava no checkpoint 06; reconstruído.

## Configurações necessárias no Supabase
Ver INSTRUCOES_CONTAS.md, seção 2.

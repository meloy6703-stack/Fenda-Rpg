# Contas: configuração e teste (checkpoint 07)

Projeto Supabase: `qufupokahtkclzpuaujt` ("CRIS Pessoal"). A migração `sql/001_contas.sql` **já foi aplicada** (nome `fenda_contas`). Não rode de novo.

## 1. Servir o site por http
Os links de e-mail (confirmação e recuperação) não funcionam abrindo o arquivo direto. Na pasta do projeto:

    python -m http.server 3000

Abra http://localhost:3000

## 2. No painel do Supabase (só você consegue fazer)
- **Authentication → URL Configuration:** Site URL `http://localhost:3000`; em Redirect URLs adicione `http://localhost:3000/**` (e depois o endereço publicado).
- **Authentication → Providers → Email:** ativado, com "Confirm email" ligado.
- **E-mail:** o envio padrão do Supabase é muito limitado (poucas mensagens por hora e, em projetos novos, pode só entregar para e-mails da sua equipe). Para jogadores de verdade, configure um SMTP próprio em Authentication → Emails.
- **Google (opcional):** Authentication → Providers → Google, com Client ID e Secret do Google Cloud. O botão aparece sozinho quando o provedor está ativo.
- **Pausa:** no plano gratuito o projeto pausa após um tempo sem uso (estava pausado; foi reativado). Se o login mostrar "Sem conexão", reative no painel.

## 3. Roteiro de validação (não executado contra o servidor real)
1. Criar conta → chega e-mail → clicar no link → site abre logado.
2. Criar um agente com foto; ver "Salvo na sua conta".
3. Entrar em outro navegador/celular e conferir agente e foto.
4. Sair; "Esqueci minha senha" → link → nova senha → entrar.
5. Criar segunda conta e confirmar que não vê os dados da primeira.
6. Em Minha conta: trocar nome, foto e senha.

## Como funciona
- Sem login, o site segue salvando no navegador, como antes.
- Com login, fichas vão para `fenda_archives`, imagens para o bucket privado `fenda-imagens`. A cópia anônima do navegador não é apagada.
- Se a rede cair, a alteração fica guardada no aparelho e é reenviada. Se a conta mudou em outro aparelho nesse meio tempo, a versão local vira uma "cópia de conflito" baixável em Minha conta.
- Só a chave publicável está no site (`js/fenda-config.js`).

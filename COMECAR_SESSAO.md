# FENDA RPG · Preparação da sessão

## Abrir no Windows

1. Extraia o ZIP inteiro para uma pasta.
2. Dê dois cliques em **ABRIR_FENDA_WINDOWS.bat**. Ele usa Node.js, se instalado, ou Python 3. Mantenha a janela aberta durante a sessão.
3. A página abre em **http://localhost:3000/?obs=local**. Use o mesmo endereço em que suas fichas locais foram salvas. Se elas estiverem em outro endereço ou navegador, importe o backup JSON em **Agentes → Importar JSON**. Fichas da conta aparecem após o login.
4. Abra a ficha real e verifique se atributos, recursos e imagens estão corretos.

Em macOS ou Linux, execute `node abrir_fenda.cjs` ou `python3 abrir_fenda.py` dentro da pasta extraída.

## Portrait no OBS Studio

1. Na engrenagem de cada ficha, abra **Portrait / OBS**. Carregue imagens para Normal, Machucado, Morrendo e Enlouquecendo. Use a prévia para conferir cada estado e a rolagem.
2. Para ver todos juntos, abra **Campanhas → sua campanha → Portrait / Transmissão**. Inclua os agentes e salve a grade. Para convidados da mesa compartilhada, peça que cada pessoa selecione a ficha antes de configurar a grade.
3. Selecione **Gerar link → Copiar link**. No OBS, adicione uma **Fonte de navegador** e cole o link. Use 1344 × 756 no layout Santuário, 600 × 800 na Moldura roxa ou as dimensões configuradas na grade de campanha, de início 1920 × 1080.
4. Faça uma rolagem pública pela ficha e confira o giro do dado único. Ele revela somente o total final quando para. No Portrait, vida e sanidade aparecem como atual/máximo, e esforço aparece como o valor atual. Mude PV e PS para conferir os estados, depois restaure os valores da ficha. Mantenha o FENDA e o iniciador abertos.

A fonte local roda no mesmo computador do OBS e funciona sem login para fichas locais. Se preferir gerar uma fonte via Supabase, use o FENDA com a conta conectada e abra o endereço sem `?obs=local`. O OBS lê o retrato pelo token. Compartilhe o link apenas com quem deve ver a transmissão; a revogação para a fonte online, e cópias de URLs de imagem já obtidas podem continuar válidas até expirar.

## Mesa compartilhada com convidados

1. Entre na conta. Abra a campanha e clique **Criar mesa compartilhada → Copiar convite**.
2. Cada jogador abre o FENDA, entra na própria conta, abre **Campanhas → Entrar por convite** e cola o convite. Se todos usarem a cópia do ZIP, cada jogador pode iniciar o FENDA no próprio computador. O endereço local aponta para a cópia de cada pessoa e o identificador do convite aponta para a mesma mesa no Supabase.
3. Na mesa, cada pessoa seleciona **Minha ficha**. A ficha escolhida envia PV, PS, PE, portrait e rolagens públicas. Em **Preferências** da ficha, habilite **Rolagens privadas** quando precisar manter o resultado só no seu histórico.
4. O mestre pode rolar iniciativa, avançar rodada e turno, renovar o convite e remover jogadores. Ameaças e anotações continuam sob controle na campanha local.
5. Para deixar a tela da mesa e voltar à ficha sem perder o vínculo com a mesa, use **Abrir ficha**. Para terminar a participação, use **Sair da mesa**. Encerrar a mesa remove a sala e o diário compartilhado.

## O que foi verificado

- 49 testes automatizados de lógica passaram, incluindo a integração das rolagens e o Portrait coletivo. O módulo de regras em `dados/` ainda está parcialmente integrado ao fluxo das fichas.
- Instalação das migrações de Portrait e mesa no Supabase. Testes com contas fictícias dentro de transações revertidas cobriram token inválido, revogação, isolamento de contas, proibição de leitura direta anônima, convites e permissões do mestre.
- Testes HTTP do iniciador local com Node e Python: página do OBS, relatório do retrato, atualização por revisão, token inválido, pedido de origem externa e revogação.
- Ativos temporários implementados na ficha: Cinerária, Aprimorar Mente/Físico, Armadura de Sangue, Coincidência Forçada, Amaldiçoar Arma e Arma Atroz, além da configuração manual. Rodadas automáticas dos efeitos configurados seguem o combate local. A RD da Armadura de Sangue aparece no painel do ritual ativo e deve ser aplicada ao receber dano.
- Pendente o teste visual no OBS instalado e a sessão completa com contas reais em dispositivos distintos. A interface de cadastro e recuperação permanece disponível, mas a entrega do e-mail não foi validada. O catálogo e as automações não estão completos.

## Conferir a fonte antes da sessão

No editor do Portrait, clique em **Verificar fonte** depois de gerar o link. A mensagem confirma se a fonte está publicando uma composição, quantos retratos ela contém e qual resolução usar. Depois abra a fonte no OBS e confira a imagem, a transparência e uma rolagem. Se você reiniciar o iniciador local, abra o FENDA novamente e use **Verificar fonte** para republicar a composição quando necessário.

A lista de campanhas agora permite buscar e arquivar. Arquivar organiza a sua lista e a mesa online pode ser encerrada separadamente. O status atualizado das pendências está em `PENDENCIAS_17.md`.

## Painel da mesa online

O mestre pode abrir **Anotações → Editar anotações** na mesa. Use o campo compartilhado para o grupo e o campo privado para suas próprias anotações. Em **Ameaças**, adicione nome, PV e iniciativa, e marque **Revelar aos jogadores** quando for a hora. Para compartilhar uma criação da sua biblioteca, use **Homebrew da campanha → Compartilhar Homebrew**. O jogador abre a criação com **Ver** e guarda uma cópia com **Copiar ao Homebrew**.

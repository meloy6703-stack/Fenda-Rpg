# FENDA RPG — checkpoint 22

## Publicação
1. Faça uma cópia do repositório atual.
2. Extraia o ZIP. Na raiz do repositório Fenda-Rpg, substitua os arquivos pelos arquivos extraídos, mantendo as pastas js, css, dados, sql e portrait-skins. Não coloque os arquivos dentro de uma segunda pasta Fenda-Rpg.
3. Faça commit/push para a branch usada pelo Vercel e aguarde o deployment ficar Ready.
4. Abra o site em uma janela anônima. Recarregue a fonte de navegador no OBS e teste a rolagem.
5. Os arquivos HTML devem carregar os scripts novos com ?v=22. Não é necessário alterar o banco para este patch.

## Teste do Portrait
- Na ficha, configure o Portrait, habilite mostrar rolagens e copie sua URL vigente.
- Abra a URL em outra janela anônima ou em outro navegador e no OBS (fonte Navegador).
- Role na ficha; confira a animação e o resultado. Em seguida, altere PV e role de novo.
- Se não aparecer, acrescente ?debug=1 **antes** do # na URL: portrait.html?debug=1#SEU_TOKEN. O painel mostra o estado da conexão e a entrega dos resultados. Tire ?debug=1 para voltar à transmissão.
- Não divulgue o token do Portrait em público. O próprio overlay é transparente para uso no OBS.

## Campanha
- A campanha compartilhada tem as abas da campanha local. O convite oferece uma seleção de ficha.
- Os participantes aparecem em Jogadores e os agentes vinculados aparecem em Agentes. Fichas remotas mostram um resumo, sem conceder permissão de edição.
- O mestre continua com os controles de gerenciamento. Os participantes sem ficha também aparecem.

## Foto da ficha
- Na criação ou edição da ficha, escolha a foto. Arraste para enquadrar e ajuste zoom, horizontal e vertical. Clique Aplicar/Salvar.
- Depois de adicionada, clique na imagem para editar novamente.
- Novas fotos armazenam a imagem de origem em resolução reduzida (até 1600 px), além do recorte. Fotos antigas já recortadas não recuperam pixels que não foram salvos.

## Validação
53 testes automatizados aprovados (node --test dados/testes/checkpoint*.cjs).
Sintaxe dos scripts modificados verificada. Não houve teste no OBS Studio real ou em duas sessões de usuários após deploy; essa confirmação continua pendente.

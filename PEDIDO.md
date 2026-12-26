# FENDA RPG: PROMPT MESTRE DE CONTINUIDADE

## 1. Contexto do projeto

Estou continuando o desenvolvimento do FENDA RPG em uma nova conta do Claude.

O arquivo FENDA_RPG_checkpoint_06.zip contém o progresso realizado na conta anterior.

O FENDA RPG é uma plataforma de fichas, rolagens, campanhas, automatizações e gerenciamento de sessões de Ordem Paranormal RPG.

O objetivo é finalizar uma versão funcional para utilizar em campanhas reais.

Não reconstrua o site do zero. Continue exatamente de onde a conta anterior parou.

## 2. Análise inicial obrigatória

Antes de realizar alterações:

1. Extraia completamente o checkpoint 06.
2. Leia PROGRESSO.md.
3. Leia CONTINUAR.md.
4. Analise index.html.
5. Analise os catálogos.
6. Analise os arquivos da pasta dados/.
7. Analise o motor de automatização.
8. Analise as animações existentes.
9. Analise a integração com Supabase.
10. Analise o importador do C.R.I.S.
11. Identifique funcionalidades concluídas, incompletas e pendentes.
12. Verifique se existem erros no código atual.

Não repita trabalhos já concluídos.

Não considere uma funcionalidade concluída apenas porque ela aparece no relatório. Verifique sua implementação.

## 3. Arquivos de referência

Utilize os seguintes arquivos, quando anexados:

- FENDA_RPG_checkpoint_06.zip.
- Livro Ordem Paranormal RPG v1.3.
- Suplemento Sobrevivendo ao Horror.
- habilidades (3)(1).zip.
- rituais.zip.
- Imagem de referência do Portrait individual.
- Imagem de referência da transmissão de campanha.

Referências externas:

C.R.I.S.:
https://crisordemparanormal.com/

Ficha específica do RPG Pedia:
https://rpgpedia.com/ficha/ordem-paranormal/ki1dpQHoD6ySI853o8td

Utilize especificamente a ficha indicada do RPG Pedia, e não apenas a página inicial.

Preserve as funcionalidades do C.R.I.S., aproveite a organização visual do RPG Pedia e desenvolva uma identidade própria para o FENDA RPG.

## 4. Prioridades do desenvolvimento

Execute o desenvolvimento na seguinte ordem:

1. Verificar o checkpoint anterior e corrigir erros críticos.
2. Criar o sistema de contas e autenticação.
3. Finalizar o redesign da adição de habilidades.
4. Finalizar o redesign da adição de rituais.
5. Finalizar o redesign da adição de equipamentos.
6. Reformular a área de campanhas.
7. Completar a integração do suplemento Sobrevivendo ao Horror.
8. Integrar e revisar o motor de automatização.
9. Corrigir problemas restantes do importador do C.R.I.S.
10. Implementar o FENDA Portrait individual.
11. Implementar o FENDA Portrait de campanha.
12. Revisar a integração com Supabase.
13. Revisar responsividade e desempenho.
14. Executar testes e corrigir erros.

Caso alguma funcionalidade já esteja concluída, apenas valide seu funcionamento e avance.

A prioridade é disponibilizar uma versão utilizável em campanhas reais. Não atrase funcionalidades essenciais por causa de automatizações secundárias.

# PARTE I: SISTEMA DE CONTAS

## 5. Cadastro

Crie um sistema de autenticação funcional utilizando Supabase Auth.

A página de cadastro deve possuir:

- Nome de usuário.
- E-mail.
- Senha.
- Confirmação de senha.
- Mostrar e ocultar senha.
- Indicador de segurança da senha.
- Validação dos campos.
- Confirmação de e-mail.
- Mensagens de erro em português.
- Indicador de carregamento.
- Confirmação de cadastro realizado.

Não simule a criação de contas. O cadastro deve funcionar realmente com o Supabase.

## 6. Login

Implemente:

- Login por e-mail e senha.
- Opção de permanecer conectado.
- Recuperação de senha.
- Redefinição de senha.
- Link para criar uma conta.
- Persistência da sessão.
- Logout.
- Login com Google, caso esteja configurado no Supabase.

## 7. Perfil do usuário

Permita:

- Alterar nome de usuário.
- Alterar foto de perfil.
- Alterar senha.
- Configurar preferências.
- Visualizar agentes.
- Visualizar campanhas.
- Personalizar configurações.
- Encerrar sessão.

Cada usuário deve possuir seus próprios dados vinculados à sua conta.

## 8. Banco de dados e segurança

Garanta:

- Salvamento das fichas na nuvem.
- Sincronização entre dispositivos.
- Separação dos dados de cada usuário.
- Persistência das sessões.
- Controle de permissões.
- Políticas RLS.
- Proteção contra acesso indevido.
- Armazenamento adequado de imagens.
- Recuperação segura de senha.

Preserve todos os dados existentes.

Não execute migrações destrutivas.

Não exponha chaves privadas, service_role ou credenciais administrativas no código do navegador.

Caso seja necessário alterar o banco, prepare arquivos SQL separados e documente as alterações.

Não crie outro projeto Supabase desnecessariamente.

# PARTE II: REDESIGN DA ADIÇÃO DE HABILIDADES

## 9. Interface de habilidades

Reformule completamente a interface utilizada para adicionar habilidades às fichas.

Organize os conteúdos nas seguintes categorias:

- Poderes de origem.
- Habilidades de classe.
- Habilidades de trilha.
- Poderes de Combatente.
- Poderes de Especialista.
- Poderes de Ocultista.
- Poderes de Sobrevivente.
- Poderes gerais.
- Poderes paranormais.
- Poderes do suplemento.
- Homebrew.

## 10. Pesquisa e filtros

Adicione:

- Pesquisa instantânea.
- Filtro por classe.
- Filtro por trilha.
- Filtro por elemento.
- Filtro por livro.
- Filtro por pré-requisitos.
- Filtro por habilidades adquiridas.
- Ordenação alfabética.

## 11. Cartões de habilidades

Cada cartão deve apresentar:

- Nome.
- Categoria.
- Elemento, quando aplicável.
- Custo em PE.
- Pré-requisitos.
- Descrição expansível.
- Botão de adicionar.

Ao clicar no nome da habilidade, exiba sua descrição completa.

Não encurte as descrições.

Permita adicionar várias habilidades sem precisar fechar e abrir novamente a janela.

Identifique habilidades já adquiridas, evitando duplicações indevidas.

## 12. Criação de habilidades Homebrew

Adicione uma interface para criar habilidades personalizadas.

Permita configurar:

- Nome.
- Descrição.
- Categoria.
- Custo.
- Requisitos.
- Tipo de ação.
- Rolagens.
- Efeitos.
- Passivas.
- Duração.
- Gatilhos.
- Automatizações.

Integre o editor ao motor universal de efeitos existente.

# PARTE III: REDESIGN DA ADIÇÃO DE RITUAIS

## 13. Organização dos rituais

Reformule a interface de seleção e adição de rituais.

Crie abas específicas para:

- Todos.
- Sangue.
- Morte.
- Conhecimento.
- Energia.
- Medo.
- Homebrew.

Preserve as cores e a identidade visual de cada elemento.

## 14. Pesquisa e filtros

Adicione filtros por:

- Nome.
- Elemento.
- Círculo.
- Execução.
- Alcance.
- Duração.
- Resistência.
- Livro de origem.
- Rituais aprendidos.

## 15. Cartões de rituais

Cada cartão deve apresentar:

- Símbolo.
- Nome.
- Elemento.
- Círculo.
- Custo base.
- Execução.
- Botão de adicionar.
- Botão de visualizar descrição.

Ao expandir o cartão, apresente todas as informações mecânicas do ritual.

Separe corretamente:

- Versão Normal.
- Versão Discente.
- Versão Verdadeira.

Não invente versões inexistentes.

Preserve integralmente as descrições já corrigidas e autorizadas.

## 16. Editor de rituais

Crie uma interface organizada para criar e editar rituais.

Divida o editor nas seguintes abas:

- Informações gerais.
- Descrição.
- Versões.
- Rolagens.
- Automatização.
- Aparência.

Permita configurar individualmente cada versão:

- Custo base.
- Custo adicional.
- Dano.
- Cura.
- Condições.
- Alcance.
- Alvo.
- Duração.
- Resistência.
- Modificadores.
- Passivas.
- Requisitos.
- Efeitos temporários.
- Efeitos permanentes.

## 17. Automatização dos rituais

Preserve e integre o sistema existente de:

- Conjuração.
- Consumo automático de PE.
- Rolagem de dano.
- Rolagem de cura.
- Rituais ativos.
- Efeitos passivos.
- Modificadores de atributos.
- Modificadores de Defesa.
- Modificadores de DT.
- Redução de custos.
- Efeitos temporários.
- Encerramento de efeitos.

Separe o botão de conjurar ritual do botão de rolar dano.

Conjurar deve descontar o custo correspondente à versão escolhida.

Rolar dano não deve descontar novamente o custo de PE.

Quando um ritual possuir efeitos automatizáveis, aplique-os ao conjurar.

Exemplo: Cinerária deve modificar a DT e o custo dos rituais conforme sua descrição e versão utilizada.

Ao encerrar o efeito, remova somente os modificadores pertencentes àquela ativação.

Não invente valores ou efeitos.

Permita configurar manualmente a automatização de qualquer ritual através do editor.

Adicione uma área de rituais ativos contendo:

- Nome.
- Versão utilizada.
- Alvo.
- Duração.
- Efeitos aplicados.
- Origem dos modificadores.
- Botão de encerrar.

Caso um ritual não possua automatização completa, mantenha sua utilização manual disponível.

# PARTE IV: REDESIGN DO INVENTÁRIO

## 18. Organização dos equipamentos

Reformule a interface de adicionar itens.

Organize os equipamentos em:

- Armas.
- Munições.
- Proteções.
- Acessórios.
- Explosivos.
- Equipamentos operacionais.
- Equipamentos paranormais.
- Medicamentos.
- Catalisadores ritualísticos.
- Itens amaldiçoados.
- Itens gerais.
- Homebrew.

## 19. Pesquisa e filtros

Adicione filtros por:

- Nome.
- Categoria.
- Tipo de equipamento.
- Proficiência.
- Espaços.
- Elemento.
- Livro.
- Tipo de dano.
- Alcance.

## 20. Cartões de equipamentos

Para armas, apresente:

- Nome.
- Dano.
- Crítico.
- Alcance.
- Categoria.
- Espaços.
- Proficiência.
- Tipo de dano.
- Empunhadura.
- Munição, quando aplicável.

Para outros equipamentos, apresente:

- Nome.
- Categoria.
- Espaços.
- Benefícios.
- Efeitos.
- Descrição.

Permita visualizar a descrição completa antes de adicionar.

## 21. Adição e edição de equipamentos

Permita configurar:

- Quantidade.
- Modificações.
- Maldições.
- Nome personalizado.
- Equipado ou desequipado.
- Automatizações.
- Rolagens.
- Efeitos passivos.

Atualize automaticamente os espaços ocupados e a categoria do item conforme as regras aplicáveis.

Não aplique modificações incompatíveis sem avisar o usuário.

Permita criar equipamentos Homebrew através de um editor próprio.

# PARTE V: REDESIGN DAS CAMPANHAS

## 22. Página de campanhas

Reformule completamente a página de campanhas.

Utilize cartões contendo:

- Imagem de capa.
- Nome da campanha.
- Nome do mestre.
- Quantidade de participantes.
- Descrição.
- Última atividade.
- Status.
- Botão de acessar.

Adicione opções para:

- Criar campanha.
- Entrar em campanha.
- Pesquisar campanhas.
- Editar campanhas próprias.
- Visualizar campanhas arquivadas.

## 23. Criação de campanha

Permita configurar:

- Nome.
- Descrição.
- Imagem de capa.
- Sistema de regras.
- Livros permitidos.
- Suplementos permitidos.
- Regras opcionais.
- Permissão para Homebrew.
- Visibilidade.
- Código de convite.

## 24. Painel interno da campanha

Organize a campanha nas seguintes abas:

### Visão geral

- Informações da campanha.
- Participantes.
- Avisos.
- Atividades recentes.

### Agentes

- Fichas vinculadas.
- Imagens dos personagens.
- Informações autorizadas.
- Acesso às fichas conforme permissões.

### Ameaças

- Criaturas.
- NPCs.
- Ameaças oficiais.
- Ameaças personalizadas.

### Combate

- Iniciativa.
- Turnos.
- Rodadas.
- Condições.
- Participantes.
- Gerenciamento de ameaças.

### Rolagens

- Histórico de rolagens.
- Resultados dos jogadores.
- Resultados do mestre.
- Rolagens públicas e privadas.

### Anotações

- Anotações públicas.
- Anotações privadas.
- Anotações exclusivas do mestre.

### Homebrew

- Habilidades.
- Rituais.
- Equipamentos.
- Ameaças personalizadas.

### Portrait / Transmissão

Área destinada ao gerenciamento dos Portraits da campanha e integração com OBS Studio.

### Configurações

- Participantes.
- Permissões.
- Regras.
- Personalização.
- Convites.

## 25. Chat e rolagens da campanha

Preserve o sistema de rolagens integrado ao chat.

Garanta:

- Atualização em tempo real.
- Rolagens compartilhadas.
- Rolagens privadas do mestre.
- Rolagens secretas.
- Mensagens de texto.
- Histórico persistente.
- Identificação do responsável pela rolagem.
- Rolagens mais recentes na parte inferior.
- Rolagem automática da tela para novas mensagens.

Mantenha a animação de dados já aprovada.

Não altere o formato visual das rolagens sem necessidade.

## 26. Permissões do mestre

Permita que o mestre:

- Convide jogadores.
- Remova participantes.
- Gerencie permissões.
- Visualize fichas vinculadas.
- Edite fichas quando autorizado.
- Controle ameaças.
- Gerencie combates.
- Crie anotações privadas.
- Compartilhe conteúdos Homebrew.
- Configure regras.
- Gerencie a transmissão da campanha.

Jogadores não devem acessar informações privadas do mestre.

As permissões devem ser verificadas também no banco de dados, não apenas na interface.

# PARTE VI: CATÁLOGOS E SUPLEMENTOS

## 27. Sobrevivendo ao Horror

Complete a integração do suplemento Sobrevivendo ao Horror.

Revise os conteúdos já existentes antes de adicionar novos.

Verifique:

- Origens.
- Classe Sobrevivente.
- Trilhas.
- Habilidades.
- Poderes gerais.
- Poderes de classe.
- Poderes paranormais.
- Rituais.
- Armas.
- Munições.
- Equipamentos.
- Itens amaldiçoados.
- Modificações.
- Ameaças.
- Regras opcionais.
- Condições.

Não duplique conteúdos.

Utilize o livro como referência para validar regras, custos, requisitos e efeitos.

Registre o livro e a página correspondente.

## 28. Descrições dos conteúdos

Utilize os arquivos habilidades (3)(1).zip e rituais.zip para revisar as descrições correspondentes.

Realize a associação pelo nome, identificador, categoria, classe, trilha, elemento e círculo.

Preserve descrições completas já corrigidas.

Não resuma, encurte ou substitua descrições corretas por versões inferiores.

Preserve os textos fornecidos quando houver autorização para sua utilização integral.

Caso não exista uma descrição disponível, produza uma descrição fiel às regras e registre a fonte.

Não invente informações mecânicas.

Cada conteúdo deve possuir informações suficientes para ser utilizado durante uma sessão, mesmo sem automatização completa.

Não sobrescreva conteúdos Homebrew ou descrições personalizadas dos jogadores.

## 29. Importador do C.R.I.S.

Revise os problemas restantes do importador.

Preserve a proposta de importação simplificada:

1. O usuário acessa a área de agentes.
2. Cola o link da ficha do C.R.I.S.
3. Clica em adicionar agente.
4. A ficha é importada.

Verifique:

- Nome.
- Imagem.
- Atributos.
- PV.
- PS/SAN.
- PE.
- Classe.
- Origem.
- Trilha.
- Perícias.
- Habilidades.
- Rituais.
- Inventário.
- Armas.
- Modificações.
- Maldições.
- Dados de dano.
- Crítico.
- Descrições.

Preserve as dependências necessárias do conector existente.

Não prometa importação sem conector caso o funcionamento dependa dele.

Evite duplicações e informe claramente erros de importação.

# PARTE VII: FENDA PORTRAIT

## 30. Objetivo

Implemente um sistema nativo chamado FENDA Portrait, destinado a transmissões de RPG através do OBS Studio.

Utilize as duas imagens anexadas como referências obrigatórias.

Uma imagem representa o Portrait individual.

A outra representa a organização de uma transmissão completa de campanha.

O Portrait deve estar diretamente vinculado aos dados reais das fichas.

## 31. Portrait individual

Dentro da engrenagem de configurações de cada ficha, adicione uma aba chamada:

Portrait / OBS

Cada ficha deve possuir seu próprio Portrait, com configurações independentes.

Qualquer alteração realizada na ficha deve ser refletida automaticamente no Portrait exibido no OBS.

## 32. Aparência do Portrait

Utilize a imagem da moldura enviada como referência principal.

Respeite a disposição:

- Imagem do personagem dentro da moldura.
- Nome da ficha na parte superior direita.
- PV atuais/máximos na lateral direita, em vermelho.
- PS atuais/máximos abaixo dos PV, em azul.
- PE atuais na parte inferior esquerda, em amarelo.
- Dados centralizados sobre o rosto durante rolagens.

Não utilize barras convencionais de vida, sanidade ou esforço no modelo padrão.

Utilize valores numéricos.

Exemplo:

Kain

PV: 40/40

PS: 30/30

PE: 15

Os nomes e valores devem ser elementos dinâmicos.

Não incorpore textos fixos na imagem da moldura.

O fundo externo deve ser transparente.

Preserve a aparência da moldura de referência.

## 33. Imagens alternativas do personagem

Na aba Portrait / OBS, adicione quatro campos independentes para envio de imagens.

### Normal

Imagem padrão do personagem.

Utilize a imagem principal da ficha por padrão.

Permita selecionar outra imagem exclusivamente para o Portrait.

### Machucado

Exiba automaticamente quando os PV atuais forem iguais ou inferiores a 50% dos PV máximos.

Exemplo:

- 21/40 PV: Normal.
- 20/40 PV: Machucado.
- 10/40 PV: Machucado.

Utilize os PV máximos atuais da ficha, considerando modificadores válidos.

### Morrendo

Exiba automaticamente quando os PV atuais chegarem a zero ou menos.

### Enlouquecendo

Exiba automaticamente quando os PS atuais chegarem a zero ou menos.

Utilize o campo de sanidade existente na ficha, independentemente de sua identificação interna como PS ou SAN.

## 34. Prioridade dos estados

Quando mais de uma condição estiver ativa, utilize a prioridade padrão:

1. Morrendo.
2. Enlouquecendo.
3. Machucado.
4. Normal.

Permita personalizar essa prioridade nas configurações avançadas.

Quando uma condição deixar de existir, recalcule automaticamente o estado.

Exemplos:

- Personagem com 0/40 PV recebe cura e passa para 10/40 PV: imagem machucado.
- Personagem com 10/40 PV passa para 30/40 PV: imagem normal, caso não exista outro estado prioritário.
- Personagem com 0 PS recupera sanidade: retornar à imagem correspondente aos seus PV.

Caso uma imagem alternativa não tenha sido cadastrada, utilize a imagem normal.

Não altere permanentemente a imagem principal da ficha.

A troca das imagens deve acontecer instantaneamente, sem efeitos especiais.

## 35. Configuração das imagens

Cada imagem deve possuir controles independentes para:

- Enviar.
- Substituir.
- Remover.
- Ajustar tamanho.
- Ajustar posição horizontal.
- Ajustar posição vertical.
- Ajustar enquadramento.
- Ajustar zoom.
- Restaurar configurações.

Aceite PNG, JPG e WebP.

Preserve a transparência quando disponível.

Utilize armazenamento adequado no Supabase Storage.

Evite salvar imagens grandes como Base64 diretamente no banco.

Pré-carregue as imagens alternativas para evitar atrasos durante a troca.

## 36. Editor visual do Portrait

Crie um editor com pré-visualização em tempo real.

Permita configurar:

- Moldura personalizada.
- Imagem de fundo opcional.
- Transparência.
- Posição do personagem.
- Tamanho do personagem.
- Posição do nome.
- Posição dos PV.
- Posição dos PS.
- Posição dos PE.
- Tamanho dos textos.
- Fontes.
- Cores.
- Contornos.
- Sombras.
- Posição dos dados.
- Tamanho dos dados.
- Resolução.

Permita movimentar os elementos diretamente na pré-visualização através de arrastar e soltar.

Inclua controles numéricos para ajustes precisos.

Permita ocultar individualmente nome, PV, PS e PE.

Permita escolher entre PE atuais ou PE atuais/máximos.

## 37. Rolagens sobre o rosto do personagem

Sempre que o jogador realizar uma rolagem pública na ficha, os dados devem aparecer automaticamente sobre o rosto do personagem no Portrait.

Utilize exatamente o resultado original.

Não gere uma segunda rolagem.

Reutilize o sistema de dados existente no FENDA.

Preserve:

- Animação dos dados girando.
- Skin escolhida pelo jogador.
- Quantidade de dados.
- Tipo de dado.
- Organização dos dados por valor.
- Resultado individual.
- Modificadores.
- Resultado final.
- Nome da perícia ou ação.

Quando vários dados forem rolados, apresente todos sobre o retrato, respeitando o espaço disponível.

O nome da perícia deve aparecer destacado.

O modificador deve aparecer ao lado dos dados.

Não exiba novamente o nome do personagem na animação.

Não exiba fórmulas desnecessárias.

Após a rolagem, mantenha os resultados visíveis durante alguns segundos e depois remova-os automaticamente.

Permita configurar:

- Duração da rolagem.
- Tempo de exibição do resultado.
- Tamanho dos dados.
- Posição dos dados.
- Exibição da perícia.
- Exibição do modificador.
- Exibição do resultado final.
- Ativação ou desativação das rolagens.

Utilize uma fila de eventos para evitar sobreposição ou perda de rolagens consecutivas.

Rolagens secretas não devem ser exibidas.

## 38. Proibição de animações especiais no Portrait

A única animação do Portrait deve ser a rolagem dos dados.

Não adicione:

- Partículas.
- Raios.
- Fumaça.
- Efeitos elementais.
- Animações de dano.
- Animações de cura.
- Animações de perda de sanidade.
- Animações de consumo de PE.
- Efeitos de morte.
- Distorções.
- Brilhos especiais de crítico.
- Animações nas molduras.

Os valores de PV, PS e PE devem ser atualizados diretamente.

As imagens alternativas devem ser trocadas instantaneamente.

Essa restrição se aplica ao Portrait, não às animações normais da interface do FENDA.

## 39. Integração com OBS Studio

Cada ficha deve gerar um link exclusivo para seu Portrait individual.

O link deve abrir uma página destinada exclusivamente à transmissão.

Não apresente:

- Menu do FENDA.
- Cabeçalho.
- Rodapé.
- Botões de edição.
- Engrenagem.
- Chat.
- Interface de login.
- Barras de rolagem.
- Elementos desnecessários.

Exiba somente o Portrait configurado.

O fundo da página deve ser transparente.

A página deve funcionar como uma fonte de navegador do OBS Studio.

Na aba Portrait / OBS, adicione:

- Copiar link do OBS.
- Abrir Portrait.
- Pré-visualizar.
- Testar rolagem.
- Testar imagem normal.
- Testar imagem machucado.
- Testar imagem morrendo.
- Testar imagem enlouquecendo.
- Salvar configurações.
- Gerar novo link.
- Revogar link.

Os testes não devem alterar os valores reais da ficha nem enviar rolagens falsas ao chat da campanha.

## 40. Sincronização em tempo real

Utilize Supabase Realtime ou a solução equivalente já existente.

Sincronize:

- Nome.
- Imagens.
- PV atuais e máximos.
- PS atuais e máximos.
- PE atuais e máximos.
- Estado visual.
- Configurações.
- Skin dos dados.
- Eventos de rolagem.

O OBS deve receber alterações sem precisar atualizar manualmente a fonte do navegador.

Ao reconectar, carregue o estado atual.

Não reproduza rolagens antigas ao abrir ou reconectar o Portrait.

Utilize identificadores únicos para evitar eventos duplicados.

Evite consultas constantes ao banco quando inscrições em tempo real forem suficientes.

## 41. Portrait de campanha

Dentro da campanha, adicione a aba:

Portrait / Transmissão

O mestre deve conseguir organizar os Portraits dos personagens vinculados à campanha.

Utilize a imagem de transmissão anexada como referência.

Permita:

- Selecionar personagens.
- Adicionar Portraits.
- Remover Portraits.
- Reposicionar Portraits.
- Redimensionar Portraits.
- Organizar a ordem dos personagens.
- Configurar espaços para webcams.
- Configurar espaço para webcam do mestre.
- Configurar espaço para mapas ou cenas.
- Adicionar imagens de fundo.
- Adicionar molduras.
- Salvar layouts diferentes.
- Pré-visualizar a transmissão.

Os espaços para webcams devem permitir transparência para posicionamento das fontes de vídeo pelo OBS.

Não implemente um sistema próprio de videochamadas.

Disponibilize duas formas de utilização:

**Portrait individual:** um link exclusivo para cada personagem.

**Portrait de campanha:** um único link contendo o layout completo configurado pelo mestre.

Cada personagem deve manter suas próprias imagens, valores e configurações.

## 42. Modelos personalizados

Crie um modelo inicial baseado na moldura enviada.

Permita:

- Utilizar modelo padrão.
- Criar modelos personalizados.
- Importar molduras PNG.
- Duplicar modelos.
- Salvar modelos.
- Renomear modelos.
- Exportar configurações.
- Importar configurações.
- Aplicar modelos em outras fichas.

Permita que o mestre compartilhe um modelo visual com os jogadores.

Não sobrescreva automaticamente as imagens individuais dos personagens.

## 43. Segurança dos links do OBS

Utilize tokens exclusivos, revogáveis e difíceis de adivinhar.

Não utilize apenas o ID público da ficha como autorização.

Os links devem possuir acesso somente de leitura.

Exponha somente informações autorizadas para transmissão.

Não exponha:

- Ficha completa.
- Anotações privadas.
- Informações secretas.
- E-mail.
- Dados de autenticação.
- Inventário privado.
- Rolagens secretas.
- Rolagens privadas do mestre.
- Chaves privadas do Supabase.

Implemente autorização adequada no servidor ou em funções seguras do Supabase.

Não dependa apenas de verificações realizadas pelo JavaScript do navegador.

A revogação de um link deve impedir novas consultas e invalidar o acesso ativo dentro de um prazo curto e documentado.

## 44. Desempenho do Portrait

Garanta:

- Carregamento rápido.
- Baixo consumo de memória.
- Baixo consumo de processamento.
- Imagens otimizadas.
- Pré-carregamento das imagens alternativas.
- Reconexão automática.
- Limpeza de inscrições em tempo real.
- Ausência de vazamentos de memória.
- Funcionamento com vários Portraits simultâneos.

Teste layouts com até 10 personagens e um mestre.

Suporte resoluções personalizadas, incluindo:

- 1920×1080.
- 2560×1440.
- 3840×2160.

# PARTE VIII: IDENTIDADE VISUAL E DESEMPENHO

## 45. Identidade visual

Mantenha a identidade visual do FENDA RPG:

- Preto como cor principal.
- Branco para textos.
- Roxo para destaques.
- Cores originais dos elementos.
- Cores existentes dos atributos.
- Imagens originais sem filtros desnecessários.

Quero uma interface moderna, temática e organizada.

Não quero aparência de painel administrativo genérico.

Utilize:

- Cartões organizados.
- Ícones consistentes.
- Bordas discretas.
- Hierarquia visual clara.
- Espaçamento adequado.
- Menus intuitivos.
- Janelas expansíveis.
- Transições suaves.

Evite excesso de gradientes, brilhos e efeitos luminosos.

O Portrait exibido no OBS deve respeitar o modelo visual escolhido, independentemente das cores da interface principal.

## 46. Animações da interface

Adicione animações suaves na interface normal do site para:

- Abertura e fechamento de janelas.
- Troca de abas.
- Expansão de descrições.
- Adição de habilidades.
- Adição de rituais.
- Adição de equipamentos.
- Criação de campanhas.
- Entrada em campanhas.
- Confirmação de ações.
- Carregamento.
- Aplicação de efeitos.
- Ativação de rituais.

As animações devem ser rápidas e leves.

Preserve a animação de dados existente.

Não aplique essas animações ao Portrait, que deve possuir somente a animação de rolagem.

## 47. Responsividade

Garanta funcionamento em:

- Computadores.
- Notebooks.
- Tablets.
- Celulares.

Adapte menus, filtros, cartões, janelas e editores ao tamanho da tela.

Não permita:

- Elementos cortados.
- Botões sobrepostos.
- Textos ilegíveis.
- Janelas maiores que a tela.
- Problemas de navegação.

# PARTE IX: PRESERVAÇÃO DO PROJETO

## 48. Funcionalidades existentes

Não remova ou prejudique:

- Fichas existentes.
- Campanhas existentes.
- Dados dos usuários.
- Descrições completas.
- Catálogos oficiais.
- Conteúdos do suplemento.
- Automatizações.
- Motor de efeitos.
- Sistema de dados.
- Personalização dos dados.
- Sons de rolagem.
- Importação de agentes do C.R.I.S.
- Rituais ativos.
- Homebrew.
- Chat de campanhas.
- Integração com Supabase.
- Logo do FENDA.
- Cores dos atributos.
- Barras de PV, PS/SAN e PE.
- Identidade visual aprovada.

Não crie funcionalidades meramente decorativas.

Todos os botões devem funcionar ou estar claramente identificados como pendentes.

Não substitua código funcional sem necessidade.

# PARTE X: TESTES E ENTREGA

## 49. Testes de contas

Teste:

- Cadastro.
- Confirmação de e-mail.
- Login.
- Logout.
- Recuperação de senha.
- Persistência da sessão.
- Salvamento de fichas.
- Separação de dados entre usuários.
- Controle de permissões.

## 50. Testes de fichas e catálogos

Teste:

- Criação de fichas.
- Edição de fichas.
- Adição e remoção de habilidades.
- Adição e utilização de rituais.
- Versões de rituais.
- Consumo de PE.
- Efeitos ativos.
- Adição de equipamentos.
- Modificações e maldições.
- Espaços do inventário.
- Descrições.
- Homebrew.
- Importação do C.R.I.S.
- Persistência dos dados.

## 51. Testes de campanhas

Teste:

- Criação de campanha.
- Entrada por convite.
- Permissões do mestre.
- Vinculação de fichas.
- Sincronização entre usuários.
- Chat.
- Rolagens públicas.
- Rolagens privadas.
- Histórico.
- Combate.
- Anotações privadas.
- Compartilhamento de Homebrew.

## 52. Testes do Portrait

Teste:

- Carregamento individual.
- Transparência.
- Atualização de PV, PS e PE.
- Estado normal.
- Estado machucado.
- Estado morrendo.
- Estado enlouquecendo.
- Recuperação de vida.
- Recuperação de sanidade.
- Prioridade entre estados.
- Ausência de imagens alternativas.
- Rolagem de um dado.
- Rolagem de vários dados.
- Rolagens consecutivas.
- Skins personalizadas.
- Bloqueio de rolagens secretas.
- Sincronização em tempo real.
- Reconexão.
- Revogação de links.
- Layout completo da campanha.
- Persistência das configurações.
- Segurança dos dados.

Não declare testes do OBS concluídos caso não tenha acesso ao programa.

Nesse caso, forneça instruções para que eu realize a validação.

## 53. Relatório de testes

Crie um relatório contendo:

- Testes executados.
- Testes aprovados.
- Testes reprovados.
- Testes não executados.
- Erros encontrados.
- Correções realizadas.
- Funcionalidades pendentes.
- Dependências externas.
- Configurações necessárias no Supabase.

Não declare o site completo sem verificar as funcionalidades.

## 54. Salvamento progressivo obrigatório

Salve continuamente todas as alterações.

Mantenha os seguintes arquivos atualizados:

### PROGRESSO.md

Deve conter:

- Funcionalidades concluídas.
- Funcionalidades em desenvolvimento.
- Arquivos modificados.
- Alterações no banco.
- Testes realizados.
- Erros encontrados.
- Pendências.
- Próximas etapas.

### CONTINUAR.md

Deve conter:

- Contexto completo do projeto.
- Objetivo atual.
- Última tarefa concluída.
- Tarefa em andamento.
- Arquivos importantes.
- Decisões técnicas.
- Instruções para continuar em outra conversa.
- Instruções para continuar em outra conta.
- Lista de funcionalidades pendentes.

### RELATORIO_DESCRICOES.md

Deve conter:

- Descrições atualizadas.
- Conteúdos adicionados.
- Conteúdos sem correspondência.
- Inconsistências mecânicas.
- Descrições pendentes.
- Fontes utilizadas.

### CHECKPOINTS

O próximo checkpoint deve se chamar:

FENDA_RPG_checkpoint_07.zip

Os próximos devem seguir a sequência:

- FENDA_RPG_checkpoint_08.zip.
- FENDA_RPG_checkpoint_09.zip.
- FENDA_RPG_checkpoint_10.zip.

Continue a numeração conforme necessário.

Cada checkpoint deve conter o projeto completo, e não apenas os arquivos modificados.

Entregue um checkpoint ao concluir cada etapa importante.

Quando estiver próximo do limite de tokens ou de utilização, interrompa novas implementações e entregue imediatamente um ZIP com todo o progresso realizado.

Não espere finalizar o projeto inteiro para disponibilizar os arquivos.

O objetivo é permitir que eu continue em outra conversa ou conta sem perder nenhuma alteração.

## 55. Entrega final

Quando todas as etapas estiverem concluídas, entregue:

FENDA_RPG_BETA_COMPLETO.zip

Inclua:

- index.html.
- Arquivos JavaScript.
- Arquivos CSS.
- Catálogos atualizados.
- Conteúdos do suplemento.
- Descrições completas.
- Motor de automatização.
- Animações.
- Sistema de contas.
- Sistema de campanhas.
- Editor de habilidades.
- Editor de rituais.
- Editor de equipamentos.
- Importador do C.R.I.S.
- FENDA Portrait individual.
- FENDA Portrait de campanha.
- Editor de Portrait.
- Modelos de Portrait.
- Integração com Supabase.
- Migrações SQL necessárias.
- Instruções de configuração.
- Instruções para OBS Studio.
- Relatório de testes.
- PROGRESSO.md.
- CONTINUAR.md.
- RELATORIO_DESCRICOES.md.
- Todas as dependências necessárias.

Mantenha index.html como arquivo principal.

Não publique automaticamente.

Não substitua a versão oficial.

Todas as alterações devem permanecer em uma versão experimental até que eu teste e aprove.

Não entregue apenas planejamento, exemplos, demonstrações ou sugestões de código.

Realize efetivamente as alterações no projeto.

Comece agora extraindo o checkpoint 06, verificando o progresso anterior e continuando exatamente de onde o desenvolvimento parou.
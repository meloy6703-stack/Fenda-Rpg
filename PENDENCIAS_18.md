# FENDA RPG · Checkpoint 18

## Entregue nesta versão

- **Painel da mesa:** anotações compartilhadas e anotações privadas do mestre. Controle de revisão para evitar que duas abas sobrescrevam o painel sem aviso.
- **Ameaças online:** adicionar, alterar PV, revelar, ocultar e remover. Ameaças reveladas com PV atual positivo entram na próxima iniciativa, usando o resultado preenchido pelo mestre. Uma ameaça já publicada pode ter aparecido em uma iniciativa anterior.
- **Homebrew da mesa:** o mestre publica e retira habilidades, rituais, armas e itens da sua biblioteca. Os jogadores podem consultar e copiar os dados básicos para o próprio Homebrew. As cópias são independentes; configurações especiais de automação, imagens, notas privadas e ameaças não são copiadas.
- Migrações 004 e 005 aplicadas no Supabase. SQL de instalação está em `sql/` para outras instâncias. O projeto atual já está configurado.
- Testes com contas fictícias revertidas verificaram permissão de escrita, bloqueio de terceiros, filtragem de notas e ameaças e compartilhamento de Homebrew.

## Falta validar ou implementar

1. Validar fonte dentro do OBS Studio e testar a mesa com duas contas reais em dispositivos diferentes.
2. Validar entrega dos e-mails de cadastro e recuperação.
3. Edição de fichas alheias com permissão, condições e integração de ameaças online com o bestiário e os encontros locais.
4. Regras de campanha, notas com permissões mais granulares e compartilhamento integral de automações Homebrew.
5. Revisar o catálogo de suplementos e integrar ao site as automações ainda separadas.
6. Revisão de celular, acessibilidade, desempenho e publicação oficial.

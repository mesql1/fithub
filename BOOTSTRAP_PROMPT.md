# Primeira execução no Codex

Estou desenvolvendo o FitHub, nome provisório de uma aplicação para criar, executar e compartilhar planos de musculação com versões e cópias independentes. Quero trabalhar incrementalmente com você ao longo do tempo.

Abra a raiz deste projeto. Leia AGENTS.md, docs/TASKS.md, docs/ROADMAP.md e docs/DECISIONS.md. Confira escopo, critérios e arquitetura nos demais documentos de docs/. Inspecione a árvore real e o estado do Git antes de alterar arquivos. Se já houver código, preserve-o e identifique o que falta com base em evidências. Não reinicialize um projeto existente.

Nesta primeira execução, apresente um plano curto e execute T01 se ainda estiver aberta. Prepare o backend Python/FastAPI com GET /health retornando HTTP 200 e {"status":"ok"}, teste automatizado, configuração de desenvolvimento, exportação reproduzível de OpenAPI, CI inicial e README com comandos para PowerShell. Mantenha o escopo pequeno. Se T01 já estiver verificada, avance para a primeira tarefa desbloqueada. Use versões compatíveis verificadas e preserve lockfiles. Não use credenciais reais nem publique serviços.

Execute as verificações possíveis e corrija falhas da alteração. Se alguma depender de ferramenta ausente, registre o comando e a limitação. Atualize docs/TASKS.md com o que foi comprovado, o que falta e o próximo passo. Registre novas decisões relevantes em docs/DECISIONS.md. Encerre com um resumo em português, arquivos alterados, comandos para reproduzir e resultados reais. Pare após a tarefa selecionada.

## Para retomar em outra conversa
Leia AGENTS.md e o registro de continuidade em docs/TASKS.md. Confira o estado real do repositório, retome trabalho pendente ou escolha a primeira tarefa desbloqueada do MVP. Implemente, teste e atualize a documentação conforme as instruções do projeto. Informe a próxima ação concreta.


## Atualização 0.2 · 23/12/2026
FitHub é o nome de trabalho. Existem apps de fitness com esse nome. Validar marca, domínio e identificadores antes do lançamento. Centralizar o nome de exibição em configuração.
Auth0 foi escolhido para autenticação. Em T02 validar clientes separados para Next.js e Expo, API com audience própria, PKCE no mobile sem segredo embutido e validação do token de acesso no FastAPI. O backend decide permissões. Manter T01 executável localmente sem credenciais.
A preferência de hospedagem é uma VPS Hostinger para web e API com Docker Compose. Dimensionamento, banco, mídia, backups e custos serão decididos durante o desenvolvimento antes do deploy. Não contratar nem publicar automaticamente. Resolver demais escolhas conforme a tarefa e registrar no histórico.
# FitHub | Instruções para o Codex

Trabalhe em português com o responsável pelo produto. Use inglês no código e pt-BR na interface. Consulte docs/TASKS.md e estado do Git no início. Observe instruções locais e alterações do usuário. Preserve trabalho existente. BOOTSTRAP_PROMPT.md é para a primeira execução.
Leia docs/PRODUCT.md para escopo, docs/REQUIREMENTS.md e docs/BUSINESS_RULES.md para aceitação, docs/DECISIONS.md para status das escolhas. Consulte ARCHITECTURE, DATA_MODEL e API_SPEC em docs antes de alterar persistência ou contrato. Para interfaces consulte USER_FLOWS e DESIGN_SYSTEM. ROADMAP orienta a sequência. Se houver divergência, registre a resolução em DECISIONS e atualize documentos afetados. A revisão do plano proposta em API_SPEC é distinta da revisão do draft.
Trabalhe em uma tarefa verificável por vez, respeitando o pedido atual. Prefira alterações pequenas. Mantenha o monólito modular em Python/FastAPI, SQLAlchemy, Alembic e PostgreSQL. Gere tipos TypeScript a partir do OpenAPI. Preserve snapshots, privacidade, isolamento por conta e ordem da fila local. Teste falhas e autorização junto ao caminho feliz.
Use configurações e versões do repositório, registre comandos reais no README. Execute testes pertinentes, lint e verificação de tipos quando existentes. Teste migrações em banco descartável. Nunca declare teste não executado como aprovado. Não sobrescreva segredos, arquivos alheios ou dados reais. Não publique, contrate, envie ao remoto nem faça migração de produção sem autorização.
Atualize docs/TASKS.md com progresso verificável e próxima ação. Registre decisões relevantes, sem reescrever histórico. Relate mudanças, como testar, resultados e pendências. Em nova conversa retome o último ponto validado, sem repetir o bootstrap.


## Versionamento · autorização permanente de 23/12/2026

Faça todas as alterações em nome de `mesql1`. Use a identidade local desse usuário com o endereço noreply da conta e confira a autoria no GitHub. Se usar a integração do GitHub, confirme a conta antes de gravar.

O titular autorizou commit e push de toda alteração do projeto para https://github.com/mesql1/fithub.git, inclusive documentação, testes, configurações e ajustes pequenos. Ao finalizar cada conjunto de alterações, revise o diff, execute as verificações pertinentes, atualize o registro de continuidade, faça commit com Conventional Commits e envie ao origin sem pedir nova autorização. Use main por padrão e confirme o SHA remoto. Informe qualquer pendência de envio.

O repositório é público. Exclua segredos, dados privados, caches e ambientes locais. Preserve alterações existentes e histórico remoto, sem push forçado. A autorização não inclui deploy, migrações de produção ou contratação de serviços.

## Atualização 0.2 · 23/12/2026
FitHub é o nome de trabalho. Existem apps de fitness com esse nome. Validar marca, domínio e identificadores antes do lançamento. Centralizar o nome de exibição em configuração.
Auth0 foi escolhido para autenticação. Em T02 validar clientes separados para Next.js e Expo, API com audience própria, PKCE no mobile sem segredo embutido e validação do token de acesso no FastAPI. O backend decide permissões. Manter T01 executável localmente sem credenciais.
A preferência de hospedagem é uma VPS Hostinger para web e API com Docker Compose. Dimensionamento, banco, mídia, backups e custos serão decididos durante o desenvolvimento antes do deploy. Não contratar nem publicar automaticamente. Resolver demais escolhas conforme a tarefa e registrar no histórico.

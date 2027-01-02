# FitHub | Backlog e passagem de contexto

[ ] aberta, [~] em andamento, [x] aceita com evidência. Registrar bloqueios e trabalho parcial. Caminhos relativos à raiz. Não marcar como feito por existir especificação.

- [x] T01 · Base local. Sem dependências. Criar backend FastAPI, GET /health, teste Pytest, configuração e README para Windows. Exportar OpenAPI e validar schema. CI inicial de lint e testes. Aceite em checkout limpo com HTTP 200 e {"status":"ok"}.
- [x] T02 · Identidade, após T01. RF-001–005. Testar adapter gerenciado, recuperação, expiração, logout e revogação. Mapear identidade interna no Postgres via Alembic. Isolar simulação local. Evidência AT-01 no perfil. Validar integração Auth0 do ADR-007.
- [x] T03 · Clientes, após T02. Criar workspace, Next.js e Expo, cliente TS gerado, autenticação, perfil, tokens visuais. Testar rotas privadas e retorno após login. RNF-009/010/014. [Evidências e limites](AUDIT_T03.md).
- [~] T03.1 · Segurança do desenvolvimento, após T03. [Documentação e controles](SECURITY.md). Concluir a revisão das configurações, registrar evidências ou decisões sobre pendências e validar o canal privado.
- [ ] T04 · Catálogo e editor, após T03. RF-007–014. Templates, exercícios, draft e arquivo. Persistir ordem e revisão. Verificar edição concorrente e restauração privada.
- [ ] T05 · Mídia e snapshots, após T04. RF-015,040,041,044. Upload privado, vínculos, versões sequenciais e snapshot de execução. AT-01/12. Cobrir conteúdo inválido e leitura indevida.
- [ ] T06 · Execução online, após T05. RF-016–022,028–030. Sessão única, controles de série, tempo, conclusão parcial, descarte e recibos. AT-02/03/10.
- [ ] T07 · Continuidade, após T06. RF-023–027. Réplica e fila atômicas nos dois clientes. AT-04/08/09 com encerramento, falha local e perda de ACK. Testar conta diferente e conflito.
- [ ] T08 · Histórico, após T07. RF-031–033,020. Calendário, últimas séries, volume, fuso e consulta da versão usada. AT-05. Demonstrar J01–02.
- [ ] T09 · Publicação, após T08. RF-034–038. Prévia, divulgação, perfil, busca, links, favoritos e retirada. AT-06, J04–05. Testar URL de imagem antiga.
- [ ] T10 · Cópias, após T09. RF-042–043. Remapear exercícios privados, preservar origem e permissões. AT-07 e J03, retirada de origem e restrições de mídia.
- [ ] T11 · Operação privada e pública, após T10. RF-006,039. Exportação, exclusão, denúncias e moderação. AT-11, recuperação de job e revisão de retenção.
- [ ] T12 · Qualidade, após T11. Verificar RNF-001–017, AT-01–12 e J01–05 em ambientes declarados. Restaurar backup em teste. Validar limites, permissões e desempenho. Registrar lacunas por plataforma e preparar release sem publicar automaticamente.

## Registro de continuidade
### 23/12/2026 · T01 validada no Windows

- Repositório Git inicial sem commits, sem código anterior. Extraídos e lidos os 13 documentos da versão 0.2. AGENTS.md orienta as próximas sessões.
- Implementados backend/app, backend/tests, configuração (.env.example, .python-version, pyproject.toml e uv.lock), export_openapi.py, openapi.json, .github/workflows/backend.yml, README.md, .gitignore e .gitattributes. Atualizados API_SPEC, ARCHITECTURE, PRODUCT, DATA_MODEL, DECISIONS e TASKS. Sem banco ou migrações.
- ADR-018 registra a rota operacional e a distribuição do mypy para Windows. Python 3.12.16 e uv 0.14.0 locais em .tools, fora do Git. O python no PATH era um alias inoperante. Git 2.56.0, Node 24.24.0 e pnpm 11.25.0 disponíveis. Docker Compose e psql ausentes do PATH.
- Primeiro teste falhou pela ausência de app. Após implementação, na árvore principal e em checkout limpo via git checkout-index de repositório temporário com nova .venv e cache do uv, executados em backend os comandos do README. uv sync --locked passou. uv run --locked com ruff check, ruff format --check e mypy . passou em 7 arquivos. python -m pytest -q passou em 2 testes (GET 200, POST 405, validade e igualdade do OpenAPI).
- No checkout limpo, uv run --locked python export_openapi.py produziu arquivo idêntico. Uvicorn em 127.0.0.1:18081 respondeu GET /health com 200 e `{"status":"ok"}` via HTTP real. Processo encerrado. YAML conferido localmente. GitHub Actions ainda sem execução remota. Sem push, deploy ou contratação.
- Git sem identidade de autor configurada nesta sessão. Sem commit no repositório principal. Sugestão de primeiro commit `chore: bootstrap FastAPI backend and OpenAPI checks`.
- Próxima tarefa T02, ainda não iniciada. Começar pela prova de integração Auth0 do ADR-007, definir perfis de teste isolados e preparar PostgreSQL descartável para validar o mapeamento de identidade com Alembic. Verificar Docker Compose antes dos testes de banco.

### 23/12/2026 · Versionamento no GitHub

- Autorização permanente de commit e push registrada em AGENTS.md. Destino público mesql1/fithub, branch main, identidade local do GitHub com e-mail noreply. Incluir a T01 e a documentação no primeiro envio.
- Para confirmar a sincronização após cada envio, comparar git rev-parse HEAD e git ls-remote origin refs/heads/main. A próxima tarefa funcional continua sendo T02.
- Autoria permanente solicitada pelo titular e configurada como mesql1. Ruff, mypy e os dois testes passaram novamente. Git local sem autenticação HTTPS de escrita. A integração GitHub criou o primeiro commit remoto de CI (53e4376) como mesql1. Para os demais arquivos, usar a mesma conta e verificar a igualdade das árvores Git.

### 23/12/2026 · Git local autenticado

- A main local e a remota foram sincronizadas em 0dd4fdd. A CI desse commit passou. O histórico local original foi preservado em t01-local.
- Git for Windows 2.56.1.windows.2 instalado via WinGet. Git Credential Manager 3.1.0 autenticado como mesql1. A preferência de conta está configurada apenas neste repositório.
- Verificados git --version, git credential-manager github list e git push --dry-run origin main sem interação. O Git local já pode ser usado para os próximos envios. Nenhuma mudança na aplicação ou nas migrações. Próxima etapa T02.

### 23/12/2026 · T02 em andamento · backend local

- RF-001–005 e AT-01 parcial. Implementados app/core/auth.py e db.py, app/modules/identity, handlers em app/main.py, Alembic 12ac3f2933c9, Compose de testes, CI, OpenAPI e tests/test_identity.py. Atualizados .env.example, pyproject, lock, README, API_SPEC, DATA_MODEL, DECISIONS e AUTH0. ADR-019 registra o cadastro explícito.
- Windows, PostgreSQL 17.12 temporário em loopback com binários da EDB conferidos por SHA-256 em .tools. uv sync --locked, Ruff check e format --check, mypy em 17 arquivos e Pytest com 16 testes aprovados. Sem TEST_DATABASE_URL, 15 passaram e 1 foi pulado. Alembic upgrade head, check, downgrade base e upgrade head passaram no fithub_test. Zero usuários remanescentes após rollback dos testes. Docker indisponível localmente, Compose incluído na CI.
- Testados assinatura, emissor, audience, expiração, clientes, chaves rotacionadas, indisponibilidade, cadastro idempotente, conflito de handle, acesso entre contas e bloqueio de perfil desativado. O provedor foi simulado apenas nos testes. Avatar depende da mídia e divulgação do perfil fica para T09.
- O titular confirmou que ainda não tem tenant Auth0 e solicitou validação local. Próxima ação em T02 é validar ADR-007 com ambiente de desenvolvimento pelo roteiro em AUTH0.md. Cadastro e login reais, recuperação, renovação, logout e revogação continuam pendentes. Não iniciar T03 automaticamente.

### 23/12/2026 · T02 · ambiente Auth0 de desenvolvimento

- Cadastro da FitHub API Dev, FitHub Web e FitHub Mobile concluído. Acesso delegado por usuário confirmado para os dois clientes após recarregar o painel. Sem concessão automática de permissões futuras. A aplicação de teste gerada pelo provedor ficou fora da lista do backend.
- docs/AUTH0.md atualizado. Em backend/.env local ignorado pelo Git, configurados emissor, audience e IDs públicos dos clientes. Verificação real com o Python do backend confirmou issuer e jwks_uri na descoberta OpenID Connect, suporte a S256 e duas chaves RS256 de assinatura. Pytest local com .env teve 15 aprovados e 1 teste de banco pulado (banco desligado).
- T02 continua parcial. Definir callbacks e URLs de logout exatas para a prova de integração antes do login real. Validar emissão e renovação, recuperação, logout e revogação conforme AUTH0.md. Não há evidência de login de usuário do FitHub ainda.

### 23/12/2026 · T02 · prova de login com PKCE

- Incluídos backend/auth_probe.py e tests/test_auth_probe.py, dependências de desenvolvimento no pyproject e uv.lock, instruções no README e AUTH0.md. Sem alteração de API ou migration. O cliente público permite testar o validador do backend sem expor segredo do cliente web.
- Confirmadas após recarga as URLs locais de callback e logout no FitHub Mobile (porta 8765). Confirmação do Auth0 preservada. Ainda não configurados os endereços finais do Expo e Next.js.
- Pytest local com 19 aprovados e 1 teste de banco pulado, mypy em 19 arquivos. Quatro testes novos com troca simulada cobrem PKCE, vínculo ao navegador, uso único, troca de código e logout.
- Próximo passo em T02 é verificar o resultado do login e logout reais pelo roteiro de AUTH0.md. Recuperação, expiração real, renovação, revogação e testes nos clientes finais continuam pendentes.

### 23/12/2026 · T02 · login real confirmado

- FitHub Mobile via PKCE no navegador e servidor local. O painel registrou autenticação e troca de código bem-sucedidas. Após correção, a página de resultado e o servidor confirmaram a validação do access token real. Isso não comprova execução do aplicativo Expo.
- backend/app/core/auth.py tolera até 5 s apenas em iat, mantendo exp e nbf estritos. Falha 401 reproduzida com iat 3 s à frente. Os erros originais não tinham diagnóstico detalhado. backend/auth_probe.py passou a separar falhas sem exibir credenciais.
- Primeiro POST de logout foi recusado pelo servidor local e a sessão permaneceu ativa. Ajustada a política de referência apenas em /result. Atualizados docs/AUTH0.md, tests/test_auth_probe.py e tests/test_identity.py. Sem migração. Ruff, formatação e mypy em 19 arquivos passaram. Pytest com PostgreSQL 17 temporário teve 26 aprovações. Banco encerrado.
- Próxima ação em T02 é repetir a autorização após reinício da prova, testar Encerrar sessão de teste e confirmar o retorno /signed-out e o bloqueio de /result. Pendentes recuperação, expiração real, renovação, revogação e validação nos clientes finais.

### 23/12/2026 · T02 · logout real confirmado

- No navegador, com o código de a5d072e e uma nova autorização do FitHub Mobile, a prova exibiu “Login validado”. O botão “Encerrar sessão de teste” levou a /signed-out. Reabrir /result mostrou “Sessão ausente ou expirada”. Uma nova visita a /login exibiu o formulário do Auth0, sem reutilizar a sessão anterior.
- Evidência restrita à prova local com o cliente nativo e o tenant de desenvolvimento. Nenhum token foi armazenado para uso após o logout. Não foi verificada revogação de tokens nem execução em Expo ou Next.js. Apenas docs/TASKS.md alterado nesta etapa, sem mudanças de código ou banco.
- T02 permanece em andamento. Próxima ação é testar a recuperação de senha com conta de teste por e-mail e senha conforme docs/AUTH0.md. Depois validar expiração, renovação, revogação e os clientes finais.

### 23/12/2026 · T02 · recuperação de senha

- O responsável confirmou o cadastro de uma conta de teste com e-mail e senha, o recebimento do e-mail de recuperação do Auth0, a redefinição da senha pelo link e o login bem-sucedido com a nova senha. Caso positivo de RF-003 validado manualmente no ambiente de desenvolvimento.
- Ainda falta testar o comportamento com endereço não cadastrado e links usados ou expirados. A T02 também segue aberta para validar expiração, renovação e revogação com tokens reais e a integração nos clientes finais.
- Alteração restrita a este registro. Sem dados da conta de teste, mudanças de código ou migrações.

### 23/12/2026 · T02 · recuperação com endereço não cadastrado

- Testado o Universal Login do FitHub Mobile com um endereço fictício único no domínio reservado example.invalid. Após o envio, o Auth0 exibiu “Check Your Email” e pediu para verificar a caixa de entrada, sem indicar se havia uma conta. Evidência manual do comportamento público de RF-003.
- Próxima verificação de RF-003 é reabrir o link de recuperação já usado pelo responsável e observar a recusa. Ainda falta verificar um link expirado. O caso de uso único deve ser conferido em uma aba separada da caixa de e-mail, sem copiar a URL para o chat.
- Apenas atualização de documentação. Os testes de expiração, renovação e revogação de tokens reais permanecem pendentes.

### 23/12/2026 · T02 · uso único do link de recuperação

- O responsável reabriu o mesmo link após redefinir a senha. O Auth0 informou que o link era inválido por já ter sido usado. Caso de uso único de RF-003 validado manualmente.
- Para verificar a expiração, consultar o prazo do modelo Change Password no Auth0. Solicitar um link novo, deixá-lo sem uso até passar o prazo e verificar se a página recusa a abertura. O teste de expiração e as verificações de tokens reais e dos clientes finais continuam pendentes.
- Alteração restrita a este registro de evidência.

### 23/12/2026 · T02 · prazo do link de recuperação

- Confirmado no painel Auth0 de desenvolvimento em Branding → Email Templates → Change Password (Link). O campo URL Lifetime mostra 432000 segundos (5 dias). Configuração consultada sem alteração.
- Para testar RF-003, solicitar um link novo na conta de teste, registrar o horário de recebimento e guardar o link sem uso. Após cinco dias completos, abrir o link e verificar se o Auth0 o recusa. Evitar emitir outro link nesse intervalo, pois isso pode invalidar o anterior e confundir o resultado.
- Expiração de link ainda pendente de evidência. Alteração restrita a este registro.

### T02 · teste de expiração iniciado

- Emissão e entrega de um novo link de teste confirmadas. O link aguarda os cinco dias de validade sem uso. A recusa pelo Auth0 ainda precisa ser verificada para concluir RF-003.
- Alteração restrita a este registro. Os testes de tokens reais podem continuar enquanto o prazo transcorre.

### T02 · prova de ciclo de vida dos tokens

- Criado o modo optativo --token-lifecycle em backend/auth_probe.py. Valida o novo token para a mesma identidade, revoga o refresh token vigente, confere invalid_grant e verifica o access token novamente após expiração. O modo padrão segue disponível.
- O painel confirmou a configuração temporária aprovada na API Dev. Acesso offline habilitado e ambos os prazos de access token ajustados a 120 s. Ao concluir, restaurar acesso offline desligado, prazo máximo de 86400 s e prazo implícito/híbrido de 7200 s, conforme AUTH0.md.
- Ruff e mypy aprovados. Pytest local sem banco teve 26 aprovações e um teste de PostgreSQL pulado. A sequência nova usou respostas simuladas. A validação no tenant aguarda login interativo com a conta de teste.

### T02 · ciclo de vida dos tokens validado no Auth0

- Prova c1ce64c executada com o cliente FitHub Mobile real. O backend aceitou o access token renovado para a mesma identidade. Após revogar o refresh token vigente, o Auth0 recusou a renovação com invalid_grant. Após vencer o access token, o validador do backend devolveu 401. O logout retornou para /signed-out.
- Configuração original da FitHub API Dev restaurada e verificada após recarregar o painel. Acesso offline desligado, validade máxima de 86400 s e validade implícita/híbrida de 7200 s.
- A CI de c1ce64c passou. Neste registro, apenas documentação. Ainda faltam a evidência de recusa do link de recuperação expirado e a integração nos clientes finais. A prova no navegador usou o cliente nativo do Auth0.

### T02 · prova Next.js preparada

- Adicionada prova isolada em spikes/next-auth0, com Next.js 16.5.3, SDK Auth0 4.35.0, lockfile e cliente tipado a partir de backend/openapi.json. A rota de identidade exige sessão web e encaminha o access token ao FastAPI no servidor. O endpoint de token do SDK foi desabilitado.
- Callback e retorno de logout locais do FitHub Web confirmados no painel após salvar. Preparado .env.local ignorado pelo Git com as configurações públicas e chave de sessão aleatória. O segredo do cliente web precisa ser inserido localmente para a troca de código real.
- Geração OpenAPI, TypeScript, build e verificação de acesso anônimo passaram no Windows. Adicionada CI da prova web. O build com configuração parcial do Auth0 avisa sobre os campos ausentes. Não houve alteração no banco nem no backend.
- Próxima ação é preencher o segredo do cliente, iniciar FastAPI com PostgreSQL e validar login, consulta ao perfil e logout reais no Next.js. Expo segue pendente de ambiente nativo para testar o SDK no Android ou iOS.

- CIs web e backend aprovadas em 6b93396 após ajustar a revisão do checkout web. A prova também desativa a geração automática de AGENTS.md do Next.js, preservando as instruções mantidas na raiz.
- Configuração confidencial preenchida localmente. PostgreSQL descartável e FastAPI iniciados, migration aplicada e /health respondeu 200. GET /identity sem sessão redirecionou ao Auth0 com PKCE S256 e callback web esperado. Troca do código, consulta autenticada e logout aguardam login interativo.

### T02 · autenticação web validada

- Login real no FitHub Web com Auth0 e retorno a /identity confirmados. No Next.js autenticado, GET /api/v1/me via servidor retornou 404 PROFILE_NOT_FOUND. A API aceitou o access token e a conta de teste ainda não possuía perfil interno. A prova não criou perfil.
- Logout retornou à página inicial. Nova visita direta a /identity voltou ao formulário de login do Auth0. O teste automatizado já verificava o bloqueio da rota anônima e a ausência de /auth/access-token.
- CIs web e backend aprovadas em 9651dac. Esta alteração registra evidência manual, sem mudança de código. T02 segue aberta para a prova nativa do Expo e para a recusa do link de recuperação expirado.

### T02 · prova móvel preparada

- Criado spikes/expo-auth0 com Expo 58, React Native 0.88.2, react-native-auth0 6.2.1 e configuração pública de desenvolvimento. README e AUTH0 documentam execução. Workflow mobile-auth-probe verifica exports e prebuild por plataforma e compila Android debug x86_64.
- A prova importa apenas os tipos gerados na prova web. Os arquivos gerados eram idênticos. O gerador 7.13.0 requer TypeScript 5 e o Expo recomenda 6.0.3. Manter geração única até o workspace da T03.
- No Windows passaram instalação congelada, checagem de dependências, TypeScript, 8 testes simulados e exportação Android e iOS. Prebuild Android e conferência do callback no manifesto passaram. Sem JDK ou SDK Android configurados. Sem alteração no backend, no tenant ou em dados.
- Próxima ação é definir o ambiente para login real, cadastrar retornos específicos da plataforma no cliente de desenvolvimento e verificar login, GET /me e logout. T02 ainda aguarda a recusa do link expirado.

### T02 · preparação do ambiente Android no Windows

- No commit ff7e725, backend e compilação Android debug x86_64 passaram no GitHub Actions. A primeira execução macOS foi cancelada. Solicitada nova execução de iOS. A exportação local não comprova login no aparelho.
- Validados Java 21 (Corretto 21.0.13.1) e Gradle 9.4.1 com arquivos conferidos por SHA-256 e execução de java -version e gradle --version. Ferramentas e script environment.ps1 locais em FitHubTools, fora do Git e sem alterações globais no PATH.
- A CI Android usou compileSdk 37, build-tools 37.0.0, NDK 27.1.12297006 e CMake 3.22.1. Próxima ação é concluir o aceite da licença do Android SDK, preparar o emulador e testar a integração Auth0 no dispositivo. Sem alterações na aplicação ou no tenant.

### T02 · aplicativo Android iniciado no emulador

- Instalados os componentes do SDK Android e criado FitHub35 (API 35, Google APIs, x86_64). WHPX operacional, boot confirmado após reinício e Chrome disponível. O Auth0 confirmou os retornos Android de login e logout. Documentados em AUTH0 e README.
- O PowerShell dividiu um argumento opcional do Gradle, removido na repetição. Em seguida o Ninja rejeitou o caminho gerado para RNAuth0Spec acima de 260 caracteres. Alterado spikes/expo-auth0/pnpm-workspace.yaml para nodeLinker hoisted. Em cópia local ignorada .tools/mobile com o mesmo código e lockfile, instalação congelada, peers, TypeScript, 8 testes, prebuild e assembleDebug passaram (198 tarefas). APK instalado. A cópia de teste não acompanha edições futuras automaticamente.
- FastAPI e PostgreSQL de teste iniciados com Alembic. GET /health retornou 200 pelo próprio emulador. Metro recusou 10.0.2.2 com 403 e respondeu 200 pelo ADB em 127.0.0.1. Após configurar debug_http_host no APK de teste, o app mostrou Identidade · Mobile e Entrar com Auth0.
- A segunda execução macOS da CI anterior foi cancelada. Próxima ação é validar no emulador o login interativo, GET /me e logout. A recusa do link expirado e a validação no iOS seguem pendentes.

### T02 · login e logout Android validados

- Prova manual em df256fc no FitHub35 com Auth0 real e FastAPI local. Login retornou ao app e GET /api/v1/me resultou em 404 PROFILE_NOT_FOUND. A identidade foi aceita sem criar perfil. Logout exibiu “Sessão encerrada”. Nova entrada exigiu credenciais e foi cancelada sem recuperar a sessão.
- Conferidos os arquivos principais da cópia local contra o repositório. TypeScript sem erros e 8/8 testes de perfil aprovados. Atualizados apenas AUTH0 e TASKS. Nenhuma alteração de contrato, banco ou arquitetura.
- Próximo passo recomendado é testar o ciclo do perfil com uma conta descartável, incluindo criação, leitura e edição, sem usar a conta pessoal. Permanecem pendentes a recusa do link de recuperação expirado e o teste em iOS. O fluxo Android observado não ofereceu cancelamento do logout.

### T02 · ciclo do perfil privado entre clientes

- Em backend/tests/test_identity.py, extraída a preparação comum do PostgreSQL e acrescentado o ciclo de uma identidade fictícia nos clientes web e mobile via TestClient. Cadastro privado, leitura, edição dos cinco campos, limpeza de bio e repetição após edição preservaram o mesmo perfil. Cadastro sem chave, nova chave conflitante e alterações inválidas foram recusados. Verificadas respostas sem cache e mantido o teste de isolamento entre contas.
- PostgreSQL real em fithub_test, revisão 12ac3f2933c9. Tokens de teste assinados localmente e resolução de chave simulada. Nenhuma conta externa criada ou modificada. Zero usuários e vínculos antes e depois da suíte. Sem mudança na API, no esquema ou na arquitetura.
- Ruff check e format --check, mypy, alembic check e 28 testes passaram no Windows. README atualizado com o comando de execução dos dois testes de perfil.
- Próxima ação é revisar a matriz de aceite RF-001 a RF-005 e o ADR-007 antes da T03. O teste do perfil com tokens locais não valida edição pelas interfaces finais. Permanecem pendentes o link de recuperação expirado e o teste nativo iOS.

### 24/12/2026 · Licença MIT do repositório

- Revisados os documentos versionados e confirmado no GitHub que a `main` pública correspondia ao commit `31a5531` e não declarava uma licença. Adicionados o texto padrão da MIT na raiz, o resumo de permissões e obrigações no README e o registro de escopo no ADR-020.
- Conferidos o texto com o modelo MIT da API do GitHub e os caminhos e referências da documentação. Alteração documental.
- Próxima ação funcional em T02 é revisar a matriz de aceite RF-001 a RF-005 e o ADR-007. A política para planos e mídias de usuários segue prevista na RN-42 e no ADR-009.

### 25/12/2026 · T02 · revisão de aceite e preparação da T03

- Atualizados [AUTH0](AUTH0.md) com a matriz RF-001 a RF-005, [DECISIONS](DECISIONS.md) com a revisão do ADR-007 e este registro. Nenhuma alteração de código, contrato, tenant ou esquema. T02 em andamento e T03 ainda não iniciada.
- Em 136d781, Ruff, formatação, mypy em 19 arquivos, Alembic check e 28 testes passaram com PostgreSQL local na revisão 12ac3f2933c9. Zero usuários e vínculos após a suíte. Banco de teste encerrado. Na [CI mobile de df256fc](https://github.com/mesql1/fithub/actions/runs/51666766215), Android passou e macOS foi cancelado.
- Próxima tarefa em T02 é preparar a prova de cadastro, leitura e edição em banco descartável com duas identidades reais e ambos os clientes. Conferir a política de verificação de e-mail, medir a aceitação do token após logout em prova separada e registrar a recusa do link expirado quando o prazo acabar. Manter o iOS como evidência separada.
- Plano da T03 após o aceite da T02. Primeiro criar o workspace com Next.js, Expo e um único pacote de tipos gerados do OpenAPI, verificando instalação congelada, geração sem divergência e builds na CI (RNF-014). Depois implementar entrada e retorno a destino interno autorizado, restauração de sessão e isolamento na troca de conta. Por fim integrar o perfil privado e os tokens visuais, testar teclado, foco, contraste e leitor de tela, registrando resultados por plataforma (RNF-009/010).

### T02 · prova de perfil real preparada

- Em spikes/next-auth0, cadastro local com sessão e origem verificadas, repetição idempotente e comparação do UUID no servidor. Em spikes/expo-auth0, leitura e preenchimento explícito da bio pelo titular com token em memória. Os dois clientes exibem identificador e bio para comparação. Roteiro em AUTH0.md.
- Build Next.js, TypeScript nos dois clientes, 2 testes web e 10 mobile passaram. Exportação Android concluída e pacote servido ao FitHub35 pela cópia local atualizada. Banco fithub_test iniciado sem perfis, Alembic upgrade head e GET /health aprovados. Sem mudança de contrato ou esquema.
- Aguardando login da primeira conta de teste na web para verificar cadastro, leitura e edição no Android e nova leitura na web. Depois repetir o isolamento com outra identidade. Os testes automatizados das mutações usaram respostas simuladas.

### T02 · cadastro web com Auth0 real

- Em 17fde9d, a primeira conta autenticada no Next.js recebeu 404 antes do cadastro. O servidor confirmou dois POST com a mesma chave, ambos com 201 e o mesmo UUID. Nova consulta na web confirmou o identificador e a bio vazia. No PostgreSQL descartável, contagem de um perfil, um vínculo e uma associação privada com bio vazia.
- CI web e backend aprovadas. Apenas registro documental nesta etapa. Próxima ação é entrar no FitHub35 com a mesma identidade e método de login, comparar o UUID, preencher a bio no Android e consultar novamente na web. Depois testar o isolamento com a segunda conta.

### T02 · perfil compartilhado entre web e Android

- A primeira identidade real no FitHub35 exibiu o mesmo UUID completo do cadastro web e bio vazia. Após o login, o Chrome do emulador deixou de responder. Foi fechado após nova ocorrência do aviso. O FitHub permaneceu autenticado.
- O Android confirmou a edição da bio de teste. Nova consulta no Next.js mostrou o mesmo texto e preservou o UUID. Evidência manual em 17fde9d. Atualizados AUTH0 e TASKS, sem mudança de código.
- Próximo teste é entrar com a segunda identidade na web, verificar 404 antes do cadastro, criar um perfil distinto e confirmar que o primeiro permanece intacto pelo Android.

### T02 · segunda identidade real

- No Next.js, a segunda conta recebeu 404 antes do cadastro. A criação e a repetição devolveram o mesmo UUID para essa conta, distinto do primeiro. Nova leitura na web confirmou a bio vazia. Uma nova consulta pelo Android com a primeira conta preservou o UUID original e a bio preenchida.
- PostgreSQL descartável com dois perfis privados, dois vínculos, dois titulares distintos e uma bio vazia. Verificação manual da prova 17fde9d. Atualizados AUTH0 e TASKS. Nenhum dado de identificação registrado.
- Próxima ação é verificar a recusa de troca explícita de titular com sessão real. A prova acima cobriu o uso normal de duas sessões. A tentativa de enviar outro ID no PATCH foi testada até aqui com tokens locais.

### T02 · recusa de troca de titular com sessão Auth0 real

- Em spikes/next-auth0, adicionei app/isolation/page.tsx para a prova local e estendi tests/anonymous.test.mjs para exigir 404 nessa rota no build de produção. Procedimento em AUTH0.md. Sem alteração do contrato ou do esquema.
- Com a segunda sessão web, a API recusou o PATCH com id do primeiro perfil e bio de teste. HTTP 422, INVALID_FIELD no campo id e Cache-Control no-store. GET antes e depois idênticos. O resumo SHA-256 dos dois registros completos de users em ordem de id permaneceu igual no PostgreSQL descartável.
- Em cópia isolada sem credenciais, pnpm build, pnpm typecheck e pnpm test passaram (2/2). O pacote não define lint. Servidor temporário encerrado.
- Próxima ação é medir a validade residual do access token após logout. Ainda pendentes a política de verificação de e-mail, a expiração do link de recuperação preservado e a prova nativa em iOS.

### T02 · RF-002 · validade residual após logout web

- Prova real em cópia temporária do Next.js com Auth0 Dev e FastAPI local. Mesma credencial em memória, sem renovação. Sessão já ausente em 7,396 s, último 200 em 109,024 s e primeiro 401 em 109,287 s desde o início da saída. Aceitação por pelo menos 101,628 s após a confirmação de saída. Prazos originais restaurados e conferidos, processo temporário encerrado.
- Atualizados AUTH0.md e TASKS.md. Nenhuma mudança no contrato ou política de produção. Definir a tolerância à validade residual antes de produção.
- No backend, pytest -q tests/test_auth_probe.py tests/test_identity.py::test_time_boundaries tests/test_identity.py::test_invalid_token passou (17 testes). Ruff nos arquivos de autenticação avaliados, mypy em app/core/auth.py e TypeScript na cópia local passaram.
- Próxima verificação é a política de confirmação de e-mail. Continuam pendentes a expiração do link reservado e a prova iOS.

### T02 · RF-001 e RF-002 · e-mail e decisões antes da produção

- DECISIONS.md registra proposta de acesso por 10 minutos, renovação rotativa com limites de 7 dias de inatividade e 30 absolutos, bloqueio por sessão e critérios de aceite antes da produção. Nenhuma configuração alterada. Falta provar o identificador estável e a revogação seletiva com sessões concorrentes.
- AUTH0.md registra inspeção do tenant Dev e prova local. Duas contas verificadas, nenhuma pendente, Post Login vazio. API aceitou email_verified falso, verdadeiro e ausente nos dois clientes simulados. Seis cenários de criação, leitura e edição em transação revertida, perfis originais preservados. Sem mudança de código ou de contrato.
- Backend com PostgreSQL descartável, pytest -q tests/test_identity.py tests/test_auth_probe.py (26 aprovados), Ruff nos testes e app/core/auth.py e mypy em app/core/auth.py passaram.
- Próxima ação para RF-001 é confirmar o comportamento do provedor com nova conta controlada antes e depois da verificação. Definir se a confirmação deve bloquear acesso ao perfil. Seguem pendentes o teste do link de recuperação após cinco dias e a prova iOS.

### T02 · RF-001 · antes da confirmação de e-mail

- Auth0 Dev mostrou um único alias de senha com login e email_verified:false. Entrega relatada pelo titular. Duas consultas web autenticadas retornaram 404 PROFILE_NOT_FOUND. Sem criação de perfil, alteração no tenant ou exposição do endereço.
- Apenas AUTH0.md e TASKS.md. Validação manual no painel e na aplicação. Próxima ação é confirmar o endereço pelo e-mail de verificação, encerrar a sessão e entrar novamente com o mesmo alias. Conferir email_verified:true e repetir GET antes de cadastrar o perfil. Preservar o link de recuperação separado.

### T02 · RF-001 · após a confirmação de e-mail

- Comparação manual concluída em Auth0 Dev e Next.js. A referência do cadastro coincidiu antes e depois da confirmação. O filtro positivo mostrou o mesmo alias com login repetido e o negativo ficou vazio. GET /api/v1/me retornou 404 PROFILE_NOT_FOUND ao entrar e ao consultar novamente, igual à etapa anterior.
- Somente AUTH0.md e TASKS.md. Sem criação de perfil, mudança de política ou teste de escrita. Validação manual e git diff --check. Sem alterações de código.
- Próxima decisão de produto é exigir ou não confirmação de e-mail para o acesso ao perfil por senha. Permanecem pendentes a expiração do link de recuperação reservado após cinco dias completos e a prova nativa de iOS.

### T02 · RF-001 · bloqueio do perfil até a confirmação de e-mail

- RN-45 documentada em BUSINESS_RULES, REQUIREMENTS, API_SPEC, USER_FLOWS, AUTH0, DECISIONS e README. FastAPI valida o indicador assinado antes de acessar o banco. Web e Expo orientam novo login. Sem migração ou alteração estrutural do OpenAPI.
- Action e testes em infra/auth0. Código conferido no editor e ativação confirmada no Post Login do tenant Dev. A CI web executa os testes da Action. Sem alteração de produção.
- Antes da correção, os novos testes falharam no backend e no Expo. Depois passaram 38 testes de backend com PostgreSQL, Ruff, formatação, mypy, 11 testes Expo, 2 web, 2 da Action, tipos dos dois clientes e build web. Registros de usuários preservados. Reiniciados os serviços locais com dois perfis existentes. Saúde 200, consulta anônima 401 e página inicial 200.
- Próxima ação é testar o token novo de uma conta verificada e a recusa de um alias pendente em sessão real. A renovação com a Action e o aplicativo nativo atualizado ainda precisam de prova real. Preservar o link reservado para expiração e a pendência iOS.

### T02 · RN-45 · nova emissão real no FitHub Web

- Prova de 4443ff7. A sessão anterior à ativação exibiu a orientação de confirmação. Após nova autorização do FitHub Web com a sessão do provedor, a conta já verificada recebeu 404 PROFILE_NOT_FOUND, confirmando a passagem pela nova regra. Nenhum perfil criado. CI web e backend aprovadas, mobile na fila durante a conferência.
- Evidência manual registrada apenas em TASKS.md. Próxima prova é entrar com novo alias ainda pendente, observar o bloqueio, confirmar o e-mail e repetir o login. A recusa do token antigo cobre ausência de indicador, sem demonstrar sozinha o caso de e-mail pendente.

### T02 · RN-45 · bloqueio do novo cadastro antes da confirmação

- O titular informou o cadastro e o login com um novo alias. Na sessão web, tanto a abertura quanto a recarga de /identity exibiram a orientação de confirmação e ocultaram o botão de criar perfil. O Next.js exibe essa mensagem para GET /api/v1/me com 403 EMAIL_VERIFICATION_REQUIRED.
- Validação manual de leitura. As três verificações do GitHub Actions de 4443ff7 passaram, incluindo mobile. Atualizado apenas TASKS.md. Próxima prova é confirmar esse endereço, sair e entrar com o mesmo alias. Esperar 404 PROFILE_NOT_FOUND e a opção de criar perfil.

### T02 · RN-45 · liberação após confirmação

- O titular confirmou o novo alias pelo link recebido. Na sessão web, a consulta e a recarga exibiram 404 PROFILE_NOT_FOUND com o botão de cadastro habilitado. Comparação com o bloqueio registrado em 9ed9b48 concluída. A prova terminou antes da criação do perfil.
- Atualizados AUTH0.md e TASKS.md. Validação manual no navegador e git diff --check. Próxima prova é repetir a consulta com Google verificado após a ativação da Action. Seguem pendentes a renovação real com a nova regra, a validação nativa e a expiração do link de recuperação reservado.

### T02 · RN-45 · acesso pelo Google

- Prova manual no FitHub Web com Auth0 Dev. Após sair do alias e entrar pelo Google, a tela exibiu o perfil existente. A recarga manteve o mesmo identificador e a mesma bio. O código de leitura em app/identity/page.tsx exige HTTP 200 e identificador para esse resultado.
- Atualizados AUTH0.md e TASKS.md. Validação manual de leitura e git diff --check. Próxima prova é verificar se a renovação real mantém o indicador assinado de confirmação e o acesso da mesma identidade. Permanecem pendentes a validação nativa e a expiração do link de recuperação reservado.

### T02 · RN-45 · validação local da renovação

- backend/tests/test_identity.py exercita o validador real com tokens assinados por chave efêmera e troca OAuth simulada. A prova aceitou a mesma identidade verificada e rejeitou indicador falso, indicador ausente e outro titular. Nos quatro casos, conferiu revogação do refresh token substituto e invalid_grant simulado.
- Backend com PostgreSQL descartável, 42 testes aprovados, Ruff, formatação e mypy aprovados. Próxima ação é executar a prova real de renovação e revogação via cliente Mobile de desenvolvimento após login administrativo, restaurando o acesso offline ao final. A renovação automática dos clientes finais pertence à T03.

### T02 · RN-45 · renovação real com e-mail confirmado

- CI de 7973243 aprovada. Prova Python com Auth0 Dev, cliente Mobile e sessão Google. O validador aceitou o token renovado para a mesma identidade verificada. Duas leituras de /api/v1/me retornaram 200 e o mesmo ID. O Auth0 recusou nova renovação após revogação com invalid_grant.
- Painel recarregado com acesso offline restaurado para desligado e prazos originais. Logout e encerramento do processo confirmados. Apenas AUTH0.md e TASKS.md atualizados. Verificação manual e git diff --check.
- Próxima ação é validar a regra no aplicativo Android atualizado. Continuam pendentes a prova iOS e o link reservado de recuperação após cinco dias completos. Renovação automática nos clientes finais em T03.

### T02 · preparação do Android para RN-45

- FitHub35 com Android 15 e APK de depuração existente. ADB encaminhou 8000 e 8081. A API respondeu 200 em /health. Metro serviu o pacote atualizado de spikes/expo-auth0 e o aplicativo abriu a tela de identidade.
- Em spikes/expo-auth0, node --test lib/profile.test.mjs passou nos 11 casos e tsc --noEmit passou. Apenas TASKS.md alterado. Próxima ação é observar o retorno do SDK com um alias pendente de confirmação e repetir após verificação e nova entrada.

### T02 · RN-45 · conta verificada no FitHub35

- O SDK nativo reutilizou a sessão do provedor e pediu autorização do FitHub Mobile. Após o consentimento, o aplicativo mostrou Perfil encontrado e a bio previamente salva. A tela corresponde à resposta 200 da API com ID de perfil. Ao sair, o app exibiu Sessão encerrada e retirou os dados do perfil.
- Teste manual em Android 15. Registro limitado a TASKS.md. Falta o cenário de bloqueio com novo alias pendente e posterior confirmação no Android.

### T02 · RN-45 · bloqueio no Android antes da confirmação

- Após o cadastro de um novo alias relatado pelo titular, o FitHub35 exibiu a orientação de confirmação. Ao tocar em Consultar novamente, a tela passou por Aguarde e voltou à mesma orientação, sem dados do perfil. O cliente exibe essa mensagem para 403 EMAIL_VERIFICATION_REQUIRED.
- Prova manual de leitura em Android 15. Apenas TASKS.md atualizado. Próxima ação é confirmar o endereço, encerrar a sessão móvel e entrar novamente com o mesmo alias. Espera-se 404 PROFILE_NOT_FOUND para a conta ainda sem perfil.

### T02 · RN-45 · liberação no Android após confirmação

- O titular confirmou o e-mail do novo cadastro. Verificação manual no FitHub35 antes e depois de tocar em Consultar novamente mostrou Token aceito e 404 PROFILE_NOT_FOUND. O cliente exige esse status e código para exibir a mensagem. Comparação com o bloqueio registrado em a771b84 concluída.
- Atualizados AUTH0.md e TASKS.md. Próxima prova é verificar o link reservado de recuperação após cinco dias completos desde a emissão. A prova nativa em iOS segue pendente.

### 26/12/2026 · auditoria da T02

- [Relatório](AUDIT_T02.md) sobre f60fda9. Aceite parcial. Corrigida a descrição do armazenamento da sessão web em AUTH0 e DECISIONS. Revisão de código, 57 testes locais aprovados, Ruff, mypy, TypeScript, geração de tipos e ciclo completo de migração em banco isolado.
- Próxima ação é corrigir a divergência de null nos cinco campos de Edit e proteger o contrato com testes. Conferir o link de recuperação após cinco dias completos. T03 depende de aceite da T02. Prova iOS separada. Planejar falha de logout mobile, restauração, renovação automática e bloqueio individual conforme o relatório.

### 27/12/2026 · correções da auditoria T02

- RF-004 corrigido em schemas.py, openapi.json e api.generated.ts. RF-002 recebeu a migração c6ee4232f813, validação de sessão, saída individual, Action e ajustes nos dois clientes. [ADR-007](DECISIONS.md), [auditoria atualizada](AUDIT_T02.md) e [procedimento](../README.md). Configuração autorizada aplicada somente no Auth0 Dev.
- 71 testes locais aprovados. PostgreSQL e backend 47, Action 3, Next.js 4 e Expo 17. Ruff, formatação, mypy, TypeScript dos dois clientes, build web e Alembic check passaram. Upgrade, downgrade base e novo upgrade validados em banco temporário removido. Serviços locais reiniciados. Saúde ok, Edit com cinco strings, logout anônimo 401, página inicial 200 e perfil anônimo 307.
- Próxima ação é repetir login, renovação e saída real em duas sessões web independentes e uma Android. Confirmar isolamento e expiração. A prova web perde sessões ao reiniciar. Renovação real com a nova Action, retorno após falha, cliente nativo e iOS ainda precisam de evidência. Em 28/12 conferir RF-003 após 432000 segundos completos desde a emissão. Preservar o link. T02 continua em aceite parcial.

### 27/12/2026 · renovação web real após f1c232e

- GitHub Actions aprovou backend, web e mobile em f1c232e. Com o Auth0 Dev atualizado, o perfil privado permaneceu acessível com o mesmo UUID após mais de dez minutos sem novo login. Duas consultas após o prazo. A prova valida a renovação na web. Não mede o identificador interno da sessão.
- Antes da saída, nenhuma sessão revogada na base de teste. Preservar a primeira sessão. Próxima ação é entrar com a mesma conta em um navegador independente e no emulador Android FitHub35, encerrar só uma sessão e verificar os outros acessos e renovações. RF-003 e iOS seguem pendentes.

### 27/12/2026 · isolamento de três sessões reais

- RF-002 em f1c232e. [Prova em AUTH0](AUTH0.md#rf-002--isolamento-real-em-três-sessões-em-27122026). Após a saída de uma sessão web, a rota privada voltou a exigir login, o PostgreSQL registrou um bloqueio e o Brave e o Android renovaram o acesso ao mesmo perfil após mais de 600 segundos. As duas sessões foram mantidas. Apenas documentação alterada. Conferência do diff e do vínculo entre documentos.
- Próxima prova recomendada é a saída mobile com falha remota e troca de conta. Antes de produção, validar a corrida de renovação e saída com o provedor. RF-003 aguarda cinco dias completos desde a emissão do link reservado. A prova iOS continua separada.

### 27/12/2026 · saída local no Android com falha de conexão

- RF-002 aprovado para [indisponibilidade da API](AUTH0.md#rf-002--saída-android-com-api-indisponível-em-27122026). Perfil ocultado imediatamente, aviso de saída remota não confirmada e sessão do Brave preservada. Porta restaurada, saúde 200 pelo emulador e aplicativo desconectado. Nenhum bloqueio novo no PostgreSQL. A revogação remota não foi comprovada.
- Apenas documentação alterada. Em spikes/expo-auth0, node --test lib/profile.test.mjs passou nos 17 testes. Verificados diff e link. Próxima prova é entrar no Android com outra conta de teste e verificar isolamento. RF-003 aguarda cinco dias completos. Corrida entre saída e renovação e prova iOS seguem pendentes.

### 27/12/2026 · nova entrada e saída online no Android

- Após a falha de conexão, a nova entrada com a mesma conta retornou o perfil esperado no Android e no Brave. Com a API disponível, o aplicativo confirmou a saída e ocultou o perfil. A contagem de revoked_sessions subiu de um para dois. Uma nova leitura no Brave preservou o perfil original.
- Prova manual com Auth0 Dev e PostgreSQL de teste. Apenas documentação alterada. Próxima ação é entrar no Android com outra conta, mantendo o Brave na original, e comparar os perfis. A troca de titular continua pendente.

### 27/12/2026 · troca de conta no Android

- [Prova de isolamento](AUTH0.md#rf-005--troca-de-conta-no-android-em-27122026) com Auth0 Dev. Nova conta autenticada sem perfil no Android, sem dados visíveis da conta anterior. O Brave manteve o perfil original. As duas sessões ficaram abertas.
- Apenas documentação alterada. Passaram os 17 testes de lib/profile.test.mjs no Expo e os dois testes de isolamento e ciclo do perfil em tests/test_identity.py com PostgreSQL e rollback. Diff e link conferidos.
- Próxima ação de aceite é conferir RF-003 em 28/12 após 432000 segundos completos desde a emissão. Preservar o link até lá. Para ampliar RF-005, testar a troca entre dois perfis já cadastrados. A corrida entre saída e renovação com o provedor e a prova iOS continuam pendentes.

### 28/12/2026 · troca entre dois perfis cadastrados

- RF-005 aprovado para [leitura após troca de conta no Android](AUTH0.md#rf-005--dois-perfis-cadastrados-no-android-em-28122026). Login por senha, saída e entrada pelo Google no mesmo emulador. Leituras repetidas e conferência agregada no PostgreSQL confirmaram a separação dos perfis. Sessão Google mantida.
- Apenas documentação alterada. Passaram 17 testes de lib/profile.test.mjs no Expo e dois de tests/test_identity.py com PostgreSQL e rollback, selecionados por profile_isolation ou profile_lifecycle_across_clients.
- RF-003 segue pendente. A entrega foi registrada em 23/12 às 23h48 no horário de Brasília. Testar o link reservado a partir de 28/12 às 23h49, sem registrar o link. Permanecem pendentes a prova iOS e a corrida entre saída e renovação com o provedor antes da produção.

### 29/12/2026 · aceite da T02 e conclusão do R0

- RF-003 aprovado. O titular apresentou a tela “Link Expired” para o link reservado. O uso único já havia sido verificado separadamente. [Evidência de recuperação](AUTH0.md#expiração-do-link-de-recuperação) e [parecer atualizado](AUDIT_T02.md).
- RF-001 a RF-005 atendidos no escopo da prova de identidade em desenvolvimento. Apenas documentação alterada em AUTH0, AUDIT_T02, DECISIONS e TASKS. Revisados os registros de aceite, o diff e os vínculos entre documentos. Sem alteração da aplicação ou do Auth0.
- Próxima tarefa é a T03, começando pelo workspace de clientes e pelos tipos compartilhados gerados do OpenAPI. Validar restauração nos clientes finais. Permanecem a prova iOS antes da liberação da plataforma e o teste de saída simultânea à renovação com o provedor antes de produção.

### 29/12/2026 · T03 em andamento, primeira integração dos clientes

- Workspace pnpm e ADR-002. apps/web e apps/mobile oferecem acesso ao perfil privado, cadastro, edição e saída. packages/api-client usa tipos gerados do OpenAPI, packages/design-tokens concentra nome, cores e espaçamento. Mantidas as provas independentes. Comandos no README, configuração em AUTH0 e verificações em .github/workflows/clients.yml.
- Build Next e inspeção visual da página inicial local. Passaram a verificação do lockfile congelado, peers, geração, tipos dos quatro pacotes e 15 testes, incluindo redirecionamento anônimo, credenciais, isolamento, expiração, falhas de saída, contraste e contrato. Expo exportou JavaScript Android e iOS. Sem alteração na API ou no banco. A CI de clientes ainda não inclui linter dedicado.
- Próximo passo é entrar no painel Auth0 Dev e acrescentar apenas o retorno Android autorizado do novo pacote aos campos de callback e logout do Mobile. Preservar os retornos da prova. Conferir build nativo x86_64 e validar emulador e web com login real, persistência, edição, renovação, saída e acessibilidade J01. A sessão web local depende de um único processo. iOS nativo segue pendente.

### 29/12/2026 · T03 em andamento, Android de desenvolvimento

- Auth0 Dev atualizado e conferido após recarregar. Os campos de login e logout do FitHub Mobile conservam os dois retornos anteriores e incluem o novo retorno Android. Registro em AUTH0.md.
- O Ninja recusou um caminho de objeto com mais de 260 caracteres. O plugin Expo local em apps/mobile/plugins, registrado em app.config.js, pede ao CMake que abrevie caminhos no Windows. Com 200 caracteres faltava espaço para a abreviação. Com 250, conferimos o nome reduzido no Ninja e o Gradle concluiu `:app:assembleDebug -PreactNativeArchitectures=x86_64`. Instruções no README.
- Passaram os 16 testes do workspace, incluindo a aplicação repetida do ajuste, e a verificação de tipos mobile. API local com saúde ok e banco na revisão esperada.
- APK instalado no emulador Android 15 ao lado da prova T02. Com as portas 8000 e 8081 encaminhadas, o Metro respondeu em 127.0.0.1. O endereço automático 10.0.2.2 falhou, então configuramos debug_http_host somente no novo app. O FitHub exibiu a tela inicial e abriu o formulário Auth0 do cliente Mobile.
- Próximo passo é validar o retorno ao perfil após login pelo titular. Conferir restauração, edição, renovação e saída no Android e na web. A abertura do formulário ainda não comprova autenticação.

### 29/12/2026 · T03 em andamento, retorno e restauração no Android

- No emulador Android 15, o login real do titular pelo Auth0 Dev retornou ao FitHub Mobile da T03 e abriu Meu perfil com os dados privados da conta de teste. Encerrado o processo de test.fithub.mobile com `adb -e shell am force-stop test.fithub.mobile` e confirmada a ausência do processo com `adb -e shell pidof test.fithub.mobile`. Ao reabrir pelo ícone, o app consultou o mesmo perfil sem novo login. Conferidos nome, identificador, bio, fuso e unidade, sem editar dados.
- A restauração ocorreu dentro dos dez minutos de validade possível do token. Ainda falta testar renovação após expiração. Os fluxos Backend e Clients do commit 1caecce passaram no GitHub. Nesta etapa mudou apenas o registro de continuidade.
- Próximo passo é acessar /perfil na web com a mesma identidade e comparar com o Android. Depois validar edição, renovação, saída e reabertura sem dados privados nos dois clientes. Permanecem os testes de acessibilidade e iOS.

### 29/12/2026 · T03 em andamento, perfil web e Android

- O login real pelo cliente Web voltou a /perfil. Nome de exibição, identificador, bio, fuso e unidade coincidiram com os do Android antes e depois de recarregar a página, sem novo login ou gravações. A comparação confirma leitura consistente. Propagação de edições entre clientes ainda pendente.
- No navegador integrado, Tab percorreu os nove controles do cabeçalho e do perfil até Salvar alterações, com contorno de foco de 2 px. Nas larguras de 320, 390 e 1280 px não houve rolagem horizontal nem campos fora da largura disponível. Cobertura parcial de RNF-009 e RNF-010, sem leitor de tela.
- Em PostgreSQL separado na porta 55448, com Alembic em head, os 38 testes de tests/test_identity.py passaram, inclusive as três integrações inicialmente ignoradas sem TEST_DATABASE_URL. Instância de teste encerrada. Sem alteração de código.
- Android 15 exibiu o perfil às 16h24. Após encerrar o processo às 16h35 e reabrir o app, a consulta autenticada trouxe os mesmos cinco campos sem interação no Auth0. Evidência funcional de renovação automática, pois o intervalo excedeu os 600 segundos aceitos pela API e o app consulta a API ao iniciar. Nenhum token foi inspecionado.
- Próxima etapa é testar edição reversível no perfil de teste, conferindo a leitura pelo outro cliente. Faltam ainda renovação web após expiração, saída individual, reabertura após saída, acessibilidade completa e iOS nativo.

### 29/12/2026 · T03 em andamento, edição e saída entre clientes

- RF-004. Gravamos uma bio temporária na web e confirmamos a persistência ao recarregar. Ao reabrir, o Android exibiu o texto novo. Editamos o texto no Android e a web leu a segunda versão após recarregar. Restauramos a bio original pela web e conferimos os cinco campos originais nos dois clientes. O teste cobre novas consultas, sem atualização automática de uma tela já aberta.
- RF-005 e ADR-007. O Android retirou os dados privados ao iniciar a saída e exibiu “Sessão encerrada”. Após encerrar e reabrir o processo, o app permaneceu na tela de entrada. Uma nova consulta na web às 16h39 retornou o perfil original sem pedir login.
- Validação local com `pnpm test` (16 testes aprovados) e `pnpm typecheck` (quatro pacotes aprovados). Apenas documentação alterada no repositório.
- A web já exibia o perfil às 16h32. Às 16h43, após a saída Android e além dos 600 segundos de validade máxima do primeiro token, recarregar /perfil devolveu os mesmos cinco valores sem login. Evidência funcional de renovação web independente, sem inspecionar tokens.
- Sair da conta na web levou à página pública. Tanto Voltar quanto abrir diretamente /perfil levaram ao login do Auth0 sem formulário privado. Ambos os clientes ficaram desconectados. Esta rodada testou a saída Android com web ativa. A saída web ocorreu depois, sem sessão Android ativa.
- Próximo passo é revisar o aceite da T03 com foco em acessibilidade, validação de formulários e pendências de manutenção. Registrar separadamente a limitação do iOS nativo e as provas de produção do ADR-007.

### 29/12/2026 · Auditoria parcial da T03

- [Parecer e roteiro de aceite](AUDIT_T03.md). Reproduzida perda de bio com formulário antigo em banco descartável. Em packages/api-client, apps/web e apps/mobile, o PATCH agora inclui só campos alterados. Não houve mudança de API ou migração. Ajustados feedback de gravação, validação e contraste das bordas em packages/design-tokens e DESIGN_SYSTEM.
- Passaram `pnpm peers check`, `pnpm generate:api` sem divergência, `pnpm typecheck`, `pnpm --filter @fithub/web build`, `pnpm test` (17), `pnpm --filter @fithub/mobile bundle --max-workers 2` (Android e iOS) e `git diff --check`. Em PostgreSQL isolado na porta 55449 passaram 38 testes de identidade e uma prova temporária de concorrência e validação. O Pytest avisou sobre a importação prévia de anyio na prova temporária. O Node avisou sobre detecção de módulos nos testes. Sem linter dedicado nos clientes.
- Próximo passo é repetir a edição com formulários desatualizados nos clientes reais atualizados e verificar erros, acessibilidade e manutenção antes do aceite. Edições simultâneas do mesmo campo continuam sujeitas à última gravação. T04 não iniciada. Validação nativa iOS separada.

### 29/12/2026 · T03 em andamento, correções da auditoria

- PATCH condicional por campo em backend/app/modules/identity, OpenAPI e tipos regenerados em packages/api-client e spikes/next-auth0. Apps web e mobile mantêm a edição em conflito e oferecem recarga explícita. Atualizados API_SPEC, DECISIONS, README e [AUDIT_T03](AUDIT_T03.md). Sem migração. Compatibilidade com PATCH antigo sem comparação.
- Biome, lint e formatação na CI de clientes. Formatação inicial aplicada ao workspace. Novos testes de formulário em apps/web/tests/profile-form.test.mjs com jsdom e axe-core. Cobertura de conflito, falha de rede e reenvio. Sem dados de usuários nos testes.
- Ruff check, Ruff format --check e mypy aprovados. Pytest com 48 testes aprovados em PostgreSQL descartável na porta 55449. Instalação congelada, peers, lint e formatação de 32 arquivos, tipos, build Next, 20 testes de clientes, exportação JS Android/iOS e revisão do diff aprovados.
- Próximo passo é executar o roteiro autenticado de AUDIT_T03 nos dois clientes atualizados. Conferir acessibilidade manual e comportamento offline antes do aceite. Não iniciar T04 nesta rodada.

### 29/12/2026 · T03 em andamento, validação autenticada

- Em `26e2101`, os quatro fluxos do GitHub Actions passaram. Web e Android preservaram alterações independentes nas duas ordens. O Android manteve o rascunho durante falha da API e detectou conflito ao reenviar. Restaurados o perfil, a ponte local e a escala de fonte após o teste a 200%.
- Rodada de validação registrada em [AUDIT_T03](AUDIT_T03.md) e TASKS, sem mudanças de arquitetura ou código. Próxima ação é verificar leitor de tela e zoom web real a 200%. Falta demonstrar cadastro nos clientes finais com conta sem perfil.

### 29/12/2026 · T03 em andamento, cadastro e acessibilidade

- [AUDIT_T03](AUDIT_T03.md) registra cadastro autenticado nos dois clientes com PostgreSQL isolado, validação de identificador curto, contagens e restauração dos perfis. As duas bases temporárias foram descartadas. Zoom nativo de 200% confirmado na página inicial do Brave. TalkBack confirmou navegação, seleção, gravação e foco na mensagem de sucesso. Leitor desligado ao final.
- Reiniciado FitHub35 com áudio e pontes 8000 e 8081. A automação não conseguiu trazer a nova janela ao primeiro plano. Próxima ação é abrir o FitHub no emulador, repetir a leitura com áudio e verificar o perfil autenticado no Brave a 200%, restaurando o zoom ao final. Apenas TASKS e AUDIT_T03 alterados, sem mudança de código ou arquitetura.

### 29/12/2026 · T03 aceita para a base Web e Android

- Perfil autenticado no Brave a 200% legível por rolagem vertical, com foco de teclado visível em Salvar alterações. Zoom restaurado para 100%. TalkBack no Android 15 anunciou a unidade selecionada e o botão de salvar. Leitor desligado e perfil preservado.
- Atualizados TASKS e [AUDIT_T03](AUDIT_T03.md). Sem alteração de código ou arquitetura. Evidência automatizada anterior em `26e2101` com quatro fluxos de CI aprovados. Nesta rodada, testes manuais e revisão do diff.
- Em T12, revisar voz pt-BR, anúncios automáticos e matriz de compatibilidade. iOS nativo segue sem validação. Próxima tarefa é planejar T04 pelo catálogo de exercícios e pelas regras de acesso de RF-007–014.

### T03.1 · Entrega documental após 8cad54e

- Criados [relato público de segurança](../SECURITY.md), [guia de controles](SECURITY.md), [modelo de ameaças](THREAT_MODEL.md), [lista de verificação](SECURITY_CHECKLIST.md) e [resposta a incidentes](INCIDENT_RESPONSE.md).
- Escopo documental. Conferidas 73 referências locais nos nove arquivos, matriz de acesso e diff. Sem mudança em código, workflows ou permissões.
- Próxima ação recomendada antes da T04: confirmar o canal de relato privado e revisar com o titular as proteções da main, segredos, dependências e permissões de agentes. Registrar evidências conforme o guia de controles.

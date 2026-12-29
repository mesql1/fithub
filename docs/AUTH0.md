# Validação de identidade · T02

A API valida tokens de acesso. O login e as credenciais pertencem ao Auth0. Os testes automatizados usam chaves RSA efêmeras e simulam apenas o provedor no processo de teste. Não há modo de autenticação simulada no servidor.

## Ambiente de desenvolvimento

Em 23/12/2026 foram criados FitHub API Dev (audience `https://api.fithub.test`, perfil Auth0 e RS256), FitHub Web (Regular Web Application) e FitHub Mobile (Native). O identificador da API é uma audiência lógica. Não é um endereço de implantação. A aplicação de teste criada pelo Auth0 não faz parte dos clientes aceitos pelo backend.

O arquivo local backend/.env contém o emissor e os identificadores dos dois clientes. Para reproduzir em outro ambiente, siga as instruções abaixo. Mantenha dados do tenant fora do repositório.

1. Em um tenant de desenvolvimento, registrar uma API com identificador próprio e RS256. Usar o perfil de access token Auth0 que inclui azp. Verificar o formato emitido antes de integrar outro perfil de token.
2. Criar dois clientes diferentes. Para [Next.js](https://auth0.com/docs/quickstart/webapp/nextjs), usar Regular Web Application com leitura de sessão no servidor. Para [Expo](https://auth0.com/docs/quickstart/native/react-native), usar Native com Authorization Code e PKCE sem segredo no aplicativo. Registrar URLs exatas de callback e logout de cada cliente quando definidas. Não usar curingas.
3. Em backend/.env, definir AUTH0_ISSUER com HTTPS e barra final, AUTH0_AUDIENCE com o identificador da API e AUTH0_WEB_CLIENT_ID e AUTH0_MOBILE_CLIENT_ID com os IDs dos clientes. O backend não precisa dos segredos dos clientes para [validar o token](https://auth0.com/docs/secure/tokens/access-tokens/validate-access-tokens).
4. Vincular a [Action de verificação](../infra/auth0/verified-email.js) ao gatilho Post Login e aplicar. Para outro ambiente, ajustar o filtro de audiência da Action e manter o nome da claim alinhado com o FastAPI. Emitir novo token após a mudança.
5. Usar Universal Login com duas contas de teste. Conferir cadastro, verificação de e-mail conforme política do tenant, login e retorno ao destino interno. Solicitar audience da API. Usar access token em Authorization Bearer. Não registrar tokens, senhas, cookies ou links de recuperação no repositório.

### Configuração vigente em 27/12/2026

Na FitHub API Dev, configurar os dois prazos de acesso em 600 segundos e Allow Offline Access ativo. Nos clientes Web e Mobile usar openid offline_access, rotação com sobreposição zero, validade ociosa de 604800 segundos e máxima de 2592000 segundos. A Action versionada em infra/auth0 usa [metadados do refresh token](https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-metadata) para manter um UUID por login. Não copiar credenciais para os metadados. Renovação sem o identificador exige login novo. Preservar o escopo de revogação individual do tenant e confirmar o efeito em três sessões.

Esses ajustes foram salvos no painel de desenvolvimento. As medições anteriores registram a configuração da época. Refazer login após a atualização. Confirmar que o perfil responde antes e depois de dez minutos, sair em uma das duas sessões web independentes e verificar a outra e a do Android. Conferir a primeira resposta após a saída e testar perda de rede. Não registrar os valores dos tokens ou cookies.

## Roteiro de aceite real

- Com cada cliente, cadastrar o perfil via POST /api/v1/me com Idempotency-Key UUID e consultar via GET. Repetir o cadastro. Conferir o mesmo UUID interno para a mesma identidade nos dois dispositivos. A segunda conta deve receber outro UUID. Repetir as tentativas de troca de titular de tests/test_identity.py.
- [Recuperação](https://auth0.com/docs/authenticate/database-connections/password-change) com conta cadastrada e endereço ausente. Conferir mensagem genérica, entrega, expiração, uso único e login após a troca.
- Confirmar 401 após expiração do access token. Testar renovação, falha de renovação e isolamento de pendências por conta. Testar [logout](https://auth0.com/docs/authenticate/login/logout) da aplicação e do Auth0 separadamente. Verificar a [revogação do refresh token](https://auth0.com/docs/secure/tokens/refresh-tokens/revoke-refresh-tokens) com nova tentativa de renovação.
- Medir por quanto tempo o access token já emitido continua aceito após logout. A validação local por assinatura não garante invalidação imediata. A API consulta o estado da conta em cada operação. Desativar a conta bloqueia todas as sessões e não equivale ao logout de um único dispositivo.
- Anotar resultados por cliente, configuração de expiração e limitações em TASKS. Não marcar o ADR-007 como validado antes desses testes.

## Acesso delegado confirmado

A política da API exige autorização individual. Os clientes Web e Mobile receberam acesso delegado de usuário, sem a opção de conceder automaticamente todas as permissões. Não foi concedido acesso anônimo nem de máquina a máquina a esses dois clientes. A descoberta OpenID e a consulta pública de chaves não substituem a validação com um access token real.

## Prova local do cliente público

O FitHub Mobile do tenant de desenvolvimento aceita `http://127.0.0.1:8765/callback` em Allowed Callback URLs e `http://127.0.0.1:8765/signed-out` em Allowed Logout URLs. Foi mantida a confirmação de retorno pelo usuário. Limitar essas URLs ao desenvolvimento e removê-las ao encerrar a prova. O cliente web e os links nativos definitivos precisam de endereços próprios.

Execute o comando do README e use uma conta de teste do FitHub no Universal Login. Abra uma tentativa por vez. O estado expira em dez minutos. A prova usa Authlib com Authorization Code e PKCE S256, solicita openid e a audiência da API, verifica o access token com app.core.auth.verify_token e não persiste tokens ou dados de perfil. O servidor de teste fica fora da aplicação principal, restrito ao loopback e sem log de acessos.

Depois de ver “Login validado”, use “Encerrar sessão de teste” e confira o retorno do [logout do Auth0](https://auth0.com/docs/authenticate/login/logout/redirect-users-after-logout). Não envie a URL de retorno ou credenciais pelo chat. Verifique separadamente renovação e revogação, pois esta prova não solicita offline_access. A prova não testa o SDK Expo, o BFF do Next.js ou a persistência em PostgreSQL.

## Diagnóstico de login e logout

O validador tolera até cinco segundos de adiantamento na emissão (iat). A expiração (exp) e o início de validade (nbf) continuam estritos. O teste de regressão reproduz a recusa anterior com três segundos de diferença. Essa diferença foi observada entre a máquina e o servidor, mas a causa dos dois erros iniciais não ficou registrada.

A prova distingue falha de autorização, troca de código, indisponibilidade de chaves e rejeição do token sem expor dados do provedor. Apenas /result utiliza Referrer-Policy same-origin para o POST local de logout. O callback continua com no-referrer. O servidor recusa origens ausentes, nulas ou externas e sessões expiradas ou com falha. Reiniciar o processo invalida a sessão de teste local.

## Prova de renovação, revogação e expiração

Use uma conta descartável no cliente FitHub Mobile de desenvolvimento. A revogação pode afetar o grant de renovação dessa conta e desse cliente. O modo padrão da prova continua solicitando somente openid.

1. Com autorização para alterar a API Dev, registrar o estado original. Para esta prova, o acesso offline foi temporariamente habilitado, com os prazos máximo e implícito/híbrido de access token em 120 segundos.
2. Em backend, iniciar `uv run --locked --env-file .env python auth_probe.py --token-lifecycle` e abrir `http://127.0.0.1:8765/login`. Autorizar usando a conta de teste. O Auth0 recebe openid e offline_access.
3. Confirmar que o backend aceitou o token renovado para a mesma identidade. A prova revoga o refresh token vigente, incluindo o substituto quando há rotação, e espera invalid_grant na próxima tentativa de renovação.
4. Na página de resultado, aguardar a expiração indicada e recarregar na mesma aba. Conferir se o validador do backend respondeu 401. Os tokens ficam em memória durante a prova. Encerrar a sessão e o processo após a verificação.
5. Restaurar a configuração anterior da FitHub API Dev. Desligar o acesso offline e restaurar 86400 segundos para o prazo máximo e 7200 para o implícito/híbrido. Confirmar as configurações após salvar.

## Prova Next.js da T02

O projeto em `spikes/next-auth0` verifica a sessão web e a consulta privada ao perfil. Ele usa o SDK oficial com App Router e Proxy do Next.js 16. O segredo do cliente e a chave de sessão pertencem a `.env.local`. O navegador recebe a sessão em cookie criptografado do SDK. A prova usa o armazenamento padrão sem configurar sessionStore. A leitura do access token e a chamada tipada a `GET /api/v1/me` ficam no servidor Next.js.

- FitHub Web → URLs no Auth0. Callback `http://127.0.0.1:3000/auth/callback` e retorno de logout `http://127.0.0.1:3000/`.
- Preencher `.env.local` com base em `.env.example`. `AUTH0_DOMAIN` é o hostname do tenant e `AUTH0_CLIENT_ID` é o ID do FitHub Web. Copiar `AUTH0_CLIENT_SECRET` do painel diretamente para o arquivo local. Gerar `AUTH0_SECRET` aleatório de 32 bytes representado em hexadecimal. Manter `APP_BASE_URL` e os endereços cadastrados com o mesmo host e porta.
- Iniciar o FastAPI com `backend/.env` e um PostgreSQL local migrado, conforme o README. Em `spikes/next-auth0`, executar `pnpm install --frozen-lockfile` e `pnpm dev`. Abrir `http://127.0.0.1:3000/identity`, entrar com a conta de teste e conferir a volta à página protegida. A API retorna 200 se existe perfil interno ou 404 PROFILE_NOT_FOUND se o token foi aceito e ainda falta o perfil.
- Para revisar a prova, executar `pnpm generate:api`, conferir o arquivo gerado, e rodar `pnpm typecheck`, `pnpm build` e `pnpm test`. A verificação automatizada cobre a página inicial, o redirecionamento anônimo e a ausência do endpoint de token no navegador. Login real e logout são verificados separadamente.

## Prova Expo da T02

O aplicativo isolado de desenvolvimento em `spikes/expo-auth0` usa [react-native-auth0](https://github.com/auth0/react-native-auth0) com Universal Login e PKCE. Consulta GET /api/v1/me e permite preencher a bio de teste via PATCH no ambiente local. Não persiste o token, não cria perfil e não restaura sessão ao reiniciar. O botão de saída solicita o encerramento da sessão no navegador. A restauração pelos clientes finais fica para T03.

1. Preparar `.env.local` conforme `.env.example`. Usar o hostname do emissor sem protocolo, o ID do FitHub Mobile e a audiência da API. Todas as variáveis EXPO_PUBLIC são visíveis no aplicativo. Nunca fornecer segredo.
2. Antes do teste real, adicionar o retorno exato da plataforma a Allowed Callback URLs e Allowed Logout URLs no cliente Native de desenvolvimento. Substituir DOMAIN pelo hostname em minúsculas. Preservar os retornos existentes. Recompilar ao mudar o domínio ou identificador.
   - iOS — `test.fithub.identity.auth0://DOMAIN/ios/test.fithub.identity/callback`
   - Android — `test.fithub.identity.auth0://DOMAIN/android/test.fithub.identity/callback`
3. Usar o FastAPI de desenvolvimento com banco migrado. O endereço padrão é o loopback na porta 8000. No Android usar `adb reverse tcp:8000 tcp:8000` e `pnpm android` com JDK e SDK Android instalados. No simulador iOS usar `pnpm exec expo run:ios` em Mac com Xcode e API no mesmo Mac.
4. No iPhone físico, definir EXPO_PUBLIC_API_ORIGIN com a origem HTTPS confiável da API de teste acessível ao aparelho, sem caminho ou barra final. O loopback aponta para o telefone. Executar `pnpm exec expo run:ios --device` com assinatura configurada no Mac. O Expo Go não contém o SDK nativo. Uma compilação EAS para aparelho exige conta Apple Developer paga e autorização prévia para envio externo.
5. Confirmar o retorno do login e a resposta 200 ou 404 PROFILE_NOT_FOUND. Cancelar o logout e tentar de novo, confirmar o retorno à tela inicial e repetir o login. Registrar só resultados, sem dados da conta. A exportação e o prebuild não validam a autenticação no aparelho.

Em 24/12/2026 o painel do Auth0 confirmou a inclusão do retorno Android acima nos dois campos do FitHub Mobile de desenvolvimento, com o domínio real do tenant. Os retornos da prova Python foram preservados. O retorno iOS continua pendente.

### Resultado no Android · 24/12/2026

O login real pelo SDK no emulador Android 15 voltou ao aplicativo. A mensagem de token aceito sem perfil corresponde exclusivamente a HTTP 404 com código PROFILE_NOT_FOUND na consulta autenticada a GET /api/v1/me. A prova não cria perfil.

O logout retornou ao aplicativo com “Sessão encerrada”. Uma nova tentativa abriu o formulário do Auth0 sem autenticação automática. O cancelamento dessa segunda entrada devolveu a tela anônima com a opção de tentar novamente. O logout foi direto, sem oportunidade de cancelar a saída. O cancelamento do login e o cancelamento do logout são cenários distintos.

## Matriz de aceite da T02 · 29/12/2026

**Aceita no escopo de desenvolvimento.** Com uma identidade real do Auth0, o cadastro repetido na web e a consulta no Android retornaram o mesmo UUID. A edição da bio no Android apareceu na web após nova consulta. Uma segunda identidade real recebeu 404 antes do cadastro e um UUID próprio após a criação. A nova leitura no Android preservou o perfil original.

| Requisito | Evidência disponível | O que falta demonstrar |
|---|---|---|
| RF-001 · cadastro | Cadastro no provedor relatado pelo responsável. Com PostgreSQL e tokens locais, a API cria um perfil privado, aceita a repetição idempotente e recusa duplicação. | RN-45 implementada no FastAPI com Action ativa em Dev. Provas web com alias e Google e renovação via Python com a Action concluídas. Validar renovação automática nos clientes finais em T03. |
| RF-002 · sessão | Next.js e Expo Android retornaram do login, consultaram a API e voltaram a exigir credenciais após logout. A prova Python validou renovação, recusa após revogação e 401 após expiração. Após as correções, encerrar uma sessão web preservou as renovações do outro navegador e do Android. | Na T03, testar restauração após reinício, falha de renovação e limpeza de estado na troca de conta. Na T07, incluir operações locais pendentes. |
| RF-003 · recuperação | Entrega, troca de senha, login com a nova senha, recusa de reutilização e resposta genérica para endereço desconhecido registrados. | [Expiração confirmada](#expiração-do-link-de-recuperação). Critério atendido. |
| RF-004 · perfil | A API persistiu os cinco campos editáveis, preservou o perfil após repetição do cadastro e rejeitou alterações inválidas. | Bio validada com sessão real. Validar as telas na T03, avatar com mídia e projeção pública na T09. |
| RF-005 · privacidade | Com sessão real da segunda conta, PATCH /api/v1/me com o id da primeira devolveu 422 INVALID_FIELD para id e Cache-Control no-store. Ambos os perfis permaneceram intactos. Testes locais cobrem contas desativadas. | Validar planos, rascunhos, mídia e sessões quando cada recurso existir. |

**Evidências rastreáveis.** Os testes de [perfil](../backend/tests/test_identity.py) e da [prova de identidade](../backend/tests/test_auth_probe.py) complementam os registros manuais no [histórico da T02](TASKS.md). Consultar 985bf1d para o ciclo de tokens, 2c8ef75 para a web, a1dd4fa para Android e 31a5531 para o perfil entre clientes. O teste de isolamento de perfil é evidência parcial do padrão de autorização. AT-01 exige também um plano privado e sua mídia.

### Roteiro de integração

1. Usar banco descartável migrado e contas de teste dedicadas. Usar o Next.js em http://127.0.0.1:3000 e a API em http://127.0.0.1:8000. No Android, deixar EXPO_PUBLIC_API_ORIGIN vazio e usar adb reverse conforme o README.
2. Na web, entrar em /identity e selecionar “Criar perfil de teste e repetir cadastro”. O servidor envia dois POST com os mesmos dados fictícios e a mesma chave e compara os UUIDs. No Android, entrar com a mesma identidade, conferir o UUID e selecionar “Preencher bio de teste” com a bio vazia. Na web, usar “Consultar novamente” e conferir a bio. Não publicar os identificadores.
3. Com a identidade B, confirmar ausência de acesso ao perfil A, criar um perfil distinto e repetir as tentativas de troca de titular. Conferir que A não mudou. Registrar apenas resultados e códigos de resposta.
4. Em prova separada, comparar a aceitação do mesmo access token antes e depois de encerrar a sessão e após o vencimento. Manter o token apenas em memória no processo isolado. A prova anterior esperou a expiração antes de sair e não mediu esse intervalo.

### Repetir a prova de titularidade do perfil

Use apenas dois perfis fictícios privados em banco descartável, com bio vazia no segundo. Registre o estado de ambos localmente. Entre na web em 127.0.0.1:3000 com a segunda conta. Em spikes/next-auth0 defina PROBE_FIRST_PROFILE e PROBE_SECOND_PROFILE com os UUIDs correspondentes apenas no ambiente do processo e FITHUB_API_URL=http://127.0.0.1:8000. Execute `pnpm dev --port 3012` e abra http://127.0.0.1:3012/isolation no mesmo navegador.

Acione a verificação e observe o retorno após o envio. O servidor confere a segunda conta, envia o id da primeira junto com uma bio fictícia e relê o segundo perfil. Confira também no PostgreSQL se os dois registros completos continuam iguais. Encerre o servidor temporário. A página retorna 404 no build de produção.

### RF-002 · duração do acesso após logout web

Com autorização, os dois prazos da API Dev foram temporariamente reduzidos de 86400 e 7200 para 120 segundos. Após emitir o token, os valores originais foram restaurados e conferidos no painel recarregado.

Para repetir, use um perfil fictício no banco descartável e um login novo no Next.js. Em processo local temporário, mantenha o access token somente em memória. Confirme HTTP 200 em GET /api/v1/me e marque o instante imediatamente anterior ao redirecionamento para /auth/logout. Confira o retorno à página inicial e a ausência de sessão no SDK. Reutilize o mesmo token sem renovação em leituras sem cache a cada 2 s, reduzindo o intervalo para 250 ms nos últimos 3 s. Pare no primeiro 401 e descarte o token. Registre apenas tempos e códigos.

| Evento | Tempo desde o início da saída |
| --- | ---: |
| Sessão web já ausente na primeira conferência | 7,396 s |
| Último HTTP 200 | 109,024 s |
| Expiração prevista pelo SDK | 109,160 s |
| Primeiro HTTP 401 | 109,287 s |

O fim da sessão ocorreu entre o início da saída e a primeira conferência. O token continuou aceito por pelo menos 101,628 s após a ausência confirmada da sessão. O intervalo entre a última aceitação e a primeira recusa limita a precisão da prova. A janela medida vale para esse token de teste. O prazo normal de 24 horas não foi cronometrado.

Para RF-002, distinguir o encerramento da sessão no cliente da invalidação de uma cópia do token. A [proposta do ADR-007](DECISIONS.md) combina tokens curtos e consulta de estado por sessão para bloquear imediatamente um dispositivo. Essa consulta exige estado compartilhado. Desativar a conta inteira afetaria os outros dispositivos.

### RF-001 · histórico anterior à RN-45

Na conexão de senha do tenant Dev, o atributo e-mail aparece como obrigatório no cadastro e com verificação ativa. Os modelos de link e código estão habilitados. Isso não comprova qual mensagem foi entregue nem que o login exige confirmação. O fluxo Post Login estava vazio. Antes do novo cadastro, os filtros avançados email_verified:true e email_verified:false retornaram duas e zero contas, respectivamente.

Prova local com as fixtures de tests/test_identity.py e banco fithub_test. Para cada cliente simulado (web e nativo), geramos três identidades sintéticas com email_verified verdadeiro, falso ou ausente, mantendo válidas as demais claims. Nos seis casos, POST, GET e PATCH em /api/v1/me retornaram 201, 200 e 200 com o mesmo ID por cenário. A transação foi revertida e os registros originais foram comparados. O FastAPI usa emissor e subject e não exige essa claim. O teste não demonstra que o Auth0 emite tokens para contas não verificadas.

Proposta para RF-001, sujeita à decisão de produto. Exigir confirmação antes de emitir acesso ao perfil para contas de senha via [Action de pós-login](https://support.auth0.com/center/s/article/implement-email-verification-to-prevent-access-with-unverified-emails-in-auth0), incluindo renovação. Oferecer orientação de reenvio sem revelar contas. Definir os provedores sociais confiáveis e o tratamento de sinal ausente. Se o FastAPI também exigir essa condição, primeiro garantir uma claim assinada no access token da API para ambos os clientes. Preservar o vínculo por emissor e subject sem unir contas pelo endereço.

Para validar de ponta a ponta, cadastrar uma conta descartável com endereço controlado, tentar consultar o perfil antes de confirmar, confirmar o e-mail e repetir com login novo. Distinguir 404 de perfil inexistente após autenticação de uma recusa de acesso. Não usar o link de recuperação reservado para esta prova.

**Prova real antes da confirmação.** O titular relatou o recebimento do e-mail. O filtro email_verified:false retornou uma única conta de senha com alias e login registrado. A sessão web exibiu o resultado de GET /api/v1/me duas vezes, com HTTP 404 PROFILE_NOT_FOUND. A API aceitou o token e procurou o perfil. A ausência de perfil foi mantida para comparar após confirmar o endereço e entrar novamente. Criação e edição com essa conta real não foram testadas.

**Prova real após a confirmação.** Após confirmar o endereço e entrar novamente, o mesmo cadastro apareceu em email_verified:true com mais de um login. O filtro email_verified:false não retornou contas. A tela inicial da sessão e a nova consulta a GET /api/v1/me mostraram 404 PROFILE_NOT_FOUND. A autenticação e a consulta ao próprio perfil funcionaram nos dois estados. A verificação do endereço não criou um perfil automaticamente. A prova real não avaliou escrita nem inspecionou claims do token.

### RF-001 · política atual de confirmação obrigatória

A Action FitHub Verified Email Dev está vinculada ao Post Login. Ela usa o estado de verificação do Auth0 para definir uma [claim personalizada](https://auth0.com/docs/secure/tokens/json-web-tokens/create-custom-claims) somente no access token da API Dev. Não acrescenta o endereço. A decisão de acesso cabe ao FastAPI. Um usuário autenticado pode receber 403. Para diagnóstico, se a conta já estiver confirmada, repetir o login e conferir o vínculo e a audiência da Action sem registrar o token.

Para testar, cadastrar um alias novo e observar a orientação de confirmação sem botão de cadastro do perfil. Confirmar o endereço, sair e entrar novamente. Para um perfil ainda inexistente, esperar 404 PROFILE_NOT_FOUND e a opção de cadastro. Com Google verificado e perfil existente, esperar 200. Conferir também a renovação antes de produção. O token reflete o estado na emissão.

**Resultado da prova web da RN-45.** Antes da confirmação, a tela exibiu a orientação correspondente a 403 EMAIL_VERIFICATION_REQUIRED. Depois que o titular confirmou o endereço do novo alias, GET /api/v1/me passou a retornar 404 PROFILE_NOT_FOUND. O botão de criação permaneceu habilitado após recarregar a página. O 404 indica que a API autorizou a consulta e encontrou a conta ainda sem perfil.

**Google após a ativação da RN-45.** Após encerrar a sessão do alias, a entrada pelo Google no FitHub Web exibiu o perfil existente. A recarga mostrou os mesmos dados. O cliente exibe esse perfil quando GET /api/v1/me retorna 200 com identificador. A confirmação do provedor foi suficiente para acessar o perfil.

**Renovação real após a RN-45.** Com a Action ativa, a prova Python usou o cliente FitHub Mobile de desenvolvimento e a sessão Google. Para repetir a comparação adicional, consultar GET /api/v1/me no FastAPI local com o token inicial antes da troca e com o token renovado após a validação, comparando os IDs em memória. Ambas as leituras retornaram 200 e o mesmo ID. O validador exigiu confirmação assinada e conferiu o mesmo emissor e titular. Após a revogação do refresh token, nova tentativa retornou invalid_grant.

O teste usou acesso offline temporário com os prazos originais de 86400 e 7200 segundos. O painel recarregado confirmou a restauração do acesso offline para desligado. Logout concluído e processo encerrado. A comparação de perfis foi uma instrumentação temporária local. O roteiro de 120 segundos acima cobre a expiração em outra execução.

**Android após a RN-45.** No FitHub35 (Android 15), a conta verificada com perfil existente recebeu 200. Para o novo cadastro, o app pediu a confirmação do endereço (403 EMAIL_VERIFICATION_REQUIRED). Após a confirmação relatada pelo titular, a tela exibiu Token aceito e 404 PROFILE_NOT_FOUND. Consultar novamente reproduziu a mensagem em cada etapa. A API autorizou a leitura e o perfil segue por criar.

### RF-002 · renovação web de 27/12/2026

Com f1c232e e a política de 600 segundos, a consulta do perfil em 127.0.0.1:3000 funcionou antes das 03h35 UTC. Após 03h45min27s UTC, recarregar a página e consultar novamente retornou o mesmo perfil sem redirecionar ao login. O backend rejeita tokens expirados e limita a duração a 600 segundos. O resultado evidencia renovação automática. A comparação se limitou ao identificador do perfil exibido. Ainda é preciso testar a saída com os demais clientes ativos.

### RF-002 · isolamento real em três sessões em 27/12/2026

Com a versão f1c232e, duas sessões web em navegadores independentes e uma no emulador Android FitHub35 consultaram o mesmo perfil privado. Às 03h49 UTC, a saída pelo navegador integrado voltou à página inicial. A próxima tentativa de abrir o perfil levou ao login do Auth0. A contagem de revoked_sessions em fithub_test passou de zero a um.

O Brave e o Android consultaram o mesmo perfil logo após a saída e novamente depois das 04h00 UTC, sem solicitar login. O intervalo excedeu os 600 segundos de validade máxima. A prova confirma que os demais acessos sobreviveram à saída e puderam renovar. A recusa direta de JWTs da sessão revogada é coberta por test_individual_logout com tokens de teste. Não houve captura ou reapresentação de credenciais reais nem corrida induzida contra o provedor.

### RF-002 · saída Android com API indisponível em 27/12/2026

Na prova f1c232e, o emulador FitHub35 consultou o perfil com sucesso. Removemos apenas o encaminhamento ADB da porta 8000 e confirmamos a recusa de conexão. Metro e internet permaneceram disponíveis. Ao encerrar a sessão, o perfil desapareceu durante a espera. O aplicativo exibiu “Sessão local encerrada. Saída remota não confirmada.” e habilitou a entrada. O Brave continuou consultando o mesmo perfil.

Restauramos o encaminhamento e o emulador recebeu HTTP 200 de /health. O aplicativo permaneceu desconectado. A contagem em revoked_sessions ficou em um antes e depois da prova. A API não recebeu a saída e não bloqueou essa sessão. Um token de acesso já emitido pode continuar válido até expirar. Não medimos a revogação no Auth0 nem simulamos interrupção total da internet.

### RF-005 · troca de conta no Android em 27/12/2026

Após a saída online da conta com perfil, a nova entrada no mesmo emulador mostrou token aceito e ausência de perfil. Consultar novamente manteve esse resultado. O cliente só apresenta essa mensagem para HTTP 404 com código PROFILE_NOT_FOUND. O identificador, o nome de usuário e a bio anteriores não apareceram. No Brave, recarregar a página e repetir a consulta preservou o identificador do perfil original.

A prova cobre a troca de uma conta com perfil para outra sem perfil. Não criamos nem editamos perfis. A comparação visual entre dois perfis preenchidos no mesmo aparelho permanece fora desta execução.

### RF-005 · dois perfis cadastrados no Android em 28/12/2026

No mesmo emulador FitHub35, a conta de e-mail e senha exibiu a bio de teste preenchida. Uma nova consulta confirmou o perfil. Ao sair, os dados desapareceram durante a espera e o aplicativo confirmou o encerramento. Após a entrada pelo Google, o aplicativo exibiu outro identificador, outro nome de usuário e a bio vazia. A consulta seguinte manteve o segundo perfil sem exibir os dados do primeiro.

A conferência agregada no PostgreSQL de teste confirmou dois identificadores e dois nomes de usuário distintos. A conta de senha manteve a bio original e a do Google permaneceu com a bio vazia. O teste cobre a leitura do perfil após a troca de conta. Não houve edição dos perfis pelo aplicativo.

### Expiração do link de recuperação

Em 29/12/2026, o titular apresentou a captura do teste com o link reservado, cuja entrega foi registrada em 23/12 às 23h48, horário de Brasília. O Auth0 exibiu “Link Expired” e orientou solicitar outro e-mail pela tela de login. A tela não ofereceu a troca de senha. O resultado confirma a recusa por expiração, separada da recusa por reutilização já verificada. A validade configurada era de 432000 segundos. A captura não mede o instante exato da expiração. Registramos apenas o resultado, sem anexar a imagem ou o link.

## Clientes da T03 em desenvolvimento

A web local reutiliza o cliente Web e a origem http://127.0.0.1:3000 da prova, com callback em /auth/callback e destino privado /perfil. Execute um servidor por vez nessa porta.

O Expo usa o cliente Mobile com o identificador provisório `test.fithub.mobile`, distinto da prova `test.fithub.identity`. Para Android, acrescentar em **Allowed Callback URLs** e **Allowed Logout URLs** o valor abaixo, substituindo o domínio e preservando as entradas anteriores.

```text
test.fithub.mobile.auth0://<EXPO_PUBLIC_AUTH0_DOMAIN>/android/test.fithub.mobile/callback
```

Em 29/12/2026 o painel do FitHub Mobile em Dev confirmou o salvamento e, após recarregar, exibiu três endereços em cada campo. Permaneceram os retornos locais e os da prova T02, junto ao novo retorno Android. Validar login e saída no emulador. O retorno iOS requer configuração e teste próprios. O bundle JavaScript não comprova integração nativa.

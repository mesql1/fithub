# FitHub

API de planos de musculação. O endpoint `GET /health` e a documentação automática continuam disponíveis sem banco ou credenciais. O perfil privado exige PostgreSQL e um access token do Auth0.

## Segurança

Para comunicar um problema, siga a [política de relato privado](SECURITY.md). Para contribuir, consulte os [controles por etapa](docs/SECURITY.md) e a [lista de verificação](docs/SECURITY_CHECKLIST.md).

## Licença

O código e a documentação próprios deste repositório são distribuídos sob a [licença MIT](LICENSE). Ela permite usar, modificar e redistribuir o software, inclusive comercialmente, sem exigir a publicação das modificações. Inclua o aviso de copyright e o texto da licença em cópias integrais ou em partes substanciais do software. O software é fornecido como está, sem garantias, com a limitação de responsabilidade descrita na licença.

As dependências e os materiais de terceiros seguem suas respectivas licenças. Serviços externos, como o Auth0, seguem seus próprios termos. A licença MIT deste repositório não concede direitos sobre marcas, dados, planos ou mídias de usuários. As regras de visibilidade e cópia de planos no aplicativo estão nas [regras de negócio](docs/BUSINESS_RULES.md).

## Rodar no Windows

Na raiz desta instalação, use o ambiente já preparado.

```powershell
Set-Location backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Em um checkout novo, instale [uv](https://docs.astral.sh/uv/getting-started/installation/) 0.14.0 e execute da raiz em PowerShell. O uv obtém Python 3.12 se necessário. A primeira instalação requer acesso à internet.

```powershell
Set-Location backend
uv sync --locked
uv run --locked uvicorn app.main:app --reload
```

Em outro terminal, confira a resposta.

```powershell
Invoke-WebRequest http://127.0.0.1:8000/health -UseBasicParsing | Select-Object StatusCode, Content
```

Esperado HTTP 200 com `{"status":"ok"}`. Veja [Swagger UI](http://127.0.0.1:8000/docs) e [OpenAPI](http://127.0.0.1:8000/openapi.json). Interrompa com Ctrl+C.

Para personalizar host e porta, copie `.env.example` para `.env` se ainda não existir e inicie com `uv run --locked --env-file .env uvicorn app.main:app --reload`. Mantenha o acesso em loopback. O nome de exibição está em `app/core/config.py`.

## Verificar em backend/

Nesta máquina, caso o uv não esteja no PATH, prepare a sessão a partir da raiz antes de entrar em backend.

```powershell
$env:Path = "$PWD\.tools\bin;$env:Path"
$env:UV_CACHE_DIR = "$PWD\.tools\cache"
$env:UV_PYTHON_INSTALL_DIR = "$PWD\.tools\python"
Set-Location backend
```

Comandos da CI em `backend/` para ambos os ambientes.

```powershell
uv sync --locked
uv run --locked ruff check
uv run --locked ruff format --check
uv run --locked mypy .
uv run --locked python -m pytest -q
```

O Pytest valida o esquema OpenAPI e compara os bytes com `openapi.json`. Após uma mudança intencional de contrato, atualize [API_SPEC](docs/API_SPEC.md), execute `uv run --locked python export_openapi.py`, revise a diferença e repita os testes.

Versões verificadas no Windows incluem Python 3.12.16, FastAPI 0.168.4, Pydantic 2.14.4 e Uvicorn 0.58.0. Consulte `backend/uv.lock` para a resolução completa. A pasta local `.tools/` fica fora do Git.

## Perfis e testes de integração

O Compose da raiz inicia exclusivamente um PostgreSQL 17 descartável, limitado a loopback. O banco fica em memória e perde os dados quando o contêiner para. Use apenas para testes. Com Docker Compose e uv disponíveis em PowerShell, execute na raiz em uma sessão nova.

```powershell
$env:POSTGRES_PASSWORD = [guid]::NewGuid().ToString('N')
docker compose up -d --wait db
$env:DATABASE_URL = "postgresql+psycopg://postgres:$($env:POSTGRES_PASSWORD)@127.0.0.1:55432/fithub_test"
$env:TEST_DATABASE_URL = $env:DATABASE_URL
Set-Location backend
uv sync --locked
uv run --locked alembic upgrade head
uv run --locked alembic check
uv run --locked python -m pytest -q
Set-Location ..
docker compose down
```

Para verificar apenas o ciclo do perfil e o isolamento entre contas, execute `uv run --locked python -m pytest -q tests/test_identity.py -k profile`. Os testes usam o FastAPI com tokens assinados localmente para simular os clientes web e mobile. Cada teste reverte sua transação no PostgreSQL.

Sem `TEST_DATABASE_URL`, Pytest pula os dois testes de integração de perfil. Nunca aponte essa variável para dados reais. Na CI, o banco é novo a cada execução e também passa por `alembic downgrade base` e nova aplicação. O downgrade remove as tabelas.

Para usar um banco de desenvolvimento persistente, defina `DATABASE_URL` em `backend/.env` com o driver `postgresql+psycopg`, configure o [Auth0 de testes](docs/AUTH0.md) e execute em backend:

```powershell
uv run --locked --env-file .env alembic upgrade head
uv run --locked --env-file .env uvicorn app.main:app --reload
```

## Continuidade

Leia [AGENTS.md](AGENTS.md), o [registro de tarefas](docs/TASKS.md) e as [decisões](docs/DECISIONS.md).

## Prova de login da T02

Em backend, com o .env de desenvolvimento configurado e o uv disponível, execute `uv run --locked --env-file .env python auth_probe.py`. Abra [o login local](http://127.0.0.1:8765/login) e siga [o roteiro de identidade](docs/AUTH0.md). Encerre o processo com Ctrl+C.

## Prova Expo da T02

Em `spikes/expo-auth0`, com Node 24 e pnpm 11.25.0, execute `pnpm install --frozen-lockfile`, `pnpm peers check`, `pnpm typecheck`, `pnpm test` e `pnpm bundle`. Os testes usam respostas simuladas e o último comando gera os pacotes JavaScript para Android e iOS. Para entrar pelo SDK, siga o [roteiro mobile](docs/AUTH0.md#prova-expo-da-t02).

### Android no Windows

A prova usa um AVD x86_64 com Google APIs e navegador, JDK 21, SDK 37, Build Tools 37.0.0, NDK 27.1.12297006 e CMake 3.22.1. O nome do AVD é local. No ambiente já preparado, carregue `. F:\FitHubTools\environment.ps1` em cada PowerShell. Em outra máquina configure JAVA_HOME, ANDROID_HOME e PATH conforme a instalação. O script local fica fora do repositório.

Para criar o dispositivo uma única vez, com a imagem API 35 instalada, execute no PowerShell:

```powershell
'no' | avdmanager.bat create avd -n FitHub35 -k 'system-images;android-35;google_apis;x86_64' -d pixel_5
```

Confira a aceleração e inicie o emulador com a porta 5554 livre.

```powershell
emulator.exe -accel-check
emulator.exe -avd FitHub35 -port 5554 -no-snapshot -no-audio -no-boot-anim -camera-back none -camera-front none -gpu auto
```

Com a API de teste em execução, use um segundo PowerShell na pasta `spikes/expo-auth0`. Prefira um checkout com caminho curto. A configuração hoisted do pnpm evita caminhos aninhados que excederam o limite do Ninja. Confira o serial com `adb.exe devices` antes de executar os comandos.

```powershell
pnpm install --frozen-lockfile
pnpm exec expo prebuild --platform android --no-install
adb.exe -s emulator-5554 reverse tcp:8000 tcp:8000
adb.exe -s emulator-5554 reverse tcp:8081 tcp:8081
Push-Location android
$env:NODE_ENV = 'development'
gradle.bat :app:assembleDebug -PreactNativeArchitectures=x86_64 --max-workers=2 --console=plain
Pop-Location
adb.exe -s emulator-5554 install -r android/app/build/outputs/apk/debug/app-debug.apk
pnpm exec expo start --localhost --port 8081 --max-workers 2
```

Abra o app em outro terminal com `adb.exe -s emulator-5554 shell am start -W -n test.fithub.identity/.MainActivity`. Se o Metro responder 403 para 10.0.2.2, use 127.0.0.1:8081 como servidor de depuração. Em uma instalação nova do APK de teste, sem preferências existentes, o comando abaixo cria apenas essa configuração e reinicia o app. Se já houver preferências, use o menu de desenvolvimento para preservar as demais.

```powershell
adb.exe -s emulator-5554 shell am force-stop test.fithub.identity
'<map><string name="debug_http_host">127.0.0.1:8081</string></map>' | adb.exe -s emulator-5554 shell "run-as test.fithub.identity sh -c 'mkdir -p shared_prefs && set -C && cat > shared_prefs/test.fithub.identity_preferences.xml'"
if($LASTEXITCODE){throw 'Preferências existentes preservadas'}
adb.exe -s emulator-5554 shell am start -W -n test.fithub.identity/.MainActivity
```

### Verificação de e-mail da T02

Para acesso ao perfil, siga [a configuração da Action no Auth0 Dev](docs/AUTH0.md#ambiente-de-desenvolvimento) e entre novamente. Para testar a Action localmente, execute `node --test infra/auth0/verified-email.test.mjs` na raiz com Node 24. O endpoint público de saúde continua independente de credenciais.

### Correções de sessão da T02

Com DATABASE_URL apontando para a base local de desenvolvimento, execute em backend `uv run --locked alembic upgrade head`. Use a [configuração de desenvolvimento](docs/AUTH0.md#configuração-vigente-em-27122026). Reinicie a API e os clientes e entre de novo. A prova Next.js usa um único processo. Reiniciá-lo encerra suas sessões locais.

Para repetir as verificações no Windows com dependências instaladas e TEST_DATABASE_URL apontando para fithub_test já migrado, execute a partir da raiz.

```powershell
Set-Location backend
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\ruff.exe check
.\.venv\Scripts\ruff.exe format --check
.\.venv\Scripts\python.exe -m mypy .
Set-Location ..
node --test infra/auth0/verified-email.test.mjs
Set-Location spikes/next-auth0
.\node_modules\.bin\next.cmd build
.\node_modules\.bin\tsc.cmd --noEmit
node --test tests/anonymous.test.mjs
Set-Location ../expo-auth0
.\node_modules\.bin\tsc.cmd --noEmit
node --test lib/profile.test.mjs
Set-Location ../..
```

## Clientes da T03

Use Node 24.24.0 e pnpm 11.25.0 na raiz. As provas em `spikes/` têm instalações independentes. Para validar o workspace sem login, execute na ordem abaixo. O teste HTTP inicia o Next compilado na porta 3011.

```powershell
pnpm install --frozen-lockfile
pnpm peers check
pnpm lint
pnpm format:check
pnpm generate:api
git diff --exit-code -- packages/api-client/src/api.generated.ts
pnpm typecheck
pnpm --filter @fithub/web build
pnpm test
pnpm --filter @fithub/mobile bundle
```

Use `pnpm format` para aplicar a formatação nos clientes e pacotes. O Biome ignora tipos gerados, dependências e saídas nativas. A CI verifica lint e formatação sem modificar arquivos. Após mudar o OpenAPI, regenere também os tipos da prova com `pnpm --dir spikes/next-auth0 generate:api`.

Para usar o perfil, inicie a API configurada com PostgreSQL e Auth0. Crie `apps/web/.env.local` e `apps/mobile/.env.local` a partir dos respectivos `.env.example` caso ainda não existam. Use os clientes distintos descritos em [Auth0](docs/AUTH0.md). O Next precisa do segredo do cliente web e de um AUTH0_SECRET aleatório próprio. Toda variável EXPO_PUBLIC é pública.

- Web em desenvolvimento com `pnpm web` ou, após o build, `pnpm --filter @fithub/web start`. Abra http://127.0.0.1:3000/ e selecione **Acessar meu perfil**. Reiniciar o servidor encerra as sessões locais.
- Android com SDK e emulador ativos, execute `adb reverse tcp:8000 tcp:8000` e `adb reverse tcp:8081 tcp:8081`. Com o domínio já configurado, rode `pnpm --filter @fithub/mobile android`. Para iniciar apenas o Metro nas próximas vezes use `pnpm mobile`. O SDK Auth0 precisa da compilação nativa. Mudanças de domínio exigem regenerar a configuração nativa e recompilar.
- Após entrar, confira o retorno ao perfil privado, salve uma alteração de teste, reabra o cliente e confira a restauração. Saia, reabra e confirme que os dados anteriores ficaram inacessíveis.

No Windows, o plugin local `withShortObjectPaths` configura o CMake para abreviar caminhos de objetos nativos durante o prebuild. Se o projeto Android foi gerado antes desse ajuste, execute `pnpm --filter @fithub/mobile exec expo prebuild --platform android --no-install` com as variáveis locais já configuradas. Preserve alterações nativas manuais antes de regenerar o projeto. Para caminhos de checkout muito profundos, prefira uma pasta mais curta.

Se o emulador tentar acessar o Metro por `10.0.2.2` e exibir “Unable to load script”, confira `adb reverse --list` e `http://127.0.0.1:8081/status`. Com a porta 8081 encaminhada, use `127.0.0.1:8081` como servidor de desenvolvimento no app (preferência Android `debug_http_host`) e reabra o FitHub. O ajuste é local ao APK de depuração.

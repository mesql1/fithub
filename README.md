# FitHub

API de planos de musculação. O endpoint `GET /health` e a documentação automática continuam disponíveis sem banco ou credenciais. O perfil privado exige PostgreSQL e um access token do Auth0.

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

Sem `TEST_DATABASE_URL`, Pytest pula o teste de integração. Nunca aponte essa variável para dados reais. Na CI, o banco é novo a cada execução e também passa por `alembic downgrade base` e nova aplicação. O downgrade remove as tabelas.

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

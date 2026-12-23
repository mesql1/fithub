# FitHub

Base local da API de planos de musculação. A T01 expõe apenas `GET /health` e a documentação automática. Não exige banco, Docker, Auth0 ou credenciais.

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

## Continuidade

Leia [AGENTS.md](AGENTS.md), o [registro de tarefas](docs/TASKS.md) e as [decisões](docs/DECISIONS.md).

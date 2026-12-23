# FitHub | Backlog e passagem de contexto

[ ] aberta, [~] em andamento, [x] aceita com evidência. Registrar bloqueios e trabalho parcial. Caminhos relativos à raiz. Não marcar como feito por existir especificação.

- [x] T01 · Base local. Sem dependências. Criar backend FastAPI, GET /health, teste Pytest, configuração e README para Windows. Exportar OpenAPI e validar schema. CI inicial de lint e testes. Aceite em checkout limpo com HTTP 200 e {"status":"ok"}.
- [ ] T02 · Identidade, após T01. RF-001–005. Testar adapter gerenciado, recuperação, expiração, logout e revogação. Mapear identidade interna no Postgres via Alembic. Isolar simulação local. Evidência AT-01 no perfil. Validar integração Auth0 do ADR-007.
- [ ] T03 · Clientes, após T02. Criar workspace, Next.js e Expo, cliente TS gerado, autenticação, perfil, tokens visuais. Testar rotas privadas e retorno após login. RNF-009/010/014.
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

# FitHub — Arquitetura de software
Versão 0.1 | 2026-12-23 | Baseline proposta
Referências: PRODUCT.md, REQUIREMENTS.md, BUSINESS_RULES.md, DATA_MODEL.md, DECISIONS.md.
Escopo: MVP P0. Não constitui implementação nem prova de desempenho. As decisões de produto prevalecem; conflitos devem ser resolvidos explicitamente.

## 1. Drivers arquiteturais
- Desenvolvedor individual, lançamento incremental, manutenção simples: evitar microserviços, Kubernetes, mensageria distribuída e event sourcing no MVP.
- Aplicativo em uso durante treino: persistência local, retomada e sincronização segura são requisitos centrais.
- Histórico independente da versão atual; publicação e cópia não devem violar privacidade.
- Uma API e um modelo de autorização para web e mobile; lógica de negócio em Python.
- Compartilhar contratos, utilitários e tokens, não forçar compartilhamento dos componentes de interface entre Next.js e React Native.
- Viabilizar módulos sociais e IA posteriormente por APIs internas bem delimitadas, sem implementá-los agora.

## 2. Arquitetura de contexto e implantação
```mermaid
flowchart TB
 W[Next.js Web] -->|HTTPS BFF| A[FastAPI REST]
 M[React Native / Expo] -->|HTTPS bearer| A
 W <--> I[Identidade gerenciada]
 M <--> I
 A -->|validação de identidade| I
 W <--> L1[(IndexedDB)]
 M <--> L2[(SQLite)]
 A --> P[(PostgreSQL)]
 A --> O[(Object storage privado)]
 A --> H[Logs / métricas]
```
BFF = camada Next.js do mesmo projeto que encaminha chamadas web autenticadas, trata sessão/cookies e permite SSR para páginas públicas; não assume regras de domínio, nem acessa banco diretamente. O navegador envia mutações de sessão feitas offline após reconectar. Aplicativo mobile chama FastAPI diretamente. Identidade gerenciada autentica; FastAPI autoriza os recursos. Storage privado, acesso mediado por API após política de autorização. API mantém processos stateless; nenhum estado de sessão de treino exclusivamente em memória. Deploy inicial: processos web e API, banco gerenciado, storage e serviço de identidade; Docker Compose para desenvolvimento com Postgres e storage local, identidade de teste isolada. Preferência por VPS Hostinger com Docker Compose para API e web, sujeita a orçamento e testes. Sem deploy público automático ou compra de serviço.

## 3. Stack e escolha de ferramentas
| Área | Escolha proposta | Motivo |
|---|---|---|
| API | Python, FastAPI, Pydantic v2 | Backend único, contratos tipados e OpenAPI |
| Persistência | PostgreSQL, SQLAlchemy 2, Alembic, psycopg | Restrições, transações, migrations |
| Modelo de concorrência | Endpoints e serviços síncronos para DB no MVP, sessão SQLAlchemy por request, sem misturar bloqueio em coroutine | Menos complexidade; medir necessidade de async |
| Python tooling | pyproject.toml, uv, Ruff, Pytest, type checker mypy | Dependências bloqueadas, qualidade e replicação |
| Web | Next.js App Router, TypeScript strict, Tailwind CSS | Interface responsiva, páginas públicas SSR |
| Mobile | React Native, Expo, Expo Router, TypeScript strict, NativeWind (validar compatibilidade) | Android/iOS com código comum |
| Cliente HTTP | openapi-typescript + openapi-fetch ou gerador equivalente único | Gerar tipos a partir de OpenAPI, evitar DTOs duplicados |
| Estado UI/remoto | TanStack Query + estado local simples; não usar cache como fila durável | Separação de dados remotos e interação |
| Sessão local | expo-sqlite no mobile; IndexedDB no web; adapter TS comum | Gravação transacional local independente de rede |
| Credenciais | Identidade gerenciada compatível com padrão OAuth/OIDC; Auth0 definido pelo titular | Evitar autenticação própria; não delegar domínio à plataforma |
| Storage | API S3-compatible; MinIO ou equivalente local, provedor externo depois | Blob privado, portabilidade |
| Node tooling | pnpm workspace, lockfile; scripts simples | monorepo sem necessidade de Turborepo antecipadamente |
| Testes | Pytest/Postgres real; Vitest; Playwright web; testes de componentes mobile e fluxo em aparelho/emulador | Confiança de regras, contrato, interface e offline |
| Operação | Docker, Compose, GitHub Actions | Ambiente reproduzível e CI |

Fixar versões compatíveis e suportadas usando documentação oficial durante bootstrap. Não escolher major ou SDK por suposição; documentar versões e lockfiles. Não adicionar Redis/Celery sem caso demonstrado. Tarefas assíncronas de exportação/deleção e limpeza devem iniciar com fila persistida no Postgres e worker simples baseado no mesmo código, apenas quando a funcionalidade exigir.

## 4. Estrutura física e modular
```text
fithub/
  AGENTS.md
  README.md
  docs/
  apps/
    web/
    mobile/
  packages/
    api-client/       # tipos gerados + wrapper
    session-core/     # comandos/reducer determinístico, adapter interface
    design-tokens/    # cores, espaçamento, tipografia
    config/           # tsconfig/lint compartilhado se necessário
  backend/
    pyproject.toml
    uv.lock
    app/
      main.py
      core/           # config, errors, logging, DB, identity adapter
      modules/
        identity/
        catalog/
        workouts/
        sessions/
        analytics/
        discovery/
        media/
        moderation/
      integrations/   # adaptadores auth, storage
    migrations/
    tests/
  infra/
  compose.yaml
  pnpm-workspace.yaml
  .github/workflows/
```
Em cada módulo, usar router.py (HTTP, dependências), schemas.py (entrada/saída), service.py (casos de uso, política), models.py (ORM), repository.py (consulta/persistência quando útil), domain.py (regra pura complexa quando útil). Não criar camadas vazias, interfaces genéricas ou repositório abstrato por tabela sem necessidade. ORM não é schema HTTP; não serializar segredos ou relações implicitamente. Dependência router → service → repository/models e ports de integração. Serviços não importam routers de outros módulos. Uma unidade transacional por caso de uso; serviços auxiliares não fazem commit autônomo.

## 5. Módulos e dependências
| Módulo | Dono dos dados/casos de uso | Depende de |
|---|---|---|
| identity | perfil, identidade externa, acesso, solicitação de exportação/exclusão | core/identity adapter |
| catalog | exercícios globais e personalizados, templates estruturais | identity, media |
| workouts | planos, draft, versões/snapshots, visibilidade, cópias e origem | identity, catalog, media |
| sessions | sessão, séries/exercícios executados, operações idempotentes, state machine | identity, workouts (resolver snapshot) |
| analytics | consultas de histórico/frequência/volume | sessions (somente leitura) |
| discovery | exploração, favoritos e links públicos | workouts (read model com política), identity |
| media | upload, leitura protegida, referências e limpeza | identity, core/storage; política fornecida por recurso pai sem ciclo |
| moderation | denúncias e ocultação pública | workouts por serviço, identity |
Sem dependência inversa sessions→analytics. Versionamento/coautoria ficam dentro de workouts; módulo colaboração futuro consome serviços, não precisa existir vazio. Service A chama interfaces públicas pequenas de B; nunca escreve diretamente tabelas de B. Query/read models autorizados podem fazer JOIN para projeção quando necessário, documentar e testar fronteiras de acesso.

## 6. Protocolo de API
Em T01, `GET /health` verifica apenas o processo da API fora do prefixo de domínio (ADR-018).

- REST JSON em /api/v1; IDs UUID opacos; termos e campos em inglês, UI em pt-BR; snake_case no payload.
- OpenAPI produzido por FastAPI e exportado para artefato versionado/geração determinística no CI. Cliente TypeScript gerado não editado à mão. DTOs e responses explícitos. Paginação por cursor estável onde lista cresce; limite máximo definido. Data/hora ISO 8601 UTC; timezone IANA e local_date fixados no início de sessão. Decimais de carga por string JSON, não float; null significa ausência.
- Erro padronizado com code, message segura, details (erros de campo permitidos), request_id; 401 não autenticado, 403 ação proibida quando existência é autorizada, 404 para recurso privado não autorizado, 409 revisão/estado/idempotency conflict, 422 entrada inválida, 429 limite. Não incluir dados privados em erros.
- Controle concorrente de rascunho por revision com atualização condicional; criar versão sob lock do plano e validação revision, transação; sessão via operações sequenciais abaixo. Criação repetível de sessão, fork, publicação e envio de operação recebem identificadores de idempotência com escopo de usuário/ação.
- Definir payloads exatos, rotas e envelopes em API_SPEC.md. Não implementar endpoint amplo de CRUD que contorne serviços.

## 7. Identidade e fronteira de confiança
Proposta: identidade gerenciada (Auth0 exclusivamente como identidade, não backend de negócio). Spike antes de implementar RF-001–003: cadastro/validação, reset, web session, mobile PKCE/deep link, refresh, encerramento/revogação e verificação de assinatura no FastAPI. Se houver incompatibilidade, documentar e consultar o responsável antes de trocar o Auth0. Não implementar hash/senha/token próprio ad hoc.
- FastAPI valida JWT com biblioteca madura/provedor: assinatura, algoritmo permitido, issuer, aud, exp/nbf, subject; JWKS/rotação ou mecanismo oficial conforme provedor. Identidade externa mapeada a UUID interno (issuer, subject únicos); nunca confiar em user_id do corpo. Resolver status da conta e política por recurso em cada operação. Revogação: refresh encerrado; access token de vida curta e tratamento explícito de revogação de sessão/conta com checagem apropriada; logout não promete invalidação instantânea sem mecanismo comprovado.
- Web: sessão via cookies HttpOnly, Secure em produção, SameSite adequado, controles CSRF e origin para escrita via BFF. Evitar token persistido em localStorage. BFF encaminha token validável; API continua responsável por autorização. Mobile: credenciais em storage seguro do SO (ex. SecureStore), sem senha armazenada; tokens não entram na fila SQLite.
- Testes unitários com adapter de identidade isolado; integração usa tokens/servidor de teste explicitamente configurados; produção falha fechada se configuração inválida. Não ter bypass de auth em produção.
- Evitar que logs armazenem PII, tokens, textos de treino privados, payload de sessão. Segredos por variáveis/secret store; .env.example sem valores reais. Limitar autenticação/recuperação/upload/abusos na borda e API.

## 8. Versionamento (decisão principal)
Um plano tem metadados de lifecycle, draft editável (documento JSONB versionado por schema_revision), versões imutáveis e snapshots de execução. Escolha híbrida: conteúdo hierárquico do plano em JSONB validado; registros executados e relações/autorização em tabelas relacionais. IDs de divisão/exercício/série planejados são estáveis no documento. Snapshot copia nomes, parâmetros e referências lógicas de mídia; não resolve história pelo catálogo atual. Versões contêm snapshot imutável e contador sequencial; divulgação é registro separado, revogável, sem mutação de conteúdo. Sessão iniciada de draft cria snapshot privado; execução de versão própria existente referencia snapshot dessa versão. Publicar nova versão valida o draft, resolve mídia, guarda hash canônico auxiliar e promove versão em transação, sem consumir sequência para snapshots privados.
Fork permitido somente de versão pública autorizada no MVP; copiar estrutura para draft próprio com IDs estáveis internos (remapear entradas quando necessário), atribuição e grants de mídia permitidos; exercícios personalizados copiados como definições próprias quando necessários, sem acesso direto à definição privada de origem. Se mídia não puder legalmente ser copiada, omitir explicitamente e informar; não copiar por URL privada. Revogação da origem não retira autorização própria de cópia legítima nem concede leitura futura da origem. Sem Git, diffs ou branches técnicos no MVP.

## 9. Execução offline e sincronização
```mermaid
sequenceDiagram
 participant U as Usuário
 participant C as Cliente
 participant L as Banco local
 participant S as FastAPI
 participant D as PostgreSQL
 U->>C: Iniciar online
 C->>S: Criar sessão (idempotente)
 S->>D: Validar snapshot e sessão única
 S-->>C: Sessão + revision
 C->>L: Persistir réplica e metadados
 U->>C: Marcar série sem rede
 C->>L: Transação: réplica + operação outbox
 L-->>C: commit local
 C-->>U: Salvo localmente / pendente
 Note over C,L: Reinício recarrega réplica e fila
 C->>S: operação idempotente + expected_revision
 S->>D: Lock, validar e aplicar, guardar resultado
 S-->>C: ACK + nova revision
 C->>L: Aplicar ACK e retirar operação confirmada
```
- Online é exigido para iniciar nova sessão; sessão ativa previamente carregada pode ser editada, finalizada ou descartada sem rede. Caso falhe persistir réplica no início, mostrar erro e recuperar sessão do servidor quando possível; não prometer pronta offline.
- Banco local: sessão réplica, revisão confirmada, próximo número local, outbox (op_id gerado uma vez, sessão, usuário, tipo, payload, ordem, base_revision calculada antes de envio e então congelada, tentativas/erro), relógio de descanso (deadline/pausa), confirmação. Escopo segregado por conta; limpar ao logout somente com sincronização confirmada ou descarte explícito informado. Não guardar credenciais nos dados do treino. No web, informar limites do browser/limpeza/armazenamento; pedir armazenamento persistente onde suportado, testar.
- Uma transação local grava atualização otimista e outbox; somente depois confirmar na UI. Nunca depender de cache TanStack Query ou timer de JS para durabilidade.
- Comandos determinísticos: add_set, update_set, remove_set, complete_set (ou update com estado explícito), finish, discard; IDs estáveis; nunca toggle não idempotente sem identidade. Servidor recebe tipo/payload/expected_revision/op_id; dentro de transação bloqueia sessão e verifica dono. Consulta recibo idempotente antes de revision (mesma operação com payload equivalente retorna ACK original; hash diferente retorna conflito). Se novo, valida estado e revision, aplica, incrementa revision, insere recibo e commit atômico. Erro não registra sucesso.
- Cliente envia uma operação por vez por sessão; fixa base revision ao primeiro envio; jamais recalcula após timeout incerto. ACK confirma ID/revisão e projeção; retirar só operação reconhecida e refazer projeção com pendências subsequentes, sem perder edições mais recentes. Retry exponencial com jitter para falha transitória, 401 tenta renovar uma vez; 409 para fila e mantém dados localmente; ação manual: recuperar sessão do servidor e exportar dados pendentes ou descartar explicitamente após confirmação. Não implementar merge ou reabertura automática.
- Persistir instante de início recebido do servidor, timezone/local_date e fim capturado no cliente (validar limites de relógio com tolerância configurada, não silenciosamente trocar o fim por hora da reconexão); duração calculada da diferença. Cronômetro de descanso derivado de deadline/pausa e recuperável, sem depender de execução em background. Operação offline finalizada pendente é visível como tal; métricas oficiais só após ACK.
- Segurança: teste em reinício do processo/dispositivo, falta de espaço, falha de ACK, repetição, operação duplicada com payload alterado, conflito outro aparelho, atualização de auth e logout. Risco residual de perda do armazenamento local antes de sincronizar, comunicar. Política de retenção de recibos deve ser compatível com janela de retomada; recomendação MVP preservar durante vida da sessão e até política de exclusão.

## 10. Mídia, revogação e busca
- Bucket privado mesmo para mídia de plano público. Upload mediado (stream com limites e validação de MIME real/dimensões; imagens sem conteúdo ativo, re-encode e remover EXIF quando viável); registrar owner, objeto e estado pending/ready/deleting. Não aceitar caminhos arbitrários.
- Download via endpoint mediado com contexto explícito (plano/versão/sessão/exercício/perfil), validação de vínculo e autorização atual. Sem URL pública permanente nem redirect para URL assinada reutilizável se exigida revogação imediata. Respostas privadas no-store; projeções públicas que dependem de privacidade não armazenadas em cache compartilhado sem mecanismo de invalidação validado. Não é possível revogar arquivo já baixado por terceiro; política informa isso.
- Grants/links de mídia separados por recurso; fork ganha referência independente quando permitido; remoção de origem não elimina cópia autorizada. Limpeza de órfãos após retenção de referências e job idempotente; storage e DB não compartilham transação, usar pending/ready e reconciliação.
- Limites iniciais propostos: 5 MiB por imagem, JPEG/PNG/WebP raster, 4096x4096 pixels, nome de plano até 120 chars, descrição até 4000, 20 divisões, 40 exercícios por divisão, 30 séries por exercício, 100 itens por página. São limites de recursos e UX, não recomendações de treino. Revisar no API_SPEC. PostgreSQL busca por nome e divisão com normalização de texto e índices conforme query real; não usar Elasticsearch. Consultas públicas filtram estado, divulgação e moderação no SQL e na media policy.

## 11. Verificação, operações e gates
- CI: lint/typecheck Python e TS, unitários, integração com Postgres real e migrations do zero + upgrade; exportar OpenAPI e detectar drift; testes web e testes mobile críticos de session-core e integração local; build web/API e smoke mobile quando ambiente possível. Não alegar teste em iOS sem infraestrutura/aparelho.
- Unitários: regras puras e projeções; integração: transação, concorrência, permissões, índices, idempotência, mídia, histórico. E2E: J01–J05 e AT-01–12 dos requisitos. Medir RNF-007/008 em ambiente declarado. Antes de deploy: backups/restauração (RNF-013), rate limits, secrets, privacidade, moderação, retenção, TLS, health/readiness.
- Logs com request_id/op_id e status, métricas de fila/latência/erros sem payload sensível. Não enviar dados privados de treino para observabilidade de terceiros sem política adequada.
- Desenvolvimento incremental: 1) bootstrap/CI; 2) identidade/spike; 3) catálogo/draft/snapshot; 4) sessão completa online; 5) persistência/recuperação offline; 6) histórico/frequência; 7) publicação/mídia/busca/cópia; 8) exportação/moderação/verificação e release. Incluir segurança e autorização desde primeiro caso. Rever fase e prioridade conforme ROADMAP/TASKS.
- Referências técnicas consultadas: https://docs.expo.dev/versions/latest/sdk/sqlite/ ; https://www.postgresql.org/docs/current/indexes-partial.html ; https://auth0.com/docs/ . Versões e detalhes de integração devem ser confirmados na documentação oficial durante bootstrap.



## Atualização 0.2 · 23/12/2026
FitHub é o nome de trabalho. Existem apps de fitness com esse nome. Validar marca, domínio e identificadores antes do lançamento. Centralizar o nome de exibição em configuração.
Auth0 foi escolhido para autenticação. Em T02 validar clientes separados para Next.js e Expo, API com audience própria, PKCE no mobile sem segredo embutido e validação do token de acesso no FastAPI. O backend decide permissões. Manter T01 executável localmente sem credenciais.
A preferência de hospedagem é uma VPS Hostinger para web e API com Docker Compose. Dimensionamento, banco, mídia, backups e custos serão decididos durante o desenvolvimento antes do deploy. Não contratar nem publicar automaticamente. Resolver demais escolhas conforme a tarefa e registrar no histórico.

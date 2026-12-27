# FitHub — Modelo de dados lógico
Versão 0.1 | 2026-12-23 | Proposta para implementação incremental
Referências: PRODUCT.md, REQUIREMENTS.md, BUSINESS_RULES.md, ARCHITECTURE.md, DECISIONS.md.
Não é DDL final. SQLAlchemy/Alembic concretizam migrations somente por feature. PostgreSQL é fonte oficial. Todos os nomes e IDs abaixo são baseline; registrar mudanças em DECISIONS.md e API_SPEC.

## 1. Estratégia e convenções
- Modelo híbrido: plano/draft/snapshot em JSONB para hierarquia e imutabilidade simples; identidade, sessões, séries realizadas, permissões, mídia, origem e operações em tabelas normalizadas.
- UUID para IDs; timestamptz para instantes (UTC), date para dia local de início, timezone IANA armazenado. Integer não negativo para posições/revisões; valores de carga numeric(12,3) kg (precisão proposta; conversão explícita e arredondamento consistente). Null representa ausência, não zero.
- FK e unique constraints sempre que possível; integridade de JSON validada por Pydantic e serviços, testes transacionais; IDs de elementos embutidos são únicos dentro do documento; não fingir FK para JSON.
- Metadados de auditoria created_at/updated_at quando mutável; conteúdo imutável protegido por código e, quando viável, trigger/permissão do banco (sem bloquear expurgo autorizado). Nenhum dado sensível nos logs.
- Enum lógico/check constraint para status/visibility/kind; documentar mudança por migration. Nomes em inglês snake_case. Posição base 0 e sem duplicação; reordenação atômica, sem depender de ordem de inserção.

## 2. Relações principais
```mermaid
erDiagram
 USERS ||--o{ WORKOUT_PLANS : owns
 USERS ||--o{ EXERCISES : owns
 WORKOUT_PLANS ||--|| WORKOUT_DRAFTS : edits
 WORKOUT_PLANS ||--o{ WORKOUT_SNAPSHOTS : freezes
 WORKOUT_SNAPSHOTS ||--o| WORKOUT_VERSIONS : identifies
 WORKOUT_VERSIONS ||--o| VERSION_DISCLOSURES : discloses
 WORKOUT_VERSIONS o|--o{ PLAN_ORIGINS : origins
 WORKOUT_PLANS ||--o| PLAN_ORIGINS : copies
 USERS ||--o{ WORKOUT_SESSIONS : performs
 WORKOUT_SNAPSHOTS ||--o{ WORKOUT_SESSIONS : referenced
 WORKOUT_SESSIONS ||--o{ SESSION_EXERCISES : contains
 SESSION_EXERCISES ||--o{ SET_LOGS : contains
 WORKOUT_SESSIONS ||--o{ SESSION_OPERATIONS : receipts
 USERS ||--o{ FAVORITES : saves
 WORKOUT_PLANS ||--o{ FAVORITES : saved
 MEDIA_ASSETS ||--o{ SNAPSHOT_MEDIA : attached
 WORKOUT_SNAPSHOTS ||--o{ SNAPSHOT_MEDIA : references
```
Diagrama omite tabelas auxiliares para clareza. Origem pode tornar-se tombstone; referências a exercícios de catálogo em snapshots não são FK obrigatória.

## 3. Identidade e catálogo
T02 · Migration 12ac3f2933c9 cria users e auth_identities. O vínculo guarda registration_key UUID e registration_hash do corpo normalizado para distinguir retries e conflitos. A unicidade é por (issuer, subject), sem associação automática por e-mail. O perfil inicia privado, com kg, UTC e bio vazia. Avatar e campos de auditoria do desenho abaixo continuam previstos para etapas posteriores.

| Tabela | Campos principais | Invariantes |
|---|---|---|
| users | id PK, handle, display_name, bio?, avatar_asset_id?, status(active/deletion_requested/deactivated), profile_public, preferred_unit(kg/lb), timezone, created_at, updated_at | handle normalizado unique; e-mail e credenciais nunca em projeção pública |
| auth_identities | id PK, user_id FK, issuer, subject, created_at | unique(issuer,subject); nunca persistir senha ou refresh token do provedor sem necessidade |
| exercises | id PK, owner_id FK nullable (global se null), name, muscle_group?, description?, media_asset_id?, source?, license?, archived_at?, created_at, updated_at | exercícios globais geridos por operação autorizada; personalizado privado; nome não necessariamente único; catálogo global com procedência; arquivar não altera snapshot |
Templates são fixtures versionadas de estrutura, sem banco obrigatório no MVP. Grupo muscular começa como enum controlado/valor validado em catálogo, com opção não especificado. Não introduzir taxonomy complexa.

## 4. Plano, draft, snapshots e divulgação
Proposta para T04 conforme API_SPEC e AGENTS.md. Incluir em `workout_plans` uma coluna `revision` inteira não negativa para mudanças de ciclo de vida e divulgação. É independente de `workout_drafts.revision`. Validar a concorrência antes da migration.

| Tabela | Campos principais | Constraints |
|---|---|---|
| workout_plans | id PK, owner_id FK, lifecycle(active/archived), visibility(private/public), moderation_state(visible/hidden), current_public_version_id nullable, created_at, updated_at, archived_at? | private por padrão; public exige versão própria divulgada, active e visible; FK composta (plan_id,version_id) ou validação transacional equivalente |
| workout_drafts | plan_id PK/FK, revision int, schema_version int, content jsonb, updated_at | um por plano, revision inicia 0 e incrementa por mutação; tamanho/forma validados |
| workout_snapshots | id PK, plan_id FK, kind(version/session_private), schema_version, content jsonb, content_hash?, created_at | immutable; snapshot privado nunca divulgado; FK ao plano, não apagar com alterações |
| workout_versions | id PK, plan_id FK, snapshot_id FK unique, version_number int, previous_version_id nullable, message?, created_at | unique(plan_id,version_number); snapshot pertence ao mesmo plano e kind=version; sequência >0; versão imutável |
| version_disclosures | version_id PK/FK, disclosed_at, revoked_at? | autorização pública separada do conteúdo; revogar não reescreve snapshot; só owner publica com plano ativo/visível |
| plan_origins | plan_id PK/FK (fork), source_plan_id nullable FK, source_version_id nullable FK, attribution_label nullable, copied_at, origin_state(available/unavailable) | plano não pode apontar a si; origem imediata e versão coerentes enquanto existentes; permitir tombstone em exclusão; nenhum acesso adicional via origem |
| draft_media | plan_id FK, media_id FK, PK(plan_id,media_id) | projeção das referências autorizadas no JSON, atualizada na mesma transação do draft |
| snapshot_media | snapshot_id FK, media_id FK, PK(snapshot_id,media_id) | projeção imutável das referências do snapshot, preserva material necessário |
| favorites | user_id FK, plan_id FK, created_at, PK(user_id,plan_id) | acesso não decorre de favorito; estado indisponível não expõe conteúdo retirado |

Projeções de pesquisa: usar nome/descrição/divisões da versão pública atual, nunca do draft. Pode começar com query JSONB/colunas derivadas transacionais; normalização/índice conforme análise de desempenho. Em leitura autorizada de versão, verificar que plano é público, não arquivado/moderado, disclosure não revogado (ou proprietário). Ao privatizar, revogar todas as divulgações publicamente acessíveis e limpar ponteiro; republicar explicitamente. Arquivar idem. Versão privada e snapshot de execução continuam para titular. Arquivado pode ter session inicial já existente concluída.

### Shape do documento (exemplo ilustrativo, UUIDs abreviados como marcadores; payload real usa UUIDs)
```json
{
  "schema_version": 1,
  "name": "Plano A/B",
  "description": "",
  "image_asset_id": null,
  "template_key": "custom",
  "divisions": [
    {
      "id": "<division-uuid>",
      "name": "A",
      "position": 0,
      "exercises": [
        {
          "id": "<planned-entry-uuid>",
          "exercise_id": "<catalog-or-custom-uuid>",
          "exercise_name": "Exercício exemplo",
          "muscle_group": null,
          "exercise_description": null,
          "media_asset_id": null,
          "position": 0,
          "notes": "",
          "rest_seconds": null,
          "sets": [
            {
              "id": "<planned-set-uuid>",
              "position": 0,
              "reps_min": 8,
              "reps_max": 12,
              "target_load_kg": null
            }
          ]
        }
      ]
    }
  ]
}
```
Array explícito de séries planejadas permite alvos diferentes por série e referência estável; builder pode criar N séries iguais sem exigir preenchimento repetido. rep min=max significa alvo único. Rascunhos podem estar incompletos (inclusive sets vazios); publicar ou iniciar valida divisão utilizável e conteúdo necessário, valores/ordens/limites. Ao resolver conteúdo de catálogo para snapshot, verificar acesso e materializar nome, descrição e mídia permitida. Histórico não consulta metadados atuais para representar estado antigo. IDs embutidos são escopados ao plano/documento e podem ser mantidos entre versões; fork remapeia entradas se necessário e cria/copia definições próprias de exercícios personalizados para não vincular a privados de origem. Versão e snapshot têm schema_version; alteração de formato requer leitor compatível/migration explícita, não atualização destrutiva da história.

## 5. Sessões, execução e idempotência
| Tabela | Campos principais | Constraints |
|---|---|---|
| workout_sessions | id PK (UUID estável), user_id FK, plan_id FK, snapshot_id FK, division_id (embedded UUID), status(in_progress/completed/discarded), revision int, started_at, started_timezone, started_local_date, ended_at?, created_at, updated_at | snapshot pertence a plano e divisão existe; acesso proprietário; unique parcial user_id WHERE status='in_progress'; terminal exige ended_at >= started_at; completed exige >=1 set concluído (serviço transacional) |
| session_exercises | id PK, session_id FK, planned_entry_id UUID, exercise_id nullable FK, exercise_name, muscle_group?, planned_position, execution_position, created_at | unique(session_id,planned_entry_id); unique(session_id,execution_position); referência embutida validada; exercise_id pode ficar null por remoção, histórico preserva snapshot/nome |
| set_logs | id PK (UUID cliente/servidor consistente), session_exercise_id FK, planned_set_id nullable UUID, position int, completed bool, reps nullable int, load_kg nullable numeric(12,3), input_unit nullable(kg/lb), completed_at?, created_at, updated_at | unique(session_exercise_id,position), unique(session_exercise_id,planned_set_id) para não null; reps >0 quando preenchido, load >=0, completed exige reps e completed_at; desmarcar remove completed_at mantendo entrada; set extra planned_set_id null |
| session_operations | session_id FK, op_id UUID, user_id FK, expected_revision, applied_revision, command_type, request_hash, ack_json (mínimo necessário), applied_at, PK(session_id,op_id) | unique(session_id,applied_revision); recibo e mutação gravados atomicamente; mesmo op_id mesmo payload/expected retorna ACK antigo, alteração conflito; nunca logar payload privado |
| idempotency_keys | user_id FK, action, key UUID, request_hash, resource_id?, response_code, result_json, created_at, PK(user_id,action,key) | para criação/publicação/fork; autorização atual reavaliada antes de retornar dados do recibo; retenção explícita |

Snapshot preserva prescrição inteira; na criação da sessão, materializar exercícios e uma linha set_logs incompleta por série planejada, com valores realizados inicialmente nulos. Adicionar série cria UUID novo e posição; remover linha de sessão ativa mantém snapshot, IDs restantes estáveis. Reordenar exercícios/substituir fora do MVP. Completude calculada pelos registros ativos e prescrição exibida separadamente. Após finalizar, serviço rejeita qualquer mutação, exceto expurgo autorizado de dados. Correções pós-conclusão são P1. Use lock por sessão, revision e constraints antes do commit; em concorrência de início, unique parcial impede duas ativas mesmo após corrida.
Exemplo de índice pretendido: CREATE UNIQUE INDEX ix_one_active_session ON workout_sessions (user_id) WHERE status = 'in_progress'; usar Alembic migration, não executar SQL manual em produção.
Duração = ended_at - started_at (sem descontar descanso); dia histórico = started_local_date fixo validado com timezone do início. ended_at offline enviado pelo cliente sujeito a tolerância e validação.

## 6. Mídia, privacidade, operação
| Tabela | Campos principais | Constraints |
|---|---|---|
| media_assets | id PK, owner_id FK nullable conforme política de retenção, storage_key unique, mime_type, size_bytes, sha256?, width?, height?, status(pending/ready/deleting), created_at | objeto privado; só ready vinculável; não usar nome original como caminho; mídia não concede acesso por ID |
| media_grants | media_id FK, grantee_user_id FK, grant_kind, granted_at, PK(media_id,grantee_user_id,grant_kind) | permite vincular em cópia quando licença/autorização válida; acesso de leitura sempre mediado pelo contexto do recurso; concessão independente da origem se cópia legítima |
| content_reports | id PK, reporter_id FK, plan_id FK, version_id nullable, reason, status(open/resolved/dismissed), created_at, resolved_at?, moderated_by? | denúncia a conteúdo público autorizado no ato; leitura operacional restrita; ocultação registrada |
| moderation_events | id PK, actor_id FK, plan_id FK, action, reason, created_at | log operacional restrito, não expõe dados de sessão |
| data_requests | id PK, user_id FK, kind(export/delete), status, created_at, completed_at?, result_asset_id? | titular controla solicitação; exportação privada, prazo/retention a definir; não apagar dados de outro usuário |
| jobs | id PK, type, target_id, status, attempts, next_attempt_at, lease_until?, created_at, updated_at | apenas ao introduzir tarefas duráveis; execução idempotente, claim transacional, recuperação após falha; sem broker no MVP |
Rolagem de retenção/exclusão definida antes de release: conservar referências necessárias conforme política aplicável, permitir anonimização/tombstone de origem sem expor perfil retirado, eliminar dados pessoais e arquivos conforme processo autorizado. Não configurar ON DELETE CASCADE em cadeia entre usuários/planos/forks/histórico. Draft children privados sem histórico podem ter cascade explícito. Revisar todas as FKs e plano de expurgo em migration. Objeto não é removido se ainda autorizado/referenciado (salvo política de abuso/remoção aplicável); objetivo é não expor nem apagar inadvertidamente conteúdo de terceiros.

## 7. Modelo local da sessão (SQLite / IndexedDB)
- local_sessions: account_id + session_id (chave composta), server_revision, server_state_json (última confirmada), optimistic_state_json (projeção das pendências), next_local_order, sync_status, rest_state_json, updated_at.
- outbox_operations: account_id, session_id, op_id, local_order, command_type, payload, frozen_expected_revision nullable até primeiro envio, attempts, last_error_code?, created_at; unique(account_id,session_id,local_order), unique(account_id,session_id,op_id).
- Em transação atualizar projeção e outbox antes de confirmar; base_revision congelada na primeira tentativa e nunca alterada após timeout; ao ACK atualizar estado confirmado, remover apenas op reconhecida e reaplicar pendentes localmente. Persistir estado de descanso e fuso; não duplicar contagem da sessão pendente.
- Usar adapter idêntico de interface em mobile/web, migrações locais por schema version, testes de falha/restart. Isolamento por conta; não persistir credenciais com sessão; risco de limpeza da base local antes de sincronização deve ser comunicado.

## 8. Índices e histórico
- users(handle normalized), identities(issuer,subject), exercises(owner_id,name normalized), workout_plans(owner_id,lifecycle), workout_plans(visibility,lifecycle,moderation_state), workout_versions(plan_id,version_number DESC), snapshots(plan_id,kind), session_id/revision, sessions(user_id,status,started_at DESC), sessions(user_id,started_local_date,status), session_exercises(exercise_id,session_id), set_logs(session_exercise_id,position), favorites(user_id,created_at DESC), media references(media_id), jobs(status,next_attempt_at).
- PK/unique já criam índices; evitar redundância; medir explain/queries reais e documentar adicionais.
- Analytics sem tabelas agregadas no MVP: frequência COUNT de sessões completas e válidas; dias COUNT DISTINCT started_local_date; séries/volume join set_logs concluídas apenas em sessões completas; manter ausência de carga distinguível. Para últimos registros, encontrar session_exercises do usuário em sessão completa, ordenar início DESC e ID tie-break; exercício identidade correspondente, sem misturar nomes semelhantes.

## 9. Plano de migrations e testes
1. users/auth_identities; 2. media/catalog/plans/drafts; 3. snapshots/versions/disclosure/origins (partes necessárias a sessões já na Fase A); 4. sessões/exercícios/logs/recibos; 5. favoritos/queries públicas; 6. denúncias/data requests/jobs conforme feature. Cada migration pequena, reversibilidade segura quando possível, teste upgrade desde banco vazio e versão anterior.
- Verificar concorrência de sessão única, publicação, idempotência, snapshots imutáveis, privacidade por projeção/mídia, fork/remapeamento, exclusão sem cascata cruzada, Decimal, data/fuso histórico, restart local e conflito.
- Colunas/limites e política de FK em detalhes serão refinados junto do API_SPEC e do primeiro caso de uso. Não criar modelos futuros (pull requests, feed, agentes) prematuramente.

### T02 · revogação por login

Migração c6ee4232f813. A chave primária de revoked_sessions combina session_id UUID v4 aleatório e client do azp validado. Um único emissor configurado. A sessão pode terminar antes de existir um perfil. Guardar apenas o bloqueio, sem JWT, e-mail ou credenciais. Manter os registros nesta prova. Dimensionar retenção antes de produção considerando o último acesso possível de toda a família de renovação.

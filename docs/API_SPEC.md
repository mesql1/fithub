# FitHub | Contrato HTTP do MVP · v0.1

T01 implementa somente a rota operacional pública `GET /health`, sem prefixo ou credenciais. Retorna HTTP 200 e `{"status":"ok"}` quando a API responde. Não verifica dependências. A CI valida o esquema e compara a geração com `backend/openapi.json`. A revisão deste documento é manual.

T02 implementa o perfil privado sob /api/v1. As demais rotas de domínio são propostas futuras. O OpenAPI gerado em backend/openapi.json descreve a implementação atual.

### Perfil privado · T02

Todas as operações usam Bearer de usuário, sem ID de titular na entrada. Respostas sem cache. POST /api/v1/me exige Idempotency-Key UUID e corpo com handle e display_name. Retorna 201 com o perfil. Repetição pela mesma identidade e chave com a entrada original retorna o perfil atual autorizado sem nova criação. Chave reutilizada com outra entrada, conta existente com outra chave ou handle ocupado retornam 409. GET antes do cadastro retorna 404. Conta desativada retorna 403. GET, POST e PATCH exigem a claim assinada `https://api.fithub.test/email_verified` com valor booleano true no access token. Valor ausente, falso ou de outro tipo em token válido retorna 403 EMAIL_VERIFICATION_REQUIRED antes de consultar o perfil. Token inválido ou ausente retorna 401. Falta de configuração ou falha de conexão aos serviços retorna 503.

PATCH aceita os campos abaixo, sem null. Para limpar a bio envie string vazia. Handle normalizado para minúsculas, 3–30 caracteres ASCII de a–z, números ou sublinhado. Nome de 1–80 caracteres, bio até 500, timezone IANA e preferred_unit kg ou lb. A resposta inclui id interno e profile_public falso. Alteração da visibilidade e avatar ficam para as etapas de publicação e mídia.

Omissão em PATCH preserva o valor de cada campo. O objeto vazio é válido. Enviar null em qualquer campo resulta em 422 INVALID_FIELD.

Os clientes da T03 enviam em `previous` os valores originais de exatamente os campos alterados. Por exemplo, `{"bio":"Treino A","previous":{"bio":""}}`. Chaves diferentes entre a edição e os valores anteriores resultam em 422. Sob bloqueio da linha, se o valor armazenado for diferente tanto do original quanto do solicitado, a API recusa a operação inteira com 409 `PROFILE_CHANGED`. O erro não inclui os dados do perfil. A repetição de uma gravação já efetivada é aceita. O cliente preserva a edição e permite descartá-la para consultar os dados atuais. Omitir `previous` mantém o comportamento das provas anteriores, sem detecção de conflitos.

### Saída individual · T02

POST /api/v1/session/logout sem corpo exige Bearer válido, inclusive para quem ainda precisa confirmar o e-mail. Exige azp autorizado e UUID v4 assinado em `https://api.fithub.test/session_id`. A API recusa tokens com exp − iat superior a 600 segundos. A primeira saída e a repetição com token ainda válido retornam 204. A próxima chamada ao perfil com a mesma sessão recebe 401, inclusive após renovação. Uma operação já autorizada pode terminar. A rota trata autenticação, separada das sessões de treino.

## Convenções
JSON snake_case, UUIDs, instantes UTC ISO 8601, data local YYYY-MM-DD e fuso IANA. Carga em kg como string decimal com até três casas, null para ausência. GET retorna 200, POST de criação 201, mutação com representação 200, remoção 204. Listas retornam {items,next_cursor}, cursor opaco ou null, limit padrão 20, máximo 100, ordenação estável por data decrescente e ID. Cursor vinculado aos filtros. GET privado sem cache compartilhado.
T = titular autenticado, A = autenticado, P = público conforme divulgação, M = moderador autorizado. IDs de usuário derivados da identidade validada. Login, cadastro, verificação, recuperação e logout passam pelo adaptador Auth0 validado em T02. Web via BFF e mobile via token. Autorização no servidor a cada chamada.

## Rotas e respostas
| Método e caminho | Acesso | Entrada → resultado |
|---|---|---|
| POST /me | A | handle, display_name → perfil privado |
| GET /me, PATCH /me | T | handle, display_name, bio, timezone, preferred_unit, previous opcional no PATCH → perfil próprio |
| GET /profiles/{handle} | P | campos divulgados e planos públicos paginados |
| POST /me/data-requests | T | kind export ou delete, confirmação e reautenticação → 202 com id e status |
| GET /me/data-requests/{id} | T | status e acesso temporário mediado à exportação pronta |
| GET /exercises, POST /exercises | A | q e muscle_group → catálogo permitido. Criar com name, description?, muscle_group?, media_asset_id? → exercício próprio |
| PATCH /exercises/{id} | T | campos editáveis ou archived=true → exercício atualizado |
| GET /templates | A | key, name e divisões por modelo |
| POST /media | A | multipart file → asset_id, status, mime_type, size_bytes. 413 acima de 5 MiB, 415 tipo incompatível |
| GET /media/{id} | P ou T | context_type e context_id obrigatórios → bytes após conferir vínculo e acesso atual |
| DELETE /media/{id} | T | desvincular do recurso editável indicado por contexto. Preservar referências anteriores |
| GET /plans, POST /plans | T | lifecycle? → lista própria. name, template_key? → plano privado e draft revision 0 |
| GET /plans/{id}, PATCH /plans/{id} | T | ler metadados ou alterar lifecycle active/archived com expected_revision → estado atual |
| GET /plans/{id}/draft, PUT /plans/{id}/draft | T | expected_revision e content conforme DATA_MODEL → draft e nova revisão |
| GET /plans/{id}/versions, POST /plans/{id}/versions | T | listar ou enviar draft_revision, message?, previous_version_id → versão imutável privada |
| GET /plans/{id}/versions/{vid} | T | metadados e snapshot |
| PUT /plans/{id}/publication | T | version_id, expected_revision → torna versão pública atual após revisão |
| DELETE /plans/{id}/publication | T | revoga todas as divulgações e torna privado |
| GET /public/plans | P | q?, division? → lista de versões atuais públicas |
| GET /public/plans/{id} | P | versão pública atual, atribuição permitida e resumo de versões divulgadas |
| GET /public/plans/{id}/versions/{vid} | P | conteúdo divulgado daquela versão |
| POST /plans/{id}/forks | A | source_version_id, name? → novo plano privado, origem e avisos de mídia |
| GET /me/favorites | T | lista permitida, marcador indisponível para itens retirados |
| PUT ou DELETE /me/favorites/{id} | T | id do plano → 204, repetição sem efeito extra |
| POST /reports | A | plan_id, version_id?, reason → recibo |
| GET /moderation/reports, PATCH /moderation/reports/{id} | M | status? ou decisão hide/dismiss e motivo → fila ou evento |
| POST /sessions | T | plan_id, division_id, timezone e exatamente um de version_id ou draft_revision → sessão completa |
| GET /sessions/active | T | sessão ativa ou null, consultar antes de iniciar |
| GET /sessions/{id} | T | snapshot da divisão, revision, status, horários, exercícios e séries reais |
| POST /sessions/{id}/operations | T | comando abaixo → 200 com recibo |
| GET /sessions | T | from?, to?, plan_id? → histórico finalizado |
| GET /stats/calendar | T | from, to inclusivos → days[{date,sessions}], active_days, session_count, completed_sets |
| GET /stats/exercises/{id} | T | from?, to?, limit → registros reais por sessão, mais recente primeiro |

## Escritas e retomada
Usar Idempotency-Key UUID em criações com efeito persistente, inclusive versão, cópia e início. Repetição idêntica retorna resultado original autorizado. Mesma chave com conteúdo diferente dá 409. Para lifecycle e divulgação, propor coluna revision no plano separada da revisão do draft e incrementada em cada transição. DELETE de divulgação idempotente. Validar limites de ARCHITECTURE e conteúdo de DATA_MODEL. Iniciar de rascunho cria snapshot privado.

Exemplo de requisição de série em POST /sessions/{id}/operations
~~~json
{"op_id":"926eec74-6f47-45c4-9ff6-967143330300","expected_revision":4,"type":"update_set","payload":{"set_id":"09f2842d-58b8-4099-8824-b13a57182890","completed":true,"reps":9,"load_kg":"42.500","completed_at":"2026-12-23T18:20:00Z"}}
~~~
Resposta 200
~~~json
{"op_id":"926eec74-6f47-45c4-9ff6-967143330300","applied_revision":5,"status":"in_progress"}
~~~
- add_set recebe session_exercise_id, set_id novo e position. remove_set recebe set_id e confirmed se já concluída. update_set usa estado explícito, false limpa completed_at. finish e discard recebem ended_at, descarte exige confirmed=true. finish sem série concluída retorna 422.
- Uma operação por sessão em trânsito. Persistir identificador e revisão antes do envio. Verificar recibo antes da revisão. Repetir sem alteração após timeout. Após ACK aplicar a operação confirmada à base e reaplicar fila. Em divergência buscar estado atual preservando pendências.
- Resultado terminal em GET inclui summary com duration_seconds, completed_sets, total_sets, started_exercises, completed_exercises, volume_kg_reps e missing_load_count. Volume null se nenhuma carga medida.
- Erros têm code, message, details e request_id. 401 renovar uma vez, 403 sem permissão, 404 oculto/inexistente, 409 ACTIVE_SESSION, REVISION_CONFLICT, TERMINAL_SESSION ou KEY_REUSE, 422 INVALID_FIELD, 429 aguardar Retry-After. Em 409 interromper fila e preservar dados. Em 5xx temporário repetir com espera crescente.
- Verificar AT-01–12, snapshots privados, paginação, respostas tipadas, isolamento de mídia e concorrência. Nenhuma rota de IA ou colaboração avançada no P0.

# Auditoria da T02 · 26/12/2026

**Parecer original de 26/12 · aceite parcial.** Revisão de f60fda9. O marco R0 segue aberto. A sequência registrada em TASKS e DECISIONS permite preparar a T03 e condiciona sua implementação ao aceite da T02. Priorizar a correção do contrato de perfil e a prova de expiração da recuperação.

## Achados por prioridade

1. **Alta para produção · RF-002.** Na prova web, o token permaneceu aceito por pelo menos 101,628 s após a confirmação de saída. O FastAPI verifica validade e estado da conta, sem consultar a revogação por sessão. O teste usou 120 s de validade. O prazo máximo restaurado em desenvolvimento é 86400 s. Antes de produção, validar a proposta do ADR-007 com duas sessões do mesmo cliente e uma de outro cliente. Exigir recusa na próxima operação da sessão encerrada, inclusive em corrida com a renovação, e acesso preservado nas demais. [Medição](AUTH0.md#rf-002--duração-do-acesso-após-logout-web) e [orientação do Auth0](https://support.auth0.com/center/s/article/Invalidate-the-API-token-after-user-logout).
2. **Média · RF-004 · corrigir antes de compartilhar os tipos na T03.** Edit aceita omissão e rejeita null no validador non_null. O OpenAPI e os tipos TypeScript permitem null em bio, display_name, handle, preferred_unit e timezone. Um cliente tipado pode enviar uma edição que resulta em 422. A comparação local confirmou a divergência em 5/5 campos. Ajustar a declaração do modelo, regenerar o OpenAPI e o cliente e testar omissão, null e limpeza da bio com string vazia. [Modelo](../backend/app/modules/identity/schemas.py) e [tipos](../spikes/next-auth0/lib/api.generated.ts).
3. **Média · RF-002 · evidência da sessão web corrigida.** O cliente omite sessionStore. O SDK instalado seleciona StatelessSessionStore e criptografa a sessão em cookie. O endpoint de access token desativado e as chamadas pelo servidor comprovam o fluxo do BFF. A guarda da sessão exclusivamente no servidor com cookie opaco ainda exige implementação e teste no cliente final. [Configuração](../spikes/next-auth0/lib/auth0.ts) e [decisão](DECISIONS.md).
4. **Média · RF-002 · falha de saída no mobile.** Em changeSession, a limpeza local ocorre após clearSession. Uma exceção mantém o perfil e o token em memória. A mensagem permite nova tentativa. Achado por leitura de código. Na T03, definir a saída local em caso de falha remota e testar cancelamento, perda de rede e troca de conta preservando pendências do titular. [Expo](../spikes/expo-auth0/App.tsx).

## Aceite por requisito

| Requisito | Evidência no escopo da prova | Pendência |
|---|---|---|
| RF-001 | Cadastro idempotente, recusa de duplicação, confirmação obrigatória e transição de 403 para 404 na web e Android. Google verificado com perfil existente recebeu 200. | Critério da prova atendido. |
| RF-002 | Login e logout na web e Android. Renovação, revogação e expiração via Python. Após a RN-45, renovação preservou titular e perfil. | Restauração e renovação automática dos aplicativos finais em T03. Revogação individual antes de produção. |
| RF-003 | Entrega, troca, login posterior, uso único e resposta genérica com endereço ausente. | **Bloqueia o aceite.** Abrir o link reservado após 432000 s completos desde a emissão. Conferir o horário em 28/12 e registrar apenas o resultado. Preservar o link até lá. |
| RF-004 | Cadastro, leitura e edição dos campos do perfil, privacidade inicial e conflito de identificadores. | Alinhar o contrato de PATCH. Telas em T03, avatar com mídia e projeção pública em T09. |
| RF-005 e AT-01 | Isolamento do perfil entre contas, tentativa de trocar titular rejeitada e conta desativada bloqueada. | Cenário completo de plano privado e mídia na T05. |

O roteiro prevê evidência iOS separada. A prova nativa depende de ambiente compatível e segue pendente. A compatibilidade iOS deve ser demonstrada antes da liberação da plataforma. [Roadmap](ROADMAP.md) e [RNF-010](REQUIREMENTS.md).

## Verificações executadas

- Backend com PostgreSQL de teste e rollback, 42 testes aprovados. Ruff check, Ruff format --check e mypy passaram. Alembic current em 12ac3f2933c9 e check sem diferenças.
- Banco exclusivo da auditoria, upgrade head, check, downgrade base, upgrade head e check passaram. Banco temporário removido.
- Expo 11 testes, Next.js 2 testes na compilação local existente e Action 2 testes aprovados. TypeScript passou nos dois clientes. Node emitiu avisos de detecção de módulo nos testes dos clientes.
- Regeneração dos tipos em arquivo temporário coincidiu com o arquivo versionado após normalização das quebras de linha. Conferência de Edit.model_validate com null por campo contra o esquema versionado.
- A revisão utilizou as [provas reais anteriores](AUTH0.md) e o [histórico de execução](TASKS.md). As novas execuções desta auditoria foram locais. A revisão de segurança cobre código e evidências de desenvolvimento. Configuração de produção, TLS, limites de requisição e distribuição ficam para a revisão de operação.

## Revisão de 27/12/2026

1. RF-002 recebeu bloqueio por login, limite de dez minutos, renovação e rotação em Dev. O teste PostgreSQL com JWTs de teste cobre repetição, tokens da mesma sessão e preservação dos dois outros logins. Pendente repetir com o provedor real, incluindo corrida e revogação.
2. RF-004 corrigido. Os cinco campos opcionais de Edit rejeitam null no contrato e na validação. Tipos regenerados. Bio vazia limpa o campo.
3. A prova web usa o armazenamento no servidor. Validados expiração, exclusão, concorrência local e proteção de origem. Conferir cookie e renovação no fluxo autenticado real.
4. A prova mobile limpa a interface antes da comunicação externa. Testes simulam cancelamento, indisponibilidade, expiração e falha no armazenamento. Repetir em dispositivo. Fila offline futura permanece fora da prova.

O aceite continua parcial até a prova de expiração de RF-003 e a revalidação da autenticação. Ver [continuidade](TASKS.md).

## Parecer de 29/12/2026 · T02 aceita no R0

A [expiração do link reservado](AUTH0.md#expiração-do-link-de-recuperação) encerrou a pendência de RF-003. O contrato de edição foi corrigido e as provas de desenvolvimento demonstraram renovação web e Android, saída individual, limpeza local com API indisponível e troca entre perfis cadastrados. A T03 pode começar.

O aceite cobre a prova de identidade. A restauração dos clientes finais será validada na T03. A concorrência entre renovação e saída com o provedor real requer teste antes da produção. A prova iOS continua necessária antes da liberação nessa plataforma.

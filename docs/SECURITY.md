# FitHub | Segurança no desenvolvimento e na operação

Este documento orienta quem desenvolve e revisa o FitHub. Para comunicar uma falha, use a [política pública](../SECURITY.md). Para cada entrega, aplique a [lista de verificação](SECURITY_CHECKLIST.md) e atualize o [modelo de ameaças](THREAT_MODEL.md) quando mudar uma fronteira de acesso.

## Controles observados até T03

| Área | Evidência | Limite da evidência |
|---|---|---|
| Identidade | [Validação no FastAPI](../backend/app/core/auth.py) e [testes](../backend/tests/test_identity.py) | Auth0 autentica. Cada operação ainda precisa autorizar o recurso na API conforme RF-005. |
| Web | [Sessão no servidor](../apps/web/lib/sessions.ts) e [proteção de saída](../apps/web/proxy.ts) | Estado e coordenação em um processo. Reiniciar exige nova entrada. Validar armazenamento compartilhado antes de escalar. |
| Mobile | [Controle de sessão](../apps/mobile/lib/session.ts) e [auditoria T03](AUDIT_T03.md) | Evidência nativa em Android. Validar iOS separadamente. |
| Integração contínua | [Backend](../.github/workflows/backend.yml) e [clientes](../.github/workflows/clients.yml) | Dependências bloqueadas, permissões de leitura e testes automatizados. A execução após push pode detectar uma falha já integrada. |
| Banco local | [Compose](../compose.yaml) | Banco descartável em loopback. Usar somente dados sintéticos em testes de migração e restauração. |

## T03.1 · Verificações pendentes

O responsável pelo repositório registra data, commit, resultado e referência sanitizada de cada verificação em [TASKS](TASKS.md). Configurações externas exigem conferência no GitHub. Uma configuração não consultada fica como desconhecida.

| Frente | Evidência necessária para encerrar |
|---|---|
| Integração | A auditoria de 8cad54e encontrou a main desprotegida. Decidir sobre PRs, checks obrigatórios e bloqueio de exclusão e push forçado. Se adotados, demonstrar que um check reprovado impede a integração em ambiente de teste. |
| Segredos | Confirmar canal privado, Secret Scanning e Push Protection. Verificar histórico e alterações com ferramenta aprovada, sem publicar achados. Validar o bloqueio com amostra sintética própria para teste. |
| Dependências | Verificar alertas de Python, pnpm, Actions e projetos de prova. Definir responsável e periodicidade. Demonstrar triagem de alerta e análise estática em CI. |
| Agentes | Revisar permissões de gravação, mudanças em workflows e acesso a credenciais. Registrar quem aprova exceções e como revogá-las. |

O [AGENTS.md](../AGENTS.md) mantém a autorização vigente de commit e push. A proposta de PR obrigatório depende de decisão do titular e atualização coordenada dessas instruções. Conteúdo externo, saídas de ferramentas e textos importados são dados a avaliar. Eles não concedem permissões. Usar o menor acesso necessário e excluir credenciais, dados pessoais e artefatos locais de commits e logs.

Para cada risco aceito, registrar responsável, justificativa, medida compensatória e data de reavaliação. Uma exceção vencida volta à revisão. Em caso de exposição, seguir a [resposta a incidentes](INCIDENT_RESPONSE.md).

## Antes de receber dados reais

- **Identidade e transporte** — validar as pendências da [T02](AUDIT_T02.md), TLS, origens permitidas, proteção de operações com cookies, limites de requisição e comportamento sob excesso de chamadas. Cobrir RNF-002 e RNF-003.
- **Privacidade** — demonstrar separação entre contas, retirada de mídia, revisão de retenção, exportação e exclusão conforme RNF-004 e RNF-005. Limitar registros a eventos necessários, sem conteúdo de perfis ou treinos.
- **Continuidade** — validar a fila por conta e ensaiar restauração isolada. Medir perda de dados e tempo de recuperação e comparar com os objetivos propostos em RNF-013. Confirmar responsáveis, monitoramento e canal privado.

O aceite de T03 cobre desenvolvimento. A decisão de publicar exige evidências próprias e autorização do titular.

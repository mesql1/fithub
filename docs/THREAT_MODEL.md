# FitHub | Modelo de ameaças

## Fluxos e fronteiras de confiança

- **Desenvolvimento** — colaborador ou agente → Git → GitHub Actions → artefatos. Dependências e contribuições externas entram nessa fronteira. Proteger código, credenciais de gravação e integridade dos resultados.
- **Identidade** — navegador via Next.js ou aplicativo Expo → Auth0 → API FastAPI. A API valida a identidade e decide o acesso. O identificador recebido do cliente não comprova propriedade.
- **Dados** — API → PostgreSQL. Nos próximos marcos, considerar também armazenamento de mídia, cache, busca, réplicas locais e backups. Uma cópia dos dados mantém as restrições aplicáveis à sua finalidade.

## Cenários para revisão

Os cenários abaixo orientam testes com dados sintéticos. São riscos previstos, sem indicação de que já tenham ocorrido. A etapa indica quando exigir a evidência.

| Etapa e regra | Cenário e impacto | Controle e prova esperada |
|---|---|---|
| T03.1 | Uma alteração automatizada publica uma credencial ou ignora uma falha de CI | Revisar o diff e os privilégios. Comprovar em teste isolado os bloqueios aprovados pelo titular. |
| T02–03, RNF-002 | Renovação simultânea à saída reabre uma sessão | Testar saída repetida e indisponibilidade do provedor. A sessão encerrada perde acesso após confirmação remota e as demais continuam válidas. Distinguir saída apenas local. |
| T04, RF-005, RN-02 | Uma conta lê ou modifica o rascunho de outra | Verificar propriedade na API. Com duas contas, conferir recusa sem conteúdo privado e estado original intacto. |
| T04, RF-007–014 | Duas edições sobrescrevem alterações recentes | Validar concorrência e restauração privada. Tratar a revisão proposta do plano e a revisão do rascunho separadamente. |
| T05 e T09, RNF-004 | Mídia privada continua acessível após retirada | Autorizar leitura e validar tipo e tamanho. Testar link anterior, cache e busca após retirada, preservando referências privadas autorizadas. |
| T06–08, RN-08, RNF-006 | Troca de conta ou perda de confirmação mistura treinos ou duplica séries | Interromper e retomar com duas contas. Conferir ordem, repetição sem duplicação, isolamento e snapshot original. |
| T09–10, RN-06 e RN-11 | Publicação revela histórico pessoal ou cópia modifica a origem | Conferir campos liberados como visitante. Editar a cópia privada e verificar que origem e histórico continuam independentes. |
| T11–12, RNF-005 e RNF-013 | Exportação inclui dados alheios ou restauração reintroduz dados excluídos | Validar escopo por conta e reconciliar exclusões antes de liberar uma restauração isolada. |

## Matriz mínima para T04

| Objeto | Visitante | Titular autenticado | Outra conta |
|---|---|---|---|
| Plano privado e rascunho | Sem acesso | Ler e editar conforme estado | Sem acesso |
| Exercício pessoal privado | Sem acesso | Gerenciar conforme regras de uso | Sem acesso |
| Plano arquivado privado | Sem acesso | Restaurar como privado | Sem acesso |

Documentar separadamente as permissões do catálogo comum antes de testar seus endpoints. A futura publicação de uma versão não concede acesso ao rascunho. Para os critérios completos, consultar [requisitos](REQUIREMENTS.md) e [regras de negócio](BUSINESS_RULES.md).

Revisar esta matriz sempre que surgir um novo papel, destino de dados, provedor ou caminho de leitura. Vincular o teste e a pendência à tarefa correspondente.

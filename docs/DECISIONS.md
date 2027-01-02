# FitHub — Registro de decisões arquiteturais (ADR)
Versão 0.1 | 2026-12-23
Status: baseline proposta. A aprovação do planejamento permite preparar o projeto; decisões pendentes/com impacto externo exigem validação antes de implementação correspondente. Novos ADRs devem registrar contexto, decisão, alternativas, consequências e status, sem apagar histórico.

| ID | Decisão | Alternativas e motivos | Status / validação |
|---|---|---|---|
| ADR-001 | Python/FastAPI, PostgreSQL, Next.js e Expo, monólito modular | Microserviços e BaaS de domínio aumentariam complexidade ou divergiriam da escolha Python | Definida pelo usuário; fixar versões compatíveis |
| ADR-002 | Monorepo pnpm + backend Python com lockfiles; contratos OpenAPI gerados | Repositórios separados e tipos copiados aumentam drift; monorepo não força código compartilhado de UI | Aceita em 29/12/2026 |
| ADR-003 | JSONB para draft/snapshot, relações e execução normalizadas | Totalmente normalizado exige replicação de várias tabelas a cada versão; totalmente JSON dificulta sessão/queries/constraints. Validar schema e referências transacionais | Proposta; rever antes das migrations |
| ADR-004 | Versionar snapshot imutável, divulgação separada, draft execution snapshot privado | Git interno/delta/event sourcing desnecessários no MVP; snapshots ampliam storage, requerem schema_version | Proposta |
| ADR-005 | Uma sessão ativa, mínimo uma série concluída para finalização, terminal imutável no MVP | Sessões paralelas e edição retroativa complicam sincronização e métricas | Proposta em BUSINESS_RULES |
| ADR-006 | Offline limitado à sessão já iniciada, SQLite/IndexedDB e outbox transacional; revision + op_id | Cache volátil perde dados; last-write-wins perde alterações; CRDT/merge não justificado | Proposta; testes AT-04/08/09 essenciais |
| ADR-007 | Auth0 com adaptador, autorização na API, Next.js como BFF e bearer no mobile | Autenticação própria aumenta o risco e o domínio permanece no FastAPI | Aceita para a prova web e Android em 29/12/2026. Ver [matriz da T02](AUTH0.md) |
| ADR-008 | Storage S3-compatible privado com leitura mediada por autorização atual | URL público/assinado longo não permite revogação imediata; proxy custa banda | Proposta; escolher provedor e validar termos/licenças antes do público |
| ADR-009 | Fork próprio privado com origem, cópia de dados permitidos e grants de mídia independentes | Fork apontando diretamente a draft/mídia privada original quebraria independência/revogação | Proposta; validar licença/atribuição e exclusão |
| ADR-010 | Sem Redis, brokers, microsserviços ou Kubernetes iniciais; worker DB quando necessário | Infraestrutura desproporcional a MVP individual; reavaliar com métricas | Proposta |
| ADR-011 | Dia local fixo no início, valores UTC e decimal kg, pt-BR inicial | Calcular pelo fuso atual altera histórico; float introduz arredondamentos | Proposta |
| ADR-012 | Web para edição/descoberta, mobile para treino, ambos fluxos essenciais; Android teste inicial, iOS conforme acesso | Lançar sem verificar plataforma gera risco; não prometer iOS sem teste | Proposta; calendário e matriz de dispositivos pendentes |
| ADR-013 | Privacidade padrão, link público só de versão divulgada, cache e mídia revogáveis, sem compartilhar registros | Publicação implícita viola expectativa e BRs; arquivos já baixados não podem ser revogados retroativamente | Proposta |
| ADR-014 | Testes por fatias, Postgres real em integração e CI; nenhuma implementação total em único prompt | Cobertura sem testes de concorrência/sync não valida riscos | Proposta |
| ADR-015 | Limites iniciais de mídia/texto/estruturas e metas de performance em requisitos/arquitetura | Limites evitam abuso; não são prescrição de treino nem benchmarks; medir e ajustar | Proposta |
| ADR-016 | Exportar/excluir/moderar antes do MVP público; processo durável e política de retenção/expurgo | Cascata irrestrita destrói histórico/cópias de terceiros; ausência de processo expõe risco | Pendente definição e revisão da política antes do lançamento |
| ADR-017 | Nome FitHub provisório, marca e design independentes | Não presumir disponibilidade de nome ou copiar interface proprietária | Pendente pesquisa e identidade |

## ADR-018 · Base local e contrato operacional

23/12/2026 · Aceita para T01 (RNF-014/015). O bootstrap exige `GET /health` na raiz. Reservamos `/api/v1` às rotas de domínio. A verificação do processo funciona sem serviços externos. Uma futura verificação de disponibilidade de dependências terá contrato próprio.

Usamos Python 3.12, uv 0.14.0 e uv.lock. A instalação Windows usa a distribuição oficial em Python puro do mypy 2.5.0 porque o Controle de Aplicativo bloqueou a extensão compilada. A checagem inicial pode demorar mais. Ao atualizar mypy, revisar a fonte Windows em pyproject.toml e testar antes de remover a exceção. Evidência em TASKS e comandos no README.

### Reconciliação da documentação v0.2

- PRODUCT segue RN-37 e RN-23. Salvar versão e divulgá-la são ações distintas. Correção de sessão finalizada fica em P1.
- Em T04, conferir a proposta de revisão do plano em DATA_MODEL e API_SPEC, independente da revisão do rascunho. Nenhuma migration na T01.
- A atualização 0.2 prevalece sobre a menção a banco gerenciado na arquitetura. A hospedagem do banco continua aberta. O provedor de identidade é Auth0 e a integração ainda precisa de validação.

## Modelo para próximo ADR
- ID e título:
- Data e status (proposta / aceita / rejeitada / substituída):
- Contexto e requisitos afetados:
- Opções consideradas:
- Decisão e motivo:
- Consequências e riscos:
- Migração/reversão:
- Evidência ou teste de validação:
- Documentos afetados:



## Atualização 0.2 · 23/12/2026
FitHub é o nome de trabalho. Existem apps de fitness com esse nome. Validar marca, domínio e identificadores antes do lançamento. Centralizar o nome de exibição em configuração.
Auth0 foi escolhido para autenticação. Em T02 validar clientes separados para Next.js e Expo, API com audience própria, PKCE no mobile sem segredo embutido e validação do token de acesso no FastAPI. O backend decide permissões. Manter T01 executável localmente sem credenciais.
A preferência de hospedagem é uma VPS Hostinger para web e API com Docker Compose. Dimensionamento, banco, mídia, backups e custos serão decididos durante o desenvolvimento antes do deploy. Não contratar nem publicar automaticamente. Resolver demais escolhas conforme a tarefa e registrar no histórico.

## ADR-019 · Cadastro do perfil privado (23/12/2026)

Aceita para o backend local da T02. O ADR-007 permanece em validação. O primeiro acesso autenticado pode ocorrer antes da escolha do handle. GET /me não cria dados. POST /me cria usuário e vínculo na mesma transação com chave de idempotência, em vez de inventar um nome a partir de e-mail ou sub. Um conflito de unicidade reverte a transação. Repetições válidas devolvem o perfil atual, evitando guardar uma segunda cópia de dados pessoais. A migration inicial pode ser revertida apenas em ambiente descartável sem dados a preservar.

Os dois clientes devem usar identificadores distintos e a API tem audience própria. O validador pressupõe o perfil Auth0 com azp. Revisar a configuração com tokens reais conforme AUTH0.md. A identidade simulada fica restrita aos testes. Evidências locais em TASKS.

## ADR-020 · Licença MIT do repositório (24/12/2026)

Aceita a pedido do responsável pelo projeto. O repositório público não tinha uma licença declarada. Adotamos a MIT para o código e a documentação próprios do FitHub, conforme o [texto na raiz](../LICENSE), com `Copyright (c) 2026 mesql1`. A escolha permite reutilização comercial e privada sem exigir publicação das modificações, desde que se preserve o aviso de copyright e de permissão nas cópias integrais ou substanciais.

Dependências e materiais de terceiros seguem suas próprias licenças. A adoção da MIT no repositório não concede direitos sobre a marca ou sobre planos, mídias e outros dados de usuários. A definição da política de licenciamento do conteúdo publicado no aplicativo continua prevista na RN-42 e no ADR-009.

## ADR-007 · Revisão da prova de identidade (25/12/2026)

Auth0 permanece escolhido e a validação continua parcial. As provas confirmaram Next.js com leitura de sessão no servidor e armazenamento em cookie criptografado do SDK, Expo Android com cliente nativo e FastAPI como responsável pela autorização. A prova de revogação utilizou o cliente nativo via Python com configuração temporária. Não há evidência de renovação automática nos aplicativos finais. Custos e configuração de produção continuam em aberto.

A [matriz de aceite](AUTH0.md) separa os resultados da API, das provas reais e dos clientes finais. A referência a AT-01 na T02 cobre o isolamento do perfil. O cenário completo depende de planos e mídia na T05. Conforme o roteiro de entregas e RNF-010, o iOS tem validação própria. A execução macOS cancelada não comprova compatibilidade nem falha do aplicativo.

Mantida a dependência da T03 em relação à T02. A preparação pode especificar a estrutura do workspace, os tipos compartilhados e a sequência de testes. A restauração da sessão nos clientes finais será verificada na T03, pois a prova mobile descarta as credenciais ao reiniciar. A validação das operações offline depende da fila da T07.

### ADR-007 · proposta para produção após a prova de logout da T02

RF-002 exige encerrar a sessão correspondente. A prova em [AUTH0.md](AUTH0.md) mostrou que a saída web deixa um token utilizável até perto de expirar. O [Auth0 documenta esse limite dos JWTs](https://support.auth0.com/center/s/article/Invalidate-the-API-token-after-user-logout). Os valores abaixo são candidatos para teste de carga e usabilidade. Não foram aplicados ao tenant.

- **Acesso.** Começar com 10 minutos na API dos dois clientes. Cinco minutos reduzem a exposição se uma cópia vazar, mas dobram a frequência de renovação em uso contínuo. Quinze reduzem tráfego com uma janela maior. Um prazo curto sozinho ainda permite acesso após sair.
- **Renovação.** Propor 7 dias de inatividade e 30 dias de limite absoluto, com [rotação e detecção de reutilização](https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation) e [ambos os limites](https://auth0.com/docs/secure/tokens/refresh-tokens/configure-refresh-token-expiration). Habilitar offline_access somente para os fluxos que precisam renovar. Manter credenciais no servidor web com cookie de sessão opaco, HttpOnly, Secure e SameSite adequado ao callback. No Expo usar o armazenamento seguro do SDK e PKCE. Serializar a renovação por sessão, inclusive entre instâncias web, substituir o token de forma atômica e repetir a operação no máximo uma vez com a mesma chave de idempotência. Em invalid_grant, exigir login. Em falha de rede, preservar a fila isolada por conta e evitar repetir cegamente uma troca de resultado incerto.
- **Saída individual.** Recomenda-se estado por sessão no PostgreSQL, consultado junto ao estado da conta em cada operação privada. Uma lista de JWTs revogados por token não cobre automaticamente os demais tokens da sessão. Antes de implementar, provar que o Auth0 fornece um identificador assinado único por sessão do cliente, estável na renovação e distinto entre dispositivos. Não usar e-mail, sub, azp ou um ID livre enviado pelo cliente como chave de sessão. Não presumir que uma sessão SSO corresponde a um único dispositivo ou aplicativo.
- **Ordem da saída.** Bloquear a sessão na API antes de confirmar a saída remota, impedir reativação por renovação concorrente, revogar a renovação correspondente e limpar credenciais locais. Se não houver rede, informar que só a saída local foi concluída. Proteger dados pendentes conforme a fila offline. Um bloqueio global da conta é outra operação.

Na API Dev, o controle Refresh Token Revocation Deletes Grant estava desligado. O [alcance da revogação](https://auth0.com/docs/secure/tokens/refresh-tokens/revoke-refresh-tokens) precisa ser testado com o endpoint escolhido. Antes de produção, abrir duas sessões do mesmo titular no mesmo cliente e uma no outro cliente. Sair de uma e testar token anterior, renovação simultânea, repetição da saída e indisponibilidade do provedor. A sessão encerrada deve perder acesso na próxima operação e as demais devem continuar lendo e renovando. Medir latência e frequência de renovação. Nenhuma migração, alteração contratual ou opção paga está aprovada por esta proposta.

### ADR-007 · confirmação de e-mail obrigatória para o perfil

Decisão adotada em T02 para RF-001 e RN-45. A Action comunica somente o booleano de confirmação para a API Dev. O FastAPI bloqueia o acesso ao perfil antes do banco e os clientes orientam a entrada com token novo. Isso preserva uma sessão capaz de mostrar a orientação mesmo quando o acesso está restrito. Substitui a proposta de interromper o próprio login. Google e senha exigem confirmação pelo Auth0. Sem correlação por e-mail ou coluna local de verificação. Tokens antigos sem o indicador são recusados e um token emitido antes de uma mudança de estado mantém o valor anterior até expirar.

### ADR-007 · esclarecimento da auditoria de 26/12/2026

A prova web usa o armazenamento padrão do SDK 4.35.0. O Next.js lê a sessão no servidor e o navegador mantém o cookie criptografado. A proposta de armazenar a sessão no servidor com identificador opaco continua pendente para o cliente final. A [auditoria da T02](AUDIT_T02.md) registra essa correção de evidência e os testes necessários.

### ADR-007 · correções da prova em 27/12/2026

Aprovada a configuração em desenvolvimento de 10 minutos, rotação, 7 e 30 dias. Além da confirmação de e-mail, a Action assina o UUID de cada login, preservado em renovações. Cada operação de perfil consulta o bloqueio no PostgreSQL. Isso cobre também uma renovação concorrente com o mesmo UUID. Exigir validação real da estabilidade e do isolamento antes de produção.

O Next.js usa sessionStore no processo, cookie opaco do SDK e serialização local da renovação e saída. A prova aceita perder sessões ao reiniciar. Produção com múltiplas instâncias requer armazenamento compartilhado e coordenação entre processos. O Expo usa o gerenciador nativo do SDK e remove o perfil da tela antes da saída remota. Uma falha de limpeza do dispositivo tem mensagem específica. Nova entrada solicita autenticação. Sem restauração automática após reinício nesta prova.

### ADR-007 · aceite da prova em 29/12/2026

O aceite da T02 confirma o uso do Auth0 com autorização no FastAPI para a continuidade do desenvolvimento. A [revisão da auditoria](AUDIT_T02.md) delimita as provas pendentes antes da produção e da liberação do iOS.

### ADR-002 · Aplicação na T03 em 29/12/2026

O workspace pnpm reúne apps/web e apps/mobile. Os pacotes api-client e design-tokens compartilham contrato, nome e estilos básicos. Os tipos são gerados de backend/openapi.json. A CI verifica divergências. As provas da T02 conservam seus próprios lockfiles para reprodução. O layout hoisted facilita a resolução de módulos nativos e a versão de react-dom acompanha o React do Expo.

Com apenas o perfil como destino privado, usamos CSS e StyleSheet e adiamos uma biblioteca de navegação mobile até existir outro destino. No Next, o armazenamento de sessão em memória limita o desenvolvimento a um processo. Antes de escalar, validar armazenamento compartilhado e exclusão mútua entre processos para renovação e saída. No Expo, o SDK gerencia as credenciais nativas.

### T03 · Edição concorrente do perfil e manutenção em 29/12/2026

Web e Android enviam apenas os campos alterados e seus valores anteriores. A API compara esses valores durante a transação que já bloqueia o perfil. Uma revisão única por perfil também recusaria gravações independentes em campos distintos. A comparação por campo permite essas gravações sem migração e detecta divergências atuais, mas não detecta uma sequência que retorna ao valor original. O controle de revisão de rascunhos da T04 permanece independente. A opção de omitir os valores anteriores mantém compatibilidade com as provas T02.

Biome no workspace de clientes reúne lint e formatação em uma dependência de desenvolvimento. A CI valida os dois comandos com a versão fixada e o mesmo escopo local. Ruff e mypy permanecem no backend.

### T03.1 · Documentação de segurança após a auditoria de 8cad54e

O titular solicitou implementar os documentos recomendados na auditoria. A [política pública](../SECURITY.md) orienta relatos e o [guia de desenvolvimento](SECURITY.md) distingue evidências de controles propostos. A revisão antes da T04 organiza o acompanhamento dessas propostas. Exigir PRs mudaria o fluxo de push direto previsto no AGENTS.md e segue em avaliação. A entrega documental preserva as autorizações vigentes.

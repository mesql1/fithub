# FitHub — Requisitos do sistema
Versão 0.1 | 2026-12-23 | Proposta de especificação
Fonte: PRODUCT.md v0.1 (M01–M13). Complemento: BUSINESS_RULES.md.
Nome provisório. Requisitos abaixo são baselines de planejamento; não são evidências de implementação.

## 1. Convenções
- P0: obrigatório para MVP público. Fase A (M01–M09) é a experiência pessoal; Fase B (M10–M13) é compartilhamento/versionamento público. A infraestrutura de versões necessária às sessões nasce na Fase A.
- P1: evolução posterior ao MVP; não bloquear P0. P2: pesquisa futura.
- Cada RF/RNF possui ID estável, requisito e aceitação verificável. Critérios não especificam código nem contrato de API.
- Ator autenticado: titular de conta; proprietário: titular com controle do recurso; visitante: sem autenticação. Administrador não é uma permissão pública; recursos operacionais serão especificados separadamente.
- Toda operação proibida deve falhar sem modificar dados nem revelar conteúdo privado.
- O cliente nunca determina sozinho permissões nem resultados de sincronização.

## 2. Requisitos funcionais P0
### Identidade e perfil (M01)
| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-001 | Cadastro e validação de identidade pelo mecanismo escolhido. | Acesso ao perfil exige confirmação de e-mail assinada pelo provedor (RN-45). Identidade válida cria uma conta única; duplicação não cria segunda conta; falha retorna orientação segura. |
| RF-002 | Login, logout e restauração de sessão autenticada. | Credencial válida permite acesso; inválida não permite; logout invalida/encerra a sessão correspondente e limpa estado privado local quando seguro. |
| RF-003 | Recuperação de acesso. | Titular pode iniciar recuperação; identificadores não existentes não são revelados indevidamente; credencial/link de recuperação expirado ou usado não funciona. |
| RF-004 | Perfil configurável: nome de exibição, identificador público único, bio e avatar opcionais. | Titular edita os campos válidos; terceiro não edita; identidade privada não aparece na resposta pública. |
| RF-005 | Acesso e privacidade. | Visitante lê apenas conteúdo expressamente público; usuário autenticado não acessa sessões, rascunhos ou planos privados de terceiros por troca de identificador. |
| RF-006 | Exportação e solicitação de exclusão dos próprios dados. | Titular autenticado recebe seus dados em formato estruturado legível por máquina; solicitação tem confirmação e estado; acesso público à conta removida é revogado conforme política de retenção a definir antes do lançamento. |

### Catálogo, planos e mídia (M02–M03)
| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-007 | Buscar exercícios por nome e grupo muscular quando cadastrado. | Consulta retorna catálogo permitido; sem resultados mostra estado vazio; catálogo inicial tem origem/licença registrada. |
| RF-008 | Criar exercícios personalizados com nome, descrição, grupo muscular e mídia opcionais. | Exercício pertence ao usuário; alterações não modificam snapshots/sessões anteriores; inválidos são recusados. |
| RF-009 | Criar plano privado com nome, descrição, imagem opcional e divisões. | Novo plano abre com identificador único, proprietário e privacidade padrão. |
| RF-010 | Selecionar template opcional PPL, ABC, ABCDE, Upper/Lower, Full Body ou personalizado. | Template gera divisões editáveis, sem prescrição individual automática; plano sem template aceita nomes livres. |
| RF-011 | Criar, renomear, ordenar e remover divisões. | Ordem persistida é restaurada; remover do rascunho não altera versões anteriores. |
| RF-012 | Adicionar, remover, reordenar exercícios em divisão e configurar séries, faixa ou alvo de repetições, carga opcional, descanso e observações. | Valores válidos persistem na ordem selecionada; dados inconsistentes são recusados com erro por campo; versão anterior permanece intacta. |
| RF-013 | Editar rascunho sem alterar conteúdo publicado. | Mudança aparece no rascunho após reabrir; versão publicada continua byte/semanticamente equivalente. |
| RF-014 | Arquivar/restaurar plano próprio. | Arquivado deixa de iniciar novas sessões e de aparecer em descoberta; histórico continua acessível ao dono; restauração não republica automaticamente. |
| RF-015 | Adicionar/remover mídia de plano e referência de mídia em exercício. | Arquivo permitido é exibível pelo público autorizado; tipo/tamanho inválido é negado; acesso privado bloqueado mesmo via URL conhecida; versões retêm referências necessárias. |

### Sessão em tempo real (M04–M06)
| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-016 | Iniciar sessão escolhendo plano, versão/snapshot e divisão. | Sessão possui ID, início, estado em andamento e cópia imutável referenciada da divisão; alteração posterior do plano não modifica sessão. |
| RF-017 | Exibir exercícios e séries planejadas, realizadas e restantes; progresso em tempo real. | Marcar/desmarcar série atualiza contadores imediatamente; adicionar/remover série recalcula denominador de execução, distinguindo do plano original; 0 séries não causa divisão por zero. |
| RF-018 | Registrar carga, repetições e conclusão de cada série; valores podem ser editados durante sessão. | Carga zero é válida; carga ausente difere de zero; números inválidos são rejeitados; editar antes de finalizar preserva registro explícito. |
| RF-019 | Adicionar/remover séries da sessão ativa, sem publicar versão do plano. | Alteração afeta somente sessão; remover série já concluída exige confirmação e retira apenas aquele registro ativo. |
| RF-020 | Consultar último registro finalizado de exercício do próprio usuário. | Mostra data, séries/valores realmente realizados do exercício de identidade correspondente; ausência é representada sem inventar valores. |
| RF-021 | Exibir duração da sessão e cronômetro de descanso. | Duração deriva do início/fim; descanso inicia, pausa/retoma ou encerra sob controle do usuário; reabrir tela não reinicia arbitrariamente; expiração não conclui série automaticamente. |
| RF-022 | Retomar sessão ativa ao retornar à navegação ou abrir app. | Se sessão ativa existe, app permite retomá-la; tentativa de iniciar outra oferece retomar ou descartar explicitamente a anterior; nenhuma perda silenciosa. |

### Persistência e sincronização da sessão (M07)
| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-023 | Persistir alterações da sessão localmente antes de confirmar gravação na interface. | Após confirmação visível, encerrar processo e reabrir recupera séries registradas e estado do treino; erro local é mostrado sem falsa confirmação. |
| RF-024 | Continuar uma sessão previamente iniciada quando a rede estiver indisponível, inclusive registrar e finalizar localmente. | Com sessão acessível localmente, desligar rede, editar série, fechar/reabrir, finalizar: dados persistem e ficam pendentes; iniciar plano não carregado offline não é prometido. |
| RF-025 | Sincronizar operações pendentes ao restabelecer rede. | Repetição da mesma operação não duplica série/sessão; ordem e dependências observadas; finalização chega após alterações anteriores; retentativas controladas. |
| RF-026 | Mostrar estado de gravação/sincronização e permitir recuperar erros. | Estados local salvo, pendente, sincronizado, falha/conflito são distinguíveis; sessão finalizada localmente não é anunciada como sincronizada antes de confirmação do servidor. |
| RF-027 | Proteger contra conflito de sessão entre dispositivos. | Mutação não compatível com revisão/estado do servidor é rejeitada sem sobrescrever silenciosamente; cópia pendente permanece recuperável; interface orienta resolução simples. Não há merge automático no MVP. |

### Finalização e histórico (M08–M09)
| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-028 | Finalizar sessão inteira ou parcial explicitamente. | Pelo menos uma série concluída é exigida para uma sessão válida; incompletude é indicada; sessão com zero séries realizadas pode ser descartada, não conta na frequência. |
| RF-029 | Descartar sessão ativa com confirmação. | Descartada não aparece como realizada e não conta nas métricas; repetição da operação não cria registro duplicado. |
| RF-030 | Visualizar resumo da sessão: duração, séries concluídas, exercícios trabalhados e volume quando cálculo é aplicável. | Total deriva dos registros concluídos; exercícios parcialmente executados são identificados; faltas ficam explícitas; nenhum volume fictício é mostrado. |
| RF-031 | Histórico privado com filtros de período e plano, paginação e detalhe da sessão. | Titular localiza sessão finalizada e sua versão original; terceiros não acessam; alterações de plano não mudam o detalhe. |
| RF-032 | Calendário de frequência com número de sessões por dia e contagem distinta de dias ativos. | Sessões finalizadas válidas agrupadas pelo dia local de início; múltiplas sessões no mesmo dia aumentam sessões, não dias ativos; descartadas excluídas. |
| RF-033 | Consultar totais básicos: sessões, dias ativos, séries realizadas e evolução de carga/repetições de exercício selecionado. | Valores conciliáveis com histórico; sem dados há estado vazio; não comparar volumes incompatíveis como indicador clínico. |

### Publicação, descoberta, favoritar (M10–M11)
| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-034 | Tornar plano público após revisão do conteúdo publicado. | Ação explícita altera visibilidade só de versão escolhida como atual pública; rascunho, sessões e dados privados permanecem privados. |
| RF-035 | Compartilhar link estável do plano público e revogar acesso tornando-o privado. | Link abre conteúdo publicado autorizado; privado deixa de estar disponível mesmo com link antigo, em resultados e mídia protegida; cache respeita revogação. |
| RF-036 | Perfil público configurável com planos atualmente públicos não arquivados. | Visitante vê apenas campos autorizados; titular escolhe informações exibidas; histórico/frequência nunca públicos por padrão. |
| RF-037 | Explorar planos públicos, buscar por nome e divisão e paginar. | Resultados estáveis e filtrados por visibilidade; privado/arquivado ausentes mesmo por consulta direta. |
| RF-038 | Favoritar/desfavoritar plano público e consultar favoritos permitidos. | Par usuário/plano é único; operação repetida idempotente; revogação de acesso impede leitura do conteúdo e mostra indisponibilidade sem revelar dados. |
| RF-039 | Reportar conteúdo público e oferecer canal de moderação. | Usuário autenticado envia motivo; registro acessível somente a operação autorizada; moderação pode ocultar conteúdo público e registrar motivo. |

### Versões e cópias (M12–M13)
| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-040 | Criar versão imutável a partir do rascunho válido com número sequencial e mensagem opcional. | Versões têm IDs únicos e ordem; publicação concorrente não duplica número; nenhuma atualização altera conteúdo existente. |
| RF-041 | Consultar histórico de versões e detalhes autorizados. | Proprietário vê versões privadas e públicas; visitante vê somente versões publicamente divulgadas de plano público; rascunho nunca aparece. |
| RF-042 | Criar cópia independente de versão pública autorizada com atribuição. | Cópia começa privada e tem proprietário e identificador novos; conteúdo inicial equivalente; mantém identificadores de origem/versão e atribuição permitida. |
| RF-043 | Alterar e versionar cópia como plano próprio. | Edição, versão ou execução da cópia não altera plano original; privação posterior da origem não revoga cópia legítima; origem indisponível não revela conteúdo privado. |
| RF-044 | Preservar snapshots privados necessários às sessões iniciadas em rascunhos. | Iniciar de rascunho congela conteúdo de uso privado; não aumenta exposição pública nem publica versão visível sem consentimento; reedição não altera snapshot. |

## 3. Evoluções (fora do MVP)
| ID | Prioridade | Requisito e aceitação futura resumida |
|---|---|---|
| RF-101 | P1 | Substituir/reordenar exercícios durante execução; preservar prescrição inicial e registrar desvios. |
| RF-102 | P1 | Observações da sessão/série, RPE/RIR opcionais; validar escala e exibir sem inferência clínica. |
| RF-103 | P1 | Corrigir sessão finalizada com revisão rastreável; histórico original e novo permanecem auditáveis. |
| RF-104 | P1 | Comparar versões com adição, remoção, alteração e ordem em nível semântico. |
| RF-105 | P1 | Comentários e sugestões estruturadas; proprietário revisa, aprova ou rejeita; incorporação cria nova versão, conflitos exigem resolução. |
| RF-106 | P1 | Notificações, seguidores, feed e controles de abuso específicos. |
| RF-107 | P1 | Offline ampliado e colaboração multi-dispositivo com política de conflito mais rica. |
| RF-108 | P2 | IA analisa tendências e auxilia na elaboração de propostas; identificação, consentimento, avaliações de qualidade e revisão antes de aplicação. Sem prescrição médica automatizada. |
| RF-109 | P2 | Gestão de alunos, marketplace e monetização após validação. |

## 4. Requisitos não funcionais
Metas quantitativas são iniciais de engenharia, não garantias de produção. Validar em ambiente representativo antes do lançamento; ajustar mediante decisão registrada.
| ID | Dimensão | Requisito e verificação |
|---|---|---|
| RNF-001 | Autorização | Política de acesso server-side por recurso e operação; testes negativos para outro usuário, visitante e proprietário. Nunca confiar apenas em ID ou visibilidade no cliente. |
| RNF-002 | Identidade | Utilizar mecanismo estabelecido de autenticação, armazenamento seguro de credenciais/tokens conforme arquitetura; nunca registrar senha/token em logs. Testar expiração, revogação e recuperação. |
| RNF-003 | Segurança web/API | TLS em produção; validação e limites de requisição, rate limit em autenticação e endpoints abusáveis; proteção CSRF quando cookies, CORS restrito, sanitização de conteúdo exibido. Testes pertinentes ao mecanismo escolhido. |
| RNF-004 | Mídia | Tipo real verificado, limites configurados, nomes gerados, autorização de leitura e remoção; sem execução de anexos; retenção de referências auditável. |
| RNF-005 | Privacidade | Minimizar dados, separação público/privado, exportação/exclusão, política de retenção e consentimentos aplicáveis validados antes de lançamento; testes de vazamento via API/busca/cache/mídia. |
| RNF-006 | Durabilidade | Escrita de sessão confirmada localmente deve sobreviver a encerramento do app; operação persistida do servidor é transacional; testes de interrupção, retomada, repetição e conflito. Ressalva: perda física do dispositivo ou limpeza do armazenamento antes de sincronizar não é recuperação garantida. |
| RNF-007 | Responsividade | Controle de série deve responder visualmente em até 150 ms p95 em dispositivo de referência com sessão local; medição sob condições declaradas. Feedback de pendência não equivale a confirmação remota. |
| RNF-008 | API | Meta preliminar p95 até 500 ms para leituras/escritas usuais de sessão e plano, excluídos uploads, rede do cliente e dependências externas, em cenário inicial de teste de 20 usuários simultâneos e dados representativos. Registrar ambiente e resultado, revisar capacidade antes de lançar. |
| RNF-009 | Acessibilidade | Contraste legível, foco visível/navegação por teclado na web, rótulos de controles, alternativas a cor, leitor de tela e alvos confortáveis no mobile; testar jornada J01 manualmente e ferramenta automatizada onde aplicável. |
| RNF-010 | Compatibilidade | Web responsiva e Android/iOS planejados; matriz de dispositivos/navegadores e versões suportadas aprovada antes do release. Não declarar plataforma validada sem teste real ou emulador apropriado. |
| RNF-011 | Integridade | Unicidade, referências, transações, imutabilidade e versionamento de schema garantidos por banco/aplicação; testar concorrência, publicação e FK/constraints. |
| RNF-012 | Observabilidade | Logs estruturados com identificador de correlação e erros sem PII desnecessária; métricas de erro, latência e falhas de sincronização; diagnóstico de falha sem expor dados sensíveis. |
| RNF-013 | Operação | Backup/restauração testados antes de produção; objetivos iniciais propostos RPO <= 24 h e RTO <= 8 h para MVP, revisar conforme infraestrutura e maior exigência de proteção; perda de sessão confirmada é incidente crítico. |
| RNF-014 | Manutenção | Monólito modular FastAPI, tipos/contratos OpenAPI, migrations Alembic, adaptadores de serviços externos, linter, formatação, CI e testes determinísticos; dependências declaradas e instalações reproduzíveis. |
| RNF-015 | Testabilidade | Cobrir casos de aceitação P0 e módulos críticos com testes unitários/integração/E2E proporcionais; falhas críticas bloqueiam release. Não adotar cobertura arbitrária como único indicador. |
| RNF-016 | Localização | UI inicial em português brasileiro (hipótese); unidade kg padrão, preferência lb prevista, datas/horas conforme fuso escolhido; armazenar instantes UTC e valores decimais normalizados; evitar dependência de locale na lógica de negócio. |
| RNF-017 | Ética e comunicação | Não apresentar métricas como diagnóstico nem incentivar excesso; métricas com definição clara; IA futura exige consentimento e avaliação; sem alegações de saúde não validadas. |

## 5. Matriz de rastreabilidade
| PRD | Requisitos |
|---|---|
| M01 | RF-001–006 |
| M02 | RF-007–014 |
| M03 | RF-015 |
| M04 | RF-016–017, RF-022, RF-044 |
| M05 | RF-018–020 |
| M06 | RF-021 |
| M07 | RF-023–027 |
| M08 | RF-028–030 |
| M09 | RF-031–033 |
| M10 | RF-034–036 |
| M11 | RF-037–039 |
| M12 | RF-040–041, RF-044 |
| M13 | RF-042–043 |
| J01 | RF-009–013, RF-016–021, RF-028–033 |
| J02 | RF-022–027 |
| J03 | RF-034–038, RF-042–043 |
| J04 | RF-013, RF-040–041, RF-044 |
| J05 | RF-005, RF-034–036, RF-038, RF-042–043 |

## 6. Casos críticos de aceitação (cenários)
- AT-01: U1 cria plano privado; U2 adivinha ID e tenta ler/editar, incluindo mídia. Todas as operações privadas são negadas, sem mutação.
- AT-02: U1 inicia sessão em V1; publica V2 com exercícios diferentes; sessão e histórico continuam usando V1.
- AT-03: sessão com 5 séries; concluir 2, aumentar para 6, concluir mais 1, desmarcar 1; mostrar 2/6 e preservar prescrição original de 5.
- AT-04: iniciar online, ficar offline, marcar série, fechar/reabrir e finalizar parcial; reabrir ainda mostra dados; reconectar e enviar mesma fila duas vezes; existe uma sessão e uma ocorrência de cada operação.
- AT-05: duas sessões válidas no mesmo dia local e outra descartada; calendário mostra duas sessões, um dia ativo; sessão descartada não entra no volume.
- AT-06: visitante copia link público; proprietário torna privado; busca, link e mídia privada não expõem conteúdo; cópia legítima previamente criada pelo U2 permanece independente.
- AT-07: copiar V1 pública, alterar cópia e publicar V2 própria; origem continua inalterada e vínculo de origem permanece.
- AT-08: falha de armazenamento local: UI não confirma gravação; falha remota após gravação local: UI indica pendência e permite tentar novamente.
- AT-09: duas mutações conflitantes de dispositivos; servidor recusa revisão desatualizada e preserva fila local sem sobrescrever por último timestamp.
- AT-10: tentativa de finalizar sessão sem série concluída; não cria frequência; descarte encerra a sessão.
- AT-11: conta A não pode acessar exportação de B; exclusão revoga acesso segundo política definida e preserva somente o necessário permitido.
- AT-12: publicação concorrente preserva sequência única e snapshots distintos ou retorna conflito explícito; nenhuma versão é alterada.

## 7. Pontos de validação
- Regras propostas sem solicitação explícita: uma sessão ativa por conta; mínimo de uma série para finalização válida; leitura pública sem login; arquivamento revoga publicação; correção após conclusão P1; pt-BR/ kg padrão; política de conflitos conservadora. Revisáveis antes de implementar.
- Exportação/exclusão e moderação básica são requisitos de segurança/confiança adicionados ao MVP público, sem definir compliance legal somente com este documento.
- Configuração do Auth0 e provedor de armazenamento, limites concretos de mídia/quantidades, matriz de plataformas, retenção, política de conta e métricas serão fechados no projeto técnico e antes do lançamento.
- Nenhuma API, banco, tela ou teste foi implementado por este documento.

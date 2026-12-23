# FitHub — Product Requirements Document
Versão: 0.1 | Status: proposta para aprovação | Data: 2026-12-23

> FitHub é um nome de trabalho, não uma identidade comercial validada. Este documento define o produto, não autoriza implementação integral nem fixa contratos técnicos ainda não especificados.

## 1. Visão
Uma plataforma pessoal e colaborativa para criar, executar, acompanhar, compartilhar e evoluir planos de musculação. O usuário deve obter valor mesmo sem participar da comunidade. O uso durante uma sessão de treino é tão importante quanto montar o plano.

Proposta: "Crie seu treino, registre o que realmente fez e evolua sua rotina com autonomia."

## 2. Problema e oportunidade
- Fichas e mensagens informais tornam o acompanhamento e compartilhamento de rotinas menos convenientes.
- O planejamento de um treino não representa necessariamente aquilo que foi executado.
- Cópias e adaptações de planos frequentemente perdem autoria, contexto e histórico.
- A comunidade pode compartilhar ideias de maneira estruturada, sem exigir familiaridade com Git.
- Hipótese de produto: combinar registro de sessão com planos versionados gera utilidade recorrente e diferenciação. Validar com usuários; não presumir exclusividade no mercado.

## 3. Público e necessidades
- Primário: praticantes de musculação que desejam acompanhar frequência, registrar sessões e construir rotinas.
- Primário: amigos que querem compartilhar e adaptar seus treinos.
- Secundário: entusiastas que experimentam diferentes divisões e acompanham mudanças.
- Futuro: profissionais de educação física que publiquem ou acompanhem planos, sujeito a levantamento específico.
- Não exigir conhecimentos de programação, Git ou terminologia de treinamento avançada para usar o básico.

## 4. Princípios
1. Mobile-first na execução: poucos toques, controles adequados a uma mão, alta legibilidade.
2. Web e mobile compartilham regras e dados; web pode priorizar edição e descoberta, mobile prioriza execução. Ambos devem permitir os fluxos essenciais quando habilitados.
3. Privacidade por padrão dos registros pessoais; publicação de planos é uma ação deliberada.
4. Manter o histórico factual de execução separado do planejamento.
5. Preservar origem e autoria das cópias.
6. Não recompensar excesso de atividade; frequência reflete sessões registradas, sem metas universais.
7. IA é opcional no futuro; não é requisito de funcionamento e não substitui avaliação profissional.
8. A interface será original e acessível, sem copiar visualmente o GitHub ou outros aplicativos.

## 5. Conceitos do domínio
- Conta/perfil: identidade pública configurável, com dados privados separados.
- Exercício: item de catálogo ou personalizado, com nome, grupo muscular opcional, descrição e mídia opcional.
- Plano de treino: organização de divisões, exercícios e parâmetros planejados; pode ser público ou privado.
- Divisão: unidade de treino como A, B, Push, Pull, Legs ou nome livre.
- Versão salva é um snapshot imutável do conteúdo de um plano. Torná-la pública exige uma ação separada (RN-37).
- Rascunho: edição ainda não publicada de um plano, independente de versões anteriores.
- Sessão: execução de uma divisão, vinculada à versão ou snapshot imutável usado no início.
- Série realizada: dados reais de uma série, como repetições, carga e estado de conclusão. Unidades e tipos detalhados serão definidos nos requisitos.
- Cópia (fork): plano independente com referência à origem e à versão copiada.
- Sugestão: alteração estruturada proposta ao proprietário, prevista após MVP.

Templates opcionais: PPL, ABC, ABCDE, Upper/Lower, Full Body e personalizado. Nenhum template define automaticamente prescrição individual obrigatória.

## 6. MVP e critérios de aceitação em nível de produto
| ID | Área | Entrega | Aceitação resumida |
|---|---|---|---|
| M01 | Conta | Cadastro, login, logout, perfil e recuperação de acesso | Conta autenticada acessa seus próprios dados; operações de terceiros são negadas. |
| M02 | Construção | Criar, editar, arquivar planos; escolher template ou divisão livre; adicionar exercícios, ordem, séries, repetições, descanso e observações | Usuário constrói e reabre um plano válido sem perda de dados. |
| M03 | Mídia | Descrição e imagem opcional no plano; referência de mídia opcional nos exercícios | Mídia válida pode ser exibida, removida e protegida segundo visibilidade do recurso. |
| M04 | Execução | Iniciar sessão de uma divisão, mostrar progresso, séries e exercícios restantes | Ao iniciar, lista e parâmetros são preservados; mudanças futuras no plano não alteram a sessão. |
| M05 | Registro | Informar cargas e repetições, marcar/desmarcar série, adicionar/remover séries da sessão | Registro real pode divergir do planejado sem alterar automaticamente o plano. |
| M06 | Tempo | Duração da sessão e descanso configurável | Cronômetros não invalidam o registro; o estado é recuperável ao voltar à tela. |
| M07 | Continuidade | Salvamento automático, retomada após fechar/reabrir; persistência local dos dados ainda não sincronizados | Interrupção temporária/reabertura não elimina registros confirmados localmente; estado de sincronização é visível. |
| M08 | Finalização | Finalizar, consultar resumo ou descartar sessão, mesmo sem realizar todas as séries | Sessão finalizada fica no histórico; descartada não conta para frequência nem estatísticas. |
| M09 | Histórico | Consultar sessões e últimos registros; calendário de frequência e resumo básico | Histórico apresenta dados reais e mantém versão utilizada; calendário usa data local definida pelo usuário. |
| M10 | Publicação | Publicar/privatizar planos, perfil e link de compartilhamento | Visitantes autorizados veem conteúdo permitido; dados de execução não são publicados junto por padrão. |
| M11 | Descoberta | Listar/buscar planos públicos, por nome e divisão; favoritar | Usuário localiza planos públicos e recupera favoritos permitidos. |
| M12 | Versionamento | Histórico de versões, publicação de snapshot e consulta de versão | Versões publicadas não são sobrescritas; mudanças não reescrevem histórico de sessões. |
| M13 | Cópia | Copiar versão pública para plano próprio, preservando referência de origem | Cópia é independente; modificar cópia não modifica a origem. |

Prioridades: M01–M09 formam o MVP pessoal; M10–M13 completam o MVP público e validam a hipótese colaborativa. A sequência não altera o escopo final; release interno pode antecipar os fluxos pessoais.

## 7. Jornadas essenciais
### J01 — criar e executar
Autenticar → criar plano/divisão → adicionar exercícios e parâmetros → salvar/publicar versão → selecionar divisão → iniciar sessão → marcar séries e registrar resultados → finalizar → consultar resumo e frequência.
### J02 — retomar treino
Iniciar sessão → registrar parte dos dados → app é fechado ou rede fica temporariamente indisponível → reabrir → recuperar a sessão → sincronizar quando possível → continuar ou finalizar.
### J03 — compartilhar e adaptar
Criar plano → publicar explicitamente → compartilhar link → outra conta vê o plano permitido → copia versão → personaliza a própria cópia → executa sem afetar original.
### J04 — evolução
Selecionar plano → editar rascunho → publicar nova versão → consultar versões anteriores → executar a nova versão → conferir que histórico anterior se mantém.
### J05 — controle de privacidade
Criar plano privado → decidir publicar → revisar o conteúdo público → revogar visibilidade → verificar ausência em busca e acesso público. Cópias próprias legitimamente criadas não são automaticamente apagadas; política de origem e remoção será detalhada.

## 8. Regras fundamentais (resumo, detalhamento posterior)
- Todo plano tem proprietário; edição e publicação requerem autorização.
- Plano privado por padrão; busca/links públicos não contornam autorização.
- Uma versão publicada é imutável; mudanças geram nova versão, não reescrita.
- Iniciar treino a partir de rascunho, se permitido, exige congelar um snapshot equivalente.
- Sessão tem estado (em andamento, finalizada, descartada); não se presume conclusão por completar todas as séries.
- Sessão finalizada pode ser parcial; o produto deve exibir isto sem confundir com execução integral.
- Dados efetivamente registrados são distintos da prescrição. Alterar séries durante execução não publica nova versão.
- Cópia referencia versão e autoria originais; regras para indisponibilidade, exclusão e atribuição precisam de especificação.
- Frequência usa sessões válidas finalizadas, com regras explícitas de dia/fuso. Várias sessões no mesmo dia não equivalem a vários dias ativos.
- Favoritos e compartilhamento não concedem permissão adicional.
- Dados pessoais de desempenho não são públicos automaticamente.
- Explicitar operações destrutivas, oferecer exclusão de conta/dados conforme requisitos definidos e controlar acesso em backend.
- Sugestões por IA ficam identificadas e requerem revisão humana antes de aplicação/publicação.

## 9. Não incluído no MVP
- Pull requests completos, comparação detalhada/merge de versões, comentários, seguidores, feed e notificações push.
- Gestão de alunos, marketplace, pagamentos, monetização e prescrições automatizadas.
- Agentes de IA, recomendações personalizadas e avaliações clínicas.
- Integração com wearables; gamificação competitiva.
- Sincronização offline completa de todos os recursos ou multi-dispositivo concorrente avançada. A recuperação local da sessão ativa e sincronização de seus registros (M07) não são adiadas.
- Integrações sociais externas além de compartilhamento por link.

## 10. Qualidade e restrições
- Autorização verificada no servidor por recurso; segredos não entram no repositório.
- Validação de entrada e uploads; limites e política de mídia serão especificados.
- Sessão ativa deve manter feedback claro para persistência e falhas de sincronização; não declarar que dados estão sincronizados quando não estão.
- Interface responsiva, legibilidade e controles acessíveis; estado de foco, carregamento, erro, vazio e recuperação.
- Testes devem cobrir fluxo pessoal, versões, cópia, privacidade, persistência e regressões.
- Planejamento inicial de stack: FastAPI/Python, PostgreSQL, SQLAlchemy, Alembic, Pydantic, Next.js/TypeScript, React Native/Expo; monólito modular, API REST/OpenAPI. Detalhes e versões serão definidos na arquitetura; não trocar stack sem justificativa e aprovação.
- Docker para ambiente de desenvolvimento; Git e CI. Auth0 escolhido. Hostinger é a preferência de hospedagem. Storage em aberto.

## 11. Indicadores de validação
Instrumentar somente dados necessários e de forma transparente; metas abaixo são hipóteses propostas, não benchmarks de mercado.
- Ativação: percentual de novas contas que finaliza uma primeira sessão em até 7 dias (hipótese inicial: 40%).
- Retenção: percentual de contas ativadas que finaliza sessão na quarta semana (hipótese: 25%).
- Utilidade colaborativa: percentual de usuários ativos mensais que compartilha ou copia pelo menos um plano (hipótese: 15%).
- Confiabilidade: incidência de sessões com perda de registros reportada; meta qualitativa de zero perda conhecida antes de publicar MVP.
- Teste qualitativo: praticantes conseguem criar, executar, retomar, compartilhar e copiar um plano sem orientação. Validar inicialmente com 5–10 voluntários; amostra exploratória, não estatística.

## 12. Gate de lançamento
- Fluxos J01–J05 demonstrados em ambiente de teste, nas plataformas incluídas.
- Aceitação dos itens M01–M13 registrada com evidência; bugs críticos de autorização, perda de dados ou histórico resolvidos.
- Testes automatizados e manuais executados, falhas restantes explicitadas.
- Usuário consegue compreender privacidade e recuperar sessão interrompida.
- Política de privacidade, ciclo de vida dos dados, requisitos aplicáveis às lojas e distribuição revisados antes de publicação pública.
- Propriedade do nome/marca e identidade verificadas antes de adoção comercial.

## 13. Roadmap
- Fase A: experiência pessoal (M01–M09).
- Fase B: MVP compartilhável/versionável (M10–M13).
- Fase C: colaboração estruturada, comentários, comparação, propostas, incorporação e comunidade.
- Fase D: uso de IA para sumarizar dados e auxiliar na elaboração de treinos e sugestões, com explicabilidade, consentimento, controles e avaliações próprias.
- Fase E: expansão para profissionais e possíveis modelos de negócio, após validação.
- Plataforma de lançamento e datas ainda não determinadas; nenhuma promessa de prazo.

## 14. Decisões pendentes
| Tema | Posição inicial | Quando decidir |
|---|---|---|
| Nome e marca | FitHub provisório | Identidade e pesquisa de mercado |
| Plataforma de lançamento | Mobile-first; web, Android e iOS no objetivo | Roadmap de release; capacidade real de testes em iOS |
| Identidade | Cadastro e login obrigatórios para criar/registrar | Arquitetura de autenticação |
| Visibilidade pública | Privado por padrão; leitura pública de planos publicados é proposta | Requisitos e UX |
| Edição de sessão finalizada | Fora do MVP conforme RN-23. Correção rastreável em RF-103 | Pós-MVP |
| Offline | Retomada local da sessão ativa no MVP; sincronização mais ampla depois | Arquitetura e critérios de testes |
| Mídia e hospedagem | Provedor aberto | Arquitetura |
| Catálogo de exercícios | Catálogo inicial e exercícios personalizados; origem/licenças pendentes | Requisitos e dados |
| Monetização | Fora do MVP | Pós-validação |
| Segurança, privacidade e retenção | Especificar controles, exclusão, exportação e retenção | Requisitos e arquitetura |
| Métricas | Hipóteses iniciais; revisar com descoberta | Validação do produto |

## 15. Próxima etapa
Aprovar ou revisar esta proposta. Depois detalhar requisitos funcionais/não funcionais com critérios testáveis, regras de negócio, arquitetura, dados, contratos, fluxos UX, roadmap e instruções de agentes. Ao final, entregar um pacote de documentos e um prompt de bootstrap que instrua o Codex a ler os documentos, planejar a primeira fatia vertical, implementar incrementalmente, testar e registrar alterações; não construir todo o produto em uma única execução.


## Atualização 0.2 · 23/12/2026
FitHub é o nome de trabalho. Existem apps de fitness com esse nome. Validar marca, domínio e identificadores antes do lançamento. Centralizar o nome de exibição em configuração.
Auth0 foi escolhido para autenticação. Em T02 validar clientes separados para Next.js e Expo, API com audience própria, PKCE no mobile sem segredo embutido e validação do token de acesso no FastAPI. O backend decide permissões. Manter T01 executável localmente sem credenciais.
A preferência de hospedagem é uma VPS Hostinger para web e API com Docker Compose. Dimensionamento, banco, mídia, backups e custos serão decididos durante o desenvolvimento antes do deploy. Não contratar nem publicar automaticamente. Resolver demais escolhas conforme a tarefa e registrar no histórico.

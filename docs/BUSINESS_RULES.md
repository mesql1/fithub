# FitHub — Regras de negócio e invariantes
Versão 0.1 | 2026-12-23 | Proposta de especificação
Referências: PRODUCT.md v0.1; REQUIREMENTS.md v0.1. IDs RN existentes no planejamento são preservados sempre que possível; desdobramentos adicionais detalham comportamento. RNF é uma categoria diferente.

## 1. Entidades e vocabulário
Usuário (titular e proprietário), plano, rascunho, versão, snapshot privado, divisão, definição de exercício, exercício planejado, série planejada, sessão, exercício em sessão, série realizada, cópia/origem, favorito e mídia. Uma divisão é uma rotina dentro de plano (não implica um dia fixo da semana). Um snapshot é um estado imutável do conteúdo, incluindo nomes/metadados necessários para entender o histórico, independente de alterações do catálogo.

## 2. Regras de propriedade, visibilidade e lifecycle
| ID | Regra / invariante | Exemplo ou exceção |
|---|---|---|
| RN-01 | Cada plano pertence a exatamente um usuário titular no MVP. | Não existe co-proprietário no MVP. |
| RN-02 | Plano nasce privado. Público significa acesso ao conteúdo liberado, não ao rascunho ou histórico pessoal. | Não é possível tornar público por acidente ao salvar rascunho. |
| RN-03 | Somente proprietário edita, arquiva, publica e revoga publicação. | Favoritar ou copiar não concede edição da origem. |
| RN-04 | Usuário autenticado pode copiar versão explicitamente pública de plano público não arquivado. | Visitante lê e deve autenticar para copiar. |
| RN-05 | Cópia preserva referência à origem imediata, versão de origem e atribuição disponibilizável. | Cadeia de proveniência pode ser reconstruída quando origens disponíveis; não expor perfil revogado. |
| RN-06 | Cópia recebe ID, proprietário, rascunho e histórico próprios; começa privada. | Modificar, arquivar ou publicar cópia nunca modifica origem. |
| RN-07 | Versão publicada é imutável; atualização gera outra versão. | Alterar imagem, parâmetros, ordem ou descrição no rascunho não reescreve versão. |
| RN-08 | Sessão referencia versão/snapshot imutável escolhido no início. | Rascunho executável gera snapshot privado, não publicação pública. |
| RN-09 | Histórico de execução não é recalculado a partir de versões atuais. | Nome original de exercício e parâmetros preservados no snapshot. |
| RN-10 | Proprietário controla contribuições futuras. | Aprovação cria nova versão; pull request fora do MVP. |
| RN-11 | Sessões, cargas, frequência, registros de desempenho são privados por padrão. | Publicar plano não publica sessão. |
| RN-12 | Campos públicos do perfil são explícitos; compartilhamento é decisão do titular. | E-mail e credenciais nunca constam no perfil público. |
| RN-13 | Frequência conta sessões válidas finalizadas (definição RN-32). | Distinguir sessões de dias ativos. |
| RN-14 | Sessão descartada não contribui para estatísticas de execução. | Operação pendente de descarte não deve ser anunciada como confirmada no servidor. |
| RN-15 | Sugestões de IA futuras são identificadas e revisadas antes de aplicação. | Agente não altera plano autonomamente por padrão. |

## 3. Sessão e registro
| ID | Regra / invariante |
|---|---|
| RN-16 | Sessão tem ID estável, dono, snapshot, divisão, instante de início, estado e, quando terminal, instante de fim. |
| RN-17 | Série de sessão possui identidade estável e posição de execução. Valores realizados são distintos dos planejados; concluir série exige número válido de repetições, admitindo carga ausente em modalidades sem carga mensurável. |
| RN-18 | Dados confirmados localmente são persistidos antes de feedback de sucesso; fila pendente sobrevive a reabertura. |
| RN-19 | Mudança de carga, quantidade ou execução de séries não publica nem altera automaticamente o plano. |
| RN-20 | Usuário pode concluir sessão parcial se pelo menos uma série estiver concluída. Não finalizar automaticamente ao marcar última série. |
| RN-21 | Histórico e registros anteriores acessíveis somente ao titular autorizado. |
| RN-22 | Sessões em andamento ou descartadas não entram em frequência finalizada (pendências locais podem aparecer separadamente). |
| RN-23 | Sessão terminal mantém registros factuais do momento de execução; correção pós-finalização não é permitida no MVP, salvo fluxo explícito de exclusão de dados. Correção rastreável é P1. |
| RN-24 | Compartilhamento de sessão ou frequência exige opção própria futura; não é consequência de compartilhar plano. |
| RN-25 | Uma sessão em andamento por conta, com unicidade transacional no servidor. Antes de iniciar outra, retomar ou descartar. Se offline, não iniciar outra sessão sem coordenação; sessão ativa já carregada continua utilizável. |
| RN-26 | Remover série concluída de sessão ativa exige confirmação. Identidade de outras séries permanece; remover série não altera a prescrição. |
| RN-27 | Repetições realizadas em série concluída: inteiro positivo; carga decimal não negativa ou ausente; não pressupor peso corporal como carga externa. Planejamento aceita alvo ou faixa positiva ordenada; descanso não negativo em segundos. Limites máximos operacionais serão definidos na validação. |
| RN-28 | Armazenar carga externa normalizada em kg com decimal de precisão definida no modelo, registrar unidade informada quando relevante e converter lb somente para apresentação/entrada; não usar float binário para cálculo persistido. |
| RN-29 | Uma série pode ser desmarcada em sessão ativa; marcação não significa conclusão da sessão. Série não concluída não entra nas métricas realizadas; valores preenchidos podem ser preservados para continuar editando. |
| RN-30 | Estado de sincronização é ortogonal ao estado de execução: pendente local, sincronizado, erro ou conflito. Não usar sucesso remoto antes de confirmação. |
| RN-31 | Operações de sincronização são identificadas de forma estável, idempotentes e ordenadas por dependência; revisão inesperada ou sessão terminal incompatível causa conflito e preservação local da tentativa, nunca sobrescrita silenciosa. |
| RN-32 | Frequência = contagem de sessões finalizadas com pelo menos uma série concluída (no servidor, ou separadas como pendentes locais). Dia ativo = data local de início com pelo menos uma sessão válida. Preservar fuso/data usados no registro para não mover histórico ao mudar preferência. |
| RN-33 | Duração = diferença não negativa entre início e fim; não desconta descanso no MVP. Cronômetro de descanso é auxiliar, não evidência de execução; não cria série ao expirar. |
| RN-34 | Exercício iniciado: >=1 série concluída; exercício completo: todas as séries de execução existentes concluídas e ao menos uma existente; progresso de séries = concluídas/total de séries de execução, 0 quando total 0. Prescrição original fica separada. |
| RN-35 | Volume de carga externa registrado = soma de carga externa normalizada × repetições para séries concluídas com carga mensurável; mostrar quando aplicável e indicar dados ausentes. Não equivaler esse volume a esforço, gasto energético ou efetividade. |

### Máquina de estados — sessão
```mermaid
stateDiagram-v2
  [*] --> EmAndamento: iniciar
  EmAndamento --> Finalizada: finalizar (>=1 série feita)
  EmAndamento --> Descartada: confirmar descarte
  Finalizada --> [*]
  Descartada --> [*]
```
Não há reabertura de estado terminal no MVP. Uma operação terminal repetida com mesma identidade recebe resultado equivalente, sem duplicar efeito. Finalização local indica pendência até confirmação remota; descarte de sessão com operações pendentes preserva a ordem e não reativa a sessão.

## 4. Versionamento e proveniência
| ID | Regra / invariante |
|---|---|
| RN-36 | Plano tem rascunho atual e zero ou mais versões sequenciais; publicar versão requer conteúdo válido: pelo menos uma divisão com pelo menos um exercício e uma série planejada; outras divisões executáveis também devem ser não vazias. Rascunho pode ser incompleto. |
| RN-37 | Criar versão imutável e tornar versão publicamente acessível são ações relacionadas, porém distintas. Versão privada é utilizável pelo titular; publicar plano exige escolher uma versão válida e ação explícita. |
| RN-38 | Numeração sequencial por plano e vínculo com versão anterior são atômicos; atualização concorrente retorna nova revisão válida ou conflito explícito. Snapshots privados de execução não consomem a numeração pública/visível de versões. |
| RN-39 | Visitante consulta somente versões explicitamente divulgadas de plano atualmente público. A publicação da atual não divulga retroativamente as versões privadas. Rascunhos e snapshots privados nunca são acessíveis via URL pública. |
| RN-40 | Arquivamento bloqueia novas sessões, novas cópias e descoberta/publicação. Sessões anteriormente iniciadas podem ser concluídas; histórico e versões seguem acessíveis ao dono. Restaurar mantém privado até republicação explícita. |
| RN-41 | Privatização ou moderação invalida acesso público ao plano, versões e mídia associada, inclusive URLs/cache. Cópias legítimas preexistentes continuam independentes. Conteúdo original não é recuperável através da referência à origem. |
| RN-42 | Exclusão de conta ou indisponibilidade da origem não apaga automaticamente a cópia de outro usuário; referências podem ser tombstones sem dados pessoais indevidos. Política legal, de licença, moderação e retenção deve ser definida antes de publicar. |
| RN-43 | Imagens e referências de exercício necessárias a versões/snapshots não são fisicamente removidas sem política de retenção e anonimização; privacidade prevalece sobre URL antiga. |
| RN-44 | Templates são estruturas de divisões e não tipos rígidos de plano. Usuário pode renomear/reordenar/adicionar/remover divisões. Não impor dias fixos ou prescrição automática. |
| RN-45 | A API exige e-mail confirmado para criar, ler ou editar o perfil. | Aceitar a confirmação informada pelo Auth0 para senha e Google. A sessão do provedor sozinha não libera acesso. |

### Matriz mínima de autorização (MVP)
| Operação | Visitante | Autenticado não proprietário | Proprietário |
|---|---|---|---|
| Ler plano público e versão divulgada | Sim | Sim | Sim |
| Ler plano privado, rascunho, snapshot privado | Não | Não | Sim |
| Criar plano próprio | Não | Sim | Sim |
| Editar/publicar/arquivar plano | Não | Não | Sim |
| Copiar versão pública | Não | Sim | Sim (cópia própria permitida) |
| Favoritar plano público | Não | Sim | Sim |
| Ler/editar sessão de terceiro | Não | Não | Somente titular da sessão |
| Consultar perfil público autorizado | Sim | Sim | Sim |
| Reportar conteúdo público | Não | Sim | Sim |
A administração/moderação é função separada de usuário comum; remoção de conteúdo público não concede acesso irrestrito às sessões privadas.

## 5. Exclusão, moderação e limites
- Arquivar é operação reversível de plano; não confundir com apagar dados pessoais sob solicitação do titular.
- Remoção permanente com confirmação, verificação de vínculo, política de retenção e revisão de obrigações antes de release público. Não executar cascata que apague sessões de terceiros ou cópias legítimas.
- Favoritos têm unicidade por usuário e plano; item privado/arquivado aparece indisponível ao não titular, sem metadados escondidos.
- Conteúdo público pode ser reportado; ocultação pela moderação preserva acesso privado do titular quando permitido pela política. Não republicar automaticamente após restaurar.
- Catálogo inicial e mídia exigem procedência/licença verificada; exercício personalizado privado não se torna publicamente pesquisável apenas por existir. Quando incorporado a plano publicado, usuário revisa os dados incluídos no snapshot público.
- Definir limites de upload, tamanho de texto, contagem de exercícios/séries e limites de consulta antes de implantação; não aceitar valores ilimitados no servidor.

## 6. Exemplos de validação
- Plano ABC privado V1 inclui A com 3 séries do mesmo exercício. Titular inicia A e adiciona 1 série, fica com 4 no denominador da sessão e 3 no plano. Finaliza 2; resumo 2/4, histórico aponta V1.
- Dois dias registrados: sessão às 23h30 no fuso local do início e outra às 01h00 no dia seguinte; dois dias ativos. Se ambas ocorrerem no mesmo dia local, dois treinos e um dia ativo. Mudança de fuso futuro não reclassifica os registros automaticamente.
- U2 copia versão pública V2 de U1. U1 publica V3 e privatiza o plano. U2 mantém sua cópia de V2 e não ganha acesso à V3 privada. A origem pode aparecer como indisponível, sem revelar detalhes retirados.
- Usuário finaliza offline, reconecta, recebe conflito porque servidor já descartou. UI indica conflito; servidor não ressuscita sessão; dados locais ficam disponíveis para recuperação controlada, sem contagem dupla.
- Série de 10 repetições com 0 kg de carga externa é válida e soma zero de volume externo; série sem carga mensurada não é assumida como zero para estimativa de cobertura.

## 7. Decisões propostas para aprovação
- Sessão única ativa por conta, conclusão parcial com mínimo de uma série, registros finalizados imutáveis no MVP, snapshots privados fora da sequência de versões, publicação explícita granular, cópias privadas, fuso/data fixa no início e volume de carga externa.
- Política de exclusão, retenção, conteúdo moderado, acesso a mídias e atribuição após retirada demandam detalhamento técnico e validação aplicável antes do lançamento.
- Regras futuras de sugestões, merge e IA não autorizam a construção dessas funções no MVP.
- Se algum requisito colidir com estas regras, registrar conflito em DECISIONS.md e resolver antes de modificar implementação.

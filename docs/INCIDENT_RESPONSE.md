# FitHub | Resposta a incidentes

Este roteiro orienta o mantenedor e o responsável pelo produto. Antes da operação pública, definir substitutos e contatos em diretório privado e confirmar o canal de [relato](../SECURITY.md). O roteiro não autoriza agentes a alterar produção, revogar credenciais ou enviar comunicações externas por conta própria.

## 1. Receber e classificar

O mantenedor abre um registro privado com identificador, hora em UTC, ambiente, versão, sinal observado, dados possivelmente afetados e responsável. Separar fatos de hipóteses. Preservar evidência mínima com acesso restrito, sem copiar tokens ou conteúdo pessoal para tickets públicos.

| Gravidade inicial | Exemplo | Primeira ação |
|---|---|---|
| Crítica | Credencial real publicada, leitura entre contas ou perda de sessão de treino confirmada | Acionar imediatamente o titular e priorizar contenção e preservação de evidências |
| Alta | Falha de autorização plausível com alcance desconhecido ou automação com permissões indevidas | Suspender a entrega afetada e delimitar o impacto em ambiente isolado |
| Moderada | Controle ausente sem exposição conhecida | Atribuir responsável, prazo e teste de correção |

Reclassificar conforme a investigação. Se houver dúvida sobre exposição de dados pessoais, envolver o responsável por privacidade desde a triagem para avaliar obrigações e prazos aplicáveis.

## 2. Conter e verificar

O operador autorizado escolhe a medida de menor impacto que interrompa o incidente. Registrar horário, decisão e resultado de cada ação.

| Evento | Contenção | Evidência para recuperação |
|---|---|---|
| Segredo exposto | Revogar ou rotacionar no provedor, atualizar consumidores autorizados e revisar uso desde a primeira exposição. Avaliar cópias em logs, artefatos e histórico. | Provedor confirma invalidação da credencial anterior e operação normal com a substituta. Apagar o arquivo isoladamente é insuficiente. |
| Dados de outra conta | Restringir a função afetada, conter acessos em cache e mídia e avaliar sessões comprometidas. | Duas contas sintéticas comprovam isolamento em leitura e escrita, inclusive caminhos alternativos de consulta. |
| CI ou dependência comprometida | Interromper distribuição de artefatos suspeitos, restringir permissões e identificar execuções e credenciais afetadas. | Reconstrução limpa a partir de revisão confiável, dependências conferidas e verificações aprovadas. |
| Perda ou corrupção de treino | Preservar fila local e backups. Isolar escritas afetadas e restaurar primeiro em ambiente descartável. | Conferir recibos, sequência, snapshots e exclusões. Medir perda e tempo de recuperação frente a RNF-013. |

## 3. Recuperar e comunicar

1. Corrigir a causa e incluir teste de regressão. Registrar o risco residual e o plano de retorno caso os sinais reapareçam.
2. Solicitar ao titular a decisão de retomar a operação. Monitorar o fluxo afetado e confirmar que o problema cessou.
3. O responsável pelo produto coordena comunicações autorizadas com quem relatou, pessoas afetadas e demais destinatários aplicáveis. Informar fatos confirmados, medidas adotadas e orientações úteis.
4. Registrar em privado a linha do tempo, impacto, causa, decisões, responsáveis e prazos. Publicar no repositório somente melhorias e evidências sanitizadas após revisão.

## Ensaio antes da produção

Simular exposição de uma credencial fictícia e perda de confirmação de um treino em ambiente isolado. Verificar quem recebe o alerta, quem pode conter o evento e quem autoriza o retorno. Registrar tempos observados e lacunas. O exercício de mesa complementa o teste real de restauração em banco descartável.

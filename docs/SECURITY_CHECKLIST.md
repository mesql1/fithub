# FitHub | Lista de verificação de segurança

Aplicar por mudança. Registrar em [TASKS](TASKS.md) o escopo verificado, resultados e pendências. Para itens inaplicáveis, indicar o motivo. Uma verificação bloqueada permanece pendente. Manter evidências sensíveis em local privado.

## Antes de desenvolver

- [ ] Identificar tarefa, requisito, regra de negócio, dados afetados e quem pode ler, alterar, excluir ou divulgar cada recurso.
- [ ] Conferir o estado do Git e as instruções locais. Preservar trabalho existente. Confirmar o ambiente descartável para testes de banco.
- [ ] Consultar o [modelo de ameaças](THREAT_MODEL.md). Escolher um caminho autorizado, um caso limite e uma falha relevante.

## Durante a implementação

- [ ] Conferir autorização no servidor e separar contas em consultas, cache e armazenamento local. Verificar a resposta e a ausência de alteração indevida.
- [ ] Validar entradas, tamanho, campos retornados e mensagens de erro. Revisar logs e telemetria em busca de dados privados.
- [ ] Para sessões, testar expiração, saída, troca de conta e indisponibilidade. Para cookies, conferir origem e proteção contra CSRF.
- [ ] Para sincronização, simular interrupção, repetição e conflito. Preservar ordem da fila e snapshots.
- [ ] Para mídia ou publicação, conferir visibilidade inicial, acesso por terceiros e retirada em todos os caminhos de leitura.
- [ ] Revisar novas dependências, scripts de instalação, permissões de CI e alterações de lockfiles. Justificar qualquer aumento de acesso.

## Antes e depois do envio

- [ ] Executar testes relevantes, lint e tipos conforme o [README](../README.md). Para migrações, testar avanço, reversão e novo avanço em banco descartável. Para contratos, conferir OpenAPI e tipos gerados.
- [ ] Revisar arquivos novos e diff preparado. Excluir segredos, artefatos locais, dados reais e evidências privadas. Para mudanças apenas documentais, conferir links, referências e consistência.
- [ ] Se houver indício de exposição, interromper o envio afetado e seguir o [plano de resposta](INCIDENT_RESPONSE.md).
- [ ] Conferir autoria, destino e autorização vigente. Após o envio, verificar SHA remoto e distinguir CI em andamento, aprovada e reprovada.

## Exemplo de registro para T04

> Exemplo fictício. Duas contas sintéticas, plano privado. A titular salva a edição. A segunda conta recebe recusa sem dados do plano. A leitura posterior pela titular confirma que o conteúdo permaneceu intacto. Registrar teste, ambiente, resultado real e eventual pendência.

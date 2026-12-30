# FitHub | Auditoria dos clientes · 29/12/2026

**T03 aceita em 29/12/2026 para a base Web e Android.** A avaliação inicial se refere a `c46e4a5`. As seções seguintes registram as correções e as provas autenticadas em `26e2101`. Os limites de plataforma e de acessibilidade estão no parecer final.

## Avaliação inicial em c46e4a5

| Critério | Evidência | Limite |
|---|---|---|
| Workspace e contrato | Next.js e Expo usam os mesmos tipos do OpenAPI e tokens visuais. A regeneração não gerou diferenças. | O SDK de identidade e as interfaces são específicos de cada plataforma. |
| RF-004 | Login, perfil existente e edição de bio em ambas as direções com restauração dos cinco campos originais. | Nova leitura ao reabrir ou recarregar. Cadastro no cliente final e avatar não foram demonstrados nesta rodada. |
| RF-005 e ADR-007 | Rota anônima protegida, retorno após login, restauração Android, renovação em ambos, saída Android com web ativa e saída web com nova autenticação exigida. | Não houve corrida induzida no provedor. A sessão web em memória exige um único processo. |
| RNF-009 e RNF-010 | Foco de teclado, nove controles, larguras de 320, 390 e 1280 px, Android 15 em emulador e testes de contraste dos tokens. | Faltam leitor de tela, zoom a 200%, texto ampliado e iOS nativo. A jornada J01 completa depende do editor e da execução. |
| RNF-014 | Lockfile, verificação de tipos, CI, geração, builds e testes automatizados. | Os clientes ainda não têm verificação dedicada de lint e formatação na CI. |

## Achados e correções

1. **Sobrescrita de dados entre clientes.** Em PostgreSQL descartável, dois formulários partiram da mesma versão. A web atualizou a bio. O envio dos cinco campos antigos com uma nova unidade apagou a bio. A repetição com PATCH apenas da unidade preservou a alteração. Web e Android agora usam `profileChanges` em `packages/api-client` para comparar o formulário com os valores da abertura. Limpar explicitamente uma bio continua válido. Salvar sem diferenças consulta o perfil sem habilitar cadastro. O teste automatizado cobre o corpo enviado com transporte simulado. Duas edições do **mesmo campo** ainda dependem da ordem de gravação. A revisão de rascunhos da T04 precisa de controle próprio.
2. **Contraste das bordas.** A borda anterior tinha contraste de 2,03 para 1 sobre o painel e 2,33 sobre o fundo. O token atualizado alcança 4,33 e 4,98 respectivamente. O teste exige pelo menos 3 para 1 nos dois fundos sólidos.
3. **Formulários.** A web bloqueia edições enquanto salva, reaplica os valores recebidos quando os dados mudam e rejeita nome e fuso compostos apenas de espaços. Os clientes deixaram de sugerir correção de fuso no cadastro, que não oferece esse campo. O Android passou a rolar até o fim após salvar para mostrar o retorno da operação. Confirmar a posição com o teclado aberto.

## Verificação e próximos passos

No banco isolado, os 38 testes de identidade passaram. Uma prova temporária adicional reproduziu a sobrescrita e confirmou HTTP 422 para nome em branco, identificador curto e fuso inexistente. O banco foi encerrado. Os testes permanentes do cliente estão em `packages/api-client/tests/profile.test.mjs` e `packages/design-tokens/tests/contrast.test.mjs`.

Antes de encerrar a T03, abrir o mesmo perfil de teste nos dois clientes. Salvar uma bio na web. Sem recarregar o Android, mudar só a unidade e salvar. Conferir as duas alterações nos dois clientes, repetir na direção inversa e restaurar os dados originais. Conferir também os erros de cadastro, a preservação do texto após falha de rede e a acessibilidade dos campos. Completar lint e formatação conforme RNF-014.

O [ROADMAP](ROADMAP.md) prevê validação iOS em separado. Antes de liberar cada plataforma, revisar a matriz de compatibilidade e os testes nativos. Antes de produção, validar as restrições de sessão registradas em [DECISIONS](DECISIONS.md) e [AUDIT_T02](AUDIT_T02.md).

## Reavaliação após as correções de 29/12/2026

- **Concorrência.** Web e mobile enviam os valores anteriores dos campos alterados. O teste `test_conditional_profile_patch` exercita duas identidades de cliente para a mesma conta no PostgreSQL. Verifica alterações independentes, repetição idempotente, rejeição integral de um lote com conflito, dados anteriores inválidos e ausência de valores privados no erro. O PATCH legado sem `previous` continua incondicional.
- **Falhas.** O formulário web foi exercitado em jsdom com o componente React e uma função de gravação simulada. O teste cobre validação de campos vazios, identificador curto, falha de rede, preservação da edição, chave de repetição e conflito. O transporte compartilhado diferencia 409 PROFILE_CHANGED de identificador ocupado. No Android, falha temporária ao renovar durante a gravação preserva o formulário. A ausência de credenciais ainda remove dados privados.
- **Acessibilidade.** O axe-core não relatou violações nos formulários de cadastro e edição simulados. Contraste de texto e borda é verificado separadamente pelos testes de tokens. O jsdom não mede geometria, zoom ou fala. O Android agora informa por texto por que a gravação está desabilitada.
- **Manutenção.** Biome configurado para lint e formatação de apps e packages na CI, com arquivos gerados excluídos. Tipos atualizados no cliente e na prova web. Não houve alteração no esquema físico do banco.

## Validação autenticada de 26e2101 em 29/12/2026

- **Campos diferentes.** A web gravou a bio e o Android, ainda com a versão anterior, gravou a unidade. A resposta no Android e a recarga da web mostraram os dois valores. Com a ordem invertida, a resposta da web e uma nova consulta confirmaram a unidade definida pelo Android e a nova bio.
- **Falha e conflito.** A partir da bio anterior, o Android editou o mesmo campo com o teclado virtual. Sem a ponte local da API na porta 8000, salvar mostrou erro e manteve o texto. Após restaurar a ponte, o reenvio avisou sobre a alteração concorrente e ofereceu descarte explícito. O texto local continuou disponível e a consulta web confirmou que a bio persistida permaneceu intacta. A prova simulou indisponibilidade da API, sem desligar a internet do aparelho.
- **Restauração.** A web restaurou a bio inicial. Após descartar o rascunho de teste no Android e recarregar a web, os cinco campos coincidiram com os valores iniciais.
- **Ampliação.** No emulador Android 15, com escala de fonte 2.0, os campos, instruções, opções e botões permaneceram legíveis e acessíveis por rolagem. Escala restaurada para 1.0. O atalho de zoom no navegador integrado não alterou a largura nem a densidade observadas. O teste responsivo anterior não comprova zoom real a 200%.
- **Pendências.** Conferir zoom real na web e leitura dos estados com tecnologia assistiva. Cadastro no cliente final ainda sem prova autenticada. iOS nativo e jornada J01 completa seguem o roadmap.

## Cadastro e acessibilidade em 29/12/2026

- **Primeiro perfil.** As sessões existentes do Auth0 Dev foram usadas com duas bases PostgreSQL vazias, migradas até `c6ee4232f813`, uma por cliente. O navegador bloqueou o envio de um identificador de duas letras e manteve o foco no campo. O Android explicou a falta do nome e depois do identificador, mantendo o botão desabilitado com duas letras. Dados válidos abriram Meu perfil nos dois clientes. A web manteve os valores após recarga. Cada base continha exatamente um usuário e um vínculo de identidade. Esta prova cobre criar perfil após autenticação, sem criar outra conta no provedor.
- **Isolamento.** Bases temporárias descartadas, serviço original e portas restaurados. Após recarga da web e reabertura do app, os cinco campos originais foram conferidos nos dois clientes.
- **TalkBack.** No Android 15, o foco passou de quilogramas a libras com rolagem automática. O toque duplo selecionou a unidade e permitiu salvar no perfil descartável. O gesto seguinte focalizou a confirmação de gravação. A primeira execução estava sem saída de áudio e só comprovou o foco e os gestos.
- **Zoom.** O Brave no Windows confirmou zoom nativo de 200% na página inicial. Cabeçalho, descrição e acesso ao perfil permaneceram visíveis e utilizáveis. O link levou ao login da rota privada.
- **Perfil autenticado a 200%.** No Brave, os cinco campos, instruções e botões permaneceram legíveis por rolagem vertical, sem sobreposição ou necessidade de rolagem horizontal na janela testada. A partir da bio, três avanços com Tab alcançaram Salvar alterações com contorno visível. Sem envio de dados. Zoom restaurado e confirmado em 100%.
- **Leitura com áudio.** No emulador Android 15 reiniciado com áudio, o foco e a fala do TalkBack coincidiram para Quilogramas, incluindo o estado selecionado, e Salvar alterações, incluindo a função de botão. Não houve gravação de alterações no perfil. TalkBack desligado após a prova.

## Parecer final

O conjunto de evidências cobre a base dos clientes, autenticação, retorno à rota privada, cadastro, edição, falhas, concorrência e acessibilidade dos controles testados. A voz usada pronunciou os rótulos com sotaque inglês e anunciou a função como “button”. Reavaliar a pronúncia com voz pt-BR e testar os anúncios automáticos de sucesso e erro na revisão de acessibilidade da T12. A prova de foco na confirmação de gravação não mediu sua leitura automática. A validação nativa de iOS, a matriz de compatibilidade e a jornada J01 completa seguem o [roadmap](ROADMAP.md).

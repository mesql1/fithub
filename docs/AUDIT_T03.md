# FitHub | Auditoria dos clientes · 29/12/2026

**Parecer parcial.** Manter a T03 em andamento. A base avaliada foi `c46e4a5`, seguida pelos ajustes desta auditoria. Os fluxos reais registrados em [TASKS](TASKS.md) ocorreram antes desses ajustes. Repetir o cenário de edição nos clientes atualizados antes do aceite.

## O que foi demonstrado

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

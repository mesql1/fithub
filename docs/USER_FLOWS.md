# FitHub | Jornadas e navegação · v0.1

Mobile com Início, Planos, Explorar, Histórico e Perfil. Web usa navegação lateral equivalente. Sessão ativa reaparece em faixa persistente com Retomar treino. Voltar à tela anterior mantém a sessão. Links públicos abrem a versão autorizada na web ou no app.

## Entrada e conta
Visitante pode explorar. Ao solicitar ação autenticada, preservar o destino interno, entrar ou criar conta, verificar identidade e retornar ao destino revalidando acesso. Se a API exigir confirmação, orientar a verificar o e-mail, encerrar a sessão e entrar novamente antes de oferecer cadastro ou edição de perfil. Recuperação envia mensagem genérica. No primeiro acesso oferecer criar plano ou copiar plano público. Mostrar fuso e unidade editáveis. Perfil permite configurar visibilidade, exportar e solicitar exclusão com reautenticação e confirmação separada.

## J01 · Criar e executar
1. Planos → Novo plano → template ou divisão livre. Informar nome, descrição e imagem opcional. Editar divisões, buscar ou criar exercícios, ordenar, configurar séries, repetições, descanso e carga opcional. Salvar rascunho privado. Erros aparecem no campo mantendo dados digitados.
2. Escolher divisão → Iniciar treino. Se incompleta, levar ao primeiro item inválido. Se houver sessão ativa, oferecer retomada ou descarte confirmado. Sem rede explicar que o início exige conexão.
3. Exibir duração, progresso, exercícios restantes e séries por exercício. Cada linha mostra referência anterior, carga, repetições e controle de conclusão. Na primeira vez mostrar “Sem registro anterior”. Marcação atualiza progresso após gravação local. Desmarcar preserva valores. Remover série feita exige confirmação. Descanso com iniciar, pausar, retomar e encerrar.
4. Finalizar abre resumo de pendências. Com zero séries oferecer continuar ou descartar. Com treino parcial permitir finalizar. Mostrar duração, séries, exercícios e volume mensurável. Voltar ao início ou abrir histórico. Descartar nunca cria frequência.

## J02 · Recuperar sessão
Abrir app → identificar conta → procurar réplica local antes de buscar servidor. Mostrar “Salvo neste dispositivo” enquanto pendente. Sem rede permitir continuar e finalizar a sessão já carregada. Reconectar → confirmar operações em ordem → “Sincronizado”. Falha local mostra “Não foi possível salvar” e opção de repetir. Não validar visualmente a série como salva. Se autenticação expirar, conservar pendências isoladas até login da mesma conta.
Em conflito mostrar registros locais e estado remoto, oferecer exportar alterações locais ou descartar pendências com confirmação e recarregar servidor. Impedir reenvio automático em conflito. Logout com pendências oferece sincronizar ou descartar explicitamente e bloqueia acesso de outra conta à réplica.

## J03 · Compartilhar e copiar
Proprietário escolhe versão → prévia com dados visíveis, imagens e autoria → Tornar público → Copiar link. Visitante vê plano e divisões. “Criar minha versão” exige login. Revalidar versão e mostrar eventuais restrições de mídia. Criar cópia privada → abrir editor próprio com origem. Alterar a cópia preserva original. Se retirado antes da cópia, mostrar “Plano indisponível” e voltar à busca. Favoritar ou denunciar passa por autenticação.

## J04 · Evoluir e consultar
Plano → Editar rascunho → Salvar nova versão → mensagem opcional → histórico privado. Publicar exige ação separada. Em revisão desatualizada manter edição local e oferecer recarregar após preservar cópia. Histórico → calendário → dia → sessão → divisão original e séries realizadas. Duas sessões no mesmo dia contam um dia ativo. Consultar último registro pelo exercício, sem combinar homônimos.

## J05 · Privacidade
Plano público → Gerenciar acesso → Tornar privado. Informar que cópias anteriores permanecem. Confirmar → retirar de busca, perfil, URLs e mídia da origem. Arquivar também impede novos treinos. Restaurar mantém privado. Denúncia com motivo gera recibo privado. Moderador revisa e registra decisão sem acesso a sessões.

## Validação
Testar J01–J05 com duas contas e visitante, teclado e leitor de tela, rede interrompida, reinício, espera, estado vazio e falhas. Confirmar que o usuário consegue distinguir salvo localmente, sincronizado e conflito. Registrar plataforma, caminho, resultado e evidência no backlog.

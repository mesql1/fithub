# FitHub | Sistema visual · proposta v0.1

## Hierarquia e identidade
Interface original em português brasileiro. Tema escuro inicial para execução. Nome e marca provisórios. Tipografia do sistema, numerais tabulares em séries e tempos. Títulos 28/34 semibold, seções 20/26, corpo e campos 16/24, apoio 14/20. Espaçamentos 4, 8, 12, 16, 24, 32 e 48. Raio 12 em painéis e 8 nos controles. Ícones lineares com rótulos de ação.

| Token | Valor | Uso |
|---|---|---|
| background | #101418 | Fundo |
| surface | #1B2229 | Blocos e editor |
| text | #F4F7FA | Texto principal |
| muted | #B8C4CF | Apoio |
| accent | #70E1B5 | Ação principal com texto #10221B |
| focus | #91C7FF | Contorno de foco |
| warning | #FFD280 | Pendência |
| danger | #FF9C98 | Erro e descarte |
| border | #758795 | Limites dos campos e botões secundários. Contraste mínimo de 3 para 1 com fundo e superfície. |

## Componentes
- Botão primário único por contexto. Alvos de toque de pelo menos 48×48 unidades lógicas. Descarte em menu separado com confirmação. Foco de teclado visível de 2 px.
- Cartão de plano com nome, autor, divisão, privacidade textual, origem quando permitida e ação contextual. Sem contagens fictícias.
- Linha de série com número, referência anterior, carga, repetições e controle marcado. Rótulo acessível inclui exercício e número. Teclado decimal aceita vírgula. Campo vazio preserva ausência. Em telas estreitas mover referência anterior para linha auxiliar.
- Progresso com fração, texto de exercícios restantes e barra. Diferenciar parcial, completo e pendente por texto e ícone. Cronômetro de descanso nunca bloqueia a próxima série.
- Calendário mensal mostra dias e contagem acessível por data. Seleção abre lista. Estados vazios distinguem ausência de atividade de erro de rede.
- Aviso persistente para falhas de gravação, conflito e fila pendente. Feedback transitório para cópia de link. Confirmar operações destrutivas indicando o que será afetado.

## Composição e aceite
No celular usar coluna única, margens de 16, área segura e rodapé adaptado ao teclado. Na sessão fixar progresso compacto no topo e Finalizar no rodapé sem cobrir campos. Expandir exercício em andamento e manter livre navegação. Web a partir de 960 px admite duas colunas de editor e prévia. Limitar leitura a 1120 px. Manter controles utilizáveis a 320 px e com zoom de 200%.
Validar contraste de texto comum de pelo menos 4,5 para 1, navegação por teclado, leitor de tela, tamanho dinâmico, redução de movimento e ausência de sobreposição. Testar nomes longos, múltiplas séries, relógio acima de uma hora e erro offline. Implementar tokens compartilhados e componentes nativos de cada plataforma. Paleta ainda sem teste em aparelhos.

# PENDENCIAS.md — fila de trabalho

Escopo: o que falta fazer, em que ordem e com que evidência de conclusão.
NÃO contém: o porquê das decisões (`ARQUITETURA.md` §8), o procedimento
operacional (`OPERACAO.md`), nem o que já foi concluído (`HISTORICO.md`).
Item concluído sai daqui — não ganha parágrafo comemorativo.

Última revisão: 04/12/2026 · código `0e6c5d93` · base.css v6 · tokens.css v3 · app.css v64 · fila.js v7

## Fila ativa

### 1. `:hover` com fundo fora da media query de cursor
Seis regras do `app.css` declaram fundo em `:hover` sem
`@media (hover: hover) and (pointer: fine)`, contra a D45 e o `AGENTS.md` §9. No
iOS o estado gruda depois do toque: o elemento fica pintado até o próximo
re-render.

- `.musica[data-idx]:hover` — botão de resultado da busca
- `.toast .toast-acao:hover` — ação do toast
- `.apoio-btn:hover` — coração da fila pública
- `.nome-slot .topo-nome:hover` — chip do nome
- `.nome-inline .nome-ok:hover` — ✓ de confirmar nome
- `.info-btn:hover, .info-btn[aria-expanded="true"]` — o "?" da ajuda; **este
  mistura hover e estado no mesmo bloco e precisa ser dividido em dois**

**Concluído quando:** no iPhone, tocar em cada um e sair do elemento sem
recarregar a página — nenhum fica com fundo dourado grudado. O `.info-btn` deve
continuar dourado quando o popover está aberto e voltar ao neutro quando fecha.
Vídeo curto de cada gesto, com a linha do rodapé visível.

Correção é mecânica: mover cada `:hover` para dentro da media query, mantendo o
seletor de estado do `.info-btn` fora dela.

### 2. Nome longo no botão de show aberto
O rótulo trunca recolhido e cresce quando o botão está aberto, desde v51. Falta
ver um nome de 30 a 40 caracteres em tela real.

**Concluído quando:** print da mesa com um show aberto, nome de 30 a 40
caracteres, mostrando o nome inteiro e a fração "X de Y" alinhada no teto do
botão. Caminho sem sujar fila real: criar um pedido de teste, nomear o show com
`Casamento Ana e Rafael - Espaço Villa` (38 caracteres), encerrar o show e
expandir o índice.

Se a fração descer junto com a segunda linha, `.show-btn[aria-expanded="true"]`
precisa de `align-items: flex-start` — mas só depois do print.

### 3. Transição do cabeçalho — validar em aparelho
A sobreposição da pílula sobre a marca foi resolvida em `45b8f0c6` com a classe
`.trocando`, que apaga a linha do nome durante a troca. O mecanismo depende de
um timer de 420ms e de `void offsetWidth` para reiniciar a animação quando o
sentido inverte. Funcionou em tela de teste; falta ver em aparelho real.

**Concluído quando:** três idas e voltas rápidas no limiar, no iPhone e no
Android, gravadas em vídeo — frame a frame, nenhuma pílula sobre a marca e a
linha do nome nunca ausente por mais de 0,5 s. Vídeo, não print: o defeito vive
entre frames.

Se falhar, o suspeito é o timer fixo não reagendado na inversão. Correção só
depois do vídeo.

## Decisões pendentes do dono

- **Privacidade da base de dados.** Os `.txt` saíram da árvore em 01/12/2026
  (commit 1177536), mas o histórico do Git não foi reescrito: o conteúdo segue
  recuperável por SHA. Remover da árvore não é apagar do histórico. Decidir
  entre reescrever o histórico, recriar o repositório ou aceitar o risco
  residual.
- **Onde vive a base de dados profissional.** Enquanto estiver no repositório
  público, é dossiê pessoal indexável.
- **Lápis de renomear some no encolhido.** Herda a visibilidade da tagline.
  Aceitar (nomear é ação de abertura de show) ou mover para `.fila-topo`. Ver em
  show real antes de mexer.
- **Fase B de cor.** Neutralizar `.btn-sec`. Só depois de a Fase A ser vista em
  tela, com conversa e teste visual próprios.

## Aceito e não se reabre

- Migrar o apoio de nome para aparelho: **não fazer**. O delete do Firestore não
  carrega payload; com o ID sendo o aparelho, a Rule não prova o dono e o toggle
  morre.
- Swipe no card (padrão Mail): só depois da Fase 3, e revelando ação, nunca
  apagando direto.
- Tolerância a erro de digitação na busca: fora por enquanto.
- Arquivamento em show real: **deixou de ser risco de palco**. O dono encerra o
  show fora do palco, com a fila fria.
- Encerrar show vazio é recusado pela interface. A trava existe para impedir que
  um retry encerre o show seguinte, que já está vazio por definição. Consequência
  aceita: uma noite sem nenhum pedido não fecha pela tela. Saída de emergência:
  criar um pedido de teste e encerrar.
- A linha do nome fica invisível ~380ms a cada travessia do limiar do cabeçalho.
  É o preço de não reescrever o modelo do cabeçalho (A24). Só se reabre se
  alguém trocar `padding`/`font-size` por `transform`/`opacity` — o que reabre
  D34.
- **Cabeçalho sai da vista com o teclado virtual aberto.** Não é bug: `sticky`
  ancora no layout viewport, e o teclado encolhe só o visual. Vale nos dois
  sistemas desde o Chrome 108. `interactive-widget=resizes-content` conserta o
  Android e o Safari ignora — aplicá-lo criaria divergência entre plataformas.
  Compensar exigiria observar `visualViewport` a cada frame. Nenhuma das duas
  paga o custo. Durante a digitação o músico precisa do campo e do resultado, e
  o campo já é trazido por `scrollIntoView` + `focus({preventScroll})` em
  `abrirFiltro()`. O cabeçalho volta quando o teclado fecha.

## Como manter este arquivo

- Uma pendência por item, com critério de conclusão observável. "Melhorar o
  cabeçalho" não é pendência; "print de Android e iOS com o teclado aberto" é.
- Concluiu → apaga o item. O registro do que foi feito vive em `HISTORICO.md`.
- Se um item virar decisão de produto, sai daqui e entra em `ARQUITETURA.md` §8.
- Toda pendência declara **qual problema real resolve e como o ganho se mede**.
  Sem isso, não entra. Fila que aceita item sem critério enche de trabalho que
  não muda nada.
- Este arquivo é fila, não ata.
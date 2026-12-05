# PENDENCIAS.md — fila de trabalho

Escopo: o que falta fazer, em que ordem e com que evidência de conclusão.
NÃO contém: o porquê das decisões (`ARQUITETURA.md` §8), o procedimento
operacional (`OPERACAO.md`), nem o que já foi concluído (`HISTORICO.md`).
Item concluído sai daqui — não ganha parágrafo comemorativo.

Última revisão: 05/12/2026 · código `c6d242b4` · base.css v6 · tokens.css v3 · app.css v65 · fila.js v7

## Fila ativa

### 1. Botão sem feedback ao pressionar
Nenhum `:active` de botão declara fundo no `app.css`: só `transform:
translateY(0)`, que é inerte. Onde a D45 desliga o hover (aparelho que reporte
`pointer: none`), tocar num botão não produz mudança visível.

**Concluído quando:** no Edge do PC (que reporta `pointer: none`), um toque
seguido em Tocada, Pular, lixeira e busca-limpar muda a cor enquanto o dedo
está no alvo e volta ao soltar. Print de antes e depois com o rodapé visível.

Correção declarada: `button:active { background: var(--gold-hover); }` e
`.btn-sec:active { background: var(--gold-soft); }`, com bump.

### 2. Lupa da mesa em 22px, abaixo do mínimo AA
`.info-btn` mede 22×22. O `ESTILO.md` §4 fixa 22px com o motivo "informação, não
comando de fila" e, duas linhas depois, afirma que todos os alvos passam o
mínimo AA de 24px. O documento se contradiz. Na mesa a lupa **é** comando:
abre o filtro, operada a um braço de distância sob luz de palco.

A classe é compartilhada: na mesa carrega a lupa (`info-btn lupa-btn`), no
convidado carrega o "?" da ajuda. Subir uma sobe o outro.

**Concluído quando:** 24px ou mais, e três toques seguidos no iPhone abrindo o
filtro sem errar. Print de `.fila-topo` antes e depois — o alvo maior pode
mudar a altura da linha, vizinha dos 28px do cabeçalho encolhido.

### 3. Nome longo no botão de show aberto
O rótulo trunca recolhido e cresce quando o botão está aberto, desde v51. O
`align-items: flex-start` do `.show-btn[aria-expanded="true"]` já está no
`app.css`: falta a prova em tela, não a correção.

**Concluído quando:** print da mesa com um show aberto, nome de 30 a 40
caracteres, mostrando o nome inteiro e a fração "X de Y" alinhada no teto do
botão. Caminho sem sujar fila real: criar um pedido de teste, nomear o show com
`Casamento Ana e Rafael - Espaço Villa` (38 caracteres), encerrar o show e
expandir o índice.

### 4. Transição do cabeçalho — validar em aparelho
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

### 5. Processo de commit pelo VS Code
Hoje o commit é upload pelo navegador: 15 commits em dois dias, todos com a
mensagem `Add files via upload`, dois vazios. O histórico não responde "o que
mudou nesta semana", e é a primeira pergunta de qualquer diagnóstico.

**Concluído quando:** repositório aberto no VS Code, um commit feito por ele com
mensagem descritiva, e `git log --oneline` mostrando a sequência legível. Print
do painel Source Control com o primeiro commit feito.

## Decisões pendentes do dono

- **Fase B de cor.** Neutralizar `.btn-sec`. Só depois de a Fase A ser vista em
  tela, com conversa e teste visual próprios.

## Aceito e não se reabre

- **Privacidade da base de dados: risco residual aceito em 05/12/2026.** O
  conteúdo sai da árvore, não do histórico do Git, e o endereço raw de qualquer
  commit anterior segue respondendo. Reavaliar só por pedido do dono.
- **O lápis de renomear some no encolhido (D63).** Nomear é ação de abertura de
  show; durante a rolagem o foco é o conteúdo. Voltar ao lápis exige rolar até o
  topo, que é o gesto que o dono descreve como natural.
- Migrar o apoio de nome para aparelho: **não fazer**. O delete do Firestore não
  carrega payload; com o ID sendo o aparelho, a Rule não prova o dono e o toggle
  morre.
- Swipe no card (padrão Mail): só depois da Fase 3, e revelando ação, nunca
  apagando direto.
- Tolerância a erro de digitação na busca: fora por enquanto.
- Arquivamento em show real: **deixou de ser risco de palco.** O dono encerra o
  show fora do palco, com a fila fria.
- Encerrar show vazio é recusado pela interface, para impedir que um retry
  encerre o show seguinte, que já está vazio por definição. Consequência aceita:
  noite sem nenhum pedido não fecha pela tela. Saída: criar um pedido de teste.
- A linha do nome fica invisível ~380ms a cada travessia do limiar do cabeçalho.
  Preço de não reescrever o modelo (A24). Só se reabre trocando
  `padding`/`font-size` por `transform`/`opacity` — o que reabre D34.
- **Cabeçalho sai da vista com o teclado virtual aberto.** Não é bug: `sticky`
  ancora no layout viewport e o teclado encolhe só o visual. `interactive-widget`
  conserta o Android e o Safari ignora; compensar exigiria observar
  `visualViewport` a cada frame. Nenhuma das duas paga o custo. O campo já é
  trazido por `scrollIntoView` + `focus({preventScroll})` em `abrirFiltro()`.

## Como manter este arquivo

- Uma pendência por item, com critério de conclusão observável. "Melhorar o
  cabeçalho" não é pendência; "print de Android e iOS com o teclado aberto" é.
- Concluiu → apaga o item. O registro vive em `HISTORICO.md`.
- Se um item virar decisão de produto, sai daqui e entra em `ARQUITETURA.md` §8.
- Toda pendência declara **qual problema real resolve e como o ganho se mede**.
- Este arquivo é fila, não ata.

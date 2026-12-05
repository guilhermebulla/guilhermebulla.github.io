# ESTADO.md — foto volátil do projeto
Escopo: o que muda de uma sessão para outra, em uma tela. Validação em
aparelho, bloqueios e como abrir a próxima conversa. Não contém SHA, versão,
decisão fechada, fila nem arquitetura: cada um vive no seu arquivo, e copiar
fato alheio aqui é o que apodrece documento (A3, D62).

## 1. Onde está a verdade
- Código e versão: a árvore do HEAD, `--build-app-css` no `app.css` e
  `BullaFila.versao` no `fila.js`. Nunca por documento.
- Fila: `docs/PENDENCIAS.md`. Decisão fechada: `docs/ARQUITETURA.md` §8.

## 2. Validado em aparelho real
- Convidado: ponta a ponta em celular, 30/11/2026.
- Mesa, fases 2, 3 e 4: fechadas. A fita "VOCÊ" no pedido que virou apoio foi
  validada em dois aparelhos em 02/12/2026.
- Cabeçalho com o teclado aberto: testado em Android e iOS, mesmo resultado.
  É comportamento aceito (D59), não bug.
- Encerrar show: laboratório com fila mista. Em show real o dono encerra fora
  do palco, com a fila fria.
- Hover só com cursor (D45): validado no Chrome em 04/12/2026. Com emulação
  `hover: none` + `pointer: coarse` nada pinta; o "?" acende com o popover
  aberto e apaga ao fechar; com mouse, pinta. No iPhone faltam só o coração e a
  lupa — os dois únicos alvos com ida e volta.

## 3. Ambiente de teste — leia antes de concluir "quebrou"
- No Edge deste PC, `(pointer: fine)` é `false` e `(pointer: none)` é `true`:
  todo hover do app fica desligado por desenho (D45), não por bug. Causa não
  fechada; o dono revê depois. Teste visual de hover: Chrome.
- Antes de todo teste visual: janela nova, Ctrl+Shift+R, rodapé conferido.
  Print sem a linha do rodapé não prova versão.

## 4. Bloqueios
Nenhum. Nada em produção está quebrado. Índices do Firestore existem e foram
exercitados; as Rules publicadas e `Rules do Firestore.md` são idênticas.
Próxima ação: a primeira entrada de `docs/PENDENCIAS.md`.

## 5. Como abrir a próxima conversa
Anexe, nesta ordem e só isso: `AGENTS.md`, `ESTADO-md.txt`,
`PENDENCIAS-md.txt`, `ESTILO-md.txt`. Cerca de 60 KB, cabe inteiro.
- `HISTORICO.md`: nunca. É índice; leia a linha do sintoma se precisar (§8.11).
- `OPERACAO.md`: nunca. É do dono (§8.10).
- `DADOS.md` e `CRONOLOGIA.md`: só se o assunto for Firestore ou data.
- `app.css`, `mesa.html`, `pedidos.html` e `ARQUITETURA.md`: só se o assunto for
  layout ou arquitetura. Todos passam de 34 KB e truncam na leitura por URL —
  peça o `.txt`.
- Um arquivo, uma vez. Reenviar na mesma sessão degrada a precisão (A25).

## 6. Regra deste arquivo
Atualize no fim da sessão, nunca no meio. Máximo 40 linhas. Se crescer, há fato
duplicado: apague a cópia e deixe o ponteiro.
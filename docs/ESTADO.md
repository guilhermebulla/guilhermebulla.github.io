# ESTADO.md — foto volátil do projeto
Escopo: o que muda de uma sessão para outra, em uma tela. Validação em
aparelho, bloqueios e como abrir a próxima conversa.
NÃO contém: SHA, versão de arquivo, decisão fechada, fila de trabalho nem
arquitetura. Cada um vive no seu arquivo, e copiar fato alheio aqui é o que
apodrece documento (A3, D62).

## 1. Onde está a verdade
- Código: a árvore do HEAD. Este arquivo não registra SHA.
- Versão de CSS e JS: `--build-app-css` no fim do `app.css` e
  `BullaFila.versao` no `fila.js`. Nunca por documento.
- Fila de trabalho: `docs/PENDENCIAS.md`.
- Decisão fechada: `docs/ARQUITETURA.md` §8.

## 2. Validado em aparelho real
- Convidado: ponta a ponta, em celular, 30/11/2026.
- Mesa, fases 2, 3 e 4: fechadas. A fita "VOCÊ" no pedido que virou apoio foi
  validada em dois aparelhos em 02/12/2026.
- Cabeçalho com o teclado aberto: testado em Android e iOS, mesmo resultado.
  É comportamento aceito (D59), não bug.
- Encerrar show: validado em laboratório com fila mista. Em show real o dono
  encerra fora do palco, com a fila fria.

## 3. Bloqueios
Nenhum. Nada em produção está quebrado. Índices do Firestore existem e foram
exercitados; as Rules publicadas e `Rules do Firestore.md` são idênticas.
Próxima ação: a primeira entrada de `docs/PENDENCIAS.md`.

## 4. Como abrir a próxima conversa
Anexe, nesta ordem e só isso: `AGENTS.md`, `ARQUITETURA-md.txt`,
`PENDENCIAS-md.txt`, `ESTILO-md.txt`. Cerca de 60 KB, cabe inteiro.
- `HISTORICO.md`: nunca. É índice; leia a linha do sintoma se precisar (§8.11).
- `OPERACAO.md`: nunca. É do dono (§8.10).
- `DADOS.md` e `CRONOLOGIA.md`: só se o assunto for Firestore ou data.
- `app.css` e as duas telas: só se o assunto for layout. Cada um passa de
  35 KB e cobra contexto.
- Um arquivo, uma vez. Reenviar o mesmo arquivo na mesma sessão degrada a
  precisão — aconteceu em 04/12/2026 e gerou o A25.

## 5. Regra deste arquivo
Atualize no fim da sessão, nunca no meio. Máximo 40 linhas. Se crescer, há fato
duplicado: apague a cópia e deixe o ponteiro.
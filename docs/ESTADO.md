# ESTADO.md — foto volátil do projeto
Escopo: o que muda de sessão para sessão. Não declara SHA, versão, decisão nem
fila: aponta. Copiar fato alheio aqui é erro (D62).

## 1. Onde está a verdade
- Código e versão: árvore do HEAD, `--build-app-css`, `BullaFila.versao`.
- Fila: `docs/PENDENCIAS.md`. Decisão fechada: `docs/ARQUITETURA.md` §8.
- Git, commit, hook e push: `docs/GIT.md`.

## 2. Validado em aparelho real
- Convidado: ponta a ponta em celular, 30/11/2026.
- Mesa, fases 2, 3 e 4: fechadas. Fita "VOCÊ" em dois aparelhos, 02/12/2026.
- Cabeçalho com o teclado aberto: Android e iOS. Aceito (D59), não bug.
- Encerrar show: laboratório com fila mista. Em show real o dono encerra fora
  do palco, com a fila fria.
- Hover só com cursor (D45): com emulação `hover: none` nada pinta, com mouse
  pinta, e o "?" acende com o popover aberto e apaga ao fechar. Falta no
  iPhone, no hover: coração (toggle) e lupa (abre/fecha). O toque da lupa já
  está validado — ver a linha do alvo de 44px abaixo.
- Feedback ao pressionar (D64): validado pelo dono em 05/12/2026, por toque e
  por mouse. Nada fica pintado nem congelado.
- Lupa com 24px de caixa e 44px de alvo: três toques seguidos abrindo o filtro.
  Relato do dono, 10/12/2026.
- Nome longo em botão de show aberto e transição `.trocando` no limiar:
  aprovados. Relato do dono, 10/12/2026.

## 3. Ambiente de teste
- No Edge do PC do dono, `(pointer: none)` = true e `maxTouchPoints` = 0 com
  mouse conectado: todo hover do app fica desligado por desenho (D45). Não é
  bug. Causa não fechada; teste visual de hover no Chrome.
- Antes de concluir "quebrou": janela nova, Ctrl+Shift+R, rodapé conferido.
  Print sem a linha do rodapé não prova versão.

## 4. Bloqueios
Nenhum. Índices do Firestore existem e foram exercitados; as Rules publicadas e
`Rules do Firestore.md` são idênticas. Próxima ação: item 1 de
`docs/PENDENCIAS.md`.

## 5. Como abrir a próxima conversa
Documento curto não se anexa: `AGENTS.md`, `ESTADO.md`, `PENDENCIAS.md` e
`ESTILO.md` se leem pinados. Anexo em `.txt` só para o que está no mapa de
truncamento do `AGENTS.md` §3.
- Nunca: `HISTORICO.md` (§8.11), `OPERACAO.md` (§8.10).
- Só por assunto: `DADOS.md` (Firestore), `CRONOLOGIA.md` (data).
- Um arquivo, uma vez (A25).

## 6. Regra deste arquivo
Atualize no fim da sessão, máximo 40 linhas. Se crescer, há fato duplicado:
apague a cópia e deixe o ponteiro.
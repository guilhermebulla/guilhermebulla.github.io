# PENDENCIAS.md — fila de trabalho

Escopo: o que falta fazer, em que ordem e com que evidência de conclusão.
NÃO contém: o porquê das decisões (`ARQUITETURA.md` §8), o procedimento
operacional (`OPERACAO.md`), nem o que já foi concluído (`HISTORICO.md`).
Item concluído sai daqui — não ganha parágrafo comemorativo.

Última revisão: 02/12/2026 · código `81f7097` · app.css v50 · fila.js v7

## Fila ativa

### 1. Fase 3, item 3.7 — fita "VOCÊ" no pedido que virou apoio
O convidado pede uma música que já está na fila. O pedido dele vira apoio e a
música é a mesma. No aparelho dele, o card precisa mostrar a fita "VOCÊ" — sem
o tinte dourado, porque o card é de outra pessoa.

Cobre dois casos:
- O card existe na fila e o convidado apoia → a fita aparece.
- O convidado limpa os dados do site → a fita some, o apoio permanece. Aceito.

O mecanismo existe: `bullaJuntas` no localStorage, escrito por `marcarJunta()` e
lido por `lerJuntas()` no snapshot de `show/atual`. O que falta é a fita
aparecer de forma confiável no card, no aparelho do convidado. Ver
`ARQUITETURA.md` §5.6 e §5.7.

**Concluído quando:** dois aparelhos reais, um pedindo e o outro apoiando, com
print mostrando a fita no aparelho de quem apoiou.

### 2. Fase 4 — encerrar show em laboratório
Testar `encerrarShow()` com fila cheia e com músicas já concluídas.

**Concluído quando:**
- O índice em `show/{numero}` aparece no acordeão de "Shows anteriores", com
  data e a fração "X de Y" corretas.
- O `titulo` do show encerrado foi gravado.
- `show/atual` avançou para N+1.
- O filtro da mesa foi limpo e o × voltou desabilitado.
- Repetir a operação depois de falha simulada não duplica nem apaga nada.

### 3. Arquivamento em show real
O arquivamento nunca rodou fora do laboratório. Antes do próximo show que use o
app, encerrar um show com fila real. É a pendência de maior risco do projeto: se
falhar no palco, o músico fica sem saída pela interface.

**Concluído quando:** um show real encerrado, com o show seguinte recebendo os
primeiros pedidos.

### 4. Cabeçalho no iOS com o teclado aberto
O cabeçalho desaparece quando o teclado abre no iPhone. A hipótese do
`backdrop-filter` já caiu; a causa apontada é a viewport visual do WebKit.
Testar em Android antes de escrever CSS novo, para saber se o problema é do iOS
ou do layout.

**Concluído quando:** comportamento descrito nos dois sistemas, com print de
cada um.

### 5. Evidência de build do app.css v50
Existem prints de rodapé com v42 e v49. Falta o print com **v50**, o arquivo
pós-dieta de comentários. Sem ele não há prova de que o arquivo novo chegou ao
aparelho.

**Concluído quando:** print do rodapé de qualquer uma das duas telas mostrando
`app.css v50`, com a linha do rodapé visível.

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

## Como manter este arquivo

- Uma pendência por item, com critério de conclusão observável. "Melhorar o
  cabeçalho" não é pendência; "print de Android e iOS com o teclado aberto" é.
- Concluiu → apaga o item. O registro do que foi feito vive em `HISTORICO.md`.
- Se um item virar decisão de produto, sai daqui e entra em `ARQUITETURA.md` §8.
- Este arquivo é fila, não ata.
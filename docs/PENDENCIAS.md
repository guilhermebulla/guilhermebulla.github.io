# PENDENCIAS.md — fila de trabalho

Escopo: o que falta fazer, em que ordem e com que evidência de conclusão.
NÃO contém: o porquê das decisões (`ARQUITETURA.md` §8), o procedimento
operacional (`OPERACAO.md`), nem o que já foi concluído (`HISTORICO.md`).
Item concluído sai daqui — não ganha parágrafo comemorativo.

Última revisão: 10/12/2026 · base.css v6 · tokens.css v3 · app.css v68 · fila.js v7

## Fila ativa

### 1. `songId` é índice de array — pedido pode apontar para a música errada
`ARQUITETURA.md` §1.3: o `songId` é a posição no `repertorio.json`, e o arquivo é
o mesmo blob do repo `karaoke`. Reordenar, inserir ou remover uma linha desloca
todo pedido já gravado.

**Extensão real ainda não medida.** O pedido já carrega `title` e `artist`
obrigatórios (`DADOS.md` §2.1), e a mesa exibe por eles: o card não corre risco.
O defeito existe só onde `songId` for usado para buscar no catálogo. Se nenhum
ponto fizer isso, o campo é peso morto.

**Trava:** o create de `pedidos` usa `keys().hasOnly([...])`
(`Rules do Firestore.md`). Campo novo faz o Firestore negar a escrita de todo
convidado até as Rules serem republicadas. Por isso a saída preferida **não** é
gravar `t` e `a`: é resolver pelo par `title`+`artist` com `normalizar()` na
leitura, e manter o `songId` como legado.

**Arquivos pedidos à IA, e por quê:**
1. `pedidos.html` — onde o `songId` é lido e escrito: create, filtro de
   duplicidade, montagem do card, chamada de letra. Sem esse mapa, corrigir o
   campo pode não corrigir nada.
2. `gera-letras.js` — se o índice de `letras.json` usa o mesmo normalizador do
   `fila.js`. Se usar outro, o par do pedido não casa com a chave do karaokê e a
   ponte segue quebrada.
3. `mesa.html` — anexado por ser a tela que consome o pedido; confirma o lado da
   exibição, não o da escrita.

**Concluído quando:** um pedido criado antes de reordenar o `repertorio.json`, no
clone local, ainda abre a música certa depois do reordenamento — com as Rules
vigentes e sem campo novo.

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
- Tolerância de erro de digitação na busca: fora por enquanto.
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
- Concluiu → apaga o item **e atualiza o cabeçalho no mesmo commit** (A28).
- Se um item virar decisão de produto, sai daqui e entra em `ARQUITETURA.md` §8.
- Toda pendência declara **qual problema real resolve e como o ganho se mede**.
- Este arquivo é fila, não ata.
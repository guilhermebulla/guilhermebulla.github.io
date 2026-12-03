# PENDENCIAS.md — fila de trabalho

Escopo: o que falta fazer, em que ordem e com que evidência de conclusão.
NÃO contém: o porquê das decisões (`ARQUITETURA.md` §8), o procedimento
operacional (`OPERACAO.md`), nem o que já foi concluído (`HISTORICO.md`).
Item concluído sai daqui — não ganha parágrafo comemorativo.

Última revisão: 03/12/2026 · código `3142a2b0` · base.css v1 · app.css v54 · fila.js v7

## Fila ativa

### 1. Pedido órfão na virada — confirmar em dois aparelhos
A contenção está no código desde `936b5002`: trava de show vazio, número do show
encerrado fixado antes do `await` e `arquivarSobras()` em duas passadas,
imediata e 8 s depois. A varredura devolve quantas sobras pegou e a mesa informa
o número em toast — sem isso o órfão some em silêncio. Falta provar em aparelho.

**Concluído quando:** com a rede em Slow 3G, o aparelho B pede durante o
encerramento e o pedido termina em um de dois estados visíveis — `show` N+1 na
fila nova, ou arquivado como `encerrada` pela varredura, com o toast dizendo
quantos. Nunca `status: 'fila'` com `show` N e `arquivado: false`. Repetir três
vezes: é bug de janela, e uma rodada limpa não prova nada.

### 2. Cabeçalho no iOS com o teclado aberto
O cabeçalho desaparece quando o teclado abre no iPhone. A hipótese do
`backdrop-filter` já caiu; a causa apontada é a viewport visual do WebKit.
A linha extra abaixo do logo no encolhido da mesa era outro defeito, corrigido
em v51. Testar em Android antes de escrever CSS novo, para saber se o problema
é do iOS ou do layout.

**Concluído quando:** comportamento descrito nos dois sistemas, com print de
cada um.

### 3. Nome longo no botão de show aberto
O rótulo trunca recolhido e cresce quando o botão está aberto, desde v51. Falta
ver um nome de 30 a 40 caracteres em tela real.

**Concluído quando:** print da mesa com um show aberto, nome longo, mostrando o
nome inteiro e a fração "X de Y" alinhada no teto do botão.

### 4. Revisão do `base.css` — dívida estrutural, com teto de bytes
Três achados de 03/12/2026, anteriores à funcionalidade de pedidos ao vivo:
(a) `header { backdrop-filter: blur(14px) }` é global e pintava o `.app-header`
das duas telas — neutralizado no `app.css` v52, mas a origem continua lá para
qualquer página que use `<header>`; (b) `* { margin: 0; padding: 0;
box-sizing }` é reset global, que o guia do Chrome desaconselha porque não pode
ser sobrescrito por camada de menor prioridade; (c) `header { position: fixed }`
genérico, que o app precisa derrubar com `position: sticky` — só funciona por
ordem de carregamento.

RESTRIÇÃO: `base.css` tem ~11.890 B desde 03/12/2026 (a escala tipográfica da
D54 consumiu 306 B dos ~700 B de folga), a ~390 B do limiar de truncamento da
leitura por URL. A revisão tem de ser líquida-neutra ou **reduzir** bytes. Não é
preferência: acima do limiar o arquivo de fundação deixa de ser legível pinado.

**Concluído quando:** `@layer` declarado na primeira linha, reset restrito a
tipos de elemento em vez de `*`, arquivo com ≤ 11.583 B, e `index.html` e
`repertorio.html` conferidas em tela. Não se faz junto de funcionalidade.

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
  show fora do palco, com a fila fria. A operação foi validada em laboratório em
  02/12/2026 (fila mista, índice com data e "X de Y", filtro limpo). Não volta
  como pendência.
- Encerrar show vazio é recusado pela interface. A trava existe para impedir que
  um retry encerre o show seguinte, que já está vazio por definição. Consequência
  aceita: uma noite sem nenhum pedido não fecha pela tela. Saída de emergência:
  criar um pedido de teste e encerrar.

## Como manter este arquivo

- Uma pendência por item, com critério de conclusão observável. "Melhorar o
  cabeçalho" não é pendência; "print de Android e iOS com o teclado aberto" é.
- Concluiu → apaga o item. O registro do que foi feito vive em `HISTORICO.md`.
- Se um item virar decisão de produto, sai daqui e entra em `ARQUITETURA.md` §8.
- Este arquivo é fila, não ata.
# HISTORICO.md — incidentes e cronologia

Escopo: registro do que já aconteceu. Cada incidente existe porque gerou uma
regra que hoje está em `ARQUITETURA.md`.
NÃO contém: regras vigentes (leia `ARQUITETURA.md`), fila de trabalho
(`PENDENCIAS.md`) nem comandos (`OPERACAO.md`).

**Não leia este arquivo por padrão.** Ele serve a um propósito só: quando um
sintoma não fizer sentido pelas regras vigentes, o histórico diz o que já foi
tentado e descartado. Lido de rotina, é ruído.

## Parte 1 — Incidentes de código

### A1 · 30/11/2026 — variável com nome errado
`!editing` no lugar de `!editando` derrubou a tela inteira para todo convidado
com nome salvo. Passou em aba anônima, porque sem nome salvo o caminho não é
percorrido.
→ Origem da regra: confira cada variável contra o escopo real da função.

### A2 · 01/12/2026 — id que não existia no DOM
Um `<div id="modal-show">` colado no HTML errado fez
`getElementById('modal-show')` devolver `null` em `mesa.html`. O
`addEventListener` lançou `TypeError` e o listener de scroll nunca foi
registrado: o cabeçalho parou de encolher. Sintoma invisível: todo `toast()`
passou a estourar `ReferenceError`, porque `apoiosAbertoId` e `toastTimer`
ficavam em TDZ.
→ Origem da regra: um id inexistente derruba o script do ponto em diante. Ao
mover markup entre telas, confira cada id citado no script de destino.

### A3 · 01/12/2026 — o verificador de cache estava cego
O SITE.md carregava o `--build-app-css` defasado havia cinco revisões (documento
em v38, arquivo em v42). O problema não era o cache do aparelho: era o
documento que dizia a versão errada.
→ Origem das regras: versão se declara em UM lugar por arquivo; o documento
copia, nunca inventa. E: nenhum documento vivo registra o SHA de si mesmo.

### A4 · `#fila-show` sobreviveu em três seções depois de extinto
Elemento removido do HTML continuou documentado em três lugares diferentes.
→ Origem da regra: um fato, um lugar. A segunda menção é ponteiro.

### A5 · v36 — `{ once: true }` no painel de apoiadores
O listener de "toque fora" era `{ once: true }` em `document`. O próprio toque
no coração subia até lá e o consumia: o painel abria e fechava no mesmo toque.
→ Origem de `foraApoiadores` com guarda de alvo e remoção explícita.

### A6 · v40 — listener no container errado
O listener de clique estava em `#shows-anteriores`, mas o botão-controle vive
no `h2`, FORA do container. O clique nunca chegava.
→ Origem da regra: o controle e a caixa são nós distintos.

### A7 · 30/11/2026 — `backdrop-filter` no cabeçalho
Removido, e o cabeçalho continuou sumindo com o teclado no iOS. A hipótese
caiu. A causa apontada é a viewport visual do WebKit.
→ Origem da regra: não reintroduza `backdrop-filter` no cabeçalho.

### A8 · v37 — `.busca-limpar` com fundo de card
O fundo `--bg-card` criava um retângulo mais claro que a página: um "box" que
não existia em nenhum outro botão.
→ Origem da regra: círculo só com borda, sem preenchimento.

### A9 · 02/12/2026 — ponteiros para seções inexistentes
A base de dados mandava ler "SITE.md §12" e "§13/§13.5", seções que nunca
existiram naquela numeração.
→ Origem da regra: todo "ver §N" é verificado no destino antes de ser escrito.

### A10 · 30/11 a 01/12/2026 — reescrita visual em nove versões do app.css
Card da fila com fita diagonal no card em execução, coluna de navegação à
direita, três linhas fixas no recolhido e lista completa de apoiadores em
painel fixo; "Shows anteriores" virou acordeão de dois níveis com data e fração
"X de Y" no lugar de "Show N"; títulos perderam o dourado e ganharam barra
dourada; o vermelho virou bordô medido; o cabeçalho ganhou dois estados; o nome
do evento substituiu o número do show na linha da fila; o aviso de pedido novo
deixou de depender de som.
Nada disso mudou a mecânica do app. Esta narrativa vivia na base de dados e foi
movida para cá: é história de código, não fato de carreira.

### A11 · 02/12/2026 — a dieta de comentários manteve a versão
O `app.css` perdeu 7.754 bytes em 278 linhas e manteve `--build-app-css` em
v49. O rodapé passou a mostrar a mesma versão para dois arquivos diferentes; no
iPhone, sem hard refresh, não havia como provar qual chegou. Corrigido em
`81f7097`, que subiu para v50.
→ Origem da regra: "comentário não muda pixel" não é motivo para não bumpar.
O arquivo mudou, então a versão muda.

### A12 · 02/12/2026 — auditoria de seletores mortos
Levantamento de todos os ~140 seletores do `app.css` contra o DOM real de
`mesa.html` e `pedidos.html`: quatro eram mortos ou redundantes, cerca de 1% do
arquivo. O resto estava vivo — incluindo os que nenhum grep de HTML encontra,
porque são injetados por JS (`.travado`, `.ocupado`, `.destacado`).
→ Origem da regra: auditoria de seletor se confirma contra o HTML **e** contra
o que o JS escreve na tela. Grep sozinho produz falso morto.
Mortos confirmados: `.hero-tag` (bloco inteiro, sempre filho de `.app-header`,
que o desliga), `.aviso` e `.erro` isolados (o `.toast` declara `color` depois e
vence).

### A13 · 02/12/2026 — leitor de URL decodificando entidades
A leitura por URL devolveu o `esc()` do `fila.js` com entidades decodificadas
(`'&': '&'` em vez de `'&': '&amp;'`). A leitura sugeria XSS aberto; o arquivo
real estava correto.
→ Origem da regra: leitura com entidade decodificada não serve de base para um
ANTES. Releia no repo ou peça o `.txt`.

### A14 · 02/12/2026 — a fita "VOCÊ" dependia da ordem de dois snapshots
`marcarJunta()` gravava em `localStorage` e atualizava o `Set`, mas não
re-renderizava. A fita só aparecia se o snapshot de `apoios` chegasse *depois*
daquela escrita; chegando antes, o card renderizava sem `juntas` e nada mais o
atualizava. Falha intermitente — do tipo que passa no teste e falha no show.
O simétrico estava no mesmo lugar: retirar o apoio pelo coração apagava
`apoios/{chave}` e deixava o id em `bullaJuntas`, e o card seguia dizendo "VOCÊ"
numa música que a pessoa não apoiava mais.
→ Origem da regra: efeito visual que depende da ordem de chegada de dois
snapshots renderiza no ponto da escrita, não no snapshot. E toda escrita em
`bullaJuntas` tem par: `marcarJunta()` e `desmarcarJunta()`.

### A15 · 02/12/2026 — uma linha a mais no cabeçalho encolhido da mesa
A tagline da mesa é `inline-flex`. O encolhido zerava `max-height` e escondia com
`overflow: hidden`, mas zerar altura não tira o elemento do fluxo: o parágrafo
continuava gerando uma linha com a altura do strut herdado, e o cabeçalho da
mesa ficava ~19px mais alto que o do convidado — que resolve o mesmo elemento
com `position: absolute` no `.nome-slot` e `display: none` na tagline.
→ Origem da regra: estado que muda o display do pai declara o display do filho.
Zerar altura não é sair do fluxo. Corrigido em v51.

### A16 · 02/12/2026 — o toast e o índice falavam do show errado
`encerrarShow()` lia `showAtual`, arquivava, gravava `show/{numero}` e só então
avançava `show/atual`. Entre os `await`, o snapshot de `show/atual` chegava e
`showAtual` já valia N+1: o toast anunciava "Show N+1 encerrado" logo depois de
encerrar N. Rede rápida escondia o bug.
→ Origem da regra: operação longa fixa o número numa const antes do primeiro
`await`. Ler estado global depois de um `await` é aposta.

### A17 · 02/12/2026 — pedido órfão na virada do show
Quem pedisse entre a leitura de `encerrarShow()` e o avanço de `show/atual`
gravava `show: N`, `status: 'fila'`, `arquivado: false`. As duas telas filtram
pelo show atual, já N+1: o pedido sumia das duas — e nunca era arquivado, porque
o lote já tinha passado. O convidado achava que tinha pedido.
Contenção em `936b5002`: trava de show vazio, `showEncerrado` fixado antes do
`await` e `arquivarSobras()` em duas passadas. Limite conhecido: quem pedir
depois da segunda passada continua órfão. Resolver de fato exigiria o create do
convidado dentro de uma transação que releia `show/atual` — uma ida extra ao
servidor no gesto mais importante do app. Não fazer.
→ Origem da regra: contador global que avança não se confere só no cliente que o
avança. E operação de avanço precisa de trava para o caso vazio, senão o retry
destrói o estado seguinte.

## Parte 2 — Cronologia do projeto

| Data | Marco |
|---|---|
| 28/11/2026 | Devolver à fila com altura de 32px, aceito |
| 29/11/2026 | Índices compostos confirmados e exercitados |
| 30/11/2026 | Convidado validado de ponta a ponta (1.1 a 1.16); início da reescrita visual |
| 01/12/2026 | Fase 2 da mesa concluída (2.1 a 2.18); `.matches('[^<>]*')` publicado nas Rules |
| 01/12/2026 | `.txt` da base removidos da árvore (commit 1177536); histórico do Git não reescrito |
| 02/12/2026 | Dieta de comentários do `app.css` (50.984 → 43.230 B); versão vai a v50 |
| 02/12/2026 | Documentação reorganizada: `README.md`, `AGENTS.md`, e `docs/` com PENDENCIAS, DADOS, OPERACAO, HISTORICO, ESTILO |
| 02/12/2026 | Fase 3 fechada: fita "VOCÊ" no pedido que virou apoio, validada em dois aparelhos reais |
| 02/12/2026 | Fase 4 fechada em laboratório: encerramento com fila mista, índice com data e "X de Y", filtro limpo |
| 02/12/2026 | `app.css` v51: nome do show no acordeão, botão cresce quando aberto, tagline da mesa fora do fluxo no encolhido |
| 02/12/2026 | `mesa.html`: trava de show vazio, `showEncerrado` antes do `await` e `arquivarSobras()` em duas passadas |

## Como manter

- Incidente novo entra aqui com data e a regra que gerou. Se não gerou regra,
  não entra.
- Item resolvido não sai daqui: aqui é o arquivo que só cresce.
- Nunca copie uma regra vigente para cá. Aponte para `ARQUITETURA.md`.
# HISTORICO.md — incidentes

Escopo: registro de incidentes. Cada um existe porque gerou uma regra que hoje
está em `ARQUITETURA.md` ou `ESTILO.md`.
NÃO contém: regras vigentes (leia `ARQUITETURA.md`), fila de trabalho
(`PENDENCIAS.md`), comandos (`OPERACAO.md`) nem marcos por data
(`CRONOLOGIA.md`).

**Não leia este arquivo por padrão.** Ele serve a um propósito só: quando um
sintoma não fizer sentido pelas regras vigentes, o histórico diz o que já foi
tentado e descartado. Lido de rotina, é ruído.

## Incidentes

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
A leitura por URL devolveu o `esc()` do `fila.js` com entidades decodificadas.
A leitura sugeria XSS aberto; o arquivo real estava correto.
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
mesa ficava ~19px mais alto que o do convidado.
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
depois da segunda passada continua órfão.
→ Origem da regra: contador global que avança não se confere só no cliente que o
avança. E operação de avanço precisa de trava para o caso vazio, senão o retry
destrói o estado seguinte.

### A18 · 03/12/2026 — a escala tipográfica tinha quinze tamanhos
O `app.css` tinha quinze valores de `font-size`, muitos separados por 0,05rem.
Não era escala, era lista, e nenhum documento dizia qual usar. A D54 reduziu a
sete tokens, razão 1.2, piso de 12px na mesa e 16px em campo, e exigiu reabrir
D18 e D19: o card compacto cresceu ~3px, e a altura igual se manteve porque todos
os tamanhos andaram juntos.
→ Valor novo usa token. `rem` solto reabre a lista.

### A19 · 03/12/2026 — `text-box` encurtou a caixa da marca e a pílula vazou
`text-box: trim-both cap alphabetic` no `.logo` corrigiu o leading fantasma do
Playfair e encolheu a caixa do `h1` de 18,5px para ~11,9px. O encolhido passou a
medir ~20px em vez de 28px, e a pílula de 24px transbordava 2px para cima e para
baixo. O 28px do filtro sticky virou ficção.
→ `min-height: 28px` explícito no `.encolhido`. Altura documentada não se deriva
de métrica de fonte.

### A20 · 03/12/2026 — a fita tinha dois eixos e eu tratei como um
O sintoma era "o VOCÊ sobra no tamanho da fita": 112px de fita para uma palavra de
~25px, 78% de dourado vazio. Cortei para 72px e piorei — apareceu corte reto
dentro do card, porque comprimento de fita de canto é geométrico e precisa
exceder a diagonal do canto. O eixo errado era a **espessura**: 17px de banda
para 9,3px de texto. A geometria correta é 100px com texto em `--fs-micro` e
`line-height: 1`.
→ Comprimento de fita de canto é geométrico; espessura é tipográfica. Encurtar
resolve o eixo errado e cria corte reto.

### A21 · 03/12/2026 — o rodapé dizia `base.css base.css sem versão`
O fallback já continha o próprio rótulo e o texto final prefixava `'base.css '`.
Com o token ausente, o rótulo saía duas vezes e escondia o diagnóstico: o token
faltava porque o aparelho tinha `base.css` velho em cache.
→ Fallback devolve `'?'`, nunca o rótulo. A linha ganha um `· cache?` no fim, uma
vez.

### A22 · 03/12/2026 — commit de CSS sem bump, de novo
`404282dc` alterou logo e fitas no `app.css` e manteve `--build-app-css` em v56.
Duas versões diferentes com o mesmo número: o rodapé passou a mentir. É o A11 com
outro gatilho — antes foi comentário, agora foi o agente não emitir o bloco de
bump no lote.
→ Todo conjunto que toca `app.css` ou `fila.js` termina com o bloco de bump,
numerado.

### A23 · 03/12/2026 — `justify-self: center` no grupo errado
Centralizar a tagline e o grupo do nome resolveu o alinhamento, mas `.nome-lado`
tem duas peças com donos diferentes: o × age **sobre o nome** e o contador é
estado da tela. Centrar o grupo afastou o × ~96px da pílula e quebrou o vínculo.
→ O × encosta na pílula; o contador centraliza no que sobra, por
`margin-inline: auto`.

### A24 · 03/12/2026 — layout não interpola, e eu levei três rodadas
A linha do nome muda de posicionamento por layout entre os dois estados do
cabeçalho, e `position` e `display` não animam. A pílula saltava para o destino no
primeiro frame e se sobrepunha à marca durante os 200ms do trânsito.
`transition: opacity` no `.nome-slot` não cobria nada. `animation` presa a
`.encolhido` cobria só a ida e, na volta, transbordava sobre a marca. Resolveu a
classe `.trocando` vinda do JS, nos dois sentidos, reiniciada por `void
offsetWidth` e removida por timer de 420ms.
→ (a) animação presa a um dos estados cobre metade do movimento; (b) saber que a
troca começou é do JS; (c) elemento que muda de posicionamento precisa sumir antes
e voltar depois. Custo aceito: a linha some por 380ms a cada travessia.

## Como manter
- Incidente novo entra aqui com data e a regra que gerou. Se não gerou regra,
  não entra.
- Item resolvido não sai daqui: aqui é o arquivo que só cresce.
- Nunca copie uma regra vigente para cá. Aponte para `ARQUITETURA.md` ou
  `ESTILO.md`.
- Marco por data não entra aqui. Vai para `CRONOLOGIA.md`.
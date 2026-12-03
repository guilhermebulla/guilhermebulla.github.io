# HISTORICO.md — incidentes e cronologia

Escopo: registro do que já aconteceu. Cada incidente existe porque gerou uma
regra que hoje está em `ARQUITETURA.md` ou `ESTILO.md`.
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
O `app.css` usava quinze valores de `font-size`, muitos separados por 0,05rem
(.7 · .72 · .75 · .8 · .85 · .9 · .95 · 1 · 1.05 …). Não era escala: era lista.
Cada valor novo era uma decisão avulsa, e nenhum documento dizia qual usar.
A D54 reduziu a sete tokens gerados por razão 1.2 sobre base 1rem, com piso de
12px na mesa e 16px em campo. A conversão mexeu em ~40 declarações e exigiu
reabrir D18 e D19 — o card compacto cresceu ~3px, e a altura igual entre cards
se manteve porque todos os tamanhos andaram juntos.
→ Origem da regra: valor novo usa token. `rem` solto reabre a lista.

### A19 · 03/12/2026 — `text-box` encurtou a caixa da marca e a pílula vazou
`text-box: trim-both cap alphabetic` foi aplicado ao `.logo` para corrigir o
leading fantasma do Playfair. Efeito colateral não previsto: a caixa do `h1`
caiu de 18,5px para ~11,9px. Com `padding: 4px 0`, o cabeçalho encolhido passou a
medir ~20px em vez dos 28px documentados. A pílula de 24px, centrada,
transbordava 2px acima da viewport (cortada pelo teto) e 2px abaixo do fio
dourado. O número 28px do filtro sticky virou ficção.
→ Origem da regra: `min-height: 28px` explícito no `.encolhido`. Altura
documentada não se deixa derivar de métrica de fonte.

### A20 · 03/12/2026 — a fita tinha dois eixos e eu tratei como um
O sintoma era "o VOCÊ sobra no tamanho da fita". A fita tinha 112px para uma
palavra de ~25px: 78% de dourado vazio. Cortei para 72px e piorei: apareceu
corte reto dentro do card, porque comprimento de fita de canto é geométrico —
precisa exceder a diagonal do canto que ela cobre. O eixo errado era a
**espessura**: 17px de banda para 9,3px de texto. A geometria correta é 100px de
comprimento com texto em `--fs-micro` e `line-height: 1`.
→ Origem da regra: comprimento de fita de canto é geométrico; espessura é
tipográfica. Encurtar resolve o eixo errado e cria corte reto.

### A21 · 03/12/2026 — o rodapé dizia `base.css base.css sem versão`
O fallback de cada versão já continha o próprio rótulo
(`'base.css sem versão (cache?)'`), e o texto final prefixava
`'base.css ' + baseVer`. Com o token ausente, saía o rótulo duas vezes. Além de
ilegível, escondia o diagnóstico: o token faltava porque o aparelho tinha
`base.css` velho em cache.
→ Origem da regra: fallback devolve `'?'`, nunca o rótulo. A linha inteira ganha
um `· cache?` no fim, uma vez.

### A22 · 03/12/2026 — commit de CSS sem bump, de novo
`404282dc` alterou logo e fitas no `app.css` e manteve `--build-app-css` em v56.
Duas versões diferentes com o mesmo número: o rodapé passou a mentir. É o A11
repetido com outro gatilho — na primeira vez foi comentário, agora foi o agente
não emitir o bloco de bump no lote.
→ Origem da regra: todo conjunto que toca `app.css` ou `fila.js` termina com o
bloco de bump, numerado. Não depende da memória do dono.

### A23 · 03/12/2026 — `justify-self: center` no grupo errado
A tagline e o grupo do nome foram centralizados na coluna lateral, o que
resolveu o alinhamento. Mas `.nome-lado` contém duas peças com donos diferentes:
o × age **sobre o nome** e o contador é estado da tela. Centrar o grupo afastou
o × ~96px da pílula e quebrou o vínculo visual.
→ Origem da regra: o × encosta na pílula; o contador centraliza no espaço que
sobra, por `margin-inline: auto`.

### A24 · 03/12/2026 — layout não interpola, e eu levei três rodadas
A linha do nome muda de posicionamento por layout entre os dois estados do
cabeçalho: segunda linha da grade no expandido, `position: absolute` na faixa de
28px no encolhido. `position` e `display` não animam. Resultado: a pílula salta
para o destino no primeiro frame, com a marca ainda no tamanho do outro estado,
e as duas se sobrepõem durante os 200ms do trânsito.
Tentativa 1 (`transition: opacity` no `.nome-slot`) não cobria nada. Tentativa 2
(`animation` presa a `.encolhido`) cobria só a ida — na volta, a linha aparecia
com opacidade 1 dentro de uma caixa de 28px e transbordava sobre a marca, pior
que antes. Tentativa 3 (classe `.trocando` vinda do JS, nos dois sentidos,
reiniciada por `void offsetWidth` e removida por timer de 420ms) resolveu.
→ Origem das regras: (a) animação presa a um dos estados cobre metade do
movimento; (b) o CSS não sabe que a troca começou — isso é do JS; (c) elemento
que muda de posicionamento entre estados precisa sumir antes e voltar depois.
Custo aceito: a linha do nome fica invisível 380ms a cada travessia do limiar.

## Parte 2 — Cronologia do projeto

| Data | Marco |
|---|---|
| 28/11/2026 | Devolver à fila com altura de 32px, aceito |
| 29/11/2026 | Índices compostos confirmados e exercitados |
| 30/11/2026 | Convidado validado de ponta a ponta (1.1 a 1.16); início da reescrita visual |
| 01/12/2026 | Fase 2 da mesa concluída (2.1 a 2.18); `.matches('[^<>]*')` publicado nas Rules |
| 01/12/2026 | `.txt` da base removidos da árvore (commit 1177536); histórico do Git não reescrito |
| 02/12/2026 | Dieta de comentários do `app.css` (50.984 → 43.230 B); versão vai a v50 |
| 02/12/2026 | Documentação reorganizada; `SITE.md` e `DEV.md` apagados, conteúdo migrado para `docs/` |
| 02/12/2026 | Fase 3 fechada: fita "VOCÊ" no pedido que virou apoio, validada em dois aparelhos reais |
| 02/12/2026 | Fase 4 fechada em laboratório: encerramento com fila mistura, índice com data e "X de Y", filtro limpo |
| 02/12/2026 | `app.css` v51: nome do show no acordeão, botão cresce quando aberto, tagline da mesa fora do fluxo no encolhido |
| 02/12/2026 | `mesa.html`: trava de show vazio, `showEncerrado` antes do `await` e `arquivarSobras()` em duas passadas |
| 03/12/2026 | `base.css` ganha `--build-base-css` (v1); rodapé das duas telas passa a mostrar três versões |
| 03/12/2026 | Modernização: `color-scheme`, `overscroll-behavior`, `text-wrap`, `text-box`, `color-mix`, popover nativo na ajuda da fila (D24 revisada), `@starting-style` |
| 03/12/2026 | `base.css` v2: escala tipográfica em token (D54); `base.css` v3 remove `--fs-xs` sem leitor |
| 03/12/2026 | `app.css` v53 a v61: escala aplicada, fitas com geometria correta, rodapé sem duplicação, `.sub:empty`, `.trocando` |
| 03/12/2026 | `AGENTS.md` e `docs/ESTILO.md` sanitizados: prosa e histórico removidos, 12.130 → 8.676 B e 10.263 → 7.820 B |

## Como manter

- Incidente novo entra aqui com data e a regra que gerou. Se não gerou regra,
  não entra.
- Item resolvido não sai daqui: aqui é o arquivo que só cresce.
- Nunca copie uma regra vigente para cá. Aponte para `ARQUITETURA.md` ou
  `ESTILO.md`.
# HISTORICO.md — incidentes
Escopo: incidente e a regra que ele gerou. Regra vigente vive em `ARQUITETURA.md`
ou `ESTILO.md`. Todos são de 2026.
NÃO contém: regra vigente, fila (`PENDENCIAS.md`), comando (`OPERACAO.md`), marco
por data (`CRONOLOGIA.md`).
Só se lê diante de sintoma que as regras vigentes não explicam. De rotina, é ruído.

## Incidentes

**A1 · 30/11 · variável com nome errado** — `!editing` no lugar de `!editando`
matou a tela de todo convidado com nome salvo; passou em aba anônima porque sem
nome o caminho não roda. → Variável se confere no escopo real da função.

**A2 · 01/12 · id que não existia no DOM** — `<div id="modal-show">` colado no
HTML errado: `getElementById` devolveu `null` em `mesa.html`, o `addEventListener`
estourou `TypeError` e o listener de scroll nunca entrou, então o cabeçalho parou
de encolher; e todo `toast()` virou `ReferenceError`, com `apoiosAbertoId` e
`toastTimer` em TDZ. → Id inexistente derruba o script dali em diante. Ao mover
markup entre telas, confira cada id citado no script de destino.

**A3 · 01/12 · verificador de cache cego** — o SITE.md carregava
`--build-app-css` defasado em cinco revisões (documento v38, arquivo v42); não era
cache do aparelho, era o documento. → Versão se declara em UM lugar por arquivo e
o documento copia, nunca inventa. Documento vivo não registra o próprio SHA.

**A4 · `#fila-show` sobreviveu em três seções** — elemento extinto do HTML seguiu
documentado em três lugares. → Um fato, um lugar. A segunda menção é ponteiro.

**A5 · v36 · `{ once: true }` no painel de apoiadores** — o listener de "toque
fora" era `{ once: true }` em `document` e o próprio toque no coração subia e o
consumia: o painel abria e fechava no mesmo toque. → `foraApoiadores` com guarda
de alvo e remoção explícita.

**A6 · v40 · listener no container errado** — o clique estava em
`#shows-anteriores`, mas o botão-controle vive no `h2`, fora do container. Nunca
chegava. → Controle e caixa são nós distintos.

**A7 · 30/11 · `backdrop-filter` no cabeçalho** — removido, e o cabeçalho seguiu
sumindo com o teclado no iOS: a hipótese caiu e a causa apontada é a viewport
visual do WebKit. → Não reintroduza `backdrop-filter` no cabeçalho.

**A8 · v37 · `.busca-limpar` com fundo de card** — `--bg-card` criava retângulo
mais claro que a página, um "box" que nenhum outro botão tinha. → Círculo só com
borda, sem preenchimento.

**A9 · 02/12 · ponteiros para seções inexistentes** — a base mandava ler
"SITE.md §12" e "§13/§13.5", que nunca existiram naquela numeração. → Todo "ver
§N" se confere no destino antes de ser escrito.

**A10 · 30/11 a 01/12 · reescrita visual em nove versões do `app.css`** — fita
diagonal no card em execução, coluna de navegação à direita, três linhas fixas no
recolhido, apoiadores em painel fixo; "Shows anteriores" virou acordeão de dois
níveis com data e "X de Y" no lugar de "Show N"; títulos perderam o dourado e
ganharam barra; vermelho virou bordô medido; cabeçalho ganhou dois estados; nome
do evento substituiu o número do show na linha da fila; aviso de pedido novo
deixou de depender de som. Mecânica intacta. Narrativa que vivia na base de dados:
história de código, não fato de carreira.

**A11 · 02/12 · a dieta de comentários manteve a versão** — o `app.css` perdeu
7.754 B em 278 linhas e manteve `--build-app-css` em v49: o rodapé mostrou a mesma
versão para dois arquivos e no iPhone não havia como provar qual chegou. Corrigido
em `81f7097`, v50. → "Comentário não muda pixel" não dispensa bump. Arquivo mudou,
versão muda.

**A12 · 02/12 · auditoria de seletores mortos** — ~140 seletores do `app.css`
contra o DOM de `mesa.html` e `pedidos.html`: quatro mortos ou redundantes, ~1%. O
resto vivo, inclusive os que grep de HTML não acha porque o JS injeta
(`.travado`, `.ocupado`, `.destacado`). Mortos: `.hero-tag` (bloco inteiro, sempre
filho de `.app-header`, que o desliga), `.aviso` e `.erro` isolados (o `.toast`
declara `color` depois e vence). → Seletor se confirma contra o HTML **e** contra
o que o JS escreve. Grep sozinho produz falso morto.

**A13 · 02/12 · leitor de URL decodificando entidades** — a leitura devolveu o
`esc()` do `fila.js` com entidades decodificadas e sugeria XSS aberto; o arquivo
real estava correto. → Leitura com entidade decodificada não serve de base para
ANTES: releia no repo ou peça o `.txt`.

**A14 · 02/12 · a fita "VOCÊ" dependia da ordem de dois snapshots** —
`marcarJunta()` gravava em `localStorage` e atualizava o Set, mas não
re-renderizava: a fita só aparecia se o snapshot de `apoios` chegasse depois da
escrita. O simétrico: retirar o apoio apagava `apoios/{chave}` e deixava o id em
`bullaJuntas`, e o card seguia dizendo "VOCÊ". Falha intermitente, do tipo que
passa no teste e falha no show. → Efeito visual que depende de dois snapshots
renderiza no ponto da escrita, e toda escrita em `bullaJuntas` tem par:
`marcarJunta()` e `desmarcarJunta()`.

**A15 · 02/12 · uma linha a mais no cabeçalho encolhido da mesa** — a tagline da
mesa é `inline-flex` e zerar `max-height` com `overflow: hidden` não tira do
fluxo: o parágrafo seguia gerando linha com a altura do strut herdado e o
cabeçalho da mesa ficava ~19px mais alto que o do convidado. → Estado que muda o
display do pai declara o display do filho; zerar altura não é sair do fluxo.
Corrigido em v51.

**A16 · 02/12 · toast e índice falavam do show errado** — `encerrarShow()` lia
`showAtual`, arquivava, gravava `show/{numero}` e só então avançava `show/atual`;
entre os `await`, o snapshot chegava com `showAtual` já em N+1 e o toast anunciava
"Show N+1 encerrado" logo depois de encerrar N. Rede rápida escondia. → Operação
longa fixa o número numa const antes do primeiro `await`. Ler global depois de
`await` é aposta.

**A17 · 02/12 · pedido órfão na virada do show** — quem pedisse entre a leitura de
`encerrarShow()` e o avanço gravava `show: N`, `status: 'fila'`,
`arquivado: false`; as duas telas filtram por N+1, então o pedido sumia e nunca era
arquivado, porque o lote passou, e o convidado achava que tinha pedido. Contenção
em `936b5002`: trava de show vazio, `showEncerrado` antes do `await` e
`arquivarSobras()` em duas passadas; quem pedir depois da segunda continua órfão.
→ Contador global que avança não se confere só no cliente que o avança, e avanço
precisa de trava para o caso vazio, senão o retry destrói o estado seguinte.

**A18 · 03/12 · a escala tipográfica tinha quinze tamanhos** — quinze valores de
`font-size` no `app.css`, muitos separados por 0,05rem: era lista, não escala, e
nenhum documento dizia qual usar. A D54 reduziu a sete tokens, razão 1.2, piso de
12px na mesa e 16px em campo, e exigiu reabrir D18 e D19: o card compacto cresceu
~3px e a altura igual se manteve porque todos os tamanhos andaram juntos. → Valor
novo usa token; `rem` solto reabre a lista.

**A19 · 03/12 · `text-box` encurtou a caixa da marca e a pílula vazou** —
`text-box: trim-both cap alphabetic` no `.logo` corrigiu o leading fantasma do
Playfair e encolheu a caixa do `h1` de 18,5px para ~11,9px; o encolhido passou a
medir ~20px em vez de 28px e a pílula de 24px transbordava 2px para cima e para
baixo. O 28px do filtro sticky virou ficção. → `min-height: 28px` explícito no
`.encolhido`: altura documentada não se deriva de métrica de fonte.

**A20 · 03/12 · a fita tinha dois eixos e eu tratei como um** — sintoma "o VOCÊ
sobra no tamanho da fita": 112px de fita para palavra de ~25px, 78% de dourado
vazio. Cortei para 72px e piorei, com corte reto dentro do card, porque comprimento
de fita de canto é geométrico e precisa exceder a diagonal do canto. O eixo errado
era a **espessura**: 17px de banda para 9,3px de texto. O correto é 100px com texto
em `--fs-micro` e `line-height: 1`. → Comprimento de fita de canto é geométrico;
espessura é tipográfica. Encurtar resolve o eixo errado e cria corte reto.

**A21 · 03/12 · o rodapé dizia `base.css base.css sem versão`** — o fallback já
continha o próprio rótulo e o texto final prefixava `'base.css '`: com o token
ausente o rótulo saía duas vezes e escondia o diagnóstico de que o aparelho tinha
`base.css` velho em cache. → Fallback devolve `'?'`, nunca o rótulo; a linha ganha
um `· cache?` no fim, uma vez.

**A22 · 03/12 · commit de CSS sem bump, de novo** — `404282dc` alterou logo e fitas
no `app.css` e manteve `--build-app-css` em v56: duas versões com o mesmo número e
o rodapé passou a mentir. É o A11 com outro gatilho, antes comentário e agora o
agente não emitir o bloco de bump. → Todo conjunto que toca `app.css` ou `fila.js`
termina com o bloco de bump, numerado.

**A23 · 03/12 · `justify-self: center` no grupo errado** — centralizar tagline e
grupo do nome resolveu o alinhamento, mas `.nome-lado` tem duas peças com donos
diferentes: o × age **sobre o nome** e o contador é estado da tela; centrar o grupo
afastou o × ~96px da pílula e quebrou o vínculo. → O × encosta na pílula e o
contador centraliza no que sobra, por `margin-inline: auto`.

**A24 · 03/12 · layout não interpola, e eu levei três rodadas** — a linha do nome
muda de posicionamento por layout entre os dois estados do cabeçalho, e `position`
e `display` não animam: a pílula saltava para o destino no primeiro frame e se
sobrepunha à marca durante os 200ms do trânsito. `transition: opacity` no
`.nome-slot` não cobria nada; `animation` presa a `.encolhido` cobria só a ida e, na
volta, transbordava sobre a marca. Resolveu a classe `.trocando` vinda do JS, nos
dois sentidos, reiniciada por `void offsetWidth` e removida por timer de 420ms. →
(a) animação presa a um dos estados cobre metade do movimento; (b) saber que a
troca começou é do JS; (c) elemento que muda de posicionamento precisa sumir antes
e voltar depois. Custo aceito: a linha some por 380ms a cada travessia.

**A25 · 04/12 · a tabela que "não estava quebrada"** — a leitura por URL do
`AGENTS.md` devolveu o §7 sem a linha `|---|---|`, e eu acusei duas vezes uma
tabela quebrada que não existia; o bloco de conserto teria criado um segundo
separador. O leitor colapsa linha em branco, não só decodifica entidade. → Não
afirme defeito em documento sem ter visto o fonte real. `AGENTS.md` §4.

**A26 · 04/12 · a dieta prometida era quatro vezes maior** — o `PENDENCIAS`
estimava que a dieta de comentário devolveria 20 a 25 KB e deixaria o `app.css`
em ~32 KB. Mediado, devolveu 10.170 B e o arquivo ficou em 46.583 B. A
estimativa, escrita por leitura visual e não por byte, sustentava um plano de
três etapas para chegar a 12 KB que não chegava a 12 KB nem somando as etapas.
→ Estimativa de tamanho se mede pelo campo `size` da árvore, antes e depois.
Nunca por leitura visual do arquivo. `PENDENCIAS.md` D61.

## Como manter
- Incidente novo entra com data e a regra que gerou. Sem regra, não entra.
- Item resolvido não sai: o arquivo só cresce.
- Nunca copie regra vigente para cá; aponte para `ARQUITETURA.md` ou `ESTILO.md`.
- Marco por data vai para `CRONOLOGIA.md`.
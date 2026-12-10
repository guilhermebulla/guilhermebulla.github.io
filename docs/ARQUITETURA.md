# ARQUITETURA.md — estado técnico do código

Escopo: como o site e o app estão construídos. Fluxo, arquivos, estrutura das
duas telas, armadilhas de cascata, cache e decisões fechadas de produto.
NÃO contém: campos, Rules e índices (→ `DADOS.md`); comandos de console
(→ `OPERACAO.md`); fila de trabalho (→ `PENDENCIAS.md`); paleta, tipografia e
anatomia visual (→ `ESTILO.md`); incidentes (→ `HISTORICO.md`); protocolo de
leitura por IA (→ `../AGENTS.md`).

Se o código divergir deste arquivo, o código vence — e este arquivo é corrigido.

Última revisão: 10/12/2026 · base.css v6 · tokens.css v3 · app.css v68 · fila.js v7

> **Numeração herdada.** As seções mantêm os números do antigo SITE.md para não
> quebrar os ponteiros já escritos em `DADOS.md`, `ESTILO.md` e `PENDENCIAS.md`.
> Por isso não existem §4, §7, §9 nem §10 aqui: foram migradas. Não renumere.

## 1. Visão geral

Site estático publicado pelo GitHub Pages. Sem build, sem bundler, sem npm.
`main` é o site no ar.

```
QR impresso → conecte-se.html → pedidos.html (sem login)
                                        ↓
                              Firestore bulla-pedidos
                                        ↓
                            mesa.html (login e-mail/senha)
```

Cinco páginas, e cada uma carrega só o que precisa:

| Página | CSS | JS | Extras |
|---|---|---|---|
| `index.html` | `base.css` + `index.css` | `script.js` | `hero-bg.webp`, `og-image.jpg` |
| `repertorio.html` | `base.css` + `repertorio.css` | `repertorio.js` | `og-image.jpg`; consome `repertorio.json` |
| `conecte-se.html` | `conecte-se.css` (importa `tokens.css`) | inline | `og-image.jpg` |
| `pedidos.html` | `base.css` + `app.css` | `fila.js` + inline | — |
| `mesa.html` | `base.css` + `app.css` | `fila.js` + inline | Great Vibes |

**`conecte-se.html` consome os mesmos tokens desde 04/12/2026.** É a única página
que não carrega `base.css`, mas `conecte-se.css` abre com `@import url("tokens.css")`
— então `--gold`, `--bg` e a escala de fonte são as mesmas das outras quatro.
Trocar um token agora se propaga ao QR impresso. O que ela continua sem é a
estrutura do `base.css` (header fixo, footer, menu mobile), o que é intencional:
a página é uma coluna centrada.

**`repertorio.html` tem cabeçalho próprio** (`.rep-header` com "← Voltar" e o
logo), sem `.app-header` e sem estado encolhido. Não tente reaproveitar as
regras do cabeçalho do app ali.

### 1.3 `repertorio.json` é compartilhado com outro repositório

O arquivo do site e o `repertorio.json` do repo `guilhermebulla/karaoke` são o
**mesmo blob** (`456082db…`, 209.486 B) em 02/12/2026. Qualquer alteração em um
exige a do outro.

Isso agrava a dívida do `songId`: ele é o **índice** do arquivo. Reordenar,
inserir ou remover uma linha desloca a referência de todo pedido antigo — e
agora desloca também o mapeamento de letras do karaokê, que casa por
título+artista exato.

`app.css` é exclusivo das duas telas do app e carrega depois do `base.css`.
Nenhuma página declara token próprio: o único lugar é o `tokens.css` (D57).

### 1.1 `fila.js` — o módulo compartilhado

IIFE, sem dependência, 2.608 B. Exporta:

```js
window.BullaFila = { ordenarFila, normalizar, esc, db, versao }
```

A configuração do Firebase e o `firebase.initializeApp` vivem **só** aqui, com
guarda `!firebase.apps.length`: HTML de cache que ainda chame `initializeApp`
não derruba o novo.

`ordenarFila(todos, showAtual, apoios)` — a ordem é:

1. `ordem` manual (null = `Infinity`, vai para o fim)
2. rodízio: quantos pedidos aquela pessoa já concluiu neste show, contando
   `tocada`, `pulada` e `contouRodizio === true`
3. apoios, decrescente
4. `createdAt`, crescente

Filtra `status === 'fila' && show === showAtual`.

`normalizar(s)` — NFD, remove diacríticos, minúsculas, `/` vira espaço, trim,
colapsa espaços. Usada em busca, selo VOCÊ, duplicidade, `requesterKey`, ID do
apoio, filtro da mesa e `chaveNomeAtual`.

`esc(s)` — troca `& < > " '` por `&amp; &lt; &gt; &quot; &#39;`. É a defesa de
XSS no cliente; as Rules repetem por `.matches('[^<>]*')`.

### 1.2 `mesa.html` tem `<body class="mesa">`

Sem a classe, `.mesa h2`, `.mesa .vazio` e `.mesa .num` não aplicam. É o que
separa a estética da mesa da do convidado.

## 2. Tokens, cascata e cache

Tokens e anatomia visual estão em `ESTILO.md`. Aqui ficam só as decisões que,
se ignoradas, quebram o layout.

### 2.1 As três armadilhas de cascata

Detalhe completo em `ESTILO.md` §6. Em resumo, e são obrigatórias:

- **`span` em card exige prefixo de tag.** `.musica span, .pedido span,
  .hist span` é (0,1,1) e vence qualquer classe simples (0,1,0), mesmo vindo
  antes. Daí `span.agora-tag` e `span.apoio-count`.
- **Todo `:hover` com fundo vive em `@media (hover: hover) and (pointer: fine)`.**
  No iOS o `:hover` gruda depois do toque. Feedback de toque é `:active`.
- **Estado que muda o `display` do pai declara o próprio `display`.**

### 2.2 Cabeçalho — dois estados

Um estado, `.encolhido`, comanda quatro efeitos: fundo, véu, tamanho do logo e
ocultação da tagline.

- **Expandido**: fundo transparente, `padding: 26px 0 12px`. O padding
  assimétrico existe porque o véu da trama cobre os primeiros 22px — com
  padding simétrico a marca nasce dentro da faixa escura.
- `background-image` com 5 camadas: 3 véus na cor da página (topo 22px,
  laterais 18px), luz quente `--gold` 7% até 70%, trama diagonal
  `repeating-linear-gradient(135deg, --gold 4% 0 1px, transparent 1px 8px)`.
  Os véus existem para a trama não terminar em aresta.
- **Não é `mask`**: mask no `.app-header` zeraria `::before` e `::after`, que
  vivem fora da caixa do elemento.
- `.app-header::before`: 28px, dourada 9% até 45% (a única visível no expandido;
  preto sobre `#0f0f0f` é inerte) e preta 97% (dissolve o conteúdo no
  encolhido). `.app-header::after`: fio de 1px com gradiente lateral.
- **Encolhido** (`scrollY > 8`): `rgba(15,15,15,.97)`, `padding: 4px`,
  `min-height: 28px` com `display: flex` e centralização, logo em `--fs-md`,
  tagline em `max-height: 0` **e `display: none`**. O `display: none` não é
  redundância: `inline-flex` continua inline-level com altura zerada, e o
  parágrafo gera uma linha de strut mesmo sem conteúdo.
  **A altura de 28px é declarada em `min-height`, nunca derivada.** O `text-box`
  da marca corta a caixa do `h1` para a altura das maiúsculas e o estado
  encolhia para ~20px, fazendo a pílula de 24px vazar 2px acima da viewport
  (`HISTORICO.md` A19).
  **28px é o mesmo número do `top` do filtro sticky: se um mudar, mude os dois.**
- **Troca de estado:** `atualizarCabecalho()` adiciona `.trocando` ao
  `.app-header` nas duas direções e a remove por timer de 420ms. A classe apaga
  `.nome-slot` de imediato e o devolve depois que o layout assenta, porque
  `position` e `display` não animam (`HISTORICO.md` A24). A primeira aplicação,
  no carregamento, não marca `.trocando`.
- `atualizarCabecalho()` roda no `scroll` **e** no `load`. Sem a chamada no
  load, a restauração de rolagem abre a página já rolada e o cabeçalho nasce
  transparente sobre os cards.
- **Nunca use `backdrop-filter` em superfície `sticky` ou `fixed`, em nenhuma
  página.** Testado e removido no app (HISTORICO A7) e do `.rep-header` em
  04/12/2026. O filtro cria camada própria e o elemento é pintado fora do
  lugar com o teclado aberto.
- **`header:not(.app-header)`** no `base.css`: sem o `:not()`, o bloco de
  `header` pintava `position: fixed` e `backdrop-filter` no cabeçalho do app.
  Era a origem do A7, resolvida por ordem de carregamento. Agora o conflito não
  existe por construção.

### 2.3 Cache e versão

- `app.css` e `fila.js` carregam **sem** parâmetro de versão. Não reintroduza
  `?v=N`.
- Versão declarada uma vez por arquivo: `--build-tokens-css` no `tokens.css`
  (v3), `--build-base-css` no `base.css` (v6), `--build-app-css` no `app.css`
  (v67), `BullaFila.versao` no JS (v7). Os quatro são independentes: o token que
  muda é o do arquivo que mudou.
- Falta de token vira `?` no rodapé, e a linha ganha `· cache?` uma vez no fim.
  O fallback nunca repete o rótulo (`HISTORICO.md` A21).
- Não existe bust para `.html`. O Pages serve HTML com cache curto.
- O rodapé das duas telas lê `document.lastModified`, `--build-base-css`,
  `--build-app-css` e `BullaFila.versao`, numa única leitura de
  `getComputedStyle`. Formato:
  `html DD/MM, HH:MM · base.css vN · tokens.css vN · app.css vN · fila.js vN`.
- Token de versão **sem leitor** é código morto: `index.css`, `repertorio.css` e
  `conecte-se.css` não têm rodapé de build e por isso não declaram versão.
- A data do rodapé é a data de **modificação do arquivo** servida pelo Pages —
  horário de deploy, não da sessão. Prova de versão é a versão do CSS e do JS.
- Print sem a linha do rodapé visível **não prova versão**.
- Não existe hard refresh no iPhone. Procedimento: abrir em aba privada; versão
  nova = cache do aparelho (Ajustes → Safari → Avançado → Dados de sites →
  Remover tudo); versão velha = deploy atrasado.
- **Bump vale para toda alteração do arquivo, inclusive comentário.** Já falhou
  uma vez (`HISTORICO.md` A11).
- **Exceção declarada ao `AGENTS.md` §8.4:** `app.css` reescreve `--border` e
  `--text-muted` dentro de `@media (prefers-contrast: more)`. É o único ponto em
  que `app.css` toca token do `base.css`. Motivo: a preferência vale só nas duas
  telas do app, e mover para o `base.css` gastaria bytes num arquivo no teto
  (11,2 KB).

## 3. Segurança no cliente

`esc()` é a defesa de XSS. Todo texto vindo do Firestore passa por ele antes de
entrar em `innerHTML`. As Rules repetem a checagem por `.matches('[^<>]*')`, o
que é defesa em profundidade, não redundância inútil.

O `esc()` **não** é chamado em conteúdo controlado pelo próprio código (rótulos,
mensagens fixas, contadores). Chamá-lo ali não faz mal, mas não é necessário.

## 5. PEDIDOS.HTML — convidado

Ordem do DOM: `header.app-header` → `#toast` → `#pos-bar` → `main` → `footer`.

Boot: `const db = BullaFila.db`. Se faltar, injeta aviso `.erro-pin` e lança
erro — falha cedo e diz o que fazer, em vez de quebrar em silêncio.

Consts no topo: `campoNome, btnNome, btnNomeLimpar, formNome, btnNomeOk, busca,
resultadoStatus, resultado, contadorPedidos, nomeSlot`.

### 5.1 Cabeçalho do convidado

- `.nome-slot` é **grade** de três colunas: `minmax(0,1fr) auto minmax(0,1fr)`.
  `.tagline` na coluna 1 (`start`), `.topo-nome` na 2 (centro), `.nome-lado` na
  3 (`end`), `.nome-inline` em `1 / -1`.
  As laterais têm sempre a mesma largura: o chip fica no eixo do logo e **não se
  move** quando o contador muda de largura. Com flex + `space-between`, o centro
  andaria junto com o contador.
- `.nome-lado` agrupa × e `#contador-pedidos`. Sem o wrapper, o contador cairia
  na coluna 1.
- **A ordem no DOM importa**: tagline → chip → `.nome-lado` → form. O flex do
  encolhido respeita a ordem do código.
- Estado do slot em classe (`.pronto`), não em `:has()`.
- Tagline em `justify-self: center` na coluna 1 e `.nome-lado` em
  `justify-self: stretch`: o × encosta na pílula, o contador centraliza no
  espaço restante por `margin-inline: auto`. As duas colunas seguem em 1fr, então
  o chip não se move (`HISTORICO.md` A23).
- Encolhido: `.nome-slot` declara `display: flex` explicitamente e distribui com
  `space-between`. O × desaparece.
- Chip: só o primeiro nome; 24px de altura, `max-width: min(50vw, 220px)`.

### 5.2 Nome — três estados, um visível por vez

- Sem nome salvo: `#form-nome` visível, ✓ `#btn-nome-ok` desabilitado.
- Com nome salvo: `#btn-nome` e `#btn-nome-limpar` visíveis, form oculto.
- Editando: só o form, campo vazio, ✓ desabilitado.
- × **apaga** o nome. Blur e `pointerdown` fora do form chamam
  `confirmarNome(false)`, que nunca apaga. O `pointerdown` no documento existe
  porque no iOS tocar em área inerte não dispara blur.
- Digitar chama só `atualizarContador()`. Não re-renderiza a fila.

### 5.3 Contador, limite e busca

- `chaveNomeAtual()` = `normalizar(localStorage.bullaNome)`.
- `meusNaFila()` conta `filaPublica` com `aparelho === APARELHO &&
  requesterKey === chave`.
- Contador (`#contador-pedidos`, aria-live polite): "(X de 3)"; acima de 3,
  "(X — acima do limite)"; `.cheio` em `--warn`.
- Limite: 3 pendentes por aparelho + nome, por show, **validado no navegador**.
  `noLimite()` recalcula na hora.
- Busca oculta sem nome. Todos os termos precisam bater, máximo 20 resultados,
  mínimo 2 letras, ignora acento e caixa. **Canal único de mensagem em
  `#resultado-status`**; `#resultado` só carrega botão clicável.

### 5.4 Ajuda da ordem
`#btn-ajuda-fila` (`.info-btn`) é **irmão** do `<h2>`, nunca filho.
`#ajuda-fila` é **popover** (`popover` + `popovertarget`), ancorado no botão por
`anchor-name`/`position-area`. Light dismiss e Esc são do navegador: não existe
listener de clique no documento nem timer. `aria-expanded` é espelhado no evento
`toggle`. Vive no top layer, então não briga com toast (2000) nem modal (1700).


### 5.5 Ao escolher uma música, nesta ordem

1. Mesma música do mesmo nome no show → "Você já pediu esta música".
2. Mesma música pendente de outra pessoa → vira apoio.
3. Limite do aparelho + nome → aviso.
4. Grava o pedido com `aparelho`.

### 5.6 Apoio

Coração exige nome. Clicar registra, clicar de novo retira. Estado em
`aria-pressed`. Não conta no limite. Glifo com U+FE0E — sem ele o iOS usa a
variante emoji, vermelha e imune ao CSS.

No card do **próprio** pedido o coração é leitura (`span.apoio-count`);
`alternarApoio` recusa o autoapoio.

**"Juntos somos mais!"** — ao virar apoio, `marcarJunta()` grava o id em
`localStorage` e o toast informa dono e posição. O estado vive no cliente porque
a Rule de create de apoios não aceita campo novo (`DADOS.md` §3.1).

`bullaJuntas` = `{ "<show>": ["idPedido", ...] }`. Lida por `lerJuntas()` no
snapshot de `show/atual`, escrita por `marcarJunta()` e apagada por
`desmarcarJunta()` quando o convidado retira o apoio pelo coração.
**As duas escritas renderizam na hora.** A fita não pode depender da ordem de
chegada do snapshot de `apoios`: chegando antes, o card renderiza sem `juntas` e
nada mais o atualiza (`HISTORICO.md` A14).
Custo aceito: limpar dados do site apaga a fita, não o apoio.

### 5.7 Fila pública

Card `div.musica` com `data-card={id}`.

- **Selo VOCÊ** (`.me-tag`): fita diagonal em dois contextos — `.musica.eu`
  (pedido do próprio convidado) e `.musica.junta` (pedido que ele fez e virou
  apoio). A fita é a mesma; o **tinte dourado** (`--gold-soft` + `border-left`)
  é só do `.eu`. Pintar o card da outra pessoa contradiria o nome impresso nele.
- Guarda de re-render: compara o HTML com `dataset.html` antes de escrever.

### 5.8 Barra de posição (`#pos-bar`)

Fixa no rodapé. "Suas músicas" = pedido próprio (aparelho + nome) **ou** apoio
registrado — um pedido que virou apoio é, na essência, um pedido. Mostra
"Nº · título · +K · Ver"; o título ganha ♥ quando a música é apoiada e não
própria. **O contador não muda**: o limite continua contando só pedido próprio.

Tocar rola até o card e aplica `.destacado` por 1,6 s. `body.tem-pos` reserva
padding e sobe o toast.

### 5.9 Já rolaram e erros

Tocadas e puladas do show atual. Teto de 10 com "Ver mais N de M", 10 em 10, no
cliente.

Falha de apoio mostra toast; falha da fila mostra aviso no lugar da lista e
esconde a barra de posição.

## 6. MESA.HTML — músico

Login e-mail/senha, persistência SESSION. Só o UID do músico entra.

`onAuthStateChanged`: UID do músico → `abrirPainel()`; outra conta → `signOut` e
"Conta sem permissão."; sessão caída com painel aberto → `pararAssinaturas()`,
esconde o painel, volta ao login, limpa a senha, avisa e **não recarrega**.

Todo callback de erro começa com `if (!painelAberto) return;`. Não reintroduza
`filaIniciada`: `abrirPainel()` reassina sempre.

Wake Lock: `manterTelaAtiva()` em `abrirPainel()` e no clique global.

### 6.1 Identidade do show

Vive **só** na tagline (`#tagline-show .tagline-texto`). Não existe `#fila-show`.
`render()` escreve em `#tagline-texto`, nunca no pai — o pai abriga o botão.

Texto: `showTitulo` quando existe, senão "Mesa do músico · show N".

Lápis (`#btn-editar-show`, 24px) abre `#modal-show` em modo "nomear".
`salvarTituloShow()` grava `show/atual` com `set({ numero, titulo }, { merge: true })`.
O lápis herda a visibilidade da tagline: some no encolhido por decisão (D63).

### 6.2 Linha do título da fila

`.fila-topo`: `<h2 id="fila-titulo">` + lupa (`#btn-busca-fila`) + `#som-aviso`
(`margin-left: auto`). A lupa tem 24px de caixa e 44px de alvo por `::after`:
crescer a caixa empurraria a linha e o filtro sticky (D65).

**`render()` reescreve o innerHTML do h2 a cada snapshot: nenhum botão pode
viver dentro dele.** O h2 carrega só "Fila" + "· N"; a contagem é o **total**,
não o número de cards visíveis com filtro.

### 6.3 Filtro da fila

`#busca-fila-wrap` (div, `hidden`) contém `#busca-fila` e `#btn-busca-limpar`.
**O `hidden` vive no wrapper**, não no input.

- Wrapper `position: sticky; top: 28px; z-index: 101`. O 101 é obrigatório: o
  véu do `.app-header::before` pinta 28px abaixo da borda do encolhido e com 99
  escurecia o topo do campo.
- Input com `font-size: 16px` cravado, não 1rem: é o limiar abaixo do qual o
  Safari iOS dá zoom automático.
- `#btn-busca-limpar`: 44x44, círculo, fundo transparente, nasce `disabled` e
  fica visível o tempo todo.
- `abrirFiltro(abrir)`: controla `hidden`, `aria-expanded` e `.ativo` da lupa;
  ao abrir, `scrollIntoView({block:'start'})` + `focus({preventScroll})`.
- Blur fecha o filtro **só se vazio**, com atraso de 180 ms.
- `aplicarFiltroFila()` filtra o **DOM**, não o array: `filaAtual` precisa
  manter os índices reais do ▲▼. Filtra pelo **dado** (title + artist +
  requester), nunca por `textContent` — `.q-info` contém "Tocada", "Pular" e
  "♥ N", e `textContent` faria "pular" casar com a fila inteira.
  `.pedido[hidden] { display:none }` é obrigatório. **Com filtro ativo, o card
  "Now" também é escondido.**
- O filtro é limpo no "Iniciar novo show".

### 6.4 Card da fila

Ordem no DOM: `.q-col` · `.q-info` · `.card-lado`.

- `.q-col` (44px): card 1 (`.agora`) com fita NOW + número + ▼; cards 2+ com
  ▲ + número + ▼. `.pedido.agora .q-col::before` reserva 44px e devolve a
  simetria do card sem ▲.
- Fita NOW: `span.agora-tag`, absoluta, `top 11px; left -34px; width 100px;
  rotate(-45deg)`. Geometria idêntica à `.me-tag`. O recorte vem do
  `overflow: hidden` do `.pedido.agora`.
- `.q-info`: coluna esticada. Título no teto, `.acoes` na base via
  `margin-top: auto`.
- `.acoes` (só no expandido): Pular (flex 1) · Tocada (flex 1.4) · lixeira
  (44x44, círculo `--danger`).
- `.card-lado`: coração no topo, expandir na base, `space-between`, tinta
  `color-mix(in oklab, var(--gold) 5%, transparent)`, divisória a 28%, margem
  negativa até a borda do card.
- Expandir: `.chev-btn` 44x44, sempre no mesmo ponto, `aria-expanded` no
  **botão**. O card 1 não tem chevron.
- Compacto (`.compacto`, linha 2 em diante): q-col em linha, 3 linhas truncadas,
  sem ações e sem lixeira. Altura igual para todos.
- Estado de expansão em `expandidos` (Set), limpo no novo show.
- `render()` compara com `alvo.dataset.html` e devolve o foco ao `.chev-btn` do
  mesmo `data-id`.

### 6.5 Painel de apoiadores

Painel **fixo, sem cronômetro**. Título ("Apoiou <dono>" / "Apoiaram <dono>
(N)") em .95rem, lista em 1.15rem separada por " · ".

Fecha no × (`.toast-x`, 32x32) ou em toque fora. O listener de fora é
`foraApoiadores`, com guarda de alvo. Segundo toque no mesmo coração fecha
(`apoiosAbertoId`). `toast()` comum zera `apoiosAbertoId` e remove o listener.

### 6.6 Operações da fila

- ▲▼ grava `ordem` em lote (k = índice) para a fila inteira.
- Tocada/Pular: grava `status`, `show`, `contouRodizio: true` e `finishedAt`;
  apaga a ordem do concluído e **zera** a ordem manual dos demais pendentes.
- Desfazer: toast de 8 s, por restauração real a partir da fotografia do
  pré-commit.
- Travas: `operandoFila` cobre ▲▼, Tocada, Pular e Remover; `operandoHist`
  cobre Devolver. Liberadas no `finally`, com rede de 4 s. `travados` (Set)
  aplica `.travado`.
- Devolver à fila: o estado "ocupado" vive no Set `devolvendo`.
- "Sair da mesa": confirmação e `auth.signOut()`.

### 6.7 Aviso de pedido novo

`avisarNovosPedidos()` compara o Set de ids da fila com `idsConhecidos`. Na
primeira carga do show não avisa. **O canal primário é visual**: vibração não
existe no Safari iOS e som depende de gesto prévio.

- `#aviso-pedido`: faixa fixa no topo, 6 s, título + solicitante do mais recente
  e "+N" quando vierem vários.
- `#aviso-borda`: anel dourado pulsante. **Sem cronômetro curto**: só apaga
  quando os cards novos entram em vista (IntersectionObserver, threshold 0.6,
  TODOS os cards), com teto de 90 s.
- `prefers-reduced-motion` desliga a animação e deixa o anel aceso, parado.
- Bipes de 880 e 1175 Hz só se `audioCtx.state === 'running'`.
- `#som-aviso`: ícone de mudo na linha da Fila. Aparece enquanto o áudio não está
  `running` e some no primeiro toque.

### 6.8 Modal do show — dois modos, um markup

- **"encerrar"**: botão "Encerrar e iniciar" **com** `.btn-perigo`.
- **"nomear"**: botão "Salvar" **sem** `.btn-perigo` — salvar nome não é
  destrutivo, e sem a classe o botão volta ao dourado de ação primária.

Fecha no Cancelar, no Esc, no toque no fundo (só no alvo exato) e no Enter.

### 6.9 Encerrar o show
`encerrarShow(tituloNovo)`: guarda `arquivando`, desabilita o botão, rótulo
"Encerrando…".
**Trava de show vazio:** `pedidos.empty` recusa a operação com toast e `return`
(que cai no `finally`). Existe por dois motivos: um retry depois de `show/atual`
já ter avançado encerraria o show SEGUINTE, vazio, sem desfazer pelas Rules; e
evita índice "0 de 0" no acordeão. Consequência aceita: noite sem nenhum pedido
não fecha pela tela.
Arquiva pedidos e apoios em lotes de até 450 (`arquivarEmLotes`). Apoios recebem
`{ arquivado: true }`; pedidos em fila recebem `{ arquivado: true, status:
'encerrada' }`; tocadas e puladas recebem só `{ arquivado: true }`. O filtro
`arquivado !== true` torna a operação **idempotente**.
Depois grava `show/{numero}` com `{ numero, concluidas, pedidos, encerradoEm,
titulo: showTitulo }` — best-effort, dentro de `try` próprio.
**`showEncerrado` é fixado numa const ANTES do `await` de `show/atual`.** Ler o
global depois do `await` fazia índice e toast falarem do show N+1 (`HISTORICO`
A16). O avanço grava `{ numero: showEncerrado + 1, titulo: tituloNovo || '' }`.
**`arquivarSobras(numero)` roda duas vezes**: `await` imediato e `setTimeout` de
8 s. Pega o pedido criado entre a leitura inicial e o avanço — ele nasceria com
`show: N`, `status: 'fila'` e `arquivado: false`, invisível nas duas telas e
nunca arquivado (`HISTORICO` A17). A função devolve quantas sobras pegou, e esse
número entra no toast de encerramento; sobra no segundo passe gera toast próprio
de aviso. Limite conhecido: quem pedir depois da segunda passada continua órfão.
Não se resolve com transação no create do convidado — custa ida extra ao
servidor no gesto mais importante do app.
Depois limpa `expandidos`, reseta `histMostrando` para 10, zera `filtroFila`,
limpa o input, aplica `btn-busca-limpar.disabled = true` e chama
`abrirFiltro(false)`.
Falha: toast que declara a parcialidade e manda repetir. Repetir é seguro.


### 6.10 Já rolaram e Shows anteriores

"Já rolaram": tocadas e puladas do show atual, horário à direita, "Devolver à
fila" abaixo. Teto de 10, "Ver mais" 10 em 10.

"Shows anteriores": acordeão de dois níveis. O **próprio h2** é o botão-controle
(`#btn-shows-anteriores`, `.secao-toggle`) com chevron que inverte por
`aria-expanded`. Cada show é um `.show-btn` com data (dd/mm/aaaa, de
`encerradoEm`) + " · " + nome do show + "(X de Y)". O `titulo` vem do índice:
`encerrarShow()` sempre o gravou, e ninguém o lia até v51. `esc()` é obrigatório
— é texto do músico entrando em `innerHTML`. Sem índice, cai em "Show N".
**Recolhido, `.show-data` trunca com reticências. Aberto
(`.show-btn[aria-expanded="true"]`), o botão cresce: `overflow: visible`,
`white-space: normal`, `align-items: flex-start`, e o nome aparece inteiro.**
Vários setlists podem ficar abertos. Botão ativo é preenchido de dourado.
**Não existe `#lista-show`.**

- Lê o índice em `show/{numero}`, decrescente; `show/atual` é ignorado por não
  ter `numero` com tipo. Sem índice, cai na varredura legada
  (`pedidos where show < atual`, uma leitura).
- Dois níveis de paginação: 5 shows (`SHOWS_POR_PAGINA`) e 10 músicas
  (`SETLIST_POR_PAGINA`). Cache por show em `setlists[]`, invalidado por
  `showsCacheShow` na virada.
- Só leitura.

## 8. Decisões fechadas

Não reabrir sem pedido explícito do dono. O detalhe vive na seção indicada.

| ID | Decisão | Detalhe |
|---|---|---|
| D01 | Sem drag & drop. Reordenar por ▲▼. Remover só pela lixeira, com confirmação. | §6.6 |
| D02 | Sem confirmação antes do pedido. | §5.5 |
| D03 | Rodízio por show. A fila encerra entre shows. | §1.1 |
| D04 | Duplicidade: mesma música + mesmo nome + mesmo show, bloqueada mesmo após tocada ou pulada. | §5.5 |
| D05 | Apoio: um por nome normalizado por pedido por show. Toggle. Não conta no limite. Desempata só dentro do mesmo nível de rodízio. | `DADOS.md` §3, §5.6 |
| D06 | Autoapoio bloqueado: no card do próprio pedido o coração é leitura. | §5.6 |
| D07 | Identidade do convidado = aparelho + nome. Contador, barra e limite usam a mesma regra. | `DADOS.md` §2.4 |
| D08 | Devolver à fila não confere o limite. | `DADOS.md` §2.3 |
| D09 | Trocar o nome reinicia a contagem do aparelho. Aceito como dissuasão. | §5.3 |
| D10 | Selo VOCÊ é por nome, não por aparelho. | §5.7 |
| D11 | A fita VOCÊ também marca `.junta`, sem o tinte dourado. Marca em localStorage. | §5.6, §5.7 |
| D12 | A barra de posição cobre pedido próprio E apoio. O contador conta só pedido próprio. | §5.8 |
| D13 | Login só e-mail/senha. Sem PIN, Google, GitHub ou anônimo. | `DADOS.md` §1 |
| D14 | Cancelar o próprio pedido está fora: exigiria login anônimo. | — |
| D15 | "Já rolaram" é público, com nomes. Coração sem texto, estado em `aria-pressed`. | §5.9 |
| D16 | Fita diagonal "Now" no card 1. "Próxima" foi testado e revertido. | §6.4 |
| D17 | Lixeira na linha de ação. O canto superior direito é do expandir. | §6.4 |
| D18 | Cards compactos da linha 2 em diante, com chevron permanente, 3 linhas truncadas. **Reaberta em 03/12/2026** só para a escala tipográfica (D54): o card compacto cresceu ~3px e a altura igual entre cards se mantém. Desenho inalterado. | §6.4 |
| D19 | Coluna da direita do card tintada de dourado 5%, com divisória. **Reaberta em 03/12/2026** só para a escala tipográfica (D54): `.ver-apoios` e `.apoio-mini` passam a token, a tinta e a divisória não mudam. | §6.4 |
| D20 | Chip mostra o primeiro nome; o completo em title e aria-label. | §5.1 |
| D21 | Tagline "Peça a sua" só com nome confirmado, filha do `.nome-slot`. | §5.1 |
| D22 | Busca oculta sem nome. Canal único em `#resultado-status`. | §5.3 |
| D23 | Limite recalculado a cada leitura (`noLimite`). Sem flag global. | §5.3 |
| D24 | Explicação da ordem em popover nativo ancorado no "?", sem timer, fora do h2. **Revisada em 03/12/2026** (era "no fluxo"): o top layer resolve a disputa de z-index com toast e modal sem número mágico, e o light dismiss e o Esc passam a ser do navegador. Reaberta pelo dono. | §5.4 |
| D25 | Filtro da mesa em lupa sob demanda, sticky em top 28px, z-index 101, × sempre visível e desabilitado quando vazio. | §6.3 |
| D26 | Com filtro ativo, o card "Now" é escondido. | §6.3 |
| D27 | Apoiadores em painel fixo, sem cronômetro, com todos os nomes. | §6.5 |
| D28 | Arquivamento grava `encerrada` nos pendentes e é idempotente. | §6.9 |
| D29 | Sem `?v=N`. Versão declarada dentro de cada arquivo. | §2.3 |
| D30 | Travas liberadas no `finally`, com rede de 4 s. Duas travas independentes. | §6.6 |
| D31 | Desfazer em Tocada e Pular por restauração real, janela de 8 s. | §6.6 |
| D32 | Sessão caída não recarrega a página. | §6 |
| D33 | Rodapé sem dado manual: `document.lastModified` + versões lidas do CSS e do JS. | §2.3 |
| D34 | Cabeçalho em dois estados, limiar 8px. | §2.2 |
| D35 | A identidade do show vive só na tagline. Não existe `#fila-show`. | §6.1 |
| D36 | Nome do show: texto livre de 40 caracteres, em `show/atual.titulo`, propagado para `show/{numero}.titulo` no encerramento. Vazio = cai no número. | §6.1, §6.9 |
| D37 | O show em curso é nomeável pelo lápis (modal "nomear"). | §6.1, §6.8 |
| D38 | Aviso de pedido novo tem canal visual primário. Vibração não é canal confiável. | §6.7 |
| D39 | `#som-aviso` na linha da Fila enquanto o áudio não está `running`. | §6.7 |
| D40 | `--danger` é bordô #CE3A4E, medido para 3,98:1. Não escurecer. | `ESTILO.md` §1 |
| D41 | Great Vibes só em mesa.html, só no "Dev". | `ESTILO.md` §2 |
| D42 | Shows anteriores só leitura. | §6.10 |
| D43 | Nome em pílula clicável, com × de apagar ao lado. × apaga; blur cancela sem apagar. | §5.2 |
| D44 | Dourado marca ação e estado ativo, não decoração. | `ESTILO.md` §1 |
| D45 | Todo `:hover` com fundo vive em `@media (hover: hover) and (pointer: fine)`. | §2.1 |
| D46 | Migrar o apoio para aparelho: **não fazer**. O delete não carrega payload; com o ID sendo o aparelho, a Rule não prova o dono e o toggle morre. | `DADOS.md` §3 |
| D47 | Swipe no card (padrão Mail, revelar ação e nunca apagar direto) só depois da Fase 3. | `PENDENCIAS.md` |
| D48 | Tolerância a erro de digitação na busca: fora por enquanto. | §5.3 |
| D49 | Documento vivo não se atualiza durante correção técnica. | `../AGENTS.md` §4 |
| D50 | Bump de versão vale para toda alteração do arquivo, inclusive comentário. | §2.3 |
| D51 | Encerrar show vazio é recusado pela interface, para impedir que o retry encerre o show seguinte. Noite sem pedidos não fecha pela tela. | §6.9 |
| D52 | A virada do show tem contenção em duas varreduras (`arquivarSobras`) em vez de transação no create do convidado. O custo de rede no gesto de pedir vale mais que o resíduo. | §6.9 |
| D53 | Toda sobra arquivada pela varredura é informada em toast com o número. Operação silenciosa esconde o próprio furo. | §6.9 |
| D54 | Escala tipográfica de seis degraus em token, razão 1.2, base 1rem, com piso de 12px na mesa e 16px em campo. **Aplicada em 03/12/2026** (`app.css` v56). D18 e D19 reabertas só para a conversão; desenho inalterado. | `ESTILO.md` §2.1 |
| D55 | Transição do cabeçalho por classe `.trocando` vinda do JS, nos dois sentidos, com timer de 420ms. Aceito que a linha do nome fique invisível ~380ms na travessia. Trocar `padding`/`font-size` por `transform`/`opacity` reabriria D34. | §2.2, `HISTORICO.md` A24 |
| D56 | Comentário em CSS é uma linha: o porquê, não o quê. Incidente em sigla (`HISTORICO A20`). Proibido no arquivo: data, medição justificada, alternativa descartada, changelog. Decisão longa vive em `ARQUITETURA.md` §8; narrativa, em `HISTORICO.md`. | `ESTILO.md` §8 |
| D57 | `tokens.css` é o único lugar de token, carregado por `@import` no topo do `base.css` e no topo do `conecte-se.css`. Token entra nele só quando tem leitor no mesmo commit. Sem `@layer`: camadificar inverte a precedência de `index.css`, `repertorio.css` e `conecte-se.css`, e o ganho não paga o risco em três telas sem teste. | §2, `PENDENCIAS.md` |
| D58 | D44 (dourado = ação) passa a valer nas cinco páginas, não só nas duas do app. Site público: dourado em CTA, `.nav-cta`, `.rep-count`, chip ativo, hover do `.mapa-badge`, itálico do hero e foco. Título de seção e número de card são `--text`. | `ESTILO.md` §1 |
| D59 | Cabeçalho sai da vista com o teclado virtual aberto, nos dois sistemas. `sticky` ancora no layout viewport e o teclado encolhe só o visual; o Chrome passou a fazer isso no Android em 108. Sem `interactive-widget=resizes-content` (Safari ignora, e aplicá-lo cria divergência entre plataformas) e sem compensação por `visualViewport`. Comportamento aceito. | §2.2, `PENDENCIAS.md` |
| D60 | Nenhum documento é dividido para caber no limiar de 12 KB da leitura por URL. Esse limiar é limite da ferramenta, não critério de desenho de documento: o `.txt` anexado entrega o arquivo inteiro em um turno. `ARQUITETURA.md`, `HISTORICO.md` e `app.css` ficam inteiros. Reavaliar por volume (acima de ~60 KB) ou por conveniência humana de navegação, nunca pelo limiar. | `PENDENCIAS.md` |
| D61 | Sequência da dieta do `app.css`, fechada em 04/12/2026: comentário 56.753 → 46.583 B (v63) e seletor morto 46.583 → 46.050 B (v64). Total −10.703 B, 18,8%. A divisão por tela foi medida e descartada: `app.css` comum ~8,5 KB, `mesa.css` ~25 KB e `pedidos.css` ~13 KB — dois dos três continuariam acima do limiar, e seriam três arquivos para manter em sincronia. `app.css` continua inteiro, em 46 KB. | `PENDENCIAS.md`, `HISTORICO.md` A26 |
| D62 | `docs/ESTADO.md` é a foto volátil: validação em aparelho, bloqueios e ordem de anexo. Não declara SHA, versão, decisão nem fila — cada fato vive no seu arquivo e aqui vai só o ponteiro. É o único documento lido em toda sessão e cabe em 40 linhas. Cópia de fato alheio nele é erro. | `AGENTS.md` §7, §8.12 |
| D63 | O lápis de renomear some no cabeçalho encolhido. Nomear é ação de abertura de show; durante a rolagem o foco é o conteúdo. Voltar exige rolar até o topo, gesto que o dono descreve como natural. Não mover para `.fila-topo`. | §6.1 |
| D64 | Todo controle com `:hover` de fundo ganha o `:active` equivalente. Onde o aparelho reporta `pointer: none` a D45 desliga o hover e o `:active` é o único feedback ao toque. `button:active` é (0,1,1) e vence `.btn-sec` (0,1,0): controle com fundo próprio precisa de regra de `:active` própria, nunca só a global. | §2.3 |
| D65 | Alvo de toque cresce por `::after` absoluto, não pela caixa: caixa maior muda altura de linha e desloca o par 28px/8px de D34. Na mesa a lupa mede 24px de caixa com 44px de alvo. | §6.2 |


## 9. Seções migradas

Para quem procurar o antigo SITE.md:

| Assunto | Agora em |
|---|---|
| Protocolo de conferência, mapa de leitura, checklist pré-edição | `../AGENTS.md` |
| Coleções, campos, Rules, índices, credenciais | `DADOS.md` |
| Paleta, tipografia, espaçamento, alvos de toque, armadilhas de CSS | `ESTILO.md` |
| Comandos de console, limpeza de dados, checklist de show real | `OPERACAO.md` |
| Fila de trabalho, dívida técnica, decisões pendentes do dono | `PENDENCIAS.md` |
| Incidentes | `HISTORICO.md` |
| Marcos por data | `CRONOLOGIA.md` |
| Limites de leitura por URL | `../AGENTS.md` §1 |
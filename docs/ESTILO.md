# ESTILO.md — guia visual e de interface

Escopo: o sistema visual do site e do app. Paleta, tipografia, espaçamento,
alvos de toque, anatomia dos componentes e as armadilhas de CSS.
Fonte de verdade: `tokens.css` (tokens das cinco páginas), `base.css`
(estrutura compartilhada) e `app.css` (componentes do app). Se este documento
divergir do CSS, o CSS vence.

Só entra o que se aplica hoje. Medição que justifica um valor vira a restrição
("não escureça"), nunca o relato da medição. O que mudou no passado vive em
`HISTORICO.md`.

## 1. Paleta

Tokens de `tokens.css`, consumidos pelas cinco páginas:

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#0f0f0f` | Fundo da página |
| `--bg-elevated` | `#171717` | Superfície acima do fundo: toast, modal, caixa vazia |
| `--bg-card` | `#1a1a1a` | Cards e campos |
| `--bg-deep` | `#0a0a0a` | Rodapé do site e da página de repertório |
| `--border` | `#2a2a2a` | Borda padrão, divisórias |
| `--text` | `#f5f5f5` | Texto principal |
| `--text-muted` | `#a3a3a3` | Texto secundário, metadados, ícone inativo |
| `--gold` | `#d4a853` | **Ação.** Botão primário, foco, estado ativo |
| `--gold-hover` | `#b88d3e` | Hover do dourado, só com cursor |
| `--gold-soft` | `rgba(212,168,83,.12)` | Fundo de card ativo, hover suave |
| `--veu` | `rgba(15,15,15,.97)` | Véu de saída do cabeçalho encolhido e do filtro sticky |
| `--altura-encolhido` | `28px` | Altura do cabeçalho encolhido; é o mesmo número do `top` do filtro |

Tokens de `app.css`:

| Token | Valor | Uso |
|---|---|---|
| `--warn` | `#F59E0B` | Aviso: contador acima do limite, som mudo |
| `--danger` | `#CE3A4E` | Ação destrutiva: lixeira, zona de perigo, erro |

**A regra:** dourado marca ação e estado ativo, nunca decoração. O que se toca é
dourado; o que só se lê é neutro.

`--danger` dá 3,98:1 sobre `--bg`. Não escureça sem medir.

**Rampa de raio.** Quatro degraus, e nenhum valor fora deles:

| Token | Valor | Uso |
|---|---|---|
| `--r-3` | `8px` | Controle: botão, campo, chip quadrado, `.card-lado` |
| `--r-4` | `10px` | Toast |
| `--r-5` | `12px` | Container: card, painel, caixa, tabela |
| `--r-round` | `100px` | Pílula: chip do nome, `.nav-cta` arredondado, `.sticky-cta`, `.mapa-badge` |

O site público tinha seis raios escolhidos seção por seção (6, 8, 10, 12, 16 e
100) até 04/12/2026. Raio novo é degrau, não número.

## 2. Tipografia

### 2.1 Escala — D54

Seis degraus em token, razão 1.2, base 1rem. O degrau −3 (.579) foi removido
com o `--fs-xs`: as fitas subiram para `--fs-micro` e o token ficou sem leitor.

| Token | rem | px | Uso |
|---|---|---|---|
| `--fs-micro` | .75 | 12 | Build, hora, `.apoio-mini`, contador, **fitas**. **Piso de 12px** |
| `--fs-sm` | .833 | 13,3 | Tagline, chip, metadado de card, toast |
| `--fs-md` | 1 | 16 | Corpo, campo, botão, título de card |
| `--fs-lg` | 1.2 | 19,2 | Nome de apoiador, card em execução |
| `--fs-xl` | 1.44 | 23 | `h2`, logo do cabeçalho |
| `--fs-2xl` | 2.074 | 33,2 | Marca |

`--fs-micro` é o piso funcional, não o degrau −2 da razão (.694 = 11,1px).

**Dois degraus de display**, fora da razão 1.2 de propósito — headline e título
de seção não são passos da escala de texto:

| Token | Valor | Uso |
|---|---|---|
| `--fs-display-1` | `clamp(2.5rem, 7vw, 5rem)` | Headline do hero |
| `--fs-display-2` | `clamp(2rem, 5vw, 2.75rem)` | `.section-title`, `.rep-title` |

Dois valores ficam fora da escala, de propósito:
- `#busca` e `.busca-fila` em `16px` literal. Piso do Safari iOS: abaixo disso
  o navegador dá zoom automático. Não tokenize.
- `.logo sup.dev` em `.7em`: é porcentagem do pai, não degrau.

Valor novo usa token. `rem` solto reabre a lista que a D54 fechou.

### 2.2 Famílias e pesos

| Página | Inter | Playfair |
|---|---|---|
| `index.html` | 400·500·600·700 | 0,400·0,600·0,700·1,400·1,600 |
| `repertorio.html` | 400·500·600 | 400·700 |
| `conecte-se.html` | 300·400·500·600 | 400·500·600·700 |
| `pedidos.html` | 400·600 | 400·500·600·700 |
| `mesa.html` | 400·600 | 400·500·600·700 + Great Vibes |

Peso ausente do `<link>` da página é sintetizado: o desenho da letra muda.
Antes de usar um peso novo, inclua-o no `<link>` daquela página.

Itálico de Playfair existe só em `index.html`, no `em` do hero.

**Great Vibes** carrega só em `mesa.html`, só em `.logo sup.dev`. Não propague.

### 2.3 Letter-spacing

`.2px` título de apoiadores · `.3px` build · `.5px` barra de posição ·
`.6px` fitas e rótulos de zona · `2px` hero-tag.
Caixa alta com tracking: só `.zona-titulo`, `.hero-tag` e a fita NOW.

## 3. Espaçamento

Sem razão modular. O repertório:

| Valor | Onde |
|---|---|
| `4px` | Gap de ícone, margem de título de zona |
| `6px` | Gap da tagline, `.nome-lado`, `.card-lado`, wrapper de busca |
| `8px` | Gap de `.acoes`, `.fila-topo`, `h2-toggle`; entre cards |
| `10px` | Gap da barra de posição, margem da `.q-col`, padding do card |
| `12px` | Padding lateral do card, padding do toast |
| `14px` | Padding de input e nota de modal |
| `16px` | Padding do `body`, do botão, da zona de perigo |
| `20px` | Padding de `.mesa .vazio` e da caixa do modal |
| `26px` | Padding superior do cabeçalho expandido |
| `28px` | Margem de `h2`, altura do cabeçalho encolhido |
| `32px` | Margem da zona de perigo |

`body`: `padding: 16px`, `max-width: 640px`. Esse 640 é o mesmo do `.pos-bar`
(`width: min(640px, 100%)`). Mexer num exige mexer no outro.

## 4. Alvos de toque

A mesa é operada a um braço de distância, com uma mão, sob luz de palco.

**Padrão 44×44:** `.ord`, `.chev-btn`, `.lixeira`, `.ver-apoios`,
`.busca-limpar`, `.show-btn`, `.secao-toggle`, `.ver-mais`, `.apoio-btn`.

Exceções, cada uma com motivo:

| Elemento | Tamanho | Motivo |
|---|---|---|
| `.tagline-edit` | 24px | Ação rara, não operação de show |
| `.nome-limpar` | 28px | Apagar não é confirmar: precisa ser discreto |
| `.info-btn` | 24px | Informação, não comando de fila |
| Devolver à fila | 32px | Cabe na coluna do histórico |
| `.pos-num`, `.pos-ver` | texto | A barra inteira é o alvo |

Todas passam o mínimo AA de 24px. Aumentar a caixa pode mudar a altura do card;
área de toque maior sem crescer a caixa se faz com `::after` absoluto — a lupa
da mesa tem 24px de caixa e 44px de alvo, porque na mesa ela é comando.

## 5. Componentes

### 5.1 Card da fila (mesa)

Ordem no DOM: `.q-col` · `.q-info` · `.card-lado`. Não reordene.

- `.pedido`: flex, `align-items: center`, `position: relative`,
  `padding: 10px 12px`, borda `--border`, raio 8px.
- `.q-col` (44px): ▲ / número / ▼ empilhados. O card 1 não tem ▲; um
  `::before` de 44px reserva o espaço e mantém o número no eixo.
- `.q-info`: coluna esticada. Título no teto, `.acoes` na base por
  `margin-top: auto`.
- `.card-lado`: sangra até a borda com margem negativa. Tinta
  `color-mix(in oklab, var(--gold) 5%, transparent)`, divisória de 1px em
  `color-mix(in oklab, var(--gold) 28%, transparent)`, raio `0 8px 8px 0`.
- Compacto (`.compacto`, linha 2 em diante): `padding: 6px 10px`, `.q-col` em
  linha, 3 linhas truncadas, sem ações e sem lixeira. Altura igual para todos.

### 5.2 Card público (convidado)

`div.musica` com três colunas: `.col-num` · `.info` · `.lado`.

- `.musica.eu`: fundo `--gold-soft` + `border-left: 3px solid var(--gold)`.
- `.musica.junta`: só a fita, sem o tinte.
- `.me-tag` e `span.agora-tag`: mesma geometria, `top 11px; left -34px;
  width 100px; padding 3px 0; rotate(-45deg)`. O recorte vem do `overflow:
  hidden` do card. Centro das duas em x=16.
  Comprimento é geométrico: precisa exceder a diagonal do canto, senão as pontas
  entram para dentro do card e aparece corte reto. 100px garante os quatro
  vértices fora do primeiro quadrante. Espessura é tipográfica: `--fs-micro`
  com `line-height: 1` mais 6px de padding.

### 5.3 Chip do nome

Grade `minmax(0,1fr) auto minmax(0,1fr)`. As laterais têm sempre a mesma
largura, então o chip não se move quando o contador muda de largura.

Chip: 24px de altura, raio 100px, borda e texto `--gold`, só o primeiro nome.

### 5.4 Botões

- Primário: fundo `--gold`, texto `#0f0f0f`, `padding: 16px`, raio 8px,
  `min-height: 48px`, `font-size: var(--fs-md)`, peso 600.
- Secundário `.btn-sec`: transparente, texto e borda `--gold`.
- Perigo `.btn-perigo`: transparente, texto e borda `--danger`.
- Ícone circular: 44×44, raio 50%, fundo transparente.
- Pílula `.toast-acao`: raio 100px, `font-size: var(--fs-sm)`.

## 6. Armadilhas de cascata

**1. Span dentro de card pede prefixo de tag.**
`.musica span, .pedido span, .hist span` é (0,1,1) e vence classe simples
(0,1,0), mesmo vindo antes. Daí `span.agora-tag` e `span.apoio-count`.

**2. Todo `:hover` com fundo vive em media query de cursor.**

No iOS o `:hover` gruda depois do toque. Feedback de toque é `:active`.

**3. Estado que muda o `display` do pai declara o próprio `display`.**
`.app-header.encolhido .nome-slot` precisa declarar `display: flex`: sem isso a
grade herdada do expandido desmonta a faixa de 24px.

**4. Layout não interpola.** `position`, `display` e `float` saltam no primeiro
frame. Elemento que muda de posicionamento entre dois estados aparece no destino
antes de a origem terminar a transição. Para não se sobrepor ao que está ao
lado, ele precisa sumir antes e voltar depois — com uma classe de troca vinda do
JS, porque o CSS não sabe que a troca começou. E altura documentada (28px do
cabeçalho encolhido) se declara em `min-height`, nunca se deixa derivar de
métrica de fonte.

**5. `@media (hover: hover)` desliga todo o hover quando o navegador reporta
`pointer: none`.** É o comportamento correto (D45), mas parece regressão. Antes
de acusar o CSS, rode `matchMedia` de `hover`, `any-hover`, `pointer` e
`any-pointer` no console e teste numa janela que reporte `true`. Não troque por
`any-hover`: volta a disparar hover em iPad com trackpad.

## 7. Estados e acessibilidade

- Foco: `outline: 2px solid var(--gold); outline-offset: 2px`.
- `[hidden]` em elemento com `display` próprio pede regra explícita:
  `.pedido[hidden]`, `.modal[hidden]`, `.aviso-pedido[hidden]`. Sem ela, o
  `display: flex` vence o atributo.
- Estado em `aria-expanded`, `aria-pressed` e `aria-live`, nunca só em cor.
- `prefers-reduced-motion` desliga animação e deixa o anel de aviso aceso.
- Par que anda junto: 28px (altura do cabeçalho encolhido) e 8px (limiar de
  scroll). Mude os dois ou nenhum.
- `z-index`: cabeçalho 100 · filtro sticky 101 · anel de aviso 1400 · barra de
  posição 1500 · faixa de aviso 1600 · modal 1700 · toast 2000.

## 8. O que não fazer

- Não invente hex nem fonte. Cor sai de token com alfa.
- Não use `backdrop-filter` em nenhuma superfície `sticky` ou `fixed`, em
  nenhuma das cinco páginas. O filtro cria camada própria e o elemento é pintado
  fora do lugar com o teclado aberto (HISTORICO A7). Removido do cabeçalho do
  app, do menu mobile, do overlay e do `.rep-header` em 04/12/2026.
- Não coloque botão dentro de `#fila-titulo`: `render()` reescreve o innerHTML
  a cada snapshot.
- Não use emoji em rótulo.
- Não coloque `:hover` com fundo fora da media query de cursor.
- Não crie `:hover` de fundo sem o `:active` equivalente: em aparelho que
  reporta `pointer: none` o hover não existe e o toque fica sem resposta (D64).
- Não use `mask` no `.app-header`: zera `::before` e `::after`, que vivem fora
  da caixa.
- Não crie `?v=N` em `<link>`: a versão é declarada dentro do arquivo.

# ESTILO.md — guia visual e de interface

Escopo: o sistema visual do site e do app. Paleta, tipografia, espaçamento,
alvos de toque, anatomia dos componentes e as armadilhas de CSS.
Serve para contratar e para não reinventar.

Público: designer, desenvolvedor front-end ou agente de IA que vá mexer na
aparência sem conhecer o histórico.

Fonte de verdade: `base.css` (tokens) e `app.css` (componentes do app). Se este
documento divergir do CSS, o CSS vence.

## 1. Paleta

Tokens definidos em `base.css`. Não invente hex novo.

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#0f0f0f` | Fundo da página |
| `--bg-elevated` | `#171717` | Superfícies acima do fundo: toast, modal, caixa de estado vazio |
| `--bg-card` | `#1a1a1a` | Cards e campos de formulário |
| `--border` | `#2a2a2a` | Borda padrão, divisórias |
| `--text` | `#f5f5f5` | Texto principal |
| `--text-muted` | `#a3a3a3` | Texto secundário, metadados, ícones inativos |
| `--gold` | `#d4a853` | **Ação.** Botão primário, borda de foco, estado ativo |
| `--gold-hover` | `#b88d3e` | Hover do dourado, só com cursor |
| `--gold-soft` | `rgba(212,168,83,.12)` | Fundo de card ativo, hover suave |

Tokens exclusivos de `app.css`:

| Token | Valor | Uso |
|---|---|---|
| `--warn` | `#F59E0B` | Aviso: contador acima do limite, ícone de som mudo |
| `--danger` | `#CE3A4E` | Ação destrutiva: lixeira, zona de perigo, erro |

**A regra que governa a paleta:** dourado marca **ação e estado ativo**, nunca
decoração. Título não é dourado. Número de card não é dourado. O que se toca é
dourado; o que só se lê é neutro.

Sobre `--danger`: é bordô, não vermelho puro, e foi medido. Dá 3,98:1 sobre
`#0f0f0f` — o mesmo contraste do `#DC2626` com o matiz deslocado para o vinho.
Um bordô mais escuro (`#8B1A2B`) cairia para ~2,3:1 e o aviso deixaria de ler
como aviso. **Não escureça sem medir.**

## 2. Tipografia

Duas famílias, carregadas do Google Fonts. **Cada página pede um subconjunto
diferente de pesos** — isto é estado real, conferido no `<head>` das cinco
páginas:

| Página | Inter | Playfair Display |
|---|---|---|
| `index.html` | 400·500·600·700 | 0,400 · 0,600 · 0,700 · 1,400 · 1,600 |
| `repertorio.html` | 400·500·600 | 400·700 |
| `conecte-se.html` | 300·400·500·600 | 400·500·600·700 |
| `pedidos.html` | 400·600 | 400·500·600·700 |
| `mesa.html` | 400·600 | 400·500·600·700 + Great Vibes |

**Peso não carregado na página é sintetizado pelo navegador.** Usar Inter 500 em
`mesa.html` ou Playfair 500 em `repertorio.html` "funciona", mas o desenho da
letra muda sem ninguém entender a causa. Antes de usar um peso novo em uma
página, confira se ele está no `<link>` daquela página — ou adicione.

Itálico de Playfair existe **só** no `index.html`, para o `em` do hero.

**Exceção declarada:** **Great Vibes** (script) carrega só em `mesa.html` e é
usada só em `.logo sup.dev`. Existe para a tela do músico dizer "você está na
mesa". Não propague para nenhuma outra página.

Escala em uso, do menor ao maior:

| Tamanho | Onde |
|---|---|
| `.55rem` | Fitas diagonais ("NOW", "VOCÊ") |
| `.7rem` | Build do rodapé, contador no encolhido, "Ver" da barra |
| `.72rem` | `.info-btn` (o "?") |
| `.75rem` | Hora do histórico, `.apoio-mini`, contador do convidado |
| `.8rem` | Tagline do cabeçalho, chip do nome, rótulo de zona |
| `.85rem` | Metadados de card, nota de modal, ajuda da fila |
| `.9rem` | Toast, barra de posição, `.musica` secundário |
| `.95rem` | Título do painel de apoiadores, `.agora` secundário |
| `1rem` | Input, `.num` do card ativo, título do modal |
| `1.05rem` | Botão padrão, título de card |
| `1.15rem` | Nomes no painel de apoiadores, título do card em execução |
| `1.2rem` | Glifo × do toast |
| `1.35rem` | `h2` |
| `1.4rem` | Logo dentro de `.app-header` |
| `2rem` | Logo base |

Letter-spacing usado: `.2px` (título de apoiadores), `.3px` (build), `.5px`
(barra de posição), `.6px` (fitas e rótulos de zona), `2px` (hero-tag).
Rótulos em caixa alta com tracking: só `.zona-titulo`, `.hero-tag` e a fita NOW.

### 2.1 Escala tipográfica — decisão D54, 03/12/2026
A escala em uso nasceu por acúmulo: quinze tamanhos distintos, muitos separados
por 0,05rem. Não é escala, é lista — cada valor novo virou mais uma decisão
avulsa. A decisão é reduzir a oito degraus gerados por razão única de 1.2
(terça menor), base 1rem.

| Degrau | rem | px | Uso |
| :-- | :-- | :-- | :-- |
| −3 | .579 | 9,3 | Fita diagonal (NOW, VOCÊ) |
| −2 | .694 | 11,1 | Build, hora, apoio-mini — **sobe ao piso de 12px** |
| −1 | .833 | 13,3 | Tagline, chip, metadados de card |
| 0 | 1 | 16 | Corpo, input, toast, barra de posição |
| +1 | 1.2 | 19,2 | Botão, título de card, nomes de apoiadores |
| +2 | 1.44 | 23 | h2, logo do app |
| +3 | 1.728 | 27,7 | reservado |
| +4 | 2.074 | 33,2 | Logo base |

Duas exceções que a razão não governa, pelo mesmo critério das exceções de alvo
de toque da §4:
- **Piso de 12px** para texto lido a um metro, na mesa. .694rem = 11,1px fica
  abaixo. Hora do histórico, `.apoio-mini` e contador do convidado mantêm .75rem.
- **Campo de formulário em 16px** é piso funcional, não estético: abaixo disso o
  Safari iOS dá zoom automático (`AGENTS.md` §11). O degrau 0 cobre.

**Por que 1.2 e não 1.618.** A razão precisa caber na faixa de tamanhos do
produto. 1.618 leva 16px a 25,9px e depois a 41,9px — dois degraus e o layout de
640px acabou. Razão grande serve a título grande; UI pequena pede razão pequena.
Nenhuma razão garante "vibe": garante coerência.

**Estado:** decidida e aplicada em 03/12/2026 (`app.css` v56). Os degraus são
tokens em `base.css`: `--fs-xs` · `--fs-micro` · `--fs-sm` · `--fs-md` ·
`--fs-lg` · `--fs-xl` · `--fs-2xl`. D18/D19 foram reabertas pelo dono para a
conversão alcançar o card da fila; nenhuma das duas mudou de desenho — a altura
igual dos cards compactos se mantém porque todos os tamanhos foram juntos.

Duas exceções vivas, ambas fora da razão:
- `#busca-fila` e `.busca-fila` em `16px` literal, não token. É piso funcional
  do Safari iOS (§2, `AGENTS.md` §11). Tokenizar convidaria alguém a mexer na
  razão e reintroduzir o zoom automático.
- `--fs-micro` (.75rem) é o piso de 12px, não o degrau −2 da razão (.694rem =
  11,1px).

Qualquer tamanho novo usa um destes tokens. Valor em `rem` solto volta a abrir
a lista que esta decisão fechou.

## 3. Espaçamento

Não existe escala formal. Os valores em uso são deliberados e este é o
repertório:

| Valor | Onde |
|---|---|
| `4px` | Gap interno de ícones, margem de título de zona |
| `6px` | Gap da tagline, do `.nome-lado`, do `.card-lado`, do wrapper de busca |
| `8px` | Gap de `.acoes`, `.fila-topo`, `h2-toggle`; margem entre cards |
| `10px` | Gap da barra de posição, margem da `.q-col`, padding base do card |
| `12px` | Padding lateral do card, padding do toast, gap de rodapé |
| `14px` | Padding de input e nota de modal |
| `16px` | Padding do `body`, do botão, da zona de perigo |
| `20px` | Padding de `.mesa .vazio` e da caixa do modal |
| `26px` | Padding superior do cabeçalho expandido |
| `28px` | Margem superior de `h2`, altura do cabeçalho encolhido |
| `32px` | Margem da zona de perigo |

`body`: `padding: 16px`, `max-width: 640px`, centralizado. A largura de 640px é
a mesma do `.pos-bar` (`width: min(640px, 100%)`) — não mexa em uma sem mexer na
outra.

## 4. Alvos de toque

O app é operado a um braço de distância, com uma mão, sob luz de palco. Todo
alvo segue essa realidade.

**Padrão: 44×44.** Aplicado em `.ord` (▲▼), `.chev-btn`, `.lixeira`,
`.ver-apoios`, `.busca-limpar`, `.show-btn`, `.secao-toggle`, `.ver-mais`,
`.apoio-btn`.

Exceções conscientes, cada uma registrada com motivo:

| Elemento | Tamanho | Por quê |
|---|---|---|
| `.tagline-edit` (lápis) | 24px | Ação rara, não operação de show |
| `.nome-limpar` (× do nome) | 28px | Discreto de propósito: apagar não é confirmar |
| `.info-btn` (o "?") | 22px | Informação, não comando de fila |
| Botão "Devolver à fila" | 32px de altura | Cabe na coluna do histórico |
| `.pos-num`, `.pos-ver` | texto | Não são alvo: a barra inteira é clicável |

Todas passam o mínimo AA de 24px. Nenhuma alcança os 44px de conforto. Se você
aumentar uma, verifique se o card não muda de altura.

## 5. Componentes

### 5.1 Card da fila (mesa)
Ordem no DOM: `.q-col` · `.q-info` · `.card-lado`. Não reordene.

- `.pedido`: flex, `align-items: center`, `position: relative`,
  `padding: 10px 12px`, borda `--border`, raio 8px.
- `.q-col` (44px): ▲ / número / ▼ empilhados. O card 1 não tem ▲; o
  `::before` de 44px devolve a simetria e mantém o número no eixo.
- `.q-info`: coluna esticada. Título no teto, `.acoes` na base via
  `margin-top: auto`.
- `.card-lado`: sangra até a borda com margem negativa, tinta
  `rgba(212,168,83,.05)`, divisória de 1px em `rgba(212,168,83,.28)`, raio
  `0 8px 8px 0`.
- Compacto (`.compacto`, linha 2 em diante): `padding: 6px 10px`, q-col em
  linha, 3 linhas truncadas, sem ações e sem lixeira. Altura igual para todos.

### 5.2 Card público (convidado)
`div.musica` com três colunas: `.col-num` · `.info` · `.lado`.
- `.musica.eu`: fundo `--gold-soft` + `border-left: 3px solid --gold`. É o
  pedido do próprio convidado.
- `.musica.junta`: só a fita, **sem** o tinte dourado. O card é de outra
  pessoa; pintá-lo contradiria o nome impresso nele.
- `.me-tag`: fita diagonal, `top 11px; left -40px; width 112px;
  rotate(-45deg)`. O recorte vem do `overflow: hidden` do card.

### 5.3 Chip do nome
Grade de três colunas `minmax(0,1fr) auto minmax(0,1fr)`. As duas laterais têm
sempre a mesma largura, então o chip fica no eixo do logo e **não se move**
quando o contador muda de largura. Com flex + `space-between`, o centro andaria
junto com o contador.
Chip: 24px de altura, raio 100px, borda `--gold`, texto `--gold`, só o primeiro
nome.

### 5.4 Botões
- Primário: fundo `--gold`, texto `#0f0f0f`, `padding: 16px`, raio 8px,
  `min-height: 48px`, `font-size: 1.05rem`, peso 600.
- Secundário (`.btn-sec`): transparente, texto e borda `--gold`.
- Perigo (`.btn-perigo`): transparente, texto e borda `--danger`.
- Ícone circular: 44×44, `border-radius: 50%`, fundo transparente.
- Pílula (`.toast-acao`): raio 100px, altura livre, texto `.8rem`.

## 6. As três armadilhas de cascata

Estas custaram bug em produção. Valem para qualquer alteração de CSS.

**1. Span dentro de card precisa de prefixo de tag.**
`.musica span, .pedido span, .hist span` tem especificidade (0,1,1). Qualquer
classe simples (0,1,0) perde, mesmo vindo depois. Por isso existem
`span.agora-tag` e `span.apoio-count` — o prefixo iguala a especificidade e a
ordem resolve.

**2. Todo `:hover` com fundo vive em media query de cursor.**
```
@media (hover: hover) and (pointer: fine) { ... }
```
No iOS o `:hover` gruda no elemento depois do toque, e o `button:hover` global
(0,1,1) vence qualquer classe (0,1,0). Feedback de toque é `:active`, que morre
quando o dedo sai.

**3. Estado que muda o `display` do pai declara o próprio `display`.**
Quando `.app-header.encolhido .nome-slot` deixou de herdar `display: flex`
porque `.nome-slot` virou grid, a faixa de 24px desmontou.

## 7. Estados e acessibilidade

- Foco visível: `outline: 2px solid var(--gold); outline-offset: 2px`.
- `[hidden]` em elemento com `display` próprio precisa de regra explícita:
  `.pedido[hidden] { display: none }`, `.modal[hidden]`, `.aviso-pedido[hidden]`.
  Sem isso o `display: flex` vence o atributo.
- Estado em `aria-expanded`, `aria-pressed` e `aria-live`, nunca só em cor.
- `prefers-reduced-motion` desliga animação e deixa o anel de aviso aceso,
  parado.
- Números mágicos que vêm em par e se movem juntos: 28px (altura do cabeçalho
  encolhido) e 8px (limiar de scroll). Se mudar um, mude os dois.
- `z-index` em uso: cabeçalho 100 · filtro sticky 101 · anel de aviso 1400 ·
  barra de posição 1500 · faixa de aviso 1600 · modal 1700 · toast 2000.
  A ordem é a hierarquia: toast sempre por cima, anel de aviso sempre atrás.

## 8. O que não fazer

- Não invente hex nem fonte. Se precisar de cor, ela sai de um token com alfa.
- Não use `backdrop-filter` no cabeçalho.
- Não coloque botão dentro de `#fila-titulo`: `render()` reescreve o innerHTML
  dele a cada snapshot.
- Não use emoji em rótulo.
- Não coloque `:hover` com fundo fora da media query de cursor.
- Não use `mask` no `.app-header`: zeraria `::before` e `::after`, que vivem
  fora da caixa do elemento.
- Não crie prefixo `?v=N` em `<link>`: a versão é declarada dentro do arquivo.
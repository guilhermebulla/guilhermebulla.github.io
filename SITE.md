# SITE.md — estado técnico do repositório BullaAcoustic

Último commit de código conferido: 81f7097 (02/12/2026 20:05 UTC)
app.css v50 · fila.js v7 — tamanhos conferidos na árvore de main em 02/12/2026
Repo: guilhermebulla/guilhermebulla.github.io (main = site publicado)

Escopo: só código. Negócio, carreira, posicionamento → base 5.7.
Se o código divergir daqui, o código vence. Corrija este arquivo.
Redação: frases curtas, voz ativa, presente. Este arquivo guarda ESTADO, não
história. Incidente vira uma cláusula de regra; a narrativa vive no Apêndice A.
Nenhuma regra é escrita em dois lugares. A segunda menção é ponteiro (§N).

NENHUM SHA DESTE PRÓPRIO DOCUMENTO É REGISTRADO AQUI. Todo commit deste arquivo
gera um SHA novo; registrar o anterior garante número errado. Origem: A3.

## 0. MAPA DE LEITURA

| Vou mexer em                  | Leia        |
|-------------------------------|-------------|
| CSS, visual, cor, cabeçalho   | §2, §5, §6  |
| Fila da mesa, cards, operações| §1, §4, §6  |
| Convidado, busca, nome, apoio | §1, §4, §5  |
| Dados, Rules, índices         | §4, §7      |
| Decidir produto               | §8 + base 5.7 §15 |
| Saber o que falta             | §9, §10     |
| Cache, versão, leitura truncada | §2.4, §11 |
| Bug obscuro já ocorrido       | Apêndice A  |

Não leia o arquivo inteiro para editar uma linha. Leia §1 e a seção do alvo.

## 1. CHECKLIST PRÉ-EDIÇÃO

O protocolo operacional é o das skills do projeto: "#2 - Conferência GitHub à
prova de cache" (duas chamadas em lote + leitura pinada) e "#1 - Revisão de
Código ANTES/DEPOIS". Esta seção resume o que não pode faltar.

1. Confirme o HEAD. `commits?per_page=5` é ponto de partida, não prova: pode
   devolver SHA defasado com HEAD mais novo já existente. A confirmação vem da
   árvore do HEAD (`git/trees/{HEAD}?recursive=1`). Nunca leia por branch.
2. Fonte por arquivo: .txt do dono > leitura pinada no SHA. O .txt anexado É,
   por contrato, a versão atual do arquivo: não peça confirmação de SHA nem
   data. O .txt só perde validade se a API revelar commit posterior que o
   alterou ou blob sha divergente.
3. Conte ocorrências de todo `const`, `function`, `id` ou listener que o DEPOIS
   declare. Se já existe, a proposta é ajuste ou remoção, nunca adição.
4. Confira cada variável do DEPOIS contra o escopo real da função, e cada id
   citado contra o DOM da tela de destino. Identificador inexistente só estoura
   quando o caminho é percorrido — e derruba o script do ponto em diante.
5. Entregue ANTES literal (copiado como está) e DEPOIS autocontido.
6. Bump de versão no MESMO commit da mudança de CSS/JS. Sem exceção: vale até
   para mudança que não altera renderização. Origem: A11.
7. O dono faz os commits. A IA não escreve no repo.
8. apiKey, senha e UID nunca saem de print e nunca são transcritos aqui.
9. Aplique a regra 24/06/2026: altere ESTRITAMENTE o solicitado.
10. Não atualize cabeçalho, SHA, placeholder ou pendência deste arquivo durante
    correção técnica. Cada commit de documento invalida o SHA e gera laço.
    Documento vivo se atualiza a pedido explícito, no fim da conversa, com o
    SHA do último commit de código.
11. Se o leitor de URL decodificar entidades HTML (aparece `&` onde o arquivo
    tem `&amp;`), não monte ANTES a partir dele. Releia no repo ou peça o .txt.
    Origem: A13.

## 2. TOKENS, CASCATA E CACHE

### 2.1 Tokens (fonte: base.css — não invente hex nem fontes)
`--bg #0f0f0f` · `--bg-elevated #171717` · `--bg-card #1a1a1a` ·
`--border #2a2a2a` · `--text #f5f5f5` · `--text-muted #a3a3a3` ·
`--gold #d4a853` · `--gold-hover #b88d3e` · `--gold-soft rgba(212,168,83,.12)`
Fontes: Inter (corpo), Playfair Display (títulos e logo).

Só app.css define `--warn #F59E0B` e `--danger #CE3A4E`.
- `--danger` é bordô de alerta, não vermelho puro: 3,98:1 sobre #0f0f0f, o
  mesmo contraste do #DC2626 com o matiz no vinho. Bordô real (~#8B1A2B) cai
  para ~2,3:1 e mata o alerta. Não escureça sem medir. Dívida em §10.
- 12 seletores consomem `--danger` (.erro, .erro-pin, .toast.erro, lixeira ×3,
  .zona-perigo, .zona-titulo, .btn-perigo ×2, .busca-limpar ×2, .nome-limpar,
  .toast-x:hover). Ao mudar o token, mude junto os três literais
  `rgba(206,58,78,.12)` (hover da lixeira, active da lixeira, hover do
  .btn-perigo).
- Tinta do rail do card: `rgba(212,168,83,.05)`, divisória
  `rgba(212,168,83,.28)`. É `--gold` com alfa.

EXCEÇÃO DECLARADA: Great Vibes (script) carrega SÓ em mesa.html, usada SÓ em
`.logo sup.dev`. Não existe em pedidos.html de propósito: a diferença de fonte
é o sinal de que se está na mesa. Não propague sem decisão do dono.

Estética: essencial bem executado. Sóbrio, premium. Sem emoji em rótulo.
Canal canônico: https://youtube.com/MrGuilhermeBulla. Favicon SVG em data URI
nas cinco páginas.

### 2.2 Cabeçalho — dois estados (mesa e convidado)
Um estado (`.encolhido`) comanda quatro efeitos: fundo, véu, tamanho do logo e
ocultação da tagline.
- EXPANDIDO: fundo transparente, `padding: 26px 0 12px`. O padding assimétrico
  existe porque o véu da trama cobre os primeiros 22px — com padding simétrico
  a marca nasce dentro da faixa escura.
- `background-image` com 5 camadas, de cima para baixo: 3 véus na cor da página
  (topo 22px, laterais 18px), luz quente `--gold` 7% descendo 70%, trama
  diagonal `repeating-linear-gradient(135deg, --gold 4% 1px, transparent 1px 8px)`.
  Os véus existem para a trama não terminar em aresta.
- Não é `mask`: mask zeraria `::before` e `::after`, que vivem fora da caixa.
- `.app-header::before`: 28px, duas camadas — dourada 9% até 45% (a única
  visível no expandido; preto sobre #0f0f0f é inerte) e preta 97% (dissolve o
  conteúdo no encolhido).
- `.app-header::after`: fio de 1px, gradiente lateral dourado.
- ENCOLHIDO (`scrollY > 8`): fundo `rgba(15,15,15,.97)`, `padding: 4px`, logo
  1.05rem, tagline em `max-height: 0`. 28px é a altura desse estado — é o mesmo
  número do `top` do filtro sticky. Se a altura mudar, mude os dois juntos.
- `atualizarCabecalho()` roda no `scroll` E no `load`. Sem a chamada no load, a
  restauração de rolagem abre a página já rolada e o cabeçalho nasce
  transparente sobre os cards.
- NÃO use `backdrop-filter`. Removido em 30/11 e a hipótese caiu: sem ele o
  cabeçalho continua sumindo com o teclado no iOS. A causa é a viewport visual
  do WebKit. Não reintroduza.

### 2.3 Armadilhas de cascata confirmadas
- `.musica span, .pedido span, .hist span` é (0,1,1). Qualquer classe simples
  (0,1,0) perde, mesmo vindo depois. Por isso existem `span.agora-tag` e
  `span.apoio-count`: o prefixo de tag iguala a especificidade e a ordem
  resolve. Sem ele, a fita NOW renderiza cinza em .85rem.
- `button:hover` global (0,1,1) vence `.chev-btn` (0,1,0) e pintava de dourado
  sólido o botão que subia para o lugar do dedo no iOS. Todo `:hover` com fundo
  vive em `@media (hover: hover) and (pointer: fine)`. Feedback de toque é
  `:active`, que morre quando o dedo sai.
- `display` herdado cruza estados. Quando `.app-header.encolhido .nome-slot`
  deixou de herdar `display: flex` (porque `.nome-slot` virou grid), a faixa de
  24px desmontou. Estado novo que muda o display do pai declara o próprio
  display.
- Regra: span dentro de card usa prefixo de tag; hover com fundo usa media
  query de cursor; sobrescrita de layout de estado declara `display`.

### 2.4 Cache e versão
- app.css e fila.js carregam SEM parâmetro de versão. Não reintroduza `?v=N`.
- Cada arquivo declara a própria versão: `--build-app-css` no app.css (v50) e
  `BullaFila.versao` no fila.js (v7).
- Não existe bust para .html. O Pages serve HTML com cache curto.
- Rodapé das duas telas lê `document.lastModified`, `--build-app-css` e
  `BullaFila.versao`. Formato: `html DD/MM, HH:MM · app.css vN · fila.js vN`.
- A data do rodapé é a data de MODIFICAÇÃO servida pelo Pages (horário de
  deploy), não da sessão. Nunca a use como prova de "build de agora". Prova de
  versão é a versão do CSS e do JS.
- Print sem a linha do rodapé visível não prova versão.
- app.css terminou SEM newline até `aa9f58c`. Desde `81f7097` termina COM
  newline. É fato, não regra: nada no código depende disso.
- Não existe hard refresh no iPhone. Sem bust, a versão só chega ao aparelho
  pelo procedimento abaixo. Bump esquecido é invisível até alguém abrir a aba
  privada.

Procedimento por plataforma:
- Desktop: hard refresh (Ctrl+Shift+R).
- iOS/Safari, nesta ordem: (1) abrir em ABA PRIVADA; (2) privada mostra versão
  nova → cache puro: Ajustes → Safari → Avançado → Dados de sites → Remover
  tudo; (3) privada mostra versão velha → deploy atrasado, espere.
- Android/Chrome: Configurações do site → Armazenamento → Limpar e recarregar.

## 3. ARQUIVOS E FLUXO

| Arquivo | Bytes no HEAD | Papel |
|---|---|---|
| index.html / index.css / script.js | 30.851 / 21.082 / 12.705 | portfólio; script.js em módulos init* |
| repertorio.html / .css / .js | 13.987 / 21.005 / 48.056 | consome repertorio.json |
| conecte-se.html / .css | 6.504 / 5.265 | tokens locais; botão abre pedidos.html |
| pedidos.html | 32.470 | convidado: base.css, app.css, fila.js |
| mesa.html | 58.027 | músico: base.css, app.css, fila.js, Great Vibes |
| app.css | 43.230 | v50 · exclusivo das duas telas; carrega depois do base.css |
| base.css | 11.080 | header, section, footer, container |
| fila.js | 2.608 | módulo único das duas telas |
| repertorio.json | 209.486 | fonte única (~1.330 músicas) |
| DEV.md | 9.835 | comandos de console para dados de teste |
| "Rules do Firestore.md" | 4.115 | verdade publicada no console |
| hero-bg.webp / og-image.jpg | 69.906 / 112.912 | index e conecte-se |

- base.css aplica `header { position: fixed }`. `.app-header` sobrescreve com
  `sticky`. O cabeçalho de pedidos.html é filho direto de body; o da mesa vive
  em `main > #painel`. Funciona nos dois.
- fila.js exporta `window.BullaFila = { ordenarFila(todos, showAtual, apoios),
  normalizar(s), esc(s), db, versao }`. A config do Firebase e o
  `firebase.initializeApp` vivem só aqui.
- Ordenação: ordem manual > rodízio (tocada, pulada, contouRodizio) > apoios >
  chegada. Filtra `status === 'fila' && show === showAtual`.
- json-setlist.txt é obsoleto. Nunca cite nem anexe.
- repertorio.json: campos musica, artista, estilo[], idioma, ano.
- mesa.html tem `<body class="mesa">`. Sem a classe, `.mesa h2`, `.mesa .vazio`
  e `.mesa .num` não aplicam.
- BASE DE DADOS FORA DA ÁRVORE: conferido na API em 02/12/2026. A árvore de
  main tem 20 arquivos e nenhum .txt de base. O commit "Delete 5.5 Base de
  dados.txt" é 1177536, de 01/12/2026 13:47 UTC. O arquivo deixou de ser
  servido, mas o histórico do Git NÃO foi reescrito e o conteúdo continua
  recuperável por SHA. Remover da árvore não é apagar do histórico. Não trate
  a remoção como cumprimento da pendência de privacidade (§9.11).

Fluxo: QR impresso → conecte-se.html → pedidos.html (sem login) → Firestore
bulla-pedidos (southamerica-east1) → mesa.html (login e-mail/senha).

## 4. MODELO DE DADOS

### 4.1 Coleção `pedidos`
Create exige 9 campos: `songId` (int ≥ 0), `title` (1-100), `artist` (1-80),
`requester` (1-40), `requesterKey` (1-40), `status = 'fila'`,
`createdAt` (timestamp), `show` (int ≥ 1), `arquivado = false`.
`aparelho` é opcional (string 8-64).
- `status`: `fila | tocada | pulada | encerrada`. `encerrada` só nasce no
  arquivamento. fila.js a exclui da fila e do rodízio; o histórico filtra só
  `tocada` e `pulada`.
- `finishedAt`: gravado ao marcar tocada ou pulada.
- `contouRodizio` (true): gravado ao concluir. Permanece após devolução.
- `ordem` (int): gravada em lote pelo ▲▼. Removida ao concluir ou devolver.
- `requesterKey`: nome normalizado.
- `aparelho`: UUID do navegador em localStorage (chave `bullaAparelho`).
  Identifica o aparelho, não a pessoa. Pedidos anteriores a 28/11/2026 não têm.
- Devolver à fila: volta a `status: 'fila'`, apaga `ordem` e `finishedAt`,
  recebe novo `createdAt`, mantém apoios e aparelho. NÃO confere o limite de 3.
- Identidade do convidado no cliente = aparelho + requesterKey.

### 4.2 Subcoleção `pedidos/{id}/apoios/{chave}`
Campos: `requester, requesterKey, show, createdAt, arquivado`.
O ID é o nome normalizado: um apoio por nome por pedido.
- Create: só com pedido em `status: 'fila'`, mesmo show e `arquivado: false`.
- Update: só o campo `arquivado`, só pelo músico.
- Delete: pelo músico, ou pelo convidado com pedido em fila.
- Leitura: `collectionGroup('apoios')` com show e `arquivado == false`, nas
  duas telas.
- Risco aceito: quem souber o nome de outra pessoa pode retirar aquele apoio.
- CONSEQUÊNCIA DE PROJETO: como o create usa `keys().hasOnly([...])`, um campo
  novo (ex.: `viaPedido`) faria o Firestore NEGAR a escrita até as Rules serem
  republicadas. Por isso a distinção "pedido que virou apoio" vive no
  localStorage, não no documento.

### 4.3 Normalização (`normalizar`, fila.js)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, colapsa espaços.
Usada em busca, selo VOCÊ, duplicidade, requesterKey, ID do apoio, filtro da
fila da mesa e identidade do convidado (`chaveNomeAtual`).

## 5. PEDIDOS.HTML (convidado)

Ordem do DOM: `header.app-header` → `#toast` → `#pos-bar` → `main` → `footer`.
Boot: `const db = BullaFila.db`. Se faltar, injeta aviso `.erro-pin` e lança
erro. Depois `normalizar` e `esc` do BullaFila.
Nós do DOM em consts no topo: campoNome, btnNome, btnNomeLimpar, formNome,
btnNomeOk, busca, resultadoStatus, resultado, contadorPedidos, nomeSlot.

### 5.1 Cabeçalho do convidado
- `.nome-slot` é GRADE de três colunas: `minmax(0,1fr) auto minmax(0,1fr)`.
  `.tagline` na coluna 1 (`justify-self: start`); `.topo-nome` na 2 (centro);
  `.nome-lado` na 3 (`end`); `.nome-inline` em `1 / -1`.
  As laterais têm sempre a mesma largura: o chip fica no eixo exato do logo e
  NÃO se move quando o contador muda de largura ("(1 de 3)" vs "(4 — acima do
  limite)"). Com flex + space-between o centro andaria junto com o contador.
- `.nome-lado` (span) agrupa × e `#contador-pedidos`. Sem o wrapper, cada um
  seria um item da grade e o contador cairia na coluna 1.
- ORDEM NO DOM importa: tagline → chip → `.nome-lado` → form. O flex do
  encolhido respeita a ordem do código.
- A tagline "Peça a sua" é FILHA do slot e só existe com nome (`.pronto`).
- Estado do slot em classe, não em `:has()`.
- Encolhido: `.nome-slot` declara `display: flex` explicitamente e distribui com
  `space-between` (chip à esquerda, contador à direita). O × desaparece.
- Chip (`#btn-nome`): SÓ o primeiro nome; `title` e `aria-label` com o
  completo. 24px de altura, `max-width: min(50vw, 220px)`.

### 5.2 Nome — três estados, um visível por vez
- Sem nome salvo: `#form-nome` visível (input `#nome`, placeholder "Informe seu
  nome para pedir", ✓ `#btn-nome-ok` desabilitado).
- Com nome salvo: `#btn-nome` e `#btn-nome-limpar` visíveis, form oculto.
- Editando: só o form, campo vazio, ✓ desabilitado.
- Tocar na pílula abre a edição. Tocar no × APAGA o nome.
- Confirmar: ✓/Enter chama `confirmarNome(true)`. Blur e `pointerdown` fora do
  form chamam `confirmarNome(false)`, que nunca apaga. O `pointerdown` no
  documento existe porque no iOS tocar em área inerte não dispara blur.
- Digitar chama só `atualizarContador()`. Não re-renderiza a fila.

### 5.3 Contador, limite e busca
- `chaveNomeAtual()` = `normalizar(localStorage.bullaNome)`.
  `meusNaFila()` conta `filaPublica` com `aparelho === APARELHO &&
  requesterKey === chave`.
- Contador (`#contador-pedidos`, aria-live polite, dentro de `.nome-lado`):
  "(X de 3)"; acima de 3, "(X — acima do limite)". Classe `.cheio` em `--warn`.
  `.contador-pedidos:empty` sai do fluxo.
- Limite: 3 pendentes por aparelho + nome, por show, validado no navegador.
  `noLimite()` recalcula na hora (a flag global `limiteAtingido` foi removida).
- Busca oculta sem nome. Todos os termos precisam bater, máximo 20 resultados,
  ignora acento e caixa, mínimo 2 letras. Canal ÚNICO de mensagem em
  `#resultado-status` (aria-live); `#resultado` só carrega botão clicável.
- Tolerância a erro de digitação na busca: FORA por enquanto. Decisão
  registrada, não implementar sem pedido do dono (ver §8, D48).

### 5.4 Ajuda da ordem
`.fila-cabecalho > .fila-cabecalho-topo` com `<h2>Fila agora</h2>` +
`#fila-count` + `#btn-ajuda-fila` (`.info-btn`) como IRMÃO do h2. Abre
`#ajuda-fila` no fluxo, fecha ao tocar fora. Sem timer.

### 5.5 Ordem de checagem ao escolher música
1. Mesma música do mesmo nome no show → "Você já pediu esta música".
2. Mesma música pendente de outra pessoa → vira apoio.
3. Limite do aparelho + nome → aviso.
4. Grava o pedido com aparelho.

### 5.6 Apoio
Coração exige nome. Clicar registra, clicar de novo retira. Estado em
`aria-pressed`. Não conta no limite. Glifo com U+FE0E: vazado (U+2661) sem
apoio, preenchido (U+2665) com apoio.
No card do PRÓPRIO pedido o coração é LEITURA (`span.apoio-count`);
`alternarApoio` recusa o autoapoio.

**"Juntos somos mais!"** — ao virar apoio, `marcarJunta()` grava o id em
localStorage e o toast informa dono e posição: "Juntos somos mais! Seu pedido se
juntou ao de <nome> — essa música está em Nº na fila." (ou "— ela já está na
fila." quando a posição é desconhecida).

`bullaJuntas` = `{ "<show>": ["idPedido", ...] }`. Lida por `lerJuntas()` no
snapshot de show/atual, escrita por `marcarJunta()`. Existe porque a Rule de
create de apoios não aceita campo novo (§4.2). Custo aceito: limpar dados de
sites apaga a fita, não o apoio.

### 5.7 Fila pública
Show atual, `status: fila`, `arquivado: false`. Card `div.musica` com
`data-card={id}`.
- Selo VOCÊ (`.me-tag`): fita diagonal em DOIS contextos — `.musica.eu` (pedido
  do próprio convidado) e `.musica.junta` (pedido que ele fez e virou apoio).
  A fita é a mesma; o TINTE dourado (`--gold-soft` + `border-left`) é só do
  `.eu`. Pintar o card da outra pessoa de dourado contradiria o nome impresso
  nele.
- `.musica > .lado .pede` usa `max-width: 28vw` com ellipsis.
- Guarda de re-render: compara o HTML com `dataset.html` antes de escrever.

### 5.8 Barra de posição (`#pos-bar`)
Fixa no rodapé. "Suas músicas" = pedido próprio (aparelho + nome) OU apoio
registrado — um pedido que virou apoio é, na essência, um pedido, e o convidado
quer saber onde a música está. Mostra "Nº · título · +K · Ver"; o título ganha ♥
quando a música é apoiada e não própria. `aria-label` distingue "Ir para o seu
pedido" de "Ir para a música que você apoiou". O CONTADOR não muda: o limite
continua contando só pedido próprio.
Tocar rola até o card e aplica `.destacado` por 1,6 s. `body.tem-pos` reserva
padding e sobe o toast.

### 5.9 Já rolaram e erros
Tocadas e puladas do show atual. Teto de 10 com "Ver mais N de M", 10 em 10, no
cliente.
Falha de apoio mostra toast; falha da fila mostra aviso no lugar da lista e
esconde a barra de posição.

## 6. MESA.HTML (músico)

Login e-mail/senha, persistência SESSION. Só o UID do músico entra.
Boot: `const db = BullaFila.db` com a mesma guarda, depois `firebase.auth()`.
`onAuthStateChanged`: UID do músico → `abrirPainel()`; outra conta → `signOut` e
"Conta sem permissão."; sessão caída com painel aberto → `pararAssinaturas()`,
esconde o painel, volta ao login, limpa a senha, avisa e NÃO recarrega.
Todo callback de erro começa com `if (!painelAberto) return;`.
Não reintroduza `filaIniciada`: `abrirPainel()` reassina sempre.
Wake Lock: `manterTelaAtiva()` em `abrirPainel()` e no clique global.

### 6.1 Identidade do show
Vive SÓ na tagline (`#tagline-show .tagline-texto`). Não existe `#fila-show`.
`render()` escreve em `#tagline-texto`, nunca no pai — o pai abriga o botão.
Texto: `showTitulo` quando existe, senão "Mesa do músico · show N".
Lápis (`#btn-editar-show`, 24px) abre `#modal-show` em modo "nomear".
`salvarTituloShow()` grava `show/atual` com `set({ numero, titulo }, { merge: true })`.
O lápis herda a visibilidade da tagline: some no encolhido (§9.5).

### 6.2 Linha do título da fila
`.fila-topo`: `<h2 id="fila-titulo">` + lupa (`#btn-busca-fila`) + `#som-aviso`
(`margin-left: auto`). `render()` reescreve o innerHTML do h2 a cada snapshot:
nenhum botão pode viver dentro dele. O h2 carrega só "Fila" + "· N"; a contagem
é o TOTAL, não o número de cards visíveis com filtro.

### 6.3 Filtro da fila
`#busca-fila-wrap` (div, `hidden`) contém `#busca-fila` (input) e
`#btn-busca-limpar`. O `hidden` vive no WRAPPER, não no input.
- Wrapper `position: sticky; top: 28px; z-index: 101`. O 101 é obrigatório: o
  véu do `.app-header::before` pinta 28px abaixo da borda do encolhido, e com 99
  o véu escurecia o topo do campo.
- Input com `font-size: 16px` cravado, não 1rem: é o limiar abaixo do qual o
  Safari iOS dá zoom automático.
- `#btn-busca-limpar`: 44x44, círculo, fundo transparente, borda `--border`,
  glifo × em 1.35rem. Nasce `disabled` e fica visível o tempo todo.
- `abrirFiltro(abrir)`: controla `hidden` do wrapper, `aria-expanded` e classe
  `.ativo` da lupa; ao abrir, `scrollIntoView({block:'start'})` +
  `focus({preventScroll})`.
- Blur do input fecha o filtro SÓ se vazio, com atraso de 180 ms.
- `aplicarFiltroFila()` filtra o DOM, não o array — `filaAtual` precisa manter
  os índices reais do ▲▼. Filtra pelo DADO (title + artist + requester de
  `filaAtual`), nunca por `textContent`. Não renumera.
  `.pedido[hidden] { display:none }` é obrigatório — `.pedido` tem `display:flex`.
  COM filtro ativo, o card "Now" TAMBÉM é escondido. `#fila-filtro-vazio`
  aparece quando `q && visiveis === 0`.
- O filtro é limpo no "Iniciar novo show".

### 6.4 Card da fila
Ordem no DOM: `.q-col` · `.q-info` · `.card-lado`.
- `.pedido`: flex, `align-items: center`, `position: relative`,
  `padding: 10px 12px`.
- `.q-col` (44px): card 1 (`.agora`) com fita NOW + número + ▼; cards 2+ com
  ▲ + número + ▼ empilhados. `.pedido.agora .q-col::before` reserva 44px para
  devolver a simetria do card sem ▲.
- Fita NOW: `span.agora-tag`, absoluta, `top 11px; left -40px; width 112px;
  rotate(-45deg)`, fundo `--gold`, texto #141414. O recorte vem do
  `overflow: hidden` do `.pedido.agora`. O prefixo "span" é obrigatório (§2.3).
- `.q-info`: coluna esticada (`align-self: stretch`, flex column). Título no
  teto, ações na base via `margin-top: auto` em `.acoes`.
- `.acoes` (só no expandido): Pular (`.btn-sec`, flex 1) · Tocada (flex 1.4,
  primária) · lixeira (flex none, 44x44, círculo `--danger`, ícone 17px).
- `.card-lado`: coração no topo, expandir na base, `space-between`, tinta
  `rgba(212,168,83,.05)`, divisória esquerda `rgba(212,168,83,.28)`,
  `border-radius: 0 8px 8px 0`, margem negativa até a borda do card.
- Coração: expandido = botão `.ver-apoios` (44x44, borda `--gold`); recolhido =
  leitura, `span.apoio-mini`.
- Expandir: `.chev-btn`, 44x44, sempre no mesmo ponto, `aria-expanded` no BOTÃO.
  O card 1 não tem chevron.
- Card compacto (`.compacto`, linha 2 em diante): q-col em linha, 3 linhas
  truncadas, sem `.acoes` e sem lixeira. Altura igual para todos.
- Estado de expansão em `expandidos` (Set), limpo no novo show.
- Guarda de re-render em `render()`: compara com `alvo.dataset.html` e devolve o
  foco ao `.chev-btn` do mesmo `data-id`.

### 6.5 Painel de apoiadores
"♥ N" chama `toastApoiadores(nomes, dono, pedidoId)`. Nomes vêm de `apoiadores`;
contagem de `apoios`.
Painel FIXO, sem cronômetro: `.toast.apoiadores`, título ("Apoiou <dono>" ou
"Apoiaram <dono> (N)") em .95rem e lista em 1.15rem separada por " · ".
Fecha no × (`.toast-x`, 32x32) ou em toque fora. O listener de fora é
`foraApoiadores`, com guarda de alvo. Segundo toque no MESMO coração fecha
(`apoiosAbertoId`). `toast()` comum zera `apoiosAbertoId` e remove
`foraApoiadores`.

### 6.6 Operações da fila
- ▲▼ grava `ordem` em lote (k = índice) para a fila inteira.
- Tocada/Pular: grava `status`, `show`, `contouRodizio: true` e `finishedAt`;
  apaga a ordem do concluído e ZERA a ordem manual dos demais pendentes.
- Desfazer: toast de 8 s, botão "Desfazer". Restaura status e ordem de todos os
  pendentes a partir da fotografia do pré-commit.
- Travas: `operandoFila` cobre ▲▼, Tocada, Pular e Remover; `operandoHist`
  cobre Devolver. Liberadas no `finally`, com rede de 4 s.
  `travados` (Set) aplica `.travado` (opacity .6, pointer-events none).
- Devolver à fila: o estado "ocupado" vive no Set `devolvendo`.
- "Sair da mesa": confirmação e `auth.signOut()`.

### 6.7 Aviso de pedido novo
`avisarNovosPedidos()` compara o Set de ids da fila com `idsConhecidos`. Na
primeira carga do show não avisa. Canal PRIMÁRIO é visual, porque vibração não
existe no Safari iOS (`navigator.vibrate` é inerte ali por design do sistema) e
som depende de gesto prévio.
- `#aviso-pedido`: faixa fixa no topo, 6 s, mostra título + solicitante do
  pedido mais recente e "+N" quando vierem vários. Tocar fecha.
- `#aviso-borda`: anel dourado pulsante em toda a borda. NÃO tem cronômetro
  curto: só apaga quando os cards novos entram em vista (IntersectionObserver,
  threshold 0.6, TODOS os cards), com teto de 90 s. Aviso que some antes de ser
  visto é notificação perdida.
- `prefers-reduced-motion` desliga o nome da animação e deixa o anel aceso
  parado.
- Bipes de 880 e 1175 Hz só se `audioCtx.state === 'running'`.
- `#som-aviso`: ícone de mudo na linha da Fila. Aparece enquanto `audioCtx` não
  está `running` e some no primeiro toque na tela (`atualizarIconeSom()` após
  `resume()`).

### 6.8 Modal do show (`#modal-show`) — dois modos
Um markup, um input, um `modoModal`.
- "encerrar": título "Encerrar o show e começar outro", botão "Encerrar e
  iniciar" COM `.btn-perigo`, nota com o número atual e o próximo.
  Confirma `encerrarShow(titulo)`.
- "nomear": título "Nomear este show", botão "Salvar" SEM `.btn-perigo`
  (salvar nome não é destrutivo; sem a classe o botão volta ao dourado de ação
  primária), campo pré-preenchido e selecionado. Confirma
  `salvarTituloShow(titulo)`.
Fecha no Cancelar, no Esc, no toque no fundo (só no alvo exato) e no Enter do
campo.

### 6.9 Encerrar o show
`encerrarShow(tituloNovo)`: guarda `arquivando`, desabilita o botão, rótulo
"Encerrando…".
Arquiva pedidos e apoios do show em lotes de até 450 via `arquivarEmLotes()`.
Apoios recebem `{ arquivado: true }`. Pedidos em fila recebem
`{ arquivado: true, status: 'encerrada' }`; tocadas e puladas recebem só
`{ arquivado: true }`. O filtro `arquivado !== true` torna a operação
idempotente.
Depois grava `show/{numero}` com `{ numero, concluidas, pedidos, encerradoEm,
titulo: showTitulo }` e avança `show/atual` com `{ numero: N+1, titulo:
tituloNovo || '' }`.
Depois limpa `expandidos`, reseta `histMostrando` para 10, zera `filtroFila`,
limpa o input, aplica `btn-busca-limpar.disabled = true` e chama
`abrirFiltro(false)`.
Falha: toast que declara a parcialidade e manda repetir. Repetir é seguro.
Zona de perigo: `.zona-perigo` isola "Iniciar novo show", borda e título em
`--danger`.

### 6.10 Já rolaram e Shows anteriores
"Já rolaram": tocadas e puladas do show atual, horário à direita, "Devolver à
fila" abaixo. Teto de 10 com "Ver mais", 10 em 10.
"Shows anteriores": acordeão de dois níveis. O PRÓPRIO h2 é o botão-controle
(`#btn-shows-anteriores`, `.secao-toggle`) com chevron que inverte por
`aria-expanded`. Cada show é um `.show-btn` cujo rótulo é a data (dd/mm/aaaa,
de `encerradoEm`) + "(X de Y)" e cai em "Show N" quando não há índice. O
setlist abre logo abaixo, com fio vertical, e VÁRIOS podem ficar abertos. Botão
ativo é preenchido de dourado. Não existe `#lista-show`.
- Lê o índice em `show/{numero}` (`{ numero, concluidas, pedidos, encerradoEm }`),
  decrescente; `show/atual` é ignorado por não ter `numero` com tipo. Sem
  índice, cai na varredura legada (`pedidos where show < atual`, uma leitura).
- Dois níveis de paginação: 5 shows (`SHOWS_POR_PAGINA`) e 10 músicas por
  setlist (`SETLIST_POR_PAGINA`). Cache por show em `setlists[]`, invalidado por
  `showsCacheShow` na virada.
- Shows anteriores são só leitura.

## 7. FIREBASE

- Projeto: `bulla-pedidos`. Região: southamerica-east1.
- Authentication: só e-mail/senha. Anônimo, Google e GitHub desativados. Existe
  UMA conta no projeto: o ramo "conta sem permissão" não é testável sem criar
  uma segunda. A proteção real é o UID check do cliente + `ehMusico()` nas
  Rules.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada no console.
  Conferida em 01/12/2026: repo e console idênticos. A alteração de 30/11
  (`.matches('[^<>]*')`) está publicada. Não existe pendência de Rules.
- `.matches('[^<>]*')` em title, artist, requester e requesterKey é defesa em
  profundidade do `esc()`.
- `pedidos`: leitura se `arquivado == false` ou músico; create com os 9 campos,
  aparelho opcional por `aparelhoOk()`; update e delete com `ehMusico()` e SEM
  validação de campos — é isso que permite gravar `encerrada`, desfazer e
  renomear show.
- `apoios`: get liberado para documento inexistente, `arquivado false` ou
  músico; list com `arquivado false` ou músico; create validado com
  `.matches('[^<>]*')` em requester e requesterKey; update só de `arquivado`
  pelo músico; delete pelo músico ou pelo convidado com pedido em fila.
- `coleção-grupo apoios`: leitura se `arquivado false` ou músico.
- `show/{doc}`: leitura pública, `allow write: if ehMusico()`, sem validação de
  campos.
- Índices confirmados em console (29/11/2026) e exercitados em produção:
  `pedidos (aparelho + status + show + arquivado)`, `pedidos (show + arquivado)`,
  `apoios coleção-grupo (show + arquivado)`. Não criar índice.
- Browser key restrita a `guilhermebulla.github.io/*`; restrição de API: 4 APIs.
  A chave vive no fila.js e é pública por design: repo público serve o arquivo a
  qualquer visitante. O que protege é a restrição de domínio e de APIs.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com,
  bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade existem SÓ no navegador. As Rules não contam
  pedidos nem comparam músicas.
- Delete de pedidos e de apoios exige `ehMusico()`: o reset de dados de teste só
  roda no console da MESA, logado. Comando em DEV.md.

## 8. DECISÕES FECHADAS

Não reabrir sem pedido explícito do dono. O detalhe vive na seção indicada.

| ID | Decisão | Detalhe |
|---|---|---|
| D01 | Sem drag & drop. Reordenar por ▲▼. Remover só pela lixeira, com confirmação. | §6.6 |
| D02 | Sem confirmação antes do pedido. | §5.5 |
| D03 | Rodízio por show. A fila encerra entre shows. | §4.1 |
| D04 | Duplicidade: mesma música + mesmo nome + mesmo show, bloqueada mesmo após tocada ou pulada. | §5.5 |
| D05 | Apoio: um por nome normalizado por pedido por show. Toggle. Não conta no limite. Desempata só dentro do mesmo nível de rodízio. | §4.2, §5.6 |
| D06 | Autoapoio bloqueado: no card do próprio pedido o coração é leitura. | §5.6 |
| D07 | Identidade do convidado = aparelho + nome. Contador, barra e limite usam a mesma regra. | §4.1 |
| D08 | Devolver à fila não confere o limite. | §4.1 |
| D09 | Trocar o nome reinicia a contagem do aparelho. Aceito como dissuasão. | §5.3 |
| D10 | Selo VOCÊ é por nome, não por aparelho. | §5.7 |
| D11 | A fita VOCÊ também marca `.junta`, mas SEM o tinte dourado: o card é de outra pessoa. Marca em localStorage. | §5.6, §5.7 |
| D12 | A barra de posição cobre pedido próprio E apoio. O contador conta só pedido próprio. | §5.8 |
| D13 | Login só e-mail/senha. Sem PIN, Google, GitHub ou anônimo. | §7 |
| D14 | Cancelar o próprio pedido está FORA: exigiria login anônimo. | — |
| D15 | "Já rolaram" é público, com nomes. Coração sem texto, estado em `aria-pressed`. | §5.9 |
| D16 | Fita diagonal "Now" no card 1. "Próxima" foi testado e revertido. | §6.4 |
| D17 | Lixeira na linha de ação, à direita de Pular e Tocada. O canto superior direito é do expandir. | §6.4 |
| D18 | Cards compactos da linha 2 em diante, com chevron permanente, em 3 linhas truncadas. | §6.4 |
| D19 | Coluna da direita do card tintada de dourado 5%, com divisória. | §6.4 |
| D20 | Chip mostra o primeiro nome; o completo vive em title e aria-label. | §5.1 |
| D21 | Tagline "Peça a sua" só com nome confirmado, e é filha do `.nome-slot`. | §5.1 |
| D22 | Busca oculta enquanto não houver nome. Canal único em `#resultado-status`. | §5.3 |
| D23 | Limite recalculado a cada leitura (`noLimite`). Sem flag global. | §5.3 |
| D24 | Explicação da ordem em painel "?" sob demanda, no fluxo, sem timer, fora do h2. | §5.4 |
| D25 | Filtro da mesa em lupa sob demanda, campo sticky em top 28px, z-index 101, × sempre visível e desabilitado quando vazio. | §6.3 |
| D26 | COM filtro ativo, o card "Now" é escondido. | §6.3 |
| D27 | Apoiadores em painel fixo, sem cronômetro, com todos os nomes. | §6.5 |
| D28 | Arquivamento grava `encerrada` nos pendentes e é idempotente. | §6.9 |
| D29 | Sem `?v=N`. Versão declarada dentro de cada arquivo. | §2.4 |
| D30 | Travas liberadas no `finally`, com rede de 4 s. Duas travas independentes. | §6.6 |
| D31 | Desfazer em Tocada e Pular por restauração real, janela de 8 s. | §6.6 |
| D32 | Sessão caída não recarrega a página. | §6 |
| D33 | Rodapé sem dado manual: `document.lastModified` + versões lidas do CSS e do JS. | §2.4 |
| D34 | Cabeçalho em dois estados, limiar 8px. Expandido = transparente + trama; encolhido = sólido + véu. | §2.2 |
| D35 | A identidade do show vive SÓ na tagline. Não existe `#fila-show`. | §6.1 |
| D36 | Nome do show é texto livre de 40 caracteres, em `show/atual.titulo`, propagado para `show/{numero}.titulo` no encerramento. Vazio = cai no número. | §6.1, §6.9 |
| D37 | O show em curso é nomeável pelo lápis (modal "nomear"). | §6.8 |
| D38 | Aviso de pedido novo tem canal VISUAL primário. Vibração não é canal confiável. | §6.7 |
| D39 | `#som-aviso` na linha da Fila enquanto `audioCtx` não está `running`; some no primeiro toque. | §6.7 |
| D40 | `--danger` é bordô #CE3A4E, medido para 3,98:1. Não escurecer. | §2.1 |
| D41 | Great Vibes só em mesa.html, só no "Dev". pedidos.html NÃO a carrega. | §2.1 |
| D42 | Shows anteriores só leitura. | §6.10 |
| D43 | Nome em pílula clicável, com × de apagar ao lado. × apaga; blur cancela sem apagar. | §5.2 |
| D44 | Dourado marca ação e estado ativo, não decoração (Fase A de cor). | §2.1 |
| D45 | Todo `:hover` com fundo vive em `@media (hover: hover) and (pointer: fine)`. | §2.3 |
| D46 | Migrar o apoio para aparelho: NÃO FAZER. O delete não carrega payload; com o ID sendo o aparelho, a Rule não prova o dono e o toggle morre. | §4.2 |
| D47 | Swipe no card (padrão Mail, revelar ação e nunca apagar direto) só depois da Fase 3. | §9.6 |
| D48 | Tolerância a erro de digitação na busca: FORA por enquanto. Não implementar sem pedido do dono. | §5.3 |
| D49 | Documento vivo não se atualiza durante correção técnica. Atualização só a pedido do dono, no fim, com o SHA do último commit de código. | §1.10 |
| D50 | Bump de versão vale para TODA alteração do arquivo, inclusive comentário. Sem exceção. | §2.4, A11 |

## 9. PENDÊNCIAS (ordem de trabalho)

1. Fase 3, item 3.7: fita "VOCÊ" (`.junta`) no aparelho do convidado que virou
   apoio, incluindo o caso de limpar dados de sites (a fita some, o apoio
   permanece).
2. Fase 4 (laboratório): encerrar show com fila e concluídas; conferir o índice
   no acordeão, o `titulo` gravado, a repetição após falha e que o filtro da
   mesa foi limpo.
3. Cabeçalho no iOS com o teclado aberto desaparece. Testar em Android antes de
   escrever CSS novo. A hipótese do backdrop-filter caiu (§2.2).
4. Custo de composição: 5 camadas de background num elemento sticky. Se o
   cabeçalho tremer ao rolar no iPhone, reduza para 2 camadas (véu do topo e
   trama).
5. O lápis de renomear desaparece no encolhido, porque herda a visibilidade da
   tagline. Decisão pendente: aceitar (nomear é ação de abertura de show) ou
   mover o lápis para `.fila-topo`. Ver em show real antes de mexer.
6. Swipe no card (padrão Mail), só depois da Fase 3.
7. Fase B de cor (`.btn-sec` neutro): só depois de a Fase A ser vista em tela.
   Depende de conversa própria e teste visual.
8. Migração do apoio para aparelho: NÃO FAZER (D46).
9. Reprocessar as pendências 6 a 10 do v3.0: prints SSL, toggle de busca,
   separador e patch debug-2. Estado NÃO VERIFICADO. Fechar ou cancelar.
10. Unificar tokens do conecte-se.css com base.css. Fase futura, com teste
    visual. Não faça sem o dono ver em tela. Enquanto não unificar, dois
    conjuntos de token convivem.
11. Base de dados removida da árvore em 01/12/2026 (commit 1177536), conferido
    na API em 02/12/2026: a árvore de main não tem nenhum .txt de base. O
    histórico do Git NÃO foi reescrito e o conteúdo continua recuperável por
    SHA. Pendência de decisão do dono: reescrever histórico, recriar o repo ou
    aceitar o risco residual.

Arquivamento em show real: não testado. Só existe teste de laboratório.

### 9.5 Roteiro de validação — estado atual
- Convidado: Fase 0 e itens 1.1 a 1.16 fechados em 30/11/2026, com print de
  rodapé. Regra: teste com estado salvo (nome já gravado), não só em aba
  anônima.
- Mesa, Fase 2: CONCLUÍDA em 01/12/2026. Itens 2.1 a 2.18 fechados.
  2.18 (sessão caída) validado pelo caminho confiável —
  `firebase.auth().signOut()` no console com o painel aberto. O método do modo
  avião é fraco: o token dura ~1 h e a sessão muitas vezes não cai.
- Mesa, Fase 3: itens 3.1 a 3.6 concluídos. Falta 3.7.
- Evidência de versão: prints de rodapé com app.css v42 (fechamento da Fase 2)
  e v49 (validação do cabeçalho em grade). Os itens 2.12 a 2.17, aceitos por
  palavra do dono na primeira rodada, ficaram cobertos pelo print de build de 3.0.
- PENDENTE: print de rodapé com app.css v50 (commit 81f7097). Sem esse print
  não há prova de que o arquivo pós-dieta chegou ao aparelho.
- Regra de evidência: print sem a linha do rodapé visível não prova versão.

## 10. DÍVIDA TÉCNICA

- A mesa tem dois `h1` (um em `#tela-pin`, um em `#painel`). `hidden` remove o
  nó da árvore de acessibilidade, então só um fica exposto.
- `songId` é o índice do repertorio.json: reordenar o arquivo desloca a
  referência de pedidos antigos.
- Contraste do `--danger` (~3,98:1 sobre #0f0f0f) em texto de .8rem, agravado em
  `.zona-perigo` e `.zona-titulo`. Atende WCAG AA por margem estreita, não
  atende AAA. Escolha de paleta, não descuido.
- "Já rolaram" e "Shows anteriores" ocupam altura mesmo vazios na mesa.
- Sem persistência offline do Firestore na mesa.
- "Devolver à fila" com 32px de altura: atende o mínimo AA de 24px e fica abaixo
  dos 44px de conforto de toque. Aceito em 28/11/2026.
- O × de apagar nome tem 28px. Idem.
- O lápis de renomear show tem 24px. Aceito em 01/12/2026. Some no encolhido.
- `devolvendo` é declarado depois de `renderHist`, que o referencia. Funciona
  porque `renderHist` só roda em callback assíncrono. Frágil na leitura.
- `.me-tag` vale para `.musica.eu` e `.musica.junta`. Qualquer uso fora desses
  dois contextos vira texto solto no fluxo.
- `bullaJuntas` é o primeiro dado do projeto que se perde ao limpar o navegador
  sem perder o dado correspondente no servidor. Aceito por design (§4.2).
- `.app-header` acumula 5 camadas de `background-image` + 2 pseudo-elementos
  num elemento sticky. Ver §9.4.
- `.hero-tag` está morto: toda instância é filha de `.app-header`, e
  `.app-header .hero-tag { display: none }` a desliga. O bloco de 14 linhas em
  app.css não pinta nada. O markup continua nas duas telas. Ver A12.
- `.aviso` e `.erro` isolados nunca aplicam cor a nada. O único consumidor é
  `.toast`, que já define `color` e é declarado depois. Quem pinta o toast é
  `.toast.erro { border-color }`.
- `:hover` com fundo ainda fora da media query de cursor: `.btn-sec`,
  `.nome-limpar`, `.info-btn`, `.musica[data-idx]`, `.toast-acao`,
  `.nome-slot .topo-nome`. Verificados inofensivos, mas a regra D45 vale para
  todos.
- `.btn-sec` ainda não é neutro (Fase B de cor pendente, §9.7).
- Sem hard refresh no iPhone e sem bust: a propagação de versão depende de bump
  correto e do procedimento §2.4. Bump esquecido é invisível.
- Arquivos acima de ~12 KB dependem do .txt do dono para leitura integral (§11).
  É dependência humana dentro do fluxo técnico, não defeito de ferramenta.
- O console do navegador é a via de limpeza de dados de teste. Comandos no
  DEV.md.

## 11. LIMITES DE LEITURA POR URL

Hipótese, não garantia: a leitura por URL corta a partir de ~12 KB.
Os tamanhos vigentes estão na tabela de §3. Não repita tamanhos aqui: dois
números para o mesmo arquivo divergem em uma revisão. Origem: A3.

Regra de decisão, sem memória:
- Arquivo que aparece em §3 com mais de ~12 KB: espere truncamento. Use o .txt
  do dono.
- Arquivo com menos de ~12 KB: leia pinado no SHA.
- Na dúvida, meça pela árvore do HEAD (`size` no `git/trees`), nunca por este
  parágrafo.

Verificado: `app.css` (43.230) truncou na leitura por URL em `aa9f58c` e chegou
íntegro pelo .txt. Mesmo comportamento esperado para os demais acima do limiar.
Não trate leitura parcial como estado.

Regra: .txt do dono é a fonte preferencial. O mapa de truncamento é decidido
pelos tamanhos da árvore do HEAD, não por memória.

## APÊNDICE A — HISTÓRICO DE INCIDENTES

Não leia por padrão. Consulte só quando um sintoma não fizer sentido pelas
regras acima. Cada item existe porque a regra que ele sustenta já custou um bug
em produção.

A1. 30/11/2026 — `!editing` no lugar de `!editando` derrubou a tela inteira
    para todo convidado com nome salvo, e passou em aba anônima. Origem da
    regra §1.4.
A2. 01/12/2026 — um `<div id="modal-show">` colado no HTML errado fez
    `getElementById('modal-show')` devolver null em mesa.html. O
    `addEventListener` lançou TypeError e o listener de scroll nunca foi
    registrado: o cabeçalho parou de encolher. Sintoma invisível: todo `toast()`
    passou a estourar ReferenceError, porque `apoiosAbertoId` e `toastTimer`
    ficavam em TDZ. Origem de §1.4 e da regra de conferir id ao mover markup.
A3. 01/12/2026 — o SITE.md carregava o `--build-app-css` defasado havia cinco
    revisões (documento em v38, arquivo em v42). O verificador de cache do
    projeto estava cego, não só o cache do aparelho. Origem de "versão só é
    declarada em UM lugar por arquivo".
A4. O `#fila-show` sobreviveu em três seções depois de extinto. Origem da regra
    "um fato, um lugar".
A5. v36 — o listener de "toque fora" do painel de apoiadores era `{ once: true }`
    em document e o próprio toque no coração subia até lá e o consumia: o painel
    abria e fechava no mesmo toque. Origem de `foraApoiadores` com guarda de
    alvo.
A6. v40 — listener de clique no `#shows-anteriores` nunca recebia o clique do
    botão, que vive no h2, FORA do container. Origem de "o controle e a caixa
    são nós distintos".
A7. 30/11/2026 — `backdrop-filter` no header sticky: removido, e o cabeçalho
    continuou sumindo com o teclado no iOS. A causa é a viewport visual do
    WebKit. Origem de §2.2.
A8. v37 — `.busca-limpar` com fundo `--bg-card` criava um retângulo mais claro
    que a página: um "box" que não existia em nenhum outro botão. Origem do
    círculo só com borda.
A9. 02/12/2026 — a base 5.6 mandava ler "SITE.md §12" e "§13/§13.5", seções que
    nunca existiram. Origem da regra de ponteiro conferido: todo "ver §N" é
    verificado no destino antes de ser escrito.
A10. 30/11 a 01/12/2026 — reescrita visual do app em nove versões de app.css:
    card da fila com fita diagonal no card em execução, coluna de navegação à
    direita, três linhas fixas no recolhido e lista completa de apoiadores em
    painel fixo; "Shows anteriores" virou acordeão de dois níveis com data e
    fração "X de Y" no lugar do "Show N"; títulos perderam o dourado e ganharam
    barra dourada; o vermelho virou bordô medido; o cabeçalho ganhou dois
    estados; o nome do evento substituiu o número do show; o aviso de pedido
    novo deixou de depender de som. Nada disso mudou a mecânica do app. Esta
    narrativa vivia na base de dados e foi movida para cá: é história de código,
    não fato de carreira. As regras que ela produziu estão em §2, §6 e §8.
A11. 02/12/2026 — a dieta de comentários do app.css removeu 7.754 bytes em 278
    linhas e manteve `--build-app-css` em v49. O rodapé passou a mostrar a mesma
    versão para dois arquivos diferentes; no iPhone, sem hard refresh, não
    havia como provar qual chegou. Corrigido em `81f7097` (v50). Origem de D50:
    "comentário não muda pixel" não é motivo para não bumpar — muda o arquivo.
A12. 02/12/2026 — levantamento de seletores mortos no app.css contra o DOM real
    de mesa.html e pedidos.html: dos ~140 seletores, quatro eram mortos ou
    redundantes (~1% do arquivo). O resto estava vivo, incluindo os que nenhum
    grep de HTML encontra porque são injetados por JS (`.travado`, `.ocupado`,
    `.destacado`). Origem da regra: auditoria de seletor se confirma contra o
    HTML **e** contra o que o JS escreve na tela; grep sozinho produz falso
    morto.
A13. 02/12/2026 — o leitor de URL devolveu `esc()` do fila.js com entidades
    decodificadas (`'&': '&'` em vez de `'&': '&amp;'`), e a leitura sugeria XSS
    aberto. O arquivo real estava correto. Origem de §1.11: leitura com entidade
    decodificada não serve de base para ANTES.

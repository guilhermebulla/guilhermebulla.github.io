# SITE.md — estado técnico do repositório BullaAcoustic
Base: commit dfa7854 · 01/12/2026 13:58 UTC · app.css v42 · fila.js v7
Repo: guilhermebulla/guilhermebulla.github.io (main = site publicado)
Este arquivo descreve só o código. Negócio, carreira e posicionamento: base 5.5.
Se o código divergir daqui, o código vence. Corrija este arquivo.
Redação: Simplified Technical English. Termos técnicos ficam literais.

## 1. Regras de leitura
- Confirme o HEAD no endpoint commits/{sha}. Leia os arquivos pinados nesse SHA.
- Não leia por branch. A listagem commits?sha=main pode vir defasada.
- Ordem de fonte: .txt enviado pelo dono, depois leitura pinada.
- O .txt só é fonte se foi exportado DEPOIS do commit. Em 30/11 e 01/12, .txt
  exportados antes do commit descreveram estado vencido e geraram uma rodada
  inteira de análise inútil. Exportar primeiro, commitar depois, declarar o
  SHA na mensagem.
- Grave o ANTES literal e o DEPOIS. Altere só o que foi pedido.
- Conte ocorrências de let, function, id e listener antes de propor.
  Duplicata de let no mesmo escopo é SyntaxError e derruba o script.
- Ao entregar um DEPOIS, confira cada variável referenciada contra o escopo real
  da função. Um identificador inexistente só estoura quando o caminho é
  percorrido: `a && !b` esconde o erro até o primeiro caso em que `a` é true.
  Em 30/11, `!editing` no lugar de `!editando` derrubou a tela inteira para todo
  convidado com nome salvo, e passou no teste em aba anônima. Teste com estado
  salvo, não só com estado limpo.
- Erro em produção: peça a saída do F12. Print antigo não prova o estado atual.
- O dono faz os commits. A IA não escreve no repo.
- Bump de versão entra SEMPRE no mesmo commit da mudança de CSS. Em 30/11 o
  --build-app-css ficou para trás em três commits seguidos e o rodapé passou a
  mentir — o único verificador de cache do projeto ficou cego.
- Chave de API, senha e UID nunca saem de print. Confira por Ctrl+F.
- Repo editor-repertorio é privado. Não busque arquivos dele aqui.
- Atualize documentos vivos só no fim da rodada, a pedido do dono.
- Escopo: este arquivo é técnico e decisório do repo. Carreira, identidade e
  oferta vivem na base de dados do profissional. Fato que precise aparecer nos
  dois é escrito uma vez; no outro vai ponteiro ("ver base §N").

## 2. Tokens visuais
Fonte: base.css. Não invente hex nem fontes.
- --bg #0f0f0f · --bg-elevated #171717 · --bg-card #1a1a1a
- --border #2a2a2a · --text #f5f5f5 · --text-muted #a3a3a3
- --gold #d4a853 · --gold-hover #b88d3e · --gold-soft rgba(212,168,83,.12)
- Fontes: Inter (corpo), Playfair Display (títulos e logo).
- Só app.css define --warn #F59E0B e --danger #DC2626.
- Tinta do rail do card da mesa: rgba(212,168,83,.05) com divisória
  rgba(212,168,83,.28). É o --gold com alfa, mecanismo do --gold-soft. Sobre
  #1a1a1a resulta em ~#221f1a. Não é cor nova; escrever em rgba é obrigatório
  porque o app.css não redefine hex.
- base.css aplica header { position: fixed }. .app-header do app.css
  sobrescreve com position: sticky. O cabeçalho de pedidos.html é filho direto
  de body; o da mesa fica em main > #painel. Funciona nos dois. Se falhar,
  suspeite primeiro desta diferença.
- .app-header NÃO usa backdrop-filter. O filtro foi removido em 30/11 na
  hipótese de conflitar com sticky no Safari iOS. Hipótese DERRUBADA: sem o
  filtro, o cabeçalho continua sumindo com o teclado aberto. A causa é a
  viewport visual do WebKit. Não reintroduza o filtro como "causa do bug" e não
  gaste CSS novo nisso antes de testar em Android.
- Estética: essencial bem executado. Sóbrio, premium. Sem emoji em rótulo.
- Canal canônico: https://youtube.com/MrGuilhermeBulla
- Favicon: SVG em data URI nas cinco páginas.

### 2.1 Armadilhas de cascata confirmadas
Duas classes perderam cor e tamanho para regras genéricas mais específicas.
- `.musica span, .pedido span, .hist span` é (0,1,1). Qualquer seletor de classe
  simples (0,1,0) perde para ele, inclusive vindo depois. Por isso existem
  `span.agora-tag` (fita NOW) e `span.apoio-count` (coração do próprio pedido):
  o prefixo "span" iguala a especificidade e a ordem resolve. Sem ele, a fita
  NOW renderiza cinza e em .85rem, ignorando cor e tamanho escritos.
- `button:hover` global (0,1,1) vencia `.chev-btn` (0,1,0) e pintava de dourado
  sólido o botão do card que subia para o lugar do dedo no iOS. Correção: todo
  `:hover` com fundo vive dentro de `@media (hover: hover) and (pointer: fine)`.
  O feedback de toque é `:active`, que morre quando o dedo sai.
  Consequência: no iOS não existe hover em nenhum botão. É o comportamento certo.
- Regra: ao declarar estilo em elemento que também é `span` dentro de card, use
  prefixo de tag. Ao declarar hover com fundo, use media query de cursor.

## 3. Cache e versão
- app.css e fila.js carregam SEM parâmetro de versão. Não reintroduza ?v=N.
- Cada arquivo declara a própria versão: --build-app-css no app.css
  (atual v42) e BullaFila.versao no fila.js (atual v7).
- Não existe bust para .html. O Pages serve HTML com cache curto e o navegador
  guarda por cima.
- Rodapé das duas telas: lê document.lastModified, --build-app-css e
  BullaFila.versao. Formato: "html DD/MM, HH:MM · app.css vN · fila.js vN".
  Nenhum dado manual. Data velha significa HTML do cache.

### 3.1 Procedimento de cache por plataforma
O CSS sem parâmetro de versão é servido pela CDN do Pages. Recarregar a página
NÃO revalida o CSS, porque a URL não mudou. Três episódios em 30/11 e 01/12.
- Desktop: hard refresh (Ctrl+Shift+R / Cmd+Shift+R). Confira o rodapé.
- iOS/Safari: o hard refresh não existe. Procedimento, nesta ordem:
  1. Abrir a página em ABA PRIVADA. Aba privada não herda cache da aba normal.
  2. Se a privada mostrar a versão nova, é cache puro:
     Ajustes → Safari → Avançado → Dados de sites → Remover tudo
     (ou apagar só guilhermebulla.github.io).
  3. Se a privada mostrar a versão velha, o deploy é que está atrasado, não o
     aparelho. Espere e reconfira.
- Android/Chrome: Configurações do site → Armazenamento → Limpar e recarregar.
- Regra: print sem a linha do rodapé visível não prova versão. Antes de abrir
  diagnóstico de bug visual, peça o rodapé.

## 4. Arquivos
- index.html + index.css + script.js (módulos init*).
- repertorio.html + repertorio.css + repertorio.js. Consome repertorio.json.
- conecte-se.html + conecte-se.css. Tokens locais. Primeiro botão abre
  pedidos.html.
- pedidos.html (convidado): base.css, app.css, fila.js.
- mesa.html (músico): base.css, app.css, fila.js.
- base.css: header, section, footer, container.
- app.css: exclusivo de pedidos.html e mesa.html. Carrega depois do base.css.
- fila.js: módulo único das duas telas.
  Exporta window.BullaFila = { ordenarFila(todos, showAtual, apoios),
  normalizar(s), esc(s), db, versao }.
  A config do Firebase e o firebase.initializeApp vivem só aqui.
  Ordena por ordem manual > rodízio (tocada, pulada, contouRodizio) > apoios
  > chegada. Filtra status === 'fila' && show === showAtual.
- repertorio.json: fonte única do repertório (~1.330 músicas).
  Campos: musica, artista, estilo[], idioma, ano. json-setlist.txt é obsoleto.
- DEV.md: comandos de console para manutenção e limpeza de dados de teste.
- Assets: hero-bg.webp no index; og-image.jpg em index e conecte-se.

## 5. Fluxo
QR impresso → conecte-se.html → pedidos.html (sem login) → Firestore
bulla-pedidos (southamerica-east1) → mesa.html (login e-mail/senha).

## 6. Coleção pedidos
Create exige 9 campos: songId (int ≥ 0), title (1-100), artist (1-80),
requester (1-40), requesterKey (1-40), status = 'fila', createdAt (timestamp),
show (int ≥ 1), arquivado = false. aparelho é opcional (string 8-64).
- status: fila | tocada | pulada | encerrada.
- encerrada: só nasce no arquivamento do novo show, nos pedidos que estavam em
  fila. fila.js o exclui da fila e do rodízio. O histórico filtra só tocada e
  pulada, então ele não aparece. Só o músico grava esse valor.
- finishedAt: gravado ao marcar tocada ou pulada.
- contouRodizio (true): gravado ao concluir. Permanece após devolução.
- ordem (int): gravada em lote pelo ▲▼. Removida ao concluir ou devolver.
- requesterKey: nome normalizado.
- aparelho: UUID do navegador em localStorage (chave bullaAparelho).
  Identifica o aparelho, não a pessoa. Pedidos anteriores a 28/11/2026 não têm.
- Devolver à fila: volta a status fila, apaga ordem e finishedAt, recebe novo
  createdAt, mantém apoios e aparelho. Não confere o limite de 3.
- Identidade do convidado no cliente = aparelho + requesterKey. Ver §9.

## 7. Subcoleção pedidos/{id}/apoios/{chave}
Campos: requester, requesterKey, show, createdAt, arquivado.
O ID é o nome normalizado. Um apoio por nome por pedido.
- Create: só com pedido em status fila, mesmo show e arquivado false.
- Update: só o campo arquivado, só pelo músico
  (affectedKeys().hasOnly(['arquivado'])).
- Delete: pelo músico, ou pelo convidado com pedido em fila.
- Leitura: collectionGroup('apoios') com show e arquivado == false, nas duas
  telas.
- Consequência do ID ser o nome: quem souber o nome de outra pessoa pode retirar
  aquele apoio. Risco aceito. Migrar para aparelho quebra o toggle — ver §13.6.

## 8. Normalização (normalizar, fila.js)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, colapsa espaços.
Usada em busca, selo "VOCÊ", duplicidade, requesterKey, ID do apoio, filtro
da fila da mesa e na identidade do convidado (chaveNomeAtual).
O limite conta por aparelho + nome. Ver §9.

## 9. pedidos.html (convidado)
- Ordem do DOM: header.app-header → #toast → #pos-bar → main → footer.
- Boot: const db = BullaFila.db. Se faltar, injeta aviso .erro-pin e lança
  erro. Depois normalizar e esc do BullaFila.
- Nós do DOM em consts no topo: campoNome, btnNome, btnNomeLimpar, formNome,
  btnNomeOk, busca, resultadoStatus, resultado, contadorPedidos, nomeSlot.
  Não repetir document.getElementById no corpo: um rename de id quebra em
  silêncio só o caminho não atualizado.
- Cabeçalho: h1 logo + .nome-slot (id="nome-slot"). A tagline "Peça a sua" é
  FILHA do slot, não do header: sem nome o placeholder do #nome já instrui, e
  repetir a instrução na linha de cima é ruído.
  Encolhe quando window.scrollY > 40: logo 1.05rem, tagline oculta, chip
  visível. Uma guarda de estado evita trabalho a cada pixel.
- Estado do slot em classe (.pronto), não em :has(). O Safari só passou a
  suportar :has() a partir do 15.4.
- Chip (#btn-nome): mostra SÓ o primeiro nome (split no primeiro espaço).
  title e aria-label carregam o nome completo. 24px de altura, font .8rem,
  ellipsis.
- Encolhido: o slot ocupa left:8px + right:8px e distribui com space-between —
  chip à esquerda, contador na borda direita. A largura vem de left+right,
  nunca de shrink-to-fit: width:auto em botão, dentro de container absoluto
  sem width, colapsou o chip a um círculo em 30/11.
- Nome: três estados, um visível por vez.
  - Sem nome salvo: #form-nome visível (input #nome com placeholder
    "Informe seu nome para pedir" + ✓ #btn-nome-ok). ✓ desabilitado.
  - Com nome salvo: #btn-nome (pílula dourada) e #btn-nome-limpar (×) visíveis,
    form oculto.
  - Editando: só o form, campo vazio, ✓ desabilitado.
  - Tocar na pílula abre a edição. Tocar no × APAGA o nome e volta ao estado
    inicial — é o único caminho de remoção, porque o ✓ só acende com texto.
  - Confirmar: ✓/Enter chama confirmarNome(true). Blur e pointerdown fora do
    form chamam confirmarNome(false), que nunca apaga: campo vazio cancela e
    devolve a pílula.
  - O pointerdown no documento existe porque no iOS tocar em área inerte não
    dispara blur. Um toque fora do #form-nome confirma ou cancela, sempre.
  - Digitar chama só atualizarContador(). Não re-renderiza a fila.
- Busca oculta sem nome: atualizarNomeUI aplica hidden em #busca e em
  #resultado-status, limpa #busca, #resultado e #resultado-status. A instrução
  vive no placeholder do #nome.
- Identidade: chaveNomeAtual() devolve normalizar(localStorage.bullaNome).
  meusNaFila() conta filaPublica com aparelho === APARELHO E
  requesterKey === chave. Contador, barra de posição e limite usam a MESMA
  função, então não divergem.
- Contador (#contador-pedidos, span, aria-live polite): parênteses ao lado da
  tagline, dentro do .nome-slot. "(X de 3)". Quando X > 3 (devolução não
  confere o limite): "(X — acima do limite)". Classe .cheio em warn.
  .contador-pedidos:empty sai do fluxo — antes reservava 1.2em de altura em
  toda tela sem nome.
- Limite: 3 pendentes por aparelho + nome, por show, validado no navegador.
  Trocar o nome reinicia a contagem: os pedidos anteriores continuam na fila
  com o nome antigo e saem do contador e da barra. Aceito — o limite é
  dissuasão, não cadeado.
- noLimite() recalcula na hora. A flag global limiteAtingido foi removida:
  abria janela entre o snapshot que trazia o 4º pedido e a atualização do
  contador, e o convidado conseguia pesquisar acima do limite.
- Busca: todos os termos precisam bater, máximo 20 resultados, ignora acento
  e caixa. Canal ÚNICO de mensagem em #resultado-status (aria-live polite):
  menos de 2 letras → "Digite ao menos 2 letras."; sem achado → "Nada
  encontrado. Tente outro trecho do nome ou do artista."; acima de 20 →
  "N resultados · os 20 primeiros". #resultado carrega só botão clicável.
- Ajuda da ordem: .fila-cabecalho envolve .fila-cabecalho-topo, que contém o
  <h2>Fila agora</h2> + #fila-count + o botão "?" (#btn-ajuda-fila, .info-btn)
  como IRMÃO do h2. O botão já não está dentro do título (v33) — o leitor de
  tela anuncia "Fila agora" e o botão separadamente.
  Abre #ajuda-fila no fluxo, não flutuando — um popover sobre o card 1 cobriria
  a fila no celular. Fecha ao tocar fora. Sem timer.
  Atenção: #fila-count é escrito por JS a cada snapshot. Nada que precise
  sobreviver ao render pode viver dentro do h2.
- Ordem de checagem ao escolher música:
  1. Mesma música do mesmo nome no show: "Você já pediu esta música".
     Bloqueia mesmo depois de tocada ou pulada.
  2. Mesma música pendente de outra pessoa: vira apoio, com "Juntos somos
     mais!" e a posição quando conhecida.
  3. Limite do aparelho + nome: aviso.
  4. Grava o pedido com aparelho.
- pedir() dispara consultaShow e consultaMeus em paralelo e só depois awaited.
  consultaMeus.catch(() => {}) evita rejeição não tratada. A consulta ao
  Firestore filtra por aparelho; o filtro por requesterKey é em memória, para
  não exigir índice novo.
- Apoio (coração): exige nome. Clicar registra; clicar de novo retira.
  Estado em aria-pressed. aria-label e title mudam com o estado:
  "Apoiar <música>: N apoio(s)" ou "Retirar seu apoio de <música>: N apoio(s)".
  Não conta no limite.
- No card do PRÓPRIO pedido o coração é LEITURA: span.apoio-count, borda
  neutra, sem clique, contagem visível. alternarApoio tem guarda que recusa o
  autoapoio com "Você não pode apoiar o próprio pedido.".
- Glifo com U+FE0E (variation selector-15). Sem ele o iOS usa a variante
  emoji: cor fixa vermelha, tamanho próprio, imune ao CSS. Vazado (U+2661)
  sem apoio; preenchido (U+2665 + FE0E) com apoio.
- Fila pública: show atual, status fila, arquivado false.
  Card div.musica com data-card=id. Selo "VOCÊ" por requesterKey — só o nome,
  de propósito: pedidos antigos sem aparelho perderiam o selo.
  Fita diagonal dourada no canto superior esquerdo (.musica.eu .me-tag), texto
  no DOM, recorte feito pelo overflow:hidden do card.
- .musica > .lado .pede usa max-width 28vw com ellipsis.
- Guarda de re-render: compara o HTML com dataset.html antes de escrever.
  Foco restaurado por data-pid.
- Barra de posição (#pos-bar): fixa no rodapé, só quando há pedido do próprio
  aparelho + nome na fila. Mostra "Nº · título · +K · Ver". Tocar rola até o
  card e aplica .destacado por 1,6 s. body.tem-pos reserva padding e sobe o
  toast.
- "Já rolaram": tocadas e puladas do show atual, reaproveitando os dados
  assinados. Teto de 10 com "Ver mais N de M", 10 em 10, no cliente.
- Erros: falha de apoio mostra toast; falha da fila mostra aviso no lugar da
  lista e esconde a barra de posição.

## 10. mesa.html (músico)
- Login e-mail/senha, persistência SESSION. Só o UID do músico entra.
- Boot: const db = BullaFila.db com a mesma guarda. Depois firebase.auth().
- onAuthStateChanged:
  UID do músico → abrirPainel().
  Outra conta → signOut e "Conta sem permissão.".
  Sessão caída com painel aberto → esconde o painel, volta ao login, limpa a
  senha, avisa e NÃO recarrega. Os listeners continuam vivos.
- Wake Lock: manterTelaAtiva() em abrirPainel() e no clique global.
  visibilitychange re-tenta. let travaTela é declarado uma única vez.
  Não existe em Firefox; no iOS exige gesto. Consome bateria.
- Aviso de pedido novo: avisarNovosPedidos() compara o Set de ids da fila com
  idsConhecidos. Na primeira carga do show não bipa (idsConhecidos = null na
  troca de show). Vibra com navigator.vibrate([120,60,120]) e emite dois bipes
  (880 e 1175 Hz), mas só se audioCtx.state === 'running'.

### 10.1 Linha do título da fila
- `.fila-topo` é um flex com: `<h2 id="fila-titulo">`, o botão da lupa
  (#btn-busca-fila, .info-btn .lupa-btn) e `<span id="fila-show">`.
- O h2 carrega SÓ o que é da fila: "Fila" + contagem "· N" quando há pedidos.
  render() reescreve o innerHTML dele a cada snapshot, portanto nenhum botão
  pode viver dentro do h2.
- O número do show vive em #fila-show, na borda direita (margin-left:auto).
  É âncora de versão do show, não da fila; separá-lo é decisão semântica.
- A contagem é o TOTAL de pedidos, não o número de cards visíveis com filtro.

### 10.2 Filtro da fila
- Estrutura: #busca-fila-wrap (div, hidden) contém #busca-fila (input) e
  #btn-busca-limpar (botão ×). O hidden vive no WRAPPER, não no input.
- O wrapper é `position: sticky; top: 28px; z-index: 99`, com fundo
  rgba(15,15,15,.97). 28px = altura do cabeçalho ENCOLHIDO; abrir o filtro
  chama scrollIntoView e o cabeçalho encolhe, então os dois valores coincidem.
  Com o teclado do iPhone aberto sobra menos de meia tela: campo fora de vista
  faz digitar às cegas. Se aparecer folga ou sobreposição, ajuste só esse número.
- Input com `font-size: 16px` cravado, não 1rem: é o limiar abaixo do qual o
  Safari iOS aplica zoom automático. O zoom era a causa do scroll horizontal
  em tela de toque, não o Enter.
- #btn-busca-limpar: 44x44, círculo, `background: transparent`, borda
  --border, glifo × em 1.35rem. Sem preenchimento — o --bg-card que existiu no
  v37 criava um retângulo mais claro que a página, um "box" que não existia em
  nenhum outro botão.
  Nasce `disabled` e fica visível o tempo todo. Só perde a força (opacity .35)
  quando não há texto. Antes ele "nascia" no primeiro caractere.
- abrirFiltro(abrir): controla hidden do wrapper, aria-expanded e classe .ativo
  da lupa; ao abrir, scrollIntoView({block:'start'}) + focus({preventScroll}).
- blur do input: fecha o filtro SÓ se estiver vazio, com atraso de 180 ms.
  O atraso evita que o blur dispare antes do clique no × e derrube o campo.
- input: `filtroFila = value`, `btnBuscaLimpar.disabled = !filtroFila`,
  aplicarFiltroFila().
- aplicarFiltroFila(): filtra o DOM, não o array — filaAtual precisa manter os
  índices reais do ▲▼. Filtra pelo dado (title + artist + requester de
  filaAtual), nunca por textContent: .q-info contém os botões Tocada/Pular e o
  "♥ N", então "pular" casaria com a fila inteira.
  Não renumera: um card filtrado mantém o número real da fila.
  .pedido[hidden] { display:none } é obrigatório — .pedido tem display:flex e
  vence o [hidden] da UA.
  COM filtro ativo, o card "Now" também é escondido (decisão de 30/11: o
  teclado ocupa metade da tela e ele ocupava o resto). Custo aceito: com
  filtro ativo não se opera o show pelo card 1.
  Sem filtro, nada é escondido.
  #fila-filtro-vazio aparece quando `q && visiveis === 0`. O "Now" não conta
  como visível.
  O filtro é limpo no "Iniciar novo show" (filtroFila = '', input vazio,
  abrirFiltro(false)).

### 10.3 Card da fila — estrutura
Ordem no DOM: .q-col · .q-info · .card-lado.
- `.pedido` = flex, `align-items: center`, `position: relative`,
  `padding: 10px 12px`. O alinhamento central é o que mantém ▲/nº/▼ no eixo do
  card nos dois estados.
- `.q-col` (coluna esquerda, 44px):
  Card 1 (".agora"): fita NOW + número + ▼.
  Cards 2+: ▲ + número + ▼ empilhados.
  O card "Now" não tem ▲; `.pedido.agora .q-col::before` reserva o bloco de
  44px para devolver a simetria e centrar o número no eixo do card.
  O ▲ não existe no card 1 — por isso ele não pode subir.
- Fita NOW: `span.agora-tag`, absoluta, top 11px, left -40px, width 112px,
  rotate(-45deg), fundo --gold, texto #141414 (mesmo valor do número invertido).
  O recorte vem do `overflow: hidden` do `.pedido.agora`.
  O prefixo "span" no seletor é obrigatório — ver §2.1.
- `.q-info` = coluna esticada (`align-self: stretch; display: flex;
  flex-direction: column`). Título no teto, ações na base via `margin-top:auto`
  em .acoes. É o que faz o rodapé dos botões coincidir com a base do ▼ e o
  título começar na linha do ▲.
- `.acoes` (só no expandido): Pular (.btn-sec, flex 1) · Tocada (flex 1.4,
  primária) · lixeira (flex none, 44x44, círculo --danger, ícone 17px).
  `align-items: center` mantém o círculo da lixeira no eixo dos retângulos.
  A lixeira NÃO é absoluta: o canto superior direito é território fixo do
  expandir. `apoiosDoPedido` é variável local do handler de remover.
- `.card-lado` (coluna direita): coração no topo, expandir na base,
  `justify-content: space-between`, tinta rgba(212,168,83,.05), divisória
  esquerda rgba(212,168,83,.28), border-radius 0 8 8 0.
  Margem negativa (-10px -12px -10px 6px) sangra até a borda do card; o padding
  devolve o respiro interno. No compacto os valores acompanham o padding menor
  (-6px -10px -6px 8px).
- Coração: no expandido é botão `.ver-apoios` (44x44, borda --gold) e abre o
  painel de apoiadores. No recolhido é leitura: `span.apoio-mini` inline na
  linha meta, raio 8, borda neutra. Sem caixa de 44px ele deixa de ditar a
  altura do card recolhido.
- Expandir: `.chev-btn`, 44x44, sempre no mesmo ponto nos dois estados,
  `aria-expanded` no BOTÃO (não no card). O Chevron interno é `.chev`
  (8x8, duas bordas) e gira por `[aria-expanded="true"]`.
  O card 1 não tem chevron: não recolhe.
- Card compacto (".compacto", da linha 2 em diante):
  q-col em linha (▲ nº ▼ lado a lado), 3 linhas de texto com ellipsis —
  música, artista, quem pediu + ♥ N —, sem .acoes e sem lixeira.
  Altura igual para todos porque o conteúdo é determinístico e trunca em vez de
  quebrar. line-height 1.5 evita que o card infle.
- Estado de expansão em `expandidos` (Set), limpo no novo show. A expansão é
  tratada no handler de clique ANTES do fluxo de operação: `data-op="toggle"`
  não entra em trava e não grava nada. Aplicar filtro ao fim do render.
- Teclado: quem recebe Tab é o `.chev-btn`; Enter/Espaço já alternam por ser
  botão nativo. O bloco keydown no card foi removido em v31 — o card não é
  mais focável e não há `tabindex`.
- Guarda de re-render em render(): compara com alvo.dataset.html e salva o
  .pedido focado antes de escrever. Foco devolvido para `.chev-btn` do mesmo
  data-id (o card não é focável). aplicarFiltroFila() roda ao fim.

### 10.4 Painel de apoiadores
- "♥ N" chama `toastApoiadores(nomes, dono, pedidoId)`. Nomes vêm de
  `apoiadores`; a contagem vem de `apoios`.
- Painel FIXO, sem cronômetro: `.toast.apoiadores` com título
  ("Apoiou <dono>" ou "Apoiaram <dono> (N)") em .95rem e a lista em 1.15rem,
  separada por " · ". Fonte maior porque a lista serve para DEDICAR a música,
  com o celular no suporte. max-height 55vh com scroll.
- Fecha no × (.toast-x, 32x32) ou em qualquer toque fora. O listener de fora é
  `foraApoiadores`, com guarda de alvo: ignora cliques dentro do #toast e no
  próprio botão do coração. Era `{ once: true }` no v36 e o toque que abria o
  painel o consumia — abria e fechava no mesmo toque.
- Segundo toque no MESMO coração fecha (estado em `apoiosAbertoId`).
- `toast()` comum zera `apoiosAbertoId` e remove `foraApoiadores`: o toast
  genérico substitui o painel, e sem isso o próximo toque no coração viraria
  "fechar".
- Sem apoios: toast "Nenhum apoio ainda.".

### 10.5 Operações da fila
- ▲▼ grava `ordem` em lote (k = índice) para a fila inteira.
- Tocada/Pular: grava status, show, contouRodizio e finishedAt, apaga a ordem
  do concluído e ZERA a ordem manual dos demais pendentes. Consequência
  esperada: a fila se reordena na sua frente pelo rodízio. Não é bug.
- Desfazer: toast de 8 s, botão "Desfazer". Restaura status e ordem de todos os
  pendentes a partir da fotografia do pré-commit e apaga finishedAt e
  contouRodizio do concluído. É restauração real, não devolver à fila.
- Travas: dois estados separados. `operandoFila` cobre ▲▼, Tocada, Pular e
  Remover; `operandoHist` cobre Devolver. Liberadas no finally, com rede de 4 s.
  Não volte a 600 ms fixos, e não volte a um operando único.
- `travados` (Set) aplica .travado (opacity .6, pointer-events none) no card.
- Devolver à fila: o estado "ocupado" vive no Set `devolvendo`, não no nó do
  botão. O botão nasce com .ocupado e disabled quando o id está no Set.
  renderHist relê o Set. Sem isso, um renderTudo no meio da operação recriava
  o botão e o feedback sumia.
- "Já rolaram": tocadas e puladas do show atual, horário à direita e "Devolver
  à fila" abaixo. Teto de 10 com "Ver mais", 10 em 10.
- "Sair da mesa": confirmação e auth.signOut(). A fila continua no ar.
- Zona de perigo: .zona-perigo isola "Iniciar novo show", com borda e título
  em --danger.
- encerrarShow(): guarda arquivando, desabilita o botão, troca o rótulo para
  "Encerrando…".
  Arquiva pedidos e apoios do show em lotes de até 450 via
  arquivarEmLotes(operacoes). Apoios recebem { arquivado: true }. Pedidos em
  fila recebem { arquivado: true, status: 'encerrada' }; tocadas e puladas
  recebem só { arquivado: true }.
  O filtro arquivado !== true torna a operação idempotente.
  Só depois dos lotes grava show/{numero} e avança show/atual. Depois limpa
  expandidos, reseta histMostrando para 10, zera filtroFila, limpa o input,
  aplica btn-busca-limpar.disabled = true e chama abrirFiltro(false).
  Falha: toast que declara a parcialidade e manda repetir. Repetir é seguro.
- Shows anteriores: acordeão de dois níveis. O PRÓPRIO h2 é o botão-controle
  (#btn-shows-anteriores, .secao-toggle) com chevron que inverte por
  aria-expanded; não existe botão extra na seção. Cada show é um .show-btn
  cujo rótulo é a data (dd/mm/aaaa, de encerradoEm) + "(X de Y)" e cai em
  "Show N" quando não há índice. O setlist abre logo abaixo do botão, com fio
  vertical, e VÁRIOS podem ficar abertos ao mesmo tempo. Botão ativo é
  preenchido de dourado. Não existe #lista-show.
- Lê o índice em show/{numero} ({ numero, concluidas, pedidos, encerradoEm }),
  decrescente; show/atual é ignorado por não ter numero. Sem índice, cai na
  varredura legada.
- Dois níveis de paginação independentes: 5 shows (SHOWS_POR_PAGINA) e 10
  músicas por setlist (SETLIST_POR_PAGINA). Cache por show em setlists[],
  invalidado por showsCacheShow na virada.
- Cabeçalho encolhe ao rolar, igual a pedidos.html.

## 11. Firebase
- Projeto: bulla-pedidos.
- Authentication: só e-mail/senha. Anônimo, Google e GitHub desativados.
  Só existe UMA conta no projeto (a do músico). O ramo "conta sem permissão"
  não é testável sem criar uma segunda conta — não vale o esforço. A proteção
  real está no UID check do cliente + ehMusico() nas Rules.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada.
  pedidos: leitura se arquivado == false ou músico; create com os 9 campos,
  aparelho opcional por aparelhoOk(), e `.matches('[^<>]*')` em title, artist,
  requester e requesterKey; update e delete com ehMusico() e SEM validação de
  campos. É isso que permite gravar 'encerrada' e desfazer.
  apoios: get liberado para documento inexistente, arquivado false ou músico;
  list com arquivado false ou músico; create validado, com `.matches('[^<>]*')`
  em requester e requesterKey; update só de arquivado pelo músico; delete pelo
  músico ou pelo convidado com pedido em fila.
  coleção-grupo apoios: leitura se arquivado false ou músico.
  show/{doc}: leitura pública, escrita só pelo músico.
- O `.matches('[^<>]*')` é defesa em profundidade do esc(). Acento, apóstrofo
  e & continuam válidos. Barra < e > na escrita. Um cliente com HTML antigo
  recebe permission-denied ao digitar esses caracteres.
- Índices confirmados em console (29/11/2026) e exercitados em produção:
  pedidos (aparelho + status + show + arquivado), pedidos (show + arquivado),
  apoios coleção-grupo (show + arquivado). Não criar índice.
  O filtro por requesterKey em pedir() é em memória justamente para não exigir
  índice novo.
- Browser key: restrita a guilhermebulla.github.io/*. Restrição de API: 4 APIs.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com,
  bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade existem só no navegador. As Rules não contam
  pedidos nem comparam músicas. Não trate como proteção real.
- Delete de pedidos e de apoios exige ehMusico(): o reset de dados de teste só
  roda no console da MESA, logado. Na pedidos.html dá permission-denied.
  Comando em DEV.md.

## 12. Decisões fechadas
- Sem drag & drop. Reordenação por ▲▼. Remoção só pela lixeira, com confirmação.
- Sem confirmação antes do pedido.
- Rodízio por show. A fila encerra entre shows.
- Duplicidade: mesma música + mesmo nome + mesmo show, bloqueada mesmo após
  tocada ou pulada. A chave não usa songId.
- Apoio: só em pedido pendente. Um por nome normalizado por pedido por show.
  Toggle. Não conta no limite. Desempata só dentro do mesmo nível de rodízio.
  A ordem manual vence sempre.
- Autoapoio bloqueado: o card do próprio pedido mostra o coração como leitura.
- Identidade do convidado = aparelho + nome. Contador, barra de posição e
  limite usam a mesma regra e por isso não divergem. Devolver não confere o
  limite.
- Trocar o nome reinicia a contagem do aparelho. Aceito como dissuasão.
- Selo "VOCÊ" continua por nome, não por aparelho.
- Login só e-mail/senha. Sem PIN, sem Google, sem GitHub, sem anônimo.
- "Já rolaram" público, com nomes. Coração sem texto, estado em aria-pressed.
- Fita diagonal "Now" no card 1, nos moldes do selo VOCÊ. "Próxima" foi testado
  e revertido.
- Cards compactos com chevron como botão permanente da linha 2 em diante, em
  3 linhas truncadas. Altura igual para todos.
- Lixeira na linha de ação, à direita de Pular e Tocada. Não volta para o canto
  superior direito: esse é o território fixo do expandir.
- Coluna da direita do card tintada de dourado 5%, com divisória. Vale nos três
  estados (expandido, recolhido e Now).
- Shows anteriores só leitura.
- Nome em pílula clicável, com × de apagar ao lado. Blur e pointerdown vazios
  cancelam e preservam.
- Chip mostra o primeiro nome; o completo vive em title e aria-label.
- Tagline "Peça a sua" só existe com nome confirmado, e é filha do .nome-slot.
- Contador em parênteses ao lado da tagline. No encolhido, vai para a direita.
- Busca oculta enquanto não houver nome confirmado.
- Canal único de mensagem da busca: #resultado-status.
- Limite recalculado a cada leitura (noLimite). Sem flag global.
- Explicação da ordem em painel "?" sob demanda, no fluxo, sem timer, fora do h2.
- Filtro da mesa em lupa sob demanda, campo sticky abaixo do cabeçalho, × sempre
  visível e desabilitado quando vazio.
- COM filtro ativo, o card "Now" é escondido. Sem filtro, nada é escondido.
  (Revoga a decisão anterior de 30/11: o teclado do iPhone ocupa metade da tela.)
- Apoiadores em painel fixo, sem cronômetro, com todos os nomes, fonte aumentada,
  fechando por × ou toque fora. Título "Apoiaram <dono> (N)".
- Barra de posição por aparelho + nome no rodapé do convidado.
- Arquivamento grava 'encerrada' nos pendentes e é idempotente.
- Sem ?v=N. Versão declarada dentro de cada arquivo.
- Travas liberadas no finally, com rede de 4 s. Duas travas independentes.
- Desfazer em Tocada e Pular, por restauração real, com janela de 8 s.
- Sessão caída não recarrega a página.
- Rodapé sem dado manual: document.lastModified + versões lidas do CSS e do JS.
- Busca do convidado bloqueia a escolha quando o limite aparelho + nome está
  atingido. Consequência aceita: quem está no limite não cai no fluxo de apoio
  pela busca; o coração na fila pública continua livre.
- Cancelar o próprio pedido está fora: delete não carrega payload e a Rule não
  distingue o dono. Exigiria login anônimo.
- Swipe no card no padrão Mail (revelar ação, não apagar direto): APROVADO como
  pendência pós-Fase 2. Não construir antes de a Fase 2 fechar.

## 13. Pendências (ordem de trabalho)
1. Fase 2 do roteiro: mesa. Validadas 2.1 a 2.17. Falta revalidar 2.18 no
   aparelho. Ver §13.5.
2. Fase 3 (dois aparelhos): pedido cruzado, bipe, tocada refletindo no convidado,
   "Juntos somos mais!".
3. Fase 4 (laboratório): encerrar show, incluindo o índice em show/{numero} e a
   repetição após falha. Só existe teste de laboratório.
4. Cabeçalho no iOS com o teclado aberto desaparece. Testar em Android antes de
   escrever CSS novo. A hipótese do backdrop-filter caiu — ver §2.
5. Swipe no card (padrão Mail), só depois da Fase 2 fechada.
6. Três confirm() nativos (remover, sair da mesa, novo show). Bloqueiam a
   thread, não são estilizáveis e no iOS exibem o domínio. Melhoria não
   aprovada.
7. Migração do apoio para aparelho: NÃO FAZER. O delete do Firestore não carrega
   payload; com o ID sendo o aparelho, a Rule não consegue provar o dono e o
   toggle do convidado morre. Só faria sentido com login anônimo.

## 13.5 Roteiro de validação — mesa (Fase 2)
Placar em 01/12/2026, app.css v42 · fila.js v7.
Evidência: 2.1 a 2.17 foram aceitos por palavra do dono, SEM print de rodapé.
A prova de build desses itens é tirada uma única vez na abertura da Fase 3
(item 3.0). Print sem a linha do rodapé visível não prova versão.

CONCLUÍDOS
2.1 Login. Só o e-mail do músico entra. Senha errada mostra "E-mail ou senha
    incorretos." (a mensagem genérica é a correta: o SDK devolve
    auth/invalid-credential). O ramo "Conta sem permissão." NÃO é testável: só
    existe uma conta no projeto. Risco aceito, coberto por leitura de código e
    por ehMusico() nas Rules.
2.2 Título da fila. "Fila · N" à esquerda, "show N" na borda direita.
2.3 Card 1 "Now". Fita diagonal, número no eixo, ▼ presente e funcional.
2.4 Cards 2+ compactos. 3 linhas, setas ao lado do número, chevron no rail.
    Expandir não transforma mais o canto em lixeira.
2.5 Filtro sem resultado. Só o aviso "Nenhum pedido corresponde ao filtro".
2.6 Filtro por nome. Só o card da pessoa; numeração não renumera.
2.7 Contagem com filtro. O título mantém o total, não os visíveis.
2.8 Lupa, campo sticky e ×. Abre rolando até o topo, 16px sem zoom no iOS,
    × acende com texto e apaga. Com filtro ativo o "Now" sai.
2.9 Apoiadores. Painel fixo com todos os nomes, título com o dono, fecha no ×
    e no toque fora, segundo toque no coração fecha.
2.10 Travas do ▲▼. Card a 60% e sem resposta até o commit terminar.
2.11 Tocada → Desfazer. Restaura a ordem manual e a música NÃO aparece em
     "Já rolaram".

CONCLUÍDOS EM 01/12/2026 (aceitos por palavra do dono, sem print — ver 3.0)
2.12 Pular. Mesmo fluxo do 2.11; no histórico o título sai riscado.
2.13 Devolver à fila. Botão ocupado até concluir; dois "Devolver" de músicas
     diferentes são independentes; durante a devolução, ▲ na fila funciona.
     Se um bloquear o outro, as travas voltaram a ser acopladas.
2.14 Lixeira. Confirmação nativa, card some, apoios apagados. Alvo na linha
     de ação, ao lado de Tocada.
2.15 Shows anteriores. Acordeão de dois níveis; botão ativo preenchido de
     dourado; dois setlists abertos ao mesmo tempo; paginação independente.
2.16 Zona de perigo. Borda, título e botão em vermelho, separados de "Sair".
2.17 Sair da mesa. Confirmação, volta ao login; a fila continua no ar.
PENDENTE — ÚNICO BLOQUEIO DA FASE 2
2.18 Sessão caída. Com o painel aberto, derrubar a sessão (ver 3.0 para o
     método confiável). Esperado: volta ao login SEM recarregar, com "Sessão
     encerrada… a fila continua no ar". Re-login: "Carregando a fila…" e a
     fila volta sozinha, sem F5 e sem "Erro ao carregar a fila".
     Correção em 72f7615e (painelAberto nas guardas de erro, pararAssinaturas
     no ramo de queda, reassinatura em abrirPainel). Não revalidado.

CONCLUÍDO ANTES (convidado)
Fase 0 e itens 1.1 a 1.16 fechados em 30/11/2026 com print de rodapé.
Regra: print sem a linha do rodapé visível não prova versão. Teste com estado
salvo (nome já gravado), não só em aba anônima.

## 14. Dívida técnica
- A mesa tem dois h1 (um em #tela-pin, um em #painel). hidden remove o nó da
  árvore de acessibilidade, então só um está exposto. Não é defeito.
- songId é o índice do repertorio.json: reordenar o arquivo desloca a
  referência de pedidos antigos.
- Contraste do --danger (~4:1 sobre #0f0f0f) em texto de 0.8rem, agravado em
  .zona-perigo e .zona-titulo. Atende WCAG AA para texto normal por margem
  estreita; não atende AAA.
- "Já rolaram" e "Shows anteriores" ocupam altura mesmo vazios na mesa
  (.vazio com padding 24px).
- Sem persistência offline do Firestore na mesa.
- Devolver à fila com 32 px de altura. Atende o mínimo AA de 24 px e fica
  abaixo dos 44 px de conforto de toque. Aceito pelo dono em 28/11/2026.
- O × de apagar nome tem 28px. Passa o mínimo AA de 24px e fica abaixo dos 44px
  de conforto. Aceito em 30/11.
- devolvendo é declarado depois de renderHist, que o referencia. Funciona
  porque renderHist só roda em callback assíncrono. Frágil na leitura.
- latência de propagação: o contador do convidado só muda quando o snapshot
  chega. Não é defeito; não corrigir com otimização especulativa.
- .me-tag só existe estilizado como ".musica.eu .me-tag". Se a classe aparecer
  fora desse contexto, o div vira texto solto no fluxo. Hoje há um único uso.
- span.apoio-count e span.agora-tag precisam do prefixo "span" (0,1,1). Sem ele,
  .musica span / .pedido span vencem por vir depois. Ver §2.1.
- Todo :hover com fundo precisa viver em @media (hover: hover) and
  (pointer: fine). Restam .btn-sec, .nome-limpar, .info-btn, .musica[data-idx]
  e .toast-acao fora da media query — verificados como inofensivos até aqui,
  mas a regra vale para todos.
- (removido no v42) `encerrarShow()` não usa mais `.hidden` no btn-busca-limpar.
- (removido no v42) `.pedido.compacto > button.lixeira` foi apagada do app.css
  junto com `.pedido.compacto .q-info { padding-right: 0 }`.
- O console do navegador é a via de limpeza de dados de teste. Comandos em
  DEV.md.
- app.css continua sem newline no fim.

## 15. Limites de leitura por URL
Hipótese, não garantia: a leitura por URL corta a partir de ~12 KB.
Truncam: repertorio.js (48 KB), index.html (31 KB), repertorio.css (21 KB),
index.css (21 KB), repertorio.html (14 KB), pedidos.html (13 KB+), mesa.html,
script.js (13 KB), SITE.md, repertorio.json (209 KB, não testado).
Leem inteiros: app.css, base.css, conecte-se.css, conecte-se.html, fila.js,
"Rules do Firestore.md".
Regra: .txt do dono é a fonte preferencial, desde que exportado após o commit.

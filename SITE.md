# SITE.md — estado técnico do repositório BullaAcoustic
Base: commit 2cfdcd96 · 01/12/2026 22:51 UTC · app.css v49 · fila.js v7
Repo: guilhermebulla/guilhermebulla.github.io (main = site publicado)
Este arquivo descreve só o código. Negócio, carreira e posicionamento: base 5.6.
Se o código divergir daqui, o código vence. Corrija este arquivo.
Redação: Simplified Technical English. Termos técnicos ficam literais.

## 1. Regras de leitura
- Confirme o HEAD no endpoint commits/{sha}. Leia os arquivos pinados nesse SHA.
- Não leia por branch. A listagem commits?per_page=5 pode vir defasada mesmo com
  SHA mais novo já existindo. Em 01/12 ela devolveu dfa7854 como topo quando
  fd4fe31 já era HEAD. Use commits/{sha}, não a listagem.
- Ordem de fonte: .txt enviado pelo dono, depois leitura pinada.
- O .txt só é fonte se foi exportado DEPOIS do commit. Exportar primeiro,
  commitar depois, declarar o SHA na mensagem.
- Grave o ANTES literal e o DEPOIS. Altere só o que foi pedido.
- Conte ocorrências de let, function, id e listener antes de propor.
  Duplicata de let no mesmo escopo é SyntaxError e derruba o script.
- Ao entregar um DEPOIS, confira cada variável referenciada contra o escopo real
  da função. Um identificador inexistente só estoura quando o caminho é
  percorrido. Em 30/11, `!editing` no lugar de `!editando` derrubou a tela
  inteira para todo convidado com nome salvo, e passou em aba anônima.
- Um identificador que não existe no DOM também derruba o script no ponto em que
  é lido — e tudo o que vem depois dele no arquivo deixa de ser registrado. Em
  01/12, um <div id="modal-show"> colado no HTML errado fez
  document.getElementById('modal-show') devolver null em mesa.html: o
  addEventListener lançou TypeError e o listener de scroll nunca foi
  registrado. Sintoma visível: o cabeçalho parou de encolher. Sintoma
  invisível: todo toast() da mesa passou a estourar ReferenceError, porque
  apoiosAbertoId e toastTimer ficavam em TDZ. Ao mover markup entre telas,
  confira cada id citado no script da tela de destino.
- Erro em produção: peça a saída do F12. Print antigo não prova o estado atual.
- O dono faz os commits. A IA não escreve no repo.
- Bump de versão entra SEMPRE no mesmo commit da mudança de CSS.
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
- EXCEÇÃO DECLARADA: Great Vibes (script), carregada SÓ em mesa.html, usada
  exclusivamente em .logo sup.dev. Não existe em pedidos.html de propósito: a
  diferença de fonte entre as duas telas é o sinal de que se está na mesa.
  Não propague para outras páginas sem decisão do dono.
- Só app.css define --warn #F59E0B e --danger #CE3A4E.
- --danger é BORDÔ DE ALERTA, não vermelho puro. Escolha medida: #DC2626 dava
  3,98:1 sobre #0f0f0f; #CE3A4E dá os mesmos 3,98:1 com o matiz deslocado para
  o vinho. Um bordô real (#8B1A2B) cairia para ~2,3:1 e mataria o alerta. Não
  escureça sem medir. Consumidores do token: 12 seletores (.erro, .erro-pin,
  .toast.erro, lixeira ×3, .zona-perigo, .zona-titulo, .btn-perigo ×2,
  .busca-limpar ×2, .nome-limpar, .toast-x:hover).
- Os rgba de hover da lixeira e do .btn-perigo usam rgba(206,58,78,.12), que é
  o --danger novo em alfa. Ao mudar o token, mude os três literais junto.
- Tinta do rail do card da mesa: rgba(212,168,83,.05) com divisória
  rgba(212,168,83,.28). É o --gold com alfa, mecanismo do --gold-soft.
- Textura do cabeçalho expandido: trama diagonal de 1px a cada 8px em --gold a
  4%, sob gradiente vertical de 7% e três VÉUS na cor da página (#0f0f0f a 100%
  na borda, 0 depois de 18-22px). Não é mask: mask no .app-header zeraria o
  ::before do halo e o ::after do fio dourado, que vivem fora da caixa do
  elemento. Véu em background-image não recorta nada.
- base.css aplica header { position: fixed }. .app-header do app.css sobrescreve
  com position: sticky. O cabeçalho de pedidos.html é filho direto de body; o da
  mesa fica em main > #painel. Funciona nos dois.
- .app-header NÃO usa backdrop-filter. O filtro foi removido em 30/11 e a
  hipótese caiu: sem ele o cabeçalho continua sumindo com o teclado no iOS. A
  causa é a viewport visual do WebKit. Não reintroduza.
- Estética: essencial bem executado. Sóbrio, premium. Sem emoji em rótulo.
- Canal canônico: https://youtube.com/MrGuilhermeBulla
- Favicon: SVG em data URI nas cinco páginas.

### 2.1 Armadilhas de cascata confirmadas
- `.musica span, .pedido span, .hist span` é (0,1,1). Qualquer seletor de classe
  simples (0,1,0) perde, inclusive vindo depois. Por isso existem
  `span.agora-tag` e `span.apoio-count`: o prefixo de tag iguala a
  especificidade e a ordem resolve. Sem ele, a fita NOW renderiza cinza em
  .85rem.
- `button:hover` global (0,1,1) vencia `.chev-btn` (0,1,0) e pintava de dourado
  sólido o botão que subia para o lugar do dedo no iOS. Todo `:hover` com fundo
  vive dentro de `@media (hover: hover) and (pointer: fine)`. O feedback de
  toque é `:active`, que morre quando o dedo sai.
- `display` herdado cruza estados. Quando `.app-header.encolhido .nome-slot`
  deixou de herdar `display: flex` (porque `.nome-slot` virou grid), a faixa de
  24px desmontou. Estado novo que muda o display do pai precisa declarar o
  próprio display explicitamente.
- Regra: ao declarar estilo em elemento que também é `span` dentro de card, use
  prefixo de tag. Ao declarar hover com fundo, use media query de cursor. Ao
  sobrescrever layout de um estado, declare `display` nele.

## 3. Cache e versão
- app.css e fila.js carregam SEM parâmetro de versão. Não reintroduza ?v=N.
- Cada arquivo declara a própria versão: --build-app-css no app.css (atual v49)
  e BullaFila.versao no fila.js (atual v7).
- Não existe bust para .html. O Pages serve HTML com cache curto.
- Rodapé das duas telas: lê document.lastModified, --build-app-css e
  BullaFila.versao. Formato: "html DD/MM, HH:MM · app.css vN · fila.js vN".
- ATENÇÃO: a data do rodapé é a data de MODIFICAÇÃO DO ARQUIVO servida pelo
  Pages, ou seja, horário de deploy, não da sessão. Não a use como prova de
  "build de agora" em diagnóstico de cache; use a versão do CSS e do JS.
- app.css continua sem newline no fim.

### 3.1 Procedimento de cache por plataforma
- Desktop: hard refresh (Ctrl+Shift+R / Cmd+Shift+R). Confira o rodapé.
- iOS/Safari, nesta ordem:
  1. Abrir a página em ABA PRIVADA (não herda cache da aba normal).
  2. Privada mostra versão nova → é cache puro:
     Ajustes → Safari → Avançado → Dados de sites → Remover tudo
     (ou apagar só guilhermebulla.github.io).
  3. Privada mostra versão velha → deploy atrasado, não o aparelho. Espere.
- Android/Chrome: Configurações do site → Armazenamento → Limpar e recarregar.
- Regra: print sem a linha do rodapé visível não prova versão.

## 4. Arquivos
- index.html + index.css + script.js (módulos init*).
- repertorio.html + repertorio.css + repertorio.js. Consome repertorio.json.
- conecte-se.html + conecte-se.css. Tokens locais. Primeiro botão abre
  pedidos.html.
- pedidos.html (convidado): base.css, app.css, fila.js.
- mesa.html (músico): base.css, app.css, fila.js, Great Vibes.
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
  pulada.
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
  aquele apoio. Risco aceito.
- CONSEQUÊNCIA DE PROJETO: como o create usa keys().hasOnly([...]), um campo novo
  (ex.: viaPedido) faria o Firestore NEGAR a escrita até as Rules serem
  republicadas. Por isso a distinção "pedido que virou apoio" vive no
  localStorage do convidado, não no documento. Ver §9.

## 8. Normalização (normalizar, fila.js)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, colapsa espaços.
Usada em busca, selo "VOCÊ", duplicidade, requesterKey, ID do apoio, filtro
da fila da mesa e na identidade do convidado (chaveNomeAtual).

## 9. pedidos.html (convidado)
- Ordem do DOM: header.app-header → #toast → #pos-bar → main → footer.
- Boot: const db = BullaFila.db. Se faltar, injeta aviso .erro-pin e lança
  erro. Depois normalizar e esc do BullaFila.
- Nós do DOM em consts no topo: campoNome, btnNome, btnNomeLimpar, formNome,
  btnNomeOk, busca, resultadoStatus, resultado, contadorPedidos, nomeSlot.
- Cabeçalho: h1 logo + .nome-slot (id="nome-slot").
- .nome-slot é GRADE de três colunas: minmax(0,1fr) auto minmax(0,1fr).
  .tagline na coluna 1 com justify-self: start; .topo-nome na coluna 2
  centralizado; .nome-lado na coluna 3 com justify-self: end; .nome-inline
  ocupa 1 / -1. As laterais têm sempre a mesma largura, então o chip fica no
  eixo exato do logo e NÃO se move quando o contador muda de largura
  ("(1 de 3)" vs "(4 — acima do limite)"). Com flex + space-between o centro
  andaria junto com o contador.
- .nome-lado (span) agrupa × e #contador-pedidos. Sem o wrapper, cada um seria
  um item da grade e o contador cairia na coluna 1.
- ORDEM NO DOM importa: tagline → chip → .nome-lado → form. O flex do estado
  encolhido respeita a ordem do código.
- A tagline "Peça a sua" é FILHA do slot e só existe com nome (.pronto).
- Encolhe quando window.scrollY > 8 (era 40). Uma guarda de estado evita
  trabalho a cada pixel.
- No encolhido, .nome-slot declara display: flex explicitamente (a grade do
  expandido desmontaria a faixa de 24px) e distribui com space-between: chip à
  esquerda, contador à direita.
- Estado do slot em classe (.pronto), não em :has().
- Chip (#btn-nome): mostra SÓ o primeiro nome. title e aria-label com o nome
  completo. 24px de altura, max-width min(50vw, 220px).
- Nome: três estados, um visível por vez.
  - Sem nome salvo: #form-nome visível (input #nome com placeholder
    "Informe seu nome para pedir" + ✓ #btn-nome-ok). ✓ desabilitado.
  - Com nome salvo: #btn-nome e #btn-nome-limpar visíveis, form oculto.
  - Editando: só o form, campo vazio, ✓ desabilitado.
  - Tocar na pílula abre a edição. Tocar no × APAGA o nome.
  - Confirmar: ✓/Enter chama confirmarNome(true). Blur e pointerdown fora do
    form chamam confirmarNome(false), que nunca apaga.
  - O pointerdown no documento existe porque no iOS tocar em área inerte não
    dispara blur.
  - Digitar chama só atualizarContador(). Não re-renderiza a fila.
- Busca oculta sem nome.
- Identidade: chaveNomeAtual() devolve normalizar(localStorage.bullaNome).
  meusNaFila() conta filaPublica com aparelho === APARELHO E
  requesterKey === chave.
- Contador (#contador-pedidos, span, aria-live polite): dentro de .nome-lado.
  "(X de 3)". Quando X > 3: "(X — acima do limite)". Classe .cheio em warn.
  .contador-pedidos:empty sai do fluxo.
- Limite: 3 pendentes por aparelho + nome, por show, validado no navegador.
- noLimite() recalcula na hora. A flag global limiteAtingido foi removida.
- Busca: todos os termos precisam bater, máximo 20 resultados, ignora acento e
  caixa. Canal ÚNICO de mensagem em #resultado-status.
- Ajuda da ordem: .fila-cabecalho > .fila-cabecalho-topo com <h2>Fila agora</h2>
  + #fila-count + #btn-ajuda-fila (.info-btn) como IRMÃO do h2. Abre
  #ajuda-fila no fluxo, fecha ao tocar fora. Sem timer.
- Ordem de checagem ao escolher música:
  1. Mesma música do mesmo nome no show: "Você já pediu esta música".
  2. Mesma música pendente de outra pessoa: vira apoio.
  3. Limite do aparelho + nome: aviso.
  4. Grava o pedido com aparelho.
- "Juntos somos mais!": ao virar apoio, marca o pedido em localStorage e o
  toast informa nome do dono e posição:
  "Juntos somos mais! Seu pedido se juntou ao de <nome> — essa música está em
  Nº na fila." (ou "— ela já está na fila." quando a posição é desconhecida).
- Apoio (coração): exige nome. Clicar registra; clicar de novo retira.
  Estado em aria-pressed. Não conta no limite.
- No card do PRÓPRIO pedido o coração é LEITURA: span.apoio-count. alternarApoio
  recusa o autoapoio.
- Glifo com U+FE0E. Vazado (U+2661) sem apoio; preenchido (U+2665) com apoio.
- Fila pública: show atual, status fila, arquivado false.
  Card div.musica com data-card=id.
- Selo "VOCÊ": fita diagonal (.me-tag) em DOIS contextos agora:
  .musica.eu .me-tag (pedido do próprio convidado) e .musica.junta .me-tag
  (pedido que ele fez e virou apoio). A fita é a mesma; o TINTE dourado
  (background --gold-soft e border-left) é só do .eu. Pintar o card da outra
  pessoa de dourado contradiria o nome impresso nele.
- Pedido que virou apoio: marca em localStorage, chave bullaJuntas, formato
  { "<show>": ["idPedido", ...] }. Lida por lerJuntas() no snapshot de
  show/atual, escrita por marcarJunta(). Custo aceito: limpar dados de sites
  apaga a fita, não o apoio.
- .musica > .lado .pede usa max-width 28vw com ellipsis.
- Guarda de re-render: compara o HTML com dataset.html antes de escrever.
- Barra de posição (#pos-bar): fixa no rodapé. "Suas músicas" = pedido próprio
  (aparelho + nome) OU apoio registrado — um pedido que virou apoio é, na
  essência, um pedido, e o convidado quer saber onde a música está. Mostra
  "Nº · título · +K · Ver"; o título ganha ♥ quando a música é apoiada e não
  própria. aria-label distingue "Ir para o seu pedido" de "Ir para a música que
  você apoiou". O CONTADOR não muda: o limite continua contando só pedido
  próprio.
  Tocar rola até o card e aplica .destacado por 1,6 s. body.tem-pos reserva
  padding e sobe o toast.
- "Já rolaram": tocadas e puladas do show atual. Teto de 10 com "Ver mais N de
  M", 10 em 10, no cliente.
- Erros: falha de apoio mostra toast; falha da fila mostra aviso no lugar da
  lista e esconde a barra de posição.
- Cabeçalho encolhe: atualizarCabecalho() com limiar 8px, chamada no load e no
  scroll. Sem a chamada no load, a restauração de rolagem abre a página já
  rolada sem disparar 'scroll' e o cabeçalho nasce transparente sobre a fila.

## 10. mesa.html (músico)
- Login e-mail/senha, persistência SESSION. Só o UID do músico entra.
- Boot: const db = BullaFila.db com a mesma guarda. Depois firebase.auth().
- onAuthStateChanged:
  UID do músico → abrirPainel().
  Outra conta → signOut e "Conta sem permissão.".
  Sessão caída com painel aberto → pararAssinaturas(), esconde o painel, volta
  ao login, limpa a senha, avisa e NÃO recarrega.
- Wake Lock: manterTelaAtiva() em abrirPainel() e no clique global.
- Cabeçalho (dois estados):
  - EXPANDIDO: fundo transparente, trama diagonal + gradiente quente, padding
    26px 0 12px. O véu da trama cobre os primeiros 22px, então o padding
    assimétrico existe para a marca viver na faixa iluminada.
  - ENCOLHIDO (scrollY > 8): fundo rgba(15,15,15,.97) sólido, padding 4px,
    logo 1.05rem, tagline oculta, véu de saída de 28px em duas camadas (dourada
    em 9% + preta a 97%). Um estado, quatro efeitos.
  - Véu dourado (.app-header::before, 28px, rgba(212,168,83,.09) até 45%): é o
    que separa a marca do conteúdo no expandido. A camada preta fica inerte ali
    (preto sobre #0f0f0f).
  - Fio dourado horizontal (.app-header::after, 1px, gradiente lateral).
- Logo: Bulla<span>Acoustic</span><sup class="dev">Dev</sup>. O "Dev" em Great
  Vibes, dourado, .7em. Marca a tela como mesa e não como pedidos.
- Tagline (#tagline-show) contém .tagline-texto (span) + .tagline-edit (lápis de
  24px). render() escreve em #tagline-texto, nunca no pai — o pai abriga o
  botão. Texto: showTitulo quando existe, senão "Mesa do músico · show N".
- Nomear o show: o lápis abre #modal-show em modo "nomear". salvarTituloShow()
  grava show/atual com set({ numero, titulo }, { merge: true }). A Rule de
  show/{doc} é allow write: if ehMusico(), sem validação de campos: nada a
  publicar no console.
- Aviso de pedido novo: avisarNovosPedidos() compara o Set de ids da fila com
  idsConhecidos. Na primeira carga do show não avisa. Emite dois bipes
  (880 e 1175 Hz) só se audioCtx.state === 'running', e vibra com
  navigator.vibrate quando existe (o Safari iOS NÃO implementa vibrate: no
  iPhone esse ramo é inerte por design do sistema).
- Aviso VISUAL de pedido novo (canal primário, independente de gesto):
  - #aviso-pedido: faixa fixa no topo, 6 s, mostra título + solicitante do
    pedido mais recente e "+N" quando vierem vários. Tocar fecha.
  - #aviso-borda: anel dourado pulsante em toda a borda da tela. NÃO tem
    cronômetro curto: só apaga quando os cards novos entram em vista
    (IntersectionObserver, threshold 0.6, TODOS os cards), com teto de 90 s.
    Aviso que some antes de ser visto é notificação perdida.
  - prefers-reduced-motion desliga o nome da animação e deixa o anel aceso
    parado.
- #som-aviso: ícone de mudo na linha da Fila, com margin-left: auto. Aparece
  enquanto audioCtx não está 'running' e some no primeiro toque na tela
  (atualizarIconeSom() após resume()).
- .fila-topo: h2 #fila-titulo + lupa (#btn-busca-fila) + #som-aviso.
  NÃO existe mais #fila-show: a identidade do show vive só na tagline.
### 10.1 Linha do título da fila
- O h2 carrega SÓ o que é da fila: "Fila" + contagem "· N" quando há pedidos.
  render() reescreve o innerHTML dele a cada snapshot: nenhum botão pode viver
  dentro do h2.
- A contagem é o TOTAL de pedidos, não o número de cards visíveis com filtro.
- A lupa fica FORA do h2.
- O ícone de som fica na borda direita e só aparece quando o áudio está mudo.
### 10.2 Filtro da fila
- Estrutura: #busca-fila-wrap (div, hidden) contém #busca-fila (input) e
  #btn-busca-limpar (botão ×). O hidden vive no WRAPPER, não no input.
- O wrapper é position: sticky; top: 28px; z-index: 101. O 101 é obrigatório:
  o véu do .app-header::before pinta 28px abaixo da borda do cabeçalho
  encolhido, e com 99 o véu escurecia o topo do campo.
- 28px = altura do cabeçalho ENCOLHIDO. Se o cabeçalho mudar de altura, ajuste
  os dois números juntos (este e o 8px do limiar de scroll).
- Input com font-size: 16px cravado, não 1rem: é o limiar abaixo do qual o
  Safari iOS dá zoom automático.
- #btn-busca-limpar: 44x44, círculo, background transparent, borda --border,
  glifo × em 1.35rem. Nasce disabled e fica visível o tempo todo.
- abrirFiltro(abrir): controla hidden do wrapper, aria-expanded e classe .ativo
  da lupa; ao abrir, scrollIntoView({block:'start'}) + focus({preventScroll}).
- blur do input: fecha o filtro SÓ se estiver vazio, com atraso de 180 ms.
- input: filtroFila = value, btnBuscaLimpar.disabled = !filtroFila,
  aplicarFiltroFila().
- aplicarFiltroFila(): filtra o DOM, não o array — filaAtual precisa manter os
  índices reais do ▲▼. Filtra pelo dado (title + artist + requester de
  filaAtual), nunca por textContent. Não renumera.
  .pedido[hidden] { display:none } é obrigatório — .pedido tem display:flex.
  COM filtro ativo, o card "Now" também é escondido.
  #fila-filtro-vazio aparece quando q && visiveis === 0.
- O filtro é limpo no "Iniciar novo show".
### 10.3 Card da fila — estrutura
Ordem no DOM: .q-col · .q-info · .card-lado.
- `.pedido` = flex, align-items: center, position: relative, padding 10px 12px.
- `.q-col` (44px): Card 1 (".agora") com fita NOW + número + ▼; cards 2+ com
  ▲ + número + ▼ empilhados. `.pedido.agora .q-col::before` reserva 44px para
  devolver a simetria do card sem ▲.
- Fita NOW: span.agora-tag, absoluta, top 11px, left -40px, width 112px,
  rotate(-45deg), fundo --gold, texto #141414. O recorte vem do overflow:hidden
  do .pedido.agora. O prefixo "span" é obrigatório.
- `.q-info` = coluna esticada (align-self: stretch; display: flex; column).
  Título no teto, ações na base via margin-top: auto em .acoes.
- `.acoes` (só no expandido): Pular (.btn-sec, flex 1) · Tocada (flex 1.4,
  primária) · lixeira (flex none, 44x44, círculo --danger, ícone 17px).
- `.card-lado`: coração no topo, expandir na base, space-between, tinta
  rgba(212,168,83,.05), divisória esquerda rgba(212,168,83,.28), border-radius
  0 8 8 0, margem negativa até a borda do card.
- Coração: expandido = botão .ver-apoios (44x44, borda --gold); recolhido =
  leitura, span.apoio-mini.
- Expandir: .chev-btn, 44x44, sempre no mesmo ponto, aria-expanded no BOTÃO.
  O card 1 não tem chevron.
- Card compacto (".compacto", linha 2 em diante): q-col em linha, 3 linhas
  truncadas, sem .acoes e sem lixeira. Altura igual para todos.
- Estado de expansão em `expandidos` (Set), limpo no novo show.
- Guarda de re-render em render(): compara com alvo.dataset.html e devolve o
  foco ao .chev-btn do mesmo data-id.
### 10.4 Painel de apoiadores
- "♥ N" chama toastApoiadores(nomes, dono, pedidoId). Nomes vêm de `apoiadores`;
  contagem de `apoios`.
- Painel FIXO, sem cronômetro: .toast.apoiadores, título ("Apoiou <dono>" ou
  "Apoiaram <dono> (N)") em .95rem e lista em 1.15rem separada por " · ".
- Fecha no × (.toast-x, 32x32) ou em toque fora. O listener de fora é
  foraApoiadores, com guarda de alvo.
- Segundo toque no MESMO coração fecha (apoiosAbertoId).
- toast() comum zera apoiosAbertoId e remove foraApoiadores.
### 10.5 Operações da fila
- ▲▼ grava `ordem` em lote (k = índice) para a fila inteira.
- Tocada/Pular: grava status, show, contouRodizio e finishedAt, apaga a ordem do
  concluído e ZERA a ordem manual dos demais pendentes.
- Desfazer: toast de 8 s, botão "Desfazer". Restaura status e ordem de todos os
  pendentes a partir da fotografia do pré-commit.
- Travas: `operandoFila` cobre ▲▼, Tocada, Pular e Remover; `operandoHist`
  cobre Devolver. Liberadas no finally, com rede de 4 s.
- `travados` (Set) aplica .travado (opacity .6, pointer-events none).
- Devolver à fila: o estado "ocupado" vive no Set `devolvendo`.
- "Já rolaram": tocadas e puladas do show atual, horário à direita e "Devolver
  à fila" abaixo. Teto de 10 com "Ver mais", 10 em 10.
- "Sair da mesa": confirmação e auth.signOut().
- Zona de perigo: .zona-perigo isola "Iniciar novo show", borda e título em
  --danger (bordô).
- encerrarShow(tituloNovo): guarda `arquivando`, desabilita o botão, troca o
  rótulo para "Encerrando…".
  Arquiva pedidos e apoios do show em lotes de até 450 via arquivarEmLotes().
  Apoios recebem { arquivado: true }. Pedidos em fila recebem
  { arquivado: true, status: 'encerrada' }; tocadas e puladas recebem só
  { arquivado: true }. O filtro arquivado !== true torna a operação idempotente.
  Depois grava show/{numero} com { numero, concluidas, pedidos, encerradoEm,
  titulo: showTitulo } e avança show/atual com { numero: N+1, titulo: tituloNovo
  || '' }.
  Depois limpa expandidos, reseta histMostrando para 10, zera filtroFila, limpa
  o input, aplica btn-busca-limpar.disabled = true e chama abrirFiltro(false).
  Falha: toast que declara a parcialidade e manda repetir. Repetir é seguro.
- Modal do show novo (#modal-show): DOIS MODOS no mesmo markup.
  - modo "encerrar": título "Encerrar o show e começar outro", botão
    "Encerrar e iniciar" com .btn-perigo, nota com o número do show atual e do
    próximo. Confirmar chama encerrarShow(titulo).
  - modo "nomear": título "Nomear este show", botão "Salvar" SEM .btn-perigo
    (salvar nome não é ação destrutiva; sem a classe o botão volta ao dourado de
    ação primária), campo pré-preenchido com showTitulo e selecionado.
    Confirmar chama salvarTituloShow(titulo).
  Fecha no Cancelar, no Esc, no toque no fundo (só no alvo exato) e no Enter do
  campo (que aciona o botão de confirmar).
  Estado em `modoModal`, um lugar só decide os textos.
- Shows anteriores: acordeão de dois níveis. O PRÓPRIO h2 é o botão-controle
  (#btn-shows-anteriores, .secao-toggle) com chevron que inverte por
  aria-expanded. Cada show é um .show-btn cujo rótulo é a data (dd/mm/aaaa, de
  encerradoEm) + "(X de Y)" e cai em "Show N" quando não há índice. O setlist
  abre logo abaixo, com fio vertical, e VÁRIOS podem ficar abertos. Botão ativo
  é preenchido de dourado. Não existe #lista-show.
- Lê o índice em show/{numero} ({ numero, concluidas, pedidos, encerradoEm }),
  decrescente; show/atual é ignorado por não ter numero sem tipo. Sem índice,
  cai na varredura legada.
- Dois níveis de paginação: 5 shows (SHOWS_POR_PAGINA) e 10 músicas por setlist
  (SETLIST_POR_PAGINA). Cache por show em setlists[], invalidado por
  showsCacheShow na virada.

## 11. Firebase
- Projeto: bulla-pedidos.
- Authentication: só e-mail/senha. Anônimo, Google e GitHub desativados.
  Só existe UMA conta no projeto. O ramo "conta sem permissão" não é testável
  sem criar uma segunda conta. A proteção real está no UID check do cliente +
  ehMusico() nas Rules.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada. CONFERIDO em
  01/12/2026 contra o repo pinado: o arquivo no repo e o console publicados
  estão idênticos. A alteração de 30/11 (.matches('[^<>]*')) JÁ ESTÁ no repo e
  no console. Não existe pendência de publicação de Rules.
  pedidos: leitura se arquivado == false ou músico; create com os 9 campos,
  aparelho opcional por aparelhoOk(), e .matches('[^<>]*') em title, artist,
  requester e requesterKey; update e delete com ehMusico() e SEM validação de
  campos. É isso que permite gravar 'encerrada', desfazer e renomear show.
  apoios: get liberado para documento inexistente, arquivado false ou músico;
  list com arquivado false ou músico; create validado, com .matches('[^<>]*')
  em requester e requesterKey; update só de arquivado pelo músico; delete pelo
  músico ou pelo convidado com pedido em fila.
  coleção-grupo apoios: leitura se arquivado false ou músico.
  show/{doc}: leitura pública, escrita só pelo músico.
- O .matches('[^<>]*') é defesa em profundidade do esc().
- Índices confirmados em console (29/11/2026) e exercitados em produção:
  pedidos (aparelho + status + show + arquivado), pedidos (show + arquivado),
  apoios coleção-grupo (show + arquivado). Não criar índice.
- Browser key: restrita a guilhermebulla.github.io/*. Restrição de API: 4 APIs.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com,
  bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade existem só no navegador. As Rules não contam
  pedidos nem comparam músicas.
- Delete de pedidos e de apoios exige ehMusico(): o reset de dados de teste só
  roda no console da MESA, logado. Comando em DEV.md.

## 12. Decisões fechadas
- Sem drag & drop. Reordenação por ▲▼. Remoção só pela lixeira, com confirmação.
- Sem confirmação antes do pedido.
- Rodízio por show. A fila encerra entre shows.
- Duplicidade: mesma música + mesmo nome + mesmo show, bloqueada mesmo após
  tocada ou pulada.
- Apoio: só em pedido pendente. Um por nome normalizado por pedido por show.
  Toggle. Não conta no limite. Desempata só dentro do mesmo nível de rodízio.
- Autoapoio bloqueado: o card do próprio pedido mostra o coração como leitura.
- Identidade do convidado = aparelho + nome. Contador, barra de posição e
  limite usam a mesma regra. Devolver não confere o limite.
- Trocar o nome reinicia a contagem do aparelho. Aceito como dissuasão.
- Selo "VOCÊ" continua por nome, não por aparelho.
- A fita "VOCÊ" também marca o pedido que virou apoio (.junta), mas SEM o tinte
  dourado do card: o card é de outra pessoa. A marca vive no localStorage
  (bullaJuntas), por show, porque a Rule de create de apoios não aceita campo
  novo. Custo aceito: limpar dados de sites apaga a fita, não o apoio.
- A barra de posição do convidado cobre pedido próprio E apoio registrado. O
  contador "(X de 3)" continua contando só pedido próprio.
- Login só e-mail/senha. Sem PIN, sem Google, sem GitHub, sem anônimo.
- "Já rolaram" público, com nomes. Coração sem texto, estado em aria-pressed.
- Fita diagonal "Now" no card 1. "Próxima" foi testado e revertido.
- Cards compactos com chevron como botão permanente da linha 2 em diante, em
  3 linhas truncadas.
- Lixeira na linha de ação, à direita de Pular e Tocada.
- Coluna da direita do card tintada de dourado 5%, com divisória.
- Shows anteriores só leitura.
- Nome em pílula clicável, com × de apagar ao lado.
- Chip mostra o primeiro nome; o completo vive em title e aria-label.
- Tagline "Peça a sua" só existe com nome confirmado, e é filha do .nome-slot.
- O .nome-slot é grade de três colunas: chip no centro exato do logo,
  independente da largura do contador.
- Busca oculta enquanto não houver nome confirmado.
- Canal único de mensagem da busca: #resultado-status.
- Limite recalculado a cada leitura (noLimite). Sem flag global.
- Explicação da ordem em painel "?" sob demanda, no fluxo, sem timer, fora do h2.
- Filtro da mesa em lupa sob demanda, campo sticky em top: 28px, z-index 101, ×
  sempre visível e desabilitado quando vazio.
- COM filtro ativo, o card "Now" é escondido.
- Apoiadores em painel fixo, sem cronômetro, com todos os nomes.
- Barra de posição no rodapé do convidado.
- Arquivamento grava 'encerrada' nos pendentes e é idempotente.
- Sem ?v=N. Versão declarada dentro de cada arquivo.
- Travas liberadas no finally, com rede de 4 s. Duas travas independentes.
- Desfazer em Tocada e Pular, por restauração real, com janela de 8 s.
- Sessão caída não recarrega a página.
- Rodapé sem dado manual: document.lastModified + versões lidas do CSS e do JS.
- Busca do convidado bloqueia a escolha quando o limite está atingido; o coração
  na fila pública continua livre.
- Cancelar o próprio pedido está fora: exigiria login anônimo.
- Cabeçalho em dois estados, comandados pela classe .encolhido (limiar 8px):
  expandido = transparente + trama + padding 26px; encolhido = fundo sólido,
  logo menor, tagline oculta, véu de saída.
- A identidade do show (nome ou número) vive SÓ na tagline do cabeçalho. Não
  existe #fila-show e não há repetição na linha da Fila.
- Nome do show é texto livre de 40 caracteres, gravado em show/atual.titulo e
  propagado para show/{numero}.titulo no encerramento. Vazio = cai no número.
- O show em curso pode ser nomeado ou renomeado pelo lápis da tagline
  (modal em modo "nomear"). Sem isso, o nome só existiria para o show seguinte.
- Aviso de pedido novo tem canal VISUAL primário (faixa de 6 s + borda pulsante
  até o card entrar em vista, teto 90 s). Vibração é inerte no Safari iOS e não
  é canal confiável.
- Ícone de som mudo (#som-aviso) na linha da Fila enquanto audioCtx não está
  'running'; some no primeiro toque.
- --danger é bordô (#CE3A4E), medido para manter 3,98:1 sobre #0f0f0f.
- Great Vibes só em mesa.html, só no "Dev" do logo. pedidos.html NÃO a carrega:
  a diferença de fonte é o sinal de tela.
- Swipe no card no padrão Mail (revelar ação, não apagar direto): APROVADO como
  pendência pós-Fase 2. Não construir antes da Fase 3.

## 13. Pendências (ordem de trabalho)
1. Fase 3 (dois aparelhos): pedido cruzado, bipe, tocada refletindo no convidado,
   "Juntos somos mais!", fita .junta no aparelho do convidado.
2. Fase 4 (laboratório): encerrar show, incluindo o índice em show/{numero} com
   titulo, a nomeação do novo show no modal e a repetição após falha.
3. Cabeçalho no iOS com o teclado aberto desaparece. Testar em Android antes de
   escrever CSS novo. A hipótese do backdrop-filter caiu — ver §2.
4. Swipe no card (padrão Mail), só depois da Fase 3.
5. Dois confirm() nativos restantes (remover da fila, sair da mesa). O terceiro
   foi substituído pelo #modal-show em 01/12. Bloqueiam a thread, não são
   estilizáveis e no iOS exibem o domínio.
6. Migração do apoio para aparelho: NÃO FAZER. O delete do Firestore não carrega
   payload; com o ID sendo o aparelho, a Rule não consegue provar o dono e o
   toggle do convidado morre.
7. Custo de composição do cabeçalho: 5 camadas de background-image num elemento
   sticky. Se o cabeçalho começar a tremer ao rolar no iPhone, reduza para 2
   camadas (só o véu do topo e a trama).
8. O lápis de renomear desaparece no encolhido, porque herda a visibilidade da
   tagline. Decisão pendente: aceitar (nomear é ação de abertura de show) ou
   mover o lápis para .fila-topo. Ver em show real antes de mexer.

## 13.5 Roteiro de validação
### Fase 2 — mesa: CONCLUÍDA em 01/12/2026
Evidência de build: prints de rodapé com app.css v42 · fila.js v7 (item 3.0) e
app.css v49 nas rodadas seguintes. Print sem a linha do rodapé visível não prova
versão.
CONCLUÍDOS
2.1 Login. Só o e-mail do músico entra. Senha errada mostra "E-mail ou senha
    incorretos." (mensagem genérica correta: o SDK devolve
    auth/invalid-credential). O ramo "Conta sem permissão" NÃO é testável: só
    existe uma conta no projeto.
2.2 Título da fila. "Fila · N" à esquerda; identidade do show na tagline.
2.3 Card 1 "Now". Fita diagonal, número no eixo, ▼ presente e funcional.
2.4 Cards 2+ compactos. 3 linhas, setas ao lado do número, chevron no rail.
2.5 Filtro sem resultado. Só o aviso "Nenhum pedido corresponde ao filtro".
2.6 Filtro por nome. Só o card da pessoa; numeração não renumera.
2.7 Contagem com filtro. O título mantém o total, não os visíveis.
2.8 Lupa, campo sticky e ×. 16px sem zoom no iOS, × acende com texto e apaga.
    Com filtro ativo o "Now" sai.
2.9 Apoiadores. Painel fixo com todos os nomes, título com o dono, fecha no ×
    e no toque fora, segundo toque no coração fecha.
2.10 Travas do ▲▼. Card a 60% e sem resposta até o commit terminar.
2.11 Tocada → Desfazer. Restaura a ordem manual; a música NÃO aparece em
     "Já rolaram".
2.12 Pular. Mesmo fluxo do 2.11; no histórico o título sai riscado.
2.13 Devolver à fila. Botão ocupado até concluir; dois "Devolver" independentes;
     durante a devolução, ▲ na fila funciona.
2.14 Lixeira. Confirmação nativa, card some, apoios apagados.
2.15 Shows anteriores. Acordeão de dois níveis; botão ativo preenchido de
     dourado; dois setlists abertos ao mesmo tempo; paginação independente.
2.16 Zona de perigo. Borda, título e botão em bordô, separados de "Sair".
2.17 Sair da mesa. Confirmação, volta ao login; a fila continua no ar.
2.18 Sessão caída. VALIDADO em 01/12/2026 pelo caminho confiável:
     firebase.auth().signOut() no console com o painel aberto. Método do modo
     avião é fraco: o token dura ~1 h e a sessão muitas vezes não cai.
     Resultado: volta ao login SEM recarregar, com "Sessão encerrada… a fila
     continua no ar"; re-login mostra "Carregando a fila…" e a fila volta
     sozinha. Fase 2 fechada.
CONCLUÍDO ANTES (convidado)
Fase 0 e itens 1.1 a 1.16 fechados em 30/11/2026 com print de rodapé.
Regra: teste com estado salvo (nome já gravado), não só em aba anônima.
### Fase 3 — dois aparelhos: status
3.1 Sessão caída (herdado da Fase 2). Concluído.
3.2 Pedido cruzado + bipe. Som OK; VIBRAÇÃO não existe no Safari iOS (o sistema
    não implementa navigator.vibrate). Não é bug. Aviso visual cobre o caso.
3.3 Tocada refletindo no convidado. Concluído.
3.4 "Juntos somos mais!". Concluído, com texto revisado.
3.5 Limite cruzado. Concluído.
3.6 Caracteres proibidos nas Rules. Concluído: repo e console conferem.
PENDENTE
3.7 Fita "VOCÊ" (.junta) no aparelho do convidado que virou apoio, incluindo o
    caso de limpar dados de sites (a fita some, o apoio permanece).

## 14. Dívida técnica
- A mesa tem dois h1 (um em #tela-pin, um em #painel). hidden remove o nó da
  árvore de acessibilidade, então só um está exposto.
- songId é o índice do repertorio.json: reordenar o arquivo desloca a
  referência de pedidos antigos.
- Contraste do --danger (~3,98:1 sobre #0f0f0f) em texto de 0.8rem, agravado em
  .zona-perigo e .zona-titulo. Atende WCAG AA por margem estreita; não atende
  AAA. Foi escolha de paleta, não descuido: bordô mais escuro reprovaria.
- "Já rolaram" e "Shows anteriores" ocupam altura mesmo vazios na mesa.
- Sem persistência offline do Firestore na mesa.
- Devolver à fila com 32 px de altura. Atende o mínimo AA de 24 px e fica abaixo
  dos 44 px de conforto de toque. Aceito em 28/11/2026.
- O × de apagar nome tem 28px. Idem.
- O lápis de renomear show tem 24px. Passa o mínimo AA e fica abaixo do conforto.
  Aceito em 01/12/2026. Some no encolhido.
- devolvendo é declarado depois de renderHist, que o referencia. Funciona porque
  renderHist só roda em callback assíncrono. Frágil na leitura.
- .me-tag deixou de ser exclusivo de .musica.eu e vale também para .musica.junta.
  Qualquer uso fora desses dois contextos vira texto solto no fluxo.
- span.apoio-count e span.agora-tag precisam do prefixo "span" (0,1,1).
- Todo :hover com fundo precisa viver em @media (hover: hover) and
  (pointer: fine). Restam .btn-sec, .nome-limpar, .info-btn, .musica[data-idx],
  .toast-acao, .tagline-edit e .nome-slot .topo-nome fora da media query —
  verificados como inofensivos, mas a regra vale para todos.
- .app-header acumula 5 camadas de background-image + 2 pseudo-elementos. Custo
  de composição em elemento sticky; ver Pendência 7.
- bullaJuntas é o primeiro dado do projeto que se perde ao limpar o navegador
  sem perder o dado correspondente no servidor. Aceito por design (a Rule de
  apoios não aceita campo novo).
- O console do navegador é a via de limpeza de dados de teste. Comandos em
  DEV.md.
- app.css continua sem newline no fim.

## 15. Limites de leitura por URL
Hipótese, não garantia: a leitura por URL corta a partir de ~12 KB.
Truncam: repertorio.js (48 KB), index.html (31 KB), repertorio.css (21 KB),
index.css (21 KB), repertorio.html (14 KB), pedidos.html (29 KB), mesa.html
(47 KB), script.js (13 KB), SITE.md (39 KB), repertorio.json (209 KB).
Leem inteiros: app.css, base.css, conecte-se.css, conecte-se.html, fila.js,
"Rules do Firestore.md".
Regra: .txt do dono é a fonte preferencial, desde que exportado após o commit.

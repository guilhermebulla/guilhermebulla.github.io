# SITE.md — estado técnico do repositório BullaAcoustic

Base: commit 052fab8 · 30/11/2026 11:25 UTC · Rules publicadas 381b5d0
Repo: guilhermebulla/guilhermebulla.github.io (main = site publicado)
Este arquivo descreve só o código. Negócio, carreira e posicionamento: base 5.4.
Se o código divergir daqui, o código vence. Corrija este arquivo.
Redação: Simplified Technical English. Termos técnicos ficam literais.

## 1. Regras de leitura
- Confirme o HEAD no endpoint commits/{sha}. Leia os arquivos pinados nesse SHA.
- Não leia por branch. A listagem commits?sha=main pode vir defasada.
- Ordem de fonte: .txt enviado pelo dono, depois leitura pinada.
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
- base.css aplica header { position: fixed }. .app-header do app.css
  sobrescreve com position: sticky. O cabeçalho de pedidos.html é filho direto
  de body; o da mesa fica em main > #painel. Funciona nos dois. Se falhar,
  suspeite primeiro desta diferença.
- Estética: essencial bem executado. Sóbrio, premium. Sem emoji em rótulo.
- Canal canônico: https://youtube.com/MrGuilhermeBulla
- Favicon: SVG em data URI nas cinco páginas.

## 3. Cache e versão
- app.css e fila.js carregam SEM parâmetro de versão. Não reintroduza ?v=N.
- Cada arquivo declara a própria versão: --build-app-css no app.css
  (atual v27) e BullaFila.versao no fila.js (atual v7, declarado; não lido).
- Não existe bust para .html. O Pages serve HTML com cache curto e o navegador
  guarda por cima.
- Hard refresh (Ctrl+Shift+R) é obrigatório depois de deploy e antes de show.
- Rodapé das duas telas: lê document.lastModified, --build-app-css e
  BullaFila.versao. Formato: "html DD/MM, HH:MM · app.css vN · fila.js vN".
  Nenhum dado manual. Data velha significa HTML do cache.
  O display omite o ano e não trata data inválida.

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
  aquele apoio. Risco aceito. Migrar para aparelho quebra o toggle — ver §13.4.

## 8. Normalização (normalizar, fila.js)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, colapsa espaços.
Usada em busca, selo "VOCÊ", duplicidade, requesterKey, ID do apoio, filtro
da fila da mesa e na identidade do convidado (chaveNomeAtual).
O limite conta por aparelho + nome. Ver §9.

## 9. pedidos.html (convidado)
- Ordem do DOM: header.app-header → #toast → #pos-bar → main → footer.
- Boot: const db = BullaFila.db. Se faltar, injeta aviso .erro-pin e lança
  erro. Depois normalizar e esc do BullaFila.
- Cabeçalho: h1 logo, tagline, bloco .nome-slot. Encolhe quando
  window.scrollY > 40: logo 1.05rem, tagline oculta, nome visível.
  Uma guarda de estado evita trabalho a cada pixel.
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
  #resultado-status, limpa #busca e #resultado. Um campo inerte pedindo nome,
  num lugar onde não se digita nome, é ruído. A instrução vive no placeholder
  do #nome.
- Identidade: chaveNomeAtual() devolve normalizar(localStorage.bullaNome).
  meusNaFila() conta filaPublica com aparelho === APARELHO E
  requesterKey === chave. Contador, barra de posição e limite usam a MESMA
  função, então não divergem.
- Contador: "Seus pedidos na fila: X de 3". Quando X > 3 (devolução não confere
  o limite): "X — acima do limite de 3". Classe .cheio em warn.
- Limite: 3 pendentes por aparelho + nome, por show, validado no navegador.
  Trocar o nome reinicia a contagem: os pedidos anteriores continuam na fila
  com o nome antigo e saem do contador e da barra. Aceito — o limite é
  dissuasão, não cadeado.
- noLimite() recalcula na hora. A flag global limiteAtingido foi removida:
  abria janela entre o snapshot que trazia o 4º pedido e a atualização do
  contador, e o convidado conseguia pesquisar acima do limite.
- Busca: todos os termos precisam bater, máximo 20 resultados, ignora acento
  e caixa. Anúncio por #resultado-status (aria-live polite).
- Ajuda da ordem: botão "?" (#btn-ajuda-fila, .info-btn) DENTRO do h2 de
  "Fila agora", com aria-expanded e aria-controls. Abre #ajuda-fila no fluxo,
  não flutuando — um popover sobre o card 1 cobriria a fila no celular.
  Fecha ao tocar fora. Sem timer: cronômetro pune quem lê devagar.
  Pendência de acessibilidade: mover o botão para fora do h2. Ver §13.5.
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
- Fila pública: show atual, status fila, arquivado false.
  Card div.musica com data-card=id. Selo "VOCÊ" por requesterKey — só o nome,
  de propósito: pedidos antigos sem aparelho perderiam o selo.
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
- Título da fila: "Fila · show N", mais " · X" quando há pedidos. O X é o total,
  não o número de cards visíveis com filtro ativo.
- Filtro da fila (#busca-fila): aplicaFiltroFila() marca card.hidden. Filtra
  pelo dado (title + artist + requester de filaAtual), nunca por textContent —
  .q-info contém os botões Tocada/Pular e o "♥ N".
  Não renumera: um card filtrado mantém o número real da fila.
  Filtra o DOM, não o array: filaAtual preserva os índices do ▲▼.
  .pedido[hidden] { display: none } no app.css é obrigatório — .pedido tem
  display:flex e vence o [hidden] da UA.
  O card 1 (.agora) nunca é escondido, mesmo quando não casa: o músico precisa
  ver o que está tocando enquanto procura outra pessoa.
  O filtro é limpo no "Iniciar novo show".
- Card 1: rótulo "Now" no lugar do ▲, destaque dourado, tipografia maior.
- Cards compactos: da linha 2 em diante nascem com .compacto, sem
  Tocada/Pular e sem lixeira. Tocar expande e recolhe. Estado em expandidos
  (Set), limpo no novo show. Chevron em .chev gira por [aria-expanded="true"].
- Teclado: Enter/Espaço expande e recolhe, com foco devolvido por data-id.
- Guarda de re-render em render(): compara com alvo.dataset.html e salva o
  .pedido focado antes de escrever. aplicarFiltroFila() roda ao fim.
- "♥ N" é botão .ver-apoios. Toast com até 5 nomes, "e mais N" ou
  "Nenhum apoio ainda.". Nomes vêm de apoiadores; apoios é a contagem.
- ▲▼ grava ordem em batch. Lixeira remove com confirmação e apaga os apoios do
  pedido (variável local apoiosDoPedido).
- Travas: dois estados separados. operandoFila cobre ▲▼, Tocada, Pular e
  Remover; operandoHist cobre Devolver. Liberadas no finally, com rede de 4 s.
  Não volte a 600 ms fixos, e não volte a um operando único — um bloqueava
  o outro.
- Devolver à fila: o estado "ocupado" vive no Set devolvendo, não no nó do
  botão. O botão nasce com .ocupado e disabled quando o id está no Set.
  renderHist relê o Set. Sem isso, um renderTudo no meio da operação recriava
  o botão e o feedback sumia.
- Concluir (Tocada ou Pular): grava status, show, contouRodizio e finishedAt,
  apaga ordem do concluído e zera a ordem manual dos demais pendentes.
- Desfazer: toast de 8 s, botão "Desfazer". Restaura status e ordem de todos os
  pendentes a partir da fotografia do pré-commit e apaga finishedAt e
  contouRodizio do concluído. É restauração real, não devolver à fila.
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
  #lista-show, expandidos, reseta histMostrando e limpa filtroFila + #busca-fila.
  Falha: toast que declara a parcialidade e manda repetir. Repetir é seguro.
- Shows anteriores: lê o índice em show/{numero}
  ({ numero, concluidas, pedidos, encerradoEm }), decrescente, rótulo
  "Show N · X concluída(s)". show/atual é ignorado por não ter numero.
  Sem índice, cai na varredura legada. Abre em modo leitura.
- Cabeçalho encolhe ao rolar, igual a pedidos.html.

## 11. Firebase
- Projeto: bulla-pedidos.
- Authentication: só e-mail/senha. Anônimo, Google e GitHub desativados.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada (381b5d0).
  pedidos: leitura se arquivado == false ou músico; create com os 9 campos e
  aparelho opcional por aparelhoOk(); update e delete com ehMusico() e SEM
  validação de campos. É isso que permite gravar 'encerrada' e desfazer.
  apoios: get liberado para documento inexistente, arquivado false ou músico;
  list com arquivado false ou músico; create validado; update só de arquivado
  pelo músico; delete pelo músico ou pelo convidado com pedido em fila.
  coleção-grupo apoios: leitura se arquivado false ou músico.
  show/{doc}: leitura pública, escrita só pelo músico.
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

## 12. Decisões fechadas
- Sem drag & drop. Reordenação por ▲▼. Remoção só pela lixeira, com confirmação.
- Sem confirmação antes do pedido.
- Rodízio por show. A fila encerra entre shows.
- Duplicidade: mesma música + mesmo nome + mesmo show, bloqueada mesmo após
  tocada ou pulada. A chave não usa songId.
- Apoio: só em pedido pendente. Um por nome normalizado por pedido por show.
  Toggle. Não conta no limite. Desempata só dentro do mesmo nível de rodízio.
  A ordem manual vence sempre.
- Identidade do convidado = aparelho + nome. Contador, barra de posição e
  limite usam a mesma regra e por isso não divergem. Devolver não confere o
  limite.
- Trocar o nome reinicia a contagem do aparelho. Aceito como dissuasão.
- Selo "VOCÊ" continua por nome, não por aparelho.
- Login só e-mail/senha. Sem PIN, sem Google, sem GitHub, sem anônimo.
- "Já rolaram" público, com nomes. Coração sem texto, estado em aria-pressed.
- Rótulo "Now" no card 1. "Próxima" foi testado e revertido.
- Cards compactos com chevron da linha 2. Shows anteriores só leitura.
- Nome em pílula clicável, com × de apagar ao lado. Blur e pointerdown vazios
  cancelam e preservam.
- Busca oculta enquanto não houver nome confirmado.
- Limite recalculado a cada leitura (noLimite). Sem flag global.
- Explicação da ordem em painel "?" sob demanda, no fluxo, sem timer.
- Barra de posição por aparelho + nome no rodapé do convidado.
- Arquivamento grava 'encerrada' nos pendentes e é idempotente.
- Sem ?v=N. Versão declarada dentro de cada arquivo.
- Travas liberadas no finally, com rede de 4 s. Duas travas independentes.
- Desfazer em Tocada e Pular, por restauração real, com janela de 8 s.
- Sessão caída não recarrega a página.
- Rodapé sem dado manual: document.lastModified + versões lidas do CSS e do JS.
- Filtro da mesa esconde cards sem renumerar e nunca esconde o card "Now".
  Limpo a cada novo show.
- Busca do convidado bloqueia a escolha quando o limite aparelho + nome está
  atingido. Consequência aceita: quem está no limite não cai no fluxo de apoio
  pela busca; o coração na fila pública continua livre.
- Cancelar o próprio pedido está fora: delete não carrega payload e a Rule não
  distingue o dono. Exigiria login anônimo.

## 13. Pendências (ordem de trabalho)
1. Retomar o roteiro de validação visual no item 1.9. Ver §13.5.
2. Mover o botão "?" para fora do h2 de "Fila agora". Hoje ele está DENTRO do
   h2, e o leitor de tela anuncia o título com um botão embutido. Movê-lo para
   irmão do h2, dentro de .fila-cabecalho, mantendo aria-expanded e
   aria-controls. O CSS .fila-cabecalho h2 já é flex, então o layout não muda.
   Aguarda decisão do dono.
3. Testar o arquivamento em show real, incluindo o índice em show/{numero} e a
   repetição após falha. Só existe teste de laboratório.
4. Migração do apoio para aparelho: NÃO FAZER. O delete do Firestore não carrega
   payload; com o ID sendo o aparelho, a Rule não consegue provar o dono e o
   toggle do convidado morre. Só faria sentido com login anônimo. Manter o nome
   como ID e o risco aceito.
5. Três confirm() nativos (remover, sair da mesa, novo show). Bloqueiam a
   thread, não são estilizáveis e no iOS exibem o domínio. Melhoria não
   aprovada.
6. Print de celular da versão atual continua sendo o único fechamento visual
   pendente. Ver §13.5.

## 13.5 Roteiro de validação visual — retomada em 1.9
Fase 0 (build) e 1.1–1.8 concluídas em 30/11/2026.
Achados dessas fases já corrigidos: busca oculta sem nome, × de apagar,
pointerdown para o blur no iOS, contador e barra por aparelho + nome,
limite recalculado na hora, painel "?".

Retomar em:
- 1.9 Busca: "djavan sina" exige os dois termos; "zzz" mostra Nada encontrado;
  1 caractere não mostra nada.
- 1.10 Card da fila pública: número, título, artista, nome à direita, coração
  abaixo. Nome longo corta com "…" sem empurrar o título.
- 1.11 Selo "VOCÊ": fundo dourado suave, borda esquerda dourada, selo vertical
  ao lado do número. Só no card do próprio nome.
- 1.12 Coração: alterna estado, toast correto, não desloca o layout.
- 1.13 Barra de posição: "Nº · título · Ver", "+K" com mais de um pedido,
  conteúdo não fica sob a barra (body.tem-pos), toast sobe para 84 px.
- 1.14 Tocar em "Ver": rola até o card e destaca por 1,6 s.
- 1.15 Toast com barra ativa: não fica atrás da barra.
- 1.16 "Já rolaram": "Ver mais N de M" com 11+ concluídas, soma 10 por toque.
- Fase 2 (mesa): 2.1 login até 2.18 sessão caída.
- Fase 3 (dois aparelhos): pedido cruzado, bipe, tocada refletindo no convidado,
  "Juntos somos mais!".
- Fase 4 (laboratório): "Iniciar novo show" com fila e concluídas; conferir
  índice em Shows anteriores e que o filtro da mesa foi limpo.

Regra: print sem a linha do rodapé visível não prova versão e não vale como
evidência. Teste com estado salvo (nome já gravado), não só em aba anônima.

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
- devolvendo é declarado depois de renderHist, que o referencia. Funciona
  porque renderHist só roda em callback assíncrono. Frágil na leitura.
- latência de propagação: o contador do convidado só muda quando o snapshot
  chega, então responder a uma ação da mesa pode levar alguns segundos em rede
  ruim. Não é defeito; não corrigir com otimização especulativa.
- resultadoStatus pode reaparecer com texto antigo logo após o nome ser
  trocado, porque atualizarNomeUI não limpa o parágrafo ao reexibir. Cosmético.
- app.css sem newline no fim. Espaços à direita em atualizarBarraPosicao() e no
  listener de #pos-bar.

## 15. Limites de leitura por URL
Hipótese, não garantia: a leitura por URL corta a partir de ~12 KB.
Truncam: repertorio.js (48 KB), index.html (31 KB), repertorio.css (21 KB),
index.css (21 KB), repertorio.html (14 KB), pedidos.html (13 KB+), mesa.html,
script.js (13 KB), SITE.md, repertorio.json (209 KB, não testado).
Leem inteiros: app.css, base.css, conecte-se.css, conecte-se.html, fila.js,
"Rules do Firestore.md".
Regra: .txt do dono é a fonte preferencial.
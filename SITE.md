# SITE.md: documento técnico vivo (BullaAcoustic)
Atualizado em 30/11/2026, com base em ff62bef (30/11/2026, 00:11 UTC), último commit de código.
Rules publicadas: "Rules do Firestore.md", versão do commit 381b5d0 (campo aparelho).
Site: https://guilhermebulla.github.io (GitHub Pages; repo raiz = site).
Este arquivo descreve o estado atual. Histórico fica no git.
Se o código divergir daqui, o código vence e este arquivo deve ser corrigido.
Restrições da chave e índices do Firebase Console não estão no repo: os índices foram confirmados por teste em console (ver 4.7).
As Rules publicadas são o conteúdo de "Rules do Firestore.md" na raiz.

## 1. Convenções de trabalho
- Antes de qualquer alteração: confirmar o HEAD pelo endpoint do commit (commits/{sha}), ler os arquivos pinados nesse SHA e declarar a base usada.
- A listagem commits?sha=main pode vir defasada. SHA citado pelo dono prevalece, com declaração.
- Ajustes: ANTES/DEPOIS com âncora exata. Alterar só o solicitado. ANTES sempre literal, nunca descrito em prosa.
- Varrer o arquivo por ocorrências antes de propor qualquer `let`, `function`, `id` ou listener novo. Duplicata de `let` no mesmo escopo é SyntaxError e derruba o script inteiro (ocorreu duas vezes).
- Erros: pedir saída do F12 antes de propor correção. Print só vale como prova do estado que ele mostra; print antigo não prova nada sobre o código atual.
- O dono faz os commits. A IA não tem escrita no repo.
- Chave de API, senha e UID: nunca transcrever de print. Conferir por Ctrl+F.
- Repo editor-repertorio é privado. Não buscar arquivos dele na árvore do site.
- Cache: app.css e fila.js são carregados SEM parâmetro de versão. Cada arquivo declara a própria versão internamente (--build-app-css no app.css, BullaFila.versao no fila.js) e o rodapé lê esses valores. Não existe bump manual e não se reintroduz ?v=N.
- Cache de HTML: NÃO existe bust para os .html. O Pages serve HTML com cache curto e o navegador guarda por cima. Depois de qualquer commit que altere mesa.html ou pedidos.html, hard refresh (Ctrl+Shift+R, ou F12 com "Disable cache") é obrigatório antes de testar e antes de show.
- Rodapé das duas telas: lê `document.lastModified` (data do HTML efetivamente carregado), `--build-app-css` e `BullaFila.versao`. Nenhum dado manual. Se o HTML vier do cache, a data exibida é a do cache — é assim que o rodapé denuncia HTML velho.
- Documentos vivos (este arquivo, base 5.x e contexto) são atualizados sob pedido do dono. O SHA do cabeçalho é sempre o do último commit de código.

## 2. Identidade visual (definida em base.css; não reinventar)
- Tema escuro: --bg #0f0f0f · --bg-elevated #171717 · --bg-card #1a1a1a
- --border #2a2a2a · --text #f5f5f5 · --text-muted #a3a3a3
- Dourado de ação: --gold #d4a853 · --gold-hover #b88d3e · --gold-soft rgba(212,168,83,.12)
- Fontes: Inter (corpo) e Playfair Display (títulos e logo)
- Estética: essencial bem executado. Sóbrio, premium. Sem emojis em rótulos de conteúdo.
- Exceções de cor em app.css: --warn #F59E0B e --danger #DC2626.
- base.css aplica `header { position: fixed }` globalmente; `.app-header` do app.css sobrescreve com `position: sticky`. O cabeçalho de pedidos.html é filho direto de body; o da mesa está dentro de main > #painel. Funciona nos dois; se um dia falhar, esta diferença estrutural é a primeira suspeita.
- URL canônica do canal: https://youtube.com/MrGuilhermeBulla (sem /user/).
- Favicon: SVG embutido (data URI) em todas as páginas.

## 3. Arquitetura de arquivos
- index.html + index.css + script.js (módulos init*).
- repertorio.html + repertorio.css + repertorio.js. Consome repertorio.json.
- conecte-se.html + conecte-se.css. Tokens locais (unificação com base.css é fase futura, com teste visual). O 1º botão aponta para pedidos.html.
- pedidos.html (convidado): base.css, app.css, fila.js. Sem parâmetro de versão — ver 1.
- mesa.html (músico): base.css, app.css, fila.js. Sem parâmetro de versão — ver 1.
- base.css: estilos compartilhados (header, section, footer, container).
- app.css: estilos exclusivos de pedidos.html e mesa.html. Carregado após base.css. Rodapé sem !important: aceita a cascata. Versão atual: --build-app-css: v25.
- fila.js: módulo único das duas telas. Exporta `window.BullaFila = { ordenarFila(todos, showAtual, apoios), normalizar(s), esc(s), db, versao }`. Versão atual: v7.
  - `db` é a instância Firestore já inicializada; a config e o `firebase.initializeApp` vivem aqui e em nenhum HTML. As duas telas fazem `const db = BullaFila.db` e abortam com mensagem visível se `db` estiver ausente (proteção contra HTML novo + fila.js antigo em cache).
  - Nenhuma das duas telas redeclara normalizar, esc ou a config.
  - Filtra status === 'fila' && show === showAtual; o rodízio conta tocada, pulada e contouRodizio.
- repertorio.json: fonte única do repertório (~1.329 músicas). Campos: musica, artista, estilo[], idioma, ano. json-setlist.txt é obsoleto.
- Assets: hero-bg.webp (usado no index); og-image.jpg (og:image e twitter:image em index e conecte-se).

## 4. App Pedidos ao vivo
### 4.1 Fluxo
QR impresso → conecte-se.html (1º botão) → pedidos.html (convidado pede, sem login) → Firestore (projeto bulla-pedidos, southamerica-east1) → mesa.html (painel do músico, com login).

### 4.2 Coleção pedidos
- Campos no create (9 obrigatórios + 1 opcional): songId (int ≥ 0), title (1 a 100), artist (1 a 80), requester (1 a 40), requesterKey (1 a 40), status (= 'fila'), createdAt (timestamp), show (int ≥ 1), arquivado (= false), e opcionalmente aparelho (string de 8 a 64 caracteres).
- status: fila | tocada | pulada | encerrada. finishedAt é gravado ao marcar tocada ou pulada.
- encerrada: gravado apenas pelo arquivamento do "Iniciar novo show" nos pedidos que estavam em fila. O fila.js o exclui da fila e do rodízio; renderHist e "Shows anteriores" filtram só tocada/pulada, então ele também não aparece no histórico. Só o músico grava esse valor.
- contouRodizio (true): gravado ao concluir; permanece após devolução.
- ordem (int, opcional): gravado em lote quando o músico reordena com ▲▼; removido ao concluir ou devolver. O card 1 mostra "Now" no lugar do ▲.
- requesterKey = nome normalizado (ver 4.4).
- aparelho = UUID gerado no navegador e guardado em localStorage (chave bullaAparelho). Identifica o aparelho, não a pessoa. Pedidos criados antes de 28/11/2026 não têm o campo.
- Devolver à fila: volta para status fila, perde ordem e finishedAt, recebe novo createdAt (vai ao fim do seu nível do rodízio) e mantém apoios e aparelho.

### 4.3 Subcoleção pedidos/{id}/apoios/{chave}
- Campos (5): requester, requesterKey, show, createdAt, arquivado.
- O ID do documento é o nome normalizado. Um apoio por nome por pedido.
- Create só com pedido em status fila e mesmo show do pedido; arquivado deve ser false.
- Update: apenas o campo arquivado, e só pelo músico. A Rule usa affectedKeys().hasOnly(['arquivado']).
- Delete: pelo músico, ou pelo próprio convidado enquanto o pedido estiver em fila (requesterKey do apoio igual ao nome do documento).
- Leitura: collectionGroup('apoios') filtrado por show e por arquivado == false, nas duas telas.

### 4.4 Normalização (função normalizar, fila.js)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, espaços colapsados. Usada em: busca (título e artista), selo "VOCÊ", duplicidade, requesterKey e ID do apoio. NÃO é usada no limite, que é por aparelho.

### 4.5 pedidos.html (convidado)
- Estrutura: header.app-header (fora do main) → #toast → #pos-bar → main → footer.
- Boot: `const db = BullaFila.db` com guarda `if (!db)` que injeta um aviso `.erro-pin` e lança erro. Depois `normalizar` e `esc` do BullaFila.
- Cabeçalho: h1 logo, tagline e bloco de nome (.nome-slot). Encolhe ao rolar: window.scrollY > 40 aplica .encolhido (logo 1.05rem, tagline oculta, bloco de nome visível). Guarda de estado evita trabalho a cada pixel.
- Nome do convidado, sem chip: um único elemento visível por vez.
  - Sem nome salvo: #form-nome (input #nome + ✓ #btn-nome-ok), campo vazio e ✓ desabilitado.
  - Com nome salvo: #btn-nome, pílula dourada com o nome.
  - Tocar na pílula: formulário volta, campo limpo e com foco, ✓ desabilitado.
  - Confirmar: ✓/Enter chama confirmarNome(true), que grava ou remove o nome. Blur chama confirmarNome(false), que NUNCA apaga: com campo vazio, cancela a edição e devolve a pílula. Só ✓/Enter com campo vazio removem o nome.
  - Digitar no campo NÃO re-renderiza a fila: o input do nome chama apenas atualizarContador(). O selo e o contador leem o nome salvo no localStorage.
  - atualizarNomeUI repõe campoNome.value a partir do localStorage quando o estado é "pronto".
- Contador "Seus pedidos na fila: X de 3", baseado em p.aparelho === APARELHO. Classe .cheio em warn ao atingir o limite.
- Limite: 3 pendentes por aparelho, por show, validado no navegador. Independe do nome.
- Busca: todos os termos precisam bater; máximo 20 resultados; ignora acento e caixa. Resultados anunciados por #resultado-status (aria-live="polite").
- Ordem de checagem ao escolher música:
  1. Mesma música do mesmo nome no show: "Você já pediu esta música". Bloqueia mesmo após tocada/pulada.
  2. Mesma música pendente de outra pessoa: vira apoio, com "Juntos somos mais! Seu pedido se juntou ao de [nome]!" e a posição quando conhecida.
  3. Limite de 3 pendentes do aparelho: aviso.
  4. Grava o pedido com aparelho.
- pedir() dispara as duas leituras (consultaShow e consultaMeus) em paralelo e só depois awaited, para não pagar duas idas ao servidor em série. consultaMeus.catch(() => {}) evita rejeição não tratada nos retornos antecipados.
- Apoio (coração) na fila pública: exige nome preenchido. Clicar registra; clicar de novo com o mesmo nome retira. Sem texto "apoiado"; estado em aria-pressed. Apoio não conta no limite. Botão mostra "♥ N".
- Fila pública: só show atual, status fila e arquivado false. Ordem: ordem manual > rodízio do show > apoios > chegada. Card div.musica com data-card=id: número, título, artista e, à direita, quem pediu com o coração abaixo. Selo "VOCÊ" vertical ao lado do número.
- `.musica > .lado .pede` tem max-width 28vw com ellipsis: nome longo não empurra o título.
- Render sem troca desnecessária: fila e histórico comparam o HTML com o último gravado em dataset.html; se idêntico, innerHTML não é reescrito. Foco de teclado restaurado por data-pid.
- Barra de posição (#pos-bar): botão fixo no rodapé, visível só quando há pedido do próprio aparelho na fila. Mostra "Nº · título · +K · Ver". Tocar rola até o card (data-card) e aplica .destacado por 1,6 s. body.tem-pos reserva padding e sobe o toast.
  - Incoerência aceita: a barra identifica por aparelho; o selo "VOCÊ" identifica por nome.
- "Já rolaram": tocadas e puladas do show atual, com nome de quem pediu. Reaproveita os dados assinados, sem consulta extra. Máximo 10 e "Ver mais N de M", 10 em 10, no cliente.
- Apoio negado pelas Rules (permission-denied, só em corrida): "Esta música já saiu da fila. Atualize a página." Demais falhas: "Falha ao apoiar. Tente de novo."
- Erros: falha de apoios mostra toast de erro; falha da fila mostra aviso no lugar da lista e esconde a barra de posição.
- Explicação da ordem, sob "Fila agora": "Quem já teve mais pedidos concluídos neste show fica para depois. Apoios desempatam. O músico pode ajustar a ordem."

### 4.6 mesa.html (músico)
- Login por e-mail e senha (Firebase Auth), sessão SESSION. Só o UID do músico entra.
- Boot: `const db = BullaFila.db` com a mesma guarda de cache de pedidos.html; depois `const auth = firebase.auth()`. A config do Firebase NÃO está neste arquivo.
- `auth.onAuthStateChanged`: com UID do músico abre o painel; com outra conta, signOut e "Conta sem permissão."; com sessão caída e painel aberto, NÃO recarrega a página — esconde o painel, volta à tela de login, limpa a senha e avisa "Sessão encerrada. Entre de novo para retomar a mesa — a fila continua no ar." Recarregar arrancava o músico da mesa em silêncio, no meio do show.
- Tela sempre ativa (Screen Wake Lock): `manterTelaAtiva()` é chamada em `abrirPainel()` e no listener global de click; `visibilitychange` re-tenta ao voltar o foco. `let travaTela` é declarado UMA única vez. Não existe em Firefox; no iOS exige gesto. Consome bateria — use o aparelho carregando. Não impede bloqueio pelo botão de power.
- Aviso de pedido novo: `avisarNovosPedidos()` compara o Set de ids da fila com `idsConhecidos`; na primeira carga do show não bipa (`idsConhecidos = null` na troca de show). Vibra com `navigator.vibrate([120,60,120])` e emite dois bipes (880 e 1175 Hz) via Web Audio — mas só se `audioCtx.state === 'running'`, porque o AudioContext precisa nascer de gesto do usuário.
- Fila em tempo real: show atual, mesma ordem da fila pública. Apoios por show.
- Título da fila: "Fila · show N" mais " · X" quando há pedidos.
- Card 1: rótulo "Now" no lugar do ▲, destaque dourado, tipografia maior. Demais cards: ▲▼ à esquerda, número, título, artista · solicitante · ♥ N, Tocada, Pular e lixeira no canto.
- Cards compactos: da linha 2 em diante nascem com .compacto — setas lado a lado com o número, botões Tocada/Pular e lixeira ocultos. Tocar no card expande e recolhe. Estado em `expandidos` (Set), sobrevive aos re-renders, limpo no "Iniciar novo show". Chevron em `.chev` gira via `[aria-expanded="true"]`.
- Teclado nos cards compactos: Enter/Espaço expande e recolhe, com `aria-expanded` e foco devolvido ao mesmo card.
- Render com guarda: `render()` compara o HTML com `alvo.dataset.html` ANTES de escrever; se idêntico, não toca o DOM. Quando escreve, salva o `.pedido` focado e o refoca por data-id.
- "♥ N" é botão (.ver-apoios). Tocar mostra toast "Apoiaram: [até 5 nomes]", "Apoiaram: [5] e mais N." ou "Nenhum apoio ainda.". Nomes vêm de `apoiadores`; `apoios` continua sendo a contagem usada na ordenação.
- ▲▼ grava ordem em batch. Lixeira com confirmação.
- Remover: apaga os apoios do pedido em batch (variável local apoiosDoPedido) junto com o pedido.
- Trava de operação: cada ação da fila (▲▼, Tocada, Pular, Remover) aplica `.travado` no card e libera em `finally`, com `clearTimeout` de uma rede de segurança de 4 s. NÃO é mais 600 ms fixos — a trava por relógio liberava o botão antes do commit em rede lenta e permitia duplo envio. Devolver à fila usa `.ocupado` no botão.
- Concluir (Tocada ou Pular) grava status, show, contouRodizio e finishedAt, apaga `ordem` do concluído e zera a ordem manual dos demais pendentes.
- Desfazer: após concluir, o toast de 8 s traz o botão "Desfazer". Ele restaura `status` e `ordem` de todos os pendentes a partir da fotografia tirada antes do commit e apaga `finishedAt` e `contouRodizio` do pedido concluído. É restauração real, não "devolver à fila". Precisa de `.toast.mostrar { pointer-events: auto }` e da classe `.toast-acao`.
- Já rolaram: tocadas e puladas do show atual, horário à direita e "Devolver à fila" abaixo. Teto de 10 com "Ver mais", 10 em 10, no cliente.
- Rodapé: "BullaAcoustic · voz e violão" e a linha de build com data do HTML (`document.lastModified`), `--build-app-css` e `BullaFila.versao`. Lida em `window.load`, não em DOMContentLoaded, para não ler o CSS antes de aplicar.
- "Sair da mesa" no fim do painel, com confirmação. Chama auth.signOut(); a fila continua no ar para os convidados.
- Zona de perigo: o bloco `.zona-perigo` isola "Iniciar novo show" do fluxo normal, com borda e título em --danger e botão `.btn-perigo`. Não fica empilhado com "Sair da mesa".
- Iniciar novo show (`encerrarShow()`): guarda `arquivando`, desabilita o botão e troca o rótulo para "Encerrando…".
  - Arquiva pedidos e apoios do show que termina em lotes de até 450 operações via `arquivarEmLotes(operacoes)`. Apoios recebem `{ arquivado: true }`. Pedidos em status fila recebem `{ arquivado: true, status: 'encerrada' }`; tocadas e puladas recebem apenas `{ arquivado: true }`.
  - O filtro `arquivado !== true` torna a operação IDEMPOTENTE: repetir depois de falha parcial não duplica nem apaga nada.
  - Só depois de commitar todos os lotes grava o índice em `show/{numero}` e avança `show/atual`. Depois limpa #lista-show, `expandidos` e reseta histMostrando.
  - Falha: toast explícito de que parte dos pedidos pode estar arquivada e que repetir é seguro.
- Shows anteriores: lê o índice em `show/{numero}` ({ numero, concluidas, pedidos, encerradoEm }), decrescente, rótulo "Show N · X concluída(s)". `show/atual` é ignorado por não ter o campo numero. Sem índice, cai na varredura legada de pedidos. O botão abre em modo leitura.
- Cabeçalho encolhe ao rolar, igual à pedidos.html.
- Erros: falha de apoios, de ordem, de remoção, de conclusão, de devolução e de encerramento mostra toast. Falha da fila mostra aviso na seção.

### 4.7 Firebase
- Projeto: bulla-pedidos.
- Authentication: só E-mail/senha. Anônimo, Google e GitHub desativados.
- Config: declarada apenas em fila.js (CONFIG_FIREBASE + initializeApp com guarda `!firebase.apps.length`). Nenhum HTML repete a config.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada, versão do commit 381b5d0.
  - pedidos: leitura se arquivado == false ou músico; create com 9 campos obrigatórios e aparelho opcional validado por aparelhoOk(); update e delete com ehMusico() e SEM validação de campos — é isso que permite gravar status 'encerrada' e desfazer.
  - pedidos/{id}/apoios: get liberado para documento inexistente, arquivado false ou músico; list com arquivado false ou músico; create com validação, pedido em fila, mesmo show e arquivado false; update só do campo arquivado pelo músico; delete pelo músico ou pelo convidado enquanto o pedido está em fila.
  - coleção-grupo apoios: leitura se arquivado false ou músico.
  - show/{doc}: leitura pública; escrita só pelo músico.
- Índices CONFIRMADOS por teste em console em 29/11/2026, exercitados em produção: pedidos (aparelho + status + show + arquivado), pedidos (show + arquivado), apoios coleção-grupo (show + arquivado). Nenhuma criação foi necessária. Não recriar.
- Browser key: restrição de aplicativo sites guilhermebulla.github.io/*. localhost removido em 26/11; propagação a confirmar. Restrição de API: 4 APIs.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com, bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade são validados só no navegador. As Rules não contam pedidos nem comparam músicas. Aceito para uso social; não tratar como proteção real.

## 5. Divergências e pontos abertos
1. Cache de HTML: sem bust para mesa.html e pedidos.html. Risco operacional real e já materializado duas vezes (navegador rodou HTML anterior ao commit e o teste "passou" com código velho). O rodapé com `document.lastModified` torna o cache verificável a olho nu. Hard refresh continua obrigatório após deploy e antes de show.
2. Leitura pública de pedidos expõe tocados e pulados com o nome de quem pediu (aprovado em 28/11/2026). O arquivamento no novo show fecha o acesso aos shows encerrados.
3. Apoio identificado por nome normalizado: quem souber o nome de outra pessoa pode retirar aquele apoio (risco aceito). Migrar para aparelho exige mudar o ID do documento e a Rule de delete.
4. Pedidos criados antes de 28/11/2026 não têm aparelho e não entram na contagem do limite. Resolve-se no próximo show, sem migração.
5. Limite por aparelho: dois celulares da mesma pessoa somam 6 pedidos; aba anônima zera o limite. Aceito como troca por menos burla que o nome.
6. Falhas de gravação na mesa aparecem como toast; o Desfazer não é retentativa automática.
7. Devolver à fila tem altura de 32 px, abaixo do mínimo de toque de 44 px. Aceito pelo dono (28/11/2026).
8. Restrição de localhost na Browser key: confirmar propagação.
9. Incoerência aparelho × nome: contador e barra de posição usam aparelho; selo "VOCÊ" e "Juntos somos mais" usam nome.
10. "Já rolaram" público e histórico da mesa têm teto de 10 com "Ver mais" no cliente. O teto é de renderização, não de consulta. Sem teto: a varredura de carregarShowsAnteriores.
11. Wake Lock não existe em Firefox e exige gesto no iOS. Não impede bloqueio pelo botão de power.
12. Cancelar o próprio pedido é INVIÁVEL no modelo atual: `delete` no Firestore não carrega payload e a Rule não distingue o dono. Exigiria login anônimo no convidado — mudança de arquitetura, não de código.

## 6. Decisões fechadas (não reabrir sem decisão explícita do dono)
- Sem drag & drop. Reordenação por ▲▼. Remoção só pela lixeira, com confirmação.
- Sem confirmação antes do pedido.
- Rodízio por show. Fila encerra entre shows.
- Duplicidade: mesma música (título e artista normalizados), mesmo nome, mesmo show, bloqueada mesmo após tocada ou pulada.
- Apoio: só em pedidos pendentes. Um por nome normalizado por pedido por show. Não conta no limite. Desempata só dentro do mesmo nível de rodízio. ▲▼ vence sempre. Pode ser retirado pelo próprio convidado (toggle).
- Limite de 3 pendentes por APARELHO, por show, validado no navegador. Devolver não confere o limite.
- Devolver disponível para tocadas e puladas.
- Busca e nome ignoram acento e caixa. Tolerância a erro de digitação: fora.
- Nome do convidado em pílula clicável no cabeçalho. Blur com campo vazio CANCELA a edição e preserva o nome; só ✓/Enter com campo vazio removem. O chip "Pedindo como" não volta.
- Login do músico por e-mail e senha. Sem Google, GitHub ou login anônimo.
- Repertório: sem gospel. Marcas de equipamento só no Rider Técnico.
- Fila e apoios com falha de carga são visíveis ao usuário.
- Coração sem texto "apoiado": estado em aria-pressed.
- "Já rolaram" público, com nomes de quem pediu.
- Cabeçalho sticky encolhe ao rolar.
- Cards compactos da linha 2 em diante na mesa, com chevron, expandem ao toque.
- ♥ N na mesa abre a lista de quem apoiou em toast, limitada a 5 nomes.
- Arquivamento no "Iniciar novo show": arquivado true antes de o show avançar; pendentes recebem também 'encerrada'. Operação idempotente.
- Barra de posição do convidado no rodapé, por aparelho, com atalho "Ver".
- Sem parâmetro de versão em app.css e fila.js. Cada arquivo declara a própria versão.
- Nenhum carimbo manual no rodapé: data do HTML vem de document.lastModified.
- Tela sempre ativa (Wake Lock) ativa na mesa; não usada no convidado de propósito.
- Aviso sonoro e por vibração de pedido novo na mesa, condicionado a gesto do usuário para o AudioContext.
- Desfazer disponível em Tocada e Pular, por restauração real de status e ordem.
- Trava de operação liberada no finally, não por relógio fixo.

## 7. Pendências técnicas (ordem de trabalho)
1. Trocar o carimbo manual do rodapé por `document.lastModified` em mesa.html e pedidos.html, e atualizar §1 e o cabeçalho deste arquivo depois do commit. Bloco pronto, já validado por leitura.
2. Validar no celular com print, na versão atual: títulos, rodapé com data automática, "Now", cards compactos com chevron, cabeçalho encolhido e sticky sobre o body com padding. BLOQUEANTE de fechamento visual.
3. Testar o arquivamento em show real de ponta a ponta, incluindo a gravação do índice em show/{numero} e a repetição em caso de falha. `encerrarShow()` mudou depois do único teste de laboratório.
4. Migrar o apoio para aparelho. NÃO FAZER ANTES DO SHOW: exige publicar Rule nova e invalida clientes com HTML em cache.

## 8. Dívida técnica conhecida
- A mesa tem dois h1 (um em #tela-pin, um em #painel). hidden remove o nó da árvore de acessibilidade, então apenas um está exposto por vez. Não é defeito.
- songId é o índice do repertório: reordenar o repertorio.json desloca a referência de pedidos antigos.
- Contraste do --danger (#DC2626 sobre #0f0f0f, perto de 4:1) em textos pequenos, agravado pelo uso em .zona-perigo e .zona-titulo a .8rem.
- app.css está sem newline no fim do arquivo (cosmético).
- Espaços à direita após o fecho de atualizarBarraPosicao() e do listener de #pos-bar (cosmético).
- Três confirm() nativos (remover, sair da mesa, iniciar novo show). Bloqueiam a thread, não são estilizáveis e no iOS exibem o domínio da hospedagem. Substituir por diálogo próprio é melhoria pendente, não aprovada.
- "Já rolaram" e "Shows anteriores" ocupam altura fixa mesmo vazias na mesa.
- Sem filtro/busca na fila da mesa: com 20+ pedidos, achar um exige rolagem cega.
- Sem persistência offline do Firestore na mesa.
- O item "migrar apoio para aparelho" aparece uma vez só, em §7.4.

## 9. Limites de leitura (ferramenta de leitura por URL)
Medido em 26/11/2026 (506e8c1), reconfirmado em 27/11 (aa53607), 28/11 (f917c17), 29/11 e 30/11 (ff62bef). Hipótese, não garantia: a leitura por URL corta arquivos a partir de ~12 KB.
Truncam na leitura por URL (usar o .txt anexado antes de propor ANTES/DEPOIS): repertorio.js (48 KB), index.html (31 KB), repertorio.css (21 KB), index.css (21 KB), repertorio.html (14 KB), pedidos.html (13 KB+), mesa.html, script.js (13 KB), SITE.md, repertorio.json (209 KB, não testado).
Lidos inteiros por URL: app.css, base.css, conecte-se.css, conecte-se.html, fila.js, "Rules do Firestore.md".
Regra de uso: arquivo em .txt enviado pelo dono é a fonte preferencial.
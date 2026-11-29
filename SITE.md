# SITE.md: documento técnico vivo (BullaAcoustic)
Atualizado em 29/11/2026, com base em {SHA_DESTE_COMMIT} ({data UTC}), último commit de código.
Rules publicadas: "Rules do Firestore.md", versão do commit 381b5d0 (campo aparelho).
Site: https://guilhermebulla.github.io (GitHub Pages; repo raiz = site).
Este arquivo descreve o estado atual. Histórico fica no git.
Se o código divergir daqui, o código vence e este arquivo deve ser corrigido.
Restrições da chave e índices do Firebase Console não estão no repo: os índices foram confirmados por teste em console (ver 4.7).
As Rules publicadas são o conteúdo de "Rules do Firestore.md" na raiz.

## 1. Convenções de trabalho
- Antes de qualquer alteração: confirmar o HEAD pelo endpoint do commit (commits/{sha}), ler os arquivos pinados nesse SHA e declarar a base usada.
- A listagem commits?sha=main pode vir defasada. SHA citado pelo dono prevalece, com declaração.
- Ajustes: ANTES/DEPOIS com âncora exata. Alterar só o solicitado.
- Erros: pedir print ou saída do F12 antes de propor correção.
- O dono faz os commits. A IA não tem escrita no repo.
- Chave de API, senha e UID: nunca transcrever de print. Conferir por Ctrl+F.
- Repo editor-repertorio é privado. Não buscar arquivos dele na árvore do site.
- Cache de CSS/JS: app.css e fila.js são carregados SEM parâmetro de versão. O Pages entrega com max-age curto e o navegador revalida sozinho, então não existe bump manual nem sincronia entre as duas telas. Cada arquivo declara a própria versão internamente (--build-app-css no app.css, BullaFila.versao no fila.js) e o rodapé lê esses valores. Para atualização imediata após um commit: hard refresh.
- Cache de HTML: NÃO existe bust para os .html. O Pages serve HTML com cache curto e o navegador guarda por cima. Depois de qualquer commit que altere mesa.html ou pedidos.html, é obrigatório hard refresh (Ctrl+Shift+R, ou F12 com "Disable cache") antes de testar ou de entrar em show. O título "Fila · show N" é o indicador de versão visível na mesa.
- Documentos vivos (este arquivo, base 4.9/5.0 e contexto) são atualizados sob pedido do dono. O SHA do cabeçalho é sempre o do último commit de código.

## 2. Identidade visual (definida em base.css; não reinventar)
- Tema escuro: --bg #0f0f0f · --bg-elevated #171717 · --bg-card #1a1a1a
- --border #2a2a2a · --text #f5f5f5 · --text-muted #a3a3a3
- Dourado de ação: --gold #d4a853 · --gold-hover #b88d3e · --gold-soft rgba(212,168,83,.12)
- Fontes: Inter (corpo) e Playfair Display (títulos e logo)
- Estética: essencial bem executado. Sóbrio, premium. Sem emojis em rótulos de conteúdo.
- Exceções de cor em app.css: --warn #F59E0B e --danger #DC2626.
- URL canônica do canal: https://youtube.com/MrGuilhermeBulla (sem /user/).
- Favicon: SVG embutido (data URI) em todas as páginas.

## 3. Arquitetura de arquivos
- index.html + index.css + script.js (módulos init*).
- repertorio.html + repertorio.css + repertorio.js. Consome repertorio.json.
- conecte-se.html + conecte-se.css. Tokens locais (unificação com base.css é fase futura, com teste visual). O 1º botão aponta para pedidos.html.
- pedidos.html (convidado): base.css, app.css, fila.js. Sem parâmetro de versão — ver 1.
- mesa.html (músico): base.css, app.css, fila.js. Sem parâmetro de versão — ver 1.
- base.css: estilos compartilhados (header, section, footer, container).
- app.css: estilos exclusivos de pedidos.html e mesa.html. Carregado após base.css. Rodapé sem !important: aceita a cascata.
- fila.js: módulo único das duas telas. Exporta window.BullaFila = { ordenarFila(todos, showAtual, apoios), normalizar(s), esc(s) }. Nenhuma das duas telas redeclara normalizar ou esc.
 Filtra status === 'fila' && show === showAtual; o rodízio conta tocada, pulada e contouRodizio.
- repertorio.json: fonte única do repertório (~1.329 músicas). Campos: musica, artista, estilo[], idioma, ano. json-setlist.txt é obsoleto.
- Assets: hero-bg.webp (usado no index); og-image.jpg (og:image e twitter:image em index e conecte-se).

## 4. App Pedidos ao vivo
### 4.1 Fluxo
QR impresso → conecte-se.html (1º botão) → pedidos.html (convidado pede, sem login) → Firestore (projeto bulla-pedidos, southamerica-east1) → mesa.html (painel do músico, com login).

### 4.2 Coleção pedidos
- Campos no create (9 obrigatórios + 1 opcional): songId (int ≥ 0), title (1 a 100), artist (1 a 80), requester (1 a 40), requesterKey (1 a 40), status (= 'fila'), createdAt (timestamp), show (int ≥ 1), arquivado (= false), e opcionalmente aparelho (string de 8 a 64 caracteres).
- status: fila | tocada | pulada | encerrada. finishedAt é gravado ao marcar tocada ou pulada.
- encerrada: gravado apenas pelo arquivamento do "Iniciar novo show" nos pedidos que estavam em fila. Documenta que o pedido nunca vai tocar. O fila.js o exclui da fila e do rodízio; renderHist e "Shows anteriores" filtram só tocada/pulada, então ele também não aparece no histórico. Só o músico grava esse valor.
- contouRodizio (true): gravado ao concluir; permanece após devolução.
- ordem (int, opcional): gravado em lote quando o músico reordena com ▲▼; removido ao concluir ou devolver. O card 1 mostra "Now" no lugar do ▲.
- requesterKey = nome normalizado (ver 4.4).
- aparelho = UUID gerado no navegador e guardado em localStorage (chave bullaAparelho). Identifica o aparelho, não a pessoa. Pedidos criados antes de 28/11/2026 não têm o campo.
- Devolver à fila: volta para status fila, perde ordem e finishedAt, recebe novo createdAt (vai ao fim do seu nível do rodízio) e mantém apoios e aparelho.

### 4.3 Subcoleção pedidos/{id}/apoios/{chave}
- Campos (5): requester, requesterKey, show, createdAt, arquivado.
- O ID do documento é o nome normalizado. Um apoio por nome por pedido.
- Create só com pedido em status fila e mesmo show do pedido; arquivado deve ser false.
- Update: apenas o campo arquivado, e só pelo músico (usado no arquivamento do show). A Rule usa affectedKeys().hasOnly(['arquivado']).
- Delete: pelo músico, ou pelo próprio convidado enquanto o pedido estiver em fila (requesterKey do apoio igual ao nome do documento).
- Leitura: collectionGroup('apoios') filtrado por show e por arquivado == false, nas duas telas.

### 4.4 Normalização (função normalizar, fila.js)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, espaços colapsados. Usada em: busca (título e artista), selo "VOCÊ", duplicidade, requesterKey e ID do apoio. NÃO é usada no limite, que é por aparelho.

### 4.5 pedidos.html (convidado)
- Estrutura: header.app-header (fora do main) → #toast → #pos-bar → main → footer. Cabeçalho é landmark banner; toast e barra de posição são fixed e ficam fora do main.
- Cabeçalho: h1 logo, tagline e, abaixo, o bloco de nome (.nome-slot). Encolhe ao rolar: com window.scrollY > 40 recebe .encolhido, que reduz o logo para 1.05rem, esconde a tagline (max-height 0, opacity 0) e mantém o bloco de nome visível. Guarda de estado evita trabalho a cada pixel.
- Nome do convidado, sem chip: um único elemento visível por vez.
  - Sem nome salvo: aparece #form-nome (input #nome + botão ✓ #btn-nome-ok), com o campo vazio e o ✓ desabilitado.
  - Com nome salvo: aparece #btn-nome, uma pílula dourada com o nome.
  - Tocar na pílula: o formulário volta, o campo é limpo e recebe foco, o ✓ é desabilitado.
  - Confirmar: pelo ✓ (submit do form) ou por Enter — chamada confirmarNome(true), que grava ou remove o nome. E pelo blur do campo enquanto o form está visível — confirmarNome(false), que NUNCA apaga o nome: com campo vazio, cancela a edição e devolve a pílula. Só o ✓/Enter com campo vazio remove o nome salvo.
  - atualizarNomeUI repõe campoNome.value a partir do localStorage quando o estado é "pronto", garantindo que pedir() e o apoio nunca leiam campo vazio com nome salvo.
  - Nome em localStorage (bullaNome). Busca desabilitada e com placeholder "Informe seu nome para pedir" enquanto não houver nome.
- Contador "Seus pedidos na fila: X de 3", baseado em p.aparelho === APARELHO na fila do show atual. Classe .cheio em warn quando atinge o limite.
- Limite: 3 pendentes por aparelho, por show, validado no navegador. Independe do nome.
- Busca: todos os termos precisam bater; máximo de 20 resultados; ignora acento e caixa. Campo com aria-label. Resultados anunciados por #resultado-status (aria-live="polite", persistente).
- Ordem de checagem ao escolher música:
  1. Mesma música do mesmo nome no show: "Você já pediu esta música". Bloqueia, mesmo se já foi tocada ou pulada.
  2. Mesma música pendente de outra pessoa no show: vira apoio, com "Juntos somos mais! Seu pedido se juntou ao de [nome]!" seguido de "Essa música está em Nº na fila." quando a posição é conhecida.
  3. Limite de 3 pendentes do aparelho no show: aviso.
  4. Grava o pedido, com aparelho. Toast "Enviando pedido…" aparece antes da checagem.
- Apoio (coração) na fila pública: exige nome preenchido. Clicar registra o apoio; clicar de novo, com o mesmo nome, retira. Toast de 3 s: "Apoio registrado." ou "Apoio retirado.". Sem texto "apoiado" no botão; estado em aria-pressed. Apoio não conta no limite. O botão mostra "♥ N".
- Fila pública: só show atual, status fila e arquivado false. Ordem: ordem manual > rodízio do show > apoios > chegada. Cada card (div.musica com data-card=id): número, título, artista e, à direita, quem pediu com o coração abaixo. Selo "VOCÊ" (vertical, ao lado do número) no pedido do próprio nome — comparação por requesterKey contra o nome em localStorage.
- Render sem troca desnecessária: a fila e o histórico comparam o HTML com o último gravado em dataset.html; se idêntico, o innerHTML não é reescrito (evita perder o toque no coração durante atualização de outra pessoa e evita recomputar o histórico a cada tecla no campo de nome). O foco do teclado é restaurado pelo data-pid.
- Barra de posição (#pos-bar): botão fixo no rodapé, visível só quando há pedido do próprio aparelho na fila. Mostra "Nº · título · +K · Ver". Só aparece se houver match por aparelho; some quando todos os pedidos do aparelho saem da fila e também quando a fila está com erro. Tocar rola até o card (data-card) e aplica .destacado por 1,6 s. body.tem-pos reserva padding-bottom e sobe o toast para não cobrir a barra.
  - Incoerência conhecida e aceita: a barra identifica por aparelho; o selo "VOCÊ" identifica por nome. Dois aparelhos com o mesmo nome veem selos diferentes da barra.
- "Já rolaram" ao fim da fila pública: tocadas e puladas do show atual, com nome de quem pediu. Reaproveita os dados já assinados, sem consulta extra. Renderiza no máximo 10 e um botão "Ver mais N de M" que sobe o teto de 10 em 10 no cliente, sem consulta nova.
- Apoio negado pelas Rules (permission-denied, só em corrida, quando o pedido saiu da fila): "Esta música já saiu da fila. Atualize a página." Demais falhas: "Falha ao apoiar. Tente de novo.".
- Erros: falha de apoios mostra toast de erro (6 s); falha da fila mostra aviso no lugar da lista e esconde a barra de posição.
- Explicação da ordem, em texto discreto sob "Fila agora": "Quem já teve mais pedidos concluídos neste show fica para depois. Apoios desempatam. O músico pode ajustar a ordem."

### 4.6 mesa.html (músico)
- Login por e-mail e senha (Firebase Auth), sessão SESSION. Só o UID do músico entra.
- Fila em tempo real: show atual. Mesma ordem da fila pública. Apoios por show.
- Título da fila: "Fila · show N" com o número do show atual, mais " · X" quando a fila não está vazia. É também o indicador de versão do HTML carregado (ver 1).
- Card 1: rótulo "Now" no lugar do ▲, destaque dourado, tipografia maior. Demais cards: ▲ e ▼ à esquerda, número, título, artista · solicitante · ♥ N, Tocada, Pular e lixeira no canto.
- Cards compactos: da linha 2 em diante o card nasce com .compacto — setas lado a lado com o número em uma linha, botões Tocada/Pular e lixeira ocultos, texto ocupando a largura toda. Tocar no card expande; tocar de novo recolhe. O estado fica em expandidos (Set) e sobrevive aos re-renders; é limpo no "Iniciar novo show".
- "♥ N" na mesa é botão (.ver-apoios). Tocar mostra toast "Apoiaram: [até 5 nomes]" ou "Apoiaram: [5] e mais N." ou "Nenhum apoio ainda.". Os nomes vêm de apoiadores, mapa montado no mesmo listener dos apoios; apoios continua sendo a contagem usada na ordenação.
- ▲▼ grava ordem em batch para os itens da fila. Lixeira com confirmação.
- Remover: apaga os apoios do pedido em batch (variável local apoiosDoPedido, sem sombrear o mapa global), junto com o pedido.
- Trava de 600 ms por card nas ações da fila (▲▼, Tocada, Pular, Remover): o card recebe .travado (opacity e pointer-events). Devolver à fila usa .ocupado no botão.
- Já rolaram: tocadas e puladas do show atual. Texto à esquerda; à direita, o horário acima e o botão "Devolver à fila" abaixo. Teto de 10 com "Ver mais N de M", 10 em 10, no cliente.
- Rodapé: "BullaAcoustic · voz e violão" mais uma linha de build (#build) com o SHA curto do HTML e as versões declaradas pelos próprios arquivos: `--build-app-css` (lido por getComputedStyle) e `BullaFila.versao`. O SHA é o único trecho manual e precisa ser bumpado em todo commit que altere o HTML. Se o app.css vier do cache, a versão exibida é a antiga — é assim que o rodapé denuncia CSS velho.
- Botão "Sair da mesa" no fim do painel, com confirmação. Chama auth.signOut() e recarrega a página para encerrar os listeners; a fila continua no ar para os convidados.
- Concluir (Tocada ou Pular) zera a ordem manual dos demais pendentes e grava contouRodizio.
- Iniciar novo show: confirmação — "Iniciar novo show? Todos os pedidos e apoios deste show serão encerrados e arquivados, e o rodízio recomeça do zero."
  - Arquiva pedidos e apoios do show que termina em lotes de até 450 operações, via arquivarEmLotes(operacoes), que recebe { ref, dados } por item. Apoios recebem { arquivado: true }. Pedidos em status fila recebem { arquivado: true, status: 'encerrada' }; tocadas e puladas recebem apenas { arquivado: true } e preservam o status.
  - Só depois de commitar todos os lotes grava show/atual com numero + 1. Em seguida limpa #lista-show e expandidos.
  - Se o arquivamento falhar, o show não avança e um toast de erro aparece. O botão fica desabilitado durante a operação.
- Shows anteriores: lê o índice em `show/{numero}` — um documento por show encerrado, com { numero, concluidas, pedidos, encerradoEm }. Ordem decrescente, rótulo "Show N · X concluída(s)". O documento `show/atual` fica na mesma coleção e é ignorado por não ter o campo numero. Se nenhum show estiver indexado, cai na varredura legada de pedidos (só para histórico anterior ao índice). O botão abre, em modo leitura, o que rolou naquele show.
- Cabeçalho encolhe ao rolar, igual à pedidos.html.
- Erros: falha de apoios, de ordem, de remoção, de conclusão e de devolução mostra toast. Falha da fila mostra aviso na seção.

### 4.7 Firebase
- Projeto: bulla-pedidos.
- Authentication: só E-mail/senha. Anônimo, Google e GitHub desativados.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada, versão do commit 381b5d0.
  - pedidos: leitura se arquivado == false ou músico; create com 9 campos obrigatórios e aparelho opcional validado por aparelhoOk(); update e delete com ehMusico() e SEM validação de campos — é isso que permite gravar status 'encerrada' no arquivamento.
  - pedidos/{id}/apoios: get liberado para documento inexistente, arquivado false ou músico; list com arquivado false ou músico; create com validação, pedido em fila, mesmo show e arquivado false; update só do campo arquivado (affectedKeys) pelo músico; delete pelo músico ou pelo convidado enquanto o pedido está em fila.
  - coleção-grupo apoios: leitura se arquivado false ou músico.
  - show/{doc}: leitura pública; escrita só pelo músico.
- Índices: CONFIRMADOS por teste em console em 29/11/2026 (mesa logada, três consultas executadas sem erro):
  - pedidos: aparelho + status + show + arquivado
  - pedidos: show + arquivado
  - apoios (coleção-grupo): show + arquivado
  Nenhuma criação de índice foi necessária; os três já existiam. Não recriar.
- Browser key: restrição de aplicativo sites guilhermebulla.github.io/*. localhost removido em 26/11; propagação a confirmar. Restrição de API: 4 APIs. A chave fica nos dois HTMLs; conferir por Ctrl+F.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com, bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade são validados só no navegador. As Rules não contam pedidos nem comparam músicas. Aceito para uso social; não tratar como proteção real.

## 5. Divergências e pontos abertos
1. Cache de HTML: sem bust para mesa.html e pedidos.html. Risco operacional real — em 29/11 o navegador rodou mesa.html anterior ao commit e o teste "passou" parcialmente com código velho. Desde 9ac5f59 o rodapé das duas telas mostra o build (SHA curto + versões reais de app.css e fila.js), o que torna o cache verificável a olho nu. Hard refresh continua obrigatório após cada deploy e antes de show.
2. RESOLVIDO: o índice de shows em `show/{numero}` elimina a varredura. A varredura legada permanece só como fallback para shows encerrados antes do índice existir. Custo: um write por show encerrado, best-effort — se falhar, o show avança e a lista cai no fallback.
3. Leitura pública de pedidos expõe tocados e pulados com o nome de quem pediu (aprovado pelo dono em 28/11/2026). O arquivamento no novo show fecha o acesso aos shows encerrados.
4. Apoio ainda identificado por nome normalizado: quem souber o nome de outra pessoa pode retirar aquele apoio (risco aceito). Migrar para aparelho exige mudar o ID do documento e a Rule de delete.
5. Pedidos criados antes de 28/11/2026 não têm aparelho: não entram na contagem do limite. Resolve-se no próximo show, sem migração.
6. Limite por aparelho tem as consequências esperadas: dois celulares da mesma pessoa somam 6 pedidos; aba anônima ou limpeza de dados zera o limite. Aceito como troca por menos burla que o nome.
7. Falhas de gravação na mesa aparecem como toast; não há aviso de falha depois do toque concluído.
8. Devolver à fila tem altura de 32 px, abaixo do mínimo de toque de 44 px. Aceito pelo teste do dono (28/11/2026).
9. Restrição de localhost na Browser key: confirmar propagação.
10. Incoerência aparelho × nome: contador e barra de posição usam aparelho; selo "VOCÊ" e "Juntos somos mais" usam nome. Aceito no momento; unificar muda a semântica de privacidade fechada em 28/11.
11. "Já rolaram" público e histórico da mesa têm teto de 10 com "Ver mais" no cliente. A lista completa continua em memória: o teto é de renderização, não de consulta. O que segue sem teto é a varredura de carregarShowsAnteriores (item 4).

## 6. Decisões fechadas (não reabrir sem decisão explícita do dono)
- Sem drag & drop. Reordenação por ▲▼. Remoção só pela lixeira, com confirmação.
- Sem confirmação antes do pedido.
- Rodízio por show. Fila encerra entre shows.
- Duplicidade: mesma música (título e artista normalizados), mesmo nome, mesmo show, bloqueada mesmo após tocada ou pulada.
- Apoio: só em pedidos pendentes. Um por nome normalizado por pedido por show. Não conta no limite. Visível na mesa e na fila pública. Desempata só dentro do mesmo nível de rodízio. ▲▼ vence sempre. Pode ser retirado pelo próprio convidado (toggle).
- Limite de 3 pendentes por APARELHO, por show, validado no navegador (28/11/2026). Devolver não confere o limite.
- Devolver disponível para tocadas e puladas.
- Trava de 600 ms nas ações da mesa, com feedback por card ou botão.
- Busca e nome ignoram acento e caixa. Tolerância a erro de digitação: fora.
- Nome do convidado no cabeçalho, em pílula clicável que vira campo no próprio lugar, vazio ao abrir, com ✓ embutido. Blur com campo vazio CANCELA a edição e não apaga o nome; só ✓/Enter com campo vazio removem (29/11/2026). O chip "Pedindo como" foi removido em 28/11/2026 e não volta.
- Login do músico por e-mail e senha. Sem Google, GitHub ou login anônimo.
- Repertório: sem gospel (laicidade profissional). Marcas de equipamento só no Rider Técnico.
- Fila e apoios com falha de carga são visíveis ao usuário.
- Coração sem texto "apoiado": estado em aria-pressed.
- "Já rolaram" público, com nomes de quem pediu.
- Cabeçalho sticky encolhe ao rolar: logo menor, tagline oculta, bloco de nome visível.
- Cards compactos da linha 2 em diante na mesa, expandem ao toque.
- ♥ N na mesa abre a lista de quem apoiou em toast, limitada a 5 nomes + "e mais N" (29/11/2026).
- Arquivamento no "Iniciar novo show": pedidos e apoios do show encerrado ficam com arquivado true antes de o show avançar; pendentes recebem também status 'encerrada' (29/11/2026).
- Barra de posição do convidado no rodapé, por aparelho, com atalho "Ver" que rola até o card e o destaca (29/11/2026).
- O texto do confirm() do novo show descreve o arquivamento real (todos os pedidos e apoios do show), não apenas os pendentes (29/11/2026).

## 7. Pendências técnicas (ordem de trabalho)
### 7.0 Atualização de documento — fechar antes de encerrar a conversa
Relatório atrasado é relatório que mente. Esta lista existe para o fim da conversa não depender de memória: cada item é uma linha deste arquivo que ainda não reflete o código. Enquanto houver item aberto aqui, este documento não é fonte de verdade.
- [ ] Cabeçalho "Atualizado em ... com base em ..." → SHA do último commit de código da rodada.
- [ ] §1: a regra de cache de CSS/JS e a de HTML descrevem o código atual.
- [ ] §3: versões de app.css e fila.js em cada tela.
- [ ] §4.2 e §4.3: todo campo e status citado existe nas Rules vigentes.
- [ ] §4.5 e §4.6: todo comportamento descrito tem função correspondente no código.
- [ ] §5: itens resolvidos saem, itens novos entram.
- [ ] §7: só o que ainda não está no código.
- [ ] §8: uma linha por commit de código que mudou comportamento.
- [ ] Base de dados .txt: versão, data e referência de commit.
### Pendências
1. Validar no celular: títulos, rodapé, "Now", cards compactos, cabeçalho encolhido e cabeçalho sticky sobre o body com padding. BLOQUEANTE de fechamento visual — precisa de print no aparelho.
2. Testar o arquivamento em um show real de ponta a ponta (feito em laboratório em 29/11; falta produção).
3. Migrar o apoio para aparelho (muda o ID do documento e a Rule de delete).
4. Unificar a configuração do Firebase entre as duas telas. normalizar e esc já estão no fila.js; resta a config, que exige mover a inicialização e testar as duas telas juntas.
5. RESOLVIDO: índice de shows em `show/{numero}`, sem Rule nova.
6. Afordância visual dos cards compactos (chevron). O acesso por teclado e o aria-expanded já estão feitos; falta o indicador visual, que depende de print do celular.
7. Migrar o apoio para aparelho. NÃO FAZER ANTES DO SHOW: exige publicar Rule nova e invalida clientes com HTML em cache, que gravariam apoios sem o campo e seriam recusados.

## 8. Dívida técnica conhecida
- A configuração do Firebase está duplicada em pedidos.html e mesa.html. normalizar e esc saíram para o fila.js em 94fdf57.
- 44efc3d (28/11/2026): removidos o bloco órfão do chip, a regra duplicada .hist .hora, a regra morta .pedido .acoes button e a duplicação do transition do header; apoiosDoPedido no lugar do sombreamento de apoios; dadosApoio() unificou a escrita do apoio.
- 61bd77a: main em pedidos.html passou a envolver só o conteúdo, deixando cabeçalho e toast fora.
- 00202c2d (29/11/2026): confirmarNome(explicito); selo "VOCÊ" lendo localStorage; toast de apoiadores limitado a 5; apoios no novo show renomeado para apoiosDoShow; texto do confirm() corrigido.
- 342a70ff (29/11/2026): atualizarNomeUI repõe campoNome.value quando há nome salvo — fecha a regressão em que a pílula mostrava o nome e pedir() dizia "Digite seu nome primeiro".
- 914df9c (29/11/2026): barra de posição (#pos-bar, atualizarBarraPosicao, data-card, .destacado, body.tem-pos); guarda dataset.html no histórico público; app.css?v=21 nas duas telas.
- 4b6d794 (29/11/2026): título "Fila · show N"; "Show N · X concluída(s)"; arquivarEmLotes(operacoes); status 'encerrada' nos pendentes; limpeza de #lista-show e expandidos no novo show.
- 9ac5f59 (29/11/2026): build visível no rodapé das duas telas; contador de pedidos lendo localStorage; lixeira oculta no card compacto. FALHA DE PROCESSO: app.css foi alterado e as duas telas continuaram em ?v=21, então o CSS novo podia vir do cache enquanto o build já anunciava v22. Corrigido no commit seguinte.
- 94fdf57 (29/11/2026): normalizar e esc movidos para o fila.js (v=5 nas duas telas); build passando a ler as versões de CSS e JS do DOM; guarda de re-render e histAtual no histórico da mesa; histMostrando resetado na troca de show; lixeira oculta no card compacto.
- f5a8e85 (29/11/2026): foco visível nos cards da mesa; índice de shows em `show/{numero}` com fallback legado; aria-expanded e Enter/Espaço nos cards compactos; busca limpa ao editar o nome; guarda de re-render da fila. FALHA DE PROCESSO NOVAMENTE: app.css alterado e as duas telas presas em ?v=22, enquanto este documento já dizia v23. Resolvido em definitivo com a remoção do parâmetro de versão.
- A mesa tem dois h1 (um em #tela-pin, um em #painel). Como hidden remove o nó da árvore de acessibilidade, apenas um está exposto em cada momento. Não é defeito.
- songId é o índice do repertório: reordenar o repertorio.json desloca a referência de pedidos antigos.
- Contraste do --danger (#DC2626 sobre #0f0f0f, perto de 4:1) em textos pequenos.
- app.css está sem newline no fim do arquivo (cosmético).
- Espaços à direita após o fecho de atualizarBarraPosicao() e do listener de #pos-bar (cosmético).

## 9. Limites de leitura (ferramenta de leitura por URL)
Medido em 26/11/2026 (SHA 506e8c1), reconfirmado em 27/11/2026 (mesa.html em aa53607), em 28/11/2026 (SITE.md em f917c17) e em 29/11/2026 (SITE.md). Hipótese, não garantia: a leitura por URL corta arquivos a partir de ~12 KB.
Truncam na leitura por URL (usar o .txt anexado antes de propor ANTES/DEPOIS):
- repertorio.js (48 KB)
- index.html (31 KB)
- repertorio.css (21 KB)
- index.css (21 KB)
- repertorio.html (14 KB)
- pedidos.html (13 KB+)
- mesa.html
- script.js (13 KB)
- SITE.md
- repertorio.json (209 KB, não testado por URL)
Lidos inteiros por URL: app.css, base.css, conecte-se.css, conecte-se.html, fila.js, Rules do Firestore.md.
Regra de uso: arquivo em .txt enviado pelo dono é a fonte preferencial. Não consultar a API para conferir SHA de .txt, salvo pedido explícito.
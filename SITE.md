# SITE.md: documento técnico vivo (BullaAcoustic)

Atualizado em 28/11/2026, com base em 61bd77a (29/11/2026, 00:51 UTC), último commit de código.
Rules publicadas: "Rules do Firestore.md", versão do commit 381b5d0 (campo aparelho).
Site: https://guilhermebulla.github.io (GitHub Pages; repo raiz = site).
Este arquivo descreve o estado atual. Histórico fica no git.
Se o código divergir daqui, o código vence e este arquivo deve ser corrigido.
Restrições da chave e índices do Firebase Console não estão no repo: são relatados pelo dono.
As Rules publicadas são o conteúdo de "Rules do Firestore.md" na raiz.

## 1. Convenções de trabalho

- Antes de qualquer alteração: confirmar o HEAD pelo endpoint do commit (commits/{sha}), ler os arquivos pinados nesse SHA e declarar a base usada.
- A listagem commits?sha=main pode vir defasada. SHA citado pelo dono prevalece, com declaração.
- Ajustes: ANTES/DEPOIS com âncora exata. Alterar só o solicitado.
- Erros: pedir print ou saída do F12 antes de propor correção.
- O dono faz os commits. A IA não tem escrita no repo.
- Chave de API, senha e UID: nunca transcrever de print. Conferir por Ctrl+F.
- Repo editor-repertorio é privado. Não buscar arquivos dele na árvore do site.
- Cache: cada app.css e fila.js alterado sobe de versão nas duas telas (pedidos.html e mesa.html) no mesmo commit. Mudança só de espaço em branco não exige bump.
- Documentos vivos (este arquivo, base 4.9 e contexto) são atualizados sob pedido do dono. O SHA do cabeçalho é sempre o do último commit de código.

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
- pedidos.html (convidado): base.css, app.css?v=20, fila.js?v=4.
- mesa.html (músico): base.css, app.css?v=20, fila.js?v=4.
- base.css: estilos compartilhados (header, section, footer, container).
- app.css: estilos exclusivos de pedidos.html e mesa.html. Carregado após base.css. Rodapé sem !important: aceita a cascata.
- fila.js: ordenação única da fila (window.BullaFila.ordenarFila(todos, showAtual, apoios)). Usado pelas duas telas.
- repertorio.json: fonte única do repertório (~1.329 músicas). Campos: musica, artista, estilo[], idioma, ano. json-setlist.txt é obsoleto.
- Assets: hero-bg.webp (usado no index); og-image.jpg (og:image e twitter:image em index e conecte-se).

## 4. App Pedidos ao vivo

### 4.1 Fluxo

QR impresso → conecte-se.html (1º botão) → pedidos.html (convidado pede, sem login) → Firestore (projeto bulla-pedidos, southamerica-east1) → mesa.html (painel do músico, com login).

### 4.2 Coleção pedidos

- Campos no create (9 obrigatórios + 1 opcional): songId (int ≥ 0), title (1 a 100), artist (1 a 80), requester (1 a 40), requesterKey (1 a 40), status (= 'fila'), createdAt (timestamp), show (int ≥ 1), arquivado (= false), e opcionalmente aparelho (string de 8 a 64 caracteres).
- status: fila | tocada | pulada. finishedAt é gravado ao marcar tocada ou pulada.
- contouRodizio (true): gravado ao concluir; permanece após devolução.
- ordem (int, opcional): gravado em lote quando o músico reordena com ▲▼; removido ao concluir ou devolver. O card 1 mostra "Now" no lugar do ▲.
- requesterKey = nome normalizado (ver 4.4).
- aparelho = UUID gerado no navegador e guardado em localStorage (chave bullaAparelho). Identifica o aparelho, não a pessoa. Pedidos criados antes de 28/11/2026 não têm o campo.
- Devolver à fila: volta para status fila, perde ordem e finishedAt, recebe novo createdAt (vai ao fim do seu nível do rodízio) e mantém apoios e aparelho.

### 4.3 Subcoleção pedidos/{id}/apoios/{chave}

- Campos (5): requester, requesterKey, show, createdAt, arquivado.
- O ID do documento é o nome normalizado. Um apoio por nome por pedido.
- Create só com pedido em status fila e mesmo show do pedido; arquivado deve ser false.
- Update: apenas o campo arquivado, e só pelo músico (usado no arquivamento do show).
- Delete: pelo músico, ou pelo próprio convidado enquanto o pedido estiver em fila (requesterKey do apoio igual ao nome do documento).
- Leitura: collectionGroup('apoios') filtrado por show e por arquivado == false, nas duas telas. Índice de coleção-grupo (apoios, show ASC + arquivado ASC) — ver 4.7.

### 4.4 Normalização (função normalizar, pedidos.html)

NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, espaços colapsados. Usada em: busca (título e artista), selo "VOCÊ", duplicidade, requesterKey e ID do apoio. NÃO é usada no limite, que agora é por aparelho.

### 4.5 pedidos.html (convidado)

- Estrutura: `<header class="app-header">` (fora do `<main>`) → `#toast` → `<main>` → `<footer>`. O cabeçalho é landmark banner; o toast é position fixed e também fica fora do main.
- Cabeçalho: h1 logo, tagline e, abaixo, o bloco de nome (`.nome-slot`). Encolhe ao rolar: com window.scrollY > 40 recebe `.encolhido`, que reduz o logo para 1.05rem, esconde a tagline (max-height 0, opacity 0) e mantém o bloco de nome visível. Guarda de estado evita trabalho a cada pixel.
- Nome do convidado, sem chip: um único elemento visível por vez.
  - Sem nome salvo: aparece `#form-nome` (input `#nome` + botão ✓ `#btn-nome-ok`), com o campo vazio e o ✓ desabilitado. O campo já vem focado no fluxo natural; não há passo intermediário de "colocar nome".
  - Com nome salvo: aparece `#btn-nome`, uma pílula dourada com o nome.
  - Tocar na pílula: o formulário volta, o campo é limpo e recebe foco, o ✓ é desabilitado. Editar sem apagar manualmente.
  - Confirmar: pelo ✓ (submit do form) ou por Enter, e também pelo blur do campo enquanto o form está visível. Os três caminhos levam a `confirmarNome()`. Esvaziar e confirmar remove o nome salvo.
  - Nome em localStorage (bullaNome). Busca desabilitada e com placeholder "Informe seu nome para pedir" enquanto não houver nome.
- Contador "Seus pedidos na fila: X de 3", baseado em `p.aparelho === APARELHO` na fila do show atual. Classe `.cheio` em warn quando atinge o limite.
- Limite: 3 pendentes por aparelho, por show, validado no navegador. Independe do nome.
- Busca: todos os termos precisam bater; máximo de 20 resultados; ignora acento e caixa. Campo com aria-label. Resultados anunciados por #resultado-status (aria-live="polite", persistente).
- Ordem de checagem ao escolher música:
  1. Mesma música do mesmo nome no show: "Você já pediu esta música". Bloqueia, mesmo se já foi tocada ou pulada.
  2. Mesma música pendente de outra pessoa no show: vira apoio, com "Juntos somos mais! Seu pedido se juntou ao de [nome]!" seguido de "Essa música está em Nº na fila." quando a posição é conhecida.
  3. Limite de 3 pendentes do aparelho no show: aviso.
  4. Grava o pedido, com aparelho. Toast "Enviando pedido…" aparece antes da checagem.
- Apoio (coração) na fila pública: exige nome preenchido. Clicar registra o apoio; clicar de novo, com o mesmo nome, retira. Toast de 3 s: "Apoio registrado." ou "Apoio retirado.". Não há texto "apoiado" no botão; o estado vai em aria-pressed. Apoio não conta no limite. O botão mostra "♥ N".
- Fila pública: só show atual, status fila e arquivado false. Ordem: ordem manual > rodízio do show > apoios > chegada. Cada card: número, título, artista e, à direita, quem pediu com o coração abaixo. Selo "VOCÊ" (vertical, ao lado do número) no pedido do próprio nome.
- Render sem troca desnecessária: o HTML é comparado com o último gravado em `dataset.html`; se for idêntico, o innerHTML não é reescrito, o que evita perder o toque no coração durante uma atualização de outra pessoa. O foco do teclado é restaurado pelo `data-pid`.
- "Já rolaram" ao fim da fila pública: tocadas e puladas do show atual, com nome de quem pediu. Reaproveita os dados já assinados, sem consulta extra.
- Apoio negado pelas Rules (permission-denied, só em corrida, quando o pedido saiu da fila): "Esta música já saiu da fila. Atualize a página." Demais falhas: "Falha ao apoiar. Tente de novo.".
- Erros: falha de apoios mostra toast de erro (6 s); falha da fila mostra aviso no lugar da lista.
- Explicação da ordem, em texto discreto sob "Fila agora": "Quem já teve mais pedidos concluídos neste show fica para depois. Apoios desempatam. O músico pode ajustar a ordem."

### 4.6 mesa.html (músico)

- Login por e-mail e senha (Firebase Auth), sessão SESSION. Só o UID do músico entra.
- Fila em tempo real: show atual. Mesma ordem da fila pública. Apoios por show.
- Card 1: rótulo "Now" no lugar do ▲, destaque dourado, tipografia maior. Demais cards: ▲ e ▼ à esquerda, número, título, artista · solicitante · ♥ N, Tocada, Pular e lixeira no canto.
- Cards compactos: da linha 2 em diante o card nasce com `.compacto` — setas lado a lado com o número em uma linha, botões Tocada/Pular ocultos. Tocar no card expande; tocar de novo recolhe. O estado fica em `expandidos` (Set) e sobrevive aos re-renders.
- "♥ N" na mesa é botão (`.ver-apoios`). Tocar mostra toast "Apoiaram: [nomes]" ou "Nenhum apoio ainda.". Os nomes vêm de `apoiadores`, mapa montado no mesmo listener dos apoios; `apoios` continua sendo a contagem usada na ordenação.
- ▲▼ grava ordem em batch para os itens da fila. Lixeira com confirmação.
- Remover: apaga os apoios do pedido em batch (variável local `apoiosDoPedido`, sem sombrear o mapa global), junto com o pedido.
- Trava de 600 ms por card nas ações da fila (▲▼, Tocada, Pular, Remover): o card recebe .travado (opacity e pointer-events). Devolver à fila usa .ocupado no botão.
- Já rolaram: tocadas e puladas do show atual. Texto à esquerda; à direita, o horário acima e o botão "Devolver à fila" abaixo.
- Concluir (Tocada ou Pular) zera a ordem manual dos demais pendentes e grava contouRodizio.
- Iniciar novo show: confirmação ("Os pedidos pendentes serão encerrados..."). Antes de avançar o show, arquiva em lotes de até 450 operações todos os pedidos e apoios do show que termina (arquivado: true). Só depois grava show/atual com numero + 1. Se o arquivamento falhar, o show não avança e um toast de erro aparece. O botão fica desabilitado durante a operação.
- Shows anteriores: lista os números de show com tocadas/puladas anteriores ao atual. O botão abre, em modo leitura, o que rolou naquele show.
- Cabeçalho encolhe ao rolar, igual à pedidos.html.
- Erros: falha de apoios, de ordem, de remoção, de conclusão e de devolução mostra toast. Falha da fila mostra aviso na seção.

### 4.7 Firebase

- Projeto: bulla-pedidos.
- Authentication: só E-mail/senha. Anônimo, Google e GitHub desativados.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada, versão do commit 381b5d0.
  - pedidos: leitura se arquivado == false ou músico; create com 9 campos obrigatórios e aparelho opcional validado por aparelhoOk(); update e delete só pelo músico.
  - pedidos/{id}/apoios: get liberado para documento inexistente, arquivado false ou músico; list com arquivado false ou músico; create com validação, pedido em fila, mesmo show e arquivado false; update só do campo arquivado pelo músico; delete pelo músico ou pelo convidado enquanto o pedido está em fila.
  - coleção-grupo apoios: leitura se arquivado false ou músico.
  - show/{doc}: leitura pública; escrita só pelo músico.
- Índices: o de apoios (coleção-grupo) por show entrou em 27/11/2026. Com o filtro de arquivado acrescentado em 28/11/2026, o composto (show + arquivado) não está confirmado. O índice de pedidos (show + arquivado) também não está confirmado. O índice de aparelho (aparelho + status + show + arquivado) não está confirmado. Ver 5.1 e 5.2.
- Browser key: restrição de aplicativo sites guilhermebulla.github.io/*. localhost removido em 26/11; propagação a confirmar. Restrição de API: 4 APIs. A chave fica nos dois HTMLs; conferir por Ctrl+F.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com, bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade são validados só no navegador. As Rules não contam pedidos nem comparam músicas. Aceito para uso social; não tratar como proteção real.

## 5. Divergências e pontos abertos

1. ÍNDICE NÃO CONFIRMADO: a consulta de limite usa quatro igualdades (aparelho, status, show, arquivado). Se o composto não existir, a consulta lança erro, cai no catch de pedir() e nenhum pedido novo é gravado — o convidado vê "Falha ao enviar". Sem impacto nos pedidos já na fila. Testar com F12 aberto antes de qualquer show.
2. ÍNDICE NÃO CONFIRMADO: listener de pedidos (show + arquivado) e listener de apoios (show + arquivado). Mesmo risco, aplicado à leitura.
3. "Shows anteriores" nunca foi testado com dois shows reais.
4. carregarShowsAnteriores lê todos os pedidos com status tocada/pulada, de todos os shows, e agrupa em memória. Cresce com o histórico. Filtrar por arquivado == true exigiria índice novo (in + igualdade) — não fazer sem criar o índice. Solução limpa seria um documento de índice de shows.
5. Leitura pública de pedidos expõe tocados e pulados com o nome de quem pediu (aprovado pelo dono em 28/11/2026). O arquivamento no novo show fecha o acesso aos shows encerrados.
6. Apoio ainda identificado por nome normalizado: quem souber o nome de outra pessoa pode retirar aquele apoio (risco aceito). Migrar para aparelho exige mudar o ID do documento e a Rule de delete.
7. Pedidos criados antes de 28/11/2026 não têm aparelho: não entram na contagem do limite. Resolve-se no próximo show, sem migração.
8. Limite por aparelho tem as consequências esperadas: dois celulares da mesma pessoa somam 6 pedidos; aba anônima ou limpeza de dados zera o limite. Aceito como troca por menos burla que o nome.
9. Falhas de gravação na mesa aparecem como toast; não há aviso de falha depois do toque concluído.
10. Devolver à fila tem altura de 32 px, abaixo do mínimo de toque de 44 px. Aceito pelo teste do dono (28/11/2026).
11. Restrição de localhost na Browser key: confirmar propagação.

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
- Nome do convidado no cabeçalho, em pílula clicável que vira campo no próprio lugar, vazio ao abrir, com ✓ embutido; blur e Enter continuam confirmando. O chip "Pedindo como" foi removido em 28/11/2026 e não volta.
- Login do músico por e-mail e senha. Sem Google, GitHub ou login anônimo.
- Repertório: sem gospel (laicidade profissional). Marcas de equipamento só no Rider Técnico.
- Fila e apoios com falha de carga são visíveis ao usuário.
- Coração sem texto "apoiado": estado em aria-pressed.
- "Já rolaram" público, com nomes de quem pediu.
- Cabeçalho sticky encolhe ao rolar: logo menor, tagline oculta, bloco de nome visível.
- Cards compactos da linha 2 em diante na mesa, expandem ao toque.
- ♥ N na mesa abre a lista de quem apoiou em toast.
- Arquivamento no "Iniciar novo show": pedidos e apoios do show encerrado ficam com arquivado true antes de o show avançar.

## 7. Pendências técnicas (ordem de trabalho)

1. Criar e confirmar, na aba Manual, o índice de aparelho (aparelho + status + show + arquivado). BLOQUEANTE: sem ele, pedido novo falha.
2. Confirmar os índices de leitura: pedidos (show + arquivado) e apoios (show + arquivado).
3. Testar "Shows anteriores" com dois shows reais.
4. Validar no celular: títulos, rodapé, "Now", cards compactos, cabeçalho encolhido.
5. Testar o arquivamento de ponta a ponta: iniciar um show e conferir que pedidos e apoios do anterior ficaram com arquivado true.
6. Migrar o apoio para aparelho (muda o ID do documento e a Rule de delete).
7. Unificar normalizar, esc e configuração do Firebase entre as duas telas, movendo para fila.js com bump de cache nas duas.
8. Considerar um documento de índice de shows para eliminar a varredura de carregarShowsAnteriores.

## 8. Dívida técnica conhecida

- normalizar, esc e a configuração do Firebase estão duplicados em pedidos.html e mesa.html.
- 44efc3d (28/11/2026): removidos o bloco órfão do chip, a regra duplicada .hist .hora, a regra morta .pedido .acoes button e a duplicação do transition do header; apoiosDoPedido no lugar do sombreamento de apoios; dadosApoio() unificou a escrita do apoio.
- 61bd77a: main em pedidos.html passou a envolver só o conteúdo, deixando cabeçalho e toast fora.
- A mesa tem dois h1 (um em #tela-pin, um em #painel). Como o atributo hidden remove o nó da árvore de acessibilidade, apenas um está exposto em cada momento. Não é defeito; o item antigo foi encerrado.
- songId é o índice do repertório: reordenar o repertorio.json desloca a referência de pedidos antigos.
- Contraste do --danger (#DC2626 sobre #0f0f0f, perto de 4:1) em textos pequenos.

## 9. Limites de leitura (ferramenta de leitura por URL)

Medido em 26/11/2026 (SHA 506e8c1), reconfirmado em 27/11/2026 (mesa.html em aa53607) e em 28/11/2026 (SITE.md em f917c17). Hipótese, não garantia: a leitura por URL corta arquivos a partir de ~12 KB.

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

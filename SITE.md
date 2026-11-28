# SITE.md: documento técnico vivo (BullaAcoustic)

Atualizado em 28/11/2026, com base em f917c17 (18:37 UTC), último commit de código.
Site: https://guilhermebulla.github.io (GitHub Pages; repo raiz = site).
Este arquivo descreve o estado atual. Histórico fica no git.
Se o código divergir daqui, o código vence e este arquivo deve ser corrigido.
Restrições da chave e índices do Firebase Console não estão no repo: são relatados pelo dono. As Rules publicadas são o conteúdo de "Rules do Firestore.md" na raiz.

## 1. Convenções de trabalho
- Antes de qualquer alteração: confirmar o HEAD pelo endpoint do commit (commits/{sha}), ler os arquivos pinados nesse SHA e declarar a base usada.
- A listagem commits?sha=main pode vir defasada. SHA citado pelo dono prevalece, com declaração.
- Ajustes: ANTES/DEPOIS com âncora exata. Alterar só o solicitado.
- Erros: pedir print ou saída do F12 antes de propor correção.
- O dono faz os commits. A IA não tem escrita no repo.
- Chave de API, senha e UID: nunca transcrever de print. Conferir por Ctrl+F.
- Repo editor-repertorio é privado. Não buscar arquivos dele na árvore do site.
- Cache: cada app.css e fila.js alterado sobe de versão nas duas telas (pedidos.html e mesa.html) no mesmo commit.
- Documentos vivos (este arquivo e a base 4.7) são atualizados sob pedido do dono, não a cada commit. O SHA registrado no cabeçalho é sempre o do último commit de código.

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
- pedidos.html (convidado): base.css, app.css?v=16, fila.js?v=4.
- mesa.html (músico): base.css, app.css?v=16, fila.js?v=4.
- base.css: estilos compartilhados (header, section, footer, container).
- app.css: estilos exclusivos de pedidos.html e mesa.html. Carregado após base.css. Rodapé sem !important: aceita a cascata.
- fila.js: ordenação única da fila (window.BullaFila.ordenarFila(todos, showAtual, apoios)). Usado pelas duas telas.
- repertorio.json: fonte única do repertório (~1.329 músicas). Campos: musica, artista, estilo[], idioma, ano. json-setlist.txt é obsoleto.
- Assets: hero-bg.webp (usado no index); og-image.jpg (og:image e twitter:image em index e conecte-se).

## 4. App Pedidos ao vivo

### 4.1 Fluxo
QR impresso → conecte-se.html (1º botão) → pedidos.html (convidado pede, sem login) → Firestore (projeto bulla-pedidos, southamerica-east1) → mesa.html (painel do músico, com login).

### 4.2 Coleção pedidos
- Campos no create (8): songId (int ≥ 0), title (1 a 100), artist (1 a 80), requester (1 a 40), requesterKey (1 a 40), status (= 'fila'), createdAt (timestamp), show (int ≥ 1).
- status: fila | tocada | pulada. finishedAt é gravado ao marcar tocada ou pulada.
- contouRodizio (true): gravado ao concluir; permanece após devolução.
- ordem (int, opcional): gravado em lote quando o músico reordena com ▲▼; removido ao concluir ou devolver. O card 1 mostra "Now" no lugar do ▲.
- requesterKey = nome normalizado (ver 4.4).
- Devolver à fila: volta para status fila, perde ordem e finishedAt, recebe novo createdAt (vai ao fim do seu nível do rodízio) e mantém apoios.

### 4.3 Subcoleção pedidos/{id}/apoios/{chave}
- Campos (4): requester, requesterKey, show, createdAt.
- O ID do documento é o nome normalizado. Um apoio por nome por pedido.
- Create só com pedido em status fila e mesmo show do pedido. Update negado.
- Delete: pelo músico, ou pelo próprio convidado enquanto o pedido estiver em fila (requesterKey do apoio igual ao nome do documento). Leitura pública.
- Leitura: collectionGroup('apoios') filtrado por show == showAtual, nas duas telas. Índice de coleção-grupo (apoios, campo show, ASC) criado no console em 27/11/2026.

### 4.4 Normalização (função normalizar, pedidos.html)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, espaços colapsados. Usada em: busca (título e artista), contador, selo "VOCÊ", limite, duplicidade, requesterKey e ID do apoio.

### 4.5 pedidos.html (convidado)
- Nome salvo em localStorage (bullaNome).
- Com nome confirmado (Enter ou saída do campo): chip "Pedindo como: [nome] / Alterar" e busca liberada. O chip será substituído por nome no cabeçalho (pendência).
- Sem nome: campo visível e busca desabilitada. Alterar reabre o campo e bloqueia a busca até confirmar. Esvaziar e confirmar remove o nome salvo.
- Contador "Seus pedidos na fila: X de 3", do show atual.
- Busca: todos os termos precisam bater; máximo de 20 resultados; ignora acento e caixa. Campo com aria-label. Resultados anunciados por #resultado-status (aria-live="polite", persistente).
- Ordem de checagem ao escolher música:
  1. Mesma música do mesmo nome no show: "Você já pediu esta música". Bloqueia, mesmo se já foi tocada ou pulada.
  2. Mesma música pendente de outra pessoa no show: vira apoio, com "Juntos somos mais! Seu pedido se juntou ao de [nome]!".
  3. Limite de 3 pendentes do show: aviso.
  4. Grava o pedido. Toast "Enviando pedido…" aparece antes da checagem.
- Apoio (coração) na fila pública: exige nome preenchido. Clicar registra o apoio; clicar de novo, com o mesmo nome, retira. Toast de 3 s: "Apoio registrado." ou "Apoio retirado.". Não há texto "apoiado" no botão; o estado vai em aria-pressed. Apoio não conta no limite. O botão mostra "♥ N".
- Fila pública: só show atual e status fila. Ordem: ordem manual > rodízio do show > apoios > chegada. Cada card: número, título, artista e, à direita, quem pediu com o coração abaixo. Selo "VOCÊ" (vertical, ao lado do número) no pedido do próprio nome.
- "Já rolaram" ao fim da fila pública: tocadas e puladas do show atual, com nome de quem pediu. Reaproveita os dados já assinados, sem consulta extra.
- Apoio negado pelas Rules (permission-denied, só em corrida, quando o pedido saiu da fila): "Esta música já saiu da fila. Atualize a página." Demais falhas: "Falha ao apoiar. Tente de novo.".
- Tocados e pulados ficam legíveis pela leitura pública da coleção (decisão de 26/11, mantida; ver seção 5).
- Erros: falha de apoios mostra toast de erro (6 s); falha da fila mostra aviso no lugar da lista.

### 4.6 mesa.html (músico)
- Login por e-mail e senha (Firebase Auth), sessão SESSION. Só o UID do músico entra.
- Fila em tempo real: show atual e status fila. Mesma ordem da fila pública. Apoios por show.
- Card 1: rótulo "Now" no lugar do ▲, destaque dourado. Demais cards: ▲ e ▼ à esquerda, número, título, artista · solicitante · ♥ N, Tocada, Pular e lixeira no canto.
- ▲▼ grava ordem em batch para os itens da fila. Lixeira com confirmação.
- Remover: apaga os apoios do pedido em batch, junto com o pedido. Falha mostra alerta.
- Trava de 600 ms por card nas ações da fila (▲▼, Tocada, Pular, Remover): o card recebe .travado (opacity e pointer-events) durante a trava. Devolver à fila usa .ocupado no botão.
- Já rolaram: tocadas e puladas do show atual. Cada item tem o texto à esquerda e, à direita, o horário acima e o botão "Devolver à fila" abaixo.
- Concluir (Tocada ou Pular) zera a ordem manual dos demais pendentes e grava contouRodizio.
- Iniciar novo show: confirmação ("Os pedidos pendentes serão encerrados..."). Grava show/atual com numero + 1.
- Erros: falha de apoios, de ordem, de remoção, de conclusão e de devolução mostra alerta (alert). Falha da fila mostra aviso na seção.

### 4.7 Firebase
- Projeto: bulla-pedidos.
- Authentication: só E-mail/senha. Anônimo, Google e GitHub desativados.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada. Lido integralmente no SHA f917c17.
  - pedidos: leitura pública; create com validação; update e delete só pelo músico.
  - pedidos/{id}/apoios: leitura pública; create com validação e pedido em fila do mesmo show; update negado; delete pelo músico ou pelo próprio convidado enquanto o pedido está em fila.
  - show/{doc}: leitura pública; escrita só pelo músico.
- Índices: apoios (coleção-grupo) por show, criado em 27/11/2026.
- Browser key: restrição de aplicativo sites guilhermebulla.github.io/*. localhost removido em 26/11; propagação a confirmar. Restrição de API: 4 APIs. A chave fica nos dois HTMLs; conferir por Ctrl+F.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com, bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade são validados só no navegador. As Rules não contam pedidos nem comparam músicas. Aceito para uso social; não tratar como proteção real.

## 5. Divergências e pontos abertos
1. Pedidos pendentes criados antes da normalização com acento (chave "joão") não entram na contagem de quem digita "joao". Mitigação: encerrar o show em andamento ou ajustar pelo console.
2. Nome que normaliza para "." ou ".." gera ID de apoio inválido; a ação mostra "Falha ao apoiar". Caso raro, não tratado.
3. Leitura pública de pedidos expõe tocados e pulados com o nome de quem pediu, inclusive na fila pública (aprovado pelo dono em 28/11/2026). Marcador "· pulada" no público: sugestão de ocultar, sem decisão.
4. Restrição de localhost na Browser key: confirmar propagação e testar pedidos e mesa.
5. Devolver à fila não confere o limite de 3 pendentes. Aceito (decisão de 27/11/2026).
6. Ordem manual (▲▼) vence o rodízio até a próxima conclusão de pedido. Aceito (decisão de 27/11/2026).
7. Remover um pedido na mesa apaga seus apoios em lote, junto com o pedido.
8. Delete do apoio pelo convidado: quem souber o nome normalizado de outra pessoa pode retirar aquele apoio. Risco aceito pelo dono (28/11/2026).
9. Falhas de gravação na mesa (ordem, conclusão, devolução, remoção) aparecem só como alert. Não há aviso de falha após o toque: o botão ou card volta ao normal. Melhoria opcional em 7.7.
10. Devolver à fila tem altura de 32 px, abaixo do mínimo de toque de 44 px. Aceito pelo teste do dono (28/11/2026); subir para 36 px se houver erro de toque.

## 6. Decisões fechadas (não reabrir sem decisão explícita do dono)
- Sem drag & drop. Reordenação por ▲▼. Remoção só pela lixeira, com confirmação.
- Sem confirmação antes do pedido.
- Rodízio por show. Fila encerra entre shows.
- Duplicidade: mesma música (título e artista normalizados), mesmo nome, mesmo show, bloqueada mesmo após tocada ou pulada.
- Apoio: só em pedidos pendentes. Um por nome normalizado por pedido por show. Não conta no limite. Visível na mesa e na fila pública. Desempata só dentro do mesmo nível de rodízio. ▲▼ vence sempre. Pode ser retirado pelo próprio convidado (toggle, 28/11/2026).
- Limite de 3 pendentes por nome, por show, validado no navegador. Devolver não confere o limite (aceito).
- Devolver disponível para tocadas e puladas.
- Trava de 600 ms nas ações da mesa, com feedback por card ou botão.
- Busca e nome ignoram acento e caixa. Tolerância a erro de digitação: fora.
- Chip "Pedindo como": camada de atrito, não barreira. Será substituído pelo nome no cabeçalho (proposta do dono).
- Login do músico por e-mail e senha. Sem Google, GitHub ou login anônimo.
- Repertório: sem gospel (laicidade profissional). Marcas de equipamento só no Rider Técnico.
- Fila e apoios com falha de carga são visíveis ao usuário.
- Coração sem texto "apoiado": estado em aria-pressed (28/11/2026).
- "Já rolaram" público, com nomes de quem pediu (28/11/2026).

## 7. Pendências técnicas
1. Validação visual no celular (dono): títulos e rodapé. O chip será substituído (item 6).
2. Confirmar no console que a Rule de delete do apoio está publicada (pré-requisito do toggle do convidado).
3. Aprovado, não implementado: lista de apoiadores ao tocar em ♥ N na mesa (mesa.html).
4. Aprovado em direção, não implementado: cards compactos da linha 2 em diante na mesa, que expandem ao toque; ▲▼ e ♥ permanecem visíveis.
5. A definir: cabeçalho que encolhe ao rolar, mantendo BullaAcoustic e linha dourada, e que se junta ao cabeçalho sticky definitivo quando o card 1 chega ao topo.
6. Proposta do dono, não implementado: nome de quem pede no cabeçalho, alinhado à esquerda e clicável para trocar, com BullaAcoustic à direita. Substitui o chip "Pedindo como".
7. Opcional, não aprovado: aviso de falha de gravação na mesa (catch dos batches com toast em vez de alert), e substituição dos demais alerts da mesa por toast. Ver 5.9.
8. Opcional, não aprovado: h1 duplicado em mesa.html (uma tela oculta) e fila pública como lista semântica (ol/li).
9. Testar rodízio com apoios em dois celulares (dono).
10. Revisar <main> em pedidos.html e validar a busca com leitor de tela real.
11. Confirmar propagação da restrição de localhost na Browser key (console).
12. Candidato, não aprovado: contraste do --danger (#DC2626 sobre #0f0f0f, perto de 4:1) em textos pequenos.
13. Candidato, não aprovado: songId é o índice do repertório. Se o repertorio.json for reordenado, pedidos antigos passam a apontar para outra música.

## 8. Limites de leitura (ferramenta de leitura por URL)
Medido em 26/11/2026, SHA 506e8c1, e confirmado em 27/11/2026 (mesa.html em aa53607 truncou) e em 28/11/2026 (SITE.md em f917c17 truncou). Hipótese, não garantia: a leitura por URL corta arquivos a partir de ~12 KB.
Truncam na leitura por URL (usar o .txt anexado antes de propor ANTES/DEPOIS):
- repertorio.js (48 KB)
- index.html (31 KB)
- repertorio.css (21 KB)
- index.css (21 KB)
- repertorio.html (14 KB)
- pedidos.html (13 KB+)
- mesa.html (truncou em 27/11/2026)
- script.js (13 KB)
- SITE.md (truncou em 28/11/2026)
- repertorio.json (209 KB, não testado por URL; presumido truncado; só relevante se o repertório for editado)
Lidos inteiros por URL (não precisam de .txt): app.css, base.css, conecte-se.css, conecte-se.html, fila.js, Rules do Firestore.md.
Regra de uso: arquivo em .txt enviado pelo dono é a fonte preferencial. Não consultar a API para conferir SHA de .txt, salvo pedido explícito.

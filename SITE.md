# SITE.md: documento técnico vivo (BullaAcoustic)

Atualizado em 28/11/2026, com base em 2f4d935 (20:09 UTC), último commit de código. Rules publicadas: 888b042 (20:54 UTC, só Rules).
Site: https://guilhermebulla.github.io (GitHub Pages; repo raiz = site).
Este arquivo descreve o estado atual. Histórico fica no git.
Se o código divergir daqui, o código vence e este arquivo deve ser corrigido.
Restrições da chave e índices do Firebase Console não estão no repo: são relatados pelo dono. As Rules publicadas são o conteúdo de "Rules do Firestore.md" na raiz.

## 0. Estado real (prioridade para a próxima conversa)
- Testados e aprovados em 28/11/2026: fila pública, apoio (registrar e retirar), "Juntos somos mais", limite e duplicidade.
- Item 1 (leitura restrita ao show atual) NÃO fechado: o arquivamento no "Iniciar novo show" não está implementado. Pedidos de shows anteriores seguem com arquivado: false e legíveis pela API.
- Índice composto de pedidos (show ASC + arquivado ASC, coleção) não confirmado na aba Manual.
- "Shows anteriores" (mesa) não testado com dados reais.
- Dados de dev de pedidos e apoios apagados manualmente em 28/11/2026, sem valor histórico. Limpeza de apoios retornou 0: não há órfãos.
- Mensagem "Esta música já saiu da fila. Atualize a página." cobre qualquer permission-denied de apoio (ver 7.13).

## 1. Convenções de trabalho
- Antes de qualquer alteração: confirmar o HEAD pelo endpoint do commit (commits/{sha}), ler os arquivos pinados nesse SHA e declarar a base usada.
- A listagem commits?sha=main pode vir defasada. SHA citado pelo dono prevalece, com declaração.
- Ajustes: ANTES/DEPOIS com âncora exata. Alterar só o solicitado.
- Erros: pedir print ou saída do F12 antes de propor correção.
- O dono faz os commits. A IA não tem escrita no repo.
- Chave de API, senha e UID: nunca transcrever de print. Conferir por Ctrl+F.
- Repo editor-repertorio é privado. Não buscar arquivos dele na árvore do site.
- Cache: cada app.css e fila.js alterado sobe de versão nas duas telas (pedidos.html e mesa.html) no mesmo commit.
- Documentos vivos (este arquivo, base 4.8 e contexto) são atualizados sob pedido do dono. O SHA do cabeçalho é sempre o do último commit de código.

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
- conecte-se.html + conecte-se.css. Tokens locais. O 1º botão aponta para pedidos.html.
- pedidos.html (convidado): base.css, app.css?v=16, fila.js?v=4. Meta robots noindex.
- mesa.html (músico): base.css, app.css?v=16, fila.js?v=4. Meta robots noindex.
- base.css: estilos compartilhados (header, section, footer, container).
- app.css: estilos exclusivos de pedidos.html e mesa.html. Carregado após base.css. Rodapé sem !important.
- fila.js: ordenação única da fila (window.BullaFila.ordenarFila(todos, showAtual, apoios)). Usado pelas duas telas.
- repertorio.json: fonte única do repertório (~1.329 músicas). Campos: musica, artista, estilo[], idioma, ano. json-setlist.txt é obsoleto.
- Assets: hero-bg.webp (usado no index); og-image.jpg (og:image e twitter:image em index e conecte-se).

## 4. App Pedidos ao vivo

### 4.1 Fluxo
QR impresso → conecte-se.html (1º botão) → pedidos.html (convidado pede, sem login) → Firestore (projeto bulla-pedidos, southamerica-east1) → mesa.html (painel do músico, com login).

### 4.2 Coleção pedidos
- Create (9 campos obrigatórios): songId (int ≥ 0), title (1 a 100), artist (1 a 80), requester (1 a 40), requesterKey (1 a 40), status (= 'fila'), createdAt (timestamp), show (int ≥ 1), arquivado (= false).
- status: fila | tocada | pulada. finishedAt é gravado ao marcar tocada ou pulada.
- contouRodizio (true): gravado ao concluir; permanece após devolução.
- ordem (int, opcional): gravado em lote quando o músico reordena com ▲▼; removido ao concluir ou devolver. O card 1 mostra "Now" no lugar do ▲.
- arquivado (bool): false em todo pedido novo. Só o músico altera. Hoje nenhum pedido é arquivado (ver 7.1).
- requesterKey = nome normalizado (ver 4.4).
- Devolver à fila: volta para status fila, perde ordem e finishedAt, recebe novo createdAt (vai ao fim do seu nível do rodízio) e mantém apoios.
- Update e delete: só pelo músico.

### 4.3 Subcoleção pedidos/{id}/apoios/{chave}
- Campos (5): requester, requesterKey, show, createdAt, arquivado (= false).
- O ID do documento é o nome normalizado. Um apoio por nome por pedido.
- Create só com pedido em status fila, mesmo show do pedido e arquivado false.
- Update: só o campo arquivado, e só pelo músico. Convidado não altera apoio.
- Delete: pelo músico, ou pelo próprio convidado enquanto o pedido estiver em fila (requesterKey do apoio igual ao nome do documento).
- Leitura de documento (get): liberada se o documento não existe (o convidado verifica antes de apoiar), se arquivado é false, ou para o músico.
- Leitura em lista (collectionGroup): só com arquivado == false na consulta, ou pelo músico.
- Índice de coleção de grupo apoios (show ASC, arquivado ASC): criado na aba Manual em 28/11/2026, em uso.

### 4.4 Normalização (função normalizar, pedidos.html)
NFD, remove diacríticos, minúsculas, "/" vira espaço, trim, espaços colapsados. Usada em: busca (título e artista), contador, selo "VOCÊ", limite, duplicidade, requesterKey e ID do apoio.

### 4.5 pedidos.html (convidado)
- Nome salvo em localStorage (bullaNome).
- Com nome confirmado (Enter ou saída do campo): chip "Pedindo como: [nome] / Alterar" e busca liberada. O chip será substituído por nome no cabeçalho (pendência).
- Sem nome: campo visível e busca desabilitada. Alterar reabre o campo e bloqueia a busca até confirmar. Esvaziar e confirmar remove o nome salvo.
- Contador "Seus pedidos na fila: X de 3", do show atual.
- Busca: todos os termos precisam bater; máximo de 20 resultados; ignora acento e caixa. Resultados anunciados por #resultado-status (aria-live="polite").
- Consultas públicas (fila, apoios, duplicidade e limite) sempre filtram arquivado == false. Sem esse filtro, o Firestore nega a consulta inteira.
- Ordem de checagem ao escolher música:
  1. Mesma música do mesmo nome no show: "Você já pediu esta música". Bloqueia, mesmo se já foi tocada ou pulada.
  2. Mesma música pendente de outra pessoa no show: vira apoio, com "Juntos somos mais! Seu pedido se juntou ao de [nome]!".
  3. Limite de 3 pendentes do show: aviso.
  4. Grava o pedido com arquivado: false. Toast "Enviando pedido…" aparece antes da checagem.
- Após gravar, o toast informa a posição ("Você está em Nº na fila.") quando o servidor confirma o pedido (hasPendingWrites falso).
- Apoio (coração) na fila pública: exige nome preenchido. Clicar registra; clicar de novo, com o mesmo nome, retira. Toast de 3 s: "Apoio registrado." ou "Apoio retirado.". Não há texto "apoiado" no botão; o estado vai em aria-pressed, com aria-label contendo a contagem. Apoio não conta no limite. O botão mostra "♥ N".
- Fila pública: só show atual e status fila. Ordem: ordem manual > rodízio do show > apoios > chegada. Cada card: número, título, artista e, à direita, quem pediu com o coração abaixo. Selo "VOCÊ" (vertical, ao lado do número) no pedido do próprio nome.
- "Já rolaram" ao fim da fila pública: tocadas e puladas do show atual, com nome de quem pediu.
- Apoio negado pelas Rules: "Esta música já saiu da fila. Atualize a página." Demais falhas: "Falha ao apoiar. Tente de novo.". A mesma mensagem cobre qualquer permission-denied (ver 7.13).
- Erros de carga: apoios mostra toast de erro (6 s); fila mostra aviso no lugar da lista; show/atual mostra aviso de fila indisponível.

### 4.6 mesa.html (músico)
- Login por e-mail e senha (Firebase Auth), sessão SESSION. Só o UID do músico entra.
- Fila em tempo real: show atual e status fila. Mesma ordem da fila pública. Apoios do show atual.
- Card 1: rótulo "Now" no lugar do ▲, destaque dourado. Demais cards: ▲ e ▼ à esquerda, número, título, artista · solicitante · ♥ N, Tocada, Pular e lixeira no canto.
- ▲▼ grava ordem em batch para os itens da fila. Lixeira com confirmação.
- Remover: apaga os apoios do pedido em batch, junto com o pedido.
- Trava de 600 ms por card nas ações da fila (▲▼, Tocada, Pular, Remover): o card recebe .travado. Devolver à fila usa .ocupado no botão.
- Já rolaram: tocadas e puladas do show atual. Horário à direita acima, botão "Devolver à fila" abaixo.
- Shows anteriores: um botão por show anterior (com contagem de músicas tocadas ou puladas). Ao abrir, lista as músicas e quem pediu. Só leitura.
- Concluir (Tocada ou Pular) zera a ordem manual dos demais pendentes e grava contouRodizio.
- Iniciar novo show: confirmação. Grava show/atual com numero + 1. NÃO arquiva os pedidos e apoios do show que termina (ver 7.1).
- Erros: falhas de carga e de gravação (ordem, remoção, conclusão, devolução, novo show) mostram toast de erro (6 s). Confirmações de remoção e de novo show continuam em confirm(). Não há alert() no arquivo.

### 4.7 Firebase
- Projeto: bulla-pedidos. Banco (default), southamerica-east1.
- Authentication: só E-mail/senha. Anônimo, Google e GitHub desativados.
- Rules: "Rules do Firestore.md" na raiz é a verdade publicada. Lido integralmente no SHA 888b042.
  - pedidos: leitura se arquivado == false ou músico; create com 9 campos e validação; update e delete só pelo músico.
  - pedidos/{id}/apoios: get liberado para documento inexistente, arquivado false ou músico; list com arquivado == false ou músico; create com validação, pedido em fila do mesmo show e arquivado false; update só do campo arquivado pelo músico; delete pelo músico ou pelo convidado enquanto o pedido está em fila.
  - /{path=**}/apoios: leitura com arquivado == false ou músico.
  - show/{doc}: leitura pública; escrita só pelo músico.
- Índices compostos (aba Manual, Criar índice estruturado):
  - apoios, coleção de grupo, show ASC + arquivado ASC: criado em 28/11/2026, em uso.
  - pedidos, coleção, show ASC + arquivado ASC: status não confirmado (ver 7.2).
- Índice de campo único apoios/show: existia (aba Automático, isenção).
- Dados de dev: pedidos e apoios de teste apagados em 28/11/2026. Não há migração pendente.
- Browser key: restrição de aplicativo sites guilhermebulla.github.io/*. localhost removido em 26/11; propagação a confirmar. Restrição de API: 4 APIs. A chave fica nos dois HTMLs; conferir por Ctrl+F.
- Domínios autorizados: localhost, bulla-pedidos.firebaseapp.com, bulla-pedidos.web.app, guilhermebulla.github.io.
- Limite de 3 e duplicidade são validados só no navegador. As Rules não contam pedidos nem comparam músicas. Aceito para uso social; não tratar como proteção real.

## 5. Divergências e pontos abertos
1. Leitura pela API de pedidos de shows anteriores ainda liberada, porque o arquivamento não existe (ver 7.1). A fila pública já filtra pelo show atual.
2. Pedidos pendentes criados antes da normalização com acento não entram na contagem de quem digita sem acento. Sem efeito hoje: dados de dev apagados.
3. Nome que normaliza para "." ou ".." gera ID de apoio inválido; a ação mostra "Falha ao apoiar". Caso raro, não tratado.
4. Leitura pública de pedidos expõe tocados e pulados com o nome de quem pediu (aprovado pelo dono em 28/11/2026). Marcador "· pulada" no público: sugestão de ocultar, sem decisão.
5. Restrição de localhost na Browser key: confirmar propagação e testar pedidos e mesa.
6. Devolver à fila não confere o limite de 3 pendentes. Aceito (27/11/2026).
7. Ordem manual (▲▼) vence o rodízio até a próxima conclusão de pedido. Aceito (27/11/2026).
8. Remover um pedido na mesa apaga seus apoios em lote, junto com o pedido.
9. Delete do apoio pelo convidado: quem souber o nome normalizado de outra pessoa pode retirar aquele apoio. Risco aceito pelo dono (28/11/2026).
10. Falhas de gravação na mesa mostram toast, mas o card ou botão volta ao normal sem reverter a ação. Melhoria em 7.14.
11. Devolver à fila tem altura de 32 px, abaixo do mínimo de toque de 44 px. Aceito pelo teste do dono (28/11/2026); subir para 36 px se houver erro de toque.
12. Apoio e limite só são validados no navegador. Sem aparelho identificado, duas pessoas com o mesmo nome compartilham limite e apoio (ver 7.9).

## 6. Decisões fechadas (não reabrir sem decisão explícita do dono)
- Sem drag & drop. Reordenação por ▲▼. Remoção só pela lixeira, com confirmação.
- Sem confirmação antes do pedido.
- Rodízio por show. Fila encerra entre shows. Leitura pública restrita ao show atual via campo arquivado (aprovado em 28/11/2026; arquivamento pendente, ver 7.1).
- Duplicidade: mesma música (título e artista normalizados), mesmo nome, mesmo show, bloqueada mesmo após tocada ou pulada.
- Apoio: só em pedidos pendentes. Um por nome normalizado por pedido por show. Não conta no limite. Visível na mesa e na fila pública. Desempata só dentro do mesmo nível de rodízio. ▲▼ vence sempre. Pode ser retirado pelo próprio convidado (toggle).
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
- Rótulo "Now" no card 1 da mesa (decisão do dono; "Próxima" revertido em 28/11/2026).
- Shows anteriores na mesa, por show, só leitura (aprovado em 28/11/2026).

## 7. Pendências técnicas (ordem de trabalho)
1. Arquivamento no "Iniciar novo show" (mesa.html): batch que grava arquivado: true nos pedidos e apoios do show que termina, em lotes de até 450 operações. A Rule já permite. Aprovado; não implementado. Fecha o item 1.
2. Confirmar na aba Manual o índice de pedidos (coleção, show ASC + arquivado ASC). Necessário para limite e duplicidade.
3. Testar "Shows anteriores" com dois shows reais (pedidos tocados e pulados no show 1, novo show 2).
4. Validação visual no celular: títulos, rodapé e rótulo "Now" (dono).
5. Aprovado, não implementado: lista de apoiadores ao tocar em ♥ N na mesa.
6. Aprovado em direção, não implementado: cards compactos da linha 2 em diante na mesa, que expandem ao toque; ▲▼ e ♥ visíveis.
7. A definir: cabeçalho que encolhe ao rolar (BullaAcoustic + linha dourada), juntando-se ao sticky definitivo quando o card 1 chega ao topo.
8. Proposta do dono, não implementado: nome de quem pede no cabeçalho, clicável para trocar, substituindo o chip "Pedindo como".
9. Identificador de aparelho (aprovado; recomendação: aparelho para limite e apoio, nome para exibição). Exige campo novo nas Rules (create de pedidos e apoios) e UUID em localStorage. Continua sendo conveniência do navegador, não barreira.
10. Teste de rodízio com apoios em dois celulares (dono).
11. Revisar <main> em pedidos.html e validar a busca com leitor de tela real.
12. Confirmar propagação da restrição de localhost na Browser key.
13. Candidato, não aprovado: mensagem específica para permission-denied de apoio, separando "saiu da fila" de falha de regra.
14. Candidato, não aprovado: aviso de falha pós-toque com reversão do card ou botão (ver 5.10).
15. Candidato, não aprovado: normalizar, esc e configuração do Firebase estão duplicados entre pedidos.html e mesa.html. Só unificar com bump de cache nas duas telas e teste completo.
16. Candidato, não aprovado: h1 duplicado em mesa.html (tela oculta) e fila como lista semântica (ol/li).
17. Candidato, não aprovado: songId é o índice do repertório. Se o repertorio.json for reordenado, pedidos antigos apontam para outra música.
18. Candidato, não aprovado: ocultar o marcador "· pulada" na fila pública (ver 5.4).
19. Candidato, não aprovado: contraste do --danger (#DC2626 sobre #0f0f0f, perto de 4:1) em textos pequenos.

## 8. Limites de leitura (ferramenta de leitura por URL)
Medido em 26/11/2026, SHA 506e8c1, e confirmado em 27/11/2026 (mesa.html em aa53607 truncou) e em 28/11/2026 (SITE.md em f917c17 truncou). Hipótese, não garantia: a leitura por URL corta arquivos a partir de ~12 KB.
Truncam na leitura por URL (usar o .txt anexado antes de propor ANTES/DEPOIS):
- repertorio.js (48 KB), index.html (31 KB), repertorio.css (21 KB), index.css (21 KB), repertorio.html (14 KB), pedidos.html (13 KB+), mesa.html (truncou em 27/11/2026), script.js (13 KB), SITE.md (truncou em 28/11/2026), repertorio.json (209 KB, não testado; presumido truncado; só relevante se o repertório for editado).
Lidos inteiros por URL (não precisam de .txt): app.css, base.css, conecte-se.css, conecte-se.html, fila.js, Rules do Firestore.md.
Regra de uso: arquivo em .txt enviado pelo dono é a fonte preferencial. Não consultar a API para conferir SHA de .txt, salvo pedido explícito.

# AGENTS.md — contrato de trabalho

Leia este arquivo inteiro antes de propor qualquer coisa. Ele descreve processo,
não código.

**Orçamento: 10 KB.** Ao encostar no limite, mova detalhe para `docs/`.

## 1. Linha de base — obrigatória na primeira linha

Toda resposta que afirme algo sobre o repositório começa com:

```
Base: {sha curto} ({data UTC}) · fonte: {API/tree/raw/txt} · leitura: {integral | truncada em <ponto>} · não verificado: {o quê}
```

Sem essa linha, a resposta está inválida. Refaça.

**Trabalhar** — propor ANTES/DEPOIS, corrigir, explicar — exige o arquivo. O
`.txt` do dono basta.

**Afirmar estado** — "o arquivo está assim", "o HEAD é X" — exige leitura pinada
nesta sessão. Sem ela, escreva `não verificado` no campo e continue trabalhando.

## 2. Conferência — duas chamadas

```
https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/commits?per_page=5&sha=main
https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/git/trees/{HEAD}?recursive=1
```

- A árvore prova o HEAD. A listagem de commits pode vir defasada: é ponto de
  partida, nunca prova.
- SHA citado pelo dono: confirme em `commits/{sha}`. Se existir e não for o
  HEAD, declare e informe o mais novo.
- `truncated` avisa se a listagem está incompleta. Não afirme ausência de
  arquivo com leitura parcial.
- `patch` vem truncado. A mensagem de commit não é fonte de estado. Leia o
  arquivo.

Leitura pinada:

```
https://raw.githubusercontent.com/guilhermebulla/guilhermebulla.github.io/{SHA}/{caminho}
```

Nunca por branch. Nunca com `/main/` no caminho. Caminho é case-sensitive;
espaço vira `%20`.

## 3. Limites de leitura

O limiar é ~12 KB. Acima disso a leitura por URL trunca e a fonte passa a ser o
`.txt` do dono.

Meça pelo campo `size` de `git/trees/{HEAD}`. Não use memória nem lista fixa.

Todo lote declara quais arquivos precisam vir em `.txt` (§5.1).

`AGENTS.md` e `base.css` são os legíveis mais próximos do limiar. Se crescerem,
o corte é neles.

## 4. Fonte por arquivo

1. `.txt` anexado pelo dono nesta conversa. É a versão atual por contrato. Não
   peça confirmação de SHA, data ou hash. Reporte divergência só se a API
   revelar commit posterior ou blob diferente.
2. Leitura pinada no SHA confirmado.
3. Arquivo já lido neste SHA não é relido.

Arquivo ausente não trava o trabalho. Peça `.txt` só quando a leitura truncar e
o trecho faltante for necessário para o ANTES. Peça o arquivo específico, com
extensão, e siga com o que não depende dele.

**Armadilha do leitor de URL:** ele pode decodificar entidades HTML e colapsar
linha em branco. A segunda é silenciosa: um arquivo com `|---|---|` volta sem o
separador, e a tabela parece quebrada. Não monte ANTES a partir da leitura.
Releia, peça o `.txt` ou declare a distorção. Nunca acuse defeito em documento
sem ter visto o fonte real.

## 5. ANTES/DEPOIS

- ANTES literal, copiado do arquivo real, com a linha de âncora.
- DEPOIS autocontido.
- Se o ANTES não casar, releia o arquivo. Nunca presuma estado.
- Conte ocorrências de todo `const`, `function`, `id` ou listener que o DEPOIS
  declare. Se já existe, é ajuste ou remoção, nunca adição. Declare a contagem.
- Confira cada variável contra o escopo real da função e cada `id` contra o DOM
  da tela de destino.
- Ao mover markup entre telas, confira cada `id` citado no script de destino.
- Termine com a tabela: `| Ordem | Arquivo | O que muda | Status | Dependência |`.

### 5.1 Lote executável

Entregue 15–20 blocos numerados de uma vez. Cada bloco traz ANTES/DEPOIS
autocontido, ordem e dependência.

O dono aplica num commit, testa em tela e reverte só o bloco que reprovar.

Bloco que reabre decisão fechada (`ARQUITETURA.md` §8) vai separado e marcado.

Todo conjunto que toca `app.css` ou `fila.js` termina com o bloco de bump,
numerado — mesmo que a mudança seja só um comentário.

Antes do lote, declare: arquivos que precisam vir em `.txt` (§3), contagem de
ocorrências e o que fica fora com o motivo.

## 6. Onde está a verdade

1. O código no SHA confirmado. Se divergir da documentação, o código vence e a
   documentação é corrigida.
2. `docs/ARQUITETURA.md` — estado técnico.
3. `docs/DADOS.md` — Firestore: coleções, campos, Rules, índices.
4. `.txt` anexado pelo dono.
5. Memória de conversa anterior. A mais fraca: descarte em conflito.

`Rules do Firestore.md` é a verdade publicada no console. Nunca mande o dono
conferir o console.

Negócio, carreira e posicionamento não estão neste repositório.

## 7. Mapa de leitura

| Tarefa | Leia |
|---|---|
| Abrir a sessão, saber o que está validado | `docs/ESTADO.md` — é curto e se lê sempre |
| CSS, cor, espaçamento, cabeçalho | `docs/ARQUITETURA.md` §2 · `docs/ESTILO.md` |
| Fila da mesa, cards, operações | `docs/ARQUITETURA.md` §6 |
| Convidado: busca, nome, apoio | `docs/ARQUITETURA.md` §5 |
| Campos, Rules, índices | `docs/DADOS.md` |
| O que falta fazer | `docs/PENDENCIAS.md` |
| Decisão de produto | `docs/ARQUITETURA.md` §8 |
| Comando de console, limpeza | **nada.** `docs/OPERACAO.md` é do dono e a IA não lê (§8.10) |
| Bug sem explicação pelas regras | `docs/HISTORICO.md` — **só a linha do incidente** (§8.11) |

`docs/HISTORICO.md` é índice de uma linha por incidente. Não se lê de rotina e
não se lê inteiro nem com `.txt`: leia a linha do sintoma e pare. A narrativa
completa vive no histórico do Git do arquivo, para o dono, nunca para a IA.
`docs/ESTADO.md` é o único documento lido em toda sessão: validação em
aparelho, bloqueios e ordem de anexo. Ele não repete SHA, versão, decisão nem
fila — aponta para quem é dono do fato.

## 8. Regras invioláveis

1. Altere só o que foi pedido.
2. Bump no mesmo commit de qualquer alteração em `app.css` ou `fila.js`,
   inclusive comentário. A versão vive em `--build-app-css` e `BullaFila.versao`.
3. Nunca adicione `?v=N` em `<link>` ou `<script>`.
4. Não invente cor, fonte nem espaçamento. Os tokens vivem em `base.css`.
   `app.css` declara `--warn`, `--danger` e a exceção de `prefers-contrast`.
5. O dono faz os commits. O agente não escreve no repositório.
6. apiKey, senha e UID nunca são transcritos, nem em documento nem em print.
7. Não renomeie `*.html`. São as URLs publicadas.
8. Não crie `package.json`, bundler, framework nem etapa de build. O Pages serve
   os arquivos como estão.
9. Não crie documento novo para uma seção de dez linhas. Cresça o existente.
10. `docs/OPERACAO.md` é documento do dono. A IA não lê, não cita e não edita sem
    pedido expresso. Serve para o dono operar o console. A IA sabe fazê-lo sem
    essa ajuda.
11. `docs/HISTORICO.md` não se lê, exceto por pedido expresso do dono ou por
    sintoma que as regras vigentes não expliquem. Nesse caso, leia só a linha do
    incidente; a narrativa não se consulta. Arquivo grande aqui é falha do
    documento, não do leitor.
12. `docs/ESTADO.md` é a foto volátil e o único arquivo lido em toda sessão.
    Não declara SHA, versão, decisão nem fila: aponta. Cabe em 40 linhas, e
    cópia de fato alheio nele é erro — apague e deixe o ponteiro.    

## 9. Armadilhas de CSS

- `span` dentro de card pede prefixo de tag: `span.agora-tag`,
  `span.apoio-count`. Sem ele, perde para `.pedido span`.
- Todo `:hover` com fundo vive em `@media (hover: hover) and (pointer: fine)`.
  No iOS o `:hover` gruda depois do toque.
- Estado que muda o `display` do pai declara o próprio `display`.
- `render()` reescreve o `innerHTML` de `#fila-titulo`. Nenhum botão dentro
  daquele `h2`.
- Nada de `backdrop-filter` no cabeçalho.
- Layout não interpola. Elemento que muda de posicionamento entre dois estados
  salta no primeiro frame; para não aparecer no destino antes da hora, ele
  precisa sumir antes e voltar depois.
- `@media (hover: hover)` desliga todo o hover do app quando o navegador
  reporta `pointer: none`. Em 04/12/2026 isso gerou dois diagnósticos errados.
  Antes de concluir "o hover quebrou", rode `matchMedia` das quatro features no
  console e teste numa janela que reporte `true`. Não troque por `any-hover`:
  ele volta a disparar hover em iPad com trackpad.

## 10. Antes de commit que altere o site publicado

1. **[IA]** Data, número ou versão mudou e está replicada em todos os lugares?
   Procure em `index.html`, `repertorio.html`, meta `og:description`, JSON-LD,
   `docs/` e no README do perfil.
2. **[DONO]** A `og-image.jpg` está coerente com o texto atual? É a primeira
   coisa que um contratante vê. Nenhuma ferramenta lê a arte.
3. **[IA]** O rodapé das duas telas mostra a versão certa? Bump feito no mesmo
   commit?
4. **[DONO]** Os links do README do perfil respondem?
5. **[IA]** `repertorio.json` do site e do repo `karaoke` continuam o mesmo blob?

Rode esta lista sempre que o commit tocar conteúdo publicado, não só código.

## 11. Contexto de uso

A mesa é operada a um braço de distância, com uma mão, sob luz de palco. Todo
alvo de toque segue essa realidade, não a de um mouse.

`font-size: 16px` em campo de busca é obrigatório. Abaixo disso o Safari iOS dá
zoom automático.

Vibração não existe no Safari iOS. Áudio depende de gesto prévio.

## 12. Manutenção

- Descreva processo. Estado técnico vive em `docs/`.
- Toda regra nasceu de um erro real. Não remova uma sem remover o motivo.
- Este arquivo não guarda histórico. O que mudou vive em `docs/HISTORICO.md`.
- Orçamento: 10 KB.
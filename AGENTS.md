# AGENTS.md — contrato de trabalho

Instruções para qualquer agente de IA que trabalhe neste repositório. Leia este
arquivo inteiro antes de propor qualquer coisa. Ele não descreve o código: diz
como trabalhar nele.

## 1. Regra zero — não afirme nada sobre o repositório sem ler o repositório

Nenhuma afirmação sobre o estado do código vale sem leitura nesta sessão. Vale
para "o arquivo tem", "a função faz", "a versão é".

Duas chamadas, em lote:

1. `https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/commits?per_page=5&sha=main`
2. `https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/git/trees/{HEAD}?recursive=1`

Leia sempre pinado no SHA confirmado, pela URL crua:

`https://raw.githubusercontent.com/guilhermebulla/guilhermebulla.github.io/{SHA}/{arquivo}`

Nunca leia por branch. Nunca use `/main/` no caminho. Nunca trate a listagem
`commits?per_page=5` como prova de HEAD: ela já devolveu SHA defasado com HEAD
mais novo existindo. A prova de HEAD é a árvore de `{HEAD}` responder.

O campo `truncated` da árvore e o campo `size` de cada arquivo dizem o que se
pode ler direto. Acima de ~12 KB espere corte na leitura por URL: peça o `.txt`
ao dono em vez de trabalhar com leitura parcial.

## Limites de leitura — derivados da árvore do HEAD

Nunca memorize esta lista: ela sai do campo `size` do `git/trees/{HEAD}`.
Em `5660eef` (02/12/2026), a divisão é:

Legíveis pinados: README.md · fila.js · Rules do Firestore.md ·
docs/PENDENCIAS.md · conecte-se.css · AGENTS.md · docs/DADOS.md ·
docs/HISTORICO.md · conecte-se.html · DEV.md · docs/OPERACAO.md ·
docs/ESTILO.md · base.css

Truncam (peça o .txt ao dono): script.js · repertorio.html · repertorio.css ·
index.css · docs/ARQUITETURA.md · index.html · pedidos.html · app.css ·
SITE.md · repertorio.js · mesa.html · repertorio.json

`base.css` está a 920 bytes do limiar. Se crescer, passa a truncar.

Se um `.txt` foi anexado pelo dono, ele é, por contrato, a versão atual do
arquivo. Não peça confirmação de SHA, data ou hash.

## 2. Onde está a verdade

Precedência, do mais forte para o mais fraco:

1. O código no SHA confirmado. Se divergir da documentação, o código vence e a
   documentação está errada.
2. `docs/ARQUITETURA.md` — estado técnico do código.
3. `docs/DADOS.md` — Firestore: coleções, campos, Rules, índices.
4. `.txt` anexado pelo dono.
5. Memória de conversa anterior. A mais fraca de todas: descarte-a em conflito.

Negócio, carreira e posicionamento não estão neste repositório.

## 3. Mapa de leitura — leia o que a tarefa exige, e só

| Tarefa | Leia |
|---|---|
| CSS, cor, espaçamento, cabeçalho | `docs/ARQUITETURA.md` §2, §5, §6 |
| Fila da mesa, cards, operações | `docs/ARQUITETURA.md` §1, §4, §6 |
| Convidado: busca, nome, apoio | `docs/ARQUITETURA.md` §1, §4, §5 |
| Campos, Rules, índices | `docs/DADOS.md` |
| O que falta fazer | `docs/PENDENCIAS.md` |
| Decisão de produto | `docs/ARQUITETURA.md` §8 |
| Comando de console, limpeza de dados | `docs/OPERACAO.md` |
| Bug sem explicação pelas regras | `docs/HISTORICO.md` |

Não leia o repositório inteiro para alterar uma linha. `docs/HISTORICO.md` não
se lê por padrão: é arquivo de diagnóstico e só serve para sintoma obscuro.

## 4. Regras que não se negociam

1. Altere ESTRITAMENTE o que foi pedido. Nada de melhoria de passagem.
2. Bump de versão no MESMO commit de qualquer alteração em `app.css` ou
   `fila.js` — inclusive alteração que só mexe em comentário. O arquivo muda, a
   versão muda. `--build-app-css` no CSS, `BullaFila.versao` no JS.
3. Nunca adicione `?v=N` em `<link>` ou `<script>`. A versão declarada dentro de
   cada arquivo é o mecanismo. Fora isso é regressão.
4. Não invente cor, fonte ou espaçamento. Os tokens vivem em `base.css` e estão
   listados em `docs/ARQUITETURA.md` §2. `app.css` pode declarar `--warn` e
   `--danger` e mais nada.
5. O dono faz os commits. O agente não escreve no repositório.
6. apiKey, senha e UID nunca são transcritos em documento nem em print.
7. Não renomeie `*.html`. Eles são as URLs publicadas, e uma delas está impressa
   em QR code físico.
8. Não crie `package.json`, bundler, framework nem etapa de build. O Pages serve
   os arquivos como estão.

## 5. Formato de entrega

- **ANTES** literal, copiado do arquivo real, com a linha de âncora.
- **DEPOIS** autocontido: quem colar não precisa procurar mais nada.
- Se o ANTES não casar com o arquivo, releia. Não presuma.
- Conte ocorrências antes de propor `const`, `function`, `id` ou listener. Se já
  existe, a proposta é ajuste ou remoção, nunca adição.
- Confira cada variável contra o escopo real da função e cada `id` contra o DOM
  da tela de destino. Identificador inexistente não estoura na leitura: estoura
  quando o caminho é percorrido, e derruba o script do ponto em diante.
- Se o leitor de URL devolver entidades HTML decodificadas (`&` onde o arquivo
  tem `&amp;`), não monte ANTES a partir dele. Releia ou peça o `.txt`.

## 6. Armadilhas que já custaram bug em produção

Detalhe em `docs/ARQUITETURA.md` §2.3 e `docs/HISTORICO.md`. Se for tocar em CSS,
estas cinco valem antes de qualquer outra coisa:

- `span` dentro de card precisa de prefixo de tag no seletor (`span.agora-tag`,
  `span.apoio-count`). Sem ele a especificidade perde para `.pedido span`.
- Todo `:hover` com fundo vive dentro de `@media (hover: hover) and (pointer:
  fine)`. No iOS o `:hover` gruda depois do toque.
- Estado que muda o `display` do pai declara o próprio `display` explicitamente.
- `render()` reescreve o `innerHTML` de `#fila-titulo` a cada snapshot: nenhum
  botão pode viver dentro daquele `h2`.
- Não use `backdrop-filter` no cabeçalho. Já foi testado e removido; a causa do
  sumiço no iOS é a viewport visual do WebKit.

## 7. Quando pedir arquivo ao dono

Só quando a leitura pinada truncar e o trecho faltante for necessário para o
ANTES. Peça o arquivo específico, com extensão, e continue a parte do trabalho
que não depende dele.

## 8. Contexto de uso que muda decisão de interface

A mesa é operada a um braço de distância, com uma mão, sob luz de palco. Todo
alvo de toque segue essa realidade, não a de um mouse. `font-size: 16px` em
campo de busca é obrigatório, não preferência: abaixo disso o Safari iOS dá zoom
automático. Vibração não existe no Safari iOS. Áudio depende de gesto prévio.
# AGENTS.md — contrato de trabalho

Instruções para qualquer agente de IA que trabalhe neste repositório. Leia este
arquivo inteiro antes de propor qualquer coisa. Ele não descreve o código: diz
como trabalhar nele.

**Orçamento deste arquivo: 10 KB.** Ele precisa ser legível pinado sempre. Se
chegar a 10 KB, pare de crescer e mova detalhe para `docs/`.

## 1. A linha de base — obrigatória, na primeira linha, sem exceção

Toda resposta que afirme algo sobre o repositório começa com exatamente:

```
Base: {sha curto} ({data UTC}) · fonte: {API/tree/raw/txt} · leitura: {integral | truncada em <ponto>} · não verificado: {o quê}
```

Sem essa linha, a resposta está inválida e deve ser refeita.

Esta regra separa dois verbos que não são o mesmo:

- **Trabalhar** — propor ANTES/DEPOIS, corrigir, explicar — exige o arquivo,
  não a conferência. O `.txt` anexado pelo dono basta (§4.1). Conferência não
  é pré-requisito para trabalhar.
- **Afirmar estado** — "o arquivo está assim", "o HEAD é X", "a versão é Y" —
  exige leitura pinada nesta sessão. Sem ela, marque `não verificado` no campo
  correspondente e **continue trabalhando** com o que tem.

Sem conferência, a linha de base fica assim — e o trabalho segue:

**Por que esta regra existe.** O modo de falha mais comum deste projeto é a IA
responder de memória antes de conferir. Isso já aconteceu várias vezes. Uma
instrução que diz "confira o repositório" não pode ser auditada; uma linha de
base pode — em um segundo, olhando a primeira linha. Não é burocracia: é o
único ponto de checagem que existe.

## 2. Conferência — duas chamadas, em lote

```
https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/commits?per_page=5&sha=main
https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/git/trees/{HEAD}?recursive=1
```

- **A árvore prova o HEAD.** A listagem `commits?per_page=5` já devolveu SHA
  defasado com HEAD mais novo existindo. Ela é ponto de partida, nunca prova.
- Se o dono citar um SHA, confirme em `commits/{sha}`. Se existir e não for o
  HEAD, declare e informe o mais novo.
- O campo `truncated` da árvore diz se a listagem está completa. **Não afirme
  ausência de arquivo com base em leitura parcial.**
- `patch` vem truncado com "…" e a mensagem de commit não é fonte de estado.
  **Nunca conclua conteúdo a partir de patch.** Se a alteração importa, leia o
  arquivo.

Leitura sempre pinada no SHA confirmado:

```
https://raw.githubusercontent.com/guilhermebulla/guilhermebulla.github.io/{SHA}/{caminho}
```

Nunca por branch. Nunca com `/main/` no caminho. Caminho é case-sensitive e
espaço vira `%20`.

## 3. Limites de leitura — derivados da árvore, nunca memorizados
O limiar é ~12 KB: acima disso a leitura por URL trunca e a fonte passa a ser o
`.txt` do dono. **Meça pelo campo `size` de `git/trees/{HEAD}`**, nunca por
memória e nunca por lista fixa aqui — uma lista fixa envelhece no commit
seguinte e já mentiu. Toda proposta de lote declara quais arquivos precisam vir
em `.txt` (§5.1).
`SITE.md` e `DEV.md` foram apagados em 02/12/2026. Se algum texto ainda os
citar, o texto está velho.
`AGENTS.md` e `base.css` são os dois legíveis mais próximos do limiar. Contrato
que não se lê inteiro não serve, e CSS de fundação que não se lê inteiro não se
revisa: se crescerem, o corte é neles.


## 4. Fonte por arquivo e pedido de anexo

1. `.txt` anexado pelo dono nesta conversa — é, por contrato, a versão atual.
   Não peça confirmação de SHA, data ou hash. Divergência só se reporta se a
   API revelar commit posterior ou blob diferente.
2. Leitura pinada no SHA confirmado.
3. Arquivo já lido neste SHA não é relido.

**Arquivo ausente nunca trava o trabalho.** Peça `.txt` só quando a leitura
truncar e o trecho faltante for necessário para o ANTES. Peça o arquivo
específico, com extensão, e continue a parte que não depende dele.

**Armadilha do leitor de URL:** ele pode devolver entidades HTML decodificadas
(`&` onde o arquivo tem `&amp;`). Se isso acontecer, **não monte ANTES a partir
da leitura**: releia, peça o `.txt` ou declare a distorção. Nunca reproduza o
trecho "como veio".

## 5. ANTES/DEPOIS — disciplina de entrega

- **ANTES** literal, copiado do arquivo real, com a linha de âncora.
- **DEPOIS** autocontido: quem colar não precisa procurar mais nada.
- Se o ANTES não casar, releia o arquivo. **Nunca presuma estado.**
- Conte ocorrências de todo `const`, `function`, `id` ou listener que o DEPOIS
  declare. Se já existe, a proposta é ajuste ou remoção, nunca adição.
  Declare a contagem.
- Confira cada variável contra o escopo real da função, e cada `id` contra o DOM
  da tela de destino. Identificador inexistente não estoura na leitura: estoura
  quando o caminho é percorrido, e derruba o script do ponto em diante.
- Ao mover markup entre telas, confira cada `id` citado no script de destino.
- Termine com tabela-resumo: `| Ordem | Arquivo | O que muda | Status | Dependência |`.

### 5.1 Lote executável — formato padrão
Aprovação etapa por etapa é o gargalo, não a garantia. Por padrão, entregue
15–20 blocos numerados de uma vez, cada um com ANTES/DEPOIS autocontido, ordem
e dependência. O dono aplica num commit, testa em tela e reverte só o bloco que
reprovar. Bloco que reabre decisão fechada (`ARQUITETURA.md` §8) vai separado
e marcado. Todo conjunto que toca `app.css` ou `fila.js` termina com o bloco de
bump, numerado — mesmo que a mudança seja só um comentário. Antes do lote,
declare: arquivos que precisam vir em `.txt`
(§3), contagem de ocorrências e o que fica fora com o motivo.

## 6. Onde está a verdade

1. O código no SHA confirmado. Se divergir da documentação, **o código vence** e
   a documentação está errada.
2. `docs/ARQUITETURA.md` — estado técnico.
3. `docs/DADOS.md` — Firestore: coleções, campos, Rules, índices.
4. `.txt` anexado pelo dono.
5. Memória de conversa anterior — a mais fraca. Descarte-a em conflito.

`Rules do Firestore.md` é a verdade do console publicado. **Nunca mande o dono
conferir o console.**

Negócio, carreira e posicionamento não estão neste repositório.

## 7. Mapa de leitura — leia o que a tarefa exige, e só

| Tarefa | Leia |
|---|---|
| CSS, cor, espaçamento, cabeçalho | `docs/ARQUITETURA.md` §2 · `docs/ESTILO.md` |
| Fila da mesa, cards, operações | `docs/ARQUITETURA.md` §6 |
| Convidado: busca, nome, apoio | `docs/ARQUITETURA.md` §5 |
| Campos, Rules, índices | `docs/DADOS.md` |
| O que falta fazer | `docs/PENDENCIAS.md` |
| Decisão de produto | `docs/ARQUITETURA.md` §8 |
| Comando de console, limpeza | `docs/OPERACAO.md` |
| Bug sem explicação pelas regras | `docs/HISTORICO.md` |

`docs/HISTORICO.md` **não se lê por padrão**: é diagnóstico e só serve a
sintoma obscuro.

## 8. Regras que não se negociam

1. Altere ESTRITAMENTE o que foi pedido. Nada de melhoria de passagem.
2. Bump de versão no MESMO commit de qualquer alteração em `app.css` ou
   `fila.js` — inclusive alteração que só mexe em comentário. O arquivo muda, a
   versão muda. Ocorre em `--build-app-css` e em `BullaFila.versao`.
3. Nunca adicione `?v=N` em `<link>` ou `<script>`. A versão dentro de cada
   arquivo é o mecanismo. Fora isso é regressão.
4. Não invente cor, fonte nem espaçamento. Os tokens vivem em `base.css`.
   `app.css` pode declarar `--warn` e `--danger` e mais nada.
5. O dono faz os commits. O agente não escreve no repositório.
6. apiKey, senha e UID nunca são transcritos, nem em documento nem em print.
7. Não renomeie `*.html`. São as URLs publicadas, e uma está em QR code físico.
8. Não crie `package.json`, bundler, framework nem etapa de build. O Pages
   serve os arquivos como estão.
9. Não crie documento novo para uma seção de dez linhas. Cresça o existente.

## 9. Armadilhas que já custaram bug em produção

Detalhe em `docs/ARQUITETURA.md` §2.3 e `docs/HISTORICO.md`. Tocar em CSS exige
estas cinco antes de qualquer outra coisa:

- `span` dentro de card pede prefixo de tag (`span.agora-tag`,
  `span.apoio-count`). Sem ele, perde para `.pedido span`.
- Todo `:hover` com fundo vive em `@media (hover: hover) and (pointer: fine)`.
  No iOS o `:hover` gruda depois do toque.
- Estado que muda o `display` do pai declara o próprio `display`.
- `render()` reescreve o `innerHTML` de `#fila-titulo`: nenhum botão dentro
  daquele `h2`.
- Nada de `backdrop-filter` no cabeçalho. Testado e removido; a causa do sumiço
  no iOS é a viewport visual do WebKit.

## 10. Antes de commit que altere o site publicado

Cinco perguntas, trinta segundos. Marcação indica quem consegue verificar:

1. **[IA]** Alguma data, número ou versão mudou e está replicada em todos os
   lugares? Procure em `index.html`, `repertorio.html`, meta `og:description`,
   JSON-LD, `docs/` e no README do perfil.
2. **[DONO]** A `og-image.jpg` está coerente com o texto atual? É a primeira
   coisa que um contratante vê ao receber o link. Nenhuma ferramenta lê a arte.
3. **[IA]** O rodapé das duas telas do app mostra a versão certa? Bump feito no
   mesmo commit?
4. **[DONO]** Os links do README do perfil respondem? Ele aponta para arquivos
   deste repositório.
5. **[IA]** `repertorio.json` do site e do repo `karaoke` continuam o mesmo blob?

O item 2 é o mais exposto e o único que não tem solução automática. **Rode esta
lista sempre que o commit tocar conteúdo publicado**, não só código.

## 11. Contexto de uso que muda decisão de interface

A mesa é operada a um braço de distância, com uma mão, sob luz de palco. Todo
alvo de toque segue essa realidade, não a de um mouse. `font-size: 16px` em
campo de busca é obrigatório, não preferência: abaixo disso o Safari iOS dá zoom
automático. Vibração não existe no Safari iOS. Áudio depende de gesto prévio.

## 12. Manutenção

- Este arquivo descreve **processo**, não código. Estado técnico vive em `docs/`.
- Toda regra aqui nasceu de um erro real. Não remova uma sem remover o motivo.
- Orçamento: 10 KB. Ao encostar no limite, mova o detalhe para `docs/` e deixe
  um ponteiro.
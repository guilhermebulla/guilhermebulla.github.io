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
https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/commits?per_page=1
https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/contents/app.css?ref=main
https://api.github.com/repos/guilhermebulla/guilhermebulla.github.io/git/trees/{HEAD}?recursive=1
```

- Nenhum endpoint sozinho prova o HEAD. Cruze `commits?per_page=1` com
  `commits?path={arquivo}&per_page=1` e use o mais novo; se discordarem, é cache
  e isso se declara. `contents/{caminho}?ref=main` (campo `sha` do blob) prova o
  arquivo publicado.
- Em 10/12/2026, dois endpoints mentiram no mesmo dia: `git/refs/heads/main`
  devolveu `c873ec9` com `30dcc82` no ar, e `commits?per_page=1` devolveu
  `30dcc82` com `1c49c2d` no ar. `commits?path=` acertou nas duas vezes.
- SHA citado pelo dono: confirme em `commits/{sha}`. Se existir e não for o
  HEAD, declare e informe o mais novo.
- `truncated` avisa se a árvore está incompleta. Não afirme ausência de arquivo
  com leitura parcial.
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

Todo conjunto que toca `tokens.css`, `base.css`, `app.css` ou `fila.js` termina
com o bloco de bump, numerado — mesmo que a mudança seja só um comentário.

Antes do lote, declare: arquivos que precisam vir em `.txt` (§3), contagem de
ocorrências e o que fica fora com o motivo.

Depois da tabela, entregue a mensagem do commit, pronta para copiar: formato de
`docs/GIT.md` §5, uma linha, `area: o que mudou`. Diga **o que mudou**, não
quais arquivos mudaram — o diff já lista os arquivos. Mensagem que enumera
arquivo não informa estado nem intenção.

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
| Commitar, hook, checklist pré-commit, PowerShell vs VS Code | `docs/GIT.md` |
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
2. Bump no mesmo commit de qualquer alteração em `tokens.css`, `base.css`,
   `app.css` ou `fila.js`, inclusive comentário. A versão vive em
   `--build-tokens-css`, `--build-base-css`, `--build-app-css` e
   `BullaFila.versao`.
3. Nunca adicione `?v=N` em `<link>` ou `<script>`.
4. Não invente cor, fonte nem espaçamento. Os tokens vivem em `tokens.css`.
   `app.css` declara `--warn`, `--danger` e a exceção de `prefers-contrast`.
5. O dono faz os commits. O agente não escreve no repositório.
6. apiKey, senha e UID nunca são transcritos, nem em documento nem em print.
7. Não renomeie `*.html`. São as URLs publicadas.
8. Nada que rode no deploy. Sem bundler e sem etapa de build: o Pages serve os
   arquivos como estão. Ferramenta local vive em `tools/` e nenhum HTML a
   referencia.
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
13. Prova em aparelho é o relato do dono em texto. A IA não vê a tela: não se
    pede print nem vídeo. O relato entra em `docs/ESTADO.md` §2 com data e
    origem — é o que impede um "validado" esquecido de virar verdade eterna.   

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

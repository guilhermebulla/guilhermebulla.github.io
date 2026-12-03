# DADOS.md — Firestore: coleções, campos, Rules e índices

Escopo: o modelo de dados do app Pedidos ao vivo. Coleções, campos, validação,
quem pode escrever e quais índices existem.
NÃO contém: o porquê das regras de negócio (`ARQUITETURA.md` §8), comandos de
console (`OPERACAO.md`), nem ordem de trabalho (`PENDENCIAS.md`).

Última revisão: 02/12/2026 · código `936b5002`

## 1. Projeto e região

- Projeto Firebase: `bulla-pedidos`
- Região: `southamerica-east1`
- Authentication: **só e-mail/senha**. Anônimo, Google e GitHub desativados.
- Existe **uma única conta** no projeto. O ramo "conta sem permissão" do código
  não é testável sem criar uma segunda. A proteção real é o UID check no cliente
  mais `ehMusico()` nas Rules.

## 2. Coleção `pedidos`

### 2.1 Campos

Create exige **9 campos**. A Rule usa `keys().hasOnly([...])`: campo novo no
create faz o Firestore **negar a escrita** até as Rules serem republicadas.

| Campo | Tipo | Regra |
|---|---|---|
| `songId` | int | ≥ 0. É o índice do `repertorio.json` |
| `title` | string | 1–100, `.matches('[^<>]*')` |
| `artist` | string | 1–80, `.matches('[^<>]*')` |
| `requester` | string | 1–40, `.matches('[^<>]*')` |
| `requesterKey` | string | 1–40, `.matches('[^<>]*')`. Nome normalizado |
| `status` | string | no create: `'fila'` |
| `createdAt` | timestamp | `serverTimestamp()` |
| `show` | int | ≥ 1 |
| `arquivado` | bool | `false` no create |
| `aparelho` | string | **opcional**, 8–64. Validado por `aparelhoOk()` |

### 2.2 Campos gravados depois, por update

- `finishedAt` (timestamp): gravado ao marcar tocada ou pulada.
- `contouRodizio` (bool `true`): gravado ao concluir. **Permanece após devolver.**
- `ordem` (int): gravada em lote pelo ▲▼. Removida ao concluir ou devolver.

### 2.3 Máquina de estados

```
fila ──► tocada   (finishedAt, contouRodizio)
  │
  ├────► pulada   (finishedAt, contouRodizio)
  │
  └────► encerrada   (só no arquivamento do show)
```

- `encerrada` **só nasce** no arquivamento. `fila.js` a exclui da fila e do
  rodízio.
- O histórico filtra **apenas** `tocada` e `pulada`.
- Devolver à fila: volta a `status: 'fila'`, apaga `ordem` e `finishedAt`,
  recebe novo `createdAt`, **mantém** apoios e aparelho. Não confere o limite
  de 3.

### 2.4 `aparelho`

UUID do navegador em `localStorage`, chave `bullaAparelho`. Identifica **o
aparelho**, não a pessoa. Pedidos anteriores a 28/11/2026 não têm o campo.

Identidade do convidado no cliente = `aparelho` + `requesterKey`. Contador,
barra de posição e limite usam a mesma regra — por isso nunca discordam entre
si.

## 3. Subcoleção `pedidos/{id}/apoios/{chave}`

| Campo | Tipo |
|---|---|
| `requester` | string, `.matches('[^<>]*')` |
| `requesterKey` | string, `.matches('[^<>]*')` |
| `show` | int |
| `createdAt` | timestamp |
| `arquivado` | bool |

O **ID do documento é o nome normalizado**. Consequência: um apoio por nome por
pedido, e quem souber o nome de outra pessoa pode retirar aquele apoio. Risco
aceito.

- **Create:** só com o pedido em `status: 'fila'`, mesmo show e
  `arquivado: false`.
- **Update:** só o campo `arquivado`, só pelo músico.
- **Delete:** pelo músico, ou pelo convidado com pedido em fila.
- **Leitura:** `collectionGroup('apoios')` com `show` e `arquivado == false`,
  nas duas telas.

### 3.1 Por que o estado "virou apoio" vive no localStorage

O create de apoios usa `keys().hasOnly([...])`. Um campo novo (por exemplo
`viaPedido`) faria o Firestore negar a escrita até as Rules serem republicadas.
Por isso a marca "este pedido meu virou apoio" vive em `localStorage`, na chave
`bullaJuntas`, no formato:

```json
{ "<show>": ["idPedido", "..."] }
```

Lida por `lerJuntas()` no snapshot de `show/atual`, escrita por `marcarJunta()`
e apagada por `desmarcarJunta()` quando o convidado retira o apoio pelo coração.
As duas escritas renderizam na hora: a fita não pode depender da ordem de
chegada do snapshot de `apoios` (`HISTORICO.md` A14).
Custo aceito: limpar dados do site apaga a fita, não o apoio.

## 4. Coleção `show`

- `show/atual` — documento único. Campos: `numero` (int) e `titulo` (string,
  opcional, até 40 caracteres).
- `show/{numero}` — índice de show encerrado. Campos: `numero`, `concluidas`,
  `pedidos`, `encerradoEm`, `titulo`.

`show/atual` é ignorado pela listagem de shows anteriores por não ter `numero`
com tipo garantido.

## 5. Rules publicadas

A verdade das Rules é o arquivo **`Rules do Firestore.md`** na raiz do repo. Ele
está idêntico ao console desde 01/12/2026. Não peça conferência no console.

Resumo do que cada coleção permite:

| Coleção | Leitura | Escrita |
|---|---|---|
| `pedidos` | `arquivado == false` **ou** músico | create com os 9 campos; update e delete com `ehMusico()`, **sem validação de campos** |
| `apoios` | get liberado para documento inexistente, `arquivado false` ou músico; list com `arquivado false` ou músico | create validado; update só de `arquivado` pelo músico; delete pelo músico ou pelo convidado com pedido em fila |
| `collectionGroup('apoios')` | `arquivado false` ou músico | — |
| `show/{doc}` | pública | `allow write: if ehMusico()`, sem validação de campos |

**O update de `pedidos` sem validação de campos é o que permite** gravar
`encerrada`, desfazer e renomear show. Não endureça essa Rule sem revisar os
três fluxos.

`.matches('[^<>]*')` em `title`, `artist`, `requester` e `requesterKey` é defesa
em profundidade do `esc()` do `fila.js`.

## 6. Índices

Confirmados no console em 29/11/2026 e exercitados em produção. **Não criar
índice.**

- `pedidos`: `aparelho` + `status` + `show` + `arquivado`
- `pedidos`: `show` + `arquivado`
- `apoios` (collection group): `show` + `arquivado`

## 7. Credenciais e domínios

- Browser key restrita a `guilhermebulla.github.io/*`; restrição de API: 4 APIs.
- A chave vive no `fila.js` e é **pública por design**: o repositório é público
  e o Pages serve o arquivo a qualquer visitante. O que protege é a restrição de
  domínio, não o sigilo da chave.
- Domínios autorizados: `localhost`, `bulla-pedidos.firebaseapp.com`,
  `bulla-pedidos.web.app`, `guilhermebulla.github.io`.

## 8. O que o servidor NÃO faz

Limite de 3 pendentes e bloqueio de duplicidade existem **só no navegador**. As
Rules não contam pedidos nem comparam músicas. Não tente mover isso para o
servidor: exigiria Cloud Functions, e o projeto é estático.

Delete de pedidos e de apoios exige `ehMusico()`. O reset de dados de teste só
roda no console da `mesa.html`, logado. Comandos em `OPERACAO.md`.
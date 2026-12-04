# OPERACAO.md — comandos de console e manutenção

**Documento do dono. A IA não lê este arquivo sem pedido expresso do dono (`AGENTS.md` §8.10).**

Escopo: comandos manuais de console para conferir estado, limpar dados de teste e
validar comportamento em produção. Não cobre arquitetura (`ARQUITETURA.md`),
dados (`DADOS.md`) nem fila (`PENDENCIAS.md`).

Última revisão: 04/12/2026 · base.css v6 · app.css v62 · fila.js v7

## Regra de ouro

O console age com a sua sessão. **Rode escrita na `mesa.html`, logado como
músico.** A `pedidos.html` devolve `permission-denied`.

As Rules exigem `ehMusico()` para apagar pedido e apoio. Tudo aqui é manual, no
F12, colado um por vez.

## 1. Conferir versões carregadas

Primeiro comando de toda sessão. Prova o que o aparelho carregou.

```js
(() => {
  const css = getComputedStyle(document.documentElement)
    .getPropertyValue('--build-app-css').trim() || 'sem versão (cache?)';
  console.log('app.css:', css);
  console.log('fila.js :', (window.BullaFila && window.BullaFila.versao) || 'ausente');
  console.log('html    :', document.lastModified);
  console.log('db      :', !!(window.BullaFila && window.BullaFila.db));
})();
```

Esperado: `app.css: v62`, `fila.js : v7`, `db: true`. Versão diferente = arquivo
velho no aparelho (`ARQUITETURA.md` §2.3).

## 2. Estado atual do banco

Só leitura, em qualquer tela.

```js
(async () => {
  const db = BullaFila.db;
  const showDoc = await db.doc('show/atual').get();
  const show = showDoc.exists ? showDoc.data().numero : 1;
  const pedidos = await db.collection('pedidos').get();
  const apoios = await db.collectionGroup('apoios').get();
  const shows = await db.collection('show').get();

  const porStatus = {};
  pedidos.forEach(d => {
    const s = d.data().status || 'sem status';
    porStatus[s] = (porStatus[s] || 0) + 1;
  });

  console.log('show/atual      :', show);
  console.log('pedidos (total) :', pedidos.size, porStatus);
  console.log('apoios (total)  :', apoios.size);
  console.log('índices de show :', shows.docs
    .filter(d => typeof d.data().numero === 'number')
    .map(d => d.data().numero)
    .sort((a, b) => a - b));
})();
```

## 3. Auditoria rápida de integridade

Só leitura. Mostra o resíduo que sobra depois de teste.

```js
(async () => {
  const db = BullaFila.db;
  const snap = await db.collection('pedidos').get();
  const semAparelho = [], semRequesterKey = [], emFilaArquivado = [],
        ordemDuplicada = {}, semCreatedAt = [];

  snap.forEach(d => {
    const p = d.data();
    if (!p.aparelho) semAparelho.push(p.title);
    if (!p.requesterKey) semRequesterKey.push(p.title);
    if (p.status === 'fila' && p.arquivado === true) emFilaArquivado.push(p.title);
    if (!p.createdAt) semCreatedAt.push(p.title);
    if (typeof p.ordem === 'number') {
      (ordemDuplicada[p.ordem] = ordemDuplicada[p.ordem] || []).push(p.title);
    }
  });

  const dups = Object.entries(ordemDuplicada)
    .filter(([, v]) => v.length > 1)
    .map(([k, v]) => `ordem ${k}: ${v.join(', ')}`);

  console.log('sem aparelho        :', semAparelho.length, semAparelho);
  console.log('sem requesterKey    :', semRequesterKey.length, semRequesterKey);
  console.log('em fila + arquivado :', emFilaArquivado.length, emFilaArquivado);
  console.log('sem createdAt       :', semCreatedAt.length, semCreatedAt);
  console.log('ordem duplicada     :', dups.length, dups);
})();
```

## 4. Apagar os pedidos do show atual

Escrita. Exige músico. Mantém o histórico dos shows anteriores.

```js
(async () => {
  const db = BullaFila.db;
  const show = (await db.doc('show/atual').get()).data().numero;

  const apagarLotes = async (refs) => {
    for (let i = 0; i < refs.length; i += 400) {
      const b = db.batch();
      refs.slice(i, i + 400).forEach(r => b.delete(r));
      await b.commit();
    }
  };

  const pedidos = await db.collection('pedidos').where('show', '==', show).get();
  const apoios = await db.collectionGroup('apoios').where('show', '==', show).get();

  console.log(`show ${show} — apoio(s): ${apoios.size} · pedido(s): ${pedidos.size}`);
  if (!confirm(`Apagar ${pedidos.size} pedido(s) e ${apoios.size} apoio(s) do show ${show}?`)) return;

  await apagarLotes(apoios.docs.map(d => d.ref));
  await apagarLotes(pedidos.docs.map(d => d.ref));
  console.log('show limpo. show/atual continua em', show);
})();
```

## 5. Reset total — antes de show real ou de sessão nova

Escrita. Exige músico. Apaga pedidos, apoios, índice de shows e volta
`show/atual` para 1.

```js
(async () => {
  const db = BullaFila.db;

  const apagarLotes = async (refs) => {
    for (let i = 0; i < refs.length; i += 400) {
      const b = db.batch();
      refs.slice(i, i + 400).forEach(r => b.delete(r));
      await b.commit();
    }
  };

  const pedidos = await db.collection('pedidos').get();
  const apoios = await db.collectionGroup('apoios').get();
  const shows = await db.collection('show').get();

  console.log(`vou apagar — apoio(s): ${apoios.size} · pedido(s): ${pedidos.size} · show(s): ${shows.size}`);
  if (!confirm('Reset TOTAL do banco de teste. Confirma?')) return;

  await apagarLotes(apoios.docs.map(d => d.ref));
  await apagarLotes(pedidos.docs.map(d => d.ref));
  await apagarLotes(shows.docs.map(d => d.ref));

  await db.doc('show/atual').set({ numero: 1 });
  console.log('reset completo. show/atual = 1');
})();
```

## 6. Desfazer o reset do contador de show, sem apagar nada

Desfaz um reset acidental de `show/atual`.

```js
(async () => {
  const db = BullaFila.db;
  const snap = await db.collection('pedidos').get();
  let maior = 1;
  snap.forEach(d => {
    const s = d.data().show;
    if (typeof s === 'number' && s > maior) maior = s;
  });
  console.log('maior show encontrado nos pedidos:', maior);
  if (!confirm('Gravar show/atual = ' + maior + '?')) return;
  await db.doc('show/atual').set({ numero: maior });
  console.log('show/atual =', maior);
})();
```

## 7. Devolver todos os pedidos em fila para "sem ordem"

Escrita. Exige músico. Zera a ordem manual que sobrou dos testes de ▲▼ e devolve
o rodízio ao normal.

```js
(async () => {
  const db = BullaFila.db;
  const snap = await db.collection('pedidos')
    .where('status', '==', 'fila').get();
  const refs = snap.docs.filter(d => d.data().ordem != null);

  console.log('com ordem manual:', refs.length);
  if (!refs.length) return;
  if (!confirm('Zerar a ordem manual de ' + refs.length + ' pedido(s)?')) return;

  for (let i = 0; i < refs.length; i += 400) {
    const b = db.batch();
    refs.slice(i, i + 400).forEach(d => b.update(d.ref, {
      ordem: firebase.firestore.FieldValue.delete()
    }));
    await b.commit();
  }
  console.log('ordem manual zerada.');
})();
```

## 8. Limpar o aparelho (localStorage)

Não é Firestore. Rode no celular de teste, não na mesa.

```js
localStorage.removeItem('bullaAparelho');
localStorage.removeItem('bullaNome');
location.reload();
```

Sai o nome, o UUID é recriado e o contador volta a zero. Os pedidos antigos ficam
na fila com o nome antigo.

Conferir sem apagar:

```js
console.log({
  nome: localStorage.getItem('bullaNome'),
  aparelho: localStorage.getItem('bullaAparelho'),
  juntas: localStorage.getItem('bullaJuntas')
});
```

## 9. Testar a sanitização do `esc()`

O `esc()` do `fila.js` protege título, artista e nome contra injeção de HTML.
Este teste prova o comportamento, não o texto do arquivo.

```js
console.log(BullaFila.esc('<img src=x onerror=alert(1)>'));
```

Esperado no console:

```
&lt;img src=x onerror=alert(1)&gt;
```

Se aparecer a string sem escape, o `esc()` não está protegendo e o problema é
grave. O mapeamento é `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`,
`'` → `&#39;`.

## 10. Testar a normalização

Mostra como nomes e músicas são comparados. Use quando "Você já pediu esta
música" não disparar.

```js
['Djavan', 'DJA VÁN', 'djavan ', 'Djáván'].forEach(n =>
  console.log(JSON.stringify(n), '→', JSON.stringify(BullaFila.normalizar(n))));
```

Todas as quatro formas devem produzir `"djavan"`.

## 11. Ver a fila ordenada sem depender da tela

Leitura e cálculo local. Mostra a ordem real de `ordenarFila`, com os desempates
por rodízio e por apoio.

```js
(async () => {
  const db = BullaFila.db;
  const show = (await db.doc('show/atual').get()).data().numero;
  const snap = await db.collection('pedidos')
    .where('show', '==', show).get();
  const todos = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  const apoiosSnap = await db.collectionGroup('apoios')
    .where('show', '==', show).get();
  const apoios = {};
  apoiosSnap.forEach(d => {
    const pid = d.ref.parent.parent.id;
    apoios[pid] = (apoios[pid] || 0) + 1;
  });

  BullaFila.ordenarFila(todos, show, apoios).forEach((p, i) => {
    console.log(
      String(i + 1).padStart(2, ' ') + 'º',
      p.title, '·', p.requester,
      '· ordem:', p.ordem ?? '—',
      '· apoios:', apoios[p.id] || 0
    );
  });
})();
```

## 12. O que NÃO fazer

- Escrita na `pedidos.html` dá `permission-denied`.
- Apague apoios antes de pedidos. Ao contrário, sobra subcoleção órfã.
- Apagar `show` exige regravar `show/atual`. Senão a mesa abre no show errado.
- Não edite `aparelho` nem `requesterKey` na mão. Quebra identidade, contador e
  barra de posição.
- Nunca `delete()` solto em loop: use lote.
- Não use em produção com pedidos reais.

## 13. Checklist antes de show real

1. Seção 1: `app.css: v62`, `fila.js : v7`, `db: true`.
2. Seção 2: `pedidos (total) : 0` e `apoios (total) : 0`.
3. Limpe o cache da mesa e do celular de teste. No iPhone, aba privada.
4. Login na mesa; a tagline mostra o show certo.
5. Um pedido de teste no celular: aparece na mesa, bipa, entra na fila.
6. Apague pela lixeira.
7. Seção 4: voltou a zero.
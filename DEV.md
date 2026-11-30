# DEV.md — comandos de manutenção do app Pedidos ao vivo

Arquivo operacional. Não descreve arquitetura: isso é o SITE.md.
Aqui vivem os comandos de console usados para limpar dados de teste, conferir
estado e validar comportamento em produção.

## Regra de ouro

O console age com a sua sessão. **Rode os comandos de escrita na mesa.html,
logado como músico.** Na pedidos.html você não tem permissão: o Firestore
devolve `permission-denied` e parece que o código está errado.
As Rules exigem `ehMusico()` para delete de pedidos e de apoios.

Nenhum comando daqui é executado pela interface. Todos são manuais, no F12,
colados um por vez.

---

## 1. Conferir versões carregadas

Primeiro comando de qualquer sessão de teste. Prova o que o aparelho carregou.

```js
(() => {
  const css = getComputedStyle(document.documentElement)
    .getPropertyValue('--build-app-css').trim() || 'sem versão (cache?)';
  console.log('app.css:', css);
  console.log('fila.js :', (window.BullaFila && window.BullaFila.versao) || 'ausente');
  console.log('html    :', document.lastModified);
  console.log('db      :', !!(window.BullaFila && window.BullaFila.db));
})();

---

## 2. Estado atual do banco

Só leitura. Pode rodar em qualquer tela.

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

---

## 3. Auditoria rápida de integridade

Só leitura. Aponta os problemas que costumam aparecer depois de teste.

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

---

## 4. Apagar os pedidos do show atual

Escrita. Exige músico. Mantém o histórico dos shows anteriores.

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

---

## 5. Reset total — antes de show real ou de sessão nova

Escrita. Exige músico. Apaga pedidos, apoios, índice de shows e volta
show/atual para 1.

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

---

## 6. Desfazer o reset do contador de show, sem apagar nada

Se você resetou show/atual por engano e quer voltar ao número anterior.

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

---

## 7. Devolver todos os pedidos em fila para "sem ordem"

Escrita. Exige músico. Útil quando os testes de ▲▼ deixaram ordem manual
gravada e o rodízio parou de funcionar como esperado.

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

---

## 8. Limpar o aparelho (localStorage)

Não é Firestore. Roda no aparelho cujo estado você quer esquecer — o celular de
teste, não a mesa.

localStorage.removeItem('bullaAparelho');
localStorage.removeItem('bullaNome');
location.reload();

O nome salvo sai, o UUID do aparelho é recriado e o contador "X de 3" volta a
zero. Pedidos antigos continuam na fila com o nome antigo.

---

Conferir o que está gravado, sem apagar:

console.log({
  nome: localStorage.getItem('bullaNome'),
  aparelho: localStorage.getItem('bullaAparelho')
});

---

## 9. Testar a sanitização do esc()

O esc() do fila.js protege título, artista e nome contra injeção de HTML.
Este é o teste que prova o comportamento, não o texto do arquivo.

console.log(BullaFila.esc('<img src=x onerror=alert(1)>'));

-

Esperado: &lt;img src=x onerror=alert(1)&gt;.
Se aparecer a string sem escape, o esc() não está protegendo e o problema é
grave.

---

## 10. Testar a normalização

Referência de como nomes e músicas são comparados. Útil quando "Você já pediu
esta música" não dispara.

['Djavan', 'DJA VÁN', 'djavan ', 'Djáván'].forEach(n =>
  console.log(JSON.stringify(n), '→', JSON.stringify(BullaFila.normalizar(n))));

---

## 11. Ver a fila ordenada sem depender da tela

Leitura + cálculo local. Mostra a ordem real que o ordenarFila produz,
incluindo os desempates por rodízio e apoio.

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

---

## 12. O que NÃO fazer

• Não rodar comando de escrita na pedidos.html. permission-denied.
• Não apagar pedidos antes de apoios. Deixa subcoleção órfã.
• Não apagar a coleção show sem regravar show/atual. A mesa abre no
show errado.
• Não editar aparelho ou requesterKey na mão. Quebra a identidade do
convidado, o contador e a barra de posição de uma vez.
• Não rodar delete() solto em loop sem lote. Cada chamada é uma escrita
cobrada e o Firestore limita a taxa.
• Não usar estes comandos em produção com pedidos reais de convidados.

---

## 13. Checklist antes de show real

1. Seção 1 — versões conferidas: v30, v7, db: true.
2. Seção 2 — pedidos: 0 e apoios: 0.
3. Ctrl+Shift+R na mesa e no celular de teste.
4. Login na mesa e confirmação de que "Fila · show N" mostra o número certo.
5. Um pedido de teste no celular: aparece na mesa, bipa, chega na fila pública.
6. Apagar esse pedido pela lixeira da mesa.
7. Seção 4 — confirmar que voltou a zero.
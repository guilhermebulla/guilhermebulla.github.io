// fila.js: ordenação única da fila (mesa.html e pedidos.html).
// Regra: ordem manual > rodízio do show atual > apoios > chegada.
// O rodízio conta tocada, pulada ou devolvida (contouRodizio) com show igual ao show atual.
(function () {
  function seg(ts) { return (ts && ts.seconds) || 0; }

  function ordenarFila(todos, showAtual, apoios = {}) {
    const feitos = {};
    for (const p of todos) {
      if ((p.status === 'tocada' || p.status === 'pulada' || p.contouRodizio === true) && p.show === showAtual) {
        const k = (p.requesterKey || '').toLowerCase();
        feitos[k] = (feitos[k] || 0) + 1;
      }
    }
    return todos
      .filter(p => p.status === 'fila' && p.show === showAtual)
      .sort((a, b) => {
        const oa = (a.ordem != null) ? a.ordem : Infinity;
        const ob = (b.ordem != null) ? b.ordem : Infinity;
        if (oa !== ob) return oa - ob;
        const ka = (a.requesterKey || '').toLowerCase();
        const kb = (b.requesterKey || '').toLowerCase();
        if ((feitos[ka] || 0) !== (feitos[kb] || 0)) {
          return (feitos[ka] || 0) - (feitos[kb] || 0);
        }
        const ap = (apoios[b.id] || 0) - (apoios[a.id] || 0);
        if (ap !== 0) return ap;
        return seg(a.createdAt) - seg(b.createdAt);
      });
  }

  // Utilitários compartilhados — evita duplicação entre pedidos.html e mesa.html
  function normalizar(s) {
    return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/\//g, ' ').trim().replace(/\s+/g, ' ');
  }
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }
  // ===== Firebase: configuração única das duas telas =====
  // A guarda !firebase.apps.length protege a mistura de cache:
  // HTML antigo que ainda chama initializeApp não derruba o novo.
  const CONFIG_FIREBASE = {
    apiKey: "AIzaSyBpiEPoYY7lH1s-uz6O2bf61Aw-uKCjjGE",
    authDomain: "bulla-pedidos.firebaseapp.com",
    projectId: "bulla-pedidos",
    appId: "1:459269474903:web:edc67d6f4e115eb2f3112"
  };
  let dbCompartilhado = null;
  if (window.firebase && !firebase.apps.length) {
    firebase.initializeApp(CONFIG_FIREBASE);
    dbCompartilhado = firebase.firestore();
  } else if (window.firebase && firebase.apps.length) {
    dbCompartilhado = firebase.firestore();
  }

  // Versão deste arquivo — lida pelo rodapé das duas telas. Bumpar ao alterar.
  window.BullaFila = { ordenarFila: ordenarFila, normalizar: normalizar, esc: esc, db: dbCompartilhado, versao: 'v7' };
})();
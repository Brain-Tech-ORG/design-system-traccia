/* ==========================================================================
   LA TRACCIA — Assistente: il pannello
   Due motori, la stessa finestra. Con un servizio configurato (data-assistente
   sul body, da tools/sito/pagine.mjs) risponde l'AI, che legge le sezioni
   scelte dal servizio. Senza, o se il servizio non risponde, risponde la ricerca
   di assistente-ricerca.js: estratti delle pagine, senza rete e senza AI, e il
   pannello lo dice.
   ========================================================================== */
(function () {
  'use strict';
  var D = document, base = D.body.getAttribute('data-base') || '', servizio = D.body.getAttribute('data-assistente') || '';
  var pannello = D.getElementById('assistente'), CHIAVE = 'tr-assistente';
  if (!pannello) { return; }

  /* La pagina aperta, scritta come negli indirizzi delle conoscenze. */
  var pezzi = location.pathname.split('/').filter(Boolean), qui = base ? 'sito/' + pezzi[pezzi.length - 1] : 'index.html';
  var voce = D.querySelector('.menu [aria-current]');
  var battute = [], aperto = false, occupato = null, motore = null, noti = null, daDove = null;
  var lista, campo, invia;

  function el(nome, classe, testo) { var e = D.createElement(nome); if (classe) { e.className = classe; } if (testo != null) { e.textContent = testo; } return e; }
  function icona(n) { var i = el('span', 'tr-icon tr-icon--' + n); i.setAttribute('aria-hidden', 'true'); return i; }

  /* ---- Memoria: segue chi naviga, finisce con la scheda ---- */
  function ricorda() { try { sessionStorage.setItem(CHIAVE, JSON.stringify({ aperto: aperto, battute: battute.slice(-20) })); } catch (e) { /* si perde solo la conversazione */ } }
  function riprendi() {
    try { var d = JSON.parse(sessionStorage.getItem(CHIAVE)); if (d && Array.isArray(d.battute)) { battute = d.battute; return !!d.aperto; } } catch (e) { /* idem */ }
    return false;
  }

  /* ---- Conoscenze: 260 KB, si caricano alla prima apertura ---- */
  var attese = null;
  function carica(poi) {
    if (motore) { poi(); return; }
    if (attese) { attese.push(poi); return; }
    attese = [poi];
    var mancano = 2, rotto = false;
    function finito() {
      if (--mancano) { return; }
      if (!rotto) {
        motore = window.TrRicerca.crea(window.TrConoscenze);
        noti = {};
        window.TrConoscenze.forEach(function (s) { noti[s.u] = true; noti[s.u.split('#')[0]] = true; });
        (window.TrIndice || []).forEach(function (v) { noti[v.u] = true; });
      }
      var l = attese; attese = null;
      l.forEach(function (f) { f(); });
    }
    ['risorse/assistente-ricerca.js', 'dati/conoscenze.js'].forEach(function (f) {
      var s = el('script'); s.src = base + 'sito/' + f;
      s.onload = finito; s.onerror = function () { rotto = true; finito(); };
      D.head.appendChild(s);
    });
  }

  /* ---- Markdown, il poco ammesso. Si creano nodi, mai HTML: quello che arriva
          resta testo, e un link vale solo se porta a una pagina che esiste. ---- */
  function collega(testo, u) {
    u = u.replace(/^\.?\//, '');
    if (!noti || !noti[u]) { return D.createTextNode(testo); }
    var a = el('a', '', testo); a.href = base + u;
    if (/^office\//.test(u)) { a.setAttribute('download', ''); }
    return a;
  }
  function riga(dove, t) {
    var re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g, m, i = 0;
    while ((m = re.exec(t))) {
      dove.appendChild(D.createTextNode(t.slice(i, m.index))); i = re.lastIndex;
      if (m[1] != null) { dove.appendChild(el('code', '', m[1])); }
      else if (m[2] != null) { riga(dove.appendChild(el('strong')), m[2]); }
      else { dove.appendChild(collega(m[3].replace(/[`*]/g, ''), m[4])); }
    }
    dove.appendChild(D.createTextNode(t.slice(i)));
    return dove;
  }
  function codice(t) {
    var c = el('div', 'codice'), p = el('pre'), b = el('button', 'tr-btn tr-btn--quiet tr-btn--sm codice__copia');
    p.tabIndex = 0; p.appendChild(el('code', '', t));
    b.type = 'button'; b.setAttribute('data-copia', ''); b.appendChild(icona('copy')); b.appendChild(el('span', '', 'Copia'));
    c.appendChild(b); c.appendChild(p);
    return c;
  }
  function componi(dove, md) {
    dove.textContent = '';
    md.split(/^```/m).forEach(function (parte, k) {
      if (k % 2) { dove.appendChild(codice(parte.replace(/^[^\n]*\n?/, '').replace(/\n$/, ''))); return; }
      var elenco = null, par = null;
      parte.split('\n').forEach(function (r) {
        var v = /^\s*([-*]|\d+[.)])\s+(.*)$/.exec(r);
        if (!r.trim()) { par = null; elenco = null; return; }
        if (v) {
          var tipo = /\d/.test(v[1]) ? 'OL' : 'UL';
          if (!elenco || elenco.tagName !== tipo) { elenco = dove.appendChild(el(tipo.toLowerCase())); }
          par = riga(elenco.appendChild(el('li')), v[2]);
        } else if (par) { par.appendChild(D.createTextNode(' ')); riga(par, r.trim()); }
        else { elenco = null; par = riga(dove.appendChild(el('p')), r.trim().replace(/^#+\s*/, '')); }
      });
    });
  }

  /* ---- Il motore senza rete: la sezione giusta, le sue righe piu' vicine alla
          domanda, il codice se c'e', e dove altro guardare. ---- */
  function nome(s) { return s.p === 'Uso del sito' || s.t.indexOf(s.p) === 0 ? s.t : s.p + ': ' + s.t; }
  function pulito(t) { return t.replace(/[`*[\]]/g, '').replace(/ \| /g, ' · '); }
  function daSolo(domanda) {
    var r = motore.trova(domanda, 12, qui);
    /* «e in errore?»: da sola non basta, si aggiunge la domanda di prima */
    if (!r.length || /^(e|ed|ma|anche|invece|oppure|poi)\s/i.test(domanda)) {
      var prima = battute.slice(0, -1).filter(function (b) { return b.chi === 'io'; }).pop();
      if (prima) { r = motore.trova(prima.testo + ' ' + domanda, 12, qui); }
    }
    if (!r.length) { return { testo: 'Non ho trovato niente su questo. Prova con il nome di un componente, di un colore o di un documento.', fonti: [] }; }
    var primo = r[0], s = primo.s, md = '';
    if (primo.copre < 0.6) { md = 'Non ho trovato una risposta precisa. La pagina più vicina è questa.\n\n'; }
    var testi = motore.scegli(s.x, domanda, 520);
    if (!testi.length && s.x.length) { testi = [s.x[0].slice(0, 500).replace(/\s+\S*$/, '') + '…']; }
    /* un esempio ha una riga di nota: la regola si prende dalla stessa pagina */
    if (testi.join('').length < 140) {
      r.slice(1).some(function (x) {
        var t = x.s.p === s.p && x.s.x.join('').length > 140 ? motore.scegli(x.s.x, domanda, 480).slice(0, 2) : [];
        testi = testi.concat(t.filter(function (y) { return testi.indexOf(y) < 0; }));
        return t.length;
      });
    }
    md += '**' + pulito(nome(s)) + '**\n\n';
    md += testi.length > 2 ? testi.map(function (t) { return '- ' + pulito(t); }).join('\n') : testi.map(pulito).join('\n\n');
    /* un esempio della stessa pagina, se la sezione non ne ha uno suo */
    var conCodice = primo.copre < 0.6 ? [] : r.filter(function (x) { return x.s.p === s.p && x.s.c.length && x.s.c[0].length <= 1400; });
    if (conCodice.length) { md += '\n\n```html\n' + conCodice[0].s.c[0] + '\n```'; }
    var visti = {}, fonti = [];
    r.forEach(function (x) {
      if (fonti.length > 3 || visti[x.s.u] || (fonti.length && x.punti < primo.punti * 0.35)) { return; }
      visti[x.s.u] = true; fonti.push({ t: nome(x.s), u: x.s.u });
    });
    return { testo: md, fonti: fonti };
  }

  /* ---- Il servizio: righe JSON, una per pezzo di risposta ---- */
  function dalServizio(domanda, scrivi, fine) {
    var ferma = new AbortController(), chiuso = false, tempo;
    var storia = battute.slice(0, -1).slice(-6).map(function (b) { return { chi: b.chi, testo: b.testo }; });
    function esci(esito) { if (chiuso) { return; } chiuso = true; clearTimeout(tempo); fine(esito); }
    function aspetta() { clearTimeout(tempo); tempo = setTimeout(function () { esci('errore'); ferma.abort(); }, 45000); }
    aspetta();
    fetch(servizio, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + D.body.getAttribute('data-chiave-pubblica') }, body: JSON.stringify({ domanda: domanda, storia: storia, qui: qui }), signal: ferma.signal })
      .then(function (r) {
        if (!r.ok) { esci(r.status === 429 ? 'attesa' : 'errore'); return null; }
        var lettore = r.body.getReader(), dec = new TextDecoder(), coda = '';
        return (function altro() {
          return lettore.read().then(function (x) {
            if (x.done) { esci('errore'); return null; }
            aspetta();
            coda += dec.decode(x.value, { stream: true });
            var righe = coda.split('\n'); coda = righe.pop();
            righe.forEach(function (l) {
              if (!l.trim() || chiuso) { return; }
              var e = JSON.parse(l);
              if (e.testo) { scrivi(e.testo); }
              if (e.fine) { esci(e.fine); }
            });
            return chiuso ? null : altro();
          });
        })();
      }).catch(function () { esci('errore'); });
    return function () { esci('fermata'); ferma.abort(); };
  }

  /* ---- Conversazione ---- */
  function disegna(b) {
    var c = el('div', 'assistente__' + (b.chi === 'io' ? 'domanda' : 'risposta'));
    c.appendChild(el('span', 'solo-voce', b.chi === 'io' ? 'Domanda' : 'Risposta'));
    if (b.chi === 'io') { c.appendChild(el('p', '', b.testo)); lista.appendChild(c); return c; }
    if (b.nota) { c.appendChild(el('p', 'assistente__nota', b.nota)); }
    var t = c.appendChild(el('div', 'assistente__testo'));
    componi(t, b.testo);
    /* una risposta porta sempre da qualche parte */
    var fonti = b.fonti || [];
    if (fonti.length) {
      var u = c.appendChild(el('ul', 'assistente__fonti'));
      fonti.forEach(function (f) {
        var a = collega(f.t, f.u);
        if (a.nodeType !== 1) { return; }
        a.appendChild(icona(/^office\//.test(f.u) ? 'download' : 'arrow-right'));
        u.appendChild(el('li')).appendChild(a);
      });
    }
    lista.appendChild(c);
    return c;
  }
  function inizio() {
    var pagina = voce && !/^Tutti|^Struttura|^Per iniziare|^Archivio|^Modelli|^Download/.test(voce.textContent) ? voce.textContent.trim() : '';
    var c = el('div', 'assistente__inizio'), u = el('ul');
    c.appendChild(el('p', '', 'Scrivi che cosa cerchi, con parole tue: trovo la pagina e spiego come si usa.'));
    (pagina ? ['Come si usa «' + pagina + '»?'] : []).concat(['Come faccio un preventivo?', 'Che blu uso per il testo piccolo?', 'Dove scarico il logo in PNG?', 'Meglio un toast o un avviso?']).slice(0, 4).forEach(function (q) {
      var b = el('button', 'tr-btn tr-btn--secondary tr-btn--sm'); b.type = 'button'; b.appendChild(el('span', '', q));
      b.onclick = function () { chiedi(q); };
      u.appendChild(el('li')).appendChild(b);
    });
    c.appendChild(u); lista.appendChild(c);
  }
  function ridisegna() {
    lista.textContent = '';
    if (!battute.length) { inizio(); }
    battute.forEach(disegna);
    pannello.querySelector('[data-nuova]').hidden = !battute.length;
  }
  /* La domanda in cima: la risposta si legge dall'inizio, non dalla fine. */
  function inVista(nodo) { lista.scrollTop += nodo.getBoundingClientRect().top - lista.getBoundingClientRect().top - 16; }

  var DETTI = {
    attesa: 'Troppe domande in un minuto: per questa ha risposto la ricerca del sito.',
    errore: 'L\'assistente AI non risponde: ha risposto la ricerca del sito.',
    rifiuto: 'L\'assistente AI non ha risposto a questa domanda: ecco che cosa trova la ricerca del sito.'
  };
  function chiedi(domanda) {
    domanda = String(domanda).trim().slice(0, 1000);
    if (!domanda || occupato) { return; }
    occupato = function () {};
    if (!battute.length) { lista.textContent = ''; }
    battute.push({ chi: 'io', testo: domanda });
    pannello.querySelector('[data-nuova]').hidden = false;
    var nodo = disegna(battute[battute.length - 1]);
    campo.value = ''; misura(); inVista(nodo);
    lista.setAttribute('aria-busy', 'true');

    function chiudi(b) {
      battute.push(b); disegna(b); inVista(nodo); libera();
    }
    function libera() { occupato = null; lista.removeAttribute('aria-busy'); stato(false); ricorda(); }
    function locale(nota) {
      carica(function () {
        if (!motore) { chiudi({ chi: 'assistente', testo: 'Le conoscenze del sito non si caricano. Ricarica la pagina e riprova.' }); return; }
        var r = daSolo(domanda);
        chiudi({ chi: 'assistente', testo: r.testo, fonti: r.fonti, nota: nota });
      });
    }
    if (!servizio) { locale(); return; }

    var testo = '', dis = null, attesa = lista.appendChild(aspettando()), t = null, chiesto = false, quota;
    /* si tiene la domanda in cima finche' chi legge non scorre per conto suo */
    function segui() { if (quota == null || Math.abs(lista.scrollTop - quota) < 2) { inVista(nodo); quota = lista.scrollTop; } }
    segui();
    stato(true);
    carica(function () { /* servono gli indirizzi noti per i link */
      if (!occupato) { return; }
      occupato = dalServizio(domanda, function (pezzo) {
        testo += pezzo;
        if (chiesto) { return; }
        chiesto = true;
        requestAnimationFrame(function () {
          chiesto = false;
          if (!occupato || !testo) { return; }
          if (!dis) { attesa.remove(); dis = lista.appendChild(el('div', 'assistente__risposta')); t = dis.appendChild(el('div', 'assistente__testo')); }
          componi(t, testo); segui();
        });
      }, function (esito) {
        attesa.remove(); if (dis) { dis.remove(); }
        if (DETTI[esito] && !(esito === 'errore' && testo.length > 200)) { locale(DETTI[esito]); return; }
        if (esito === 'fermata' && !testo) { battute.pop(); campo.value = domanda; misura(); libera(); ridisegna(); campo.focus(); return; }
        var b = { chi: 'assistente', testo: testo };
        if (esito !== 'ok') { b.nota = esito === 'fermata' ? 'Risposta fermata.' : 'La risposta si è interrotta prima della fine.'; }
        if (motore && !/\]\((sito|office)\//.test(testo)) { b.fonti = daSolo(domanda).fonti.slice(0, 2); }
        chiudi(b);
      });
    });
  }
  function aspettando() {
    var s = el('div', 'tr-spinner assistente__attesa'), q = s.appendChild(el('span', 'tr-spinner__seq'));
    for (var i = 0; i < 3; i++) {
      q.insertAdjacentHTML('beforeend', '<svg class="tr-spinner__mark" width="12" height="14" viewBox="0 0 594 717" aria-hidden="true"><path d="M197.4 0.6 593 351.7 396.1 526.2 0.5 175.2Z"/><path d="M183.2 714.5C183.7 649.2 183.8 531.5 183.1 362.4L386 538.4C386 538.4 185.3 716.3 183.2 714.5Z"/></svg>');
    }
    s.appendChild(el('span', 'tr-spinner__label', 'Leggo le regole'));
    s.setAttribute('role', 'status');
    return s;
  }
  function stato(inCorso) {
    invia.setAttribute('aria-label', inCorso ? 'Ferma la risposta' : 'Invia la domanda');
    invia.textContent = ''; invia.appendChild(icona(inCorso ? 'close' : 'arrow-right'));
  }

  /* ---- Il pannello ---- */
  function monta() {
    var testa = pannello.appendChild(el('div', 'assistente__testa'));
    testa.appendChild(el('h2', '', 'Assistente'));
    var nuova = testa.appendChild(el('button', 'tr-btn tr-btn--quiet tr-btn--sm')); nuova.type = 'button'; nuova.setAttribute('data-nuova', ''); nuova.appendChild(el('span', '', 'Nuova domanda'));
    nuova.onclick = function () { if (occupato) { occupato(); } battute = []; ridisegna(); ricorda(); campo.value = ''; misura(); campo.focus(); };
    var via = testa.appendChild(el('button', 'tr-btn tr-btn--icon tr-btn--sm')); via.type = 'button'; via.setAttribute('aria-label', 'Chiudi l\'assistente'); via.appendChild(icona('close'));
    via.onclick = chiudi;

    lista = pannello.appendChild(el('div', 'assistente__lista')); lista.setAttribute('role', 'log'); lista.setAttribute('aria-label', 'Conversazione'); lista.tabIndex = 0;

    var modulo = pannello.appendChild(el('form', 'assistente__modulo')), scatola = modulo.appendChild(el('div', 'assistente__campo'));
    campo = scatola.appendChild(el('textarea')); campo.id = 'assistente-testo'; campo.rows = 1; campo.maxLength = 1000; campo.placeholder = 'Che cosa cerchi?'; campo.setAttribute('aria-label', 'La tua domanda'); campo.setAttribute('aria-describedby', 'assistente-avviso');
    invia = scatola.appendChild(el('button', 'tr-btn tr-btn--icon')); invia.type = 'submit'; stato(false);
    var avviso = modulo.appendChild(el('p', 'assistente__avviso', servizio
      ? 'Risponde un\'AI (OpenAI) e può sbagliare: fa fede la pagina. Non scrivere dati di clienti o di pazienti.'
      : 'Risposte cercate nelle pagine del sito, senza AI. La domanda resta in questo browser.'));
    avviso.id = 'assistente-avviso';
    modulo.onsubmit = function (e) { e.preventDefault(); if (occupato) { occupato(); } else { chiedi(campo.value); } };
    campo.oninput = misura;
    campo.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!occupato) { chiedi(campo.value); } } };
    pannello.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } });
    /* Si va dove dice: dove il pannello copre la pagina si toglie di mezzo. */
    lista.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (a && !a.hasAttribute('download') && !e.ctrlKey && !e.metaKey && !e.shiftKey && window.matchMedia('(max-width: 1100px)').matches) { chiudi(true); }
    });
  }
  function misura() { campo.style.height = 'auto'; campo.style.height = Math.min(campo.scrollHeight, 140) + 'px'; }
  function apri(senzaFuoco) {
    if (!lista) { monta(); }
    aperto = true; pannello.hidden = false; D.body.classList.add('ha-assistente');
    segna(); ricorda();
    /* i link si riconoscono solo con le conoscenze: si ridisegna quando ci sono */
    ridisegna();
    carica(function () { if (!occupato) { ridisegna(); lista.scrollTop = lista.scrollHeight; var u = lista.querySelectorAll('.assistente__domanda'); if (u.length) { inVista(u[u.length - 1]); } } });
    if (!senzaFuoco) { campo.focus(); }
  }
  function chiudi(senzaFuoco) {
    aperto = false; pannello.hidden = true; D.body.classList.remove('ha-assistente');
    segna(); ricorda();
    if (senzaFuoco !== true && daDove && daDove.isConnected) { daDove.focus(); }
  }
  function segna() { Array.prototype.forEach.call(D.querySelectorAll('[data-chiedi]'), function (b) { if (b.hasAttribute('aria-controls')) { b.setAttribute('aria-expanded', aperto); } }); }

  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-chiedi]');
    if (!b) { return; }
    var dlg = D.getElementById('cerca'), testo = b.getAttribute('data-chiedi') === 'cerca' ? D.getElementById('cerca-testo').value.trim() : '';
    if (dlg.open) { dlg.close(); }
    daDove = b.closest('dialog') ? D.querySelector('.chiedi-apri') : b;
    if (aperto && !testo && b.hasAttribute('aria-controls')) { chiudi(); return; }
    if (!aperto) { apri(); } else { campo.focus(); }
    if (testo) { carica(function () { chiedi(testo); }); }
  });
  D.addEventListener('keydown', function (e) {
    if (e.key !== '?' || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(D.activeElement.tagName) || D.querySelector('dialog[open]')) { return; }
    e.preventDefault(); daDove = D.activeElement;
    if (aperto) { campo.focus(); } else { apri(); }
  });
  /* nell'editor coprirebbe i comandi del documento: li' si apre solo a richiesta */
  if (riprendi() && !D.body.classList.contains('sito--editor')) { apri(true); }
})();

/* ==========================================================================
   LA TRACCIA — Il sito: menu, ricerca, copia, filtri.
   Nessuna dipendenza e nessuna richiesta di rete.
   ========================================================================== */
(function () {
  'use strict';
  var D = document, base = D.body.getAttribute('data-base') || '';
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }

  /* ---- Messaggi: .tr-toast, con la durata del sistema ---- */
  function messaggio(testo, variante, azione) {
    var t = D.createElement('div'), errore = variante === 'danger';
    t.className = 'tr-toast tr-toast--' + (variante || 'success');
    if (errore) { t.setAttribute('role', 'alert'); }
    t.innerHTML = '<span class="tr-toast__icon" aria-hidden="true"></span><div class="tr-toast__content"><p class="tr-toast__body"></p></div>';
    $('.tr-toast__body', t).textContent = testo;
    function chiudi() { clearTimeout(timer); t.remove(); }
    var b = D.createElement('button');
    b.type = 'button';
    if (azione) { b.className = 'tr-btn tr-btn--sm'; b.textContent = azione.nome; b.onclick = function () { chiudi(); azione.fai(); }; }
    else { b.className = 'tr-btn tr-btn--icon tr-btn--sm'; b.setAttribute('aria-label', 'Chiudi il messaggio'); b.innerHTML = '<span class="tr-icon tr-icon--close" aria-hidden="true"></span>'; b.onclick = chiudi; }
    t.appendChild(b);
    /* nella pagina del componente la prima zona e' un esempio fermo */
    $('#messaggi').appendChild(t);
    /* 4 secondi, piu' uno ogni cinque parole oltre le dieci; l'errore e il
       comando restano (un «Annulla» resta comunque di piu') */
    var parole = testo.split(/\s+/).length, durata = 4000 + Math.max(0, Math.ceil((parole - 10) / 5)) * 1000, timer;
    function parti() { clearTimeout(timer); if (!errore) { timer = setTimeout(chiudi, azione ? 10000 : durata); } }
    t.onmouseenter = t.onfocusin = function () { clearTimeout(timer); };
    t.onmouseleave = t.onfocusout = parti;
    parti();
    return chiudi;
  }

  function copia(testo, detto) {
    function ok() { messaggio(detto || 'Copiato: ' + (testo.length > 60 ? testo.slice(0, 57) + '…' : testo), 'info'); }
    function ripiego() {
      var a = D.createElement('textarea');
      a.value = testo; a.style.cssText = 'position:fixed;opacity:0';
      ($('dialog[open]') || D.body).appendChild(a); a.select();
      var fatto = false;
      try { fatto = D.execCommand('copy'); } catch (e) { /* sotto */ }
      a.remove();
      if (fatto) { ok(); } else { messaggio('Il browser non permette la copia: seleziona il testo e copialo a mano.', 'danger'); }
    }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(testo).then(ok, ripiego); } else { ripiego(); }
  }
  function scarica(blob, nome) {
    var a = D.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nome;
    D.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
  }
  /* Tabs come selettore: una sola voce accesa, frecce per muoversi. */
  function tabs(gruppo, cambia) {
    gruppo.addEventListener('click', function (e) {
      var t = e.target.closest('.tr-tab');
      if (!t) { return; }
      $$('.tr-tab', gruppo).forEach(function (x) { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; });
      cambia(t);
    });
    gruppo.addEventListener('keydown', function (e) {
      var v = $$('.tr-tab', gruppo), i = v.indexOf(D.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (i < 0 || !d) { return; }
      e.preventDefault();
      var n = v[(i + d + v.length) % v.length]; n.focus(); n.click();
    });
  }
  function piano(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  window.TrSito = { messaggio: messaggio, copia: copia, scarica: scarica, tabs: tabs, piano: piano };

  /* ---- Copia ---- */
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copia-testo]');
    if (b) { copia(b.getAttribute('data-copia-testo')); return; }
    b = e.target.closest('[data-copia]');
    if (b) { copia($('pre', b.parentNode).textContent, 'Codice copiato.'); }
  });

  /* ---- Menu sugli schermi stretti ---- */
  var lato = $('#lato'), apri = $('.lato__apri');
  apri.addEventListener('click', function () {
    var s = lato.classList.toggle('is-aperto');
    apri.setAttribute('aria-expanded', s);
    apri.textContent = s ? 'Chiudi' : 'Menu';
  });

  /* ---- Menu ridotto sugli schermi larghi ----
     Vale per tutte le pagine e si ricorda. La classe la mette gia' la pagina,
     prima di disegnarsi: qui si allinea il pulsante. */
  var riduci = $('.lato__riduci');
  function dilloRidotto() {
    var r = D.body.classList.contains('menu-ridotto');
    riduci.setAttribute('aria-expanded', !r);
    riduci.title = r ? 'Apri il menu' : 'Riduci il menu';
  }
  riduci.addEventListener('click', function () {
    var r = D.body.classList.toggle('menu-ridotto');
    try { localStorage.setItem('tr-sito-menu', r ? 'ridotto' : 'aperto'); } catch (e) { /* vale per questa pagina */ }
    dilloRidotto();
    if (!r) { mostraQui(); }
    /* lo spazio e' cambiato: il foglio dell'editor si rimisura */
    window.dispatchEvent(new Event('resize'));
  });
  dilloRidotto();

  function mostraQui() {
    var qui = $('.menu [aria-current]');
    if (!qui) { return; }
    var m = $('.menu'), sotto = qui.getBoundingClientRect().bottom - m.getBoundingClientRect().bottom;
    if (sotto > 0) { m.scrollTop += sotto + m.clientHeight / 2; }
  }
  mostraQui();

  /* ---- Indice della pagina: la voce della sezione che si sta leggendo ---- */
  var voci = $$('.indice a');
  if (voci.length && 'IntersectionObserver' in window) {
    var mappa = {};
    voci.forEach(function (a) { var el = D.getElementById(decodeURIComponent(a.hash.slice(1))); if (el) { mappa[el.id] = a; } });
    var oss = new IntersectionObserver(function (l) {
      l.forEach(function (x) {
        if (x.isIntersecting) { voci.forEach(function (a) { a.classList.remove('is-qui'); }); mappa[x.target.id].classList.add('is-qui'); }
      });
    }, { rootMargin: '0px 0px -75% 0px' });
    Object.keys(mappa).forEach(function (id) { oss.observe(D.getElementById(id)); });
  }

  /* ---- Ricerca ---- */
  var dlg = $('#cerca'), campo = $('#cerca-testo'), esiti = $('#cerca-esiti'), nota = $('#cerca-nota'), scelta = 0;
  var PESO = { Pagina: 6, Sezione: 3, Icona: 3, File: 3, Token: 2, Classe: 1 };
  var DIR = ['Pagina', 'Sezione'];
  function trova(q) {
    var p = piano(q).split(/\s+/).filter(Boolean);
    if (!p.length) { return []; }
    var out = [];
    (window.TrIndice || []).forEach(function (v) {
      var n = piano(v.n), d = piano(v.d || ''), punti = PESO[v.t] || 0;
      for (var i = 0; i < p.length; i++) {
        var k = n.indexOf(p[i]);
        if (k === 0) { punti += 12; } else if (k > 0 && /[^a-z0-9]/.test(n[k - 1])) { punti += 8; } else if (k > 0) { punti += 4; }
        else if (d.indexOf(p[i]) >= 0) { punti += 1; } else { return; }
      }
      if (n === p.join(' ')) { punti += 10; }
      out.push([punti - n.length / 100, v]);
    });
    return out.sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
  }
  function mostra() {
    var r = trova(campo.value), corti = r.slice(0, 40);
    scelta = 0;
    if (!campo.value.trim()) { corti = (window.TrIndice || []).filter(function (v) { return v.t === 'Pagina'; }); }
    esiti.textContent = '';
    corti.forEach(function (v, i) {
      var li = D.createElement('li');
      li.setAttribute('role', 'option'); li.id = 'esito-' + i;
      li.innerHTML = '<a tabindex="-1"><b></b><span></span><span></span></a>';
      var a = li.firstChild;
      a.href = base + v.u;
      a.children[0].textContent = v.n; a.children[1].textContent = v.t; a.children[2].textContent = v.d;
      if (!v.d) { a.children[2].remove(); }
      esiti.appendChild(li);
    });
    nota.textContent = !campo.value.trim() ? '' : r.length ? r.length + (r.length === 1 ? ' risultato' : ' risultati') + (r.length > 40 ? ', i primi 40' : '') : 'Niente con «' + campo.value.trim() + '». Prova con meno lettere, oppure chiedilo a parole.';
    punta(0);
  }
  function punta(i) {
    var v = esiti.children;
    if (!v.length) { campo.removeAttribute('aria-activedescendant'); return; }
    scelta = (i + v.length) % v.length;
    Array.prototype.forEach.call(v, function (x, k) { x.setAttribute('aria-selected', k === scelta); });
    campo.setAttribute('aria-activedescendant', v[scelta].id);
    v[scelta].scrollIntoView({ block: 'nearest' });
  }
  function apriCerca() { if (dlg.open) { return; } dlg.showModal(); campo.value = ''; mostra(); esiti.scrollTop = 0; campo.focus(); }
  $$('[data-cerca]').forEach(function (b) { b.addEventListener('click', apriCerca); });
  D.addEventListener('keydown', function (e) {
    var inCampo = /^(INPUT|TEXTAREA|SELECT)$/.test(D.activeElement.tagName);
    if ((e.key === '/' && !inCampo && !e.ctrlKey && !e.metaKey) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); apriCerca(); }
  });
  campo.addEventListener('input', mostra);
  campo.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); punta(scelta + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); punta(scelta - 1); }
    else if (e.key === 'Enter' && esiti.children[scelta]) { e.preventDefault(); esiti.children[scelta].firstChild.click(); }
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-chiudi]') || e.target.closest('a')) { dlg.close(); } });

  /* ---- Filtri di token e icone ---- */
  function parametro(n) { var m = new RegExp('[?&]' + n + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; }
  window.TrSito.parametro = parametro;

  var tc = $('#token-cerca');
  if (tc) {
    var righe = $$('.token').map(function (el) { return [el, piano(el.textContent)]; });
    var filtraToken = function () {
      var p = piano(tc.value).split(/\s+/).filter(Boolean), n = 0;
      righe.forEach(function (r) { var si = p.every(function (x) { return r[1].indexOf(x) >= 0; }); r[0].hidden = !si; if (si) { n++; } });
      $$('.gruppo-token').forEach(function (g) { g.hidden = !$('.token:not([hidden])', g); });
      $('#token-conteggio').textContent = n + ' di ' + righe.length;
      $('#token-vuoto').hidden = n > 0;
    };
    tc.addEventListener('input', filtraToken); tc.value = parametro('q'); filtraToken();
  }
  var ic = $('#icone-cerca');
  if (ic) {
    var modo = 'html', icone = $$('.icona');
    var filtraIcone = function () {
      var q = piano(ic.value.trim()), n = 0;
      icone.forEach(function (b) { b.hidden = b.getAttribute('data-icona').indexOf(q) < 0; if (!b.hidden) { n++; } });
      $('#icone-vuoto').hidden = n > 0;
    };
    ic.addEventListener('input', filtraIcone); ic.value = parametro('q'); filtraIcone();
    tabs($('[data-icone]').parentNode, function (t) { modo = t.getAttribute('data-icone'); });
    icone.forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.getAttribute('data-icona');
        copia(modo === 'svg' ? b.getAttribute('data-svg') : modo === 'classe' ? 'tr-icon tr-icon--' + n : '<span class="tr-icon tr-icon--' + n + '" aria-hidden="true"></span>',
          { html: 'Markup', classe: 'Classi', svg: 'SVG' }[modo] + ' di «' + n + '» negli appunti.');
      });
    });
  }

  /* ---- Prova del contrasto ---- */
  var ct = $('#c-testo'), cf = $('#c-fondo');
  if (ct) {
    var lum = function (x) {
      var c = [1, 3, 5].map(function (i) { var v = parseInt(x.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    var prova = function () {
      var a = lum(ct.value), b = lum(cf.value), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      var p = $('#c-prova'); p.style.color = ct.value; p.style.background = cf.value;
      /* si tronca, non si arrotonda: 4,496 non deve sembrare 4,50 */
      var detto = (Math.floor(r * 100) / 100).toFixed(2).replace('.', ',') + ':1';
      $('#c-esito').innerHTML = '<strong>' + detto + '</strong>' + (r >= 4.5 ? 'Va bene per qualunque testo.' : r >= 3 ? 'Solo per elementi grafici e testo grande, non per il testo corrente.' : 'Non usarlo: non si legge.');
    };
    ct.addEventListener('change', prova); cf.addEventListener('change', prova); prova();
  }

  /* ---- PNG dei loghi: l'SVG e' gia' nella pagina, si disegna qui ---- */
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-png]');
    if (!b) { return; }
    var svg = b.getAttribute('data-svg'), vb = /viewBox="([^"]+)"/.exec(svg)[1].trim().split(/[\s,]+/).map(Number);
    var w = 2000, alt = Math.round(w * vb[3] / vb[2]), img = new Image();
    svg = svg.replace(/<svg([^>]*)>/, function (_, x) { return '<svg' + x.replace(/\s(width|height)="[^"]*"/g, '') + ' width="' + w + '" height="' + alt + '">'; });
    img.onload = function () {
      var c = D.createElement('canvas'); c.width = w; c.height = alt;
      c.getContext('2d').drawImage(img, 0, 0, w, alt);
      c.toBlob(function (x) { scarica(x, b.getAttribute('data-png') + '.png'); }, 'image/png');
    };
    img.onerror = function () { messaggio('Il browser non riesce a convertire questo file: scarica l\'SVG.', 'danger'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });

  /* ---- Esempi vivi ---- */
  $$('.esempio .tr-switch:not(:disabled)').forEach(function (s) {
    s.addEventListener('click', function () {
      var on = s.getAttribute('aria-checked') !== 'true', st = $('.tr-status', s.parentNode);
      s.setAttribute('aria-checked', on);
      if (st) { st.textContent = on ? 'Attiva' : 'Spento'; st.classList.toggle('tr-status--success', on); }
    });
  });
  $$('.esempio .tr-tabs').forEach(function (g) { tabs(g, function () {}); });
  $$('.esempio a[href="#"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
  $$('.esempio button.tr-card[aria-pressed]').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); });
  $$('[data-toast]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('data-toast') === 'danger') { messaggio('La porta 8443 è già in uso. Il servizio non è stato avviato.', 'danger'); }
      else { messaggio('Revisione 03 archiviata nel fascicolo 2026/0412.', 'success'); }
    });
  });

  if (window.TrSelect) { window.TrSelect.enhanceAll(); }
  if (window.TrParallax) { window.TrParallax.enhanceAll(); }
})();

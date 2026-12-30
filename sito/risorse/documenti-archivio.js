/* ==========================================================================
   LA TRACCIA — Documenti: l'archivio
   Dove stanno i documenti (questo browser, e basta) e la pagina che li elenca.
   L'editor usa la prima meta' di questo file; la seconda parte solo se nella
   pagina c'e' #archivio.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.TrDocumenti, CHIAVE = 'tr-documenti/v1';

  /* ==== Lettura e scrittura =============================================== */

  /* Un documento che arriva da fuori (un file importato, una versione vecchia)
     si riscrive sulla forma attesa: solo i campi conosciuti, solo testo. */
  function testo(x) { return typeof x === 'string' ? x : typeof x === 'number' ? String(x) : ''; }
  var RIGHE = {
    firme: ['ruolo', 'nome', 'funzione'], condizioni: ['titolo', 'testo'], noteLegali: ['chiave', 'titolo', 'testo'], descrizioneServizi: ['titolo', 'testo'], sezioni: ['titolo', 'testo'],
    voci: ['descrizione', 'dettaglio', 'um', 'quantita', 'prezzo', 'sconto', 'iva'],
    riferimenti: ['etichetta', 'valore'], partecipanti: ['nome', 'ente'], azioni: ['attivita', 'responsabile', 'scadenza']
  };
  function pulisci(x) {
    if (!x || typeof x !== 'object' || !Object.prototype.hasOwnProperty.call(T.TIPI, x.tipo)) { return null; }
    var d = T.nuovo(x.tipo, []), out = {};
    Object.keys(d).forEach(function (k) {
      if (k === 'cliente') {
        var c = x.cliente && typeof x.cliente === 'object' ? x.cliente : {};
        out.cliente = { nome: testo(c.nome), indirizzo: testo(c.indirizzo), att: testo(c.att) };
      } else if (RIGHE[k]) {
        out[k] = (Array.isArray(x[k]) ? x[k] : d[k]).filter(function (r) { return r && typeof r === 'object'; }).map(function (r) {
          var o = {}; RIGHE[k].forEach(function (c) { o[c] = testo(r[c]); }); return o;
        });
      } else if (typeof d[k] === 'boolean') { out[k] = x[k] === undefined ? d[k] : x[k] === true; }
      else { out[k] = testo(x[k]); }
    });
    if (!/^[\w-]{1,40}$/.test(out.id)) { out.id = d.id; }
    if (T.TIPI[x.tipo].stati.indexOf(out.stato) < 0) { out.stato = 'bozza'; }
    /* Un preventivo gia' partito prima che ci fossero le note legali o la
       descrizione dei servizi resta com'era: cio' che il cliente ha ricevuto non
       cambia. Una bozza invece le prende. */
    if (x.tipo === 'preventivo' && out.stato !== 'bozza') {
      ['legali', 'servizi'].forEach(function (k) { if (x[k] === undefined) { out[k] = false; } });
    }
    if (out.noteLegali) { T.conChiavi(out.noteLegali); }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(out.data)) { out.data = ''; }
    (out.voci || []).forEach(function (v) { if (!T.ALIQUOTE.some(function (a) { return a.valore === v.iva; })) { v.iva = '22'; } });
    out.modificato = typeof x.modificato === 'number' && isFinite(x.modificato) ? x.modificato : 0;
    return out;
  }

  /* Se cio' che c'e' in memoria non si legge si dice, e non si sovrascrive. */
  var illeggibile = false;
  function leggi() {
    var s = null;
    illeggibile = false;
    try { s = window.localStorage.getItem(CHIAVE); } catch (e) { return []; }
    if (!s) { return []; }
    try { return JSON.parse(s).documenti.map(pulisci).filter(Boolean); } catch (e) { illeggibile = true; return []; }
  }
  function scrivi(elenco) {
    if (illeggibile) { return false; }
    try { window.localStorage.setItem(CHIAVE, JSON.stringify({ versione: 1, documenti: elenco })); return true; } catch (e) { return false; }
  }
  function prendi(id) { return leggi().filter(function (d) { return d.id === id; })[0] || null; }
  /* Si rilegge prima di scrivere: un'altra scheda puo' aver salvato altro. */
  function salva(doc) {
    var tutti = leggi(), i = tutti.map(function (d) { return d.id; }).indexOf(doc.id);
    doc.modificato = Date.now();
    if (i < 0) { tutti.push(doc); } else { tutti[i] = doc; }
    return scrivi(tutti);
  }
  function togli(id) { return scrivi(leggi().filter(function (d) { return d.id !== id; })); }

  window.TrArchivio = { CHIAVE: CHIAVE, leggi: leggi, scrivi: scrivi, prendi: prendi, salva: salva, togli: togli, pulisci: pulisci };

  /* ==== La pagina ========================================================= */

  var radice = document.getElementById('archivio');
  if (!radice) { return; }
  var S = window.TrSito, h = T.escape, tipo = '', NON_SALVA = 'Il browser non salva i dati: controlla che non sia in navigazione privata e che ci sia spazio.';
  function $(id) { return document.getElementById(id); }
  function ico(n) { return '<span class="tr-icon tr-icon--' + n + '" aria-hidden="true"></span>'; }

  $('a-tipi').innerHTML = [['', 'Tutti']].concat(Object.keys(T.TIPI).map(function (k) { return [k, T.TIPI[k].plurale]; })).map(function (x, i) {
    return '<button class="tr-tab" role="tab" type="button" aria-selected="' + !i + '" tabindex="' + (i ? -1 : 0) + '" data-tipo="' + x[0] + '">' + x[1].replace('Documenti protocollati', 'Protocollati') + '</button>';
  }).join('');
  S.tabs($('a-tipi'), function (t) { tipo = t.getAttribute('data-tipo'); disegna(); });
  $('a-cerca').addEventListener('input', disegna);

  function titolo(d) { return d.oggetto || 'Senza oggetto'; }
  function detto(d) { return T.TIPI[d.tipo].nome + (d.numero ? ' ' + d.numero : ''); }

  function riga(d) {
    var st = T.statoEffettivo(d), s = T.STATI[st], sc = st === 'scaduto' || d.stato === 'inviato' ? T.scadenza(d) : '';
    return '<tr data-id="' + h(d.id) + '"><td class="archivio__numero"><a href="documento.html#' + h(d.id) + '">' + h(d.numero || T.TIPI[d.tipo].nome) + '</a><small>' + (T.data(d.data) || 'Senza data') + '</small></td>' +
      '<td>' + h(titolo(d)) + '<small>' + h(d.cliente.nome || 'Destinatario da indicare') + (d.numero ? ' · ' + T.TIPI[d.tipo].nome : '') + '</small></td>' +
      '<td><label class="archivio__stato"><span class="tr-status' + (s.variante ? ' tr-status--' + s.variante : '') + '">' + s.nome + '</span>' + ico('chevron-down') +
      '<select aria-label="Stato di ' + h(detto(d)) + '">' + T.TIPI[d.tipo].stati.map(function (x) {
        return '<option value="' + x + '"' + (x === d.stato ? ' selected' : '') + '>' + T.STATI[x].nome + '</option>';
      }).join('') + '</select></label>' + (sc ? '<small>' + (st === 'scaduto' ? 'dal ' : 'valido fino al ') + T.data(sc) + '</small>' : '') + '</td>' +
      '<td class="n">' + (d.tipo === 'preventivo' ? '€ ' + T.euro(T.totali(d).totale) : '') + '</td>' +
      '<td class="archivio__azioni"><button class="tr-btn tr-btn--icon tr-btn--sm" type="button" data-fai="duplica" title="Duplica" aria-label="Duplica ' + h(detto(d)) + '">' + ico('copy') + '</button>' +
      '<button class="tr-btn tr-btn--icon tr-btn--sm" type="button" data-fai="elimina" title="Elimina" aria-label="Elimina ' + h(detto(d)) + '">' + ico('trash') + '</button></td></tr>';
  }

  function disegna() {
    var tutti = leggi(), q = S.piano($('a-cerca').value).split(/\s+/).filter(Boolean);
    if (illeggibile) {
      $('a-dati').hidden = true; $('a-esporta').disabled = false;
      $('a-elenco').innerHTML = '<div class="tr-notice tr-notice--danger" role="alert"><span class="tr-notice__icon" aria-hidden="true"></span><div class="tr-notice__content"><p class="tr-notice__title">Archivio illeggibile</p><p class="tr-notice__body">I dati salvati in questo browser sono danneggiati. Non sono stati toccati: salvali con «Esporta archivio» e fatti aiutare prima di cancellarli.</p></div></div>';
      return;
    }
    var attesa = tutti.filter(function (d) { return d.tipo === 'preventivo' && T.statoEffettivo(d) === 'inviato'; });
    var presi = tutti.filter(function (d) { return d.tipo === 'preventivo' && d.stato === 'accettato'; });
    function somma(l) { return '€ ' + T.euro(l.reduce(function (n, d) { return n + T.totali(d).imponibile; }, 0)); }
    $('a-dati').hidden = !tutti.length;
    $('a-dati').innerHTML = [['Documenti', tutti.length], ['Preventivi in attesa', attesa.length], ['Imponibile in attesa', somma(attesa)], ['Imponibile accettato', somma(presi)]]
      .map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('');
    radice.querySelector('.barra-filtri').hidden = !tutti.length;
    $('a-esporta').disabled = !tutti.length;

    if (!tutti.length) {
      $('a-elenco').innerHTML = '<div class="archivio__vuoto"><p>L\'archivio è vuoto. Crea il primo documento, oppure carica quattro esempi per vedere come funziona.</p><button class="tr-btn tr-btn--secondary" type="button" id="a-esempi">Carica gli esempi</button></div>';
      $('a-esempi').onclick = function () { if (scrivi(esempi())) { disegna(); } else { S.messaggio(NON_SALVA, 'danger'); } };
      return;
    }
    var l = tutti.filter(function (d) {
      var t = S.piano([d.numero, d.cliente.nome, d.oggetto, T.TIPI[d.tipo].nome, T.STATI[T.statoEffettivo(d)].nome, T.data(d.data)].join(' '));
      return (!tipo || d.tipo === tipo) && q.every(function (p) { return t.indexOf(p) >= 0; });
    }).sort(function (a, b) { return a.data === b.data ? b.modificato - a.modificato : a.data < b.data ? 1 : -1; });
    $('a-elenco').innerHTML = l.length
      ? '<table><thead><tr><th scope="col">Numero</th><th scope="col">Oggetto</th><th scope="col">Stato</th><th scope="col" class="n">Totale</th><th scope="col"><span class="tr-sr-only">Azioni</span></th></tr></thead><tbody>' + l.map(riga).join('') + '</tbody></table>'
      : '<p class="vuoto">Nessun documento con questi criteri.</p>';
  }

  $('a-elenco').addEventListener('change', function (e) {
    var tr = e.target.closest('tr[data-id]'), d = tr && prendi(tr.getAttribute('data-id'));
    if (!d) { return; }
    d.stato = e.target.value;
    if (!salva(d)) { S.messaggio(NON_SALVA, 'danger'); }
    disegna();
    var di = $('a-elenco').querySelector('tr[data-id="' + d.id + '"] select');
    if (di) { di.focus(); }
  });
  $('a-elenco').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fai]');
    if (!b) { return; }
    var d = prendi(b.closest('tr').getAttribute('data-id'));
    if (!d) { disegna(); return; }
    if (b.getAttribute('data-fai') === 'duplica') {
      var n = T.nuovo(d.tipo, leggi()), c = JSON.parse(JSON.stringify(d));
      ['id', 'numero', 'data', 'stato', 'revisione'].forEach(function (k) { c[k] = n[k]; });
      if (salva(c)) { disegna(); S.messaggio(detto(c) + ' creato come bozza da ' + (d.numero || 'questa lettera') + '.', 'success'); } else { S.messaggio(NON_SALVA, 'danger'); }
    } else {
      if (!togli(d.id)) { S.messaggio(NON_SALVA, 'danger'); return; }
      disegna();
      S.messaggio(detto(d) + ' eliminato.', 'info', { nome: 'Annulla', fai: function () { if (!scrivi(leggi().concat([d]))) { S.messaggio(NON_SALVA, 'danger'); } disegna(); } });
    }
  });

  $('a-esporta').addEventListener('click', function () {
    /* un archivio danneggiato si esporta com'e': riscriverlo lo svuoterebbe */
    var tutti = leggi(), testoFile = illeggibile ? window.localStorage.getItem(CHIAVE) : JSON.stringify({ versione: 1, documenti: tutti }, null, 2);
    S.scarica(new Blob([testoFile], { type: 'application/json' }), 'archivio-documenti-' + T.oggi() + '.json');
  });
  $('a-importa').addEventListener('click', function () { $('a-file').click(); });
  $('a-file').addEventListener('change', function () {
    var f = this.files[0], questo = this;
    if (!f) { return; }
    var r = new FileReader();
    r.onload = function () {
      questo.value = '';
      var entrano;
      try { entrano = JSON.parse(r.result).documenti.map(pulisci); } catch (e) { S.messaggio('«' + f.name + '» non è un archivio esportato da questa pagina.', 'danger'); return; }
      var scartati = entrano.filter(function (d) { return !d; }).length, tutti = leggi(), nuovi = 0, aggiornati = 0;
      entrano.filter(Boolean).forEach(function (d) {
        var i = tutti.map(function (x) { return x.id; }).indexOf(d.id);
        if (i < 0) { tutti.push(d); nuovi++; }
        /* dello stesso documento resta la versione toccata per ultima */
        else if (d.modificato > tutti[i].modificato) { tutti[i] = d; aggiornati++; }
      });
      if (!scrivi(tutti)) { S.messaggio(NON_SALVA, 'danger'); return; }
      disegna();
      S.messaggio('Importazione: ' + nuovi + ' nuovi, ' + aggiornati + ' aggiornati' + (scartati ? ', ' + scartati + ' non riconosciuti' : '') + '.', scartati ? 'warning' : 'success');
    };
    r.onerror = function () { S.messaggio('Il file non si legge.', 'danger'); };
    r.readAsText(f);
  });
  window.addEventListener('storage', function (e) { if (e.key === CHIAVE || e.key === null) { disegna(); } });
  window.addEventListener('pageshow', disegna);

  /* ---- Esempi ---- Nomi inventati e numeri che non entrano nel conteggio. */
  function esempi() {
    function giorni(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function fai(tipo, n, altro) { var d = T.nuovo(tipo, []); Object.keys(altro).forEach(function (k) { d[k] = altro[k]; }); d.numero = tipo === 'lettera' ? '' : 'ESEMPIO-0' + n; d.modificato = Date.now() - n; return d; }
    var cl = { nome: 'Azienda Sanitaria di Esempio', indirizzo: 'Via delle Prove, 1 — 00000 Esempio (EX)', att: 'Direzione Sistemi Informativi' };
    var firme = [{ ruolo: 'Redatto da', nome: 'Nome Cognome', funzione: 'Analista' }, { ruolo: 'Verificato da', nome: 'Nome Cognome', funzione: 'Responsabile Qualità' }, { ruolo: 'Approvato da', nome: 'Nome Cognome', funzione: 'Direzione' }];
    return [
      fai('preventivo', 1, {
        stato: 'inviato', data: giorni(6), cliente: cl, firme: firme,
        oggetto: 'Integrazione del laboratorio con il fascicolo sanitario',
        sommario: 'Raccolta dei referti dai quattro laboratori, normalizzazione dei codici e pubblicazione sul fascicolo.',
        voci: [
          { descrizione: 'Analisi e progettazione', dettaglio: 'Rilievo dei flussi e specifica delle interfacce', um: 'gg', quantita: '12', prezzo: '480', sconto: '', iva: '22' },
          { descrizione: 'Sviluppo del connettore HL7', dettaglio: 'Un connettore per ciascun laboratorio', um: 'n.', quantita: '4', prezzo: '3.250,00', sconto: '10', iva: '22' },
          { descrizione: 'Formazione agli operatori', dettaglio: '', um: 'ore', quantita: '16', prezzo: '65', sconto: '', iva: 'esente' }
        ],
        condizioni: [{ titolo: 'Tempi di consegna', testo: '90 giorni dalla data dell\'ordine.' }, { titolo: 'Modalità di pagamento', testo: '- 30% all\'ordine\n- 70% al collaudo, bonifico a 60 giorni' }, { titolo: 'Assistenza e garanzia', testo: 'Dodici mesi dal collaudo.' }, { titolo: 'Esclusioni', testo: 'Hardware e linee dati a carico del cliente.' }]
      }),
      fai('documento', 2, {
        stato: 'emesso', data: giorni(15), cliente: cl, firme: firme,
        oggetto: 'Relazione tecnica sullo stato delle integrazioni',
        riferimenti: [{ etichetta: 'Contratto', valore: 'n. 000 di esempio' }],
        sezioni: [{ titolo: 'Premessa', testo: 'La relazione riassume lo stato delle integrazioni alla data del documento.' }, { titolo: 'Esito delle verifiche', testo: 'Le prove hanno coperto tutti i flussi previsti.\n- tre flussi su quattro sono in produzione\n- il quarto attende le credenziali del laboratorio' }]
      }),
      fai('verbale', 3, {
        stato: 'bozza', data: giorni(3), cliente: cl, luogo: 'Videoconferenza', orario: '10:00 – 11:15', oggetto: 'Avvio del progetto di integrazione',
        partecipanti: [{ nome: 'Nome Cognome', ente: 'Azienda Sanitaria di Esempio, referente' }, { nome: 'Nome Cognome', ente: 'La Traccia, capo progetto' }],
        sezioni: [{ titolo: 'Calendario', testo: 'Si concorda un incontro ogni due settimane.' }],
        azioni: [{ attivita: 'Invio delle credenziali di prova', responsabile: 'Nome Cognome', scadenza: giorni(-10) }]
      }),
      fai('lettera', 4, {
        stato: 'bozza', data: giorni(1), cliente: cl, oggetto: 'Trasmissione della documentazione di collaudo',
        testo: 'Trasmettiamo in allegato la documentazione di collaudo.\nRestiamo a disposizione per ogni chiarimento.\nCordiali saluti', firmaNome: 'Nome Cognome', firmaRuolo: 'Direzione'
      })
    ];
  }
})();

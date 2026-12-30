/* ==========================================================================
   LA TRACCIA — Documenti: l'editor
   A sinistra i campi, a destra il foglio vero. Salva da solo.
   L'indirizzo e' documento.html?nuovo=<tipo> oppure documento.html#<id>:
   l'identificativo sta dopo il cancelletto perche' funzioni anche aprendo il
   file dal disco.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.TrDocumenti, A = window.TrArchivio, S = window.TrSito, D = document, h = T.escape;
  function $(id) { return D.getElementById(id); }
  function ico(n) { return '<span class="tr-icon tr-icon--' + n + '" aria-hidden="true"></span>'; }
  var base = D.body.getAttribute('data-base'), modulo = $('e-modulo'), radice = $('editor');

  /* ---- Quale documento ---- */
  var id = location.hash.slice(1), doc = id ? A.prendi(id) : null, tipoNuovo = S.parametro('nuovo'), inArchivio = !!doc;
  if (!doc && !id) { doc = T.nuovo(Object.prototype.hasOwnProperty.call(T.TIPI, tipoNuovo) ? tipoNuovo : 'preventivo', A.leggi()); }
  window.addEventListener('hashchange', function () { if (!doc || location.hash.slice(1) !== doc.id) { location.reload(); } });
  if (!doc) {
    radice.outerHTML = '<div class="vuoto"><p>Questo documento non è nell\'archivio di questo browser.</p><a class="tr-btn tr-btn--secondary" href="documenti.html">Torna all\'archivio</a></div>';
    return;
  }
  var TIPO = T.TIPI[doc.tipo], altri = A.leggi().filter(function (d) { return d.id !== doc.id; });

  /* ==== Il modulo ========================================================
     Ogni campo porta il percorso del dato (data-p="voci.0.prezzo"): chi scrive
     nel campo scrive li', e nient'altro. */
  function valore(p) { return p.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, doc); }
  function imposta(p, v) { var k = p.split('.'), u = k.pop(); k.reduce(function (o, x) { return o[x]; }, doc)[u] = v; }

  function campo(p, nome, o) {
    o = o || {};
    var i = 'c-' + p.replace(/\./g, '-'), v = valore(p) || '';
    var att = ' class="tr-field__control" id="' + i + '" data-p="' + p + '"' + (o.numero ? ' data-numero inputmode="decimal"' : '') + (o.lista ? ' list="' + o.lista + '"' : '');
    var c = o.opzioni
      ? '<select' + att + '>' + o.opzioni.map(function (x) { return '<option value="' + x.valore + '"' + (x.valore === v ? ' selected' : '') + '>' + x.nome + '</option>'; }).join('') + '</select>'
      : o.righe ? '<textarea' + att + ' rows="' + o.righe + '" placeholder="' + h(o.esempio || ' ') + '">' + h(v) + '</textarea>'
        : '<input' + att + ' type="' + (o.data ? 'date' : 'text') + '" placeholder="' + h(o.esempio || ' ') + '" value="' + h(v) + '">';
    return '<div class="tr-field' + (o.opzioni ? ' tr-select tr-field--with-suffix' : '') + (o.data ? ' tr-field--float' : '') + '">' + c +
      '<label class="tr-field__label" for="' + i + '">' + nome + '</label><div class="tr-field__assist"><p class="tr-field__hint" id="' + i + '-n">' + (o.nota || '') + '</p></div></div>';
  }
  function fila(n) { return '<div class="fila" style="--n:' + n + '">' + Array.prototype.slice.call(arguments, 1).join('') + '</div>'; }

  /* Gli elenchi: come si chiama una riga, com'e' fatta, com'e' vuota. */
  var ELENCHI = {
    voci: { una: 'Voce', aggiungi: 'Aggiungi voce', vuota: T.voceVuota, riga: function (p) {
      return campo(p + 'descrizione', 'Descrizione') + campo(p + 'dettaglio', 'Dettaglio, facoltativo', { righe: 2 }) +
        fila(3, campo(p + 'quantita', 'Quantità', { numero: true }), campo(p + 'um', 'U.M.', { esempio: 'n., gg, ore' }), campo(p + 'prezzo', 'Prezzo', { numero: true })) +
        fila(2, campo(p + 'sconto', 'Sconto %', { numero: true }), campo(p + 'iva', 'IVA', { opzioni: T.ALIQUOTE }));
    } },
    condizioni: { una: 'Condizione', aggiungi: 'Aggiungi condizione', vuota: function () { return { titolo: '', testo: '' }; }, riga: function (p) {
      return campo(p + 'titolo', 'Titolo') + campo(p + 'testo', 'Testo', { righe: 3 });
    } },
    noteLegali: { una: 'Clausola', aggiungi: 'Aggiungi una clausola vuota', vuota: function () { return { chiave: '', titolo: '', testo: '' }; }, riga: function (p) {
      return campo(p + 'titolo', 'Titolo') + campo(p + 'testo', 'Testo', { righe: 6 });
    } },
    descrizioneServizi: { una: 'Servizio', aggiungi: 'Aggiungi servizio', vuota: function () { return { titolo: '', testo: '' }; }, riga: function (p) {
      return campo(p + 'titolo', 'Titolo') + campo(p + 'testo', 'Testo', { righe: 6 });
    } },
    sezioni: { una: 'Sezione', aggiungi: 'Aggiungi sezione', vuota: function () { return { titolo: '', testo: '' }; }, riga: function (p) {
      return campo(p + 'titolo', 'Titolo') + campo(p + 'testo', 'Testo', { righe: 6 });
    } },
    riferimenti: { una: 'Riferimento', aggiungi: 'Aggiungi riferimento', vuota: function () { return { etichetta: '', valore: '' }; }, riga: function (p) {
      return fila(2, campo(p + 'etichetta', 'Voce', { esempio: 'CIG' }), campo(p + 'valore', 'Valore'));
    } },
    partecipanti: { una: 'Partecipante', aggiungi: 'Aggiungi partecipante', vuota: function () { return { nome: '', ente: '' }; }, riga: function (p) {
      return fila(2, campo(p + 'nome', 'Nome'), campo(p + 'ente', 'Ente e ruolo'));
    } },
    azioni: { una: 'Attività', aggiungi: 'Aggiungi attività', vuota: function () { return { attivita: '', responsabile: '', scadenza: '' }; }, riga: function (p) {
      return campo(p + 'attivita', 'Che cosa') + fila(2, campo(p + 'responsabile', 'Chi'), campo(p + 'scadenza', 'Entro', { data: true }));
    } }
  };
  function elenco(nome) {
    var E = ELENCHI[nome], n = doc[nome].length;
    return doc[nome].map(function (_, i) {
      function b(fai, icona, dice, spento) {
        return '<button class="tr-btn tr-btn--icon tr-btn--sm" type="button" data-fai="' + fai + '" data-i="' + i + '" aria-label="' + dice + ' ' + (i + 1) + '" title="' + dice + '"' + (spento ? ' disabled' : '') + '>' + icona + '</button>';
      }
      return '<div class="scheda" role="group" aria-label="' + E.una + ' ' + (i + 1) + '"><div class="scheda__testa"><span>' + E.una + ' ' + (i + 1) + '</span><output data-riga="' + i + '"></output><span>' +
        b('su', '<span class="tr-icon tr-icon--chevron-down" style="transform:rotate(180deg)" aria-hidden="true"></span>', 'Sposta su', !i) + b('giu', ico('chevron-down'), 'Sposta giù', i === n - 1) +
        b('togli', ico('trash'), 'Togli') + '</span></div>' + E.riga(nome + '.' + i + '.') + '</div>';
    }).join('') + '<button class="tr-btn tr-btn--secondary tr-btn--sm" type="button" data-fai="aggiungi">' + ico('plus') + '<span>' + E.aggiungi + '</span></button>';
  }

  function interruttore(p, nome) {
    return '<div class="tr-switch-row"><button class="tr-switch" type="button" role="switch" data-interruttore="' + p + '" aria-checked="' + !!valore(p) + '" aria-labelledby="i-' + p + '"></button><span class="tr-switch-row__label" id="i-' + p + '">' + nome + '</span></div>';
  }
  function parte(titolo, corpo, o) {
    o = o || {};
    return '<details class="parte"' + (o.chiusa ? '' : ' open') + '><summary>' + titolo + '</summary><div class="parte__corpo"' + (o.elenco ? ' data-elenco="' + o.elenco + '"' : '') + '>' + corpo + '</div></details>';
  }
  function parteElenco(titolo, nome, nota) {
    return parte(titolo, (nota ? '<p class="parte__nota">' + nota + '</p>' : '') + '<div data-elenco="' + nome + '">' + elenco(nome) + '</div>' + (nome === 'voci' ? '<div class="somma"><span>Totale IVA inclusa</span><output id="e-totale"></output></div>' : ''));
  }
  /* Una sezione che nasce gia' scritta: si spegne, si ritocca, si riporta com'era. */
  function parteStandard(titolo, acceso, nome, dice, nota, scelte) {
    return parte(titolo, interruttore(acceso, dice) + '<p class="parte__nota">' + nota + '</p>' + (scelte ? '<div id="e-scelte">' + scelte + '</div>' : '') + '<div data-elenco="' + nome + '">' + elenco(nome) + '</div>' +
      '<button class="tr-btn tr-btn--quiet tr-btn--sm" type="button" data-ripristina="' + nome + '" data-dice="' + titolo + '">Rimetti il testo standard</button>', { chiusa: true });
  }
  /* Le scelte sulle note legali: di chi e' il software, e le clausole del
     catalogo che questo preventivo non ha. */
  function scelteNote() {
    var ora = T.proprieta(doc.noteLegali), mancano = T.NOTE_LEGALI.filter(function (c) {
      return c.chiave !== 'licenza' && c.chiave !== 'sorgenti' && !doc.noteLegali.some(function (x) { return x.chiave === c.chiave; });
    });
    return '<div class="tr-field tr-select tr-field--with-suffix"><select class="tr-field__control" id="e-proprieta">' + T.PROPRIETA.map(function (x) {
      return '<option value="' + x.valore + '"' + (x.valore === ora ? ' selected' : '') + '>' + x.nome + '</option>';
    }).join('') + '</select><label class="tr-field__label" for="e-proprieta">Proprietà del software</label><div class="tr-field__assist"><p class="tr-field__hint">' +
      T.PROPRIETA.filter(function (x) { return x.valore === ora; })[0].nota + '</p></div></div>' +
      (mancano.length ? '<p class="parte__nota" id="e-altre">Altre clausole pronte: premi per metterle sul foglio.</p><div class="clausole" role="group" aria-labelledby="e-altre">' + mancano.map(function (c) {
        return '<button class="tr-btn tr-btn--quiet tr-btn--sm" type="button" data-clausola="' + c.chiave + '">' + ico('plus') + '<span>' + (c.tasto || c.titolo) + '</span></button>';
      }).join('') + '</div>' : '');
  }
  var ELENCO_NOTA = 'Ogni a capo apre un paragrafo. Una riga che comincia con un trattino diventa una voce di elenco.';

  function costruisci() {
    var p = [], stati = TIPO.stati.map(function (x) { return { valore: x, nome: T.STATI[x].nome }; });
    if (doc.tipo === 'lettera') { p.push(parte('Lettera', fila(2, campo('luogo', 'Luogo'), campo('data', 'Data', { data: true })) + campo('stato', 'Stato', { opzioni: stati }))); }
    else {
      p.push(parte(TIPO.nome,
        fila(2, campo('numero', TIPO.numeroEtichetta, { nota: 'Da verificare' }), campo('stato', 'Stato', { opzioni: stati })) +
        fila(TIPO.copertina ? 3 : 2, campo('data', 'Data', { data: true }), TIPO.copertina ? campo('revisione', 'Revisione') : campo('orario', 'Orario', { esempio: '10:00 – 11:30' }),
          doc.tipo === 'preventivo' ? campo('validita', 'Validità', { numero: true, nota: 'Giorni' }) : TIPO.copertina ? campo('classificazione', 'Classificazione') : '') +
        (doc.tipo === 'verbale' ? campo('luogo', 'Luogo') : '')));
    }
    p.push(parte(doc.tipo === 'verbale' ? 'Riunione con' : 'Destinatario', campo('cliente.nome', 'Ente o azienda', { lista: 'e-clienti' }) +
      campo('cliente.indirizzo', 'Indirizzo', { esempio: 'Via, numero — CAP Città (PR)' }) + (doc.tipo === 'verbale' ? '' : campo('cliente.att', "Alla cortese attenzione"))));
    p.push(parte('Oggetto', campo('oggetto', TIPO.oggettoEtichetta, { righe: 2 }) + (doc.tipo === 'lettera' ? '' : campo('sommario', 'Sommario, facoltativo', { righe: 3 }))));
    if (doc.tipo === 'preventivo') {
      p.push(parteElenco('Voci economiche', 'voci'));
      p.push(parteElenco('Condizioni', 'condizioni', 'Quelle senza testo non vanno sul foglio. Le esclusioni sono già scritte: adattale all\'offerta.'));
      p.push(parteStandard('Descrizione dei servizi', 'servizi', 'descrizioneServizi', 'Descrizione dei servizi sul foglio',
        'Scrivi le tariffe giornaliere in «Interventi in loco e da remoto», al posto dei puntini. Se il prodotto non è GePaDial, cambia l\'indirizzo in «Gestione ticket».'));
      p.push(parteStandard('Note legali', 'legali', 'noteLegali', 'Note legali sul foglio',
        'È il testo standard delle offerte. La clausola sul pagamento dice 60 giorni: se nelle Condizioni scrivi un termine diverso, correggila.', scelteNote()));
      p.push(parte('Accettazione', interruttore('accettazione', 'Riquadro per la firma del cliente') +
        '<p class="parte__nota">Con le note legali c\'è anche la seconda firma, per gli artt. 1341 e 1342 del codice civile.</p>'));
    }
    if (doc.tipo === 'documento') { p.push(parteElenco('Riferimenti', 'riferimenti', 'CIG, CUP, contratto, vostro protocollo.')); p.push(parteElenco('Testo', 'sezioni', ELENCO_NOTA)); }
    if (doc.tipo === 'verbale') { p.push(parteElenco('Partecipanti', 'partecipanti')); p.push(parteElenco('Ordine del giorno e decisioni', 'sezioni', ELENCO_NOTA)); p.push(parteElenco('Attività concordate', 'azioni')); }
    if (doc.tipo === 'lettera') { p.push(parte('Testo', campo('testo', 'Testo della lettera', { righe: 12 }) + '<p class="parte__nota">' + ELENCO_NOTA + '</p>')); p.push(parte('Firma', campo('firmaNome', 'Nome e cognome') + campo('firmaRuolo', 'Ruolo'))); }
    if (TIPO.copertina) {
      p.push(parte('Firme in copertina', doc.firme.map(function (f, i) { return '<p class="parte__nota">' + h(f.ruolo) + '</p>' + fila(2, campo('firme.' + i + '.nome', 'Nome e cognome'), campo('firme.' + i + '.funzione', 'Funzione')); }).join(''), { chiusa: true }));
    }
    p.push(parte('Codici del modello', '<p class="parte__nota">Vanno nel piede del foglio.' + (doc.modello || TIPO.copertina ? '' : ' Questo tipo non ha ancora un codice assegnato.') + '</p>' +
      fila(3, campo('modello', 'Modello', { esempio: 'MOD-00.00' }), campo('modelloRev', 'Revisione'), campo('conservazione', 'Conservazione', { esempio: '10 anni' })), { chiusa: true }));
    var clienti = {};
    altri.forEach(function (d) { if (d.cliente.nome) { clienti[d.cliente.nome] = d.cliente; } });
    modulo.innerHTML = p.join('') + '<datalist id="e-clienti">' + Object.keys(clienti).map(function (n) { return '<option value="' + h(n) + '">'; }).join('') + '</datalist>';
    window.TrSelect.enhanceAll(modulo);
    return clienti;
  }
  var clienti = costruisci();

  /* ==== Controlli ========================================================
     Un numero che non si legge si segna sul campo: il foglio lo lascia bianco
     e la riga vale zero, e nessuno dei due deve passare inosservato. */
  function segna(el, errore) {
    var f = el.closest('.tr-field'), n = $(el.id + '-n');
    if (n.getAttribute('data-nota') === null) { n.setAttribute('data-nota', n.textContent); }
    f.classList.toggle('tr-field--error', !!errore);
    n.className = errore ? 'tr-field__error' : 'tr-field__hint';
    n.textContent = errore || n.getAttribute('data-nota');
    if (errore) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', n.id); } else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
  }
  function verifica() {
    var guai = [];
    Array.prototype.forEach.call(modulo.querySelectorAll('[data-numero]'), function (el) {
      var p = el.getAttribute('data-p'), v = el.value.trim(), n = T.leggiNumero(v), e = '', m = /^voci\.(\d+)\.(\w+)$/.exec(p);
      if (v && n === null) { e = 'Non è un numero'; }
      else if (m && m[2] === 'sconto' && n !== null && (n < 0 || n > 100)) { e = 'Da 0 a 100'; }
      else if (p === 'validita' && v && !/^\d{1,4}$/.test(v)) { e = 'Giorni interi'; }
      else if (m && !v && m[2] !== 'sconto') {
        var r = doc.voci[+m[1]];
        /* la riga cominciata senza prezzo o quantita' non e' un errore mentre si scrive: si avvisa sul foglio */
        if (r.descrizione.trim() || r.prezzo.trim()) { guai.push('La voce ' + (+m[1] + 1) + ' è senza ' + (m[2] === 'prezzo' ? 'prezzo' : 'quantità') + '.'); }
      }
      if (e) { guai.push((m ? 'Voce ' + (+m[1] + 1) + ', ' + m[2].replace('quantita', 'quantità') : 'Validità') + ': «' + v + '» non è valido.'); }
      segna(el, e);
    });
    if (doc.servizi && doc.descrizioneServizi.some(function (s) { return s.testo.indexOf(T.PUNTINI) >= 0; })) {
      guai.push('Nella descrizione dei servizi mancano le tariffe giornaliere.');
    }
    if (doc.legali) {
      var aperte = doc.noteLegali.filter(function (c) { return c.testo.indexOf(T.PUNTINI) >= 0; }).map(function (c) { return '«' + c.titolo + '»'; });
      if (aperte.length) { guai.push('Nelle note legali ci sono puntini da compilare: ' + aperte.join(', ') + '.'); }
    }
    var num = $('c-numero');
    if (num) {
      var doppio = doc.numero.trim() && altri.some(function (d) { return d.tipo === doc.tipo && d.numero.trim() === doc.numero.trim(); });
      segna(num, doppio ? 'Numero già in archivio' : '');
      if (doppio) { guai.push('Il numero ' + doc.numero + ' è già usato da un altro documento in archivio.'); }
    }
    return guai;
  }

  /* ==== Foglio ============================================================ */
  var A4 = 794;
  function scala() {
    var f = $('e-foglio'), s = getComputedStyle(f), w = f.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    if (w <= 0) { return; }
    var k = Math.min(1, w / A4), e = $('e-scala');
    e.style.width = A4 + 'px'; e.style.transform = 'scale(' + k + ')';
    e.style.marginLeft = Math.max(0, (w - A4 * k) / 2) + 'px';
    /* la trasformazione non cambia l'ingombro: lo si corregge per non lasciare vuoto in fondo e di lato */
    e.style.marginBottom = -e.offsetHeight * (1 - k) + 'px'; e.style.marginRight = -A4 * (1 - k) + 'px';
  }
  function avvisa(guai) {
    $('e-avvisi').innerHTML = guai.length ? '<div class="tr-notice tr-notice--warning" role="status"><span class="tr-notice__icon" aria-hidden="true"></span><div class="tr-notice__content"><p class="tr-notice__title">Prima di inviare</p>' +
      guai.map(function (g) { return '<p class="tr-notice__body">' + h(g) + '</p>'; }).join('') + '</div></div>' : '';
  }
  function foglio() {
    clearTimeout(attesaFoglio);
    var guai = verifica(), f = $('e-foglio'), nascosto = getComputedStyle(f).display === 'none';
    var nome = TIPO.nome + (doc.numero ? ' ' + doc.numero : '');
    $('e-nome').textContent = nome + (doc.cliente.nome ? ' · ' + doc.cliente.nome : '');
    /* il browser propone questo come nome del PDF */
    D.title = T.nomeFile(doc) || nome;
    if (doc.voci) {
      $('e-totale').textContent = '€ ' + T.euro(T.totali(doc).totale);
      Array.prototype.forEach.call(modulo.querySelectorAll('[data-elenco="voci"] [data-riga]'), function (o) { o.textContent = '€ ' + T.euro(T.importoRiga(doc.voci[+o.getAttribute('data-riga')])); });
    }
    if (nascosto) { daRifare = true; return guai; }
    daRifare = false;
    var su = f.scrollTop, r = T.impagina(doc, $('e-pagine'), base);
    if (r.copertinaTroppoPiena) { guai.push('La copertina non basta per tutto il testo: accorcia l\'oggetto o il sommario.'); }
    avvisa(guai); scala(); f.scrollTop = su;
    return guai;
  }
  var attesaFoglio, attesaSalva, daRifare = false, sporco = false;

  /* ==== Salvataggio ======================================================= */
  function detto(t) { $('e-salvato').textContent = t; }
  function salva() {
    clearTimeout(attesaSalva);
    if (!sporco) { return true; }
    if (!A.salva(doc)) { detto('Non salvato'); S.messaggio('Il browser non salva i dati. Esporta in Word o in PDF prima di chiudere.', 'danger'); sporcoAvvisato = true; return false; }
    sporco = false; inArchivio = true;
    if (location.hash.slice(1) !== doc.id) { try { history.replaceState(null, '', '#' + doc.id); } catch (e) { location.hash = doc.id; } }
    detto('Salvato in questo browser alle ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }));
    return true;
  }
  var sporcoAvvisato = false;
  function cambiato() {
    sporco = true;
    clearTimeout(attesaFoglio); attesaFoglio = setTimeout(foglio, 180);
    clearTimeout(attesaSalva);
    if (!sporcoAvvisato) { detto('Salvataggio…'); attesaSalva = setTimeout(salva, 500); }
  }
  detto(inArchivio ? 'Salvato in questo browser' : 'Si salva alla prima modifica');
  D.addEventListener('visibilitychange', function () { if (D.hidden && !sporcoAvvisato) { salva(); } });
  window.addEventListener('pagehide', function () { if (!sporcoAvvisato) { salva(); } });
  window.addEventListener('beforeunload', function (e) { if (sporco && !salva()) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('storage', function (e) {
    if (e.key !== A.CHIAVE) { return; }
    var x = A.prendi(doc.id);
    if (!sporco && x && x.modificato > (doc.modificato || 0)) { doc = x; costruisci(); foglio(); detto('Aggiornato da un\'altra scheda'); }
  });

  /* ==== Gesti ============================================================= */
  modulo.addEventListener('submit', function (e) { e.preventDefault(); });
  function scritto(e) {
    var p = e.target.getAttribute('data-p');
    if (!p) { return; }
    var v = e.target.value;
    if (valore(p) === v) { return; }
    imposta(p, v);
    /* un cliente gia' noto porta con se' l'indirizzo, se non c'e' gia' */
    if (p === 'cliente.nome' && Object.prototype.hasOwnProperty.call(clienti, v)) {
      ['indirizzo', 'att'].forEach(function (k) { var c = $('c-cliente-' + k); if (c && !c.value) { c.value = doc.cliente[k] = clienti[v][k]; } });
    }
    cambiato();
  }
  modulo.addEventListener('input', scritto);
  modulo.addEventListener('change', scritto);

  /* L'elenco delle clausole e le scelte che lo governano si ridisegnano
     insieme: togliere una clausola a mano cambia anche le scelte. */
  function ridisegna(nome) {
    var box = modulo.querySelector('[data-elenco="' + nome + '"]');
    box.innerHTML = elenco(nome);
    window.TrSelect.enhanceAll(box);
    if (nome === 'noteLegali') { $('e-scelte').innerHTML = scelteNote(); window.TrSelect.enhanceAll($('e-scelte')); }
    cambiato();
  }
  /* Cambia un elenco intero, e lascia tornare indietro. Si annulla solo
     l'ultimo cambio, e solo quello: le righe aggiunte dopo restano. */
  var chiudiAnnulla = null;
  function sostituisci(nome, nuovo, dice) {
    var prima = doc[nome].slice(), messe = nuovo.filter(function (r) { return prima.indexOf(r) < 0; }), tolte = prima.filter(function (r) { return nuovo.indexOf(r) < 0; });
    doc[nome] = nuovo.slice(); ridisegna(nome);
    if (chiudiAnnulla) { chiudiAnnulla(); }
    chiudiAnnulla = S.messaggio(dice, 'info', { nome: 'Annulla', fai: function () {
      var l = doc[nome].filter(function (r) { return messe.indexOf(r) < 0; });
      tolte.forEach(function (r) {
        var i = prima.indexOf(r), dopo = 0;
        while (i-- > 0 && !dopo) { dopo = l.indexOf(prima[i]) + 1; }
        l.splice(dopo, 0, r);
      });
      doc[nome] = l; ridisegna(nome);
    } });
  }
  modulo.addEventListener('change', function (e) {
    if (e.target.id !== 'e-proprieta') { return; }
    var p = T.PROPRIETA.filter(function (x) { return x.valore === e.target.value; })[0];
    if (p.valore === T.proprieta(doc.noteLegali)) { return; }
    sostituisci('noteLegali', T.conProprieta(doc.noteLegali, p.valore), 'Proprietà del software: ' + p.nome.charAt(0).toLowerCase() + p.nome.slice(1) + '.');
    var g = $('e-scelte').querySelector('.tr-select__trigger') || $('e-proprieta');
    g.focus();
  });
  modulo.addEventListener('click', function (e) {
    var sw = e.target.closest('[data-interruttore]');
    if (sw) { var on = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', on); imposta(sw.getAttribute('data-interruttore'), on); cambiato(); return; }
    var rip = e.target.closest('[data-ripristina]');
    if (rip) {
      var quale = rip.getAttribute('data-ripristina');
      sostituisci(quale, T.STANDARD[quale](doc[quale]), rip.getAttribute('data-dice') + ': rimesso il testo standard.');
      return;
    }
    var cl = e.target.closest('[data-clausola]');
    if (cl) {
      var k = cl.getAttribute('data-clausola'), c = T.NOTE_LEGALI.filter(function (x) { return x.chiave === k; })[0];
      var tolta = doc.noteLegali.filter(function (x) { return x.chiave && x.chiave === c.alPostoDi; })[0];
      sostituisci('noteLegali', T.conClausola(doc.noteLegali, k), 'Aggiunta la clausola «' + c.titolo + '»' + (tolta ? ', al posto di «' + tolta.titolo + '»' : '') + '.');
      $('c-noteLegali-' + doc.noteLegali.map(function (x) { return x.chiave; }).indexOf(k) + '-testo').focus();
      return;
    }
    var b = e.target.closest('[data-fai]');
    if (!b) { return; }
    var box = b.closest('[data-elenco]'), nome = box.getAttribute('data-elenco'), l = doc[nome], i = +b.getAttribute('data-i'), fai = b.getAttribute('data-fai'), va = i;
    function rifai() { ridisegna(nome); }
    if (fai === 'aggiungi') { l.push(ELENCHI[nome].vuota()); va = l.length - 1; }
    if (fai === 'su') { l.splice(i - 1, 0, l.splice(i, 1)[0]); va = i - 1; }
    if (fai === 'giu') { l.splice(i + 1, 0, l.splice(i, 1)[0]); va = i + 1; }
    if (fai === 'togli') {
      var tolta = l.splice(i, 1)[0], piena = Object.keys(tolta).some(function (k) { return tolta[k] && tolta[k] !== ELENCHI[nome].vuota()[k]; });
      if (piena) { S.messaggio(ELENCHI[nome].una + ' ' + (i + 1) + ': contenuto tolto.', 'info', { nome: 'Annulla', fai: function () { doc[nome].splice(i, 0, tolta); rifai(); } }); }
    }
    rifai();
    var schede = box.querySelectorAll('.scheda');
    var fuoco = fai === 'su' || fai === 'giu' ? schede[va].querySelector('[data-fai="' + fai + '"]:not(:disabled)') || schede[va].querySelector('[data-fai]:not(:disabled)')
      : fai === 'aggiungi' ? schede[va].querySelector('.tr-field__control') : (schede[Math.min(i, schede.length - 1)] || box).querySelector('[data-fai]:not(:disabled)');
    if (fuoco) { fuoco.focus(); }
  });

  S.tabs(D.querySelector('.editor__viste'), function (t) {
    radice.setAttribute('data-vista', t.getAttribute('data-vista'));
    if (daRifare) { foglio(); } else { scala(); }
  });
  window.addEventListener('resize', function () { if (daRifare) { foglio(); } else { scala(); } });

  /* ---- Stampa ----
     Sullo schermo stretto il foglio puo' essere nascosto, e un foglio nascosto
     non si misura: si mostra il tempo di impaginarlo. */
  function pronto() {
    salva();
    var v = radice.getAttribute('data-vista');
    radice.setAttribute('data-vista', 'foglio');
    foglio();
    radice.setAttribute('data-vista', v);
  }
  window.addEventListener('beforeprint', pronto);
  $('e-stampa').addEventListener('click', function () { pronto(); window.print(); });

  /* ---- Word ---- I modelli pesano: si caricano alla prima richiesta. */
  function modelli(poi) {
    if (window.TrModelliWord) { poi(); return; }
    var s = D.createElement('script');
    s.src = 'dati/modelli-word.js';
    s.onload = poi;
    s.onerror = function () { S.messaggio('I modelli Word non si caricano. Ricarica la pagina e riprova.', 'danger'); };
    D.head.appendChild(s);
  }
  $('e-word').addEventListener('click', function () {
    salva();
    modelli(function () {
      try {
        var dati = window.TrWord.componi(window.TrModelliWord, T.vista(doc), doc.oggetto || TIPO.nome);
        S.scarica(new Blob([dati], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), T.nomeFile(doc) + '.docx');
      } catch (e) { S.messaggio('Il file Word non si è generato: ' + e.message, 'danger'); }
    });
  });

  foglio();
  if (D.fonts && D.fonts.ready) { D.fonts.ready.then(foglio); }
  if (!inArchivio) { var primo = $('c-cliente-nome'); if (primo) { primo.focus({ preventScroll: true }); } }
})();

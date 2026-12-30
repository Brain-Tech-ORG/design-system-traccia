/* Copia di sito/risorse/assistente-ricerca.js, scritta da tools/sito/build.mjs: si modifica l'originale. */
/* ==========================================================================
   LA TRACCIA — Assistente: la ricerca nelle conoscenze
   Da una domanda scritta come si parla alle sezioni del sito che rispondono.
   Lo stesso file gira nel browser, dove basta da solo, e nel servizio, dove
   sceglie i passi da dare a Claude: tools/sito/build.mjs lo copia la'.

   Una sezione: { p: pagina, t: titolo, u: indirizzo, x: [testi], c: [codici] }
   ========================================================================== */
(function (g) {
  'use strict';

  var VUOTE = {};
  ('a ad al allo alla ai agli alle anche avere c che chi ci col come con cosa cos cui da dal dallo dalla dai dagli dalle de dei degli del dell della delle dello di dove dov ' +
   'e ed era essere fa faccio fai fare ha hai hanno ho i il in io l la le lo li ma me mi mia mio ne nei nel nell nella nelle nello no non o od ogni per perche piu posso possono puo ' +
   'qual quale quali quando quanto quella quelle quelli quello questa queste questi questo se si sia sono sta su sua sul sulla sulle sugli sui suo tra fra tu un una uno va vi vorrei voglio ' +
   'serve servono devo deve dovrei bisogna usa usare uso usi usano usiamo usate usato altra altro altre altri domanda meglio utilizzare utilizzo utilizza trovo trova trovare cerco spiega spiegami dimmi mostrami fammi vedere sapere funziona funzionano ' +
   'design system traccia elemento elementi componente esiste esistono ciao grazie favore puoi').split(' ').forEach(function (w) { VUOTE[w] = true; });

  /* Come lo chiama chi chiede -> come lo chiama il sistema. */
  var ALTRI = {
    bottone: 'azioni btn', bottoni: 'azioni btn', pulsante: 'azioni btn', pulsanti: 'azioni btn', button: 'azioni btn', cta: 'azioni btn',
    input: 'campo field', textarea: 'campo field', form: 'campo field', modulo: 'campo field', casella: 'campo field', label: 'campo etichetta',
    tendina: 'select', dropdown: 'select', combobox: 'select', menu: 'select', toggle: 'interruttore', switch: 'interruttore', checkbox: 'opzioni gruppo', radio: 'opzioni gruppo',
    loader: 'spinner', loading: 'spinner', caricamento: 'spinner', attesa: 'spinner', notifica: 'toast transitorio', notifiche: 'toast transitorio', popup: 'toast transitorio', snackbar: 'toast transitorio',
    alert: 'avvisi notice', avviso: 'avvisi notice', errore: 'avvisi danger validazione', errori: 'avvisi danger validazione', badge: 'chip status', etichetta: 'eyebrow etichetta', tag: 'chip', pillola: 'chip',
    gantt: 'cronoprogramma', timeline: 'cronologia', pianificazione: 'cronoprogramma', font: 'tipografia', carattere: 'tipografia font', caratteri: 'tipografia font', typeface: 'tipografia font',
    offerta: 'preventivo', offerte: 'preventivo', quotazione: 'preventivo', quote: 'preventivo', computo: 'economico excel', excel: 'computo economico', fattura: 'preventivo',
    relazione: 'protocollato', relazioni: 'protocollato', riunione: 'verbale', lettera: 'carta intestata', lettere: 'carta intestata', headed: 'carta intestata',
    logo: 'logo marca', loghi: 'logo marca', marchio: 'marca logo', brand: 'marca logo', colori: 'colore palette', tinta: 'colore', blu: 'brand colore', grigio: 'ink colore', rosso: 'danger colore', verde: 'success colore',
    ombra: 'ombra ombre', ombre: 'ombra card', bordo: 'filetto card', angoli: 'radius smussati', arrotondati: 'radius smussati', spaziatura: 'spazi space', spaziature: 'spazi space', margini: 'spazi space', padding: 'spazi space',
    icona: 'icone', icon: 'icone', animazione: 'movimento', animazioni: 'movimento', transizione: 'movimento', scuro: 'scuro dark', dark: 'scuro', grafico: 'grafici categoriale', diagramma: 'grafici', chart: 'grafici',
    tabella: 'datatable tabella', tabelle: 'datatable tabella', scheda: 'card tabs', schede: 'tabs card', pannello: 'panel introduttivo', hero: 'introduttivo', header: 'testata', intestazione: 'testata intestata', piede: 'footer', certificazione: 'certificazioni',
    login: 'accesso login', accesso: 'login accesso', accessibilita: 'accessibilita screen reader contrasto', contrasto: 'contrasto', variabili: 'token', variabile: 'token', installare: 'iniziare fogli caricare', installo: 'iniziare fogli caricare', iniziare: 'uso rapido fogli stile caricare', inizio: 'uso rapido fogli stile caricare', cominciare: 'uso rapido fogli stile caricare', comincio: 'uso rapido fogli stile caricare', mail: 'email', outlook: 'firma email', gmail: 'firma email',
    word: 'word modelli', pdf: 'pdf stampa', stampare: 'stampa pdf', esportare: 'export esporta pdf word', esporto: 'export esporta pdf word', scaricare: 'download scaricare', scarico: 'download scaricare'
  };

  function piano(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  /* La radice quanto basta: colore/colori, campo/campi, icona/icone. */
  function radice(w) { return /^\d|-/.test(w) || w.length < 4 ? w : w.replace(/(h?[ie]|[ao])$/, ''); }
  /* «brand-600» vale intero e a pezzi: chi scrive tr-btn--primary cerca anche btn. */
  function parole(s) {
    var out = [];
    (piano(s).match(/[a-z0-9]+(?:[-_]+[a-z0-9]+)*/g) || []).forEach(function (w) {
      out.push(w);
      if (/[-_]/.test(w)) { w.split(/[-_]+/).forEach(function (x) { if (x !== 'tr') { out.push(x); } }); }
    });
    return out;
  }
  function conta(l) { var o = Object.create(null); l.forEach(function (w) { var r = radice(w); o[r] = (o[r] || 0) + 1; }); return o; }

  /* { radice: peso }: le parole della domanda, e a peso minore i sinonimi.
     In `gruppi`, se serve, ogni parola con i suoi: conta come trovata se c'e' uno. */
  function termini(domanda, gruppi) {
    var out = Object.create(null);
    parole(domanda).forEach(function (w) {
      if (VUOTE[w] || w.length < 2) { return; }
      var g = [radice(w)];
      out[g[0]] = 1;
      if (Object.prototype.hasOwnProperty.call(ALTRI, w)) {
        ALTRI[w].split(' ').forEach(function (a) { var r = radice(a); out[r] = Math.max(out[r] || 0, 0.8); g.push(r); });
      }
      if (gruppi) { gruppi.push(g); }
    });
    return out;
  }

  function crea(sezioni) {
    var N = sezioni.length, df = Object.create(null), media = 0;
    var schede = sezioni.map(function (s) {
      var testo = conta(parole(s.x.join(' ') + ' ' + s.c.join(' '))), n = 0;
      var x = { s: s, titolo: conta(parole(s.t)), pagina: conta(parole(s.p)), testo: testo }, visti = Object.create(null);
      Object.keys(testo).forEach(function (w) { n += testo[w]; });
      [x.titolo, x.pagina, testo].forEach(function (o) { Object.keys(o).forEach(function (w) { visti[w] = true; }); });
      Object.keys(visti).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
      x.n = n; media += n / N;
      return x;
    });
    function raro(w) { return Math.log(1 + (N - (df[w] || 0) + 0.5) / ((df[w] || 0) + 0.5)); }

    /* `copre` dice quanta parte della domanda c'e' davvero nella sezione: sotto
       la meta', la risposta e' un'ipotesi e va detta come tale.
       qui: indirizzo della pagina aperta, che a parita' di merito viene prima */
    function trova(domanda, quanti, qui) {
      var gruppi = [], q = termini(domanda, gruppi), ws = Object.keys(q);
      if (!ws.length) { return []; }
      return schede.map(function (x) {
        var punti = 0;
        ws.forEach(function (w) {
          var f = x.testo[w] || 0, corpo = f * 2.2 / (f + 1.2 * (0.35 + 0.65 * x.n / media));
          punti += q[w] * raro(w) * (corpo + (x.titolo[w] ? 2.2 : 0) + (x.pagina[w] ? 1.8 : 0));
        });
        if (punti && qui && x.s.u.split('#')[0] === qui) { punti *= 1.15; }
        var presi = gruppi.filter(function (g) { return g.some(function (w) { return x.testo[w] || x.titolo[w] || x.pagina[w]; }); }).length;
        return { s: x.s, punti: punti, copre: presi / gruppi.length };
      }).filter(function (r) { return r.punti > 0; }).sort(function (a, b) { return b.punti - a.punti; }).slice(0, quanti || 8);
    }

    /* Di un elenco di testi, quelli che toccano la domanda, nel loro ordine. */
    function scegli(testi, domanda, massimo) {
      var q = termini(domanda), presi = {}, resto = massimo;
      testi.map(function (t, i) {
        var c = conta(parole(t)), punti = 0;
        Object.keys(q).forEach(function (w) { if (c[w]) { punti += q[w] * raro(w); } });
        return { i: i, punti: punti - i / 1000, t: t };
      }).sort(function (a, b) { return b.punti - a.punti; }).forEach(function (r) {
        if (r.t.length <= resto) { presi[r.i] = true; resto -= r.t.length; }
      });
      return testi.filter(function (_, i) { return presi[i]; });
    }
    return { trova: trova, scegli: scegli };
  }

  g.TrRicerca = { crea: crea, piano: piano };
})(typeof globalThis !== 'undefined' ? globalThis : this);

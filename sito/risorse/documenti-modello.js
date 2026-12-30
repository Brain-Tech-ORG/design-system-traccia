/* ==========================================================================
   LA TRACCIA — Documenti: il modello
   Che cosa c'e' dentro un preventivo, un documento protocollato, un verbale,
   una lettera; come si calcolano i totali; come diventano fogli A4.

   Nessuna dipendenza e nessun DOM: lo stesso file gira nel browser (editor e
   archivio) e in Node (office/modelli/build.js, che ne ricava i modelli Word
   vuoti). Il foglio a schermo e il file Word leggono la stessa `vista`: se un
   campo cambia nome o formato, cambia in tutti e due.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.TrDocumenti = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---- Emittente: gli stessi dati della firma email e di office/foglio.js ---- */
  var EMITTENTE = {
    nome: 'Cooperativa E.D.P. La Traccia',
    sede: 'Recinto II Fiorentini, 10 — 75100 Matera',
    legale: 'P.IVA 00317370773',
    mail: 'info@latraccia.it',
    tel: '+39 0835 336836',
    certificazioni: 'ISO 9001:2015 · ISO 13485:2016 · ISO/IEC 27001:2022 · UNI PdR 125 · UNI EN ISO 14001:2015 · UNI ISO 37001:2025 · PASS 24000:2022'
  };

  /* ---- Note legali del preventivo ----
     Il testo e' quello del modello aziendale «Descrizione Servizi e Note
     Legali» (agosto 2026), lo stesso allegato alle offerte. Le clausole che il
     modello non ha vengono dalle offerte precedenti e dal contratto di licenza.
     `aRichiesta`: non nasce nel preventivo, si aggiunge con un tasto.
     `alPostoDi`: entra e toglie l'altra, che dice la stessa cosa.
     `tasto`: come si chiama nell'editor, se il titolo non basta.
     E' un testo contrattuale: si cambia solo con chi ne risponde, e si cambia
     qui. Da qui lo prendono l'editor e il modello Word vuoto. */
  var COOP = '“Cooperativa E.D.P. La Traccia”';
  var NOTE_LEGALI = [
    { chiave: 'pagamento', titolo: 'Pagamento', testo: [
      'a) Il pagamento dovrà avvenire sul C/C indicato sulla fattura inviata dalla ' + COOP + ' per la somma complessiva indicata in offerta, non oltre sessanta (60) giorni dalla emissione della relativa fattura.',
      'b) In caso di mancato pagamento o di ritardo di pagamento da parte dell’Utente, è facoltà della ' + COOP + ' risolvere immediatamente il contratto in corso, senza alcun indennizzo per l’Utente, che il semplice avviso tramite lettera raccomandata o PEC.',
      'c) In caso di risoluzione anticipata del contratto per fatti imputabili all’Utente, la ' + COOP + ' avrà diritto al pagamento del canone ancora insoluto sino alla scadenza contrattuale.',
      'd) Qualsiasi controversia fra l’Utente e la ' + COOP + ' non può, in alcun caso, dar luogo a sospensione del pagamento delle altre fatture o della parte non controversa della fattura.',
      'e) Il mancato pagamento totale o parziale alla scadenza pattuita comporta l’applicazione degli interessi di mora ai sensi del D.Lgs. 231/02 e ss.mm.ii., oltre alle eventuali spese di insoluto.'
    ] },
    { chiave: 'reclami', titolo: 'Reclami inerenti alle fatture', testo: [
      'a) Eventuali reclami relativi alle fatture emesse dalla ' + COOP + ' devono essere portati a conoscenza della stessa, a mezzo raccomandata o PEC all’indirizzo info@pec.latraccia.it, entro e non oltre dieci giorni dal ricevimento della fattura. In difetto, le fatture si intendono accettate senza alcuna riserva.',
      'b) Nessun reclamo può, in alcun caso, giustificare il ritardo o il mancato pagamento.'
    ] },
    { chiave: 'limiti', titolo: 'Limiti di responsabilità', testo: [
      'La manutenzione e l’assistenza non si applicano nei seguenti casi:',
      'a) qualora l’Utente voglia effettuare varianti oppure quando nuove disposizioni di legge rendano necessarie modifiche alla procedura che comportino una sostanziale ristrutturazione della procedura stessa. In tal caso la ' + COOP + ' si riserverà di valutarne l’esecuzione e comunque gli eventuali lavori svolti non sono compresi nel canone;',
      'b) qualora non siano osservate dall’Utente le norme operative previste dalla ' + COOP + ';',
      'c) qualora i programmi oggetto di manutenzione vengano modificati o vengano incorporati in altri programmi dall’Utente o dal suo personale, da cause di forza maggiore o da altre cause imputabili a terzi.'
    ] },
    { chiave: 'licenza', titolo: 'Diritti di proprietà del software', testo: [
      'a) I prodotti software in offerta sono forniti in licenza d’uso. La licenza attribuisce all’Utente un diritto d’uso non esclusivo e non trasferibile. Non trasferisce la titolarità dei diritti di proprietà intellettuale né il codice sorgente, che restano in capo alla ' + COOP + ' e/o ai rispettivi titolari delle componenti di terzi.',
      'b) Non sono consentiti la copia, salvo che per scopi di sicurezza e salvaguardia dei dati, la rivendita, la sublicenza, la distribuzione a terzi, la rimozione delle indicazioni di titolarità e il reverse engineering, salvo quanto inderogabilmente ammesso dalla legge.',
      'c) L’Utente si impegna a rispettare i diritti di proprietà industriale ed intellettuale inerenti i prodotti hardware e software in uso e le disposizioni previste dalla L. n. 633/41 e dal D.Lgs. n. 518/1992 e ss.mm.ii.'
    ] },
    { chiave: 'sorgenti', aRichiesta: true, titolo: 'Cessione dei sorgenti', testo: [
      'a) Per il software sviluppato in esecuzione della presente offerta, la ' + COOP + ' consegna all’Utente tutto il codice sorgente, gli script di database, di installazione e di compilazione, le configurazioni di esempio prive di segreti, l’inventario delle dipendenze, la documentazione tecnica e i manuali.',
      'b) Con il pagamento integrale del corrispettivo, la proprietà e i diritti di utilizzazione economica di tale software passano all’Utente, che potrà utilizzarlo, modificarlo ed evolverlo in autonomia, anche tramite terzi. Fino a quel momento l’Utente può usarlo solo per le prove e il collaudo.',
      'c) La cessione non comprende i prodotti, i moduli e le librerie che la ' + COOP + ' aveva prima della presente offerta o che sviluppa al di fuori di essa. Se servono al funzionamento del software ceduto, l’Utente li usa in licenza d’uso non esclusiva; il loro elenco è consegnato con i sorgenti.',
      'd) I componenti open source e di terzi restano soggetti alle rispettive licenze.',
      'e) Nella quantificazione del prezzo si è tenuto espressamente conto delle citate previsioni.'
    ] },
    { chiave: 'acconto', titolo: 'Acconto', testo: [
      'Gli acconti versati dall’Utente sono da considerarsi come anticipo e non costituiscono una caparra. In caso di mancata esecuzione del contratto da parte dell’Utente, la ' + COOP + ' avrà facoltà di trattenere gli acconti versati tranne maggior danno.'
    ] },
    { chiave: 'foro', titolo: 'Foro competente e legge applicabile', testo: [
      'a) Il contratto tra la ' + COOP + ' e l’Utente, e così tutto quanto non previsto nelle presenti condizioni generali di assistenza e manutenzione software, è regolato dal diritto italiano.',
      'b) Per qualsiasi controversia è competente in via esclusiva il Foro di Matera.'
    ] },
    { chiave: 'privacy', aRichiesta: true, alPostoDi: 'informativa', tasto: 'Dati personali, versione breve', titolo: 'Trattamento dei dati personali', testo: [
      'Eventuali dati personali oggetto della presente offerta contrattuale saranno trattati nel rispetto del Regolamento UE n. 2016/679 e del D.Lgs. n. 101/2018 in materia di trattamento dati personali.'
    ] },
    { chiave: 'informativa', alPostoDi: 'privacy', titolo: 'Informativa sul trattamento dei dati personali', testo: [
      'Ai sensi dell’art. 13 del Regolamento UE n. 2016/679 (GDPR), in relazione ai dati personali di cui la ' + COOP + ' entrerà nella disponibilità con la sottoscrizione della presente offerta, si comunica quanto segue.',
      'a) Titolare e responsabile della protezione dei dati. Titolare del trattamento è la ' + COOP + ' in persona del legale rappresentante pro tempore, PEC info@pec.latraccia.it. Il responsabile della protezione dei dati risponde all’indirizzo dpo@latraccia.it.',
      'b) Finalità e base giuridica. I dati sono trattati per eseguire il contratto e le misure precontrattuali richieste, e per adempiere agli obblighi di legge, amministrativi, fiscali e contabili. Il trattamento avviene con archivi cartacei e informatici, con modalità strettamente necessarie a tali finalità.',
      'c) Conferimento. Senza i dati necessari al contratto e agli obblighi di legge il rapporto contrattuale non può perfezionarsi.',
      'd) Comunicazione. I dati potranno essere comunicati, nei limiti strettamente necessari: a soggetti che possono accedervi per disposizione di legge, di regolamento o di normativa comunitaria; a consulenti, commercialisti, legali e altri soggetti che svolgono compiti ausiliari al rapporto; ai responsabili e agli incaricati del trattamento e della manutenzione dei sistemi; all’autorità giudiziaria o amministrativa.',
      'e) Conservazione. I dati saranno conservati per la durata del contratto e, successivamente, per il tempo previsto dagli obblighi di legge, fino a un massimo di 10 anni, salvo contenziosi.',
      'f) Diritti dell’interessato. L’interessato può chiedere al titolare, ai sensi degli artt. da 15 a 22 del GDPR, l’accesso ai propri dati, la rettifica, la cancellazione, la limitazione del trattamento e la portabilità, e può opporsi al trattamento. Può inoltre proporre reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).'
    ] },
    { chiave: 'disdetta', alPostoDi: 'rinnovo', titolo: 'Disdetta anticipata', testo: [
      'In caso di contratti pluriennali ovvero senza rinnovo tacito, eventuale disdetta va comunicata almeno 6 mesi prima della scadenza del contratto a mezzo PEC all’indirizzo commerciale@pec.latraccia.it. Eventuali penali per disdetta anticipata sono indicate nell’offerta di fornitura e/o manutenzione.'
    ] },
    { chiave: 'rinnovo', aRichiesta: true, alPostoDi: 'disdetta', titolo: 'Rinnovo tacito e disdetta', testo: [
      'Il contratto si intende tacitamente rinnovato di anno in anno, salvo disdetta scritta di una delle parti almeno tre mesi prima della scadenza, a mezzo PEC; per la ' + COOP + ' l’indirizzo è commerciale@pec.latraccia.it.'
    ] },
    { chiave: 'riservatezza', titolo: 'Riservatezza', testo: [
      'a) Le parti si impegnano alla riservatezza sulle informazioni tecniche, organizzative e cliniche non pubbliche conosciute nell’esecuzione del rapporto.',
      'b) La ' + COOP + ' informa i propri dipendenti e collaboratori del carattere riservato di tali informazioni e vigila affinché non siano divulgate e/o utilizzate per fini diversi da quelli della fornitura del servizio.'
    ] },
    { chiave: 'prerequisiti', aRichiesta: true, titolo: 'Prerequisiti a carico dell’Utente', testo: [
      'a) L’Utente mette a disposizione gli ambienti di test e di produzione, gli accessi, i dati iniziali e i referenti tecnici necessari. Restano a suo carico gli sviluppi sui propri sistemi e i relativi costi dei suoi fornitori.',
      'b) La mancata disponibilità dei prerequisiti sospende i termini di consegna.',
      'c) Restano in capo all’Utente la disponibilità e la sicurezza dell’infrastruttura, del sistema operativo, del database, della rete e delle copie di backup, salvo specifici servizi affidati alla ' + COOP + '.'
    ] },
    { chiave: 'collaudo', aRichiesta: true, titolo: 'Collaudo', testo: [
      'a) Il collaudo si svolge sui casi di prova concordati tra le parti e si conclude con un verbale. Sono comprese le correzioni e la ripetizione delle prove sui difetti imputabili alla fornitura.',
      'b) L’indisponibilità di sistemi di terzi o dell’infrastruttura dell’Utente non impedisce il collaudo positivo delle componenti che non ne dipendono.'
    ] },
    { chiave: 'garanzia', aRichiesta: true, titolo: 'Garanzia', testo: [
      'a) La garanzia correttiva è compresa per …… mesi dal collaudo o, se non previsto, dalla messa in esercizio, e riguarda i malfunzionamenti riproducibili imputabili a quanto fornito.',
      'b) Sono esclusi anomalie o danni derivanti da modifiche non autorizzate, uso difforme dalla documentazione, malfunzionamenti di sistemi di terzi, indisponibilità o alterazioni dell’infrastruttura, eventi esterni o inosservanza dei prerequisiti tecnici.',
      'c) Adeguamenti normativi e nuove funzionalità non sono compresi, salvo separato ordine. Al termine della garanzia, manutenzione e assistenza sono oggetto di separata offerta.'
    ] },
    { chiave: 'livelli', aRichiesta: true, titolo: 'Livelli di servizio', testo: [
      'a) I termini decorrono dalla ricezione del ticket negli orari di servizio; per i ticket ricevuti fuori orario, dalla prima apertura successiva:',
      '- malfunzionamento bloccante, senza alternativa: presa in carico entro ……, risoluzione entro ……;',
      '- malfunzionamento rilevante, con alternativa: presa in carico entro ……, risoluzione entro ……;',
      '- difetto circoscritto: presa in carico entro ……, risoluzione entro …….',
      'b) I termini riguardano i malfunzionamenti della fornitura. Le attese documentate di accessi, dati o interventi di terzi sospendono il conteggio per il tempo di effettivo impedimento.'
    ] },
    { chiave: 'forza', aRichiesta: true, titolo: 'Forza maggiore', testo: [
      'La ' + COOP + ' non risponde di interruzioni o perdita di funzionalità causate da infrastrutture, servizi o applicazioni di terzi, interventi non autorizzati, uso improprio, indisponibilità di rete o eventi di forza maggiore. Restano ferme le responsabilità che non possono essere escluse o limitate per legge, inclusi i casi di dolo o colpa grave.'
    ] },
    { chiave: 'recupero', aRichiesta: true, titolo: 'Recupero dei dati', testo: [
      'I dati da importare sono messi a disposizione dall’Utente in formato elettronico debitamente documentato. Non sono comprese la bonifica di dati incompleti, duplicati o incoerenti, l’interpretazione della base dati di origine e l’inserimento da materiale cartaceo, che saranno oggetto di stima separata.'
    ] },
    { chiave: 'dati', aRichiesta: true, titolo: 'Proprietà e restituzione dei dati', testo: [
      'a) I dati e i documenti gestiti tramite il software restano nella piena titolarità e disponibilità dell’Utente, che al termine del contratto ne riceve copia completa in formati aperti.',
      'b) Se installazione, migrazione o assistenza richiedono l’accesso a dati personali, le parti ne disciplinano preventivamente ruoli, istruzioni e misure, incluso, ove necessario, l’atto di nomina a responsabile del trattamento ai sensi dell’art. 28 del GDPR.'
    ] },
    { chiave: 'istat', aRichiesta: true, titolo: 'Adeguamento ISTAT', testo: [
      'A ogni rinnovo o nuova annualità il canone è aggiornato in base alla variazione annua dell’indice ISTAT FOI al netto dei tabacchi, riferita al mese di …….'
    ] },
    { chiave: 'variazioni', aRichiesta: true, titolo: 'Efficacia dell’offerta e variazioni', testo: [
      'a) L’offerta diviene efficace con l’accettazione dell’Utente o con il suo ordine o atto di affidamento.',
      'b) Variazioni del perimetro, integrazioni, personalizzazioni ulteriori o servizi aggiuntivi richiedono preventiva stima e approvazione scritta.'
    ] }
  ];
  /* Le esclusioni stanno fra le condizioni, perche' cambiano a ogni offerta:
     queste sono quelle che valgono quasi sempre. */
  var ESCLUSIONI = [
    'Si intendono escluse dalla presente proposta, se non esplicitamente indicate:',
    '- fornitura e/o configurazione di hardware e/o software necessari all’attivazione del sistema, quali infrastruttura di rete, server, client, software applicativo di terze parti;',
    '- tutto quanto non specificato nell’offerta economica.'
  ].join('\n');
  /* Di chi e' il software dell'offerta, e quali clausole lo dicono. */
  var PROPRIETA = [
    { valore: 'licenza', clausole: ['licenza'], nome: 'Prodotto in licenza d’uso', nota: 'Il cliente usa il prodotto, i sorgenti restano a La Traccia.' },
    { valore: 'sorgenti', clausole: ['sorgenti'], nome: 'Cessione dei sorgenti', nota: 'Il software sviluppato per il cliente passa al cliente, con i sorgenti.' },
    { valore: 'entrambe', clausole: ['licenza', 'sorgenti'], nome: 'Licenza e cessione dei sorgenti', nota: 'Un prodotto in licenza, più parti sviluppate e cedute al cliente.' },
    { valore: 'nessuna', clausole: [], nome: 'Solo servizi', nota: 'L’offerta non fornisce software: nessuna clausola sulla proprietà.' }
  ];
  /* ---- Descrizione dei servizi ----
     La prima parte dello stesso modello aziendale. Il repository e il sito sono
     pubblici: le tariffe giornaliere non si scrivono qui, si compilano sul
     singolo preventivo. DA_COMPILARE segna il punto, e l'editor avvisa finche'
     ne resta uno. */
  var PUNTINI = '……', DA_COMPILARE = '€ ' + PUNTINI;
  var SERVIZI = [
    { titolo: 'Hot line telefonica', testo: [
      'Con la hot line l’Utente potrà segnalare malfunzionamenti, richiedere chiarimenti sugli applicativi o richiedere assistenza sul loro utilizzo. Effettuata a seguito di richiesta da parte dell’Utente, sarà evasa in tempo reale: il servizio sarà disponibile tutti i giorni dal lunedì al venerdì nelle ore 9.00/18.00.'
    ] },
    { titolo: 'Teleassistenza', testo: [
      'Effettuata su chiamata dell’Utente, fornisce una soluzione comprensiva di un numero di interventi illimitato; disponibile tutti i giorni dal lunedì al venerdì dalle ore 9.00/18.00.'
    ] },
    { titolo: 'Manutenzione adeguativa', testo: [
      'Necessaria a seguito di disposizioni legislative regionali/nazionali, ovvero per miglioramenti che la scrivente deciderà di apportare in seguito a sviluppi tecnologici.'
    ] },
    { titolo: 'Manutenzione correttiva', testo: [
      'Ha come obiettivo la piena funzionalità del sistema mediante:',
      '- ripristino delle caratteristiche del software applicativo in esercizio venute meno a seguito di malfunzionamenti;',
      '- mantenimento delle caratteristiche operative e/o di funzionamento a fronte di adeguamento e/o miglioramento dell’infrastruttura tecnologica dell’ente;',
      '- miglioramento del sistema relativamente a prestazioni, facilità d’uso, robustezza del software e sicurezza;',
      '- costante, efficace e tempestivo aggiornamento delle funzionalità del software in uso per esigenze derivanti da variazioni normative e/o organizzative previste da leggi e normative;',
      '- supporto al salvataggio periodico ed eventuale ripristino della base dati;',
      '- supporto alla diagnostica ed interventi di primo livello relativi all’RDBMS utilizzato.'
    ] },
    { titolo: 'Gestione ticket', testo: [
      'Il servizio consente all’Utente di comunicare nuove richieste e anomalie riscontrate attraverso l’invio di una mail all’indirizzo gepadial@latraccia.it. La richiesta raggiunge i membri del team di progetto, che la valutano e la verificano. L’Utente potrà seguirne lo stato di avanzamento, qualora approvata dal gruppo di lavoro in accordo con l’Utente stesso.'
    ] },
    { titolo: 'Teleconferenza', testo: [
      'Possibilità di concordare sessioni formative senza costi aggiuntivi.'
    ] },
    { titolo: 'Interventi in loco e da remoto', testo: [
      'Su esplicita richiesta formalizzata con ordine tracciabile, la Cooperativa La Traccia fornisce servizi di:',
      '- installazione delle nuove versioni del software;',
      '- formazione del personale;',
      '- supporto operativo all’utilizzo del software.',
      'Il servizio, non previsto nel servizio di manutenzione e teleassistenza, verrà fornito dalla Cooperativa La Traccia alla tariffa, oltre ad I.V.A., per ogni giorno/uomo erogato, di:',
      '- presso il cliente: ' + DA_COMPILARE + ' (' + DA_COMPILARE + ' per sabato e/o festivi), minimo fatturabile n. 2 gg;',
      '- da remoto: ' + DA_COMPILARE + ' (' + DA_COMPILARE + ' per sabato e/o festivi).'
    ] }
  ];
  /* Una copia ogni volta: l'editor la modifica sul singolo preventivo. */
  function copia(testi) { return testi.map(function (c) { return { titolo: c.titolo, testo: c.testo.join('\n') }; }); }

  /* ---- Clausole sul foglio ----
     Ogni clausola del catalogo porta la sua chiave anche nel preventivo: cosi'
     si sa quali ci sono gia', qualunque titolo o testo abbiano preso. */
  var CHIAVI = NOTE_LEGALI.map(function (c) { return c.chiave; });
  function clausola(k) { var c = NOTE_LEGALI[CHIAVI.indexOf(k)]; return { chiave: k, titolo: c.titolo, testo: c.testo.join('\n') }; }
  function haClausola(note, k) { return note.some(function (c) { return c.chiave === k; }); }
  function senzaClausole(note, chiavi) { return note.filter(function (c) { return chiavi.indexOf(c.chiave) < 0; }); }
  /* Entra al suo posto nell'ordine del catalogo, non in fondo. */
  function conClausola(note, k) {
    if (haClausola(note, k)) { return note; }
    var qui = CHIAVI.indexOf(k), i = 0, voce = NOTE_LEGALI[qui];
    note = senzaClausole(note, voce.alPostoDi ? [voce.alPostoDi] : []);
    note.forEach(function (c, n) { var x = CHIAVI.indexOf(c.chiave); if (x >= 0 && x < qui) { i = n + 1; } });
    return note.slice(0, i).concat([clausola(k)], note.slice(i));
  }
  /* Di chi e' il software: lo dicono le clausole presenti, non un campo a
     parte che potrebbe contraddirle. */
  function proprieta(note) {
    return PROPRIETA.filter(function (p) {
      return ['licenza', 'sorgenti'].every(function (k) { return haClausola(note, k) === (p.clausole.indexOf(k) >= 0); });
    })[0].valore;
  }
  function conProprieta(note, valore) {
    var p = PROPRIETA.filter(function (x) { return x.valore === valore; })[0];
    return p.clausole.reduce(conClausola, senzaClausole(note, ['licenza', 'sorgenti'].filter(function (k) { return p.clausole.indexOf(k) < 0; })));
  }
  /* Un preventivo salvato prima che le clausole avessero la chiave: la si
     riconosce dal titolo. */
  function conChiavi(note) {
    note.forEach(function (c) {
      if (c.chiave && CHIAVI.indexOf(c.chiave) >= 0) { return; }
      c.chiave = (NOTE_LEGALI.filter(function (x) { return x.titolo === c.titolo; })[0] || { chiave: '' }).chiave;
    });
    return note;
  }
  var STANDARD = {
    /* Rimettere il testo standard non cambia le scelte: restano di chi e' il
       software e le clausole aggiunte dal catalogo. */
    noteLegali: function (attuali) {
      var base = CHIAVI.filter(function (k, i) { return !NOTE_LEGALI[i].aRichiesta; });
      var note = base.reduce(conClausola, []);
      if (!attuali) { return note; }
      note = CHIAVI.filter(function (k) { return haClausola(attuali, k); }).reduce(conClausola, note);
      return conProprieta(note, proprieta(attuali));
    },
    descrizioneServizi: function () { return copia(SERVIZI); }
  };

  /* ---- Tipi di documento ----
     I codici modello sono quelli gia' in uso nelle copertine d'esempio
     (examples/copertina-documenti.html). Il verbale non ne ha uno assegnato:
     resta vuoto finche' il sistema di gestione non glielo da'. */
  var TIPI = {
    preventivo: {
      nome: 'Preventivo', plurale: 'Preventivi', copertina: true,
      numeroEtichetta: 'Offerta n.', oggettoEtichetta: "Oggetto dell'offerta",
      modello: 'MOD-07.03', modelloRev: '01', conservazione: '10 anni',
      stati: ['bozza', 'inviato', 'accettato', 'respinto'],
      numero: function (anno, n) { return anno + '/OFF-' + zeri(n, 3); }
    },
    documento: {
      nome: 'Documento protocollato', plurale: 'Documenti protocollati', copertina: true,
      numeroEtichetta: 'Ns. protocollo n.', oggettoEtichetta: 'Oggetto',
      modello: 'MOD-05.02', modelloRev: '02', conservazione: '10 anni',
      stati: ['bozza', 'emesso', 'archiviato'],
      numero: function (anno, n) { return anno + '/' + zeri(n, 4) + '/U'; }
    },
    verbale: {
      nome: 'Verbale di riunione', plurale: 'Verbali', copertina: false,
      numeroEtichetta: 'Verbale n.', oggettoEtichetta: 'Oggetto della riunione',
      modello: '', modelloRev: '', conservazione: '',
      stati: ['bozza', 'emesso', 'archiviato'],
      numero: function (anno, n) { return anno + '/VRB-' + zeri(n, 3); }
    },
    lettera: {
      nome: 'Lettera', plurale: 'Lettere', copertina: false,
      numeroEtichetta: '', oggettoEtichetta: 'Oggetto',
      modello: '', modelloRev: '', conservazione: '',
      stati: ['bozza', 'emesso', 'archiviato'],
      numero: function () { return ''; }
    }
  };

  var STATI = {
    bozza: { nome: 'Bozza', variante: '' },
    inviato: { nome: 'Inviato', variante: 'info' },
    accettato: { nome: 'Accettato', variante: 'success' },
    respinto: { nome: 'Non accettato', variante: 'danger' },
    scaduto: { nome: 'Scaduto', variante: 'warning' },
    emesso: { nome: 'Emesso', variante: 'info' },
    archiviato: { nome: 'Archiviato', variante: 'success' }
  };

  var ALIQUOTE = [
    { valore: '22', nome: '22%' }, { valore: '10', nome: '10%' }, { valore: '5', nome: '5%' },
    { valore: '4', nome: '4%' }, { valore: 'esente', nome: 'Esente' }, { valore: 'ni', nome: 'Non imponibile' }
  ];

  /* ==== Numeri e date ==================================================== */

  function zeri(n, k) { n = String(n); while (n.length < k) { n = '0' + n; } return n; }

  /* Numero scritto all'italiana. Con la virgola i punti sono migliaia; senza
     virgola «1.240» sono milleduecentoquaranta e «12.5» sono dodici e mezzo.
     Restituisce null su cio' che non e' un numero: un importo letto male non
     deve diventare zero in silenzio. */
  function leggiNumero(s) {
    if (typeof s === 'number') { return isFinite(s) ? s : null; }
    s = String(s == null ? '' : s).replace(/[\s€%]/g, '');
    if (s === '') { return null; }
    if (s.indexOf(',') >= 0) { s = s.replace(/\./g, '').replace(',', '.'); }
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) { s = s.replace(/\./g, ''); }
    return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s) ? parseFloat(s) : null;
  }

  /* Formattazione propria e non Intl: it-IT omette il punto delle migliaia
     sotto le diecimila unita' («1240,00»), e in una colonna di importi e'
     un difetto. */
  function numero(n, decimali) {
    var neg = n < 0;
    var parti = Math.abs(n).toFixed(decimali == null ? 2 : decimali).split('.');
    var testo = parti[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (parti[1] ? ',' + parti[1] : '');
    return (neg ? '−' : '') + testo;
  }
  function euro(cent) { return numero(cent / 100, 2); }
  function quantita(n) { return numero(n, 4).replace(/,?0+$/, ''); }
  /* Un prezzo unitario tiene i decimali che ha: arrotondarlo a schermo farebbe
     sembrare sbagliato un importo di riga che e' giusto. */
  function prezzo(n) { return numero(n, 4).replace(/0{1,2}$/, ''); }

  function data(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
  }
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  function dataEstesa(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? parseInt(m[3], 10) + ' ' + MESI[parseInt(m[2], 10) - 1] + ' ' + m[1] : '';
  }
  function isoDi(d) { return d.getFullYear() + '-' + zeri(d.getMonth() + 1, 2) + '-' + zeri(d.getDate(), 2); }
  function oggi() { return isoDi(new Date()); }

  /* ==== Calcolo ==========================================================
     Si lavora in centesimi interi. L'importo si arrotonda sulla riga, l'IVA
     sul totale di ciascuna aliquota: e' la somma che chi riceve rifa' a mano
     partendo dalle righe stampate, e deve tornargli. */
  function importoRiga(v) {
    var q = leggiNumero(v.quantita), p = leggiNumero(v.prezzo), s = leggiNumero(v.sconto) || 0;
    if (q === null || p === null) { return 0; }
    var x = +(q * p * (100 - s)).toFixed(6);
    return x < 0 ? -Math.round(-x) : Math.round(x);
  }

  function totali(doc) {
    var perAliquota = {}, imponibile = 0, iva = 0;
    (doc.voci || []).forEach(function (v) {
      var c = importoRiga(v);
      var a = v.iva || '22';
      imponibile += c;
      perAliquota[a] = (perAliquota[a] || 0) + c;
    });
    var righe = ALIQUOTE.filter(function (a) { return a.valore in perAliquota; }).map(function (a) {
      var base = perAliquota[a.valore], r = parseFloat(a.valore);
      var imposta = isNaN(r) ? 0 : Math.round(+(base * r / 100).toFixed(6));
      iva += imposta;
      return { aliquota: a.valore, nome: a.nome, base: base, imposta: imposta, senzaImposta: isNaN(r) };
    });
    return { imponibile: imponibile, iva: iva, totale: imponibile + iva, righe: righe };
  }

  function scadenza(doc) {
    var g = parseInt(doc.validita, 10), m = /^(\d{4})-(\d{2})-(\d{2})/.exec(doc.data || '');
    if (!g || !m) { return ''; }
    return isoDi(new Date(+m[1], +m[2] - 1, +m[3] + g));
  }

  /* Lo stato che si legge non e' sempre quello scritto: un preventivo inviato
     e fuori validita' e' scaduto senza che nessuno debba ricordarsene. */
  function statoEffettivo(doc) {
    if (doc.tipo === 'preventivo' && doc.stato === 'inviato') {
      var s = scadenza(doc);
      if (s && s < oggi()) { return 'scaduto'; }
    }
    return doc.stato || 'bozza';
  }

  /* ==== Documento nuovo ================================================== */

  function id() { return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function nuovo(tipo, altri) {
    var t = TIPI[tipo], anno = oggi().slice(0, 4);
    var doc = {
      id: id(), tipo: tipo, stato: 'bozza',
      numero: t.numero(anno, prossimo(tipo, anno, altri || [])),
      data: oggi(), revisione: '01',
      cliente: { nome: '', indirizzo: '', att: '' },
      oggetto: '', sommario: '',
      modello: t.modello, modelloRev: t.modelloRev, conservazione: t.conservazione
    };
    if (t.copertina) {
      doc.firme = [
        { ruolo: 'Redatto da', nome: '', funzione: '' },
        { ruolo: 'Verificato da', nome: '', funzione: '' },
        { ruolo: 'Approvato da', nome: '', funzione: '' }
      ];
    }
    if (tipo === 'preventivo') {
      doc.validita = '30';
      doc.voci = [voceVuota()];
      doc.condizioni = ['Tempi di consegna', 'Modalità di pagamento', 'Assistenza e garanzia', 'Esclusioni']
        .map(function (x) { return { titolo: x, testo: x === 'Esclusioni' ? ESCLUSIONI : '' }; });
      doc.legali = true;
      doc.noteLegali = STANDARD.noteLegali();
      doc.servizi = true;
      doc.descrizioneServizi = STANDARD.descrizioneServizi();
      doc.accettazione = true;
    }
    if (tipo === 'documento') {
      doc.classificazione = 'Uso esterno';
      doc.riferimenti = [];
      doc.sezioni = [{ titolo: 'Premessa', testo: '' }, { titolo: '', testo: '' }];
    }
    if (tipo === 'verbale') {
      doc.luogo = ''; doc.orario = '';
      doc.partecipanti = [{ nome: '', ente: '' }, { nome: '', ente: '' }];
      doc.sezioni = [{ titolo: '', testo: '' }];
      doc.azioni = [{ attivita: '', responsabile: '', scadenza: '' }];
    }
    if (tipo === 'lettera') {
      doc.luogo = 'Matera'; doc.testo = ''; doc.firmaNome = ''; doc.firmaRuolo = '';
    }
    return doc;
  }
  function voceVuota() { return { descrizione: '', dettaglio: '', um: '', quantita: '1', prezzo: '', sconto: '', iva: '22' }; }

  /* Il progressivo proposto e' il primo libero dopo il piu' alto dell'archivio
     per quel tipo e quell'anno. E' una proposta: il registro ufficiale non e'
     questo browser. */
  function prossimo(tipo, anno, altri) {
    var max = 0;
    altri.forEach(function (d) {
      if (d.tipo !== tipo || String(d.numero).indexOf(anno + '/') !== 0) { return; }
      var m = /(\d+)(?:\/U)?$/.exec(d.numero);
      if (m) { max = Math.max(max, parseInt(m[1], 10)); }
    });
    return max + 1;
  }

  /* ==== Vista: i testi gia' pronti, per il foglio e per Word ============== */

  /* Testo libero: riga vuota o a capo = paragrafo nuovo, «- » = voce d'elenco. */
  function paragrafi(testo) {
    return String(testo || '').split(/\r?\n/).map(function (r) { return r.trim(); }).filter(Boolean).map(function (r) {
      var m = /^[-•*]\s+(.*)$/.exec(r);
      return m ? { voce: m[1] } : { testo: r };
    });
  }
  /* La parola chiave finale in blu, come in ogni titolo del sistema. */
  function chiave(testo) {
    var t = String(testo || '').trim(), i = t.lastIndexOf(' ');
    return i < 0 ? { prima: '', chiave: t } : { prima: t.slice(0, i + 1), chiave: t.slice(i + 1) };
  }
  function pieno(o, campi) { return campi.some(function (c) { return String(o[c] || '').trim() !== ''; }); }
  function sezioniPiene(elenco) {
    return (elenco || []).filter(function (s) { return pieno(s, ['titolo', 'testo']); }).map(function (s, i) {
      return { n: String(i + 1), titolo: s.titolo || '', haTitolo: !!s.titolo, paragrafi: paragrafi(s.testo) };
    });
  }

  /* Un titolo senza testo non va sul foglio. */
  function conTesto(elenco) { return sezioniPiene((elenco || []).filter(function (x) { return String(x.testo || '').trim(); })); }

  function vista(doc) {
    var t = TIPI[doc.tipo], c = doc.cliente || {}, tit = chiave(doc.oggetto);
    var v = {
      tipo: doc.tipo, tipoNome: t.nome, numeroEtichetta: t.numeroEtichetta, numero: doc.numero || '',
      data: data(doc.data), dataEstesa: dataEstesa(doc.data), revisione: doc.revisione || '',
      clienteNome: c.nome || '', clienteIndirizzo: c.indirizzo || '', clienteAtt: c.att || '',
      oggettoEtichetta: t.oggettoEtichetta, oggettoPrima: tit.prima, oggettoChiave: tit.chiave, oggetto: doc.oggetto || '',
      sommario: String(doc.sommario || '').trim(),
      modelloRiga: doc.modello ? doc.modello + (doc.modelloRev ? ' · Rev. ' + doc.modelloRev : '') : '',
      conservazioneRiga: doc.conservazione ? 'Conservazione ' + doc.conservazione : '',
      riferimento: [doc.numero, doc.revisione && t.copertina ? 'Rev. ' + doc.revisione : ''].filter(Boolean).join(' · '),
      firme: (doc.firme || []).map(function (f) { return { ruolo: f.ruolo, nome: f.nome || '', funzione: f.funzione || '' }; })
    };
    if (doc.tipo === 'preventivo') {
      var tot = totali(doc);
      v.validita = doc.validita ? doc.validita + (String(doc.validita) === '1' ? ' giorno' : ' giorni') : '';
      v.voci = (doc.voci || []).filter(function (r) { return pieno(r, ['descrizione', 'dettaglio', 'prezzo']); }).map(function (r, i) {
        var q = leggiNumero(r.quantita), p = leggiNumero(r.prezzo), s = leggiNumero(r.sconto), a = r.iva || '22';
        return {
          n: String(i + 1), descrizione: r.descrizione || '', dettaglio: r.dettaglio || '',
          um: r.um || '', quantita: q === null ? '' : quantita(q), prezzo: p === null ? '' : prezzo(p),
          sconto: s ? quantita(s) + '%' : '', iva: a === 'esente' ? 'Es.' : a === 'ni' ? 'N.I.' : a + '%',
          importo: euro(importoRiga(r))
        };
      });
      v.imponibile = euro(tot.imponibile);
      v.righeIva = tot.righe.map(function (r) {
        return { nome: (r.senzaImposta ? r.nome : 'IVA ' + r.nome) + ' su ' + euro(r.base), imposta: euro(r.imposta) };
      });
      v.totale = euro(tot.totale);
      v.condizioni = conTesto(doc.condizioni);
      v.haCondizioni = v.condizioni.length > 0;
      v.descrizioneServizi = doc.servizi ? conTesto(doc.descrizioneServizi) : [];
      v.haServizi = v.descrizioneServizi.length > 0;
      v.noteLegali = doc.legali ? conTesto(doc.noteLegali) : [];
      v.haNoteLegali = v.noteLegali.length > 0;
      v.accettazione = !!doc.accettazione;
      /* La seconda firma richiama le clausole per numero: il numero viene dal
         foglio, cosi' non resta indietro quando se ne toglie una. */
      v.approvazione = v.accettazione && v.haNoteLegali;
      v.approvazioneTesto = v.approvazione ? 'Il cliente dichiara di approvare espressamente, ai sensi degli artt. 1341 e 1342 del c.c., tutte le clausole, pattuizioni e condizioni ' +
        (v.noteLegali.length > 1 ? 'degli artt. ' : 'dell’art. ') + v.noteLegali.map(function (x) { return x.n + (x.titolo ? ' (' + x.titolo + ')' : ''); }).join(', ') + ' del capitolo «Note legali» inserite nel presente contratto.' : '';
    }
    if (doc.tipo === 'documento') {
      v.classificazione = doc.classificazione || '';
      v.riferimenti = (doc.riferimenti || []).filter(function (r) { return pieno(r, ['etichetta', 'valore']); });
      v.haRiferimenti = v.riferimenti.length > 0;
      v.sezioni = sezioniPiene(doc.sezioni);
    }
    if (doc.tipo === 'verbale') {
      v.luogo = doc.luogo || ''; v.orario = doc.orario || '';
      v.partecipanti = (doc.partecipanti || []).filter(function (r) { return pieno(r, ['nome', 'ente']); });
      v.haPartecipanti = v.partecipanti.length > 0;
      v.sezioni = sezioniPiene(doc.sezioni);
      v.haSezioni = v.sezioni.length > 0;
      v.azioni = (doc.azioni || []).filter(function (r) { return pieno(r, ['attivita', 'responsabile']); }).map(function (r) {
        return { attivita: r.attivita || '', responsabile: r.responsabile || '', scadenza: data(r.scadenza) || r.scadenza || '' };
      });
      v.haAzioni = v.azioni.length > 0;
    }
    if (doc.tipo === 'lettera') {
      v.luogoData = [doc.luogo, v.dataEstesa].filter(Boolean).join(', ');
      v.paragrafi = paragrafi(doc.testo);
      v.firmaNome = doc.firmaNome || ''; v.firmaRuolo = doc.firmaRuolo || '';
    }
    return v;
  }

  /* ==== Foglio HTML (css/traccia-doc.css) ================================= */

  function h(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  /* Un campo ancora vuoto si vede nell'anteprima e non arriva in stampa. */
  function campo(valore, segnaposto) {
    return valore ? h(valore) : '<span class="tr-doc__vuoto">' + h(segnaposto) + '</span>';
  }
  function eyebrow(testo, classe) {
    return '<div class="tr-eyebrow' + (classe ? ' ' + classe : '') + '"><span class="tr-eyebrow__label">' + h(testo) +
      '</span><span class="tr-eyebrow__line"></span></div>';
  }
  function rigaDati(etichetta, valore) {
    return '<div class="tr-datatable__row"><span class="tr-datatable__label">' + h(etichetta) +
      '</span><span class="tr-datatable__value">' + (valore ? h(valore) : '—') + '</span></div>';
  }
  function parHtml(elenco) {
    return elenco.map(function (p) {
      return p.voce ? '<p class="tr-doc__li">' + h(p.voce) + '</p>' : '<p class="tr-doc__p">' + h(p.testo) + '</p>';
    });
  }

  function testataPiena(base) {
    return '<header class="tr-header"><span class="tr-brandmark"><img class="tr-brandmark__logo" src="' + base +
      'assets/logo-traccia-mark.svg" alt="" aria-hidden="true"><span class="tr-brandmark__wordmark">traccia</span></span>' +
      '<div class="tr-doc__stamp"></div></header>';
  }
  function testataInterna(v, base) {
    return '<header class="tr-doc__testatina"><span class="tr-brandmark"><img class="tr-brandmark__logo" src="' + base +
      'assets/logo-traccia-mark.svg" alt="" aria-hidden="true"><span class="tr-brandmark__wordmark">traccia</span></span>' +
      '<span class="tr-doc__testatina-rif">' + h(v.riferimento) + '</span></header>';
  }
  function pagina() { return '<span>Pagina <span data-pagina></span> di <span data-pagine></span></span>'; }
  function piedePieno(v, base) {
    return '<footer class="tr-doc-footer"><div class="tr-doc-footer__model"><span>' + h(v.modelloRiga) + '</span><span>' +
      h(v.conservazioneRiga) + '</span>' + pagina() + '</div>' +
      '<div class="tr-doc-footer__issuer"><div class="tr-doc-footer__id"><img class="tr-doc-footer__mark" src="' + base +
      'assets/logo-traccia-mark.svg" alt="" aria-hidden="true"><span class="tr-doc-footer__name">' + h(EMITTENTE.nome) +
      '</span><span class="tr-doc-footer__seat">' + h(EMITTENTE.sede) + '</span><span class="tr-doc-footer__legal">' +
      h(EMITTENTE.legale) + '</span></div><div class="tr-doc-footer__contacts"><span class="tr-doc-footer__contact">' +
      h(EMITTENTE.mail) + '</span><span class="tr-doc-footer__contact">' + h(EMITTENTE.tel) + '</span></div></div>' +
      '<div class="tr-doc-footer__certs"><span class="tr-doc-footer__certs-label">Certificazioni</span>' +
      '<span class="tr-doc-footer__certs-list">' + h(EMITTENTE.certificazioni) + '</span>' +
      '<img class="tr-doc-footer__certs-badges" src="' + base + 'assets/certificazioni.png" alt="IMQ Certified — SI Cert"></div></footer>';
  }
  function piedeInterno() {
    return '<footer class="tr-doc-footer tr-doc-footer--interno"><span class="tr-doc-footer__name">' + h(EMITTENTE.nome) +
      '</span><span class="tr-doc-footer__seat">' + h(EMITTENTE.sede) + '</span><span class="tr-doc-footer__legal">' +
      h(EMITTENTE.legale) + '</span>' + pagina() + '</footer>';
  }

  function intestazione(v, righe) {
    return '<div class="tr-doc__kind">' + eyebrow(v.tipoNome) + '</div>' +
      '<div class="tr-doc__meta"><div>' +
      (v.tipo === 'verbale'
        ? '<p class="tr-doc__dest-lead">Riunione con</p>'
        : '<p class="tr-doc__dest-lead">Spett.le</p>') +
      '<p class="tr-doc__dest-name">' + campo(v.clienteNome, 'Nome del destinatario') + '</p>' +
      '<p class="tr-doc__dest-addr">' + campo(v.clienteIndirizzo, 'Indirizzo — CAP Città (PR)') + '</p>' +
      (v.clienteAtt ? '<p class="tr-doc__dest-att">c.a. ' + h(v.clienteAtt) + '</p>' : '') +
      '</div><div><div class="tr-doc__key"><span class="tr-doc__key-label">' + h(v.numeroEtichetta) +
      '</span><span class="tr-doc__key-value">' + campo(v.numero, 'Numero') + '</span></div><div class="tr-datatable">' +
      righe.map(function (r) { return rigaDati(r[0], r[1]); }).join('') + '</div></div></div>' +
      '<div class="tr-doc__subject">' + eyebrow(v.oggettoEtichetta) + '<h2 class="tr-h3">' +
      (v.oggetto ? h(v.oggettoPrima) + '<em>' + h(v.oggettoChiave) + '</em>' : campo('', 'Oggetto del documento')) + '</h2>' +
      (v.sommario ? '<p class="tr-doc__abstract">' + h(v.sommario) + '</p>' : '') + '</div>';
  }

  function firmeHtml(v) {
    return '<div class="tr-doc__sign"><p class="tr-doc__label">Redazione e approvazione</p><div class="tr-doc__sign-grid">' +
      v.firme.map(function (f) {
        return '<div class="tr-doc__sign-cell"><p class="tr-doc__sign-role">' + h(f.ruolo) + '</p><p class="tr-doc__sign-name">' +
          campo(f.nome, 'Nome Cognome') + '</p><p class="tr-doc__sign-fn">' + campo(f.funzione, 'Funzione') + '</p>' +
          '<div class="tr-doc__sign-rule"></div><p class="tr-doc__sign-caption"><span>Firma</span><span>Data</span></p></div>';
      }).join('') + '</div></div>';
  }

  /* Il riquadro che firma il cliente: una frase, luogo e data, timbro e firma. */
  function firmaCliente(titolo, frase) {
    return '<div class="tr-doc-accettazione">' + eyebrow(titolo) + '<p class="tr-doc__p">' + h(frase) + '</p>' +
      '<div class="tr-doc-accettazione__righe"><div><div class="tr-doc__sign-rule"></div><p class="tr-doc__sign-caption"><span>Luogo e data</span></p></div>' +
      '<div><div class="tr-doc__sign-rule"></div><p class="tr-doc__sign-caption"><span>Timbro e firma</span></p></div></div></div>';
  }

  function tabella(classe, colonne) {
    return '<table class="tr-doc-table ' + classe + '"><thead><tr>' + colonne.map(function (c) {
      return '<th scope="col"' + (c[1] ? ' class="' + c[1] + '"' : '') + '>' + h(c[0]) + '</th>';
    }).join('') + '</tr></thead><tbody></tbody></table>';
  }
  function sezioniHtml(sezioni, numerate) {
    var out = [];
    sezioni.forEach(function (s) {
      if (s.haTitolo) {
        out.push({ html: '<h3 class="tr-doc__h">' + (numerate ? '<span class="tr-doc__h-n">' + s.n + '</span>' : '') + h(s.titolo) + '</h3>', conProssimo: true });
      }
      parHtml(s.paragrafi).forEach(function (p) { out.push({ html: p }); });
    });
    return out;
  }

  /* I pezzi da impaginare. `prima` e' il primo foglio: chiuso se e' una
     copertina, aperto se il corpo comincia li'. `blocchi` scorrono di pagina
     in pagina: le righe di tabella portano la tabella che le contiene, cosi'
     l'intestazione si ripete a ogni foglio. */
  function pezzi(doc, base) {
    var v = vista(doc), t = TIPI[doc.tipo], b = [], tab;
    base = base || '';
    var out = {
      vista: v, copertina: t.copertina, testataPiena: testataPiena(base), testataInterna: testataInterna(v, base),
      piedePieno: piedePieno(v, base), piedeInterno: piedeInterno(), prima: '', firme: '', blocchi: b
    };

    if (doc.tipo === 'preventivo') {
      out.prima = intestazione(v, [['Data', v.data], ['Revisione', v.revisione], ['Validità', v.validita]]);
      out.firme = firmeHtml(v);
      b.push({ html: eyebrow('Offerta economica'), conProssimo: true });
      tab = tabella('tr-doc-table--voci', [['N.'], ['Descrizione'], ['U.M.'], ['Q.tà', 'n'], ['Prezzo', 'n'], ['Sc.', 'n'], ['IVA', 'n'], ['Importo', 'n']]);
      v.voci.forEach(function (r) {
        b.push({ tabella: tab, html: '<tr><td>' + r.n + '</td><td><b>' + campo(r.descrizione, 'Descrizione della voce') + '</b>' +
          (r.dettaglio ? '<span>' + h(r.dettaglio) + '</span>' : '') + '</td><td>' + h(r.um) + '</td><td class="n">' + r.quantita +
          '</td><td class="n">' + r.prezzo + '</td><td class="n">' + r.sconto + '</td><td class="n">' + r.iva + '</td><td class="n">' + r.importo + '</td></tr>' });
      });
      if (!v.voci.length) { b.push({ html: '<p class="tr-doc__p"><span class="tr-doc__vuoto">Nessuna voce: aggiungile nella sezione Voci economiche.</span></p>' }); }
      b.push({ html: '<div class="tr-doc-totali"><p class="tr-doc-totali__nota">Importi in euro.</p><div><div class="tr-datatable">' +
        rigaDati('Imponibile', v.imponibile) + v.righeIva.map(function (r) { return rigaDati(r.nome, r.imposta); }).join('') +
        '</div><div class="tr-doc-totali__totale"><span class="tr-doc__key-label">Totale</span><span class="tr-doc__key-value">€ ' + v.totale + '</span></div></div></div>' });
      if (v.haCondizioni) {
        b.push({ html: eyebrow('Condizioni', 'tr-doc__stacco'), conProssimo: true });
        b.push.apply(b, sezioniHtml(v.condizioni));
      }
      if (v.haServizi) {
        b.push({ html: eyebrow('Descrizione dei servizi', 'tr-doc__stacco'), conProssimo: true });
        b.push.apply(b, sezioniHtml(v.descrizioneServizi));
      }
      if (v.haNoteLegali) {
        b.push({ html: eyebrow('Note legali', 'tr-doc__stacco'), conProssimo: true });
        b.push.apply(b, sezioniHtml(v.noteLegali, true));
      }
      if (v.accettazione) {
        b.push({ html: firmaCliente('Per accettazione', 'Il cliente accetta la presente offerta' + (v.numero ? ' n. ' + v.numero : '') + (v.data ? ' del ' + v.data : '') + '.') });
      }
      if (v.approvazione) { b.push({ html: firmaCliente('Approvazione delle note legali', v.approvazioneTesto) }); }
    }

    if (doc.tipo === 'documento') {
      out.prima = intestazione(v, [['Data', v.data], ['Revisione', v.revisione], ['Classificazione', v.classificazione]]);
      out.firme = firmeHtml(v);
      if (v.haRiferimenti) {
        b.push({ html: '<div>' + eyebrow('Riferimenti') + '<div class="tr-datatable tr-doc__riferimenti">' +
          v.riferimenti.map(function (r) { return rigaDati(r.etichetta, r.valore); }).join('') + '</div></div>' });
      }
      b.push.apply(b, sezioniHtml(v.sezioni, true));
    }

    if (doc.tipo === 'verbale') {
      out.prima = intestazione(v, [['Data', v.data], ['Orario', v.orario], ['Luogo', v.luogo]]);
      if (v.haPartecipanti) {
        b.push({ html: eyebrow('Partecipanti', 'tr-doc__stacco'), conProssimo: true });
        tab = tabella('tr-doc-table--due', [['Nome'], ['Ente e ruolo']]);
        v.partecipanti.forEach(function (r) { b.push({ tabella: tab, html: '<tr><td><b>' + h(r.nome) + '</b></td><td>' + h(r.ente) + '</td></tr>' }); });
      }
      if (v.haSezioni) {
        b.push({ html: eyebrow('Ordine del giorno e decisioni', 'tr-doc__stacco'), conProssimo: true });
        b.push.apply(b, sezioniHtml(v.sezioni, true));
      }
      if (v.haAzioni) {
        b.push({ html: eyebrow('Attività concordate', 'tr-doc__stacco'), conProssimo: true });
        tab = tabella('tr-doc-table--azioni', [['Attività'], ['Responsabile'], ['Scadenza', 'n']]);
        v.azioni.forEach(function (r) {
          b.push({ tabella: tab, html: '<tr><td><b>' + h(r.attivita) + '</b></td><td>' + h(r.responsabile) + '</td><td class="n">' + h(r.scadenza) + '</td></tr>' });
        });
      }
    }

    if (doc.tipo === 'lettera') {
      out.prima = '<p class="tr-doc__luogo">' + campo(v.luogoData, 'Luogo, data') + '</p>' +
        '<p class="tr-doc__dest-lead">Spett.le</p><p class="tr-doc__dest-name">' + campo(v.clienteNome, 'Nome del destinatario') + '</p>' +
        '<p class="tr-doc__dest-addr">' + campo(v.clienteIndirizzo, 'Indirizzo — CAP Città (PR)') + '</p>' +
        (v.clienteAtt ? '<p class="tr-doc__dest-att">c.a. ' + h(v.clienteAtt) + '</p>' : '') +
        '<div class="tr-doc__subject">' + eyebrow('Oggetto') + '<h2 class="tr-doc__oggetto">' + campo(v.oggetto, 'Oggetto della comunicazione') + '</h2></div>';
      parHtml(v.paragrafi).forEach(function (p) { b.push({ html: p }); });
      if (!v.paragrafi.length) { b.push({ html: '<p class="tr-doc__p"><span class="tr-doc__vuoto">Testo della lettera.</span></p>' }); }
      b.push({ html: '<div class="tr-doc__firma"><p class="tr-doc__label">' + h(EMITTENTE.nome) + '</p><p class="tr-doc__sign-name">' +
        campo(v.firmaNome, 'Nome Cognome') + '</p><p class="tr-doc__sign-fn">' + campo(v.firmaRuolo, 'Ruolo') + '</p></div>' });
    }
    return out;
  }

  /* ---- Impaginazione ----
     Il foglio ha una misura fissa, quindi il testo si distribuisce: ogni
     blocco entra nel foglio aperto finche' ci sta, poi se ne apre uno nuovo.
     Un titolo non resta mai solo in fondo alla pagina, e un paragrafo piu'
     lungo di un foglio intero si spezza fra le parole. */
  function impagina(doc, contenitore, base) {
    var p = pezzi(doc, base), D = contenitore.ownerDocument;
    contenitore.textContent = '';

    function foglio(testata, dentro, piede, classe) {
      var s = D.createElement('section');
      s.className = 'tr-doc tr-doc--preview ' + classe;
      s.innerHTML = testata + dentro + piede;
      contenitore.appendChild(s);
      return s.querySelector('.tr-doc__corpo');
    }
    function interno() { return foglio(p.testataInterna, '<div class="tr-doc__corpo"></div>', p.piedeInterno, 'tr-doc--interna'); }

    var corpo;
    if (p.copertina) {
      foglio(p.testataPiena, p.prima + p.firme, p.piedePieno, 'tr-doc--copertina');
      if (p.blocchi.length) { corpo = interno(); }
    } else {
      corpo = foglio(p.testataPiena, '<div class="tr-doc__corpo">' + p.prima + '</div>', p.piedePieno, 'tr-doc--interna tr-doc--prima');
    }

    function trabocca() { return corpo.scrollHeight > corpo.clientHeight + 1; }
    function nodo(html, tag) { var x = D.createElement(tag || 'div'); x.innerHTML = html; return x.firstElementChild; }
    var aperta = null; /* tabella aperta nel foglio corrente */

    function metti(b) {
      if (b.tabella) {
        if (!aperta || aperta.sorgente !== b.tabella) {
          aperta = { sorgente: b.tabella, el: nodo(b.tabella) };
          corpo.appendChild(aperta.el);
        }
        var r = nodo(b.html, 'tbody');
        aperta.el.tBodies[0].appendChild(r);
        return r;
      }
      aperta = null;
      return corpo.appendChild(nodo(b.html));
    }
    function togli(el) {
      var t = el.closest && el.tagName === 'TR' ? el.closest('table') : null;
      el.remove();
      if (t && !t.tBodies[0].children.length) { t.remove(); aperta = null; }
    }
    function spezza(el) {
      /* Restituisce il testo che non ci sta, o null se non entra neppure una parola. */
      var parole = el.textContent.split(' '), a = 0, z = parole.length;
      while (a < z) {
        var m = Math.ceil((a + z) / 2);
        el.textContent = parole.slice(0, m).join(' ');
        if (trabocca()) { z = m - 1; } else { a = m; }
      }
      el.textContent = parole.slice(0, a).join(' ');
      return a ? parole.slice(a).join(' ') : null;
    }

    var trascinati = [];
    p.blocchi.forEach(function (b) {
      var el = metti(b);
      if (trabocca()) {
        var daSolo = corpo.children.length === 1 && !b.tabella;
        if (!daSolo) {
          togli(el);
          /* il titolo che precede va con il suo testo */
          trascinati.forEach(function (x) { x.el.remove(); });
          /* se il foglio resterebbe vuoto il titolo non basta a giustificarne uno nuovo */
          corpo = interno(); aperta = null;
          trascinati.forEach(function (x) { metti(x.b); });
          el = metti(b);
        }
        while (trabocca() && el.tagName === 'P') {
          var resto = spezza(el);
          if (resto === null || resto === '') { break; }
          var classe = el.className;
          corpo = interno(); aperta = null;
          el = corpo.appendChild(D.createElement('p'));
          el.className = classe; el.textContent = resto;
        }
      }
      if (b.conProssimo) { trascinati.push({ b: b, el: el }); } else { trascinati = []; }
    });

    var fogli = contenitore.querySelectorAll('.tr-doc');
    Array.prototype.forEach.call(fogli, function (f, i) {
      f.querySelector('[data-pagina]').textContent = i + 1;
      f.querySelector('[data-pagine]').textContent = fogli.length;
      f.setAttribute('aria-label', 'Pagina ' + (i + 1) + ' di ' + fogli.length);
    });
    var alta = p.copertina && fogli[0].scrollHeight > 1123 + 4;
    return { pagine: fogli.length, copertinaTroppoPiena: alta };
  }

  function nomeFile(doc) {
    var t = TIPI[doc.tipo], c = (doc.cliente || {}).nome || '';
    return [t.nome, doc.numero, c].filter(Boolean).join(' ')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
  }

  return {
    EMITTENTE: EMITTENTE, TIPI: TIPI, STATI: STATI, ALIQUOTE: ALIQUOTE,
    leggiNumero: leggiNumero, numero: numero, euro: euro, data: data, dataEstesa: dataEstesa, oggi: oggi,
    importoRiga: importoRiga, totali: totali, scadenza: scadenza, statoEffettivo: statoEffettivo,
    nuovo: nuovo, STANDARD: STANDARD, PUNTINI: PUNTINI, NOTE_LEGALI: NOTE_LEGALI, PROPRIETA: PROPRIETA,
    proprieta: proprieta, conProprieta: conProprieta, conClausola: conClausola, conChiavi: conChiavi, voceVuota: voceVuota, prossimo: prossimo, id: id,
    vista: vista, pezzi: pezzi, impagina: impagina, nomeFile: nomeFile, escape: h
  };
});

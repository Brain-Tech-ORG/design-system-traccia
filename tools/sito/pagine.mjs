// Le pagine del sito: che cosa c'e' in ciascuna e da dove viene.
//
//   demo     tools/sito/demo/<nome>.html — gli esempi vivi, con il loro codice
//   readme   titoli di README.md (o COLORI-SEMANTICI.md) riportati nella pagina
//   classi   prefissi delle classi da elencare, lette dai fogli di stile
//   vista    contenuto scritto da build.mjs, per le pagine che non sono prosa
//
// Le regole NON si scrivono qui: stanno nel README e la pagina le riprende. Qui
// restano solo il titolo, una riga di presentazione e, per i pochi componenti
// che il README non tratta, due righe d'uso.

export const GRUPPI = ["Introduzione", "Documenti", "Fondamenti", "Componenti", "Risorse"];

export const PAGINE = [
  // ---- Introduzione ----
  { slug: "per-iniziare", gruppo: "Introduzione", nome: "Per iniziare", titolo: "Per <em>iniziare</em>",
    lead: "Che cosa caricare, in che ordine, e i quattro vincoli che valgono ovunque.",
    vista: "iniziare", readme: ["Uso rapido", "Vincoli", "Nessun valore letterale dove esiste un token"] },
  { slug: "repository", gruppo: "Introduzione", nome: "Struttura e sito", titolo: "Struttura del <em>repository</em>",
    lead: "Dove sta ogni cosa e come si rigenera ciò che è generato, questo sito compreso.",
    readme: ["Struttura del repository", "Il sito"] },

  // ---- Fondamenti ----
  { slug: "marca", gruppo: "Fondamenti", nome: "Marca", titolo: "Marca e <em>logo</em>",
    lead: "Chevron, wordmark, nomi dei prodotti e i due asset di sfondo.",
    vista: "loghi", demo: "marca", readme: ["Brand"] },
  { slug: "colore", gruppo: "Fondamenti", nome: "Colore", titolo: "Colore e <em>superfici</em>",
    lead: "Un solo hue. Clic su un colore per copiare il token; in fondo si provano gli accostamenti.",
    vista: "colore", readme: ["Palette", "Superfici"], altro: "COLORI-SEMANTICI.md" },
  { slug: "categorie", gruppo: "Fondamenti", nome: "Scala categoriale", titolo: "Scala <em>categoriale</em>",
    lead: "Per distinguere categorie nelle interfacce software: entità in un testo, serie di un grafico, voci di una legenda.",
    demo: "categorie", readme: ["Scala categoriale", "Grafici"], classi: ["tr-cat"], css: ["css/traccia-categories.css"] },
  { slug: "tipografia", gruppo: "Fondamenti", nome: "Tipografia", titolo: "Tipo<em>grafia</em>",
    lead: "Archivo per leggere, IBM Plex Mono per etichettare. Due voci, e ciascuna sa dove fermarsi.",
    vista: "tipografia", readme: ["Tipografia"], classi: ["tr-h1", "tr-h2", "tr-h3", "tr-body", "tr-mono"] },
  { slug: "geometria", gruppo: "Fondamenti", nome: "Geometria", titolo: "Linguaggio <em>geometrico</em>",
    lead: "La struttura la danno filetti sottili, spazio e allineamenti: non le scatole.",
    demo: "geometria", vista: "spazi", readme: ["Linguaggio geometrico"], salta: ["Nessun valore letterale dove esiste un token"],
    classi: ["tr-rule", "tr-accent-dash", "tr-vseg", "tr-circle", "tr-dot", "tr-photo"] },
  { slug: "icone", gruppo: "Fondamenti", nome: "Icone", titolo: "<em>Icone</em>",
    lead: "Griglia 24, tratto 2, nessun riempimento. Clic su un'icona per copiarne il markup.",
    vista: "icone", demo: "icone", readme: ["Icone"], css: ["css/traccia-icons.css"] },
  { slug: "movimento", gruppo: "Fondamenti", nome: "Movimento", titolo: "<em>Movimento</em>",
    lead: "Transizioni brevi nell'interfaccia e un solo movimento di pagina: l'immagine dell'hero.",
    readme: ["Movimento"], css: ["js/tr-parallax.js"] },
  { slug: "token", gruppo: "Fondamenti", nome: "Tutti i token", titolo: "Tutti i <em>token</em>",
    lead: "Ogni valore del sistema, con il suo nome e il suo compito. Si cerca, si copia, si usa.",
    vista: "token", css: ["tokens/tokens.css", "tokens/tokens.json"] },

  // ---- Componenti ----
  { slug: "componenti", gruppo: "Componenti", nome: "Tutti i componenti", titolo: "Tutti i <em>componenti</em>",
    lead: "Ogni pagina ha l'esempio vivo, il codice da copiare, le classi e le regole d'uso.", vista: "componenti" },
  ...[
    ["Struttura di pagina", [
      { slug: "testata", nome: "Testata", titolo: "Testata di <em>pagina</em>", lead: "Il marchio a sinistra, il contesto a destra, un filetto sotto.", demo: "testata", classi: ["tr-header", "tr-brandmark"],
        regole: ["Il marchio è sempre `assets/logo-traccia-mark.svg`: parte a filo, senza il canvas trasparente di `logo-traccia.svg`.", "Il testo «traccia» resta nel markup per gli screen reader; la scritta che si vede è disegnata dal foglio di stile.", "A destra sta una sola etichetta mono: il nome della superficie, non un menu."] },
      { slug: "introduttivo", nome: "Blocco introduttivo", titolo: "Blocco <em>introduttivo</em>", lead: "Come si apre una pagina di contenuto: hero, pannello, dato e testo.", demo: "introduttivo", readme: ["Blocco introduttivo"], classi: ["tr-intro", "tr-panel", "tr-hero"], css: ["css/traccia.css", "js/tr-parallax.js"] },
      { slug: "footer", nome: "Footer", titolo: "<em>Footer</em>", lead: "Firma la superficie. Le certificazioni si fermano sulla soglia.", demo: "footer", readme: ["Footer e certificazioni"], classi: ["tr-footer", "tr-shell"] },
      { slug: "login", nome: "Pagina di accesso", titolo: "Pagina di <em>accesso</em>", lead: "Due metà: il piano di marca e il modulo su bianco. L'unico punto in cui il sistema incontra il marchio di un cliente.", demo: "login", readme: ["Pagine di login (prodotti software)"], classi: ["tr-login"], css: ["css/traccia.css", "css/traccia-states.css"] },
    ]],
    ["Contenuto", [
      { slug: "eyebrow", nome: "Eyebrow", titolo: "Eyebrow e <em>kicker</em>", lead: "L'etichetta mono che apre un blocco, con il suo filetto.", demo: "eyebrow", classi: ["tr-eyebrow"],
        regole: ["Apre un blocco e non lo sostituisce: sotto c'è sempre un titolo, un testo o una cifra.", "La distanza da ciò che segue la mette il foglio di stile (`.tr-eyebrow + *`): non si scrive a mano.", "La nota a destra è un metadato breve — pagina, revisione, codice — non una seconda etichetta."] },
      { slug: "elenchi", nome: "Elenchi", titolo: "<em>Elenchi</em>", lead: "In frase per ciò che si legge, in mono per ciò che si scorre.", demo: "elenchi", readme: ["Dove finisce il maiuscolo"], classi: ["tr-list", "tr-dotlist", "tr-numbered", "tr-specs"] },
      { slug: "passi", nome: "Passi di processo", titolo: "Passi di <em>processo</em>", lead: "Le fasi di un metodo, numerate e collegate da una linea.", demo: "passi", classi: ["tr-step"],
        regole: ["Quattro per riga: oltre, la linea va a capo e smette di dire «in sequenza».", "Numera le fasi di un metodo e non ha date. Se ci sono date serve la [cronologia](#cronologia-e-cronoprogramma).", "Il titolo è una parola, la riga sotto una frase breve."] },
      { slug: "card", nome: "Card", titolo: "<em>Card</em>", lead: "Né bordo né ombra: la separa il piano su cui poggia.", demo: "card", readme: ["Card"], classi: ["tr-card"] },
      { slug: "chip", nome: "Chip", titolo: "<em>Chip</em>", lead: "Una parola o due che qualificano: un ambito, una norma, una disponibilità.", demo: "chip", classi: ["tr-chip"],
        regole: ["Non è un pulsante e non ha stati: chi deve scegliere usa le [tabs](#tabs) o un gruppo di opzioni.", "Non dice uno stato del sistema: per quello c'è `.tr-status`, con il pallino e la parola.", "Mai nei documenti formali: in stampa una pillola col filetto si legge come un campo da compilare."] },
    ]],
    ["Dati", [
      { slug: "tabella-dati", nome: "Tabella dati", titolo: "Tabella <em>dati</em>", lead: "Etichetta a sinistra, valore a destra, un filetto fra le righe.", demo: "tabella-dati", classi: ["tr-datatable"],
        regole: ["Una coppia per riga. Se i valori vanno confrontati per colonna serve una `<table>` vera.", "I numeri hanno la virgola decimale e il punto delle migliaia: `1.580,0`.", "L'unità di misura comune si scrive una volta sola, nella nota in basso a destra."] },
      { slug: "cifra", nome: "Cifra e dati", titolo: "Cifra e <em>dati</em>", lead: "Il numero che riassume la pagina, e i pochi che lo accompagnano.", demo: "cifra", readme: ["La cifra in evidenza"], classi: ["tr-figure", "tr-facts"] },
      { slug: "cronologia", nome: "Cronologia", titolo: "Crono<em>logia</em>", lead: "Eventi datati: la forma dice passato, presente e futuro prima del colore.", demo: "cronologia", readme: ["Cronologia: la forma prima del colore"], classi: ["tr-timeline"], css: ["css/traccia-time.css"] },
      { slug: "cronoprogramma", nome: "Cronoprogramma", titolo: "Crono<em>programma</em>", lead: "Il Gantt con i pezzi del sistema: attività su righe, tempo su colonne.", demo: "cronoprogramma", readme: ["Cronologia e cronoprogramma"], salta: ["Cronologia: la forma prima del colore"], classi: ["tr-gantt"], css: ["css/traccia-time.css", "css/traccia-categories.css"] },
      { slug: "disegno-tecnico", nome: "Disegno tecnico", titolo: "Disegno <em>tecnico</em>", lead: "La sagoma del prodotto con le sue quote.", demo: "disegno-tecnico", readme: ["Convenzioni disegno tecnico"], classi: ["tr-drawing"] },
    ]],
    ["Controlli", [
      { slug: "azioni", nome: "Azioni", titolo: "<em>Azioni</em>", lead: "Solo l'etichetta: il filetto cresce sotto il puntatore.", demo: "azioni", simbolo: true, readme: ["Azioni"], classi: ["tr-btn"] },
      { slug: "campo", nome: "Campo", titolo: "<em>Campo</em>", lead: "L'etichetta parte dentro il campo e sale sul filetto. Solo CSS, in qualunque framework.", demo: "campo", readme: ["Campo: etichetta flottante"], classi: ["tr-field"] },
      { slug: "select", nome: "Select", titolo: "<em>Select</em>", lead: "La listbox affianca il select nativo, che resta a tenere il valore.", demo: "select", readme: ["Select"], classi: ["tr-select"], css: ["css/traccia.css", "js/tr-select.js"] },
      { slug: "interruttore", nome: "Interruttore", titolo: "<em>Interruttore</em>", lead: "Un'opzione a due stati che ha effetto subito.", demo: "interruttore", readme: ["Interruttore"], classi: ["tr-switch"] },
      { slug: "tabs", nome: "Tabs", titolo: "<em>Tabs</em>", lead: "Cambiare vista non è navigare: basta un filetto acceso.", demo: "tabs", readme: ["Tabs"], classi: ["tr-tab"] },
    ]],
    ["Riscontri", [
      { slug: "avvisi", nome: "Avvisi e stati", titolo: "Avvisi e <em>stati</em>", lead: "Il messaggio che resta in pagina e l'indicatore compatto.", demo: "avvisi", classi: ["tr-notice", "tr-status"], css: ["css/traccia-states.css"], altro: "COLORI-SEMANTICI.md" },
      { slug: "toast", nome: "Messaggio transitorio", titolo: "Messaggio <em>transitorio</em>", lead: "La conferma che passa: copiato, salvato, porta occupata.", demo: "toast", vista: "toast", readme: ["Messaggio transitorio"], classi: ["tr-toast"], css: ["css/traccia-states.css"] },
      { slug: "spinner", nome: "Spinner", titolo: "<em>Spinner</em>", lead: "L'attesa muove il chevron. A scegliere la variante è la durata, non il gusto.", demo: "spinner", simbolo: true, readme: ["Spinner di caricamento"], classi: ["tr-spinner"] },
    ]],
  ].flatMap(([famiglia, voci]) => voci.map((v) => ({ gruppo: "Componenti", famiglia, css: ["css/traccia.css"], ...v }))),

  // ---- Documenti ----
  { slug: "documenti", gruppo: "Documenti", nome: "Archivio", titolo: "Archivio <em>documenti</em>",
    lead: "Preventivi, documenti protocollati, verbali e lettere: si creano qui, si ritrovano qui, escono in PDF o in Word.",
    vista: "archivio", largo: true, script: ["documenti-modello.js", "documenti-archivio.js"] },
  { slug: "documento", gruppo: "Documenti", nome: "Editor", nascosta: true, titolo: "Documento", vista: "editor", editor: true,
    script: ["documenti-modello.js", "documenti-word.js", "documenti-archivio.js", "documenti-editor.js"] },
  { slug: "modelli", gruppo: "Documenti", nome: "Modelli da scaricare", titolo: "Modelli da <em>scaricare</em>",
    lead: "I file vuoti, per chi lavora in Word o in Excel. Testata, colophon e font sono già dentro.", vista: "modelli" },
  { slug: "firma-email", gruppo: "Documenti", nome: "Firma email", titolo: "Firma <em>email</em>",
    lead: "Tre campi, e la firma è pronta da incollare in Gmail o in Outlook.", vista: "firma", readme: ["Firma email"], script: ["firma-email.js"] },
  { slug: "regole-documenti", gruppo: "Documenti", nome: "Regole dei documenti", titolo: "Regole dei <em>documenti</em>",
    lead: "Come è composto il foglio e perché: gabbia, piede, protocollo, stampa, Word.",
    readme: ["Documenti formali", "Modelli Word ed Excel", "Carta intestata (Word)"], classi: ["tr-doc"], css: ["css/traccia-doc.css"] },

  // ---- Risorse ----
  { slug: "download", gruppo: "Risorse", nome: "Download", titolo: "<em>Download</em>",
    lead: "Loghi, font, icone, fogli di stile e stampati, un file alla volta.", vista: "download" },
];

// Descrizioni della pagina Modelli. `anteprima` e' il nome in sito/anteprime/.
export const MODELLI = [
  { nome: "Preventivo", codice: "MOD-07.03", testo: "Copertina con destinatario e firme, tabella delle voci, totali per aliquota, condizioni, descrizione dei servizi, note legali e firme del cliente.", anteprima: "preventivo", tipo: "preventivo",
    file: ["office/preventivo.dotx", "office/preventivo.docx"] },
  { nome: "Preventivo con cessione dei sorgenti", codice: "MOD-07.03", testo: "Lo stesso preventivo per il software sviluppato su commessa: al posto della licenza d'uso c'è la clausola che cede al cliente il codice sorgente.", anteprima: "preventivo-sorgenti",
    file: ["office/preventivo-sorgenti.dotx", "office/preventivo-sorgenti.docx"] },
  { nome: "Computo economico", codice: "Excel", testo: "Trenta righe con formule: sconto, importo e IVA per aliquota. Arrotonda come l'editor, quindi i totali coincidono.", anteprima: "computo-economico",
    file: ["office/computo-economico.xlsx"] },
  { nome: "Documento protocollato", codice: "MOD-05.02", testo: "Relazioni e progetti tecnici: copertina, riferimenti e sezioni numerate.", anteprima: "documento-protocollato", tipo: "documento",
    file: ["office/documento-protocollato.dotx", "office/documento-protocollato.docx"] },
  { nome: "Verbale di riunione", codice: "Senza codice", testo: "Partecipanti, ordine del giorno con le decisioni, attività con responsabile e scadenza.", anteprima: "verbale-riunione", tipo: "verbale",
    file: ["office/verbale-riunione.dotx", "office/verbale-riunione.docx"] },
  { nome: "Carta intestata", codice: "Lettera", testo: "Lettere e comunicazioni: colophon completo sulla prima pagina, compatto dalla seconda.", anteprima: "carta-intestata", tipo: "lettera",
    file: ["office/carta-intestata.dotx", "office/carta-intestata.docx"] },
];

// L'assistente. `servizio` e' l'indirizzo della funzione che parla con OpenAI
// (supabase/functions/assistente). Vuoto: risponde la ricerca del browser, senza
// rete. `chiavePubblica` e' la chiave «anon» del progetto Supabase, fatta per stare
// nelle pagine. Quella di OpenAI non si scrive MAI qui: il sito e' pubblico.
export const ASSISTENTE = {
  servizio: "https://tuhalftcjexevlaweiea.supabase.co/functions/v1/assistente",
  chiavePubblica: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1aGFsZnRjamV4ZXZsYXdlaWVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NDczODQsImV4cCI6MjExNDIyMzM4NH0.-Apgwvxm4alDL7E67ZuUJelY57DF7yCTyScDJxboY5o",
};

// Come si usa il sito: quello che le pagine non dicono perche' lo fanno. Serve
// solo all'assistente. Le regole del design system non si scrivono qui.
export const GUIDE = [
  { titolo: "Creare un preventivo", dove: "sito/documento.html?nuovo=preventivo",
    testo: ["Si apre un nuovo preventivo, si compilano i campi a sinistra e il foglio si aggiorna a destra.", "Le voci hanno quantità, prezzo, sconto e IVA: i totali si calcolano da soli.", "Il documento si salva da solo in questo browser e si ritrova nell'archivio. Il numero proposto non è un registro di protocollo: va verificato."] },
  { titolo: "Descrizione dei servizi nel preventivo", dove: "sito/documento.html?nuovo=preventivo",
    testo: ["Ogni nuovo preventivo contiene già la descrizione standard dei servizi: hot line, teleassistenza, manutenzione adeguativa e correttiva, ticket, teleconferenza, interventi in loco e da remoto.", "Le tariffe giornaliere non sono nel testo standard: si scrivono in «Interventi in loco e da remoto» al posto dei puntini. L'editor avvisa finché mancano.", "Se l'offerta non prevede assistenza, l'interruttore toglie l'intera sezione."] },
  { titolo: "Note legali del preventivo", dove: "sito/documento.html?nuovo=preventivo",
    testo: ["Ogni nuovo preventivo contiene già le note legali standard: pagamento, reclami, limiti di responsabilità, proprietà del software, acconto, foro di Matera, informativa sui dati personali, disdetta e riservatezza.", "Nell'editor stanno nella sezione «Note legali»: ogni clausola si modifica o si toglie, l'interruttore le toglie tutte, «Rimetti il testo standard» le riporta com'erano.", "In fondo il cliente firma due volte: per accettazione e per approvare le note legali, ai sensi degli artt. 1341 e 1342 del codice civile."] },
  { titolo: "Licenza d'uso o cessione dei sorgenti nel preventivo", dove: "sito/documento.html?nuovo=preventivo",
    testo: ["Nella sezione «Note legali» il campo «Proprietà del software» ha quattro scelte: prodotto in licenza d'uso, cessione dei sorgenti, licenza e cessione insieme, solo servizi. La clausola sul foglio cambia da sola.", "Con la cessione dei sorgenti il software sviluppato per il cliente passa al cliente quando ha pagato tutto. I prodotti che La Traccia aveva già restano suoi.", "Chi lavora in Word trova due modelli: «Preventivo» per i prodotti in licenza e «Preventivo con cessione dei sorgenti»."] },
  { titolo: "Aggiungere una clausola al preventivo", dove: "sito/documento.html?nuovo=preventivo",
    testo: ["Sotto «Proprietà del software» ci sono le altre clausole pronte: prerequisiti a carico del cliente, collaudo, garanzia, livelli di servizio, forza maggiore, recupero dei dati, proprietà dei dati, adeguamento ISTAT, rinnovo tacito, variazioni. Si preme il nome e la clausola entra al suo posto.", "La numerazione e il testo della seconda firma si aggiornano da soli.", "Garanzia, livelli di servizio e ISTAT hanno puntini da compilare: l'editor avvisa finché ne resta uno."] },
  { titolo: "Esportare un documento in PDF o in Word", dove: "sito/documenti.html",
    testo: ["Nell'archivio si apre il documento. In alto a destra «Stampa o PDF» apre la stampa del browser: come destinazione si sceglie «Salva come PDF».", "Il pulsante «Word» scarica il file .docx compilato, da rifinire in Word."] },
  { titolo: "Creare un verbale, una lettera o un documento protocollato", dove: "sito/documenti.html",
    testo: ["Nell'archivio, in alto, c'è un pulsante per ciascun tipo: Preventivo, Documento protocollato, Verbale, Lettera.", "Chi preferisce lavorare in Word scarica il modello vuoto dalla pagina Modelli da scaricare."] },
  { titolo: "Spostare o conservare l'archivio dei documenti", dove: "sito/documenti.html",
    testo: ["I documenti stanno solo nel browser di chi li scrive: i colleghi non li vedono e svuotare i dati del browser li cancella.", "«Esporta archivio» ne fa un file; «Importa» lo ricarica su un altro computer."] },
  { titolo: "Scaricare il logo in SVG o in PNG", dove: "sito/download.html#loghi",
    testo: ["Sotto ogni logo ci sono due pulsanti: SVG per il web e la stampa, PNG a fondo trasparente per Word e PowerPoint.", "Quando il logo viaggia da solo, su fondo chiaro, si usa il logo completo."] },
  { titolo: "Preparare la firma email", dove: "sito/firma-email.html#componi",
    testo: ["Si compilano nome, ruolo e recapiti, si preme «Copia la firma» e si incolla in Gmail (Impostazioni, Generali, Firma) o in Outlook (Nuovo messaggio, Firma, Firme)."] },
  { titolo: "Ridurre il menu laterale", dove: "sito/documenti.html",
    testo: ["La freccia accanto al logo, in alto a sinistra, riduce il menu a una striscia sottile e lascia più spazio alla pagina. Lo stesso pulsante lo riapre.", "La scelta vale per tutte le pagine e resta anche dopo aver chiuso il browser. Con il menu ridotto la ricerca si apre anche con il tasto / e l'assistente resta a portata di clic."] },
  { titolo: "Copiare un token o un'icona", dove: "sito/token.html",
    testo: ["Nella pagina dei token un clic sulla riga copia var(--tr-…). Nella pagina delle icone un clic copia il markup, la classe o l'SVG, secondo la scelta in alto."] },
];

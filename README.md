# La Traccia — Design System

Design system aziendale de **La Traccia** (software house — prodotti per PA, sanità e imprese).
Coerente con la brochure **Tmas A100** e il deck istituzionale: grafica minimale basata su linee
sottili e colore, geometrie morbide e smussate, layout aperti senza box. Niente ombre pesanti,
niente gradienti, niente emoji, molto bianco.

## Struttura del repository

```
├── assets/
│   ├── logo-traccia.svg          Logo (chevron blu, pieno)
│   ├── logo-traccia-outline.svg  Sagoma outline per watermark negli sfondi
│   ├── logo-traccia-mark.svg     Solo il marchio, normalizzato: sorgente dello spinner
│   ├── logo-traccia-completo.svg Logo completo: marchio + TRACCIA in tracciati (fondi chiari)
│   ├── prodotti/                 Nomi dei prodotti in tracciati (gepadial, teledial, lurto, gedon)
│   ├── conchiglia.svg            La conchiglia: solo decorazione di sfondo (tratto blu logo)
│   ├── conchiglia-mono.svg       La stessa, tratto currentColor (per l'SVG in linea)
│   ├── certificazioni.png        Badge certificazioni (IMQ / SI Cert)
│   ├── icons/                    Sorgenti SVG delle icone (stroke currentColor)
│   ├── fonts/                    Archivo + IBM Plex Mono + Space Grotesk (solo stand SIN 2026), latino, con OFL
│   └── fonts/ttf/                Gli stessi font in TrueType, per l'incorporazione in Word
├── tokens/
│   ├── tokens.css                Design token come CSS custom properties
│   └── tokens.json               Design token in formato W3C draft
├── css/
│   ├── traccia-fonts.css         @font-face per i font in locale (prodotti offline)
│   ├── traccia.css               Libreria componenti (prefisso .tr-)
│   ├── traccia-icons.css         Registro icone (mascherature) + .tr-icon
│   ├── traccia-states.css        Stati semantici UI (.tr-notice, .tr-toast, .tr-status)
│   ├── traccia-categories.css    Scala categoriale (solo interfacce software)
│   ├── traccia-time.css          Cronologia (.tr-timeline) e cronoprogramma (.tr-gantt)
│   └── traccia-doc.css           Documenti formali a stampa (prefisso .tr-doc)
├── js/
│   ├── tr-select.js              Listbox del select (vanilla, per Angular e HTML)
│   └── tr-parallax.js            Parallasse dell'hero (vanilla; legge i fattori dai token)
├── email/
│   ├── firma-email.html          Firma email (tabelle + stili inline)
│   └── firma-email.txt           Firma email, versione testo semplice
├── office/
│   ├── carta-intestata.dotx      Carta intestata Word: il modello da usare
│   ├── carta-intestata.docx      Lo stesso file, apribile come documento
│   ├── preventivo.dotx .docx     Preventivo: copertina, voci, totali, condizioni, servizi, note legali, firme
│   ├── preventivo-sorgenti.*     Lo stesso, con la cessione dei sorgenti al posto della licenza
│   ├── documento-protocollato.*  Relazioni e progetti: copertina e sezioni numerate
│   ├── verbale-riunione.*        Verbale: partecipanti, decisioni, attivita' concordate
│   ├── computo-economico.xlsx    Computo con formule: sconto, importo, IVA per aliquota
│   ├── foglio.js                 Testata, colophon e stili Word comuni a tutti i modelli
│   ├── carta-intestata/          Il generatore della lettera: il .dotx non si edita a mano
│   └── modelli/                  Il generatore degli altri modelli (build.sh, computo.py)
├── sito/
│   ├── *.html                    Le pagine del sito: GENERATE, non si editano a mano
│   ├── risorse/                  Stile e script del sito, archivio ed editor dei documenti
│   ├── dati/                     Indice, conoscenze dell'assistente e modelli Word per il browser (generati)
│   └── anteprime/                Miniature dei modelli (generate)
├── tools/
│   ├── sito/                     Generatore del sito: build.mjs, pagine.mjs, demo/ dei componenti
│   ├── assistente/prova.mjs      Le prove dell'assistente: ricerca e servizio, senza rete
│   ├── conchiglia.py             Generatore della conchiglia: scrive assets/conchiglia*.svg
│   └── wordmark/wordmark.py      TRACCIA e i nomi dei prodotti in tracciati: SVG e maschere CSS
├── supabase/functions/assistente/  Il servizio dell'assistente: la domanda, le sezioni, OpenAI
├── print/
│   └── stand-sin-2026/           Grafiche di stand (SIN 2026): sorgenti in scala 1:10, generatore, PDF CMYK in out/
└── index.html                    Pagina iniziale del sito (generata)
```

## Il sito

Il sistema si consulta aprendo [`index.html`](index.html), anche dal disco con un doppio
clic: niente server, niente installazione, niente rete. Sono pagine statiche, quindi si
pubblicano cosi' come sono; con GitHub Pages basta *Deploy from a branch*, ramo principale,
cartella `/`.

| Parte | Che cosa c'e' |
|---|---|
| Fondamenti, Componenti | Le regole di questo file, accanto agli esempi vivi e al loro codice da copiare |
| Token, icone | Elenchi con filtro: un clic copia il nome, il valore o il markup |
| Documenti | Archivio, editor con export in PDF e Word, modelli da scaricare, firma email |
| Ricerca | `/` da qualunque pagina: token, classi, icone, regole |
| Assistente | `?` da qualunque pagina: si chiede a parole, spiega e porta alla pagina giusta — vedi [L'assistente](#lassistente) |

**Il menu laterale si riduce.** La freccia accanto al marchio lo porta a una striscia di 64px
con ricerca e assistente, e lascia lo spazio al lavoro. La scelta vale per tutte le pagine e
sta nel browser (`tr-sito-menu`). Nell'editor lo spazio va prima al foglio, finche' e' a
grandezza vera, poi al modulo.

**Il sito non ha testi suoi sulle regole.** Li prende da qui, da `COLORI-SEMANTICI.md`,
da `tokens/tokens.css` e dai fogli di stile: chi cambia una regola la cambia nella fonte e
rigenera. Di suo ha solo gli esempi, in `tools/sito/demo/`, e l'elenco delle pagine, in
`tools/sito/pagine.mjs`.

```bash
node tools/sito/build.mjs           # scrive index.html, sito/*.html e l'indice della ricerca
node tools/sito/build.mjs --check   # non scrive: fallisce se le pagine non sono aggiornate
```

Il generatore non ha dipendenze e si ferma su un collegamento rotto, su una sezione che non
esiste piu', su una classe `tr-` usata in un esempio e assente dai fogli di stile.

**I documenti creati nell'editor non stanno nel sito.** Restano nella memoria del browser
di chi li scrive: non passano dalla rete, i colleghi non li vedono, e svuotare i dati del
browser li cancella. *Esporta archivio* ne fa un file da conservare o da portare altrove.
Il numero che l'editor propone segue quelli del proprio archivio e non e' un registro di
protocollo: va verificato.

### L'assistente

Risponde a domande scritte come si parla («come faccio un preventivo?», «che blu uso per il testo
piccolo?») e porta alla pagina, che resta accanto alla risposta. Ha due motori:

| | Ricerca del sito | AI |
|---|---|---|
| Quando | Sempre: e' quello di partenza, e la riserva se il servizio non risponde | Se in `tools/sito/pagine.mjs` c'e' l'indirizzo del servizio |
| Che cosa da' | Estratti delle regole, il codice d'esempio, i collegamenti | Una spiegazione scritta per quella domanda, dalle stesse sezioni |
| Rete | Nessuna: la domanda non esce dal browser | La domanda va al servizio e da li' a OpenAI |

Il pannello dice sempre quale dei due sta rispondendo. **Le conoscenze sono le pagine del sito**,
estratte dal generatore: chi cambia una regola e rigenera ha gia' aggiornato l'assistente. Di suo
c'e' solo `GUIDE`, in `pagine.mjs`: come si usa il sito, che le pagine non scrivono.

**La chiave non sta mai nel sito**, che e' pubblico: sta nei segreti del servizio,
`supabase/functions/assistente`. Per accenderlo:

```bash
supabase link --project-ref tuhalftcjexevlaweiea   # design-system-traccia
supabase functions deploy assistente
```

poi si inserisce la chiave di OpenAI nel pannello di Supabase (Edge Functions, Secrets, nome
`OPENAI_API_KEY`), si scrivono in `ASSISTENTE` l'indirizzo del servizio,
`https://tuhalftcjexevlaweiea.supabase.co/functions/v1/assistente`, e la chiave pubblica «anon» del
progetto, si rigenera e si pubblica. Il servizio legge le conoscenze dal sito pubblicato, una volta
all'ora: si ricarica solo se cambia il suo codice. `ASSISTENTE_MODELLO` sceglie un altro modello di
OpenAI. `ASSISTENTE_ORIGINI` elenca i siti che possono chiamarlo; senza, solo
quello su GitHub Pages.

**Il servizio e' aperto a chiunque apra il sito.** Le istruzioni e le sezioni le mette lui, e
dal browser accetta solo una domanda corta: non si presta ad altri usi. Ha un freno per
indirizzo e per giorno, ma e' approssimativo: il tetto che conta e' il **limite di spesa**, da
impostare nel progetto OpenAI prima di pubblicarlo.

```bash
node --test tools/assistente/prova.mjs   # venti domande vere e il servizio con un client finto
```

## Uso rapido

```html
<!-- font: CDN per il web pubblico, oppure css/traccia-fonts.css se il prodotto
     deve reggere senza rete. Vedi "Tipografia · dove stanno i font". -->
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&family=IBM+Plex+Mono:wght@400;600&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="css/traccia.css">
<link rel="stylesheet" href="css/traccia-icons.css">
<link rel="stylesheet" href="css/traccia-states.css">

<body class="tr-page">
  <h1 class="tr-h1">Titolo con parola <em>chiave</em></h1>
</body>
```

## Brand

- **Logo**: chevron/freccia blu (`assets/logo-traccia.svg`). Compare sempre affiancato alla scritta
  **TRACCIA** — maiuscolo, senza «LA», in **Servetica Medium**, in **antracite** `#383e42`
  (`--tr-color-wordmark`, RAL 7016) (componente `.tr-brandmark`, con `assets/logo-traccia-mark.svg`:
  il marchio a filo, senza il canvas trasparente di `logo-traccia.svg`, che allargherebbe la
  distanza). Le proporzioni si contano sull'altezza del marchio: scritta di corpo 0,5 (maiuscole
  alte 0,36), distanza 0,34, nessun tracking (marchio 28px → corpo 14px, distanza 9,5px; nel
  footer 20px). Il logo completo come file, per quando viaggia (presentazioni, documenti di terzi,
  stampa), e' `assets/logo-traccia-completo.svg`. La ragione sociale per esteso — Cooperativa
  E.D.P. La Traccia — non e' il wordmark: resta in Archivo 800 maiuscolo dove compare (piede dei
  documenti, firma email).
  La scritta e' **antracite sui fondi chiari**. **Sul blu del marchio e' sempre bianca**, come il
  marchio accanto (`--tr-color-wordmark-on-brand`): mai antracite sul blu.
- **La scritta e' disegnata, non composta**: Servetica e' uno stencil e i tagli sono quelli del
  font: in TRACCIA la barra della T e' staccata dall'asta, la pancia della R e il triangolo delle A
  sono aperti. Nel sistema entrano i tracciati delle sette lettere, non il font:
  `tools/wordmark/wordmark.py` li scrive nel logo completo e, come maschera, in `css/traccia.css`
  (`--tr-wordmark`). Il componente la colora con il colore del testo; il testo del markup
  («traccia») resta, fuori vista, per gli screen reader. In contrasto forzato si ridipinge con
  `CanvasText`, in stampa il colore si tiene. Il PNG della carta intestata si ricava dal logo
  completo. **Il font non sta nel repository**: il file di Servetica (Zenze Media, 2011; marchio
  di Cleanvertising.com) non porta una licenza per l'uso commerciale e permette l'incorporamento
  solo per anteprima e stampa. Prima di usarlo altrove, o di rigenerare la scritta, la licenza va
  chiarita con l'autore.
- **Nomi dei prodotti e delle piattaforme**: i nomi delle piattaforme di proprieta' — **Gepadial,
  Teledial, Lurto, Gedon** — si scrivono come la scritta del marchio: **Servetica Medium, maiuscolo,
  nessun tracking**, disegnati in tracciati, antracite sui fondi chiari e bianchi sul blu
  (`--tr-color-wordmark`, `--tr-color-wordmark-on-brand`). Componente `.tr-productmark` con la
  classe del nome; i file per l'uso fuori dal CSS stanno in `assets/prodotti/`.

  ```html
  <span class="tr-productmark tr-productmark--gepadial">Gepadial</span>
  ```

  | Quando | Quando no |
  |---|---|
  | Dove il nome **e' il titolo** del prodotto: barra dell'applicazione, pagina di accesso, schermata di avvio, copertina di manuali e presentazioni del prodotto, materiali e stand | **Nel testo corrente**: li' il nome resta nel carattere del testo, con l'iniziale maiuscola («i dati di Gepadial…») |
  | Una volta per superficie, nel punto che identifica il prodotto | **Titoli, sottotitoli, interfaccia**: restano in Archivo. Servetica non e' un carattere da titoli: vale solo per i nomi di proprieta' |
  | | Parole che non sono nomi di proprieta' (moduli, funzioni, slogan): mai |

  - **Misura**: si conta sull'altezza delle maiuscole (`--tr-productmark-h`). Tre gradini:
    `--sm` 14px (barra dell'applicazione, menu), base 20px, `--lg` 32px (accesso, avvio),
    `--xl` 56px (copertina, slide, stand). **Minimo 10px**: sotto, i tagli dello stencil spariscono.
  - **Il nome del prodotto non e' il marchio La Traccia**: non sta accanto al chevron nello stesso
    lockup e non lo sostituisce. La firma della cooperativa (`.tr-brandmark`) resta nel piede o in
    coda, come per qualsiasi superficie.
  - **Colore**: solo antracite o bianco. Mai blu: il blu e' del marchio, e un nome blu accanto al
    chevron sembrerebbe parte del logo.
  - **Un prodotto nuovo** si aggiunge all'elenco `PRODUCTS` di `tools/wordmark/wordmark.py` e si
    rilancia lo script: scrive il file in `assets/prodotti/` e la classe `.tr-productmark--<nome>`.
    Serve il file del font, che non sta nel repository (vedi sopra).
- **Logo nello sfondo (watermark)**: la sagoma outline del logo
  (`assets/logo-traccia-outline.svg` — stessi tracciati, senza riempimento, tratto blu logo)
  può essere usata negli sfondi delle brochure e delle pagine delle presentazioni:
  opacità 0.16 sul paper, dietro ai contenuti, tipicamente a sbordo da un angolo pagina,
  `pointer-events: none`. Componente `.tr-watermark` dentro un `.tr-watermark-host`
  (position relative + overflow **clip**, non hidden: hidden creerebbe un contesto di
  scorrimento e spegnerebbe qualunque `position: sticky` all'interno, come la colonna del dato
  del [blocco introduttivo](#blocco-introduttivo)), con varianti di posizione `--top-right` e
  `--bottom-left`.
- **Conchiglia (solo sfondi)**: la conchiglia dell'immagine aziendale, un ventaglio di petali
  fatti di archi annidati (`assets/conchiglia.svg`, componente `.tr-seashell`). E' un **asset
  decorativo e si usa solo negli sfondi**: sta dietro ai contenuti, non porta informazione e
  non firma la pagina. **Non e' un marchio**: non sostituisce il chevron, non sta accanto al
  wordmark, non diventa icona, illustrazione o elemento in primo piano. Il perno sta
  nell'angolo della superficie e il ventaglio si apre verso l'interno; tratto blu logo a
  opacita' 0,4 (`--tr-seashell-opacity`), nello stesso `.tr-watermark-host` del watermark.
  Una per superficie, mai nello stesso angolo del watermark, mai nei documenti formali. Il
  marchio non si specchia, la conchiglia si': `--bottom-left` la ribalta, e due conchiglie
  speculari sono le due valve di una composizione simmetrica. In grande formato (pareti,
  pannelli) puo' essere stampata a tinta piena o con i petali nelle tinte del blu, ma resta
  sfondo: niente testo sopra le sue linee.
  E' ridisegnata da `tools/conchiglia.py` con una regola sola, al posto del disegno a mano che
  aveva qualche difetto (un petalino spurio fra il secondo e il terzo lobo, archi a passo
  irregolare, un groviglio vicino al perno): petali fra raggi a passo quasi costante, ognuno
  lungo 0,875 del precedente; contorno fatto di lobi che partono tangenti a un raggio e
  scendono tangenti al successivo; righe interne copie del contorno scalate dal perno a passo
  lineare, cosi' due archi stanno sempre alla stessa distanza. Il file non si edita a mano: si
  cambia il generatore e lo si rilancia.
- **Tono**: tecnico, sobrio, istituzionale ma moderno.

## Palette

| Token | Hex | Uso |
|---|---|---|
| `brand/500` | `#4194d7` | Blu logo. **Unico accento**: evidenze, numeri, quote, dot, icone |
| `brand/300` | `#8fc0e7` | Linee secondarie |
| `brand/100` | `#d0e4f5` | Tinta pallida decorativa |
| `brand/600` | `#2f7ab8` | Tinta scura, stesso hue: testo piccolo e fondi pieni con testo bianco (4,6:1) |
| `brand/700` | `#266296` | Tinta scura, stesso hue: hover delle superfici piene |
| `surface/tint` | `#e8ecf5` | Solo riempimenti piccoli (cerchietti, silhouette). **Non e' un piano**: le card usano `surface` |
| `border/soft` | `#dde2ee` / `#c9cede` | Filetti e bordi leggeri |
| `ink/900` | `#1b1f2a` | Testo primario, tratti dei disegni tecnici |
| `ink/600` | `#3a4050` | Testo secondario / body |
| `ink/400` | `#565c6b` | Didascalie e metadati |
| `anthracite` | `#383e42` | **Solo il wordmark** TRACCIA (RAL 7016), tramite `--tr-color-wordmark` |
| `paper` | `#f2f4f8` | **Piano 0**: lo sfondo della pagina |
| `surface` | `#ffffff` | **Piano 1**: card e pannelli — vedi [Superfici](#superfici) |
| `state/danger` | `#a53a3a` | **Solo UI software**: errore, campo non valido |
| `state/warning` | `#99631d` | **Solo UI software**: avviso, azione da confermare |
| `state/success` | `#2f6b45` | **Solo UI software**: esito positivo |

**Regola**: mai introdurre altri hue. Per varianti usare oklch mantenendo lo stesso hue del blu logo.
Unica eccezione, e solo nell'interfaccia software: le tre tinte `state/*` per la validazione
dei form e gli esiti di sistema — vedi [Pagine di login](#pagine-di-login-prodotti-software).

## Superfici

**Due piani, non uno.** La **pagina** e' il fondo neutro; i **componenti** che
raccolgono contenuto — card, pannelli — stanno un gradino sopra, in bianco.

| Piano | Token | Cosa ci sta |
|---|---|---|
| 0 · pagina | `paper` `#f2f4f8` | Il fondo su cui si legge |
| 1 · componente | `surface` `#ffffff` | Card, pannelli galleggianti |

Il gradino deve vedersi: `paper` sta a **1,10:1** dal bianco. A 1,03:1, il valore
precedente (`#fbfbfd`), una card spariva sulla maggior parte degli schermi.
`surface/tint` scende insieme e resta un gradino sotto la pagina (1,08:1),
cosi' il cerchietto appoggiato sul paper non perde il proprio disco.

E' cosi' che un gruppo si stacca **senza bordo e senza ombra**: lo separa il
piano su cui poggia. E' la stessa idea dei filetti — separare con il minimo —
applicata alla superficie invece che alla linea.

Lo stesso gradino, in grande, regge la **pagina di accesso**: li' il modulo non
sta in una card ma su mezza pagina di `surface`, accanto al piano di marca. Vedi
[Pagine di login](#pagine-di-login-prodotti-software).

Ne discendono due regole pratiche:

- **Una card non ha bordo.** Se serve un bordo per vederla, vuol dire che non e'
  sul piano giusto.
- **Chi cambia piano lo dichiara ai figli.** La card ridefinisce `--tr-field-bg`
  sul proprio bianco, perche' la tacca dell'etichetta flottante deve ricoprire il
  filetto del campo con il colore della superficie che ha sotto, non con quello
  della pagina. Qualunque contenitore che cambi piano deve fare lo stesso.

Fa eccezione il **pannello del select**, che galleggia sopra il contenuto: li' il
filetto non e' decorazione ma l'unica cosa che ne segna il confine, perche'
bianco su bianco non si staccherebbe.

**Sopra una foto.** Quando il contenuto deve staccarsi da un'immagine — il
pannello che sale sopra l'hero di una pagina — il piano 1 e' **l'unico modo
lecito** di farlo: un blocco bianco (`.tr-panel`), che con `--over` risale di
`--tr-space-8` sopra l'hero che lo precede. Non un'ombra, che simulerebbe una
profondita' che il sistema non ha, e non un bordo. Il pannello ridefinisce
`--tr-field-bg` come la card, perche' ha cambiato piano. Vedi
[Blocco introduttivo](#blocco-introduttivo).

### Chiaro e scuro

**I valori qui sopra sono quelli della modalita' chiara**, l'unica oggi definita.
Il rapporto fra i piani e' pero' indipendente dal tema: il componente sta sempre
**un gradino piu' vicino alla luce** della pagina che lo ospita. In una modalita'
scura le tinte si invertono — la pagina scende al fondo piu' scuro e i componenti
salgono — e restano validi struttura, filetti e gerarchia. La palette scura non
e' ancora definita: quando servira', va ricavata da questo rapporto, non
scegliendo colori nuovi.

## Tipografia

- **Display/UI — Archivo (400–800)**: titoli in maiuscolo, weight 800, tracking −0.015em,
  line-height 1.04–1.15; la parola chiave finale in blu logo (markup: `<em>` dentro `.tr-h1/.tr-h2`).
- **Tecnico/etichette — IBM Plex Mono (400–600)**: sempre maiuscolo, tracking 0.06–0.3em, per
  eyebrow/kicker, numerazioni, quote, specifiche, contatti, metadati.
- **Body — Archivo 400**: 12–14px stampa / 14–16px UI / 24–30px slide, line-height 1.5–1.65, ink/600.
- **Wordmark — Servetica Medium, in tracciati**: solo la scritta TRACCIA accanto al marchio,
  disegnata (vedi Brand). Non e' un carattere del sistema e non si compone: titoli, corpo e
  interfaccia restano in Archivo. Space Grotesk 700 (`--tr-font-wordmark` e i token collegati)
  resta solo per le grafiche dello stand SIN 2026, che portano il wordmark precedente «traccia».
  Lo stesso vale per i nomi dei prodotti (`.tr-productmark`, vedi Brand): disegnati, mai composti.
- **Slide 16:9 (1920×1080)**: mai testo sotto 17px; titoli 60–92px.

### Dove stanno i font

Il CDN non e' l'unica destinazione, ed e' il punto in cui il sistema si era
fermato troppo presto.

```html
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&family=IBM+Plex+Mono:wght@400;600&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
```

Quel `<link>` va benissimo per il sito e per tutto cio' che vive in rete. Non va
per un prodotto che gira **offline**, in rete chiusa, o che promette
esplicitamente di non uscire dalla macchina: li' e' una richiesta di rete al
caricamento, e senza connessione i font non arrivano affatto. La pagina ripiega
su `system-ui`, e due prodotti della stessa famiglia finiscono con due
tipografie diverse — che e' esattamente cio' che un design system esiste per
impedire.

I file stanno quindi anche nel repository, e si caricano cosi':

```html
<link rel="stylesheet" href="css/traccia-fonts.css">
<link rel="stylesheet" href="tokens/tokens.css">
```

`traccia-fonts.css` va **prima** dei token e dei componenti, e contiene quattro
`@font-face` pronte:

```css
@font-face {
  font-family: "Archivo";
  font-style: normal;
  font-weight: 400 800;          /* variabile: un file copre i tre pesi */
  font-stretch: 100%;
  font-display: swap;
  src: url("../assets/fonts/archivo-latin-var.woff2") format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA,
    U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193,
    U+2212, U+2215, U+FEFF, U+FFFD;
}
/* + IBM Plex Mono 400 e 600 e Space Grotesk 700 (solo stand SIN 2026), stessa unicode-range */
```

| Superficie | Font |
|---|---|
| Sito, landing, materiali in rete | CDN |
| Prodotto software installato, rete chiusa, uso offline | `css/traccia-fonts.css` |
| Firma email | nessuno dei due: `Archivo, 'Helvetica Neue', Helvetica, Arial` in linea |

**Il sottoinsieme e' il latino, e basta.** Per l'italiano copre tutto — accenti
e caporali compresi — e tiene i quattro file a **76,4 KB** complessivi:

| File | Peso |
|---|---|
| `archivo-latin-var.woff2` | 34,1 KB |
| `ibm-plex-mono-latin-400.woff2` | 14,4 KB |
| `ibm-plex-mono-latin-600.woff2` | 15,3 KB |
| `space-grotesk-latin-700.woff2` (solo stand SIN 2026) | 12,5 KB |

Archivo e' variabile: **un file solo copre l'arco 400–800**, quindi i tre pesi
del sistema non costano tre richieste, e `font-weight` si scrive come sempre.
Chi deve comporre in vietnamita o in cirillico scarica da Google Fonts anche
quei sottoinsiemi e aggiunge le `@font-face` con la loro `unicode-range`: il
meccanismo non cambia.

**Licenza.** Tutti e tre i caratteri sono **SIL Open Font License 1.1**, quindi
ridistribuibili — e' il motivo per cui possono stare qui dentro. Il testo
integrale e' in `assets/fonts/OFL-Archivo.txt`,
`assets/fonts/OFL-IBMPlexMono.txt` e `assets/fonts/OFL-SpaceGrotesk.txt`, e
**va tenuto insieme ai file**, anche nelle copie del sistema che finiscono dentro
un prodotto: la licenza lo richiede, e costa 13 KB.

Il [sito](#il-sito) e le pagine in `examples/` usano la via locale, non il CDN: la
vetrina di un sistema che serve prodotti offline deve reggere senza rete, e
verificarlo e' piu' facile se e' il caso normale.

### Dove finisce il maiuscolo

Il maiuscolo e' una voce, non una decorazione, e ne ha due sole:

1. **La voce mono** — eyebrow, etichette di campo, chip, comandi, tabs, quote,
   contatti. Dice "questo lo scrive il programma": e' un'etichetta che l'occhio
   scorre per orientarsi, non una frase che legge.
2. **I titoli display** `.tr-h1/.tr-h2/.tr-h3`, che aprono una sezione e si
   leggono una volta sola, in grande.

**Fuori di li' si scrive in frase.** Il maiuscolo toglie ascendenti e
discendenti, cioe' la sagoma con cui riconosciamo una parola senza compitarla;
su un'etichetta breve e' un prezzo che si paga volentieri, su un contenuto no.
In particolare il **titolo di una card sta in frase**: e' contenuto — il nome di
un centro, di una misura — spesso e' un nome proprio, e si rilegge decine di
volte al giorno.

Vale anche per gli elenchi. **`.tr-dotlist` e' l'elenco tecnico**: voci brevi —
fino a quattro o cinque parole — specifiche, contatti, campi, in mono maiuscolo
con il dot davanti. Tre voci come «software per la rilevazione automatica delle
presenze del personale e il controllo accessi» in mono maiuscolo con tracking
sono illeggibili: quello e' un contenuto, e va nell'**elenco in frase**
`.tr-list` — sans, corpo del body, dot piccolo allineato alla prima riga. Se una
voce non sta su una riga di mono senza andare a capo, non e' una specifica, e'
una frase.

### Misura e colonne di testo

Ogni classe puo' essere «a norma» e il blocco uscire male lo stesso, perche' il
difetto non e' nel CSS ma in come il testo occupa lo spazio. Queste sono le
regole che il sistema non diceva.

**La misura del testo corrente.** Quante battute stanno su una riga:

| Testo | Misura | Token |
|---|---|---|
| Body (`.tr-body`) | 56–66ch, di default **62ch** | `--tr-measure-body` |
| Prosa in colonna (paragrafi impilati) | **66ch**, il massimo | `--tr-measure-prose` |
| Lead | 52–60ch, di default **60ch** | `--tr-measure-lead` |
| Riga di descrizione sotto il titolo di una voce | **56ch** | `--tr-measure-short` |
| Titolo display come titolo di blocco (`.tr-h2`/`.tr-h3`) | 20–26ch, di default **22ch** | `--tr-measure-title` |

Il `62ch` di `.tr-body` **e' un massimo, non un'eccezione da togliere** con
`max-width: none`: un paragrafo piu' largo si legge peggio, non «riempie meglio»
la pagina. Anche i titoli display hanno una misura: un titolo a tutta larghezza
su due righe lunghe perde la parola chiave finale, che e' proprio quella in blu.

**Un testo lungo non sta mai da solo in un contenitore largo.** O si affianca a
una colonna di servizio — un dato, un sommario, un elenco — o si spezza in piu'
paragrafi di pari misura, uno sotto l'altro. Due paragrafi di larghezza diversa
in sequenza, uno pieno e uno a 62ch, sono l'errore da cui nasce questa sezione.
Regola pratica: **sopra ~800px di larghezza disponibile un blocco di sola prosa
va nel pattern a due colonne** del [blocco introduttivo](#blocco-introduttivo).

**La distanza dopo l'eyebrow.** L'eyebrow apre un blocco, e cio' che apre non
gli sta incollato: `--tr-space-after-eyebrow` (= `--tr-space-4`) prima del
testo, `--tr-space-5` prima di un titolo o di una cifra. Lo fa la regola
`.tr-eyebrow + *`, un margine sul fratello che segue: in flusso normale
collassa con un eventuale margine inferiore gia' scritto sull'eyebrow, quindi
non si somma. Non serve piu' scriverlo a mano.

**Il titolo sta tra eyebrow e testo.** Quando un blocco ha un titolo, l'ordine
e' eyebrow, titolo, lead: il titolo e' un `.tr-h2` o `.tr-h3` alla misura di
titolo, con la parola chiave finale in `<em>`.

## Linguaggio geometrico

- **Layout aperti**: niente box, niente sfondi colorati dietro i contenuti, niente bordi-contenitore.
  La struttura la danno filetti sottili, spaziatura e allineamenti a griglia.
- **Linee stondate** (radius 99px): filetti orizzontali 1–2px `border/soft` (`.tr-rule`);
  segmenti verticali 2px in brand — pieni sopra il contenuto, tinta chiara sotto (`.tr-vseg`).
- **Tratti d'accento** ~64×3px stondati sopra i titoli di sezione (`.tr-accent-dash`),
  al posto di bordi a larghezza piena.
- **A schermo le superfici sono a spigolo vivo**: card, pannelli, campi e azioni non
  hanno raggio. Lo governa un token solo, `--tr-radius-ui`, per poterlo cambiare in un
  punto solo.
- **Pillole** (radius 999px) per chip, dot e cerchietti: la pillola e' una forma a se',
  non un angolo smussato, e resta.
- **Angoli smussati 16–26px** restano dove sono nati, cioe' nella stampa: cornici foto
  e materiali A4.
- **Cerchietti numerati** 24–52px (`.tr-circle`): tinta + cifra mono blu, solo bordo blu
  (`--outline`) o pieno blu (`--solid`).
- **Dot bullet**: pallino pieno blu 6–13px + voce mono (`.tr-dot`, `.tr-dotlist`).
- **Triangoli/chevron** solo come richiamo del logo, con parsimonia.
- **Foto**: render/scontornati PNG fluttuano sul fondo pagina (`.tr-photo-float`,
  object-fit contain); le foto ambientate stanno in cornice arrotondata 22–36px con bordo
  1px `border/soft` e padding 7–14px (`.tr-photo-frame`).

### Nessun valore letterale dove esiste un token

Il commento in cima a `tokens.css` dice che tenere lo spigolo «in un token solo
permette di cambiarlo in un punto solo», e per un po' il sistema si e'
contraddetto da solo: `.tr-notice` e `.tr-tab` scrivevano `border-radius: 0`
come numero, il pallino e i cerchietti scrivevano `50%` invece della pillola, e
quattro componenti scrivevano `#ffffff` a mano. Sono token che avrebbero
smesso di funzionare al primo cambio: chi avesse portato `--tr-radius-ui` a
2px si sarebbe ritrovato due componenti rimasti a zero, senza capire perche'.

La regola non e' pero' «sostituire ogni numero che coincide con un token».
**Un token e' un valore con un significato**, e quando i due non coincidono si
lascia il numero:

| Letterale | Token con lo stesso valore | Si sostituisce? |
|---|---|---|
| `border-radius: 50%` sul dot | `--tr-radius-pill` — «chip, dot e cerchietti» | **Sì**: e' proprio quel ruolo |
| `color: #ffffff` sul cerchietto pieno | `--tr-ink-on-solid` | **Sì**: e' inchiostro su superficie piena |
| `font-size: 13px` su `.tr-step__sub` | `--tr-text-mono` (13px) | **No**: quel testo non e' mono |
| `font-size: 13px` sulla firma del documento | `--tr-doc-text` (13px) | **Sì**: e' il corpo del documento |

Sostituire per coincidenza numerica e' peggio del letterale che si voleva
togliere: lega due cose che non hanno ragione di muoversi insieme, e il giorno
in cui il mono cambia misura si sposta anche un sottotitolo che col mono non
c'entrava niente.

## Movimento

Il sistema aveva due token di movimento, `--tr-motion-fast` e
`--tr-motion-ease`, e servivano alle transizioni di interfaccia: il filetto
che cresce sotto un'azione, l'etichetta che sale. Il movimento **di pagina** e'
un'altra cosa, e ha regole sue.

- **Un elemento solo per pagina**, ed e' **l'immagine dell'hero**. Mai il testo
  corrente, mai le tabelle, mai piu' di un hero.
- **Fattori**: lo sfondo scorre a **0,4** della pagina, il testo dell'hero a
  **0,25** e intanto sfuma. Stanno nei token `--tr-parallax-bg` e
  `--tr-parallax-content`, e `js/tr-parallax.js` li legge da CSS con
  `getComputedStyle`: si tarano li', non nel codice.
- **Come si calcola**: in `requestAnimationFrame`, un frame per volta, con
  listener `passive`; e solo finche' l'hero e' in vista — fuori dalla vista il
  listener non e' nemmeno registrato.
- **`prefers-reduced-motion: reduce` spegne tutto**, due volte: in CSS
  (`transform: none !important` su sfondo e contenuto) e in JS (il listener
  non viene registrato, e se la preferenza cambia a pagina aperta si rimuove e
  gli stili in linea si ripuliscono).
- **Lo sfondo e' un livello a parte**, piu' alto del riquadro del **22%** sopra
  e sotto (`--tr-parallax-bleed`, applicato a `top` e `bottom`), con
  `will-change: transform`; l'hero ha `overflow: hidden` e
  `isolation: isolate`. Con il fattore a 0,4 lo sbordo e' esattamente quanto
  serve perche' il bordo della foto non si scopra mai finche' l'hero e' in vista.
- **Il velo** sopra la foto e' `ink/900` con alpha (`--tr-hero-overlay`, via
  `color-mix`), non un colore nuovo: il testo sopra e' `ink/on-solid`.

```html
<section class="tr-hero" data-tr-parallax="hero">
  <div class="tr-hero__bg" data-tr-parallax="bg" style="background-image:url(…)"></div>
  <div class="tr-hero__overlay"></div>
  <div class="tr-hero__content" data-tr-parallax="content">
    <span class="tr-mono tr-mono--wide">Referenze</span>
    <h1 class="tr-h1">Dove lavora <em>La Traccia</em></h1>
  </div>
</section>
<script src="js/tr-parallax.js"></script>
<script>TrParallax.enhanceAll();</script>
```

Senza lo script, o con la preferenza attiva, l'hero e' semplicemente fermo: e'
uno stato lecito, non un degrado.

## Icone

Il sistema riservava lo spazio all'icona da prima di averne una. Il campo ha un
prefisso e un suffisso, l'avviso ha un riquadro da 20px, l'azione ha perfino una
regola di movimento sull'icona in coda. Mancava il segno: chi costruiva un
prodotto se lo procurava altrove, e il sistema perdeva il controllo sul disegno
piu' ripetuto dell'interfaccia — quello che l'utente vede cento volte al giorno.

### Griglia e tratto

`viewBox 24`, tratto `2`, estremita' e giunzioni tonde, nessun riempimento.

Il tratto e' la sola misura che conta davvero, e non e' arbitraria: l'icona vive
appaiata all'etichetta di un'azione, che e' Archivo semibold a 13px. Sotto i 2px
il disegno sbiadisce accanto alla parola; sopra, diventa piu' nero della parola
stessa e l'occhio legge prima il simbolo del comando. Le estremita' tonde sono
l'unico punto in cui il sistema smussa un angolo dentro l'interfaccia, ed e'
coerente: `--tr-radius-ui` governa le **superfici**, non i tratti — e i tratti,
dal filetto stondato in poi, sono sempre stati tondi.

### Le tre misure

| Token | Valore | Dove |
|---|---|---|
| `--tr-icon-sm` | 14px | `.tr-btn--sm`, righe di tabella |
| `--tr-icon-md` | 16px | misura corrente: azione, campo, elenco |
| `--tr-icon-lg` | 20px | `.tr-btn--lg`, comando a sola icona, riquadro dell'avviso |

Sono agganciate alle altezze delle azioni che gia' esistevano
(`--tr-btn-h-sm` 32, `--tr-btn-h` 42, `--tr-btn-h-lg` 48), e dentro un pulsante
non vanno dichiarate: e' il pulsante a imporre la misura all'icona.

### La consegna: mascheratura, non markup

Le strade erano due — uno sprite `<symbol>` + `<use>`, oppure un registro di
custom property con `mask-image` e `background: currentColor`. Il sistema ha
scelto la seconda, e la ragione non e' il peso del file (5,8 KB, comunque
trascurabile in entrambi i casi): e' il controllo.

**Se l'icona e' un valore CSS, la variante se la porta dietro.** Un
`.tr-notice--danger` arriva col proprio triangolo perche' la variante imposta
`--tr-notice-icon`, e nessuno puo' accoppiare il segno d'allarme a un messaggio
di conferma. Con uno sprite quel disallineamento resta sempre a un copia-incolla
di distanza, perche' li' il segno lo sceglie chi scrive il markup e il componente
non ha modo di correggerlo. Un sistema che si limita a *sperare* che il markup
sia coerente non sta governando niente.

Il prezzo si paga in `forced-colors: active`, dove il sistema operativo
sostituisce `background-color` e un'icona mascherata sparirebbe. Si ripaga in
fondo a `traccia-icons.css` ridipingendola con un colore di sistema
(`CanvasText`, `ButtonText` dentro le azioni), che non viene sostituito: resta
la forma e si perde il colore semantico — che in quella modalita' non era
comunque un canale disponibile.

Gli stessi disegni stanno in `assets/icons/*.svg` con `stroke="currentColor"`,
per i posti dove il CSS non arriva: la firma email, un allegato, un SVG composto
a mano.

### Uso

```html
<!-- decorativa: accompagna un'etichetta che dice gia' tutto.
     L'etichetta va in un elemento suo, vedi sotto. -->
<button class="tr-btn tr-btn--primary" type="button">
  <span class="tr-icon tr-icon--download" aria-hidden="true"></span>
  <span>Scarica il referto</span>
</button>

<!-- icona in coda: accompagna il gesto e all'hover scivola di 3px -->
<button class="tr-btn tr-btn--secondary" type="button">
  <span>Apri il registro</span>
  <span class="tr-icon tr-icon--arrow-right" aria-hidden="true"></span>
</button>

<!-- unico contenuto del comando: senza aria-label il pulsante non ha nome -->
<button class="tr-btn tr-btn--icon" type="button" aria-label="Elimina la voce">
  <span class="tr-icon tr-icon--trash" aria-hidden="true"></span>
</button>

<!-- dentro un campo: il modificatore riserva lo spazio e sposta l'etichetta -->
<label class="tr-field tr-field--with-prefix">
  <span class="tr-field__prefix"><span class="tr-icon tr-icon--search" aria-hidden="true"></span></span>
  <input class="tr-field__control" id="q" type="search" placeholder="Cerca">
  <span class="tr-field__label">Ricerca</span>
</label>
```

**L'etichetta dell'azione va in un elemento suo.** Il sistema muove l'icona in
coda e tiene ferma quella in testa, ma con l'etichetta scritta come nodo di
testo nudo — `Apri il registro<span class="tr-icon">` — l'icona risulta insieme
primo e **ultimo** figlio, perche' `:first-child` conta gli elementi e non il
testo. La regola non scatta, e non esiste selettore che possa distinguere la
testa dalla coda. Un `<span>` attorno all'etichetta costa una riga e fa
funzionare il sistema; vale anche per le icone scritte come `<svg>`.

**Accessibilita'.** Quando l'icona accompagna un'etichetta e' decorazione e va
`aria-hidden="true"`: annunciarla due volte non aiuta nessuno. Quando e' l'unico
contenuto di un comando, il comando ha bisogno di un `aria-label`, altrimenti
per una tecnologia assistiva quel pulsante non ha nome.

**Il set.** `info`, `alert`, `check`, `close`, `lock`, `unlock`, `download`,
`upload`, `copy`, `file`, `folder`, `save`, `tag`, `sliders`, `search`,
`arrow-right`, `chevron-down`, `external-link`, `trash`, `edit`, `plus`,
`minus`. Sono ventidue perche' sono quelle che un prodotto usa davvero; il
registro si allunga aggiungendo una riga a `:root` e la sua utility, con lo
stesso `viewBox` e lo stesso tratto. Un'icona disegnata su un'altra griglia si
riconosce a colpo d'occhio, ed e' il modo piu' rapido per far sembrare
disordinata un'interfaccia ordinata.

## Componenti

| # | Componente | Classe |
|---|---|---|
| 1 | Header di pagina | `.tr-header` + `.tr-brandmark` |
| 2 | Eyebrow / kicker (con variante nota a destra) | `.tr-eyebrow` |
| 3 | Chip / pill | `.tr-chip` |
| 4 | Voce elenco numerata | `.tr-numbered` |
| 5 | Step di processo (riga da 4, linea `brand/300`) | `.tr-steps.tr-steps--linked` > `.tr-step` |
| 6 | Riga specifiche / elenco tecnico | `.tr-specs`, `.tr-dotlist` |
| 7 | Tabella dati (nota unità in basso a destra) | `.tr-datatable` |
| 8 | Disegno tecnico quotato (convenzioni SVG) | `.tr-drawing` (`.silhouette`, `.quota`, `.quota-label`) |
| 9 | Footer (riga certificazioni solo sulle superfici pubbliche) | `.tr-footer` + `.tr-footer__certs` |
| 10 | Pagina di login a due meta' (co-branding con il cliente) | `.tr-login--split` + `__brand` / `__form` |
| 11 | H1/H2 con parola chiave blu | `.tr-h1`, `.tr-h2` + `<em>` |
| 12 | Campo con etichetta flottante | `.tr-field` + `__control` / `__label` |
| 13 | Select con listbox | `.tr-select` + `js/tr-select.js` |
| 14 | Card | `.tr-card` + `__head` / `__title` / `__foot` |
| 15 | Azione | `.tr-btn` + `--primary` / `--secondary` / `--neutral` / `--quiet` / `--danger` |
| 16 | Spinner di caricamento | `.tr-spinner` + `__wipe` / `__track` / `__seq` / `__ring` |
| 17 | Foglio e piede del documento formale | `.tr-doc` + `.tr-doc-footer` — vedi [Documenti formali](#documenti-formali) |
| 18 | Icona | `.tr-icon` + `.tr-icon--<nome>` — vedi [Icone](#icone) |
| 19 | Interruttore | `.tr-switch` (+ `.tr-switch-row`) — vedi [Interruttore](#interruttore) |
| 20 | Messaggio transitorio | `.tr-toast` + `.tr-toast-region` — vedi [Messaggio transitorio](#messaggio-transitorio) |
| 21 | Marcatura di categoria e legenda | `.tr-cat` / `.tr-cat-key` — vedi [Scala categoriale](#scala-categoriale) |
| 22 | Blocco introduttivo (dato + testo), pannello e hero | `.tr-intro` + `__aside` / `__main`, `.tr-panel` (+ `--over`), `.tr-hero` + `js/tr-parallax.js` — vedi [Blocco introduttivo](#blocco-introduttivo) |
| 23 | Elenco in frase e linee di prodotto | `.tr-list`, `.tr-numbered-list` > `.tr-numbered` |
| 24 | Cifra in evidenza e riga di dati | `.tr-figure` + `__number` / `__label`, `.tr-facts` |
| 25 | Cronologia (verticale e in riga) | `.tr-timeline` (+ `--row`) > `.tr-timeline__event` — vedi [Cronologia e cronoprogramma](#cronologia-e-cronoprogramma) |
| 26 | Cronoprogramma (Gantt) | `.tr-gantt` + `__row` / `__lane` / `__bar` (+ `--summary` / `--milestone`), `.tr-gantt__now` — vedi [Cronologia e cronoprogramma](#cronologia-e-cronoprogramma) |

Tutti i componenti sono mostrati, con il codice da copiare, nel [sito](#il-sito).

### Footer e certificazioni

Il footer sta **sempre in fondo alla pagina**, anche quando il contenuto non la
riempie: un footer a mezz'aria sotto una pagina corta sembra un errore di
caricamento, e la riga certificazioni deve chiudere la pagina, non fluttuarci
dentro. Si ottiene con `.tr-shell` sul contenitore e `.tr-shell__body` sul
corpo — il corpo si prende lo spazio che avanza e il footer scende. Vale sia
quando a scorrere e' la pagina, sia quando a scorrere e' un pannello interno.

```html
<main class="tr-shell">
  <div class="tr-shell__body"><!-- contenuto --></div>
  <footer class="tr-footer">…</footer>
</main>
```


La riga certificazioni (`.tr-footer__certs`) e' composta da etichetta
`CERTIFICAZIONI` in mono blu (tracking 0.14em), elenco in mono grigio
`ISO 9001:2015 · ISO 13485:2016 · ISO/IEC 27001:2022 · UNI PdR 125 · UNI EN ISO 14001:2015 · UNI ISO 37001:2025 · PASS 24000:2022`, filetto stondato
`border/soft` che riempie la riga e badge `assets/certificazioni.png`
(IMQ Certified + SI Cert, altezza ~30px).

**Dove va e dove non va.** Le certificazioni sono una credenziale: servono a chi
non sa ancora con chi ha a che fare. Stanno quindi sulle **superfici pubbliche**
— sito, brochure, pagina di accesso — e si fermano sulla soglia.

**Dentro l'applicazione la riga si omette.** Chi e' entrato l'ha gia' letta, e
ripeterla in calce a ogni schermata non aggiunge fiducia: la consuma. Una
credenziale ripetuta trenta volte al giorno smette di essere letta come una
credenziale e diventa rumore in fondo allo schermo, per giunta nel punto dove
servirebbe silenzio. Dentro resta il footer nudo: firma del fornitore a
sinistra, contatto e riferimento del prodotto a destra.

| Superficie | Riga certificazioni |
|---|---|
| Sito, brochure, slide | Sì |
| Pagina di accesso | Sì — e' ancora la soglia |
| Qualunque schermata dopo l'accesso | **No** |

### Convenzioni disegno tecnico

Silhouette con tratto `ink/900` 2–2.5px e riempimento `surface/tint`, angoli reali del prodotto.
Linee di quota blu 1.5–3px con tacche alle estremità; valore in mono blu con **virgola decimale
italiana** (es. `1.580,0`).

## Pagine di login (prodotti software)

Le pagine di accesso ai prodotti sono l'unico punto in cui il sistema incontra
il marchio di un **cliente**. Hanno **una forma sola, a due meta'**
(`.tr-login--split`): a sinistra il piano di marca, a destra il modulo. Valgono
le regole generali — niente card, niente ombre, niente gradienti — piu' le
seguenti.

### Le due meta'

| Meta' | Classe | Piano | Cosa ci sta |
|---|---|---|---|
| Marca | `.tr-login__brand` | `brand/600` pieno, testo bianco | Il cliente in testa, l'edizione in mono, il nome del prodotto come titolo con il tratto d'accento, una riga che dice a cosa serve; in fondo la nota di accesso riservato. A sbordo dall'angolo, la sagoma outline in bianco. |
| Modulo | `.tr-login__form` | `surface` | La colonna del form (`.tr-login__panel`, 420px) al centro; il footer La Traccia in fondo alla colonna. |

Le quote sono **5 a 7** (`--tr-login-brand-fr`, `--tr-login-form-fr`): la meta'
dove si lavora e' la piu' larga. Sotto i 720px le due meta' si impilano — la
fascia di marca in alto, corta e senza la nota; il modulo sotto.

**Perche' il modulo sta sul bianco.** I campi sono a filetto e a fondo
trasparente. Appoggiati sul paper — e peggio nei prodotti che lo scuriscono per
contrasto — filetto, etichetta e segnaposto perdono lo stacco, e la pagina che
deve leggersi meglio di tutte diventa quella che si legge peggio. La colonna
aperta sul paper, che era la forma precedente, per questo non si usa piu'. Non
e' una card: e' mezza pagina che cambia piano (vedi [Superfici](#superfici)), e
come ogni contenitore che cambia piano ridefinisce `--tr-field-bg`.

**Perche' `brand/600` e non il blu logo.** `#4194d7` non regge il testo bianco
(2,9:1); `brand/600` si' (4,6:1). Sulla meta' di marca **tutto il testo e'
bianco pieno**: un bianco attenuato scende sotto 4,5:1. La gerarchia la fanno il
corpo e il carattere — mono per le voci, Archivo display per il nome — non
l'opacita'.

**Il nome del prodotto e' il titolo della pagina** (`.tr-login__product`, un
`<h1>`): Archivo display maiuscolo a `--tr-text-login-product`
(`clamp(48px, 7.2vw, 104px)`), con sotto il tratto d'accento bianco. Un prodotto
di proprieta' (Gepadial, Teledial, Lurto, Gedon) vi porta il proprio nome
disegnato — `.tr-productmark` dentro `.tr-login__product`, bianco sul blu. Il
titolo del modulo scende di conseguenza a `<h2>`.

Le due meta' sono due piani affiancati, e basta: niente sfumatura fra l'una e
l'altra, niente ombra sul bordo, niente fotografia sotto il blu.

### Co-branding: un solo marchio per lockup

| Posizione | Marchio | Note |
|---|---|---|
| Meta' di marca, in testa | **Cliente** (`.tr-login__client`) | La pagina e' il suo prodotto: il suo nome in mono, oppure il suo marchio in negativo, sta in alto a sinistra. |
| Meta' di marca, sfondo | La Traccia, sagoma outline (`.tr-watermark--on-brand`) | Bianca, opacita' 0,16, a sbordo dall'angolo in basso a destra (`--bottom-right`). E' la presenza di marchio "ambientale". |
| Meta' del modulo, sfondo | Conchiglia (`.tr-seashell`) | Opzionale, solo decorazione, mai sulla meta' di marca. Non e' un marchio: non conta nella regola "un solo marchio per lockup". |
| Footer, in fondo alla meta' del modulo | La Traccia (`.tr-footer` + `.tr-brandmark`) | Firma del fornitore. La riga certificazioni solo sulle superfici pubbliche, non dentro l'applicazione; nella mezza colonna l'elenco scende sotto etichetta e badge. |

**Mai i due marchi affiancati nello stesso lockup**: un logo cliente accanto al
chevron La Traccia produce un blocco confuso e sposta l'identita' della pagina.
La gerarchia e' sempre cliente in testa, La Traccia in calce.

Il logo del cliente **non si ricolora, non si ridisegna e non si mette dentro un
riquadro**. Sul blu sta solo **in negativo**, se il cliente ne fornisce la
versione, alla sua altezza nominale (`--tr-client-logo-h`, 40px; 32px sotto i
720px); altrimenti lo sostituisce il nome in mono. Un marchio a colori non si
appoggia sul blu, non si sbianca con un filtro e non si salva con una pastiglia
bianca dietro: il filtro di `.tr-watermark--on-brand` vale per la sagoma del
fornitore, e solo per quella. Se il file del cliente ha un margine trasparente
proprio, va ritagliato prima di essere usato, non compensato con il padding.

### Struttura

```html
<body class="tr-login tr-login--split">
  <aside class="tr-login__brand">
    <img class="tr-watermark tr-watermark--bottom-right tr-watermark--on-brand"
         src="assets/logo-traccia-outline.svg" alt="" aria-hidden="true">

    <p class="tr-login__client">Nome cliente</p>

    <div>
      <p class="tr-login__edition">Edizione</p>
      <h1 class="tr-login__product">Nome prodotto</h1>
      <p class="tr-login__claim">A cosa serve, in una riga.</p>
    </div>

    <p class="tr-login__note">Accesso riservato al personale autorizzato</p>
  </aside>

  <div class="tr-login__form">
    <main class="tr-login__main">
      <div class="tr-login__panel">
        <div class="tr-eyebrow"><span class="tr-eyebrow__label">Accesso</span><span class="tr-eyebrow__line"></span></div>
        <h2 class="tr-h2">Accedi al <em>registro</em></h2>
        <!-- .tr-field / .tr-btn -->
      </div>
    </main>

    <div class="tr-login__footer"><footer class="tr-footer">...</footer></div>
  </div>
</body>
```

Per un prodotto di proprieta' il titolo e'
`<h1 class="tr-login__product"><span class="tr-productmark tr-productmark--gepadial">Gepadial</span></h1>`.

Ogni passo del flusso — credenziali, secondo fattore, configurazione 2FA,
cambio password obbligatorio, recupero credenziali — usa la **stessa meta' di
marca** e la **stessa intestazione** del modulo: eyebrow mono con filetto,
titolo `.tr-h2` con la parola chiave in blu, testo di servizio in body. Cambia
il contenuto del modulo, non la pagina.

`.tr-login__header` e `.tr-clientmark` in testata appartengono alla forma
precedente (colonna aperta sul paper): le regole restano nel CSS per le pagine
non ancora migrate, le nuove non le usano.

### Controlli

La pagina di login introduce i tre controlli di interfaccia del sistema, riusabili
ovunque nella UI software:

| Componente | Classe | Nota |
|---|---|---|
| Campo | `.tr-field` + `__control` / `__label` / `__prefix` / `__suffix` / `__assist` | Etichetta flottante, fondo trasparente, filetto 1px che vira al blu sul focus. Vedi sotto. |
| Azione | `.tr-btn` + `--primary` / `--secondary` / `--quiet` / `--block` | Pillola 999px con etichetta mono maiuscola, come la chip. |
| Avviso in linea | `.tr-notice` + `--danger` / `--warning` / `--success` | Filetto verticale colorato: il sistema non ammette pannelli con sfondo colorato dietro ai contenuti. |

### Stati di validazione

`--tr-state-danger` / `--tr-state-warning` / `--tr-state-success` sono l'**unica
eccezione ammessa alla regola del singolo hue**, e valgono solo per
l'interfaccia software: validazione dei form ed esiti di sistema. Sono tinte
desaturate, scelte per convivere con il blu logo senza competere con esso. Su
brochure, slide e materiale stampato non si usano.

### Contrasto

Il blu logo `#4194d7` non regge il testo bianco (2,9:1). Per le superfici piene
con testo bianco e per il testo piccolo in blu si usano le tinte scure dello
stesso hue: `--tr-brand-600` (`#2f7ab8`, 4,6:1 su bianco) e `--tr-brand-700`
per l'hover. `#4194d7` resta per elementi non testuali — dot, filetti, icone —
e per il testo grande in grassetto.

## Campo: etichetta flottante

L'etichetta parte **dentro** il campo, al posto del placeholder, e sale sul filetto
superiore quando il campo riceve il focus o contiene un valore. E' la transizione
che ci si aspetta da un form moderno; qui e' resa nel linguaggio del sistema —
etichetta mono maiuscola, filetto al posto della cornice piena, un solo accento.

### Il comportamento e' in CSS puro

Nessun JavaScript, nessuno stato di componente: **lo stesso markup vale identico in
HTML, React/Next, Angular, Vue, Svelte**. Il meccanismo si regge su tre cose sole:

1. **l'ordine nel DOM**: il controllo viene **prima**, l'etichetta **dopo**
   (il CSS le raggiunge con il combinatore `+`);
2. **`:placeholder-shown`**: il controllo deve quindi avere **sempre** un
   placeholder — se non c'e' niente di utile da mostrare, `placeholder=" "`;
3. **`:focus`**.

Il legame etichetta/controllo resta quello standard (`for` / `id`), quindi
l'ordine invertito non cambia nulla per gli screen reader.

Si animano solo `transform` e `color`: nessun reflow, nessuno sfarfallio, e sotto
`prefers-reduced-motion: reduce` l'etichetta raggiunge lo stesso stato finale
senza corsa.

### Struttura

```html
<div class="tr-field tr-field--with-prefix">
  <input class="tr-field__control" id="email" type="email" placeholder="nome@esempio.it">
  <label class="tr-field__label" for="email">Email <span class="tr-field__required">*</span></label>
  <span class="tr-field__prefix"><!-- icona --></span>
  <div class="tr-field__assist">
    <p class="tr-field__hint">Nota di servizio</p>
  </div>
</div>
```

### Regole

- **Il placeholder resta invisibile** finche' l'etichetta occupa il suo posto:
  compare solo a etichetta salita. Cosi' i due testi non si sovrappongono mai e
  il placeholder puo' tornare a fare il suo mestiere — mostrare un **esempio di
  formato** (`nome@esempio.it`, `1.580,0`), non ripetere l'etichetta.
- **La riga di servizio ha altezza riservata** anche da vuota: la comparsa di un
  errore non deve far saltare il layout del form.
- **Al focus il filetto vira al blu** e raddoppia otticamente con un anello da 1px.
  Non e' un'ombra decorativa: e' l'anello di focus, e serve a non far scattare il
  layout di 1px come farebbe un bordo piu' spesso.
- **La tacca dell'etichetta** salita ricopre il filetto con `--tr-field-bg`, che
  vale `paper`. Se il campo poggia su una superficie diversa, ridefinisci quella
  variabile sul contenitore: `.mia-superficie { --tr-field-bg: #fff; }`.
- **Un solo accento**: il blu segnala il focus, il rosso di stato segnala l'errore.
  Niente altri colori dentro il campo.

### Compilazione automatica del browser

Quando il browser compila un campo da se', il valore si vede ma
`:placeholder-shown` resta valido: nello stato di anteprima di Chrome il valore
e' solo dipinto, non e' ancora nel DOM. Il foglio lo gestisce con `:autofill` e
`:-webkit-autofill`, **ognuno in una regola separata** — un selettore non
riconosciuto invaliderebbe l'intera lista, e con essa il comportamento sugli
altri browser.

Il fondo giallo/azzurro che Chrome dipinge sul campo compilato viene coperto:
e' un pannello pieno dietro al contenuto, e il sistema non lo ammette. Non si
rimuove con `background-color`, serve un'ombra interna piena — motivo per cui
l'anello di focus va ridichiarato insieme a essa.

Niente di tutto questo richiede codice nel componente: vale in ogni framework.

### Controlli senza `:placeholder-shown`

`<select>` e gli input di data/ora mostrano sempre qualcosa e non conoscono
`:placeholder-shown`: il foglio li riconosce da solo e ne tiene l'etichetta
sempre in alto. Nessuna classe da aggiungere.

Per i **widget che un framework rende con un componente proprio** — autocomplete,
`ng-select`, `react-select`, date picker custom — non esiste un `<input>` da
interrogare: in quel caso il componente aggiunge `tr-field--float` al contenitore
quando ha un valore. E' l'unico punto in cui serve una riga di codice, ed e'
la stessa in ogni framework.

### Uso per framework

Il markup e' identico ovunque; cambia solo la sintassi degli attributi.

**HTML / Vue / Svelte**

```html
<div class="tr-field">
  <input class="tr-field__control" id="nome" placeholder=" ">
  <label class="tr-field__label" for="nome">Nome</label>
</div>
```

**React / Next**

```jsx
<div className={`tr-field ${error ? 'tr-field--error' : ''}`}>
  <input className="tr-field__control" id="nome" placeholder=" "
         value={value} onChange={(e) => setValue(e.target.value)} />
  <label className="tr-field__label" htmlFor="nome">Nome</label>
  <div className="tr-field__assist">
    {error ? <p className="tr-field__error">{error}</p> : <p className="tr-field__hint">{hint}</p>}
  </div>
</div>
```

**Angular** (reactive forms)

```html
<div class="tr-field" [class.tr-field--error]="nome.invalid && nome.touched">
  <input class="tr-field__control" id="nome" placeholder=" " [formControl]="nome">
  <label class="tr-field__label" for="nome">Nome</label>
  <div class="tr-field__assist">
    <p class="tr-field__error" *ngIf="nome.invalid && nome.touched">Campo obbligatorio</p>
    <p class="tr-field__hint" *ngIf="nome.valid || !nome.touched">Nota di servizio</p>
  </div>
</div>
```

Nota per Angular: se incapsuli il campo in un componente, ricorda che
l'incapsulamento di stile predefinito (`Emulated`) riscrive i selettori del
componente ma **non** tocca `traccia.css` caricato globalmente — vanno quindi
importati `tokens.css` e `traccia.css` a livello di applicazione
(`angular.json` → `styles`), non dentro il singolo componente.

### Stati e modificatori

| Classe | Su | Effetto |
|---|---|---|
| `.tr-field--with-prefix` / `--with-suffix` | contenitore | Riserva lo spazio per l'icona e sposta l'etichetta di conseguenza |
| `.tr-field--error` | contenitore | Filetto, etichetta, prefisso e messaggio in `state/danger` |
| `.tr-field--float` | contenitore | Forza l'etichetta in alto (widget di framework) |
| `.tr-field__control--code` | controllo | Cifre mono distanziate e centrate, per OTP |
| `.tr-field__suffix--action` | suffisso | Rende il suffisso cliccabile (mostra password, cancella, apri calendario) |

### Gruppo di opzioni

Radio e checkbox non hanno un controllo unico su cui far salire l'etichetta: il
gruppo tiene la sua etichetta sopra, statica, nello stesso stile mono del campo.
Va reso con `<fieldset class="tr-fieldset">` e `<legend class="tr-fieldset__legend">` —
non per stile, ma perche' e' il markup che lega le opzioni fra loro per le
tecnologie assistive. In errore si usa `.tr-fieldset--error` sul contenitore.
| `disabled` / `readonly` | controllo | Gestiti dagli attributi nativi, nessuna classe |


## Blocco introduttivo

E' **il modo in cui si apre una pagina di contenuto**, e nasce da una pagina
uscita male con ogni classe a norma: l'eyebrow incollato al testo, un elenco di
frasi composto in mono, due paragrafi di larghezza diversa e mezza pagina vuota
a destra. La regola che ne discende e' una: **se una pagina ha un numero che la
riassume, quel numero apre la pagina**, e il testo gli sta accanto, non sotto.

```html
<section class="tr-hero" data-tr-parallax="hero">…</section>

<div class="tr-panel tr-panel--over">
  <div class="tr-intro">
    <aside class="tr-intro__aside">
      <div class="tr-eyebrow"><span class="tr-eyebrow__label">Referenze</span><span class="tr-eyebrow__line"></span></div>
      <p class="tr-figure">
        <span class="tr-figure__number">672</span>
        <span class="tr-figure__label tr-mono tr-mono--muted">installazioni<br>in tutta Italia</span>
      </p>
      <dl class="tr-facts">
        <div><dt>Prodotti</dt><dd>9</dd></div>
        <div><dt>Aree</dt><dd>2</dd></div>
        <div><dt>Regioni</dt><dd>22</dd></div>
      </dl>
    </aside>
    <div class="tr-intro__main">
      <h2 class="tr-h3 tr-intro__title">Leader in Italia nel software per sanita' e <em>pubblica amministrazione</em></h2>
      <p class="tr-intro__lead">…</p>
      <ol class="tr-numbered-list">
        <li class="tr-numbered"><span class="tr-circle tr-circle--outline">01</span><div><p class="tr-numbered__title">Nefrologia e dialisi</p><p class="tr-numbered__body">…</p></div></li>
      </ol>
      <div class="tr-intro__prose"><p class="tr-body">…</p><p class="tr-body">…</p></div>
    </div>
  </div>
</div>
```

### Le due colonne

`.tr-intro` e' una griglia `minmax(200px, 5fr) minmax(0, 12fr)` con gap
`--tr-space-6 --tr-space-8` e `align-items: start`. A sinistra
**`.tr-intro__aside`**, la colonna di servizio: eyebrow, cifra, dati. E'
`position: sticky` a `--tr-space-9` dal bordo: il numero resta in vista mentre
si legge cio' che lo spiega, e si ferma quando la colonna del testo finisce. A
destra **`.tr-intro__main`**: titolo `.tr-h3` alla misura di titolo
(`.tr-intro__title`, 22ch), lead a 60ch (`.tr-intro__lead`), poi
`.tr-numbered-list` o `.tr-list`, poi la prosa in `.tr-intro__prose`:
paragrafi `.tr-body` di pari misura, 66ch, uno sotto l'altro.

Sotto i **900px** la griglia va su una colonna e l'aside torna nel flusso:
fissa in testa coprirebbe il titolo.

### La cifra in evidenza

`.tr-figure` e' il dato che riassume la pagina: Archivo al peso display,
`--tr-text-figure` (`clamp(56px, 7vw, 84px)`), interlinea `--tr-leading-figure`
(0,95), `ink/900`, **cifre tabellari** — una cifra si confronta con un'altra e
deve pesare uguale. Sotto il numero il tratto d'accento (`--tr-accent-dash-w` ×
`--tr-rule-accent`, `brand/500`), e sotto ancora l'etichetta mono
`.tr-figure__label` in `.tr-mono--muted`, che va a capo dove decide il markup.

`.tr-facts` e' la riga di due, tre o quattro dati piccoli: un `<dl>` con un
`<div>` per dato, `dt` mono `ink/400`, `dd` Archivo semibold a `--tr-text-lead`
in `ink/900`, tabellare; filetto sopra in `border/soft`, come `.tr-specs`, di
cui e' la variante con i numeri al posto delle voci.

### I tre elenchi

| Elenco | Classe | Quando |
|---|---|---|
| Tecnico | `.tr-dotlist` | Voci brevi (4–5 parole): specifiche, contatti, campi. Mono maiuscolo |
| In frase | `.tr-list` | Contenuti dentro la prosa: sans, corpo body, `ink/600`, dot 6px alla prima riga, gap `--tr-space-2`, misura del body |
| Linee di prodotto | `.tr-numbered-list` > `.tr-numbered` | Le linee di offerta: `<ol>` senza marcatori, gap `--tr-space-4`, filetto sopra e sotto, padding `--tr-space-5`; cerchietto `--outline` con numero mono, titolo semibold in frase, una riga di descrizione a 56ch |

### Il pannello sopra l'hero

`.tr-panel` e' il piano 1 per una sezione intera: `--tr-surface`, padding
`--tr-space-7`, nessun bordo, nessuna ombra, nessun raggio, e ridefinisce
`--tr-field-bg` sul proprio bianco come chiede [Superfici](#superfici). Con
**`--over`** ha `margin-top: calc(-1 * var(--tr-space-8))`, `position: relative`
e `z-index: 1`: sale sopra l'hero fotografico che lo precede, ed e' l'unico modo
lecito di staccare il contenuto da una foto. L'hero e il suo movimento sono
descritti in [Movimento](#movimento).

## Card

Prima di mettere una card, chiedersi se bastano un filetto e un po' di spazio: il
sistema preferisce i layout aperti, e la maggior parte di cio' che viene chiamato
"card" e' in realta' una sezione di pagina. La card serve dove un gruppo di
contenuti e' davvero **un'unita'** — una scheda, un pannello, un riepilogo.

Quando serve, **non ha ne' bordo ne' ombra**: la separa il piano su cui poggia —
la pagina e' neutra, la card e' bianca. Vedi [Superfici](#superfici).

| Cosa non ha | Perche' |
|---|---|
| Bordo | Se serve un bordo per vederla, non e' sul piano giusto |
| Ombra | Il sistema non ha profondita' da simulare |
| Raggio | Le superfici dell'interfaccia sono a spigolo vivo |

### Parti

`__head` (con `--bare` per toglierne il filetto), `__title` — Archivo **in
frase**, con la parola chiave in blu tramite `<em>` come i titoli di sezione;
il maiuscolo qui apparterrebbe alla voce sbagliata, [vedi sopra](#dove-finisce-il-maiuscolo) — `__sub`,
`__aside` per il metadato in coda, `__foot` per le azioni, `__empty` per lo stato
vuoto: mono, centrato, senza illustrazioni.

`.tr-card-grid` dispone piu' card con una spaziatura coerente, senza margini sui
singoli elementi.

### Varianti

`--plain` riporta la card sul piano della pagina, togliendole la superficie: e'
la scelta giusta per i blocchi impilati, dove a dividere bastano lo spazio e i
filetti che il contenuto ha gia'.

`--action` rende la card cliccabile. Non avendo bordo da tingere, il richiamo e'
lo stesso delle azioni: **un filetto che cresce da sinistra** lungo il bordo
inferiore, e il titolo si scurisce. Nessun sollevamento — un'ombra che cresce
simulerebbe una profondita' che il sistema non ha.

#### Card scelta

In una fila di card che si escludono a vicenda, una dev'essere riconoscibile
come la scelta corrente. **Non si tinge il fondo e non si accende un bordo**: la
card non ne ha, e una classe come `border-brand-500` su una superficie con
`border: 0` non dipinge niente — e' l'errore piu' facile da commettere qui,
perche' il codice sembra giusto.

La scelta prende **il fianco sinistro**: filetto pieno da 3px in `brand/500`,
titolo in `brand/700`. Il bordo inferiore e' gia' impegnato dall'hover, e i due
segni non possono stare sullo stesso lato — uno coprirebbe l'altro, e a
distinguerli resterebbe una sfumatura di blu. Cosi' invece si leggono per
posizione: **sotto** vuol dire "ci sei sopra col mouse", **a sinistra** vuol
dire "e' questa".

E' lo stesso gesto dell'avviso in linea, ed e' l'unico segno presente a riposo:
in una fila di quattro card la scelta si trova subito, senza confrontarle.

```html
<button class="tr-card tr-card--action" aria-pressed="true">…</button>
<a class="tr-card tr-card--action" aria-current="true">…</a>
<div class="tr-card tr-card--action is-selected">…</div>
```

Si dichiara con `aria-pressed` su un `<button>`, `aria-current` su un `<a>`, o
`.is-selected` dove non c'e' semantica da esprimere. Anche qui lo stato passa
dall'attributo e non da una classe di comodo: **niente pallino, niente spunta
appesa a destra** — un segno staccato dal contenuto si legge come decorazione,
non come stato.

### Gruppi di opzioni: non usare `<fieldset>`/`<legend>`

Il gruppo di radio o checkbox va reso con `<div role="group">` e un'etichetta
collegata da `aria-labelledby`. Il legame per le tecnologie assistive e' lo
stesso di `<fieldset>`/`<legend>`, ma `<legend>` ha regole di rendering tutte sue
dentro un `<fieldset>` e non si comporta come un normale blocco: qualunque
tentativo di dargli un margine affidabile ne rompe il flusso, e dentro una
griglia le opzioni finiscono per scavalcare la colonna accanto.

## Azioni

**Nessuno sfondo, nessuna cornice**: solo l'etichetta mono maiuscola e un
filetto. E' la stessa regola del resto del sistema — la struttura la danno i
filetti, la spaziatura e gli allineamenti, non le scatole — applicata finalmente
anche alle azioni, che erano rimaste l'ultimo elemento con un contenitore pieno.

A riposo il pulsante e' **solo la sua etichetta**: il filetto compare sotto il
puntatore. La gerarchia si legge quindi da una cosa sola, **il colore
dell'inchiostro** — ed e' il motivo per cui le varianti sono cinque e non di
piu': senza fondo, senza cornice e senza filetto fisso non ci sono altri gradi
da esprimere, e inventarne renderebbe solo indistinguibili due nomi.

Va detto: senza fondo e senza bordo l'azione somiglia a un collegamento. E' un
compromesso voluto in favore della quiete della pagina, e regge finche' le
etichette restano in mono maiuscolo, che nel sistema significa "comando". Dove
un'azione deve farsi trovare a colpo d'occhio in mezzo a molto testo, il posto
giusto e' in cima al blocco o in fondo a un gruppo, non annegata nel mezzo.

### Gerarchia

| Variante | Quando |
|---|---|
| `--primary` | Inchiostro blu. **Una sola per schermata** |
| `--secondary` | Inchiostro scuro |
| `--neutral` | Inchiostro tenue: annulla, chiudi, torna indietro |
| `--quiet` | Inchiostro tenue, filetto blu: azioni di servizio |
| `--danger` | Inchiostro rosso: solo cio' che distrugge |

### Contrasto

**O testo bianco su superficie piena, o inchiostro scuro su carta.** Mai un
fondo a tinta pallida con testo dello stesso hue — azzurrino con blu scuro,
arancio chiaro con arancio scuro: e' il contrasto piu' debole che si possa
scegliere, e a schermo si legge male. 
Due scelte che vale la pena motivare:

**`--neutral` non e' `--secondary`.** Annulla non e' un'azione secondaria del
compito, e' il modo di uscirne: darle il blu significa richiamare l'occhio su
un'uscita. Filetto e inchiostro, niente accento.

**Il rosso e' riservato a cio' che distrugge.** Un pulsante rosso che non
cancella nulla svaluta quelli che lo fanno davvero, e quando conta l'utente non
si ferma piu'.

### Hover

All'hover **cresce un filetto da sinistra sotto l'etichetta**. E' l'unica cosa
che si muove, ed e' anche l'unica cosa che compare: a riposo non c'e' nulla
sotto il testo. Solo un `transform`, quindi nessun reflow e il testo resta fermo.

La neutra fa eccezione e usa l'inchiostro invece dell'accento: e' un'uscita, non
un'azione da richiamare. Il pulsante a sola icona non ha filetto — una
sottolineatura sotto un simbolo non si legge come tale — e cambia inchiostro.

L'icona **in coda** accompagna il gesto spostandosi di 3px; quella in testa resta
ferma, altrimenti scivolerebbe addosso al testo. Alla pressione il pulsante cede
di un pixel: e' il solo riscontro tattile che il sistema si concede, non avendo
ombre da schiacciare.

Sotto `prefers-reduced-motion: reduce` lo stato finale resta, la corsa no. E su
touch l'hover non esiste: il pulsante deve reggersi gia' da fermo.

### L'unica eccezione: la pagina di login

Ovunque l'azione e' senza fondo, e regge perche' attorno c'e' del contenuto che
le da' contesto. Nella pagina di login non c'e': una schermata quasi vuota, un
campo, un solo comando. Li' un'etichetta senza superficie si legge come un
collegamento invece che come il pulsante che chiude il compito — e su un accesso
non ci si puo' permettere l'esitazione.

Dentro `.tr-login`, e solo li', `--primary` torna a essere una superficie piena.
**Non e' una variante**: e' una regola legata al blocco della pagina di login,
proprio perche' non possa essere usata altrove per comodita'. Lo spigolo vivo
resta — cambia il fondo, non la geometria.

### Tipografia dell'etichetta

L'etichetta e' in mono maiuscolo, che nel sistema significa "comando". Ma il
mono maiuscolo si legge bene solo se non lo si tratta come un'etichetta da
scorrere:

| | Valore | Perche' |
|---|---|---|
| Corpo | 13px (`--sm` 12px, `--lg` 14px) | Sotto i 12px il mono perde tratto: le aste si assottigliano e il maiuscolo, che non ha ascendenti ne' discendenti, non ha piu' niente con cui compensare |
| Tracking | `--tr-tracking-mono-ui` (0.03em) | **Non** `--tr-tracking-mono` (0.08em) |
| Peso | semibold | Il regular a queste misure e' troppo esile su fondo chiaro |

Il tracking e' il punto che sbaglia piu' spesso. Il mono ha gia' le sue
spaziature laterali generose — sono nel disegno del carattere, perche' ogni
lettera occupa la stessa cassa. Aggiungerci gli 0.08em pensati per l'eyebrow
stacca le lettere l'una dall'altra e disfa la parola: `ESPORTA TUTTO IN PDF`
smette di essere quattro parole e diventa venti segni in fila. Su un'etichetta
che l'occhio attraversa e' un pregio; su una parola che si legge e si clicca e'
un difetto.

Vale allo stesso modo per le [tabs](#tabs): stessa lingua, stessa cura.

### Misure e stati

`--sm` (32px) per barre, tabelle e azioni di riga; misura standard 42px; `--lg`
(48px). `--block` occupa la riga, `--icon` rende l'area cliccabile quadrata — e li' **`aria-label` e' obbligatorio**,
altrimenti il pulsante e' muto per chi non vede l'icona.

Durante un'azione in corso si usa `aria-busy="true"`: il pulsante resta
leggibile ma non ricliccabile. Cambia il testo, non la scatola, cosi' la riga
non salta mentre si attende.

`.tr-btn-group` tiene insieme piu' azioni con una spaziatura coerente. Senza
scatole serve piu' aria fra un comando e l'altro — 32px — altrimenti due
etichette vicine si leggono come una sola riga di testo.

## Select

Il menu di un `<select>` nativo lo disegna il sistema operativo: non e' stilabile,
in nessun browser. Dove serve il linguaggio del sistema anche dentro al menu, il
select viene affiancato da una listbox costruita a parte (`.tr-select`).

**Il `<select>` nativo pero' resta nel DOM ed e' lui a tenere il valore.** Si
aggiorna e riemette `input` e `change`, quindi form nativi, reactive forms di
Angular, `ngModel` e qualunque codice in ascolto continuano a funzionare senza
sapere nulla di questo componente. Ed e' anche il ripiego: finche' la classe
`.tr-select--ready` non c'e' — script non caricato, errore, markup parziale —
resta in campo il select nativo, funzionante. Non e' una sostituzione, e' un
miglioramento progressivo.

### Il comportamento delle voci

La voce puntata dal mouse mostra un dot blu che entra da sinistra mentre
l'etichetta scorre a destra. **Si muovono solo `opacity` e `transform`**: la riga
non cambia dimensione e non si sposta, quindi il puntatore non "perde" la voce
che stava mirando. E' il motivo per cui l'indentazione non si fa con `padding` o
`width`, che sono la scelta istintiva ma fanno saltare la riga sotto il cursore.

La voce attiva da tastiera usa lo stesso stato della voce puntata dal mouse
(`.tr-select__option--active`), cosi' le due navigazioni si somigliano invece di
comportarsi in modo diverso. La voce scelta tiene dot ed etichetta indentata in
modo permanente, in semibold.

### Ricerca nelle liste lunghe

Su un elenco lungo scorrere non basta, e la digitazione del select nativo cerca
solo **dall'inizio** della voce: chi ha in testa "Cardarelli" non trova
"Campania — Napoli, Cardarelli". Oltre le **10 voci** il pannello mostra quindi
un campo di ricerca che filtra su tutta l'etichetta. Sotto la soglia non compare:
su cinque voci sarebbe solo un ostacolo in piu'.

Si forza o si esclude con `data-tr-select-search="true|false"` sul campo
(`searchable` nella versione React).

- **Confronto tollerante**: senza maiuscole e senza accenti. "elia" trova
  "Sant'Elìa", "citta" trova "Citta'".
- **Il fuoco entra nel campo**: si apre e si digita, senza un secondo gesto.
  Frecce, `Home`/`End` e `Invio` continuano a valere mentre si scrive, quindi
  non serve uscire dal campo per scegliere.
- **Conteggio** delle voci rimaste, in mono, con `aria-live="polite"`.
- **Nessun risultato** ha una riga dedicata, non un pannello vuoto.
- Le voci escluse ricevono l'attributo `hidden`: restano nel DOM ma fuori
  dall'albero di accessibilita', cosi' uno screen reader legge solo cio' che si
  vede. Attenzione: `.tr-select__option` ha un `display` esplicito, che batte la
  regola `[hidden]` del browser — il foglio la ridichiara apposta.

Con la ricerca **il combobox e' il campo di testo**, non piu' il trigger: due
elementi che dichiarano lo stesso ruolo confonderebbero gli screen reader. Il
trigger resta un bottone con `aria-haspopup="listbox"`, e
`aria-activedescendant` passa al campo.

### Variante compatta

I filtri che vivono dentro una barra non sono campi di form: non hanno attorno
lo spazio di un'etichetta flottante ne' di una riga di servizio, e un campo da
56px li sfonda. `.tr-field--compact` (con `.tr-select--compact` per il select)
abbassa il campo a 40px, toglie l'etichetta interna e la riga di servizio.

L'etichetta **resta comunque nel markup**: o scritta di fianco al campo, o resa
con `.tr-sr-only` per le sole tecnologie assistive. Un filtro senza etichetta e'
muto per chi non lo vede.

Attenzione a non annidarla in un contenitore gia' bordato: il campo porta il
proprio filetto e i due bordi si sommano.

### Gruppi di opzioni

`<optgroup>` nel select nativo, `group` sulla voce nella versione React. Le voci
dello stesso gruppo vanno tenute contigue. Il gruppo e' reso con un
`<ul role="group">` annidato — e' cosi' che ARIA ammette di raggruppare dentro
una listbox — e l'intestazione e' un'etichetta tecnica, quindi mono maiuscola.

Serve quando la stessa etichetta ricorre con significati diversi: "Medico" sotto
"Registro Biopsie" e "Medico" sotto "Registro Dialisi" sono due ruoli distinti, e
senza l'intestazione del gruppo diventano indistinguibili.

### Struttura

```html
<div class="tr-field tr-select tr-field--with-suffix" data-open="false">
  <select class="tr-field__control tr-select__native" id="coorte">…</select>
  <button class="tr-field__control tr-select__trigger" role="combobox"
          aria-haspopup="listbox" aria-expanded="false" aria-controls="coorte-listbox">
    <span class="tr-select__value">Prevalenti</span>
  </button>
  <label class="tr-field__label" for="coorte-trigger">Coorte</label>
  <span class="tr-field__suffix tr-select__chevron" aria-hidden="true"><!-- chevron --></span>
  <div class="tr-select__panel">
    <div class="tr-select__search"><!-- solo oltre le 10 voci --></div>
    <ul class="tr-select__list" id="coorte-listbox" role="listbox">
      <li class="tr-select__option" role="option" aria-selected="true">
      <span class="tr-select__dot"></span>
      <span class="tr-select__option-label">Prevalenti</span>
    </li>
    </ul>
  </div>
  <div class="tr-field__assist"></div>
</div>
```

`.tr-select` sta **sul contenitore del campo**, non su un elemento interno: e'
da li' che l'etichetta flottante e lo stato di errore raggiungono il trigger.

### Uso per framework

**HTML semplice, Angular, Vue, Svelte** — l'enhancer costruisce trigger e
pannello a partire dal solo `<select>`:

```html
<div class="tr-field tr-select tr-field--with-suffix">
  <select class="tr-field__control" id="coorte" [formControl]="coorte">
    <option value="" disabled selected>Seleziona una coorte</option>
    <option value="prev">Prevalenti</option>
  </select>
  <label class="tr-field__label" for="coorte">Coorte</label>
  <div class="tr-field__assist"></div>
</div>

<script src="js/tr-select.js"></script>
<script>TrSelect.enhanceAll();</script>
```

In Angular va chiamato in `ngAfterViewInit` sul sottoalbero del componente
(`TrSelect.enhanceAll(this.host.nativeElement)`), e `destroy()` in `ngOnDestroy`.
Dopo aver cambiato le `<option>` a runtime serve `sync()`.

**React / Next** — l'enhancer **non** va usato: la scrittura diretta su `.value`
non attraversa il value tracker di React e un componente controllato non se ne
accorgerebbe. La' si scrive un componente che rende le stesse classi e gli stessi
attributi ARIA, con lo stato tenuto da React. Il contratto condiviso e' il
markup, non il file JS.

Attenzione, in React, al `<select>` nascosto: se il valore corrente e' la stringa
vuota e fra le `<option>` non ce n'e' una di valore vuoto, il browser ripiega
sulla prima voce e il nativo finisce per dire una cosa diversa dallo stato del
componente — con il risultato che un invio nativo del form manderebbe un valore
che l'utente non ha mai scelto.

### Tastiera

| Tasto | Effetto |
|---|---|
| `↓` / `↑` | Apre il pannello; a pannello aperto sposta la voce attiva, saltando le disabilitate |
| `Home` / `End` | Prima / ultima voce selezionabile |
| `Invio` / `Spazio` | Apre, oppure conferma la voce attiva |
| `Esc` | Chiude senza scegliere |
| `Tab` | Chiude e prosegue |
| lettere | Salta alla voce che inizia cosi', come nel select nativo |

### Dettagli

- **Apertura verso l'alto**: se sotto il trigger non c'e' spazio, il pannello si
  apre in su (`data-drop="up"`). Deciso all'apertura, sulla posizione reale.
- **Segnaposto**: una `<option>` disabilitata di valore vuoto resta visibile nel
  pannello, come nel select nativo, ma senza dot ne' indentazione — non e' una
  scelta. All'apertura la voce attiva parte dalla prima realmente selezionabile.
- **Liste lunghe**: il pannello scorre (max 268px) e la voce attiva resta in vista.
- **Nessun listener globale permanente**: quelli sul documento esistono solo
  mentre un pannello e' aperto e vengono rimossi alla chiusura.


## Tabs

Cambiare vista non e' navigare. Le tabs restano dentro la pagina e non
pretendono la voce alta di un menu: sono etichette mono in fila, e a dire quale
sia quella attiva e' **un filetto** — lo stesso gesto dei pulsanti, dove pero'
li' compare all'hover e qui resta acceso su quella scelta.

```html
<div class="tr-tabs" role="tablist">
  <button class="tr-tab" role="tab" aria-selected="true"  aria-controls="p1" id="t1">Inserimento</button>
  <button class="tr-tab" role="tab" aria-selected="false" aria-controls="p2" id="t2">
    Storico <span class="tr-tab__count">3</span>
  </button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1">…</div>
```

### Le tre condizioni

| Stato | Etichetta | Filetto |
|---|---|---|
| A riposo | `ink/400` | spento |
| Sotto il puntatore | `ink/900` | pieno, `border/soft-2` |
| Attiva | `ink/900` | pieno, `brand/500` |

Il filetto cresce da sinistra in 180ms, come quello dei pulsanti: e' la stessa
grammatica, e chi ha gia' imparato a leggere l'una legge anche l'altra.

### Regole

- **Niente pastiglia, niente fondo colorato, niente slab scura.** Una tab attiva
  disegnata come un blocco pieno diventa un pulsante premuto, e la fila smette
  di leggersi come una fila. Il segno e' il filetto e basta.
- **La barra sta sul piano dei componenti** (`surface`) e si stacca dal
  contenuto con un filetto soltanto — mai con un'ombra, mai invertendo i colori.
- **`--bottom` per la barra ancorata in fondo.** Il filetto passa sopra la tab
  invece che sotto, cosi' punta al contenuto e non al vuoto sottostante.
- **Il conteggio e' un dato**, non una decorazione: cifre tabellari in coda
  all'etichetta con `.tr-tab__count`, senza pastiglia intorno. Sulla tab attiva
  passa a `brand/600`.
- **Su schermo stretto la fila scorre**, non va a capo: una tab tagliata a meta'
  dal bordo dice che ce n'e' dell'altra, due righe di tabs non dicono niente.
- L'icona in testa e' ammessa a 15px; quella in coda no, perche' li' il filetto
  ha gia' il compito di chiudere l'etichetta.

### Accessibilita'

`role="tablist"` sul contenitore, `role="tab"` e `aria-selected` su ciascuna,
`aria-controls` verso il pannello e `aria-labelledby` di ritorno. Lo stato
attivo non si trasmette con una classe ma con `aria-selected="true"`: il CSS
legge quello, quindi markup accessibile e aspetto giusto non possono divergere.


## Interruttore

`.tr-switch` — un'opzione a due stati che **ha effetto subito**: la cifratura si
accende, il filtro si applica, il salvataggio automatico parte.

Il riflesso, quando serve un interruttore, e' di prendere la pillola con la
pallina che scivola. Ma quella forma appartiene a un altro sistema: qui
`--tr-radius-ui` vale `0` e non ci sono ombre, e una pillola in mezzo a campi e
pulsanti a spigolo vivo si legge come un pezzo importato. Pista e cursore
restano quindi rettangolari, il filetto e' quello di sempre, e il segno di stato
lo danno il riempimento pieno e la posizione.

### La posizione prima del colore

Il cursore compie una corsa pari a `w - h`, cioe' esattamente meta' pista. Non e'
un vezzo: e' la ragione per cui lo stato resta leggibile **senza colore**. Con
una corsa breve, spento e acceso si distinguono solo perche' uno e' blu; con
mezza pista si distinguono anche in una fotocopia, e in `forced-colors: active`
— dove il file degli stati aveva gia' aperto la strada — il componente si
appoggia proprio a quello.

Il cursore non ha un token proprio: si ricava dall'altezza della pista
(`h − 2 filetti − 2 respiri`), cosi' cambiare `--tr-switch-h` non lo puo'
sfasare. Da li' discende anche la corsa, che vale `w − h` e basta.

### Markup

```html
<div class="tr-switch-row">
  <button class="tr-switch" type="button" role="switch"
          aria-checked="true" aria-labelledby="sw-cifratura"></button>
  <span class="tr-switch-row__label" id="sw-cifratura">Cifratura del pacchetto</span>
  <span class="tr-status tr-status--success" aria-hidden="true">Attiva</span>
</div>
```

`<button role="switch" aria-checked>`, non una checkbox travestita: il ruolo lo
dichiara l'elemento, e lo stato lo scrive l'applicazione che ospita il
componente cambiando `aria-checked`. Il nome accessibile arriva da
`aria-labelledby` — un `<label for>` puntato a un `<button>` non lega nulla.

**La parola di stato accanto e' `.tr-status`, non una pill colorata.** Pallino
piu' testo reggono anche a colori spenti; una pill colorata, no. Per le
tecnologie assistive quella parola e' ridondante, perche' `aria-checked` lo dice
gia': va quindi `aria-hidden="true"`, altrimenti lo stato viene annunciato due
volte.

Focus con `outline: 2px solid var(--tr-brand-500)` e `outline-offset: 2px`, lo
stesso di `.tr-btn`. Disabilitato con l'attributo `disabled`: opacita' 0,45, e la
posizione del cursore resta comunque leggibile.

### Quando invece non usarlo

L'interruttore **promette che l'effetto sia gia' avvenuto**. Se la scelta va
confermata — se in fondo alla pagina c'e' un *Salva* — l'interruttore mente, e
l'utente crede di aver cambiato qualcosa che invece non e' cambiato. Li' servono
due `.tr-tab`, o un gruppo di opzioni dentro un `.tr-fieldset`: dichiarano di
essere una scelta in attesa, e c'e' ancora un comando che chiude il compito.

| Serve | Componente |
|---|---|
| Opzione con effetto immediato | `.tr-switch` |
| Scelta fra due viste dello stesso contenuto | `.tr-tab` |
| Scelta da confermare con un comando | gruppo di opzioni in `.tr-fieldset` |

## Messaggio transitorio

`.tr-toast` — la conferma che passa: *copiato*, *salvato*, *porta occupata*.
`.tr-notice` copriva gia' il messaggio che resta in pagina; mancava il tempo
breve, ed e' una necessita' universale in un prodotto software. Finche' non
c'era, ognuno se la inventava.

### Non e' una famiglia nuova

Le variabili di variante — `--tr-notice-accent`, `--tr-notice-border`,
`--tr-notice-icon` e le altre — sono dichiarate **una volta sola** in testa a
`traccia-states.css`, su un selettore che nomina insieme `.tr-notice` e
`.tr-toast`. Non e' un dettaglio di implementazione: e' l'unico modo perche' i
due componenti non divergano. Con due famiglie parallele, il primo che ritocca
il giallo dell'allerta lo ritocca in un posto solo, e sei mesi dopo l'avviso in
pagina e la conferma che passa hanno due gialli diversi.

Dalla stessa variante arriva anche l'icona, quindi il riquadro `__icon` si
lascia vuoto e si disegna da solo — vedi [Icone](#icone).

### La superficie scura e' un'eccezione, e si paga

Il sistema non ammette pannelli con fondo colorato dietro ai contenuti, e
l'avviso in linea infatti non ne ha: gli basta un filetto sul fianco, perche'
sta **dentro** il flusso, e il flusso gli fa da contesto. Il messaggio
transitorio no: arriva non richiesto sopra il contenuto, e senza un piano
proprio il testo si mescolerebbe a quello che c'e' sotto. Una conferma
illeggibile non conferma niente.

Il fondo e' quindi `ink/900` pieno, e il filetto d'accento prende il **gradino
chiaro** della stessa famiglia (`--tr-notice-border`) invece della tinta piena:
su fondo scuro `danger` o `success` non si staccherebbero. Non e' una variabile
parallela — e' un altro passo della stessa scala.

### Markup

```html
<!-- una sola zona per applicazione: i messaggi si impilano dentro -->
<div class="tr-toast-region" role="status" aria-live="polite">
  <div class="tr-toast tr-toast--success">
    <span class="tr-toast__icon" aria-hidden="true"></span>
    <div class="tr-toast__content">
      <p class="tr-toast__title">Salvato</p>
      <p class="tr-toast__body">Revisione 03 archiviata nel fascicolo 2026/0412.</p>
    </div>
    <button class="tr-btn tr-btn--icon tr-btn--sm" type="button" aria-label="Chiudi il messaggio">
      <span class="tr-icon tr-icon--close" aria-hidden="true"></span>
    </button>
  </div>
</div>
```

### Annunci e durata

| Cosa | Ruolo | Chiusura |
|---|---|---|
| Conferma (`success`, `info`, neutro) | `role="status"` + `aria-live="polite"` sulla zona | automatica |
| Errore o allerta che interrompe il compito | `role="alert"` sul singolo messaggio | **solo a mano** |

`polite` aspetta che la tecnologia assistiva finisca la frase in corso; e' cio'
che serve a una conferma, che non ha fretta. `alert` interrompe, ed e' corretto
solo quando il compito si e' fermato davvero.

**Durata minima: 4 secondi**, piu' un secondo ogni cinque parole oltre le dieci.
E' il tempo di accorgersi che qualcosa e' comparso, spostare lo sguardo e
leggere. Un messaggio che sparisce prima ha fatto solo rumore.

**Un errore non si chiude da solo.** Un errore che sparisce prima di essere
letto e' un errore nascosto, e l'utente resta convinto che l'operazione sia
riuscita. Se il messaggio porta un comando — *Riprova*, *Annulla* — il timer non
parte affatto: nessuno insegue un pulsante che scappa.

**Il conto si ferma sotto il puntatore e col focus dentro**, e riparte quando
si esce: e' l'unico modo perche' chi sta leggendo o sta per premere *Annulla*
non si veda portare via il messaggio a meta'.

L'entrata e' una traslazione di 8px in 180ms, spenta sotto
`prefers-reduced-motion: reduce` — li' il messaggio compare, non entra.

## Spinner di caricamento

L'attesa non ha bisogno di una forma nuova. Le quattro varianti muovono tutte
il **chevron del marchio**: nessuna forma nuova, nessun secondo colore, nessuna
ombra e nessun gradiente. Si animano soltanto `opacity` e `transform`, quindi
l'attesa non fa reflow e non sposta niente attorno a se'.

A scegliere la variante e' la **durata dell'attesa**, non il gusto.

| Variante | Classe portante | Quando |
|---|---|---|
| Riempimento | `.tr-spinner__wipe` | schermo intero, attesa oltre il secondo |
| Traccia | `.tr-spinner__track` | caricamento di una pagina o di un elenco |
| Sequenza | `.tr-spinner__seq` | attesa breve accanto a un'azione o dentro un pulsante |
| Anello | `.tr-spinner__ring` | attesa indeterminata al centro di un pannello |

### Il simbolo, una volta per pagina

Il marchio non compare mai con un contorno proprio: le varianti riusano i
tracciati di [`assets/logo-traccia-mark.svg`](assets/logo-traccia-mark.svg),
normalizzati su `viewBox="0 0 594 717"`. Si incollano una volta per pagina come
`<symbol>`, poi ogni spinner li richiama con `<use>` — e' l'unico modo perche'
il riferimento valga in ogni browser, `<use>` verso un file esterno no.

```html
<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <symbol id="tr-mark" viewBox="0 0 594 717">
    <path d="M197.4 0.6 593 351.7 396.1 526.2 0.5 175.2Z"/>
    <path d="M183.2 714.5C183.7 649.2 183.8 531.5 183.1 362.4L386 538.4C386 538.4 185.3 716.3 183.2 714.5Z"/>
  </symbol>
</svg>
```

### Le quattro varianti

**Riempimento** — il marchio si riempie dal basso sulla propria silhouette: la
sagoma ferma sta in `surface/tint`, sopra passa il marchio pieno ritagliato da
un rect che sale. **Ogni istanza vuole un id di clip suo**, altrimenti la
seconda ruba il ritaglio alla prima.

```html
<div class="tr-spinner tr-spinner--stack" role="status" aria-label="Caricamento">
  <svg class="tr-spinner__mark" width="86" height="104" viewBox="0 0 594 717">
    <use href="#tr-mark" fill="var(--tr-surface-tint)"/>
    <g clip-path="url(#tr-wipe)"><use href="#tr-mark"/></g>
    <clipPath id="tr-wipe" clipPathUnits="userSpaceOnUse">
      <rect class="tr-spinner__wipe" x="-30" y="-10" width="654" height="760"/>
    </clipPath>
  </svg>
  <span class="tr-spinner__wordmark">traccia</span>
  <span class="tr-spinner__label">Caricamento</span>
</div>
```

**Traccia** — il chevron percorre il filetto e lascia il segno dietro di se'.
E' il filetto del sistema che si accende, non una barra di avanzamento: non
promette una percentuale, dice soltanto che qualcosa sta correndo. La corsa si
accorda al contenitore con `--tr-sp-run`.

```html
<div class="tr-spinner tr-spinner--stack tr-spinner--start" role="status" aria-label="Caricamento">
  <div class="tr-spinner__track" style="--tr-sp-run:120px">
    <span class="tr-spinner__rule"></span>
    <span class="tr-spinner__trail"></span>
    <span class="tr-spinner__runner">
      <svg class="tr-spinner__mark" width="18" height="22" viewBox="0 0 594 717"><use href="#tr-mark"/></svg>
    </span>
  </div>
</div>
```

**Sequenza** — tre chevron in successione: non ruotano e non rimbalzano, si
accendono in fila, che e' il modo in cui il marchio si ripete gia' sulle
superfici stampate.

```html
<button class="tr-btn tr-btn--primary" type="button" aria-busy="true">
  <span class="tr-spinner tr-spinner--inherit">
    <span class="tr-spinner__seq">
      <svg class="tr-spinner__mark" width="12" height="15" viewBox="0 0 594 717"><use href="#tr-mark"/></svg>
      <svg class="tr-spinner__mark" width="12" height="15" viewBox="0 0 594 717"><use href="#tr-mark"/></svg>
      <svg class="tr-spinner__mark" width="12" height="15" viewBox="0 0 594 717"><use href="#tr-mark"/></svg>
    </span>
  </span>
  Verifica in corso
</button>
```

**Anello** — a girare e' l'arco, non il chevron: un marchio che ruota smette di
essere un marchio. Il diametro lo regge `--tr-sp-ring` (112px per difetto).

```html
<div class="tr-spinner tr-spinner--stack" role="status" aria-label="Caricamento">
  <div class="tr-spinner__ring">
    <svg class="tr-spinner__arc" viewBox="0 0 112 112" aria-hidden="true">
      <circle cx="56" cy="56" r="54" fill="none" stroke="var(--tr-border-soft)" stroke-width="1"/>
      <circle cx="56" cy="56" r="54" fill="none" stroke="var(--tr-brand-500)" stroke-width="2"
              stroke-linecap="round" stroke-dasharray="78 262"/>
    </svg>
    <svg class="tr-spinner__mark" width="33" height="40" viewBox="0 0 594 717"><use href="#tr-mark"/></svg>
  </div>
  <span class="tr-spinner__label">Caricamento</span>
</div>
```

### Regole

- **Il wordmark accompagna il solo Riempimento**, perche' e' l'unica variante
  che occupa la pagina. Nelle altre il marchio e' un indicatore dentro
  un'interfaccia gia' firmata, e ripetere la firma non aggiunge nulla.
- **Dentro un pulsante il colore si eredita** (`.tr-spinner--inherit`): due blu
  diversi nella stessa etichetta sarebbero due voci per una cosa sola. Lo stato
  lo dichiara `aria-busy="true"`, che `.tr-btn` gia' conosce — spegne il filetto
  dell'hover e mette il cursore d'attesa.
- **In una riga di elenco lo spinner occupa la colonna** del valore che deve
  ancora arrivare, cosi' la riga non cambia altezza quando il dato compare.
- **Niente scala, niente ombra, niente gradiente**: il movimento e' solo
  traslazione, rotazione e opacita'.
- Le variabili `--tr-sp-*` **non sono token**: vivono dentro il componente e non
  aggiungono nulla a `tokens/tokens.css`.

### Durata e curva

| Variabile | Difetto | Cosa regge |
|---|---|---|
| `--tr-sp-dur` | `1` | moltiplicatore di durata; `1` e' la velocita' nominale |
| `--tr-sp-ease` | `var(--tr-motion-ease)` | la curva del sistema |
| `--tr-sp-run` | `218px` | la corsa del chevron nella Traccia |
| `--tr-sp-ring` | `112px` | il diametro dell'anello |

L'attesa e' l'unica cosa del sistema che esce dai 160ms di `--tr-motion-fast`:
ripete un ciclo di 1.200–1.900ms, ma sulla stessa curva di tutto il resto.

### Accessibilita'

`role="status"` e `aria-label` sul contenitore, cosi' il lettore di schermo
annuncia l'attesa senza rubare il fuoco; le SVG interne restano decorative.
Sotto `prefers-reduced-motion: reduce` vale la regola dell'etichetta flottante:
**lo stato finale resta, la corsa no** — la traccia e' tracciata, la sequenza
accesa, il marchio pieno, e niente si muove.


## Scala categoriale

Il sistema e' netto: mai altri hue, eccetto le famiglie di stato. E' la regola
giusta per l'identita', per i materiali editoriali e per la validazione dei
form. Ma un'interfaccia software deve anche **codificare categorie** —
evidenziare venti tipi di entita' dentro un testo, distinguere le serie di un
grafico, colorare le voci di una legenda. Li' il blu di marca da solo non basta,
e le cinque tinte di stato **non sono disponibili** perche' significano gia'
altro: verde vuol dire «e' andata bene», non «e' un codice fiscale». Riusarlo
per una categoria non fa perdere una categoria, fa perdere il verde.

Finche' il README non lo diceva, chi ci si imbatteva usciva dal sistema di
nascosto — che e' esattamente cio' che la regola voleva evitare. Meglio
governare l'eccezione che fingere che non esista.

### Come e' costruita

Ancorata al **blu del marchio** (hue 246,1° in OKLCH), con passo di **137,508°**,
il passo aureo. Non e' esoterismo: e' l'unico passo che non chiude mai un giro
esatto, quindi separa bene anche i gradini contigui. La scorciatoia abituale —
un hash sul nome della categoria — produce invece grappoli e collisioni, e per
giunta cambia colore alla prima categoria rinominata: la stessa entita' che
cambia tinta fra due versioni del prodotto.

Chroma bassa e chiarezza costante **per ruolo**, non per gradino: e' cosi' che
la serie resta nel registro sommesso del sistema invece di diventare un
arcobaleno. Tre ruoli per ogni gradino, ognuno con la sua soglia verificata:

| # | Hue | Fondo | Filetto | Testo | Testo su fondo / su paper | Filetto su fondo |
|---|---|---|---|---|---|---|
| 1 | 246.1° | `#e5f6ff` | `#648fb6` | `#2b6899` | 5.37:1 / 5.38:1 | 3.07:1 |
| 2 | 23.6° | `#ffedea` | `#b67a76` | `#944a47` | 5.57:1 / 5.73:1 | 3.07:1 |
| 3 | 161.1° | `#e4faed` | `#5e987a` | `#1d7450` | 5.20:1 / 5.20:1 | 3.08:1 |
| 4 | 298.6° | `#f6f0ff` | `#9282b4` | `#6b5594` | 5.58:1 / 5.69:1 | 3.08:1 |
| 5 | 76.1° | `#fff1df` | `#a68657` | `#835a0e` | 5.50:1 / 5.55:1 | 3.06:1 |
| 6 | 213.6° | `#dff9ff` | `#4e95a5` | `#007185` | 5.16:1 / 5.15:1 | 3.10:1 |
| 7 | 351.1° | `#ffecf6` | `#b07992` | `#8d496a` | 5.62:1 / 5.79:1 | 3.10:1 |
| 8 | 128.6° | `#eef8e4` | `#7b9261` | `#526e2b` | 5.29:1 / 5.26:1 | 3.11:1 |
| 0 | — | `surface/tint` | `border/soft-2` | `ink/600` | oltre l'ottava categoria |  |

Il testo e' verificato a >= 4,5:1 **sia sul proprio fondo sia sul paper della
pagina**, perche' un'etichetta di legenda spesso non ha il proprio fondo sotto;
il filetto a >= 3:1 su entrambi, che e' la soglia degli elementi non testuali.

### Perche' si ferma a otto

Non e' un numero di gusto ed e' l'unico punto in cui la costruzione decide da
sola. Con il passo aureo i primi **otto** gradini restano ad almeno **32,5°**
l'uno dall'altro; al nono la distanza minima **crolla a 20,1°**, e a questa
chroma due tinte a 20° non si distinguono piu' — tanto meno se non sono
affiancate, che e' il caso normale di un'entita' in mezzo a un testo.

**Oltre l'ottava categoria il colore smette di essere un canale.** Non serve un
nono colore: serve smettere di chiederglielo.

| Quante categorie | Cosa fa il colore |
|---|---|
| 1–8 | identifica: gradini 1–8, sempre accompagnati dall'etichetta |
| 9 e oltre | **rinuncia**: le otto piu' frequenti tengono il gradino, tutte le altre passano al gradino 0 (`.tr-cat--neutral`), e l'identita' la porta l'etichetta |

Il gradino 0 non e' un ripiego mal riuscito: e' la rinuncia **dichiarata**. Il
tassello resta — quindi si vede che quella e' un'entita' marcata — ma non finge
di dire quale.

### Uso

```html
<!-- entita' dentro un testo -->
Intestato a <span class="tr-cat tr-cat--1">RSSMRA80A01F839X</span>, residente in
<span class="tr-cat tr-cat--2">Recinto II Fiorentini 10, Matera</span>.

<!-- voce di legenda: l'etichetta e' parte del componente -->
<span class="tr-cat-key tr-cat--3">Data</span>

<!-- categorie che arrivano dai dati: i tre ruoli si passano come valore -->
<span class="tr-cat" style="--tr-cat-surface: var(--tr-cat-5-surface);
                            --tr-cat-border: var(--tr-cat-5-border);
                            --tr-cat-ink: var(--tr-cat-5-ink)">…</span>
```

**Il colore non e' mai l'unico segnale.** `.tr-cat` porta sempre un filetto
sotto e `.tr-cat-key` porta sempre l'etichetta — che e' parte del componente e
non si toglie, esattamente come il testo di `.tr-status`. Una sottolineatura
sopravvive alla stampa in bianco e nero, al daltonismo e a
`forced-colors: active`, dove infatti il colore sparisce e resta lei.

### La regola d'ingaggio

| Superficie | Scala categoriale |
|---|---|
| Interfaccia software, codifica di categorie | Sì |
| Grafici e legende dentro l'applicazione | Sì |
| Accento, evidenza, decorazione | **No** — quello e' il blu di marca, ed e' uno |
| Stato, esito, severita' | **No** — quelle sono le famiglie semantiche |
| Brochure, slide, documenti a stampa, firma email | **No**, mai |

Fuori da questi due usi la regola del sistema non cambia di una virgola: un solo
hue. La scala categoriale non e' una palette in piu' a disposizione, e' uno
strumento per un lavoro che il blu da solo non puo' fare.

## Grafici

Il sistema non disegna i grafici — li disegna la libreria — ma detta due cose:
i colori e il modo in cui si scrivono le etichette.

### I colori si passano come valore, non come classe

Le serie di un grafico, il disegno su canvas, i PDF e l'HTML delle stampe non
passano da una classe CSS: prendono un colore come stringa. Sono l'unico posto
del sistema dove il colore va copiato a mano, e quindi l'unico che puo' restare
indietro quando la palette cambia. Vanno letti da una fonte sola — nell'hub e'
`lib/design-tokens.ts` — mai scritti nel corpo della pagina.

Piu' serie nello stesso grafico sono l'unica deroga ammessa al singolo accento:
li' il colore distingue un dato da un altro, e non e' decorazione. Le sfumature
restano vietate anche qui — una barra sfumata non dice niente in piu' di una
barra piena.

### L'etichetta di un asse non va a capo

E' l'errore ricorrente dei grafici a barre orizzontali. La libreria divide su
un'altezza fissa: se le categorie sono tante o i nomi lunghi, manda il testo a
capo, le righe sbordano dalla propria banda e **le etichette si accavallano fra
loro**, fino a non leggersene piu' nessuna.

Tre accorgimenti, sempre insieme:

- **Una riga sola, troncata.** L'etichetta si taglia con un `…` alla lunghezza
  che l'asse regge davvero. Il nome per intero resta nel tooltip, dove chi ha
  bisogno del dettaglio lo trova.

  Attenzione: **troncare non basta.** Un formattatore di etichette accorcia la
  stringa, ma la libreria la manda comunque a capo se non entra — si passa da
  tre righe a due, non a una. Per averne una sola bisogna disegnare la tacca da
  se': un `<text>` senza larghezza dichiarata non si spezza mai. Il taglio si
  ricava dalla larghezza dell'asse, sbagliando per difetto — un'etichetta un po'
  corta si legge, una un po' lunga la taglia il riquadro del grafico.
- **L'altezza segue il numero di barre**, non il contrario: circa 40px per
  barra, con un minimo. Un grafico che cresce in basso e' sempre meglio di uno
  che si comprime fino a diventare illeggibile.
- **Tutte le etichette, o nessuna**: `interval={0}` (o l'equivalente della
  libreria), altrimenti la libreria ne salta alcune per far posto e il lettore
  non capisce a quale barra corrisponda quella rimasta.

Se dopo questi tre l'etichetta e' ancora troppo lunga, il problema non e' il
grafico: sono troppe categorie in una vista sola.


## Cronologia e cronoprogramma

Il sistema sapeva gia' rappresentare il tempo, solo non lo diceva. Il segmento
verticale e' «pieno sopra il contenuto, tinta chiara sotto», cioe' fatto e da
fare; il dot e' un istante; il mono e' la voce delle date; la riga di un
grafico a barre e' alta circa 40px. Chi doveva mostrare la storia di una
pratica o il piano di un'attivazione si costruiva il componente da se', ogni
volta diverso. I due componenti di [`css/traccia-time.css`](css/traccia-time.css)
non inventano una forma: mettono in fila quelle che c'erano.

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="css/traccia.css">
<link rel="stylesheet" href="css/traccia-time.css">
<!-- il cronoprogramma prende le serie da traccia-categories.css e lo stato
     da traccia-states.css, quando servono -->
```

| | Cronologia `.tr-timeline` | Cronoprogramma `.tr-gantt` |
|---|---|---|
| Cosa mostra | eventi datati, uno dopo l'altro | attivita' con una durata, in parallelo |
| Domanda a cui risponde | «cosa e' successo, e a che punto siamo» | «chi fa cosa, quando, e quanto manca» |
| Esempi | storia di una pratica, registro delle revisioni, tappe di un'offerta | piano di attivazione, cronoprogramma di un'offerta, carico di un trimestre |
| Dove | interfacce, brochure, documenti formali | interfacce e documenti formali; su brochure e slide solo di marca |

### Cronologia: la forma prima del colore

Un binario di 2px con un dot per evento. Tre stati, e li dice la forma prima
del colore: il **passato e' pieno**, l'evento **in corso e' un anello vuoto**
— aperto, come il cerchietto `--outline` — e il **futuro e' tinta chiara**,
con il titolo in grigio. Il binario e' pieno fino all'evento in corso e chiaro
dopo: e' `.tr-vseg` applicato al tempo.

```html
<ol class="tr-timeline">
  <li class="tr-timeline__event">
    <time class="tr-timeline__when" datetime="2026-03-14">14 mar 2026</time>
    <div class="tr-timeline__body">
      <p class="tr-timeline__title">Protocollo aperto</p>
      <p class="tr-timeline__text">Istanza ricevuta via PEC e registrata al n. 2026/0412.</p>
    </div>
  </li>
  <li class="tr-timeline__event" aria-current="step">
    <time class="tr-timeline__when" datetime="2026-04-02">2 apr 2026</time>
    <div class="tr-timeline__body">
      <p class="tr-timeline__title">Parere tecnico</p>
      <div class="tr-timeline__meta">
        <span class="tr-status tr-status--warning">In attesa</span>
      </div>
    </div>
  </li>
  <li class="tr-timeline__event">
    <time class="tr-timeline__when">Da definire</time>
    <div class="tr-timeline__body"><p class="tr-timeline__title">Determina</p></div>
  </li>
</ol>
```

- **Si segna un evento solo.** `aria-current="step"` sull'evento in corso;
  quelli sopra sono passati e lo ricava il CSS con `:has()`. Senza
  `aria-current` la cronologia e' una storia: tutto e' gia' accaduto, tutto e'
  pieno. Le classi `.is-done` e `.is-current` restano per i browser senza
  `:has()` e per quando lo stato non e' «il corrente e cio' che lo precede».
- **Lo stato non tinge il dot.** In attesa, respinto, approvato: viaggiano in
  un `.tr-status` dentro `.tr-timeline__meta`, e il binario resta di marca.
  Un dot rosso direbbe «errore» a chi lo scorre, ma non direbbe quale.
- **La data e' mono, il titolo e' in frase.** Il titolo e' contenuto, come
  quello di una card, non un'etichetta: niente maiuscolo.
- **In riga** (`.tr-timeline--row`): lo stesso componente girato — dot in
  alto, binario orizzontale, data e titolo sotto — per le tappe di un'offerta
  o di un progetto. Sotto i 720px torna in colonna. Non e' lo *step di
  processo*: quello numera le fasi di un metodo e non ha date.
- Sotto i 560px la cronologia verticale impila la data sopra il titolo: la
  colonna della data a sinistra si mangerebbe meta' della riga.

### Cronoprogramma: la barra e' il tassello allungato

Attivita' su righe, tempo su colonne, una barra per attivita'. Il diagramma di
Gantt, ma con i pezzi del sistema:

- **La barra e' il tassello categoriale allungato** — fondo tenue, filetto
  attorno, come `.tr-cat-key::before` — e **si riempie con l'avanzamento**
  (`--tr-gantt-progress`): una barra piena e' finita, una vuota non e'
  iniziata. E' la pienezza a dire «fatto», non un secondo colore.
- **La riga e' alta 40px** (`--tr-gantt-row-h`), come la barra di un grafico:
  un piano che cresce in basso e' sempre meglio di uno che si comprime. Il
  nome va a capo, non si tronca: e' la colonna dei nomi, non l'asse di un
  grafico.
- **La colonna e' l'unita' minima del piano.** Se il piano si misura in giorni
  le colonne sono giorni (`--tr-gantt-cols`), e la scala in testa raggruppa le
  tacche per settimana o per mese con `--tr-gantt-span`. Scala e corsie hanno
  la stessa griglia, quindi tacche e barre non possono sfasarsi. Quando le
  colonne sono troppe per la larghezza, `--tr-gantt-col-min` da' a ciascuna
  una misura minima e il piano scorre dentro `.tr-gantt-scroll`.
- **La fase** (`.tr-gantt__bar--summary`) e' il segmento del sistema in
  orizzontale: pieno per quanto e' fatto, tinta chiara per il resto. E' sempre
  di marca — una fase non e' una serie. La riga della fase e' `--group`, in
  display maiuscolo come lo step di processo; le attivita' che contiene sono
  `--sub` e rientrano di un passo e mezzo.
- **La pietra miliare** (`.tr-gantt__bar--milestone`) e' un istante, quindi un
  dot, seduto sul filetto della colonna in cui cade. Non ha durata e non ha
  avanzamento.
- **«Oggi»** (`.tr-gantt__now`) e' un segmento di marca a tutta altezza, sulla
  colonna in cui cade la data — anche frazionaria: `--tr-gantt-today: 5.5` e'
  meta' della quinta. Si scrive dopo le righe, cosi' passa sopra le barre;
  l'etichetta la porta `data-label`.
- **Il fondo di un piano resta il paper.** Un periodo non lavorativo spegne
  l'etichetta della tacca (`.tr-gantt__tick--off`), non colora la colonna.
- **La didascalia della barra sta fuori**, in coda (`.tr-gantt__bar-label`):
  dentro 14px non ci sta niente. Con `--start` si mette in testa, per le barre
  in fondo al piano.

```html
<div class="tr-gantt-scroll">
  <div class="tr-gantt" role="table" aria-label="Piano di attivazione 2026"
       style="--tr-gantt-cols: 12; --tr-gantt-today: 5.5">
    <div class="tr-gantt__head" role="row">
      <div class="tr-gantt__corner" role="columnheader">Attivita'</div>
      <div class="tr-gantt__scale" role="columnheader" aria-label="Mesi del 2026">
        <span class="tr-gantt__tick">Gen</span>
        <span class="tr-gantt__tick">Feb</span>
        <!-- … una tacca per colonna, o --tr-gantt-span per raggrupparle -->
      </div>
    </div>

    <div class="tr-gantt__row tr-gantt__row--group" role="row">
      <div class="tr-gantt__label" role="rowheader"><span class="tr-gantt__name">Analisi</span></div>
      <div class="tr-gantt__lane" role="cell">
        <span class="tr-gantt__bar tr-gantt__bar--summary"
              style="--tr-gantt-start: 1; --tr-gantt-span: 3; --tr-gantt-progress: 100%">
          <span class="tr-sr-only">Da gennaio a marzo, completata</span>
        </span>
      </div>
    </div>
    <div class="tr-gantt__row tr-gantt__row--sub" role="row">
      <div class="tr-gantt__label" role="rowheader">
        <span class="tr-gantt__name">Migrazione dati</span>
        <span class="tr-status tr-status--warning">In ritardo</span>
      </div>
      <div class="tr-gantt__lane" role="cell">
        <span class="tr-gantt__bar tr-gantt__bar--warning"
              style="--tr-gantt-start: 4; --tr-gantt-span: 4; --tr-gantt-progress: 20%">
          <span class="tr-sr-only">Da aprile a luglio, al 20 per cento, in ritardo</span>
          <span class="tr-gantt__bar-label" aria-hidden="true">20%</span>
        </span>
      </div>
    </div>
    <div class="tr-gantt__row" role="row">
      <div class="tr-gantt__label" role="rowheader"><span class="tr-gantt__name">Collaudo</span></div>
      <div class="tr-gantt__lane" role="cell">
        <span class="tr-gantt__bar tr-gantt__bar--milestone" style="--tr-gantt-start: 8">
          <span class="tr-sr-only">Primo agosto</span>
        </span>
      </div>
    </div>

    <span class="tr-gantt__now" data-label="Oggi" aria-hidden="true"></span>
  </div>
</div>
```

| Variabile | Dove | Cosa regge |
|---|---|---|
| `--tr-gantt-cols` | `.tr-gantt` | quante colonne ha il piano: l'unita' minima |
| `--tr-gantt-today` | `.tr-gantt` | colonna in cui cade oggi, anche frazionaria |
| `--tr-gantt-span` | `.tr-gantt__tick`, `.tr-gantt__bar` | quante colonne copre |
| `--tr-gantt-start` | `.tr-gantt__bar` | colonna di inizio, da 1 |
| `--tr-gantt-progress` | `.tr-gantt__bar` | avanzamento, in percentuale |

Le variabili `--tr-gantt-track` e `--tr-gantt-fill` **non sono token**: vivono
dentro la barra e le ridefiniscono le varianti. I token sono le misure in
`tokens.css` (`--tr-gantt-row-h`, `--tr-gantt-bar-h`, `--tr-gantt-label-col`,
`--tr-gantt-col-min`, `--tr-timeline-when-col`, `--tr-dot-size-lg`).

### Serie e stato: due canali, due famiglie

Sono le stesse regole della [scala categoriale](#scala-categoriale) e degli
[stati semantici](COLORI-SEMANTICI.md), e non c'e' niente da imparare di nuovo:

- **Le serie** — chi fa cosa, quale sistema — prendono la scala categoriale:
  `.tr-cat--3` sulla barra, e i tre ruoli arrivano da li' (fondo, filetto,
  riempimento). La legenda sta sopra il piano, con `.tr-cat-key`, come in un
  grafico. Senza classe la barra e' di marca.
- **Lo stato** — in ritardo, bloccata — prende la famiglia semantica al posto
  della serie (`.tr-gantt__bar--warning`, `--danger`) e **obbliga** un
  `.tr-status` accanto al nome della riga. Senza quello il rosso e' l'unico
  segnale, e il sistema non lo ammette. «Fatto» non e' uno stato: e' la barra
  piena.
- **Su brochure, slide e documenti formali** la regola non cambia: un solo hue.
  Un cronoprogramma dentro un'offerta e' di marca, con fasi e pietre miliari, e
  senza serie colorate.

### Accessibilita'

Il cronoprogramma e' una tabella e si dichiara come tale: `role="table"`,
`row`, `rowheader`, `cell`. La barra non dice niente da sola — e' un rettangolo
— quindi porta dentro un `.tr-sr-only` con periodo e avanzamento; la didascalia
visibile e' `aria-hidden`, perche' ripeterebbe. Il segmento di «oggi» e'
decorativo. In `forced-colors: active` restano il filetto della barra e la
pienezza, e nella cronologia resta la forma — pieno, anello, vuoto — che gia'
distingueva gli stati. In stampa barre, dot e binari sono contenuto e si
tengono con `print-color-adjust: exact`.


## Firma email

File pronti da incollare: [`email/firma-email.html`](email/firma-email.html) e
[`email/firma-email.txt`](email/firma-email.txt). Si sostituiscono solo tre
segnaposto — **NOME COGNOME**, **RUOLO**, ed eventualmente il telefono. Il blocco
societario e la riga certificazioni sono dati d'impresa e non si personalizzano.

### Perche' e' un componente a se'

La firma e' l'unico pezzo del sistema che non puo' usare `traccia.css`. I client
di posta non sono browser: Gmail rimuove i blocchi `<style>` e le classi,
Outlook per Windows compone con il motore di Word, molti client bloccano le
immagini remote finche' il destinatario non le sblocca. Da qui quattro vincoli
che ribaltano le abitudini del resto del sistema:

| Nel resto del sistema | Nella firma |
|---|---|
| Classi `.tr-` e `traccia.css` | Tabelle e **stili inline**, nessuna classe |
| `var(--tr-...)` | Colori in **esadecimale**: il motore Word non conosce le custom properties |
| Archivo e IBM Plex Mono da Google Fonts | Stack `Archivo, 'Helvetica Neue', Helvetica, Arial, sans-serif`, che degrada su Arial |
| Logo e badge certificazioni come immagini | **Nessuna immagine** |
| Layout fluido con media query | Larghezze in pixel; il filetto usa `width:100%` con `max-width:470px` |

**Niente immagini** non e' una scelta estetica: i client le bloccano di default,
quindi la firma arriverebbe monca; e una risorsa remota caricata all'apertura
segnala al mittente che il messaggio e' stato letto — una conferma di lettura
implicita che il destinatario non ha concesso. Il marchio e le certificazioni si
reggono quindi sulla sola tipografia.

### Come il linguaggio si traduce in tipografia

Senza IBM Plex Mono, il ruolo delle etichette tecniche lo fa il **maiuscolo con
tracking ampio** nel font di sistema. Il resto del linguaggio resta riconoscibile:

| Elemento | Trattamento | Token |
|---|---|---|
| Nome | 15px bold | `ink/900` `#1b1f2a` |
| Ruolo e societa' | 12px | `ink/400` `#565c6b` |
| Punti separatori `·` | fra le voci di una riga | `brand/500` `#4194d7` |
| Recapiti | 12px, interlinea 1,65 | `ink/600` `#3a4050` |
| Link | senza sottolineatura | `brand/700` `#266296` |
| Filetto divisorio | 1px, max 470px | `border/soft` `#dde2ee` |
| Ragione sociale | 12,5px bold, maiuscolo, tracking 1,4px | `ink/900` |
| Etichette (Sede legale, Headquarter) | 9,5px bold, maiuscolo, tracking 1,2px | `brand/700` |
| Indirizzi | 11,5px, interlinea 1,55 | `ink/600` |
| Tratto d'accento | 64 × 3px, come `.tr-accent-dash` | `brand/500` |
| Certificazioni: sigla | 11px bold | `ink/900` |
| Certificazioni: descrizione | 11px | `ink/400` |

### Contrasto

Il blu logo `#4194d7` compare solo sui **punti separatori** e sul **tratto
d'accento**, cioe' su elementi non testuali: a 9,5px non reggerebbe il 4,5:1.
Tutto il blu che porta testo — link ed etichette — usa `brand/700` `#266296`,
che su bianco fa 6,5:1.

> La firma in uso oggi impiega due blu fuori palette, `#0063a1` per i link e
> `#1c75b6` per le etichette. Contrastano a sufficienza, ma introducono due hue
> che il sistema non prevede: i file qui li riportano entrambi su `brand/700`.
> E' l'unica differenza rispetto alla firma attualmente configurata.

### Versione testo semplice

La parte HTML va sempre accompagnata da quella testuale, che alcuni client
mostrano al posto sua. Deve reggersi da sola: nessun carattere decorativo oltre
al punto medio e al trattino lungo, nessun rientro con tabulazione, righe sotto
i 72 caratteri.

### Prima di distribuirla

Le firme si rompono in modi che il browser non mostra. Prima di adottarne una
versione nuova va vista almeno su **Gmail web**, **Gmail su Android o iOS**,
**Outlook per Windows** (il motore Word e' quello che rompe di piu') e su un
client in **tema scuro**, dove alcuni motori invertono i colori del testo ma non
gli sfondi.


## Documenti formali

Preventivi, progetti tecnici, relazioni, documenti da protocollare. Componenti in
[`css/traccia-doc.css`](css/traccia-doc.css), copertina d'esempio in due varianti in
[`examples/copertina-documenti.html`](examples/copertina-documenti.html).

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="css/traccia.css">
<link rel="stylesheet" href="css/traccia-doc.css">

<section class="tr-doc tr-doc--preview">…</section>
```

Vale il linguaggio del sistema — layout aperti, niente box, niente ombre, un solo
accento — piu' tre cose che il documento formale impone e la pagina a schermo no.

### Una gabbia sola: due corsie e un gutter

Il foglio si legge composto o assemblato a seconda di quante verticali condivide. Qui
ne condivide tutte: testata, riga del tipo, intestazione e banda firme dichiarano la
**stessa griglia**, e la corsia di destra — larga `--tr-doc-meta-col` — corre dalla
testa al piede senza mai cambiare.

| Corsia | Larghezza | In alto | In basso |
|---|---|---|---|
| Campo del documento | `1fr` (330px) | Marchio, tipo, destinatario, oggetto | Prime due firme |
| Gutter | `--tr-space-7` (48px) | uno solo su tutta la pagina | |
| Corsia di controllo | `--tr-doc-meta-col` (288px) | Zona del timbro, chiave di protocollo, dati | Terza firma, badge |

La terza cella di firma e' la piu' larga perche' e' quella che riceve, sovrapposto alla
riga, il timbro tondo aziendale.

### Il foglio ha una misura fissa

794×1123px sono 210×297mm a 96dpi: il contenuto della copertina **deve stare in una
pagina**, e il ritmo verticale non puo' essere improvvisato. Tre gradini, tutti dalla
scala `--tr-space-*`, e nessun altro valore:

| Passo | Token | Dove |
|---|---|---|
| 8px | `--tr-space-2` | etichetta → contenuto |
| 12px | `--tr-space-3` | fra le parti interne di un blocco |
| 48px | `--tr-space-7` | **fra un blocco e il successivo**, e con la testata e il piede |

**Le giunzioni con la testata e con il piede non sono piu' strette delle altre: sono
uguali.** Erano il difetto piu' visibile della prima versione — 26px, meno di 7mm, contro
i 34 e i 58 che separavano fra loro i blocchi di contenuto — cioe' il rapporto rovesciato.
Testata e piede sono i confini del foglio, non giunzioni di contenuto: devono staccarsi
almeno quanto tutto il resto.

Un documento deve respirare, e il respiro non e' cio' che avanza. La zona sopra la banda
firme e' l'unico spazio elastico del foglio — separa il contenuto dall'apparato di
controllo — e ha un **minimo garantito** di 48px di padding: con il solo `margin-top: auto`
il minimo sarebbe zero, e su una copertina piena il blocco firme finirebbe contro il testo.

Ne discende un vincolo, e va detto: il **sommario dell'oggetto sta in due o tre righe**.
Oltre, la copertina va a pagina due — l'unico modo in cui il template puo' rompersi, ed e'
preferibile al taglio silenzioso di un'altezza fissa.

| Token | Valore | |
|---|---|---|
| `--tr-doc-w` / `--tr-doc-h` | `794px` / `1123px` | Il foglio A4 a 96dpi |
| `--tr-doc-pad-x` | `64px` (~17mm) | Il testo non arriva mai al taglio |
| `--tr-doc-pad-top` / `--tr-doc-pad-bottom` | `56px` / `56px` | Il piede non sta sotto la testa: il primo elemento a rischio di rifilo e' il badge |
| `--tr-doc-text` | `13px` | Corpo, dentro il range di stampa 12–14px |
| `--tr-doc-meta-col` | `288px` | La corsia di controllo |
| `--tr-doc-sign-h` | `128px` | Banda firme: ~11,5mm di spazio per la penna |

### Il foglio non e' solo nostro

In alto a destra l'ente che riceve appone la **propria segnatura di protocollo in
entrata**. Quella zona va lasciata libera, e si lascia libera non mettendoci niente:
`.tr-doc__stamp` e' una cella vuota per costruzione. A dire che e' riservata e non
dimenticata sono i due filetti sopra di essa — testata e riga del tipo — che si fermano
entrambi sulla verticale del gutter invece di attraversare la pagina.

A schermo `.tr-doc--preview` ci scrive sopra una didascalia; in stampa sparisce.

### Il piede identifica l'emittente

**Non e' `.tr-footer`.** Il footer del sistema firma una superficie: marchio a sinistra,
contatti e riferimento di prodotto a destra. Qui il compito e' un altro. Un documento esce
dall'azienda, viene protocollato, fotocopiato, scansionato a pezzi e ritrovato mesi dopo
dentro un fascicolo: il piede deve dire **chi lo ha emesso** anche a una pagina staccata
dal suo contesto.

Sotto il filetto si entra nel colophon, e si legge dalla carta all'azienda alla prova di
terzi: prima di quale **copia** si tratta, poi **chi** la emette, poi con quali
**credenziali**.

| Riga | Classe | Contenuto | Voce |
|---|---|---|---|
| La copia | `__model` | Codice e revisione del modello, conservazione, pagina | Mono 10px `ink/400` |
| Chi emette | `__name` | Cooperativa E.D.P. La Traccia | Archivo 800 maiuscolo, `ink/900` |
| Dove ha sede | `__seat` | Recinto II Fiorentini, 10 — 75100 Matera | Archivo 400 11px, **in frase** |
| Identificativi | `__legal` | P.IVA 00317370773 | Mono `--tr-tracking-mono-ui` |
| Recapiti | `__contacts` | Email e telefono | Mono 10px `ink/400` |
| Credenziali | `__certs` | Le sette norme + badge | Etichetta `brand/600`, elenco `ink/400` |

Tre voci diverse per tre fatti giuridici diversi. Il **nome** e' l'unico testo del piede a
contrasto pieno, ed e' cio' che rende il foglio attribuibile. L'**indirizzo** resta in
frase: si trascrive, e il maiuscolo gli toglierebbe la sagoma delle parole. La **P.IVA**
e' un codice e prende la voce mono — da riga autonoma diventa anche lo slot dove
aggiungere REA e numero d'Albo, che a una societa' cooperativa l'art. 2250 c.c. chiede
in corrispondenza.

**Il wordmark non compare nel piede**: la ragione sociale per esteso lo sostituisce. Due
modi di scrivere lo stesso nome affiancati sarebbero un lockup confuso, e su un documento
formale il nome che conta e' quello legale. Resta il solo marchio grafico.

La riga certificazioni non e' opzionale come nel footer di sistema: un documento formale
e' **per definizione** una superficie pubblica. Cade pero' il filetto di riempimento —
l'elenco delle norme riempie gia' la riga (a sette, va a capo dentro il proprio riquadro),
e infilarcelo manda il badge a capo da solo, staccato da cio' che certifica.

### La chiave di protocollo esce dalla tabella

Il numero di protocollo (o di offerta) e' il dato per cui il documento verra' cercato: in
un fascicolo si scorre la colonna dei numeri, non i titoli. Dentro la tabella aveva lo
stesso peso della classificazione, cioe' nessuno. `.tr-doc__key` lo porta in testa alla
corsia di controllo, in mono semibold 19px `brand/600`, chiuso da un filetto da 2px.

L'etichetta dice **"Ns."**: su questa pagina convivono tre numeri di protocollo — il
nostro, quello dell'ente fra i riferimenti e quello che l'ente apporra' col timbro — e un
numero che non dice di chi e' costringe a indovinare.

Attenzione a non confondere **la revisione del modello** (`MOD-05.02 · Rev. 02`, nel
colophon) con **la revisione del documento** (in tabella): sono due numeri diversi, e in
audit vengono confusi di continuo. Il template li tiene volutamente lontani.

### Cosa il documento non prende dal resto del sistema

| | Perche' |
|---|---|
| **Niente watermark** | La sagoma outline nasce per brochure e slide, dove la pagina si guarda. Un documento si fotocopia, si scansiona e si passa all'OCR: al 16% sotto il testo sporca il numero di protocollo e confonde il riconoscimento. L'emittente e' gia' dichiarato in testata e nel piede |
| **Niente chip** | Era l'unica forma chiusa e bordata di una pagina il cui linguaggio vieta i box: in stampa una pillola col filetto blu si legge come un campo da compilare. Il tipo di documento usa l'eyebrow, che e' la voce del sistema per i kicker |
| **Il fondo e' bianco, non `paper`** | `brand/600` su `paper` misura 4,15:1 e non passa la soglia di 4,5:1 che il sistema si impone; su bianco misura 4,57:1. Con una riga rientrano sopra la soglia tutte le etichette mono blu del foglio — e la carta, del resto, e' bianca davvero |
| **Il marchio e' il mark, non il lockup** | `logo-traccia.svg` ha un canvas trasparente: a 28px l'inchiostro comincia 12px dentro il margine, e il primo elemento del foglio non sarebbe allineato a niente. `logo-traccia-mark.svg` parte a filo |
| **`Spett.le` e `c.a.` non sono in mono** | Non sono etichette di sistema, sono la lingua della lettera, e [si scrivono in frase](#dove-finisce-il-maiuscolo). Il blocco del destinatario e' l'unico punto del foglio in cui parla una persona a un'altra |

### Campi e struttura

| Blocco | Classe | Contenuto |
|---|---|---|
| Testata e zona del timbro | `.tr-header` + `.tr-doc__stamp` | Marchio; l'angolo destro resta all'ente |
| Tipo di documento | `.tr-doc__kind` + `.tr-eyebrow` | Documento protocollato, preventivo… |
| Destinatario e dati | `.tr-doc__meta`, `.tr-doc__key`, `.tr-datatable` | Spett.le / c.a., protocollo, data, revisione |
| Oggetto | `.tr-doc__subject` + `.tr-h3` | Eyebrow, titolo e sommario |
| Redazione | `.tr-doc__sign` | Redatto · Verificato · Approvato, con firma e data |
| Piede | `.tr-doc-footer` | Colophon: copia, emittente, credenziali |

Una versione intermedia portava anche un blocco **Riferimenti** (richiesta dell'ente,
contratto o CIG, allegati), aggiunto per riempire il vuoto che la prima copertina lasciava
in mezzo alla pagina. Quel vuoto ora e' aria distribuita sulle giunzioni, e fra le due cose
l'aria vale di piu': su un foglio A4 pieno fino all'orlo non c'e' spazio per entrambe. I
riferimenti stanno sulla prima pagina interna del documento protocollato.

### Pagine interne

La copertina identifica, le pagine interne si leggono. `.tr-doc--interna` passa alla
testata e al piede compatti, come la seconda pagina della carta intestata, e a destra della
testata porta numero e revisione: una pagina staccata dal fascicolo deve dire a quale
documento appartiene. Dove la copertina non c'e' (verbale, lettera) il corpo comincia sul
primo foglio, con `.tr-doc--prima`.

| Blocco | Classe |
|---|---|
| Corpo che scorre di pagina in pagina | `.tr-doc__corpo` |
| Titolo numerato, paragrafo, voce d'elenco | `.tr-doc__h`, `.tr-doc__p`, `.tr-doc__li` |
| Tabella delle voci, a due colonne, delle attivita' | `.tr-doc-table` + `--voci` / `--due` / `--azioni` |
| Totali dell'offerta | `.tr-doc-totali` |
| Firma del cliente, e seconda firma sulle note legali | `.tr-doc-accettazione` |

L'altezza e' fissa, non minima: il foglio si misura e chi impagina ne apre un altro quando
e' pieno. Lo fa l'editor del sito, che ripete l'intestazione della tabella a ogni pagina e
non lascia mai un titolo solo in fondo.

**I conti si fanno in un modo solo**: l'importo si arrotonda sulla riga, l'IVA sul totale di
ciascuna aliquota. E' la somma che chi riceve rifa' a mano dalle righe stampate, e deve
tornargli. Editor, Word e computo Excel usano la stessa regola.

**Descrizione dei servizi e note legali fanno parte del preventivo.** Ogni preventivo nuovo
le ha gia', dopo le condizioni. Le clausole sono numerate, e in fondo il cliente firma due
volte: per accettazione e per approvare le clausole ai sensi degli artt. 1341 e 1342 del codice civile. Il testo sta in un posto
solo, `SERVIZI` e `NOTE_LEGALI` in [`sito/risorse/documenti-modello.js`](sito/risorse/documenti-modello.js):
da li' lo prendono l'editor e il modello Word. E' un testo contrattuale: lo cambia chi ne
risponde, non chi impagina. Un preventivo gia' inviato quando le note non c'erano resta
com'era.

**Di chi e' il software si sceglie.** Le offerte sono di due tipi: un prodotto in licenza d'uso,
che tiene i sorgenti in azienda, o software sviluppato per il cliente, che i sorgenti li
riceve. Nell'editor il campo «Proprieta' del software» cambia la clausola; in `office/` ci
sono due file, `preventivo` e `preventivo-sorgenti`. La scelta non e' un dato a parte: la
dicono le clausole presenti, e quindi non puo' contraddirle. `NOTE_LEGALI` e' un catalogo:
le voci con `aRichiesta` non nascono nel preventivo e si aggiungono con un tasto, quelle con
`alPostoDi` ne sostituiscono un'altra. Nel testo i puntini `……` segnano un valore da scrivere.

Le tariffe giornaliere non stanno nel testo standard, perche' questo repository e'
pubblico: si scrivono sul singolo preventivo, e l'editor avvisa finche' mancano.

### Stampa

`@page { size: A4; margin: 0 }`: le copertine escono a pieno formato, senza il filetto che
`.tr-doc--preview` usa solo a schermo. In stampa **i filetti salgono di tinta**: `border/soft`
ha una luminanza troppo vicina al bianco e sparisce alla prima fotocopia, portandosi via la
struttura della pagina — che in questo sistema e' fatta di filetti e non di riquadri, e
quindi non ha nient'altro con cui reggersi. `print-color-adjust: exact` sul foglio impedisce
al browser di scartare fondo e tinte.

## Modelli Word ed Excel

Per chi non usa l'editor del sito, in `office/` ci sono i file vuoti: preventivo, documento
protocollato, verbale e computo economico, oltre alla carta intestata. I `.dotx` si aprono
come documento nuovo; i `.docx` accanto sono identici.

Anche questi **non si modificano in Word**. Testata, colophon e stili stanno in
[`office/foglio.js`](office/foglio.js), lo stesso modulo della carta intestata; il contenuto
sta in [`office/modelli/build.js`](office/modelli/build.js), che produce insieme il file
vuoto e lo scheletro che l'editor riempie nel browser. Cosi' il preventivo scaricato vuoto
e quello esportato compilato sono lo stesso documento.

```bash
office/modelli/build.sh             # Word: node + docx, python3 + Pillow
python3 office/modelli/computo.py   # Excel: python3 + openpyxl
tools/sito/anteprime.sh             # miniature per il sito: LibreOffice + poppler
node tools/sito/build.mjs           # il sito, che mostra il peso dei file
```

I codici `MOD-07.03` e `MOD-05.02` sono quelli delle copertine in `examples/`. Il verbale non
ne ha uno: glielo assegna il sistema di gestione, e fino ad allora il piede lo lascia vuoto.

## Carta intestata (Word)

Lettere, offerte, comunicazioni protocollate: tutto cio' che esce dall'azienda
scritto in Word parte da [`office/carta-intestata.dotx`](office/carta-intestata.dotx).
E' un modello: Word lo apre come documento nuovo e il file base non si tocca.
La copia `.docx` accanto e' identica, per chi deve solo guardarla.

Il modello e' la trasposizione in Word del [documento formale](#documenti-formali):
stessa gabbia, stesso colophon, stessi filetti. Non e' stato disegnato in Word, e
**non si modifica in Word**: lo genera [`office/carta-intestata/build.js`](office/carta-intestata/build.js)
con [`office/foglio.js`](office/foglio.js), a partire dai token, dal marchio in `assets/` e
dai dati d'impresa, e si rigenera con
`office/carta-intestata/build.sh`. E' l'unico modo in cui un file binario puo' restare
dentro un design system: se cambia un colore o un recapito, cambia nello script e il
modello si ricostruisce; se qualcuno lo ritocca a mano, la modifica non sopravvive alla
rigenerazione successiva — ed e' giusto cosi'.

### La prima pagina non e' la seconda

Un documento formale ha un apparato — colophon, certificazioni, badge — e quell'apparato
ha un costo: circa 25mm di foglio. Sulla prima pagina si paga volentieri, perche' e' la
pagina che identifica l'emittente e che l'ente riceve, protocolla e timbra. Ripeterlo su
ogni pagina di una relazione di dodici e' un'altra cosa: il testo si restringe, il piede
smette di essere letto, e la pagina interna somiglia a una copertina senza esserlo.

Il modello usa quindi l'opzione **"Diversi per la prima pagina"** di Word, con due
coppie di testata e piede:

| | Prima pagina | Pagine interne |
|---|---|---|
| Testata | Lockup `.tr-brandmark` (marchio 8mm) e **zona del timbro** libera a destra; il filetto si ferma sul gutter | Lockup ridotto (5,6mm, come nel footer di sistema) e filetto pieno |
| Piede | Il colophon di `.tr-doc-footer`: marchio, ragione sociale, sede, P.IVA; email, telefono e pagina a destra; riga certificazioni con badge | **Una riga**: ragione sociale, sede, P.IVA e numero di pagina |
| Corpo | Word alza il testo per far posto al colophon | ~25mm in piu' per il testo |

I margini del corpo — 30mm in alto, 24mm in basso — sono tarati sulla coppia compatta,
che e' il caso normale. Sulla prima pagina il piede e' piu' alto del margine, e Word
risolve da solo spingendo il corpo verso l'alto: e' l'unico punto in cui il modello si
appoggia a un comportamento del programma invece che a una misura dichiarata.

### La gabbia

| Misura | Valore | Da dove |
|---|---|---|
| Foglio | A4, 210×297mm | `--tr-doc-w` / `--tr-doc-h` |
| Margini laterali | 17mm | `--tr-doc-pad-x` (64px) |
| Testata e piede dal bordo | 10mm | |
| Corsia del documento | 87mm | 330px su 666 di contenuto: la stessa proporzione del foglio a schermo |
| Corpo | Archivo 10,5pt, interlinea 1,25, 8pt fra i paragrafi | `ink/600` |
| Titoli | Archivo ExtraBold 16pt / SemiBold 12pt | `ink/900` |
| Etichette | IBM Plex Mono 7–7,5pt, maiuscolo, tracking 0,08–0,22em | `ink/400`; in blu `brand/600` |
| Filetti | 0,75pt | `border/soft-2` `#c9cede`: [in stampa i filetti salgono di tinta](#stampa) |

Nel pannello stili di Word restano quattro voci con nome: **Titolo 1**, **Titolo 2**,
**Etichetta** (l'eyebrow mono blu) e **Dato tecnico** (mono `ink/900`, per protocolli,
codici, importi). Il resto e' il corpo, e non servono altri stili.

### Quello che il colophon dice, e in che ordine

Vale la [gerarchia del documento formale](#il-piede-identifica-lemittente): prima **chi
emette** — la ragione sociale per esteso, Archivo 800 maiuscolo, l'unico testo del piede a
contrasto pieno — poi la **sede in frase**, poi la **P.IVA** in mono. I recapiti stanno a
destra, sotto nella gerarchia: servono a rispondere, non a identificare. Il wordmark non
compare nel piede: resta il solo marchio. La riga certificazioni chiude la prima pagina,
perche' un documento che esce e' una superficie pubblica.

La riga compatta delle pagine interne tiene la stessa gerarchia senza l'apparato: nome,
sede, P.IVA, pagina. Una pagina staccata dal fascicolo deve ancora dire chi l'ha emessa.

Le etichette blu del foglio — «Certificazioni», «Oggetto», lo stile Etichetta — usano
`brand/600`, non il blu logo: a 7pt il `#4194d7` su bianco non regge il 4,5:1. Il blu logo
compare solo sui **punti separatori** del piede compatto e sul marchio, cioe' su elementi
non testuali — la stessa regola della firma email.

### I font viaggiano nel file

Word non ha un `@font-face`, ma incorpora i caratteri nel documento. I cinque file in
`assets/fonts/ttf/` — Archivo 400, 600 e 800, IBM Plex Mono 400 e 600 — entrano nel `.dotx`
e la lettera si compone in Archivo anche sul PC di chi non ha mai installato nulla, nel
prodotto in rete chiusa e nel PDF che ne esce. Senza, Word ripiegherebbe su Calibri e due
lettere della stessa azienda avrebbero due tipografie: la stessa ragione per cui
[i font stanno nel repository](#dove-stanno-i-font).

Un dettaglio che condiziona lo script: Word incorpora **un file per nome di famiglia**,
non un peso. I pesi sono quindi famiglie distinte — `Archivo`, `Archivo SemiBold`,
`Archivo ExtraBold` — e il grassetto **non si ottiene con il pulsante B**, che produrrebbe
un grassetto sintetico: si sceglie la famiglia. Gli stili del modello lo fanno gia'.

Il lockup entra come immagine (PNG a 8x, composto da `render-lockup.py` con le regole di
`.tr-brandmark`): Word non allinea un SVG a un testo con tracking, e non tutte le versioni
reggono un SVG in testata. Il costo e' che il lockup non si ricompone cambiando font; il
vantaggio e' che si vede uguale ovunque.

### Rigenerare

```bash
cd office/carta-intestata
./build.sh          # node + docx, python3 + Pillow; con LibreOffice anche il PDF di controllo in build/
```

Quattro cose che `build.sh` fa e che non vanno tolte: rasterizza i lockup dal marchio in
`assets/`; scrive un risultato provvisorio nei campi PAGE e NUMPAGES, che docx-js lascia
vuoti e che LibreOffice e le anteprime non ricalcolano; porta in maiuscolo la chiave dei
font incorporati, che lo schema richiede cosi'; fissa date e chiavi, perche' due generazioni
dallo stesso sorgente diano lo stesso file e in Git si veda solo cio' che e' cambiato. La copia `.dotx` e' lo stesso archivio con
il content type del modello.

Prima di adottare una versione nuova va aperta almeno in **Word per Windows**, in
**Word per Mac** e in **LibreOffice**, e va stampata: i filetti a `border/soft`
spariscono alla prima fotocopia, ed e' il motivo per cui qui sono a `border/soft-2`.

## Vincoli

- **Minimalismo**: whitespace generoso; max un colore d'accento per composizione.
- **Multi-formato**: lo stesso sistema serve brochure A4 stampata, schermo e slide 16:9.
- **Accessibilità**: contrasto testo ≥ 4.5:1. Il blu `#4194d7` su bianco si usa solo a taglie
  ≥ 12px bold o per elementi non testuali; il testo body è sempre in ink. Per testo piccolo in
  blu e per i fondi pieni con testo bianco si usa `brand/600` (`#2f7ab8`).
- **Icone**: solo il set del sistema (vedi [Icone](#icone)) — griglia 24, tratto 2, nessun
  riempimento. Niente icone illustrative o a piu' colori: un simbolo disegnato su un'altra
  griglia si riconosce a colpo d'occhio ed e' il modo piu' rapido per far sembrare
  disordinata un'interfaccia ordinata.

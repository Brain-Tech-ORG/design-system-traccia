// Carta intestata La Traccia — generatore del file Word.
//
// Qui c'e' solo il corpo: la lettera d'esempio. Gabbia, testata, colophon,
// font e stili stanno in ../foglio.js, comuni a tutti i modelli di office/.
// Non si modifica a mano il .dotx: si modifica lo script e si rigenera con
// ./build.sh, cosi' il file Word non puo' allontanarsi dal sistema.

const path = require("path");
const { Paragraph, TextRun, PageBreak, AlignmentType } = require("docx");
const { T, SANS_SEMI, SANS_XB, CO, P, mono, sans, body, eyebrow, documento, scrivi } = require("../foglio.js");

// ---- corpo: lettera d'esempio, da sostituire ------------------------------
const children = [
  P([mono("Matera, 31 agosto 2026", { size: 15, caps: false })], { align: AlignmentType.RIGHT, after: 480 }),
  // Spett.le e c.a. non sono etichette di sistema: sono la lingua della lettera, in frase
  P([sans("Spett.le", { size: 21 })], { after: 60 }),
  P([sans("Nome del destinatario", { font: SANS_SEMI, size: 24, color: T.ink900 })], { after: 20 }),
  P([sans("Indirizzo — CAP Città (PR)")], { after: 20 }),
  P([sans("c.a. Ufficio / Referente", { size: 20, color: T.ink400 })]),

  eyebrow("Oggetto"),
  P([sans("Oggetto della comunicazione", { font: SANS_XB, size: 30, color: T.ink900 })], { after: 400, line: 276 }),

  body("Gentile Destinatario,"),
  body("questo documento è la carta intestata di La Traccia. L’intestazione e il piè di pagina si ripetono da soli: la prima pagina porta il colophon completo, dalla seconda in poi restano il marchio ridotto e una riga di identificazione con il numero di pagina. Sostituisca questo testo con il contenuto della lettera."),
  body("Il corpo usa Archivo 10,5 pt con interlinea 1,25 e 8 pt fra i paragrafi; i titoli Archivo ExtraBold; le etichette IBM Plex Mono. L’unico accento è il blu del marchio, e sul testo piccolo prende la tinta scura brand/600."),
  body("Restiamo a disposizione per ogni chiarimento e porgiamo cordiali saluti.", { after: 600 }),

  P([mono(CO.name)], { after: 60 }),
  P([sans("Nome Cognome", { font: SANS_SEMI, size: 22, color: T.ink900 })], { after: 20 }),
  P([sans("Ruolo", { size: 20, color: T.ink400 })]),

  // seconda pagina d'esempio: mostra testata e piede compatti. Si elimina.
  new Paragraph({ children: [new PageBreak()] }),
  new Paragraph({ style: "Heading1", children: [new TextRun("Pagine successive")] }),
  body("Dalla seconda pagina in poi testata e piede passano alla versione compatta: marchio ridotto e filetto in alto, ragione sociale, sede, P.IVA e numero di pagina in basso. Il corpo guadagna circa due centimetri e mezzo per pagina."),
  body("Questa pagina serve solo a mostrarla: si elimina insieme al testo d’esempio della prima."),
];

scrivi(
  documento({ titolo: "Carta intestata La Traccia", children }),
  process.argv[2] || path.join(__dirname, "carta-intestata.docx"),
);

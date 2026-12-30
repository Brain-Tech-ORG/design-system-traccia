// Modelli Word: preventivo, documento protocollato, verbale, lettera.
//
// Questo script scrive gli SCHELETRI: file Word completi in cui i valori sono
// segnaposto ({{numero}}, {{#sezioni}}…{{/sezioni}}, {{+voci}}). Da ogni
// scheletro esporta.js ricava due cose con lo stesso motore
// (sito/risorse/documenti-word.js): il modello vuoto da scaricare e la versione
// che l'editor del sito compila con i dati del documento.
//
// Gabbia, testata, colophon, font e stili stanno in ../foglio.js. La
// composizione segue sito/risorse/documenti-modello.js: stessi blocchi, stesso
// ordine, stessi nomi dei campi.

const path = require("path");
const { Paragraph, TextRun, TableRow, AlignmentType, VerticalAlign, BorderStyle, TabStopType, PageBreak } = require("docx");
const {
  T, SANS_SEMI, SANS_XB, MONO, MONO_SEMI, CO, TEXT_W, mm, track, rule, P, spacer, mono, sans, cell, table,
  documento, scrivi,
} = require("../foglio.js");

const OUT = path.join(__dirname, "build");
const RIGHT = AlignmentType.RIGHT;

// La gabbia di .tr-doc: campo, gutter, corsia di controllo (330 / 48 / 288px su 666)
const CORSIA = 76, GUTTER = 13, CAMPO = TEXT_W - CORSIA - GUTTER;

const filoForte = { style: BorderStyle.SINGLE, size: 12, color: T.brand600, space: 1 };
const filoPenna = { style: BorderStyle.SINGLE, size: 6, color: T.ink400, space: 1 };

// ---- segnaposto ------------------------------------------------------------
// Apertura e chiusura di un blocco stanno in un paragrafo a se', che il motore
// toglie insieme al segnaposto.
const segno = (t) => new Paragraph({ children: [new TextRun(t)] });
const blocco = (nome, ...dentro) => [segno(`{{#${nome}}}`), ...dentro.flat(), segno(`{{/${nome}}}`)];

// ---- voci del documento ------------------------------------------------------
const eyebrow = (testo, o = {}) => new Paragraph({
  keepNext: true, spacing: { before: o.before ?? 480, after: o.after ?? 160 },
  border: { bottom: { ...rule, space: 4 } },
  children: [mono(testo, { semi: true, size: 15, color: T.brand600, em: 0.22 })],
});
const etichetta = (testo, o = {}) => P([mono(testo, { semi: true, size: 14, color: T.brand600, em: 0.14 })], { after: o.after ?? 60 });
const corpo = (testo, o = {}) => new Paragraph({
  spacing: { before: 0, after: o.after ?? 140, line: 300 }, keepLines: false,
  children: [sans(testo)],
});
const titolo = (runs) => new Paragraph({ style: "Heading2", keepNext: true, children: runs });
const puntato = (testo) => new Paragraph({
  spacing: { before: 0, after: 80, line: 300 }, indent: { left: mm(5), hanging: mm(5) },
  tabStops: [{ type: TabStopType.LEFT, position: mm(5) }],
  children: [new TextRun({ text: "•\t", color: T.brand500, size: 21 }), sans(testo)],
});
const paragrafi = () => blocco("paragrafi",
  ...blocco("testo", corpo("{{testo}}")),
  ...blocco("voce", puntato("{{voce}}")));
const sezioni = (nome, numerate) => blocco(nome,
  ...blocco("haTitolo", titolo([
    ...(numerate ? [new TextRun({ text: "{{n}}  ", font: MONO_SEMI, size: 20, color: T.brand600 })] : []),
    new TextRun("{{titolo}}"),
  ])),
  ...paragrafi());

// Destinatario a sinistra; a destra la chiave (numero) e i dati. La corsia di
// destra e' una pila di righe: Word non annida bene le tabelle in LibreOffice,
// quindi etichetta e valore stanno sulla stessa riga con una tabulazione.
const chiave = (nome, valore, corpoPt = 28) => [
  P([mono(nome, { em: 0.22 })], { after: 40 }),
  P([new TextRun({ text: valore, font: MONO_SEMI, size: corpoPt, color: T.brand600, characterSpacing: track(0.03, corpoPt / 2) })],
    { after: 80, border: { bottom: { ...filoForte, space: 5 } } }),
];
const rigaDati = (nome, valore, filetto) => P(
  [mono(nome), new TextRun({ text: "\t", size: 14 }), new TextRun({ text: valore, font: MONO, size: 17, color: T.ink900 })],
  { before: 60, after: 60, tabs: [{ type: TabStopType.RIGHT, position: mm(CORSIA) }], border: filetto ? { bottom: { ...rule, space: 3 }, between: { ...rule, space: 3 } } : undefined },
);

const intestazione = (lead, numeroEtichetta, dati) => [
  eyebrow("{{tipoNome}}", { before: 240, after: 480 }),
  table([CAMPO, GUTTER, CORSIA], [new TableRow({ children: [
    cell([
      P([sans(lead, { color: T.ink400 })], { after: 40 }),
      P([sans("{{clienteNome}}", { font: SANS_SEMI, size: 24, color: T.ink900 })], { after: 40 }),
      P([sans("{{clienteIndirizzo}}")], { after: 80 }),
      ...blocco("clienteAtt", P([sans("c.a. {{clienteAtt}}", { size: 20, color: T.ink400 })])),
      P([]),
    ], CAMPO, { valign: VerticalAlign.TOP }),
    cell([P([])], GUTTER),
    cell([...chiave(numeroEtichetta, "{{numero}}"), ...dati.map((d, i) => rigaDati(d[0], d[1], i < dati.length - 1))], CORSIA, { valign: VerticalAlign.TOP }),
  ] })]),
  eyebrow("{{oggettoEtichetta}}", { before: 560 }),
  P([
    sans("{{oggettoPrima}}", { font: SANS_XB, size: 32, color: T.ink900, caps: true }),
    sans("{{oggettoChiave}}", { font: SANS_XB, size: 32, color: T.brand500, caps: true }),
  ], { after: 200, line: 264 }),
  ...blocco("sommario", corpo("{{sommario}}")),
];

// Redatto / verificato / approvato, con lo spazio per la penna
const firma = (i) => [
  etichetta(`{{ruolo${i}}}`),
  P([sans(`{{nome${i}}}`, { font: SANS_SEMI, size: 20, color: T.ink900 })], { after: 20 }),
  P([sans(`{{funzione${i}}}`, { size: 17, color: T.ink400 })]),
  spacer(720),
  P([], { border: { bottom: filoPenna } }),
  P([mono("Firma e data")], { before: 40 }),
];
const firme = () => {
  const a = (CAMPO - 8) / 2;                           // due celle nel campo, la terza sulla corsia
  return [
    new Paragraph({ spacing: { before: 1300, after: 160 }, border: { top: { ...rule, space: 8 } }, keepNext: true,
      children: [mono("Redazione e approvazione", { semi: true, size: 14, color: T.brand600, em: 0.22 })] }),
    table([a, 8, a, GUTTER, CORSIA], [new TableRow({ cantSplit: true, children: [
      cell(firma(1), a, { valign: VerticalAlign.TOP }), cell([P([])], 8),
      cell(firma(2), a, { valign: VerticalAlign.TOP }), cell([P([])], GUTTER),
      cell(firma(3), CORSIA, { valign: VerticalAlign.TOP }),
    ] })]),
  ];
};
// Il riquadro che firma il cliente: una frase, luogo e data, timbro e firma
const firmaCliente = (nome, frase) => [
  eyebrow(nome),
  new Paragraph({ keepNext: true, keepLines: true, spacing: { after: 140, line: 300 }, children: [sans(frase)] }),
  table([CAMPO, GUTTER, CORSIA], [new TableRow({ cantSplit: true, children: [
    cell([spacer(900), P([], { border: { bottom: filoPenna } }), P([mono("Luogo e data")], { before: 40 })], CAMPO),
    cell([P([])], GUTTER),
    cell([spacer(900), P([], { border: { bottom: filoPenna } }), P([mono("Timbro e firma")], { before: 40 })], CORSIA),
  ] })]),
  P([]),
];
const nuovaPagina = () => new Paragraph({ spacing: { before: 0, after: 0 }, children: [new PageBreak()] });

// ---- tabelle ---------------------------------------------------------------
// Nessun box: intestazione mono e filetti orizzontali, come .tr-doc-table.
const intesta = (cols) => new TableRow({ tableHeader: true, children: cols.map((c) =>
  cell([P([mono(c[0])], { align: c[2] && RIGHT, after: 60 })], c[1], { valign: VerticalAlign.BOTTOM, borders: { bottom: filoPenna } })) });
// Il segnaposto {{+elenco}} sta nel primo testo della prima cella: la riga si
// ripete per ogni voce, e il motore la riconosce da li'.
const riga = (cols) => new TableRow({ cantSplit: true, children: cols.map((c) =>
  cell(c[3], c[1], { valign: VerticalAlign.TOP, borders: { bottom: rule } })) });
const val = (campo, destra) => [P([new TextRun({ text: campo, font: MONO, size: 16, color: T.ink900 })], { align: destra && RIGHT, before: 80, after: 80 })];
const forte = (campo) => P([sans(campo, { font: SANS_SEMI, size: 19, color: T.ink900 })], { before: 70, after: 30 });
const tabella = (cols) => table(cols.map((c) => c[1]), [intesta(cols), riga(cols)]);

// ---- i quattro modelli -------------------------------------------------------
const preventivo = [
  ...intestazione("Spett.le", "{{numeroEtichetta}}", [["Data", "{{data}}"], ["Revisione", "{{revisione}}"], ["Validità", "{{validita}}"]]),
  ...firme(),
  nuovaPagina(),
  eyebrow("Offerta economica", { before: 0 }),
  tabella([
    ["N.", 8, false, val("{{+voci}}{{n}}")],
    ["Descrizione", 63, false, [forte("{{descrizione}}"), ...blocco("dettaglio", P([sans("{{dettaglio}}", { size: 17, color: T.ink400 })], { after: 70 })), spacer(20)]],
    ["U.M.", 17, false, val("{{um}}")],
    ["Q.tà", 15, true, val("{{quantita}}", true)],
    ["Prezzo", 24, true, val("{{prezzo}}", true)],
    ["Sc.", 12, true, val("{{sconto}}", true)],
    ["IVA", 12, true, val("{{iva}}", true)],
    ["Importo", 25, true, val("{{importo}}", true)],
  ]),
  spacer(280),
  table([CAMPO + GUTTER, CORSIA], [new TableRow({ cantSplit: true, children: [
    cell([P([sans("Importi in euro.", { size: 17, color: T.ink400 })], { before: 60 })], CAMPO + GUTTER, { valign: VerticalAlign.TOP }),
    cell([
      rigaDati("Imponibile", "{{imponibile}}", true),
      ...blocco("righeIva", rigaDati("{{nome}}", "{{imposta}}", true)),
      spacer(160),
      ...chiave("Totale", "€ {{totale}}", 32),
    ], CORSIA, { valign: VerticalAlign.TOP }),
  ] })]),
  ...blocco("haCondizioni", eyebrow("Condizioni"), ...sezioni("condizioni")),
  ...blocco("haServizi", eyebrow("Descrizione dei servizi"), ...sezioni("descrizioneServizi")),
  ...blocco("haNoteLegali", eyebrow("Note legali"), ...sezioni("noteLegali", true)),
  ...blocco("accettazione", ...firmaCliente("Per accettazione", "Il cliente accetta la presente offerta n. {{numero}} del {{data}}.")),
  ...blocco("approvazione", ...firmaCliente("Approvazione delle note legali", "{{approvazioneTesto}}")),
];

const protocollato = [
  ...intestazione("Spett.le", "{{numeroEtichetta}}", [["Data", "{{data}}"], ["Revisione", "{{revisione}}"], ["Classificazione", "{{classificazione}}"]]),
  ...firme(),
  nuovaPagina(),
  ...blocco("haRiferimenti",
    eyebrow("Riferimenti", { before: 0 }),
    table([TEXT_W * 0.35, TEXT_W * 0.65], [new TableRow({ children: [
      cell([P([mono("{{+riferimenti}}{{etichetta}}")], { before: 80, after: 80 })], TEXT_W * 0.35, { borders: { bottom: rule } }),
      cell(val("{{valore}}", true), TEXT_W * 0.65, { borders: { bottom: rule } }),
    ] })]),
    spacer(240)),
  ...sezioni("sezioni", true),
];

const verbale = [
  ...intestazione("Riunione con", "{{numeroEtichetta}}", [["Data", "{{data}}"], ["Orario", "{{orario}}"], ["Luogo", "{{luogo}}"]]),
  ...blocco("haPartecipanti", eyebrow("Partecipanti"),
    tabella([["Nome", CAMPO, false, [forte("{{+partecipanti}}{{nome}}"), spacer(40)]], ["Ente e ruolo", TEXT_W - CAMPO, false, [P([sans("{{ente}}", { size: 19 })], { before: 70, after: 70 })]]]),
    P([])),
  ...blocco("haSezioni", eyebrow("Ordine del giorno e decisioni", { before: 320 }), ...sezioni("sezioni", true)),
  ...blocco("haAzioni", eyebrow("Attività concordate"),
    tabella([
      ["Attività", 96, false, [forte("{{+azioni}}{{attivita}}"), spacer(40)]],
      ["Responsabile", 48, false, [P([sans("{{responsabile}}", { size: 19 })], { before: 70, after: 70 })]],
      ["Scadenza", 32, true, val("{{scadenza}}", true)],
    ]),
    P([])),
];

const lettera = [
  P([mono("{{luogoData}}", { size: 15, caps: false })], { align: RIGHT, after: 480 }),
  P([sans("Spett.le")], { after: 60 }),
  P([sans("{{clienteNome}}", { font: SANS_SEMI, size: 24, color: T.ink900 })], { after: 20 }),
  P([sans("{{clienteIndirizzo}}")], { after: 20 }),
  ...blocco("clienteAtt", P([sans("c.a. {{clienteAtt}}", { size: 20, color: T.ink400 })])),
  eyebrow("Oggetto", { before: 360, after: 120 }),
  P([sans("{{oggetto}}", { font: SANS_XB, size: 30, color: T.ink900 })], { after: 400, line: 276 }),
  ...paragrafi(),
  P([mono(CO.name)], { before: 460, after: 60 }),
  P([sans("{{firmaNome}}", { font: SANS_SEMI, size: 22, color: T.ink900 })], { after: 20 }),
  P([sans("{{firmaRuolo}}", { size: 20, color: T.ink400 })]),
];

const copia = ["{{modelloRiga}}", "{{conservazioneRiga}}"];
const comune = { titolo: "{{titoloFile}}", riferimento: "{{riferimento}}" };
(async () => {
  await scrivi(documento({ ...comune, copia, children: preventivo }), path.join(OUT, "preventivo.raw.docx"));
  await scrivi(documento({ ...comune, copia, children: protocollato }), path.join(OUT, "documento.raw.docx"));
  await scrivi(documento({ ...comune, copia, children: verbale }), path.join(OUT, "verbale.raw.docx"));
  await scrivi(documento({ ...comune, riferimento: undefined, children: lettera }), path.join(OUT, "lettera.raw.docx"));
})();

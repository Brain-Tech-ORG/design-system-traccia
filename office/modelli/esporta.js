// Dagli scheletri ai due usi: i modelli vuoti da scaricare (office/*.docx, poi
// .dotx) e i dati per l'editor del sito (sito/dati/modelli-word.js).

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const D = require("../../sito/risorse/documenti-modello.js");
const W = require("../../sito/risorse/documenti-word.js");

const ROOT = path.resolve(__dirname, "..", "..");
const BUILD = path.join(__dirname, "build");

// ---- lettura dello zip: indice centrale, dati lasciati compressi ------------
function leggi(file) {
  const b = fs.readFileSync(file);
  let e = b.length - 22;
  while (b.readUInt32LE(e) !== 0x06054b50) e--;
  let p = b.readUInt32LE(e + 16);
  return Array.from({ length: b.readUInt16LE(e + 10) }, () => {
    const metodo = b.readUInt16LE(p + 10), crc = b.readUInt32LE(p + 16), len = b.readUInt32LE(p + 20), misura = b.readUInt32LE(p + 24);
    const n = b.readUInt16LE(p + 28), x = b.readUInt16LE(p + 30), c = b.readUInt16LE(p + 32), loc = b.readUInt32LE(p + 42);
    const nome = b.toString("utf8", p + 46, p + 46 + n);
    const da = loc + 30 + b.readUInt16LE(loc + 26) + b.readUInt16LE(loc + 28);
    p += 46 + n + x + c;
    return { nome, metodo, crc, misura, dati: b.subarray(da, da + len) };
  });
}

const tipi = {};
for (const tipo of ["preventivo", "documento", "verbale", "lettera"]) {
  tipi[tipo] = leggi(path.join(BUILD, tipo + ".docx")).map((p) => {
    if (/\.xml$/.test(p.nome)) {
      let testo = zlib.inflateRawSync(p.dati).toString("utf8");
      // postprocess.py scrive una data fissa: qui diventa quella dell'esportazione
      if (p.nome === "docProps/core.xml") testo = testo.replace(/2026-01-01T00:00:00Z/g, "{{adesso}}");
      if (testo.includes("{{")) return { nome: p.nome, testo };
    }
    return { nome: p.nome, metodo: p.metodo, crc: p.crc, misura: p.misura, b64: p.dati.toString("base64") };
  });
}
// Font, immagini e stili sono identici nei quattro file: si scrivono una volta.
const chiavi = Object.values(tipi).map((v) => new Map(v.map((p) => [p.nome, JSON.stringify(p)])));
const comuni = tipi.preventivo.filter((p) => chiavi.every((m) => m.get(p.nome) === JSON.stringify(p)));
const nomi = new Set(comuni.map((p) => p.nome));
for (const t of Object.keys(tipi)) tipi[t] = tipi[t].filter((p) => !nomi.has(p.nome));
const modelli = { comuni, tipi };

fs.mkdirSync(path.join(ROOT, "sito", "dati"), { recursive: true });
const js = path.join(ROOT, "sito", "dati", "modelli-word.js");
fs.writeFileSync(js, "/* Generato da office/modelli/esporta.js: non modificare a mano. */\nwindow.TrModelliWord = " + JSON.stringify(modelli) + ";\n");
console.log("scritto sito/dati/modelli-word.js", fs.statSync(js).size, "byte;", comuni.length, "parti comuni");

// ---- modelli vuoti ----------------------------------------------------------
// Il testo d'esempio dice che cosa scrivere, non che cosa promettere: tempi,
// pagamenti e garanzie li decide chi firma.
const base = (tipo, extra) => {
  const d = D.nuovo(tipo, []);
  Object.assign(d, {
    numero: tipo === "lettera" ? "" : "AAAA/000", data: "", revisione: "01",
    cliente: { nome: "Nome del destinatario", indirizzo: "Indirizzo — CAP Città (PR)", att: "Ufficio / Referente" },
    oggetto: "Oggetto del documento", sommario: "Sommario in due o tre righe: che cosa contiene il documento e perché lo si invia.",
  }, extra);
  (d.firme || []).forEach((f) => { f.nome = "Nome Cognome"; f.funzione = "Funzione"; });
  return d;
};
const DATA = "GG/MM/AAAA";
const offerta = {
  voci: [1, 2, 3].map(() => ({ descrizione: "Descrizione della voce", dettaglio: "Che cosa comprende, in una riga.", um: "a corpo", quantita: "1", prezzo: "0", iva: "22" })),
  condizioni: [
    { titolo: "Tempi di consegna", testo: "Decorrenza e durata delle attività." },
    { titolo: "Modalità di pagamento", testo: "Scadenze, coordinate e riferimenti dell’ordine." },
    { titolo: "Assistenza e garanzia", testo: "Che cosa è compreso e per quanto tempo." },
    D.nuovo("preventivo", []).condizioni.find((c) => c.titolo === "Esclusioni"),
  ],
};
const vuoti = {
  preventivo: [base("preventivo", offerta), "Preventivo La Traccia"],
  // Stesso scheletro, altra clausola: il software sviluppato passa al cliente.
  "preventivo-sorgenti": [base("preventivo", { ...offerta, noteLegali: D.conProprieta(D.STANDARD.noteLegali(), "sorgenti") }), "Preventivo con cessione dei sorgenti La Traccia"],
  documento: [base("documento", {
    riferimenti: [{ etichetta: "Richiesta dell’ente", valore: "n. … del …" }, { etichetta: "Contratto o CIG", valore: "…" }],
    sezioni: [
      { titolo: "Premessa", testo: "Contesto e scopo del documento." },
      { titolo: "Titolo della sezione", testo: "Testo della sezione. Un elenco si scrive così:\n- prima voce dell’elenco;\n- seconda voce dell’elenco." },
      { titolo: "Conclusioni", testo: "Esito e passi successivi." },
    ],
  }), "Documento protocollato La Traccia"],
  verbale: [base("verbale", {
    oggetto: "Oggetto della riunione", sommario: "", luogo: "Sede / online", orario: "00:00–00:00",
    cliente: { nome: "Nome dell’ente o del cliente", indirizzo: "Indirizzo — CAP Città (PR)", att: "" },
    partecipanti: [{ nome: "Nome Cognome", ente: "La Traccia — funzione" }, { nome: "Nome Cognome", ente: "Ente — funzione" }],
    sezioni: [{ titolo: "Punto all’ordine del giorno", testo: "Che cosa si è discusso.\n- Decisione presa;\n- questione rimasta aperta." }],
    azioni: [{ attivita: "Che cosa va fatto", responsabile: "Nome Cognome", scadenza: DATA }],
  }), "Verbale di riunione La Traccia"],
};
for (const [tipo, [doc, titolo]] of Object.entries(vuoti)) {
  const v = D.vista(doc);
  v.data = DATA;
  v.riferimento = "AAAA/000";
  // In un modello vuoto la data del file e' fissa, cosi' rigenerarlo non lo cambia.
  const bytes = W.componi(modelli, v, titolo, "2026-01-01T00:00:00Z");
  fs.writeFileSync(path.join(BUILD, tipo + ".vuoto.docx"), bytes);
}

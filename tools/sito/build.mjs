#!/usr/bin/env node
// Genera il sito del design system: index.html e sito/*.html.
//
//   node tools/sito/build.mjs            scrive le pagine
//   node tools/sito/build.mjs --check    non scrive: fallisce se sono vecchie
//
// Le fonti sono quelle del repository — README.md per le regole, tokens/ per i
// valori, css/ per le classi, assets/ e office/ per i file — piu' gli esempi in
// tools/sito/demo/. Le pagine generate non si modificano a mano. Quello che e'
// scritto a mano sta in sito/risorse/ (stile e script del sito).
//
// Solo Node, nessuna dipendenza. Nessuna pagina fa richieste di rete — tranne
// l'assistente, se gli si da' un servizio in pagine.mjs, e solo quando gli si
// scrive — e tutto funziona anche aprendo index.html con un doppio clic: per
// questo i dati sono script e non JSON da scaricare.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { markdown, inline, accenti, esc, ancora } from "./markdown.mjs";
import { GRUPPI, PAGINE, MODELLI, GUIDE, ASSISTENTE } from "./pagine.mjs";

const QUI = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(QUI, "..", "..");
const leggi = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const esiste = (p) => fs.existsSync(path.join(ROOT, p));
const errori = [];

// ==== Fonti ==================================================================

// README a sezioni: titolo -> { livello, testo, figli }
function sezioni(src) {
  const out = [];
  let cod = false;
  for (const r of src.split("\n")) {
    if (/^\s*```/.test(r)) cod = !cod;
    const m = !cod && r.match(/^(#{1,6})\s+(.*)$/);
    if (m) out.push({ liv: m[1].length, titolo: m[2].trim(), righe: [] });
    else if (out.length) out.at(-1).righe.push(r);
  }
  return out;
}
const FONTI = { "README.md": sezioni(leggi("README.md")), "COLORI-SEMANTICI.md": sezioni(leggi("COLORI-SEMANTICI.md")) };

// Una sezione con le sue sottosezioni, meno quelle da saltare.
function ramo(titolo, salta = []) {
  const s = FONTI["README.md"];
  const i = s.findIndex((x) => x.titolo === titolo);
  if (i < 0) { errori.push(`README: manca la sezione «${titolo}»`); return []; }
  const out = [s[i]];
  for (let k = i + 1; k < s.length && s[k].liv > s[i].liv; k++) {
    if (salta.includes(s[k].titolo)) { const l = s[k].liv; while (s[k + 1]?.liv > l) k++; continue; }
    out.push(s[k]);
  }
  return out;
}

// In quale pagina e' finita ciascuna ancora del README
const DOVE = new Map();
for (const p of PAGINE) for (const t of p.readme ?? []) for (const s of ramo(t, p.salta)) {
  const a = ancora(s.titolo);
  // il titolo di apertura della pagina non ha un'ancora sua: si va in cima
  if (!DOVE.has(a)) DOVE.set(a, p.slug + ".html" + (s.titolo === t && p.readme[0] === t && !p.demo && !p.vista ? "" : "#" + a));
}

// ---- token ----
function leggiToken() {
  const gruppi = [];
  const css = leggi("tokens/tokens.css");
  const re = /\/\*\s*-{4}\s*(.*?)\s*-{4}([\s\S]*?)\*\/|^[ \t]*(--tr-[\w-]+):\s*([^;]+);[ \t]*(?:\/\*([\s\S]*?)\*\/)?|\/\*([\s\S]*?)\*\//gm;
  let nota = "";
  for (const m of css.matchAll(re)) {
    if (m[1]) { gruppi.push({ nome: accenti(m[1]), voci: [] }); nota = ""; }
    else if (m[3]) {
      gruppi.at(-1).voci.push({ nome: m[3], valore: m[4].trim(), nota: accenti((m[5] || nota || "").replace(/\s+/g, " ").trim()) });
      nota = "";
    } else if (m[6] && gruppi.length) nota = m[6].replace(/\s+/g, " ").trim().slice(0, 220);
  }
  const mappa = new Map(gruppi.flatMap((g) => g.voci).map((v) => [v.nome, v.valore]));
  const risolvi = (v, n = 0) => n > 6 ? v : v.replace(/var\((--tr-[\w-]+)\)/g, (_, x) => risolvi(mappa.get(x) ?? "", n + 1));
  for (const g of gruppi) for (const v of g.voci) { v.finale = risolvi(v.valore); v.colore = /^#[0-9a-f]{3,8}$/i.test(v.finale); }
  return { gruppi, mappa: new Map(gruppi.flatMap((g) => g.voci).map((v) => [v.nome, v.finale])) };
}
const TOKEN = leggiToken();

// ---- classi ----
const CLASSI = (() => {
  const s = new Map();
  for (const f of fs.readdirSync(path.join(ROOT, "css"))) {
    const css = leggi("css/" + f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\("[^"]*"\)/g, "");
    for (const m of css.matchAll(/\.(tr-[a-zA-Z0-9_-]+)/g)) if (!s.has(m[1])) s.set(m[1], "css/" + f);
  }
  return s;
})();
const classiDi = (prefissi) => [...CLASSI.keys()].filter((c) => prefissi.some((p) => c === p || c.startsWith(p + "_") || c.startsWith(p + "-") || c === p + "s")).sort();

// ---- icone ----
const ICONE = fs.readdirSync(path.join(ROOT, "assets/icons")).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4))
  .filter((n) => CLASSI.has("tr-icon--" + n) || errori.push(`icona senza classe: ${n}`) < 0);

const peso = (p) => {
  const n = fs.statSync(path.join(ROOT, p)).size;
  return n < 1024 ? n + " byte" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0).replace(".", ",") + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB";
};

// ==== Pezzi di pagina ==========================================================

const ico = (n, extra = "") => `<span class="tr-icon tr-icon--${n}${extra}" aria-hidden="true"></span>`;

// Codice: quanto basta per orientarsi, con gli inchiostri del sistema.
function colora(src, lang) {
  let t = esc(src);
  if (["html", "vue", "svelte", "jsx", "tsx", ""].includes(lang) && /&lt;\/?[a-zA-Z]/.test(t)) {
    t = t.replace(/&lt;!--[\s\S]*?--&gt;/g, (m) => `<i>${m}</i>`)
      .replace(/(&lt;\/?)([\w.-]+)/g, "$1<b>$2</b>").replace(/=(&quot;[\s\S]*?&quot;)/g, "=<u>$1</u>");
  } else if (["css", "js", "ts", "scss"].includes(lang)) t = t.replace(/\/\*[\s\S]*?\*\//g, (m) => `<i>${m}</i>`);
  else if (lang === "bash") t = t.replace(/(^|\s)(#.*)$/gm, "$1<i>$2</i>");
  return t;
}
const blocco = (src, lang = "") =>
  `<div class="codice"><button class="tr-btn tr-btn--quiet tr-btn--sm codice__copia" type="button" data-copia>${ico("copy")}<span>Copia</span></button><pre tabindex="0"><code>${colora(src.replace(/\s+$/, ""), lang)}</code></pre></div>`;

// Gli esempi si scrivono con i percorsi della radice (assets/…): cosi' li copia
// chi li usa. Nella pagina, che sta in sito/, si risale di un livello.
const risali = (h) => h.replace(/((?:src|href)=")(assets|css|js)\//g, "$1../$2/").replace(/url\((assets)\//g, "url(../$1/");

function esempi(nome) {
  const src = leggi(`tools/sito/demo/${nome}.html`);
  return src.split(/^<!-- @esempio /m).slice(1).map((p, i) => {
    const [testa, ...resto] = p.split(" -->\n");
    const [titolo, ...altri] = testa.split(" | ");
    const opz = ["paper", "nudo", "stretto", "centro", "toast"].includes(altri.at(-1)) ? altri.pop() : "";
    const codice = resto.join(" -->\n").trim();
    for (const m of codice.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) {
      if (c.startsWith("tr-") && !CLASSI.has(c) && c !== "tr-toast__title") errori.push(`demo ${nome}: classe inesistente ${c}`);
    }
    const id = "esempio-" + ancora(titolo);
    return { titolo, id, nota: altri[0] ?? "", codice, html: `
<section class="esempio" id="${id}">
  <div class="esempio__testa">
    <h3 class="esempio__titolo">${esc(titolo)}</h3>${altri[0] ? `\n    <p class="esempio__nota">${esc(altri[0])}</p>` : ""}
  </div>
  <div class="esempio__palco${opz ? " esempio__palco--" + opz : ""}">
${risali(codice.replace(/\s*;?\s*min-height:0/, (m) => m))}
  </div>
  <details class="esempio__codice">
    <summary><span>Codice</span></summary>
    ${blocco(codice, "html")}
  </details>
</section>` };
  });
}

function linkDa(u) {
  if (u.startsWith("#")) {
    const d = DOVE.get(u.slice(1));
    if (!d) errori.push(`README: rimando senza pagina ${u}`);
    return d ?? "per-iniziare.html";
  }
  if (/^(https?:|mailto:)/.test(u)) return u;
  if (u === "index.html") return "componenti.html";
  if (!esiste(u.split("#")[0])) errori.push(`README: file inesistente ${u}`);
  return "../" + u;
}
const inl = (t) => inline(t, linkDa);

// ==== Viste =====================================================================

const hex = (n) => TOKEN.mappa.get(n);
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrasto = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const VISTE = {
  iniziare: () => `
<section class="blocco" id="scegli">
  <h2 class="blocco__titolo">Che cosa ti <em>serve</em></h2>
  <div class="righe">
    <a class="riga" href="#uso-rapido"><b>Costruisco un'interfaccia</b><span>I fogli da caricare e il primo markup.</span>${ico("arrow-right")}</a>
    <a class="riga" href="documenti.html"><b>Preparo un preventivo o una relazione</b><span>L'editor compone il foglio e lo esporta in PDF e in Word.</span>${ico("arrow-right")}</a>
    <a class="riga" href="download.html"><b>Mi serve il logo</b><span>SVG e PNG, con le regole d'uso accanto.</span>${ico("arrow-right")}</a>
    <a class="riga" href="colore.html"><b>Cerco un colore o una misura</b><span>Palette, contrasti e tutti i token con ricerca.</span>${ico("arrow-right")}</a>
  </div>
</section>
<section class="blocco" id="fogli">
  <h2 class="blocco__titolo">I fogli di <em>stile</em></h2>
  <p class="tr-body">L'ordine conta: font, token, libreria, poi solo i fogli che servono.</p>
  <div class="prosa"><div class="prosa__tabella" tabindex="0"><table><thead><tr><th scope="col">File</th><th scope="col">Quando</th><th scope="col">Peso</th></tr></thead><tbody>${[
    ["css/traccia-fonts.css", "Prodotti offline o in rete chiusa; sul web pubblico si usa il CDN"],
    ["tokens/tokens.css", "Sempre"], ["css/traccia.css", "Sempre: è la libreria dei componenti"],
    ["css/traccia-icons.css", "Se ci sono icone, avvisi o messaggi transitori"], ["css/traccia-states.css", "Interfacce software con esiti ed errori"],
    ["css/traccia-categories.css", "Categorie, legende, grafici"], ["css/traccia-time.css", "Cronologia e cronoprogramma"], ["css/traccia-doc.css", "Documenti A4 da stampare"],
  ].map(([f, q]) => `<tr><td><a href="../${f}" download><code>${f}</code></a></td><td>${q}</td><td>${peso(f)}</td></tr>`).join("")}</tbody></table></div></div>
</section>`,

  loghi: () => {
    const l = [["assets/logo-traccia-completo.svg", "Logo completo", "Fondi chiari, quando il logo viaggia da solo"], ["assets/logo-traccia-mark.svg", "Solo il marchio", "A filo: interfacce e documenti"],
      ["assets/logo-traccia-outline.svg", "Sagoma", "Solo watermark negli sfondi"], ["assets/conchiglia.svg", "Conchiglia", "Solo decorazione di sfondo"]];
    return `<section class="blocco" id="file-del-marchio"><h2 class="blocco__titolo">I <em>file</em></h2><div class="loghi">${l.map((x) => logo(...x)).join("")}</div></section>`;
  },

  colore: () => {
    const g = (nome, voci, nota) => `<section class="blocco"><h2 class="blocco__titolo" id="${ancora(nome)}">${nome}</h2>${nota ? `<p class="tr-body">${nota}</p>` : ""}
<div class="campioni">${voci.map((n) => {
      const h = hex("--tr-" + n), b = contrasto(h, "#ffffff");
      return `<button class="campione" type="button" data-copia-testo="var(--tr-${n})" title="Copia var(--tr-${n})"><span class="campione__tinta" style="background:${h}"></span><span class="campione__nome">${n}</span><span class="campione__dato">${h}</span><span class="campione__dato">${b.toFixed(2).replace(".", ",")}:1 sul bianco</span></button>`;
    }).join("")}</div></section>`;
    const opz = ["brand-500", "brand-600", "brand-700", "ink-900", "ink-600", "ink-400", "anthracite", "state-success", "state-warning", "state-danger", "surface", "paper", "surface-tint", "brand-100"];
    const sel = (id, et, def) => `<div class="tr-field tr-select tr-field--with-suffix"><select class="tr-field__control" id="${id}">${opz.map((o) => `<option value="${hex("--tr-" + o)}"${o === def ? " selected" : ""}>${o}</option>`).join("")}</select><label class="tr-field__label" for="${id}">${et}</label><div class="tr-field__assist"></div></div>`;
    return g("Blu di marca", ["brand-50", "brand-100", "brand-200", "brand-300", "brand-400", "brand-500", "brand-600", "brand-700", "brand-800", "brand-900", "brand-950"], "Il blu logo è <code>brand-500</code>. Per il testo piccolo e per i fondi con testo bianco si scende a <code>brand-600</code>.") +
      g("Inchiostri e piani", ["ink-900", "ink-600", "ink-400", "anthracite", "paper", "surface", "surface-tint", "border-soft", "border-soft-2"]) +
      g("Stati", ["state-info", "state-success", "state-warning", "state-danger", "state-critical"], "Solo nelle interfacce software, mai su brochure, slide o stampa.") + `
<section class="blocco" id="prova-del-contrasto"><h2 class="blocco__titolo">Prova del <em>contrasto</em></h2>
  <p class="tr-body">Il testo deve stare ad almeno 4,5:1 dal suo fondo; un elemento grafico ad almeno 3:1.</p>
  <div class="contrasto"><div class="contrasto__scelte">${sel("c-testo", "Testo", "brand-600")}${sel("c-fondo", "Fondo", "surface")}</div>
  <div class="contrasto__prova" id="c-prova"><p>Protocollo n. 2026/0341</p><p>Testo corrente a quindici pixel, come nell'interfaccia.</p></div>
  <p class="contrasto__esito" id="c-esito" role="status"></p></div></section>`;
  },

  tipografia: () => `<section class="blocco" id="specimen"><h2 class="blocco__titolo">Le <em>voci</em></h2><div class="voci">${[
    ["tr-h1", "Titolo display con parola <em>chiave</em>", "Archivo 800 · 48px · maiuscolo"], ["tr-h2", "Titolo di <em>blocco</em>", "Archivo 800 · 32px · maiuscolo"], ["tr-h3", "Titolo di <em>sezione</em>", "Archivo 800 · 22px · maiuscolo"],
    ["tr-body", "Il testo corrente è Archivo 400 in ink/600, con interlinea generosa e una misura che non supera le 62 battute per riga.", "Archivo 400 · 15px · interlinea 1,6"],
    ["tr-mono tr-mono--brand tr-mono--wide", "Eyebrow / kicker", "IBM Plex Mono 600 · tracking 0,22em"], ["tr-mono", "Etichetta tecnica · mm 1.240,5", "IBM Plex Mono 600 · 13px"], ["tr-mono tr-mono--muted", "Metadato · didascalia", "IBM Plex Mono · ink/400"],
  ].map(([c, t, n]) => `<div class="voce"><p class="${c}">${t}</p><div class="voce__dati"><button class="gettone" type="button" data-copia-testo="${c}">${c.split(" ").map((x) => "." + x).join("")}</button><span>${n}</span></div></div>`).join("")}</div></section>`,

  spazi: () => `<section class="blocco" id="scala-degli-spazi"><h2 class="blocco__titolo">Scala degli <em>spazi</em></h2><div class="spazi">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="spazio" type="button" data-copia-testo="var(--tr-space-${n})"><span class="spazio__nome">space-${n}</span><span class="spazio__barra" style="width:var(--tr-space-${n})"></span><span class="spazio__valore">${hex("--tr-space-" + n)}</span></button>`).join("")}</div></section>`,

  icone: () => `<section class="blocco" id="registro"><h2 class="blocco__titolo">Il <em>registro</em></h2>
  <div class="barra-filtri">
    <div class="tr-field tr-field--compact tr-field--with-prefix"><span class="tr-field__prefix">${ico("search")}</span><input class="tr-field__control" id="icone-cerca" type="search" placeholder="Cerca un'icona" aria-label="Cerca un'icona"></div>
    <div class="tr-tabs" role="tablist" aria-label="Che cosa si copia"><button class="tr-tab" role="tab" type="button" aria-selected="true" data-icone="html">Markup</button><button class="tr-tab" role="tab" type="button" aria-selected="false" data-icone="classe">Classe</button><button class="tr-tab" role="tab" type="button" aria-selected="false" data-icone="svg">SVG</button></div>
  </div>
  <div class="icone" id="icone-griglia">${ICONE.map((n) => `<button class="icona" type="button" data-icona="${n}" data-svg="${esc(leggi(`assets/icons/${n}.svg`).trim())}">${ico(n, " tr-icon--lg")}<span>${n}</span></button>`).join("")}</div>
  <p class="vuoto" id="icone-vuoto" hidden>Nessuna icona con questo nome</p></section>`,

  token: () => `<section class="blocco" id="elenco">
  <div class="barra-filtri"><div class="tr-field tr-field--compact tr-field--with-prefix"><span class="tr-field__prefix">${ico("search")}</span><input class="tr-field__control" id="token-cerca" type="search" placeholder="Nome, valore o uso" aria-label="Cerca un token"></div><span class="conteggio" id="token-conteggio" role="status"></span></div>
  ${TOKEN.gruppi.map((g) => `<div class="gruppo-token"><h2 class="gruppo-token__titolo" id="${ancora(g.nome)}">${esc(g.nome)}</h2>${g.voci.map((v) => `<button class="token" type="button" data-copia-testo="var(${v.nome})" title="Copia var(${v.nome})"><span class="token__segno"${v.colore ? ` style="background:${v.finale}"` : ""}></span><span class="token__nome">${v.nome}</span><span class="token__valore">${esc(v.valore)}</span><span class="token__nota">${esc(v.nota)}</span></button>`).join("")}</div>`).join("\n")}
  <p class="vuoto" id="token-vuoto" hidden>Nessun token trovato</p></section>`,

  componenti: () => {
    const c = PAGINE.filter((p) => p.famiglia);
    return [...new Set(c.map((p) => p.famiglia))].map((f) => `<section class="blocco"><h2 class="blocco__titolo" id="${ancora(f)}">${f}</h2><div class="righe">${c.filter((p) => p.famiglia === f).map((p) => `<a class="riga" href="${p.slug}.html"><b>${p.nome}</b><span>${esc(p.lead)}</span><code>.${p.classi[0]}</code></a>`).join("")}</div></section>`).join("\n");
  },

  toast: () => `<section class="blocco" id="prova"><h2 class="blocco__titolo">Dal <em>vivo</em></h2><p class="tr-body">Compare in basso a destra, con l'entrata e la durata previste. L'errore resta finché non lo si chiude.</p><div class="tr-btn-group" style="margin-top:24px"><button class="tr-btn tr-btn--secondary" type="button" data-toast="success">${ico("save")}<span>Conferma</span></button><button class="tr-btn tr-btn--secondary" type="button" data-toast="danger">${ico("alert")}<span>Errore</span></button></div></section>`,

  modelli: () => `<div class="modelli">${MODELLI.map((m) => {
    if (!esiste(`sito/anteprime/${m.anteprima}.png`)) errori.push(`manca l'anteprima ${m.anteprima}.png: tools/sito/anteprime.sh`);
    return `<section class="modello" id="${ancora(m.nome)}"><div class="modello__foglio"><img src="anteprime/${m.anteprima}.png" alt="Prima pagina del modello ${m.nome}" loading="lazy"></div><div class="modello__testo"><p class="modello__codice">${m.codice}</p><h2 class="modello__nome">${m.nome}</h2><p class="tr-body">${m.testo}</p><ul class="file">${m.file.filter((f) => esiste(f) || errori.push(`file mancante ${f}`) < 0).map((f) => `<li><a class="tr-btn tr-btn--secondary" href="../${f}" download>${ico("download")}<span>${{ dotx: "Modello Word", docx: "Documento Word", xlsx: "Foglio Excel" }[f.split(".").pop()]}</span></a><span>.${f.split(".").pop()} · ${peso(f)}</span></li>`).join("")}</ul>${m.tipo ? `<a class="tr-btn tr-btn--primary" href="documento.html?nuovo=${m.tipo}"><span>Compila qui</span>${ico("arrow-right")}</a>` : ""}</div></section>`;
  }).join("")}</div>
<section class="blocco prosa" id="quale-file"><h2>Quale dei due file Word</h2><p>Il <strong>modello</strong> (.dotx) si apre come documento nuovo: il file di partenza non si sovrascrive. È quello da tenere sul computer. Il <strong>documento</strong> (.docx) è identico e serve dove i modelli non si aprono: telefono, Google Documenti, anteprime.</p><p>I modelli non si ritoccano in Word: si rigenerano dallo script, e la modifica fatta a mano si perderebbe. Vedi le <a href="regole-documenti.html">regole dei documenti</a>.</p></section>`,

  archivio: () => `
<div class="archivio" id="archivio">
  <div class="archivio__nuovi" aria-label="Nuovo documento">${[["preventivo", "Preventivo"], ["documento", "Documento protocollato"], ["verbale", "Verbale"], ["lettera", "Lettera"]].map(([t, n], i) => `<a class="tr-btn tr-btn--${i ? "secondary" : "primary"}" href="documento.html?nuovo=${t}">${ico("plus")}<span>${n}</span></a>`).join("")}</div>
  <dl class="tr-facts archivio__dati" id="a-dati"></dl>
  <div class="barra-filtri">
    <div class="tr-field tr-field--compact tr-field--with-prefix"><span class="tr-field__prefix">${ico("search")}</span><input class="tr-field__control" id="a-cerca" type="search" placeholder="Numero, cliente, oggetto" aria-label="Cerca nell'archivio"></div>
    <div class="tr-tabs" role="tablist" aria-label="Tipo di documento" id="a-tipi"></div>
  </div>
  <div id="a-elenco"></div>
  <div class="archivio__piede">
    <p class="tr-body">I documenti restano <strong>in questo browser</strong>, su questo computer: il sito non li invia a nessuno e non ne ha una copia. Per spostarli, o per non perderli, esporta l'archivio.</p>
    <div class="tr-btn-group"><button class="tr-btn tr-btn--quiet" type="button" id="a-esporta">${ico("download")}<span>Esporta archivio</span></button><button class="tr-btn tr-btn--quiet" type="button" id="a-importa">${ico("upload")}<span>Importa</span></button><input type="file" id="a-file" accept=".json,application/json" hidden></div>
  </div>
</div>
<noscript><div class="tr-notice tr-notice--warning"><p>L'archivio ha bisogno di JavaScript. I <a href="modelli.html">modelli da scaricare</a> funzionano comunque.</p></div></noscript>`,

  editor: () => `
<div class="editor" id="editor" data-vista="modulo">
  <div class="editor__barra">
    <a class="tr-btn tr-btn--neutral tr-btn--sm" href="documenti.html"><span>Archivio</span></a>
    <div class="editor__nome"><h1 id="e-nome"></h1><span id="e-salvato" role="status"></span></div>
    <div class="tr-tabs editor__viste" role="tablist" aria-label="Vista"><button class="tr-tab" role="tab" type="button" aria-selected="true" data-vista="modulo">Compila</button><button class="tr-tab" role="tab" type="button" aria-selected="false" data-vista="foglio">Anteprima</button></div>
    <div class="tr-btn-group editor__azioni"><button class="tr-btn tr-btn--secondary tr-btn--sm" type="button" id="e-word">${ico("download")}<span>Word</span></button><button class="tr-btn tr-btn--primary tr-btn--sm" type="button" id="e-stampa">${ico("file")}<span>Stampa o PDF</span></button></div>
  </div>
  <form class="editor__modulo" id="e-modulo" autocomplete="off" novalidate></form>
  <div class="editor__foglio" id="e-foglio"><div class="editor__avvisi" id="e-avvisi"></div><div class="editor__scala" id="e-scala"><div id="e-pagine"></div></div></div>
</div>
<noscript><div class="tr-notice tr-notice--warning"><p>L'editor ha bisogno di JavaScript. I <a href="modelli.html">modelli da scaricare</a> funzionano comunque.</p></div></noscript>`,

  firma: () => {
    const f = leggi("email/firma-email.html"), t = leggi("email/firma-email.txt").split("--- da qui in poi ---")[1].trim();
    const campo = (id, et, ph, val = "") => `<div class="tr-field"><input class="tr-field__control" id="${id}" type="text" placeholder="${ph}" value="${val}"><label class="tr-field__label" for="${id}">${et}</label><div class="tr-field__assist"></div></div>`;
    return `<section class="blocco" id="componi"><h2 class="blocco__titolo">Componi la <em>tua</em></h2><div class="firma"><div class="firma__campi">${campo("f-nome", "Nome e cognome", "Nome Cognome")}${campo("f-ruolo", "Ruolo", "Ruolo aziendale")}${campo("f-tel", "Telefono", "+39 0835 336836", "+39 0835 336836")}${campo("f-mail", "Email", "info@latraccia.it", "info@latraccia.it")}
<div class="tr-btn-group"><button class="tr-btn tr-btn--primary" type="button" id="f-copia">${ico("copy")}<span>Copia la firma</span></button><button class="tr-btn tr-btn--secondary" type="button" id="f-html"><span>Copia l'HTML</span></button><button class="tr-btn tr-btn--secondary" type="button" id="f-testo"><span>Copia il testo</span></button></div>
<p class="tr-body">In Gmail: Impostazioni, Generali, Firma. In Outlook: Nuovo messaggio, Firma, Firme. Si incolla la prima, così com'è.</p></div><div class="firma__prova" id="f-prova"></div></div></section>
<script>window.TrFirma=${JSON.stringify({ html: f.slice(f.indexOf("-->") + 3).trim(), testo: t }).replace(/</g, "\\u003c")};</script>`;
  },

  download: () => {
    const el = (titolo, id, voci) => `<section class="blocco"><h2 class="blocco__titolo" id="${id}">${titolo}</h2><ul class="elenco-file">${voci.map(([p, n]) => (esiste(p) || errori.push(`file mancante ${p}`) < 0) && `<li><a href="../${p}" download>${ico("download")}<span>${n ?? path.basename(p)}</span></a><span>${path.extname(p).slice(1)} · ${peso(p)}</span></li>`).join("")}</ul></section>`;
    const dir = (d, re) => fs.readdirSync(path.join(ROOT, d)).filter((f) => re.test(f)).map((f) => [d + "/" + f]);
    return `<section class="blocco"><h2 class="blocco__titolo" id="loghi">Loghi</h2><p class="tr-body">L'SVG per il web e la stampa, il PNG trasparente per Word e PowerPoint. Le regole d'uso stanno in <a href="marca.html">Marca</a>.</p><div class="loghi">${[
      ["assets/logo-traccia-completo.svg", "Logo completo", "Fondi chiari"], ["assets/logo-traccia-mark.svg", "Solo il marchio", "A filo"], ["assets/logo-traccia-outline.svg", "Sagoma", "Solo sfondi"], ["assets/conchiglia.svg", "Conchiglia", "Solo sfondi"],
      ...["gepadial", "teledial", "lurto", "gedon"].map((n) => [`assets/prodotti/${n}.svg`, n[0].toUpperCase() + n.slice(1), "Nome del prodotto"]),
    ].map((x) => logo(...x)).join("")}</div></section>` +
      el("Modelli Word ed Excel", "modelli", MODELLI.flatMap((m) => m.file.map((f) => [f, `${m.nome}`]))) +
      el("Fogli di stile, token e script", "codice", [["tokens/tokens.css"], ["tokens/tokens.json"], ...dir("css", /\.css$/), ...dir("js", /\.js$/)]) +
      el("Icone", "icone", dir("assets/icons", /\.svg$/)) +
      el("Font", "font", [...dir("assets/fonts", /woff2$/), ...dir("assets/fonts/ttf", /ttf$/), ...dir("assets/fonts", /^OFL/)]) +
      el("Firma email e certificazioni", "altro", [["email/firma-email.html"], ["email/firma-email.txt"], ["assets/certificazioni.png"]]) +
      el("Stampati · Stand SIN 2026", "stampati", [...dir("print/stand-sin-2026/esecutivo", /pdf$/), ...dir("print/stand-sin-2026/proposte", /pdf$/)]);
  },
};
function logo(p, nome, nota) {
  return `<div class="logo"><div class="logo__palco"><img src="../${p}" alt="${nome}"></div><p class="logo__nome">${nome}</p><p class="logo__nota">${nota}</p><div class="tr-btn-group"><a class="tr-btn tr-btn--secondary tr-btn--sm" href="../${p}" download>SVG</a><button class="tr-btn tr-btn--secondary tr-btn--sm" type="button" data-png="${path.basename(p, ".svg")}" data-svg="${esc(leggi(p))}">PNG</button></div></div>`;
}

// ==== Pagine ====================================================================

const INDICE = [];
const indicizza = (tipo, titolo, dove, testo = "", copia) => INDICE.push({ t: tipo, n: titolo, u: dove, d: testo.slice(0, 140), ...(copia ? { c: copia } : {}) });

// Quello che l'assistente sa: il testo delle pagine, a sezioni. Si ricava dalle
// pagine stesse, cosi' non puo' dire una cosa diversa da loro.
const SAPERE = [];
const conosci = (p, t, id, x, c = []) => {
  if (x.length || c.length) SAPERE.push({ p: p.nome, t, u: p.nascosta ? "sito/documenti.html" : `sito/${p.slug}.html${id ? "#" + id : ""}`, x, c });
};
// Una riga di tabella da sola non si capisce: porta con se' le intestazioni.
const distesa = (t) => {
  const celle = (r) => [...r.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((m) => m[1]);
  const [testa, ...righe] = [...t.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => celle(m[1]));
  return righe.map((r) => `<p>${r.map((c, i) => (i && testa[i]?.trim() ? `${testa[i]}: ${c}` : c)).filter((c) => c.trim()).join(" | ")}</p>`).join("");
};
const chiaro = (h) => h.replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").replace(/ ([.,;:!?»)])(?![\w-])/g, "$1").replace(/([«(]) /g, "$1").trim();
function sezioniDi(p, html) {
  const codici = [];
  const h = html.replace(/<(script|noscript|select)[\s\S]*?<\/\1>/g, "")
    .replace(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g, (_, c) => `\u0001${codici.push(c.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&")) - 1}\u0002`)
    .replace(/<button class="tr-btn tr-btn--quiet tr-btn--sm codice__copia"[\s\S]*?<\/button>/g, "");
  const teste = [...h.matchAll(/<h([2-4])([^>]*)>([\s\S]*?)<\/h\1>/g)];
  teste.forEach((m, i) => {
    const id = m[2].match(/ id="([^"]+)"/)?.[1] ?? [...h.slice(0, m.index).matchAll(/<section[^>]* id="([^"]+)"/g)].at(-1)?.[1];
    const dentro = h.slice(m.index + m[0].length, teste[i + 1]?.index), c = [];
    const x = dentro.replace(/\u0001(\d+)\u0002/g, (_, n) => { c.push(codici[n]); return "\n"; })
      .replace(/\n/g, " ").replace(/<table[\s\S]*?<\/table>/g, distesa).replace(/<\/(p|li|tr|dt|dd|div|a|button|h\d)>/g, "\n")
      .replace(/<\/span>\s*<span/g, "</span> <span").split("\n").map(chiaro).filter((t) => t.length > 2);
    // le classi e le icone sono un elenco solo, non una riga per nome
    conosci(p, chiaro(m[3]), id, ["classi", "registro"].includes(id) ? [x.join(", ")] : x, c);
  });
}

function corpo(p) {
  let html = "";
  const toc = [];
  if (!p.nascosta) conosci(p, p.nome, "", [p.lead]);
  if (p.demo) {
    const e = esempi(p.demo);
    if (p.simbolo) html += risali(leggi("tools/sito/demo/_simbolo.html"));
    html += `<div class="esempi">${e.map((x) => x.html).join("\n")}</div>`;
    e.forEach((x) => { toc.push([x.titolo, x.id]); conosci(p, x.titolo, x.id, x.nota ? [accenti(x.nota)] : [], [x.codice]); });
  }
  if (p.vista) {
    const v = VISTE[p.vista]();
    if (!p.editor) sezioniDi(p, v);
    for (const m of v.matchAll(/<h2 class="(?:blocco__titolo|gruppo-token__titolo|modello__nome)"(?: id="([^"]+)")?>([\s\S]*?)<\/h2>/g)) {
      const id = m[1] ?? v.slice(0, m.index).match(/[\s\S]*<section class="(?:blocco|modello)" id="([^"]+)"/)?.[1];
      if (id) toc.push([m[2].replace(/<[^>]+>/g, ""), id]);
    }
    html = p.demo ? (["icone", "loghi"].includes(p.vista) ? v + html : html + v) : v;
  }
  const prosa = html.length;
  if (p.regole) {
    html += `<section class="blocco prosa" id="regole"><h2>Regole</h2><ul>${p.regole.map((r) => `<li>${inl(r)}</li>`).join("")}</ul></section>`;
    toc.push(["Regole", "regole"]);
  }
  for (const [k, t] of (p.readme ?? []).entries()) {
    const r = ramo(t, p.salta);
    if (!r.length) continue;
    const scarto = r[0].liv - 2;
    const src = r.map((s) => "#".repeat(Math.max(2, s.liv - scarto)) + " " + s.titolo + "\n" + s.righe.join("\n")).join("\n");
    const m = markdown(src, { link: linkDa, codice: blocco });
    html += `<section class="blocco prosa">${m.html}</section>`;
    m.titoli.filter((x) => x.liv <= 3).forEach((x) => { toc.push([x.testo, x.id, x.liv === 3]); });
  }
  if (p.altro) {
    const s = FONTI[p.altro];
    const src = s.map((x, i) => (i ? "#".repeat(x.liv + 1) : "##") + " " + x.titolo + "\n" + x.righe.join("\n")).join("\n");
    const m = markdown(src, { link: linkDa, codice: blocco });
    html += `<section class="blocco prosa">${m.html}</section>`;
    m.titoli.filter((x) => x.liv <= 3).forEach((x) => toc.push([x.testo, x.id, x.liv === 3]));
  }
  if (p.classi) {
    const c = classiDi(p.classi);
    if (!c.length) errori.push(`${p.slug}: nessuna classe per ${p.classi}`);
    html += `<section class="blocco" id="classi"><h2 class="blocco__titolo">Le <em>classi</em></h2><p class="tr-body">Lette dai fogli di stile. Un clic copia il nome.</p><div class="gettoni">${c.map((x) => `<button class="gettone" type="button" data-copia-testo="${x}">.${x}</button>`).join("")}</div></section>`;
    toc.push(["Le classi", "classi"]);
    c.forEach((x) => indicizza("Classe", "." + x, `sito/${p.slug}.html#classi`, p.nome, x));
  }
  sezioniDi(p, html.slice(prosa));
  const visti = new Set();
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  ids.forEach((x) => visti.has(x) ? errori.push(`${p.slug}: id ripetuto ${x}`) : visti.add(x));
  toc.forEach((x) => visti.has(x[1]) || errori.push(`${p.slug}: ancora senza elemento ${x[1]}`));
  return { html, toc };
}

const versione = accenti("Rev. 2026");
function menu(attiva, base) {
  const link = (p) => `<a href="${base}${p.slug}.html"${p.slug === attiva ? ' aria-current="page"' : ""}>${p.nome}</a>`;
  return GRUPPI.map((g) => {
    const v = PAGINE.filter((p) => p.gruppo === g && !p.nascosta);
    return `<div class="menu__gruppo"><p class="menu__titolo">${g}</p>${v.map(link).join("")}</div>`;
  }).join("");
}

function guscio({ base, sito, slug, titolo, contenuto, classe = "", script = [], css = [], descrizione = "" }) {
  return `<!doctype html>
<!-- Generato da tools/sito/build.mjs: non modificare a mano. -->
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titolo}</title>
<meta name="description" content="${esc(descrizione)}">
<link rel="icon" href="${base}assets/logo-traccia-mark.svg" type="image/svg+xml">
${["css/traccia-fonts.css", "tokens/tokens.css", "css/traccia.css", "css/traccia-icons.css", "css/traccia-states.css", "css/traccia-categories.css", "css/traccia-time.css", ...css, "sito/risorse/sito.css"].map((c) => `<link rel="stylesheet" href="${base}${c}">`).join("\n")}
</head>
<body class="tr-page sito ${classe}" data-base="${base}"${ASSISTENTE.servizio ? ` data-assistente="${esc(ASSISTENTE.servizio)}" data-chiave-pubblica="${esc(ASSISTENTE.chiavePubblica)}"` : ""}>
<script>try { if (localStorage.getItem("tr-sito-menu") === "ridotto") { document.body.classList.add("menu-ridotto"); } } catch (e) { /* resta aperto */ }</script>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header class="lato" id="lato">
  <div class="lato__testa">
    <a class="tr-brandmark" href="${base}index.html" aria-label="La Traccia, design system: pagina iniziale"><img class="tr-brandmark__logo" src="${base}assets/logo-traccia-mark.svg" alt=""><span class="tr-brandmark__wordmark">traccia</span></a>
    <button class="tr-btn tr-btn--secondary tr-btn--sm lato__apri" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <button class="tr-btn tr-btn--icon tr-btn--sm lato__riduci" type="button" aria-label="Menu laterale" aria-expanded="true" aria-controls="menu" title="Riduci il menu">${ico("chevron-down")}</button>
  </div>
  <button class="cerca-apri" type="button" data-cerca aria-label="Cerca" title="Cerca">${ico("search")}<span>Cerca</span><kbd>/</kbd></button>
  <button class="chiedi-apri" type="button" data-chiedi aria-controls="assistente" aria-expanded="false" title="Chiedi all'assistente"><span>Chiedi<i> all'assistente</i></span><kbd>?</kbd></button>
  <nav class="menu" id="menu" aria-label="Sezioni">${menu(slug, sito)}</nav>
</header>
${contenuto}
<dialog class="cerca" id="cerca" aria-label="Cerca nel design system">
  <div class="cerca__campo">${ico("search", " tr-icon--lg")}<input type="search" id="cerca-testo" placeholder="Componenti, token, icone, regole, file" aria-label="Cerca" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="cerca-esiti"><button class="tr-btn tr-btn--icon tr-btn--sm" type="button" data-chiudi aria-label="Chiudi la ricerca">${ico("close")}</button></div>
  <ul class="cerca__esiti" id="cerca-esiti" role="listbox" aria-label="Risultati"></ul>
  <div class="cerca__piede"><p class="cerca__nota" id="cerca-nota" role="status"></p><button class="tr-btn tr-btn--primary tr-btn--sm" type="button" data-chiedi="cerca"><span>Chiedi all'assistente</span></button></div>
</dialog>
<aside class="assistente" id="assistente" aria-label="Assistente" hidden></aside>
<div class="tr-toast-region" id="messaggi" role="status" aria-live="polite"></div>
<script src="${base}js/tr-select.js"></script>
<script src="${base}js/tr-parallax.js"></script>
<script src="${sito}dati/indice.js" defer></script>
<script src="${sito}risorse/sito.js"></script>
<script src="${sito}risorse/assistente.js"></script>
${script.map((s) => `<script src="${sito}risorse/${s}"></script>`).join("\n")}
</body>
</html>
`;
}

function piede(base, certificazioni) {
  return `<footer class="tr-footer"><span class="tr-brandmark"><img class="tr-brandmark__logo" src="${base}assets/logo-traccia-mark.svg" alt="La Traccia"><span class="tr-brandmark__wordmark">traccia</span></span><span class="tr-footer__contacts"><a class="tr-footer__contact" href="mailto:info@latraccia.it"><span class="tr-dot"></span>info@latraccia.it</a><span class="tr-footer__ref">Design system · ${versione}</span></span>${certificazioni ? `<div class="tr-footer__certs"><span class="tr-footer__certs-label">Certificazioni</span><span class="tr-footer__certs-list">ISO 9001:2015 · ISO 13485:2016 · ISO/IEC 27001:2022 · UNI PdR 125 · UNI EN ISO 14001:2015 · UNI ISO 37001:2025 · PASS 24000:2022</span><span class="tr-footer__certs-line"></span><img class="tr-footer__certs-badges" src="${base}assets/certificazioni.png" alt="IMQ Certified — SI Cert"></div>` : ""}</footer>`;
}

function pagina(p) {
  const { html, toc } = corpo(p);
  const nudo = p.titolo.replace(/<[^>]+>/g, "");
  if (!p.nascosta) indicizza("Pagina", p.nome, `sito/${p.slug}.html`, p.lead);
  if (p.slug !== "token") toc.forEach(([t, id]) => indicizza("Sezione", t, `sito/${p.slug}.html#${id}`, p.nome));
  if (p.editor) return guscio({ base: "../", sito: "", slug: "documenti", titolo: "Editor documenti — La Traccia Design System", classe: "sito--editor", script: p.script, css: ["css/traccia-doc.css"], contenuto: `<main class="corpo corpo--editor" id="contenuto">${html}</main>` });
  const seq = GRUPPI.flatMap((g) => PAGINE.filter((x) => x.gruppo === g && !x.nascosta)), i = seq.indexOf(p);
  const vicini = [seq[i - 1], seq[i + 1]];
  const contenuto = `<div class="corpo${p.largo ? " corpo--largo" : ""}">
<main class="pagina" id="contenuto">
  <div class="tr-eyebrow"><span class="tr-eyebrow__label">${p.famiglia ? `${p.gruppo} · ${p.famiglia}` : p.gruppo}</span><span class="tr-eyebrow__line"></span></div>
  <h1 class="tr-h1 pagina__titolo">${p.titolo}</h1>
  <p class="pagina__lead">${esc(p.lead)}</p>
  ${p.css ? `<p class="pagina__file">${p.css.map((c) => `<a href="../${c}" download title="Scarica ${c}">${ico("file", " tr-icon--sm")}${c}</a>`).join("")}</p>` : ""}
${html}
  <nav class="vicini" aria-label="Pagine vicine">${vicini.map((v, k) => v ? `<a href="${v.slug}.html"><span>${k ? "Continua con" : "Prima"}</span><b>${v.nome}</b></a>` : "<span></span>").join("")}</nav>
  ${piede("../")}
</main>
${!p.largo && toc.length > 2 ? `<nav class="indice" aria-label="In questa pagina"><p class="menu__titolo">In questa pagina</p>${toc.map(([t, id, sotto]) => `<a href="#${id}"${sotto ? ' class="indice__sotto"' : ""}>${esc(t)}</a>`).join("")}</nav>` : ""}
</div>`;
  return guscio({ base: "../", sito: "", slug: p.slug, titolo: `${nudo} — La Traccia Design System`, contenuto, script: p.script, css: [], descrizione: p.lead });
}

function home() {
  const n = PAGINE.filter((p) => p.famiglia).length;
  const nTok = TOKEN.gruppi.reduce((a, g) => a + g.voci.length, 0);
  const riga = (u, t, d) => `<a class="riga" href="sito/${u}.html"><b>${t}</b><span>${d}</span>${ico("arrow-right")}</a>`;
  const contenuto = `<div class="corpo corpo--largo">
<main class="pagina home" id="contenuto">
  <section class="home__testa tr-watermark-host">
    <img class="tr-watermark tr-watermark--top-right" src="assets/logo-traccia-outline.svg" alt="" aria-hidden="true">
    <div class="tr-eyebrow"><span class="tr-eyebrow__label">Design system</span><span class="tr-eyebrow__line"></span><span class="tr-eyebrow__note">${versione}</span></div>
    <h1 class="tr-h1">Un sistema, tre formati,<br>una sola <em>traccia</em></h1>
    <p class="pagina__lead">Regole, componenti e documenti de La Traccia: per chi progetta un'interfaccia, per chi scrive un preventivo, per chi cerca solo il logo.</p>
    <button class="home__cerca" type="button" data-cerca>${ico("search", " tr-icon--lg")}<span>Cerca un componente, un colore, un file</span><kbd>/</kbd></button>
    <p class="home__chiedi">Non sai come si chiama? <button class="tr-btn tr-btn--primary" type="button" data-chiedi><span>Chiedi all'assistente</span>${ico("arrow-right")}</button></p>
  </section>
  <section class="home__sezioni">
    <div class="home__sezione"><h2 class="tr-h3">Docu<em>menti</em></h2><div class="righe">
      ${riga("documento", "Nuovo preventivo", "Si compila, si vede il foglio, esce in PDF o in Word.").replace("documento.html", "documento.html?nuovo=preventivo")}
      ${riga("documenti", "Archivio", "Preventivi, documenti protocollati, verbali e lettere.")}
      ${riga("modelli", "Modelli da scaricare", "Word ed Excel, vuoti, con testata e font già dentro.")}
      ${riga("firma-email", "Firma email", "Tre campi, poi si incolla in Gmail o in Outlook.")}</div></div>
    <div class="home__sezione"><h2 class="tr-h3">Compo<em>nenti</em></h2><div class="righe">
      ${riga("componenti", "Tutti i componenti", `${n} pagine con esempio vivo, codice e regole d'uso.`)}
      ${riga("azioni", "Azioni", "Cinque varianti, distinte dal solo inchiostro.")}
      ${riga("campo", "Campo", "Etichetta flottante in solo CSS.")}
      ${riga("icone", "Icone", `${ICONE.length} segni su griglia 24, da copiare con un clic.`)}</div></div>
    <div class="home__sezione"><h2 class="tr-h3">Fonda<em>menti</em></h2><div class="righe">
      ${riga("per-iniziare", "Per iniziare", "Che cosa caricare e in che ordine.")}
      ${riga("colore", "Colore", "Un solo hue, con la prova del contrasto.")}
      ${riga("token", "Tutti i token", `${nTok} valori con il loro compito, e la ricerca.`)}
      ${riga("marca", "Marca", "Logo, wordmark, nomi dei prodotti.")}</div></div>
  </section>
  ${piede("", true)}
</main></div>`;
  return guscio({ base: "", sito: "sito/", slug: "", titolo: "La Traccia — Design System", contenuto, classe: "sito--home", descrizione: "Il design system de La Traccia: regole, componenti, token, icone e documenti." });
}

// ==== Scrittura ==================================================================

const uscite = new Map([["index.html", home()]]);
for (const p of PAGINE) uscite.set(`sito/${p.slug}.html`, pagina(p));
TOKEN.gruppi.forEach((g) => g.voci.forEach((v) => indicizza("Token", v.nome, "sito/token.html?q=" + v.nome, v.finale + (v.nota ? " · " + v.nota : ""), `var(${v.nome})`)));
ICONE.forEach((n) => indicizza("Icona", n, "sito/icone.html?q=" + n, "tr-icon--" + n));
MODELLI.forEach((m) => m.file.forEach((f) => indicizza("File", `${m.nome} (.${f.split(".").pop()})`, f, m.testo)));
["logo-traccia-completo.svg", "logo-traccia-mark.svg", "logo-traccia-outline.svg", "conchiglia.svg"].forEach((f) => indicizza("File", f, "sito/download.html#loghi", "Logo e marchio"));
uscite.set("sito/dati/indice.js", "/* Generato da tools/sito/build.mjs: non modificare a mano. */\nwindow.TrIndice = " + JSON.stringify(INDICE).replace(/\},\{/g, "},\n{") + ";\n");


// Le conoscenze dell'assistente: le sezioni, le guide all'uso del sito, i file.
// Uno script per il browser, un JSON che il servizio legge dal sito pubblicato.
const daSapere = [
  ...GUIDE.map((g) => ({ p: "Uso del sito", t: g.titolo, u: g.dove, x: g.testo, c: [] })),
  ...SAPERE,
  ...MODELLI.flatMap((m) => m.file.map((f) => ({ p: "File da scaricare", t: `${m.nome}, .${f.split(".").pop()}`, u: f, x: [m.testo], c: [] }))),
];
for (const s of daSapere) {
  const [f, a] = s.u.split("#"), g = f.split("?")[0];
  if (!uscite.has(g) && !esiste(g)) errori.push(`conoscenze: «${s.t}» porta a ${s.u}, che non esiste`);
  else if (a && !uscite.get(g)?.includes(` id="${a}"`)) errori.push(`conoscenze: «${s.t}» porta all'ancora rotta ${s.u}`);
}
const righeSapere = `[\n${daSapere.map((s) => JSON.stringify(s)).join(",\n")}\n]`, avvertenza = "/* Generato da tools/sito/build.mjs: non modificare a mano. */\n";
uscite.set("sito/dati/conoscenze.js", `${avvertenza}window.TrConoscenze = ${righeSapere};\n`);
uscite.set("sito/dati/assistente.json", `{"pagine":${JSON.stringify(PAGINE.filter((p) => !p.nascosta).map((p) => [p.gruppo, p.nome, `sito/${p.slug}.html`, p.lead]))},\n"conoscenze":${righeSapere}}\n`);
uscite.set("supabase/functions/assistente/ricerca.js", "/* Copia di sito/risorse/assistente-ricerca.js, scritta da tools/sito/build.mjs: si modifica l'originale. */\n" + leggi("sito/risorse/assistente-ricerca.js"));

// Ogni rimando interno deve arrivare da qualche parte
for (const [f, h] of uscite) if (f.endsWith(".html")) for (const m of h.matchAll(/(?:href|src)="([^"#?]*)(\?[^"#]*)?(?:#([^"]*))?"/g)) {
  if (/^(https?:|mailto:|tel:|data:)/.test(m[1])) continue;
  const d = m[1] ? path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])) : f;
  if (!uscite.has(d) && !esiste(d)) errori.push(`${f}: rimando rotto a ${d}`);
  else if (m[3] && uscite.has(d) && !uscite.get(d).includes(` id="${m[3]}"`)) errori.push(`${f}: ancora rotta ${d}#${m[3]}`);
}

if (errori.length) { console.error("Errori:\n  " + [...new Set(errori)].join("\n  ")); process.exit(1); }

if (process.argv.includes("--check")) {
  const vecchi = [...uscite].filter(([f, t]) => !esiste(f) || leggi(f) !== t).map(([f]) => f);
  if (vecchi.length) { console.error("Da rigenerare (node tools/sito/build.mjs):\n  " + vecchi.join("\n  ")); process.exit(1); }
  console.log("il sito e' aggiornato:", uscite.size, "file");
} else {
  for (const [f, t] of uscite) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), t); }
  console.log("scritti", uscite.size, "file;", INDICE.length, "voci nell'indice di ricerca");
}

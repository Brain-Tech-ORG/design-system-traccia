// Markdown -> HTML, il minimo che serve a README.md e COLORI-SEMANTICI.md:
// titoli, paragrafi a capo libero, elenchi, tabelle, codice, link, immagini.
// Nessuna dipendenza, perche' la vetrina si deve poter rigenerare senza rete.

export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// La stessa regola di GitHub, cosi' i rimandi interni del README valgono anche qui.
export const ancora = (t) =>
  t.toLowerCase().replace(/[`*_]/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[^\p{L}\p{N}\- ]/gu, "").trim().replace(/ /g, "-");

// Le fonti scrivono gli accenti con l'apostrofo («e'», «perche'»): comodo da
// tastiera, sbagliato in pagina. Solo parole note: «un po'» resta com'e'.
const ACCENTI = {
  e: "è", E: "È", "c'e": "c'è", "C'e": "C'è", "cos'e": "cos'è", "dov'e": "dov'è", "com'e": "com'è", "cioe": "cioè", piu: "più", Piu: "Più", puo: "può", Puo: "Può",
  cosi: "così", rifa: "rifà", realta: "realtà", Cosi: "Così", gia: "già", Gia: "Già", giu: "giù", ne: "né", Ne: "Né", se: "sé", si: "sì", Si: "Sì", li: "lì", Li: "Lì", la: "là", La: "Là", da: "dà", qualita: "qualità",
  meta: "metà", Meta: "Metà", sara: "sarà", dira: "dirà", dovra: "dovrà", potra: "potrà", verra: "verrà", servira: "servirà", apporra: "apporrà", fara: "farà", pero: "però", Pero: "Però", cio: "ciò", Cio: "Ciò",
};
const RE = /(^|[^\p{L}])((?:[cC]|[cC]os|[dD]ov|[cC]om)'e|[\p{L}]+)'(?![\p{L}\d])/gu;
export const accenti = (t) =>
  t.replace(RE, (m, prima, p) => {
    if (ACCENTI[p]) return prima + ACCENTI[p];
    if (/(it|et|ert|ont|st)a$/.test(p)) return prima + p.slice(0, -1) + "à";
    if (/[aei]ra$/.test(p)) return prima + p.slice(0, -1) + "à";
    if (/ch[e]$/.test(p)) return prima + p.slice(0, -1) + "é";
    if (/(tt|rt|r)u$/.test(p)) return prima + p.slice(0, -1) + "ù";
    return m;
  });

export function inline(t, link) {
  const cod = [];
  t = t.replace(/`([^`]+)`/g, (_, c) => `\u0000${cod.push(c) - 1}\u0000`);
  t = esc(accenti(t));
  t = t.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, a, u) => `<img src="${link(u)}" alt="${a}">`);
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, a, u) => `<a href="${link(u)}">${a}</a>`);
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(cod[i])}</code>`);
}

export function markdown(src, { link = (u) => u, codice } = {}) {
  const righe = src.split("\n");
  const titoli = [];
  let i = 0;
  const inl = (t) => inline(t, link);

  const eTabella = (k) => /^\s*\|/.test(righe[k] ?? "") && /^\s*\|[\s:|-]+\|\s*$/.test(righe[k + 1] ?? "");
  const celle = (r) => r.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
  const voce = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

  function elenco(rientro) {
    const ord = /\d/.test(righe[i].match(voce)[2]);
    let out = "";
    while (i < righe.length) {
      const m = righe[i].match(voce);
      if (!m || m[1].length !== rientro) break;
      const corpo = [m[3]];
      const dentro = rientro + m[2].length + 1;
      i++;
      while (i < righe.length) {
        if (!righe[i].trim()) {
          // una riga vuota chiude la voce, a meno che il testo riprenda rientrato
          let k = i;
          while (k < righe.length && !righe[k].trim()) k++;
          if (k < righe.length && righe[k].search(/\S/) >= dentro) { corpo.push(""); i = k; continue; }
          break;
        }
        const r = righe[i].match(voce);
        if (r && r[1].length <= rientro) break;
        if (righe[i].search(/\S/) < Math.min(dentro, 2) && !/^\S/.test(righe[i])) break;
        if (/^(#|```|\|)/.test(righe[i])) break;
        corpo.push(righe[i].slice(Math.min(dentro, righe[i].search(/\S/))));
        i++;
      }
      const figlio = markdown(corpo.join("\n"), { link, codice });
      out += `<li>${figlio.html.replace(/^<p>([\s\S]*?)<\/p>/, "$1")}</li>\n`;
      let k = i;
      while (k < righe.length && !righe[k].trim()) k++;
      const n = righe[k]?.match(voce);
      if (n && n[1].length === rientro && /\d/.test(n[2]) === ord) i = k; else break;
    }
    return ord ? `<ol>\n${out}</ol>` : `<ul>\n${out}</ul>`;
  }

  let html = "";
  while (i < righe.length) {
    const r = righe[i];
    let m;
    if (!r.trim()) { i++; continue; }
    if ((m = r.match(/^\s*```(\w*)/))) {
      const dentro = [];
      i++;
      while (i < righe.length && !/^\s*```/.test(righe[i])) dentro.push(righe[i++]);
      i++;
      html += codice(dentro.join("\n"), m[1]) + "\n";
    } else if ((m = r.match(/^(#{1,6})\s+(.*)$/))) {
      const id = ancora(m[2]);
      const liv = Math.min(6, m[1].length);
      titoli.push({ liv, testo: accenti(m[2].replace(/[`*]/g, "")), id });
      html += `<h${liv} id="${id}">${inl(m[2])}</h${liv}>\n`;
      i++;
    } else if (/^>\s?/.test(r)) {
      const q = [];
      while (i < righe.length && /^>/.test(righe[i])) q.push(righe[i++].replace(/^>\s?/, ""));
      html += `<blockquote>${markdown(q.join("\n"), { link, codice }).html}</blockquote>\n`;
    } else if (eTabella(i)) {
      const testa = celle(righe[i]);
      i += 2;
      let corpo = "";
      while (i < righe.length && /^\s*\|/.test(righe[i])) corpo += `<tr>${celle(righe[i++]).map((c) => `<td>${inl(c)}</td>`).join("")}</tr>\n`;
      html += `<div class="prosa__tabella" tabindex="0"><table><thead><tr>${testa.map((c) => `<th scope="col">${inl(c)}</th>`).join("")}</tr></thead><tbody>\n${corpo}</tbody></table></div>\n`;
    } else if ((m = r.match(voce))) {
      html += elenco(m[1].length) + "\n";
    } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(r)) {
      html += `<hr class="tr-rule">\n`;
      i++;
    } else {
      const p = [];
      while (i < righe.length && righe[i].trim() && !/^(#{1,6}\s|\s*```)/.test(righe[i]) && !eTabella(i) && !(p.length && voce.test(righe[i]))) p.push(righe[i++].trim());
      html += `<p>${inl(p.join(" "))}</p>\n`;
    }
  }
  return { html, titoli };
}

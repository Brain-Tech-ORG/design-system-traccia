/* ==========================================================================
   LA TRACCIA — Documenti: dal modello al file Word
   Riempie i segnaposto dei modelli generati da office/modelli/build.js e
   ricompone il .docx. Nessuna dipendenza: gira nel browser e in Node.

   I segnaposto, scritti come testo dentro il modello:
     {{campo}}                  il valore
     {{#elenco}} … {{/elenco}}  in due paragrafi a se': ripete cio' che sta in
                                mezzo per ogni voce; con un valore semplice, lo
                                tiene se c'e' e lo toglie se manca
     {{+elenco}}                in una riga di tabella: ripete la riga

   Un .docx e' uno zip. Qui cambiano solo le parti di testo; font e immagini
   passano compressi come sono, quindi non serve un compressore.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.TrWord = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function xml(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function cerca(pila, nome) {
    for (var i = pila.length - 1; i >= 0; i--) {
      if (pila[i] && Object.prototype.hasOwnProperty.call(pila[i], nome)) { return pila[i][nome]; }
    }
    return '';
  }
  function elenco(v) { return Array.isArray(v) ? v : v ? [{}] : []; }

  function inizio(testo, tag, da) {
    /* l'ultima apertura di <w:tag> prima di `da`, senza confondere w:p e w:pPr */
    var a = testo.lastIndexOf('<' + tag + '>', da), b = testo.lastIndexOf('<' + tag + ' ', da);
    return Math.max(a, b);
  }
  function paragrafo(testo, pos) {
    return [inizio(testo, 'w:p', pos), testo.indexOf('</w:p>', pos) + 6];
  }

  /* Si procede dal primo segnaposto di struttura che si incontra: chi contiene
     viene prima di chi e' contenuto, sia un blocco dentro una riga di tabella
     sia una tabella dentro un blocco. */
  function riempi(testo, pila) {
    var m;
    function ripeti(nome, pezzo) {
      return elenco(cerca(pila, nome)).map(function (v) { return riempi(pezzo, pila.concat([v])); }).join('');
    }
    while ((m = /\{\{([#+])(\w+)\}\}/.exec(testo))) {
      if (m[1] === '+') {
        var da = inizio(testo, 'w:tr', m.index), al = testo.indexOf('</w:tr>', m.index) + 7;
        testo = testo.slice(0, da) + ripeti(m[2], testo.slice(da, al).replace(m[0], '')) + testo.slice(al);
      } else {
        var fine = testo.indexOf('{{/' + m[2] + '}}', m.index);
        if (fine < 0) { throw new Error('Segnaposto non chiuso: ' + m[2]); }
        var a = paragrafo(testo, m.index), z = paragrafo(testo, fine);
        testo = testo.slice(0, a[0]) + ripeti(m[2], testo.slice(a[1], z[0])) + testo.slice(z[1]);
      }
    }
    return testo.replace(/\{\{(\w+)\}\}/g, function (_, nome) { return xml(cerca(pila, nome)); });
  }

  /* ---- zip ---- */
  var TAB = (function () {
    var t = [], n, k, c;
    for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) { c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; } t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) {
    var c = 0xffffffff;
    for (var i = 0; i < b.length; i++) { c = TAB[(c ^ b[i]) & 255] ^ (c >>> 8); }
    return (c ^ 0xffffffff) >>> 0;
  }
  function daBase64(s) {
    if (typeof Buffer !== 'undefined') { return new Uint8Array(Buffer.from(s, 'base64')); }
    var b = atob(s), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) { u[i] = b.charCodeAt(i); }
    return u;
  }

  /* voci: [{ nome, metodo, crc, misura, dati }] con dati gia' compressi se metodo = 8 */
  function zip(voci) {
    var utf = new TextEncoder(), pezzi = [], centrale = [], pos = 0;
    function testata(firma, v, nome, extra) {
      var d = new DataView(new ArrayBuffer(extra ? 46 : 30)), o = 0;
      function u16(x) { d.setUint16(o, x, true); o += 2; }
      function u32(x) { d.setUint32(o, x, true); o += 4; }
      u32(firma); if (extra) { u16(20); } u16(20); u16(0x0800); u16(v.metodo);
      u16(0); u16(0x21); u32(v.crc); u32(v.dati.length); u32(v.misura); u16(nome.length); u16(0);
      if (extra) { u16(0); u16(0); u16(0); u32(0); u32(v.pos); }
      return new Uint8Array(d.buffer);
    }
    voci.forEach(function (v) {
      var nome = utf.encode(v.nome);
      v.pos = pos;
      var t = testata(0x04034b50, v, nome, false);
      pezzi.push(t, nome, v.dati);
      centrale.push(testata(0x02014b50, v, nome, true), nome);
      pos += t.length + nome.length + v.dati.length;
    });
    var misura = centrale.reduce(function (n, x) { return n + x.length; }, 0);
    var f = new DataView(new ArrayBuffer(22));
    f.setUint32(0, 0x06054b50, true); f.setUint16(8, voci.length, true); f.setUint16(10, voci.length, true);
    f.setUint32(12, misura, true); f.setUint32(16, pos, true);
    var tutti = pezzi.concat(centrale, [new Uint8Array(f.buffer)]);
    var out = new Uint8Array(pos + misura + 22), o = 0;
    tutti.forEach(function (x) { out.set(x, o); o += x.length; });
    return out;
  }

  /* modelli = { comuni: [parte], tipi: { preventivo: [parte] } }
     parte = { nome, testo } oppure { nome, metodo, crc, misura, b64 } */
  function componi(modelli, vista, titolo, adesso) {
    var utf = new TextEncoder(), dati = {};
    Object.keys(vista).forEach(function (k) { dati[k] = vista[k]; });
    /* le tre firme stanno in tre celle di una riga sola, non in un elenco */
    (vista.firme || []).forEach(function (f, i) {
      dati['ruolo' + (i + 1)] = f.ruolo; dati['nome' + (i + 1)] = f.nome; dati['funzione' + (i + 1)] = f.funzione;
    });
    dati.titoloFile = titolo || '';
    dati.adesso = adesso || new Date().toISOString().slice(0, 19) + 'Z';
    var parti = modelli.tipi[vista.tipo].concat(modelli.comuni);
    return zip(parti.map(function (p) {
      if (p.testo !== undefined) {
        var b = utf.encode(riempi(p.testo, [dati]));
        return { nome: p.nome, metodo: 0, crc: crc32(b), misura: b.length, dati: b };
      }
      return { nome: p.nome, metodo: p.metodo, crc: p.crc, misura: p.misura, dati: daBase64(p.b64) };
    }));
  }

  return { riempi: riempi, zip: zip, componi: componi, crc32: crc32 };
});

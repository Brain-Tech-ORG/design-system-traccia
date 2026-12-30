/* Firma email: il file email/firma-email.html con tre valori al posto dei
   segnaposto. Il blocco societario e le certificazioni non si toccano. */
(function () {
  'use strict';
  var F = window.TrFirma, S = window.TrSito, D = document;
  function v(id, ripiego) { return D.getElementById(id).value.trim() || ripiego; }
  function h(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dati() {
    return { nome: v('f-nome', 'Nome Cognome'), ruolo: v('f-ruolo', 'Ruolo aziendale'), tel: v('f-tel', '+39 0835 336836'), mail: v('f-mail', 'info@latraccia.it') };
  }
  function sostituisci(testo, d) {
    /* funzioni e non stringhe: in un nome «$&» non deve voler dire niente */
    return testo.replace(/NOME COGNOME/, function () { return d.nome; }).replace(/RUOLO/, function () { return d.ruolo; })
      .replace(/tel:\+390835336836/, function () { return 'tel:' + d.tel.replace(/[^\d+]/g, ''); })
      .replace(/\+39 0835 336836/, function () { return d.tel; })
      .replace(/mailto:info@latraccia\.it/, function () { return 'mailto:' + d.mail; })
      .replace(/info@latraccia\.it/, function () { return d.mail; });
  }
  function html() { var d = dati(); Object.keys(d).forEach(function (k) { d[k] = h(d[k]); }); return sostituisci(F.html, d); }
  var prova = D.getElementById('f-prova');
  function aggiorna() { prova.innerHTML = html(); }
  ['f-nome', 'f-ruolo', 'f-tel', 'f-mail'].forEach(function (id) { D.getElementById(id).addEventListener('input', aggiorna); });
  aggiorna();

  D.getElementById('f-html').addEventListener('click', function () { S.copia(html(), 'HTML della firma negli appunti.'); });
  D.getElementById('f-testo').addEventListener('click', function () { S.copia(sostituisci(F.testo, dati()), 'Firma in solo testo negli appunti.'); });
  D.getElementById('f-copia').addEventListener('click', function () {
    var ok = function () { S.messaggio('Firma copiata: incollala nelle impostazioni della posta.', 'success'); };
    function ripiego() {
      var r = D.createRange(), s = getSelection();
      r.selectNodeContents(prova); s.removeAllRanges(); s.addRange(r);
      if (D.execCommand('copy')) { ok(); } else { S.messaggio('Il browser non permette la copia: la firma è selezionata, premi Ctrl+C.', 'danger'); return; }
      s.removeAllRanges();
    }
    if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
      navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html()], { type: 'text/html' }), 'text/plain': new Blob([sostituisci(F.testo, dati())], { type: 'text/plain' }) })]).then(ok, ripiego);
    } else { ripiego(); }
  });
})();

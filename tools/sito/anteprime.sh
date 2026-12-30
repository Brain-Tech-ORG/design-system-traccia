#!/usr/bin/env bash
# Miniature dei modelli per la pagina «Modelli da scaricare»: prima pagina di
# ciascun file di office/, in sito/anteprime/. Richiede LibreOffice e poppler.
set -euo pipefail
cd "$(dirname "$0")/../.."
TMP=$(mktemp -d)
mkdir -p sito/anteprime
for f in preventivo.docx preventivo-sorgenti.docx documento-protocollato.docx verbale-riunione.docx carta-intestata.docx computo-economico.xlsx; do
  soffice --headless --convert-to pdf --outdir "$TMP" "office/$f" >/dev/null 2>&1
  n="${f%.*}"
  pdftoppm -r 80 -f 1 -l 1 -singlefile -png "$TMP/$n.pdf" "sito/anteprime/$n"
done
echo "scritte le miniature in sito/anteprime/"

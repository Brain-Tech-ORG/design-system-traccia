#!/usr/bin/env bash
# Rigenera i modelli Word (preventivo, documento protocollato, verbale) e i dati
# che l'editor del sito usa per esportare in Word.
#
# Richiede: node con il pacchetto `docx` (npm i -g docx), python3 con Pillow.
set -euo pipefail
cd "$(dirname "$0")"

mkdir -p build
POST=../carta-intestata/postprocess.py
[ -f ../carta-intestata/brandmark-lockup.png ] || python3 ../carta-intestata/render-lockup.py

node build.js
for t in preventivo documento verbale lettera; do
  python3 "$POST" "build/$t.raw.docx" "build/$t.docx"
done
node esporta.js

# La lettera vuota esiste gia': e' la carta intestata.
python3 "$POST" build/preventivo.vuoto.docx ../preventivo.docx ../preventivo.dotx
python3 "$POST" build/preventivo-sorgenti.vuoto.docx ../preventivo-sorgenti.docx ../preventivo-sorgenti.dotx
python3 "$POST" build/documento.vuoto.docx ../documento-protocollato.docx ../documento-protocollato.dotx
python3 "$POST" build/verbale.vuoto.docx ../verbale-riunione.docx ../verbale-riunione.dotx
echo "scritti i modelli in office/"

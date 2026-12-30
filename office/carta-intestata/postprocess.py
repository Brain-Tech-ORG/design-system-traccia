#!/usr/bin/env python3
"""Ritocchi al .docx generato da docx-js, e copia .dotx.

Vale per tutti i modelli di office/, non solo per la carta intestata. Tre cose
che docx-js non fa:

1. I campi PAGE / NUMPAGES escono senza risultato: fra `separate` ed `end`
   non c'e' testo. Word li ricalcola all'apertura, LibreOffice e le anteprime
   no, e il numero di pagina sparisce. Qui si inserisce un risultato
   provvisorio ("1") con la stessa formattazione del campo.
2. La chiave dei font incorporati (`w:fontKey`) esce in minuscolo; lo schema
   la vuole in maiuscolo. L'offuscamento del file .odttf non cambia — la
   chiave e' la stessa, cambia solo come e' scritta.
3. docx-js offusca i font con una chiave casuale e scrive l'ora del momento:
   due generazioni identiche danno due file diversi, e a ogni rilancio il
   repository crescerebbe di qualche megabyte per niente. Qui la chiave si
   ricava dal nome del font e le date sono fisse: stesso script, stesso file.

Uso: postprocess.py in.docx out.docx [out.dotx]
"""
import re
import sys
import uuid
import zipfile

DATA = "2026-01-01T00:00:00Z"

RPR = r'(<w:rPr>(?:(?!</w:rPr>).)*</w:rPr>)'
FIELD = re.compile(
    r'<w:r>' + RPR +
    r'<w:fldChar w:fldCharType="begin"/><w:instrText xml:space="preserve">(PAGE|NUMPAGES)</w:instrText>'
    r'<w:fldChar w:fldCharType="separate"/><w:fldChar w:fldCharType="end"/></w:r>'
)


def field_with_result(m):
    rpr, instr = m.group(1), m.group(2)
    return (
        f'<w:r>{rpr}<w:fldChar w:fldCharType="begin"/></w:r>'
        f'<w:r>{rpr}<w:instrText xml:space="preserve"> {instr} </w:instrText></w:r>'
        f'<w:r>{rpr}<w:fldChar w:fldCharType="separate"/></w:r>'
        f'<w:r>{rpr}<w:t>1</w:t></w:r>'
        f'<w:r>{rpr}<w:fldChar w:fldCharType="end"/></w:r>'
    )


def xor_key(data, guid):
    """Offuscamento dei font (ECMA-376, parte 4): i primi 32 byte in XOR con la
    chiave letta al contrario. La stessa funzione offusca e ripulisce."""
    key = bytes.fromhex(guid.replace("-", ""))[::-1]
    head = bytes(b ^ key[i % 16] for i, b in enumerate(data[:32]))
    return head + data[32:]


def stable_fonts(zin):
    """Riscrive font e tabella dei font con chiavi ricavate dal nome."""
    table = zin.read("word/fontTable.xml").decode("utf8")
    rels = zin.read("word/_rels/fontTable.xml.rels").decode("utf8")
    target = {}
    for rel in re.findall(r"<Relationship [^>]*/>", rels):
        target[re.search(r'Id="([^"]+)"', rel).group(1)] = "word/" + re.search(r'Target="([^"]+)"', rel).group(1)
    out = {}
    for name, block in re.findall(r'<w:font w:name="([^"]+)">(.*?)</w:font>', table, re.S):
        for rid, old in re.findall(r'r:id="([^"]+)" w:fontKey="\{([^}]+)\}"', block):
            new = str(uuid.uuid5(uuid.NAMESPACE_DNS, "latraccia.it/" + name)).upper()
            plain = xor_key(zin.read(target[rid]), old)
            if plain[:4] not in (b"\x00\x01\x00\x00", b"OTTO", b"true"):
                raise SystemExit("font non leggibile: " + name)
            out[target[rid]] = xor_key(plain, new)
            table = table.replace(old, new)
    if not out:
        raise SystemExit("nessun font incorporato trovato")
    out["word/fontTable.xml"] = table.encode("utf8")
    return out


def rewrite(src, dst, template=False):
    zin = zipfile.ZipFile(src)
    zout = zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED)
    fonts = stable_fonts(zin)
    for item in zin.infolist():
        if item.is_dir():
            continue
        data = fonts.get(item.filename, zin.read(item.filename))
        if item.filename.startswith("word/footer") or item.filename.startswith("word/header"):
            data = FIELD.sub(field_with_result, data.decode("utf8")).encode("utf8")
        elif item.filename == "docProps/core.xml":
            data = re.sub(rb'(<dcterms:(?:created|modified)[^>]*>)[^<]*', rb'\g<1>' + DATA.encode(), data)
        elif template and item.filename == "[Content_Types].xml":
            # un .dotx e' un .docx con un content type diverso: Word lo apre
            # come modello e crea un documento nuovo invece di sovrascriverlo
            data = data.replace(b"wordprocessingml.document.main+xml", b"wordprocessingml.template.main+xml")
        info = zipfile.ZipInfo(item.filename, (1980, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        zout.writestr(info, data)
    zout.close()


if __name__ == "__main__":
    src, docx = sys.argv[1], sys.argv[2]
    rewrite(src, docx)
    if len(sys.argv) > 3:
        rewrite(src, sys.argv[3], template=True)

#!/usr/bin/env python3
"""Computo economico in Excel: le voci del preventivo con formule vive.

Stesse colonne, stesse aliquote e stesso arrotondamento dell'editor del sito
(sito/risorse/documenti-modello.js): l'importo si arrotonda sulla riga, l'IVA
sul totale di ciascuna aliquota. Un preventivo impostato qui e ricopiato la' da'
lo stesso totale al centesimo.

Uso: computo.py uscita.xlsx
"""
import datetime
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, Side
from openpyxl.worksheet.datavalidation import DataValidation

# tokens/tokens.css: Excel vuole gli esadecimali
INK9, INK6, INK4, BRAND6, SOFT2 = "1B1F2A", "3A4050", "565C6B", "2F7AB8", "C9CEDE"
SANS, MONO = "Archivo", "IBM Plex Mono"
RIGHE, PRIMA = 30, 11
ULTIMA = PRIMA + RIGHE - 1
ALIQUOTE = [("22%", 0.22), ("10%", 0.10), ("5%", 0.05), ("4%", 0.04), ("Esente", 0), ("Non imp.", 0)]


def f(size=10, color=INK6, bold=False, name=SANS):
    return Font(name=name, size=size, color=color, bold=bold)


def filo(color=SOFT2, style="thin"):
    return Border(bottom=Side(style=style, color=color))


wb = Workbook()
ws = wb.active
ws.title = "Computo"
ws.sheet_view.showGridLines = False
for col, w in zip("ABCDEFGHI", (5, 34, 38, 11, 9, 14, 9, 10, 15)):
    ws.column_dimensions[col].width = w

ws["A1"] = "COOPERATIVA E.D.P. LA TRACCIA"
ws["A1"].font = f(9, INK9, True)
ws["A3"] = "Computo economico"
ws["A3"].font = f(18, INK9, True)
for r, (nome, valore) in enumerate((("Cliente", None), ("Oggetto", None), ("Offerta n.", None), ("Data", None)), start=5):
    ws.cell(r, 1, nome).font = f(9, INK4, name=MONO)
    c = ws.cell(r, 3, valore)
    c.font, c.border = f(10, INK9), filo()
    c.alignment = Alignment(horizontal="left")
ws["C8"].number_format = "dd/mm/yyyy"

for i, nome in enumerate(("N.", "Descrizione", "Dettaglio", "U.M.", "Q.tà", "Prezzo", "Sc. %", "IVA", "Importo"), start=1):
    c = ws.cell(PRIMA - 1, i, nome)
    c.font, c.border = f(9, INK4, name=MONO), filo(INK4)
    c.alignment = Alignment(horizontal="right" if nome in ("Q.tà", "Prezzo", "Sc. %", "IVA", "Importo") else "left")

for r in range(PRIMA, ULTIMA + 1):
    ws.cell(r, 1, f'=IF(B{r}="","",ROW()-{PRIMA - 1})')
    ws.cell(r, 9, f'=IF(OR(E{r}="",F{r}=""),"",ROUND(E{r}*F{r}*(1-G{r}/100),2))')
    for i in range(1, 10):
        c = ws.cell(r, i)
        c.border = filo()
        c.font = f(10, INK9, name=SANS if i in (2, 3) else MONO)
        c.alignment = Alignment(vertical="top", wrap_text=i in (2, 3), horizontal="right" if i in (5, 6, 7, 8, 9) else "left")
    ws.cell(r, 5).number_format = "#,##0.##"
    ws.cell(r, 6).number_format = "#,##0.00##"  # un prezzo unitario tiene i decimali che ha
    ws.cell(r, 9).number_format = "#,##0.00"

dv = DataValidation(type="list", formula1='"' + ",".join(a for a, _ in ALIQUOTE) + '"', allow_blank=True)
dv.errorTitle, dv.error = "Aliquota", "Scegliere un'aliquota dall'elenco."
ws.add_data_validation(dv)
dv.add(f"H{PRIMA}:H{ULTIMA}")

r = ULTIMA + 2
tot = r
for nome, formula in (("Imponibile", f"=SUM(I{PRIMA}:I{ULTIMA})"),):
    ws.cell(r, 6, nome).font = f(9, INK4, name=MONO)
    ws.cell(r, 9, formula)
r += 1
iva_da = r
for nome, quota in ALIQUOTE:
    ws.cell(r, 6, ("IVA " if quota else "") + nome).font = f(9, INK4, name=MONO)
    ws.cell(r, 8, f'=SUMIF(H{PRIMA}:H{ULTIMA},"{nome}",I{PRIMA}:I{ULTIMA})')
    ws.cell(r, 9, f"=ROUND(H{r}*{quota},2)")
    r += 1
for x in range(tot, r):
    for i in range(6, 10):
        ws.cell(x, i).border = filo()
    for i in (8, 9):
        ws.cell(x, i).number_format = "#,##0.00"
        ws.cell(x, i).font = f(10, INK4 if i == 8 else INK9, name=MONO)
        ws.cell(x, i).alignment = Alignment(horizontal="right")
ws.cell(r, 6, "Totale").font = f(9, INK4, name=MONO)
c = ws.cell(r, 9, f"=I{tot}+SUM(I{iva_da}:I{r - 1})")
c.font, c.number_format, c.alignment = f(14, BRAND6, True, MONO), '"€" #,##0.00', Alignment(horizontal="right")
for i in range(6, 10):
    ws.cell(r, i).border = filo(BRAND6, "medium")
ws.cell(r + 1, 6, f'=IF(ABS(SUM(H{iva_da}:H{r - 1})-I{tot})>0.004,"Manca l\'aliquota IVA su una o più voci","")').font = f(9, "A53A3A", True)
ws.merge_cells(start_row=r, start_column=8, end_row=r, end_column=8)

ws.freeze_panes = f"A{PRIMA}"
ws.print_title_rows = f"{PRIMA - 1}:{PRIMA - 1}"
ws.print_area = f"A1:I{r + 1}"
ws.page_setup.orientation, ws.page_setup.paperSize = "landscape", 9
ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.oddFooter.left.text = "Cooperativa E.D.P. La Traccia · P.IVA 00317370773"
ws.oddFooter.right.text = "Pagina &P di &N"
wb.properties.creator, wb.properties.title = "La Traccia", "Computo economico La Traccia"
wb.properties.created = wb.properties.modified = datetime.datetime(2026, 1, 1)
wb.save(sys.argv[1])
print("scritto", sys.argv[1])

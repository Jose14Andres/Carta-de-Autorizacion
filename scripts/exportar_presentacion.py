"""Exporta la presentación (presentacion/fuente) a PDF con Chrome sin interfaz.

Uso:  python scripts/exportar_presentacion.py
Requiere: pip install playwright  y  python -m playwright install chromium
"""
import json
import pathlib
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FUENTE = RAIZ / "presentacion" / "fuente"
SALIDA = RAIZ / "presentacion" / "Presentacion_Carta_Autorizacion_Equipo1.pdf"

deck = json.loads((FUENTE / "deck.json").read_text(encoding="utf-8"))
css = (FUENTE / "deck.css").read_text(encoding="utf-8")
fuentes = "".join(f'<link rel="stylesheet" href="{f["href"]}">' for f in deck["faces"].values())
diapositivas = "".join((FUENTE / "slides" / f"{i}.html").read_text(encoding="utf-8") for i in deck["order"])

html = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">{fuentes}<style>
@page{{size:1920px 1080px;margin:0}}
html,body{{margin:0;padding:0}}
{css}
section{{width:1920px;height:1080px;position:relative;overflow:hidden;break-after:page}}
aside{{display:none}}
*{{animation:none!important}}
</style></head><body>{diapositivas}</body></html>"""

temporal = RAIZ / "presentacion" / "_exportar.html"
temporal.write_text(html, encoding="utf-8")
try:
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        pagina = navegador.new_page(viewport={"width": 1920, "height": 1080})
        pagina.goto(temporal.as_uri())
        pagina.wait_for_load_state("networkidle")
        pagina.pdf(path=str(SALIDA), width="1920px", height="1080px", print_background=True)
        navegador.close()
finally:
    temporal.unlink(missing_ok=True)
print(f"PDF generado: {SALIDA}")

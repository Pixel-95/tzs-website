"""Erzeugt die branchenspezifischen Pilotseiten pilot-<slug>.html im Wurzelverzeichnis.

Grundtext: pilot/template.html, Branchentexte: pilot/branchen.json.
Aufruf aus dem Repo-Wurzelverzeichnis oder beliebig: python3 tools/build_pilot.py
"""

import html
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "pilot" / "template.html"
DATA = ROOT / "pilot" / "branchen.json"
EMAIL = "info@tzsolutions.de"

TEMPLATE_COMMENT = "<!-- Gemeinsames Template der Pilotseiten. Seiten erzeugen mit: python3 tools/build_pilot.py -->"
GENERATED_COMMENT = (
    "<!-- Generiert aus pilot/template.html und pilot/branchen.json mit tools/build_pilot.py. "
    "Nicht direkt bearbeiten. -->"
)

EXAMPLE = """            <article class="use-case">
              <span>{nummer:02d}</span>
              <h3>{titel}</h3>
              <p>{text}</p>
            </article>"""


def render(template: str, branche: dict) -> str:
    beispiele = "\n\n".join(
        EXAMPLE.format(nummer=i, titel=html.escape(b["titel"]), text=html.escape(b["text"]))
        for i, b in enumerate(branche["beispiele"], start=1)
    )
    mailto = f"mailto:{EMAIL}?subject={quote(branche['betreff'])}"
    values = {
        "slug": html.escape(branche["slug"]),
        "branche": html.escape(branche["branche"]),
        "fuer": html.escape(branche["fuer"]),
        "ort": html.escape(branche["ort"]),
        "einleitung": html.escape(branche["einleitung"]),
        "mailto": html.escape(mailto),
        "beispiele": beispiele,
    }

    page = template.replace(TEMPLATE_COMMENT, GENERATED_COMMENT)
    for key, value in values.items():
        page = page.replace("{{" + key + "}}", value)

    leftover = re.findall(r"\{\{\w+\}\}", page)
    if leftover:
        sys.exit(f"Ungefüllte Platzhalter für {branche['slug']}: {sorted(set(leftover))}")
    return page


def main() -> None:
    template = TEMPLATE.read_text(encoding="utf-8")
    if TEMPLATE_COMMENT not in template:
        sys.exit("Hinweiskommentar im Template nicht gefunden.")

    for branche in json.loads(DATA.read_text(encoding="utf-8")):
        target = ROOT / f"pilot-{branche['slug']}.html"
        target.write_text(render(template, branche), encoding="utf-8", newline="\n")
        print(f"{target.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

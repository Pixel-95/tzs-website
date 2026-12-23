"""Build the static TZ Solutions subpages from pages/content/*.html (Python 3.11+)."""

import json
import tomllib
from html import escape
from pathlib import Path
from string import Template
from textwrap import indent
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
PAGES = ROOT / "pages"
BASE_URL = "https://tzsolutions.de/"
BRAND = "TZ Solutions"
MESSAGE = """Hallo Herr Tschöpe und Herr Zinßer,

ich interessiere mich für ein Erstgespräch zu den Einsatzmöglichkeiten von KI in unserem Unternehmen.

Unternehmen:
Branche:
Mein Anliegen:

Ich freue mich auf Ihre Rückmeldung.

Viele Grüße"""
CONSULTATION_URL = (
    "mailto:info@tzsolutions.de?subject=" + quote("Erstgespräch anfragen")
    + "&amp;body=" + quote(MESSAGE.replace("\n", "\r\n"))
)


def render(source: Path, template: Template) -> str:
    start, header, body = source.read_text(encoding="utf-8").split("+++\n", 2)
    if start or not body.strip():
        raise ValueError(f"{source}: expected TOML header and HTML content")
    metadata = tomllib.loads(header)
    url = f"{BASE_URL}{source.stem}/"
    title = f"{metadata['title']} | {BRAND}"
    organization = {"@type": "Organization", "@id": BASE_URL + "#organization", "name": BRAND}
    page = {
        "@context": "https://schema.org",
        "@type": "ContactPage" if source.stem == "kontakt" else "WebPage",
        "@id": url + "#webpage",
        "url": url,
        "name": title,
        "description": metadata["description"],
        "inLanguage": "de",
        "isPartOf": {"@id": BASE_URL + "#website"},
        "publisher": organization,
    }
    if "services" in metadata:
        page["mainEntity"] = [
            {
                "@type": "Service",
                "@id": f"{url}#{anchor}",
                "url": f"{url}#{anchor}",
                "name": name,
                "provider": {"@id": organization["@id"]},
            }
            for anchor, name in metadata["services"].items()
        ]
    structured_data = json.dumps(page, ensure_ascii=False, indent=2).replace("<", "\\u003c")

    action = metadata.get("hero_action")
    hero_action = ""
    if action:
        hero_action = (
            '\n            <a class="button" data-tzs-erstgespraech="hero" '
            f'href="{CONSULTATION_URL}">{escape(action)}</a>'
        )
    current = ' aria-current="page"'
    return template.substitute(
        slug=source.stem,
        url=escape(url),
        title=escape(title),
        structured_data=indent(structured_data, " " * 4),
        description=escape(metadata["description"]),
        category=escape(metadata["category"]),
        headline=escape(metadata["headline"]),
        intro=escape(metadata["intro"]),
        hero_action=hero_action,
        consultation_url=CONSULTATION_URL,
        services_current=current if source.stem == "leistungen" else "",
        contact_current=current if source.stem == "kontakt" else "",
        body=indent(body.strip().replace("$consultation_url", CONSULTATION_URL), " " * 8),
    )


def main() -> None:
    template = Template((PAGES / "template.html").read_text(encoding="utf-8"))
    for source in sorted((PAGES / "content").glob("*.html")):
        page = render(source, template)
        target = ROOT / source.stem / "index.html"
        target.parent.mkdir(exist_ok=True)
        target.write_text(page, encoding="utf-8", newline="\n")
        print(target.relative_to(ROOT))


if __name__ == "__main__":
    main()

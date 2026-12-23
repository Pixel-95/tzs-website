"""Version local stylesheets and scripts in the staged GitHub Pages site."""

import hashlib
import re
import sys
from pathlib import Path

ASSET_URL = re.compile(
    r'(?P<prefix>\b(?:href|src)="(?:\.\./|\./|/)?)'
    r'(?P<asset>assets/(?:css|js)/[\w.-]+\.(?:css|js))'
    r'(?:\?v=[\w.-]+)?(?=")'
)


def version_assets(site: Path) -> None:
    versions = {}

    def replace(match: re.Match[str]) -> str:
        asset = match["asset"]
        if asset not in versions:
            versions[asset] = hashlib.sha256((site / asset).read_bytes()).hexdigest()[:12]
        return f'{match["prefix"]}{asset}?v={versions[asset]}'

    for page in site.rglob("*.html"):
        html = page.read_text(encoding="utf-8")
        versioned = ASSET_URL.sub(replace, html)
        page.write_text(versioned, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    version_assets(Path(sys.argv[1]))

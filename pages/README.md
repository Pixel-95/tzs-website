# Unterseiten von TZ Solutions

Die gemeinsame [Vorlage](template.html) enthält Navigation, Hero, Footer, Metadaten und Skripte. Das Layout steht in [subpage.css](../assets/css/subpage.css). Startseite und Pilotseiten werden separat gepflegt.

Für jede Unterseite gibt es eine Datei unter [content/](content/). Aus `content/kontakt.html` entsteht beispielsweise `/kontakt/index.html`. Bearbeite die Quelldatei. Beim nächsten Build werden die erzeugten Dateien überschrieben.

Der TOML-Block zwischen den beiden `+++`-Zeilen enthält `title` und `description` für die Metadaten sowie `category`, `headline` und `intro` für den Hero. Optional ergänzt `hero_action` einen Button für das Erstgespräch. Nach dem Block folgt nur das HTML des Seiteninhalts. Für weitere Erstgespräch-Links im Inhalt steht `href="$consultation_url"` zur Verfügung.

Der Build ergänzt den Markennamen im Seitentitel und erzeugt die strukturierten Daten der Unterseiten als JSON-LD. Für Leistungen ordnet der optionale TOML-Abschnitt `[services]` jeder Abschnitts-ID einen aussagekräftigen Leistungsnamen zu. Die Daten zur Website, zur Organisation und zu den Gründern stehen in der [Startseite](../index.html).

## Lokale Vorschau

Im Projektverzeichnis mit Python ab 3.11 und Node.js ausführen und die Vorschau neu laden.

```powershell
python tools/build_pages.py
node tools/check_analytics.cjs
```

Der GitHub-Pages-Workflow führt beide Schritte vor der Veröffentlichung aus. Er übernimmt die fertigen Seiten und die öffentlichen Dateien ohne Vorlagen und Build-Skripte.

Im Veröffentlichungsordner ergänzt `tools/version_assets.py` die lokalen CSS- und JavaScript-URLs um einen Versionswert aus dem jeweiligen Dateiinhalt. Das gilt auch für Startseite und Pilotseiten. Vorhandene `?v=`-Werte werden dabei ersetzt. Die Quelldateien bleiben unverändert.

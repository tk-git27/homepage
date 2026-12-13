# timkoehn.de

Persönliche Homepage, gebaut mit [Jekyll](https://jekyllrb.com/) und automatisch
von GitHub Pages veröffentlicht (Push auf `main` genügt, kein eigener Build-Schritt).

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `_config.yml` | Seitenweite Daten: Name, E-Mail, LinkedIn, Navigation |
| `_layouts/default.html` | Grundgerüst jeder Seite (Head, Header, Footer) |
| `_layouts/project.html` | Vorlage für alle Projektseiten |
| `_includes/` | Wiederverwendbare Bausteine (Meta-Tags, Header, Bildergalerie, Icons) |
| `index.html` | Startseite – die Projekt-Karten werden automatisch erzeugt |
| `Projekte/<Name>/index.html` | Ein Projekt: nur Front Matter (Texte, Screenshots, Technologien) |
| `Zeugnisse/Zeugnisse.html` | Zeugnis-Galerie |
| `style.css`, `script.js` | Gestaltung und der gemeinsame Slider |
| `sitemap.xml` | Wird automatisch aus allen Seiten erzeugt |

## Neues Projekt hinzufügen

1. Ordner unter `Projekte/` anlegen und Screenshots hineinlegen.
2. Eine bestehende `Projekte/*/index.html` kopieren und das Front Matter anpassen
   (`order` bestimmt die Position im Slider, `slug` die Kurz-ID für Links).
3. Fertig – Karte auf der Startseite, Sitemap und Zurück-Link entstehen automatisch.

## Lokale Vorschau

```sh
gem install github-pages webrick   # einmalig
jekyll serve
```

Dann <http://localhost:4000> öffnen.

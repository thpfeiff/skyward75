# SKYWARD 75 – Pacific Interceptor

Browser-Flugsimulator mit einer F/A-18 von der USS Harry S. Truman (CVN 75) in der Bucht von San Francisco.
Reines Web-Projekt ohne Build-Schritt: HTML, CSS, JavaScript, GLSL und Daten. Läuft auf jedem gewöhnlichen Webserver.

## Einzeldatei

`SKYWARD75.html` ist direkt spielbar (Doppelklick, ohne Webserver). Sie wird aus dem Projekt erzeugt:

    python3 tools/build_single.py              # vollständig, ca. 13 MB, mit OSM-Gebäuden und -Flughäfen
    python3 tools/build_single.py klein.html --ohne-osm   # ca. 8 MB, geschätzte Stadt und Flughafenanlagen

Nach jeder Änderung an Modulen, Shadern oder Daten neu bauen.

## Starten

Das Spiel lädt Daten und Shader per `fetch`. Es muss deshalb über einen Webserver geöffnet werden, nicht per Doppelklick.

Lokal zum Ausprobieren (im Projektordner):

    python3 -m http.server 8080
    # dann im Browser: http://localhost:8080/

oder `npx serve .`

## Auf dem eigenen Webserver

1. Den gesamten Ordner (mit allen Unterordnern) per FTP/SFTP in ein Verzeichnis hochladen, z. B. `/spiel/`.
2. Aufrufen: `https://deine-domain.de/spiel/`
3. HTTPS ist empfohlen. Die Neigungssteuerung am Handy (Bewegungssensoren) funktioniert in den Browsern nur über HTTPS.

Es werden keine externen Dienste geladen: Grafikbibliothek, Schriften und Musik liegen im Projekt. Damit gibt es keine Übertragung von Besucherdaten an Dritte (z. B. kein Google Fonts).

Optional für Apache (`.htaccess` liegt bei): Dateitypen und Zwischenspeicherung sind dort gesetzt.
Für nginx reicht in der Regel die Standardkonfiguration; `.glsl` wird als Text ausgeliefert.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `index.html` | Seite mit Bedienoberfläche |
| `css/style.css` | Gestaltung, lokale Schriften |
| `js/boot.js` | Startlader: lädt Daten, Shader, Grafikbibliothek und verbindet die Spielmodule |
| `js/game/` | Spielmodule, nach Themen getrennt (Flugzeug, Welt, Stadt, Brücken, Wetter, Flugmodell, Rettung, HUD …). Die Nummer im Dateinamen ist die Ladereihenfolge. |
| `js/vendor/three/` | three.js r128 (MIT) mit Zusatzmodulen: Himmel, Wasser, Nachbearbeitung, glTF-Lader |
| `shaders/` | GLSL: Gerstner-Wellen, Regen, Wolkenschatten, Oberfläche der F/A-18 |
| `js/skymaps.js` | Privater Einmal-Import echter Geodaten im Browser (Menü „Karte“), gespeichert nur auf dem Gerät |
| `data/` | Landschaftsdaten: Küstenlinien (`coast.json`), optional Höhenmodell und OSM-Gebäude |
| `assets/sounds/` | Musik |
| `assets/fonts/` | Schriften Saira und Saira Extra Condensed (SIL Open Font License) |
| `assets/textures/`, `assets/models/` | vorbereitet für eigene Texturen und glTF-Modelle (siehe Statusbericht) |
| `tools/` | Import-Werkzeuge für echte Geodaten |
| `docs/STATUS.md` | Was umgesetzt ist, was teilweise, was offen und was technisch eingeschränkt ist |

Ein neues Modul legst du in `js/game/` an und trägst es in `js/boot.js` in der Liste `MODS` an der passenden Stelle ein.
Alle Module teilen sich einen gemeinsamen Gültigkeitsbereich (wie ein Bundler, ohne Build-Schritt).

## Echte Geodaten einbinden

Von meiner Arbeitsumgebung aus waren OpenStreetMap, Höhenmodell-Dienste, Poly Haven und ambientCG gesperrt.
Die Werkzeuge im Ordner `tools/` holen die Daten deshalb auf deinem Rechner:

    python3 tools/import_osm_buildings.py      # Gebäudegrundrisse und -höhen (OSM, ODbL)
    pip install pillow && python3 tools/import_dem.py   # Höhenmodell (USGS/SRTM über AWS Terrain Tiles)

Die Dateien landen in `data/`, das Spiel nutzt sie beim nächsten Start automatisch und blendet den Quellenhinweis im Menü ein.
Bitte die Lizenzhinweise in `LICENSES.md` beachten (OSM: Namensnennung und Weitergabe unter gleicher Lizenz).

## Einstellungen im Spiel

Grafik: Mobil Lite, Mobil, Mittel, Hoch, Ultra, Fotorealistisch (Handys starten mit Mobil; Schnellwahl im Menü) · Bildratenanzeige · Wetter (wie im Einsatz, klar, Regen, Gewitter, Nebel) ·
Steuerung: Einfach, Arcade, Simulation · Neigungssteuerung · Kameravibration · Cockpitlicht · Musik und Funk.

## Prüfen

Für Tests stellt das Spiel das Objekt `window.nordwacht` bereit (Zustand, Schritt-Funktion, Kamera). Damit lassen sich
Einsätze automatisch durchspielen, z. B. mit Playwright.


## Tastatur
| Taste | Funktion |
|---|---|
| Pfeile | Nase hoch/runter, rollen |
| R / F | Schub mehr / weniger, Umschalt = Nachbrenner |
| Enter | Katapultstart (welches Katapult: Einstellungen → Startkatapult) |
| G / L / H / B | Fahrwerk / Landeklappen / Fanghaken / Luftbremse |
| Leertaste / M / C / T | Kanone / Rakete oder Abwurf / Täuschkörper / Ziel wechseln |
| V, 1, 2 | Kamera, linke und rechte Cockpit-Anzeige |
| N, P/Esc | Musik, Pause |
| E halten | Schleudersitz; danach Leertaste Aktion, Z Zeitraffer, S Signal, O Notruf, X Rauch, K Lampe, Q Floß |

## Als App auf dem Handy (installierbare Web-App)
Adresse: **https://thpfeiff.github.io/skyward75/** (GitHub Pages, Repository `thpfeiff/skyward75`).
1. Auf dem Handy in Chrome die Adresse öffnen, warten bis das Menü erscheint.
2. Menü ⋮ → **App installieren** (oder „Zum Startbildschirm hinzufügen“ → Installieren).
3. SKYWARD 75 erscheint mit eigenem Symbol und startet im Vollbild.
Aktualisierung: Jede Änderung, die ins Repository hochgeladen wird, veröffentlicht GitHub automatisch (Ablauf „Veröffentlichen“ in `.github/workflows/pages.yml`).
Die App lädt mit Verbindung immer die neueste Fassung; ohne Verbindung startet sie aus der gespeicherten Kopie (Service Worker `sw.js`, erzeugt von `tools/build_sw.py`).
Einmalig einzurichten auf GitHub: Repository auf öffentlich stellen, unter Settings → Pages als Quelle „GitHub Actions“ wählen.

### Raketenkamera
Nach dem Abschuss einer eigenen Rakete zeigt ein kleines Fenster oben links den Flug der Rakete bis zum Ziel – mit **TREFFER** oder **VERFEHLT** am Ende. Abschaltbar in den Einstellungen, Antippen schließt das Fenster.

### Grafikbibliothek
Three.js 0.188.0 (MIT-Lizenz), lokal eingebunden unter `js/vendor/three188/`. Zur Sicherheit startet `…/index.html?three=128` die frühere Fassung r128.

### Tageszeit
In den Einstellungen „Tageszeit“ wählen: wie Einsatz, jetzt (echte Uhrzeit in San Francisco) oder eine feste Uhrzeit. Der Sonnenstand wird für San Francisco berechnet; die Sonne wandert im Flug weiter.


## Fremde Daten und Texturen

- **Bodentexturen:** Fotos von [Poly Haven](https://polyhaven.com), Lizenz CC0. Autoren: Rob Tuytel, Greg Zaal, Dario Barresi. Liste in `assets/textures/quellen.json`.
- **Gebäude und Flughäfen (Rollwege, Vorfelder, Abstellplätze, Flughafengebäude):** © OpenStreetMap-Mitwirkende, Lizenz ODbL (`data/buildings.json`, `data/airports.json`).
- **Höhenmodell:** frei verfügbare Daten (siehe `LICENSES.md`).
- Alle Flugzeug-, Schiffs-, Brücken- und Wahrzeichenmodelle sind im Code selbst gebaut. Aus anderen Flugsimulatoren wurde nichts übernommen.

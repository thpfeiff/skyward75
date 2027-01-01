# Statusbericht – Grafik-Überarbeitung, Stufe 1

Stand: 28.12.2026. Grundlage: Anforderungsliste „fotorealistische Darstellung“ (14 Punkte).
Gesichert vor Beginn: `backup/skyward75_v1_singlefile.html` (letzte Einzeldatei-Version).

**Wichtige Rahmenbedingung:** Aus der Arbeitsumgebung waren nur GitHub und npm erreichbar. Poly Haven, ambientCG,
OpenStreetMap/Overpass, OpenTopography und die AWS-Höhenkacheln waren gesperrt. Deshalb enthält das Projekt noch keine
heruntergeladenen Fotos, Texturen, glTF-Modelle oder echten Geodaten. Für Geodaten liegen Import-Werkzeuge bei (`tools/`),
die auf deinem Rechner laufen. Das Spiel nutzt ihre Ergebnisse automatisch.

## Ursachen der künstlichen Wirkung (Analyse der alten Engine)
1. Wasser war eine flache Ebene aus zwei Dreiecken mit aufgemalten Wellen und 30 % Grundspiegelung (echtes Wasser hat etwa 2 %).
2. Gelände nur mit Eckpunktfarben im 100-m-Raster: große einfarbige Flächen.
3. Bäume als Kegel und Ikosaeder.
4. Gebäude als Quader mit flachen Fassadenbildern, ohne Relief und ohne Unterschied zwischen Glas und Wand.
5. Keine Nachbearbeitung, keine Wolkenschatten, kein Niederschlag.
6. Alle Modelle bestehen aus wenigen, flach schattierten Flächen und sind aus Code gebaut.

## Bereiche

| Nr. | Bereich | Vollständig umgesetzt | Teilweise | Noch offen | Technisch eingeschränkt |
|---|---|---|---|---|---|
| 1 | Grafik-Engine | WebGL 2 (automatisch, mit WebGL-1-Rückfall), PBR-Materialien, ACES-Tonwertabbildung, weiche Schatten, Bloom (dezent, ab „Hoch“), Kantenglättung (FXAA bzw. Multisample-Puffer 4×/8× ab „Ultra“), Umgebungslicht aus dem Himmel (HDR-Zwischenpuffer), Instanzen für Bäume und Gebäude, Detailstufen per Entfernung | Normalen- und Rauheitskarten nur für Fassaden (aus den Fassadenbildern berechnet) | Fototexturen | **SSAO:** Die Engine braucht einen logarithmischen Tiefenpuffer (Sichtweite 90 km), den die mitgelieferten SSAO-Verfahren nicht lesen können. Nicht umgesetzt. WebGPU nicht umgesetzt. |
| 2 | Echte 3D-Modelle (glTF) | glTF-Lader eingebunden, Ordner `assets/models/` angelegt | – | Austausch der eingebauten Modelle gegen glTF-Dateien | Lizenzierte Modelle waren aus der Arbeitsumgebung nicht abrufbar |
| 3 | Gebäude | – | Fassaden mit vertieften Fenstern, spiegelndem Glas und rauen Wänden; nachts beleuchtet (bestehend) | Modellierte Rahmen, Balkone, Eingänge, Dachaufbauten, Regenrinnen | Grundrisse sind ohne OSM-Daten erzeugt |
| 4 | Originalgetreues San Francisco | Wahrzeichen aus der Vorversion (Golden Gate, Bay Bridge, Alcatraz, Salesforce, Transamerica, Coit Tower, Ferry Building, Oracle Park, Pier 39, Lombard Street, Twin Peaks, SFO u. a.) | Küstenlinien nachgezeichnet (100–300 m genau). **Anbindung echter Daten fertig:** Höhenmodell und OSM-Gebäude werden automatisch genutzt, mit Testdaten geprüft. | Straßenverläufe aus OSM | Echte Daten konnten hier nicht geladen werden; die Werkzeuge in `tools/` sind ungetestet gegen die echten Dienste |
| 5 | Straßenverkehr | – | Verkehr auf den Brücken (bestehend) | Fahrzeugtypen, Räder, Lichter, Ampeln, Straßenverkehr in der Stadt, parkende Autos | Ohne OSM-Straßendaten keine echten Straßenverläufe |
| 6 | Flugzeuge | Bewegliche Ruder, animiertes Fahrwerk, Positionslichter, Nachbrenner, Kondensation an den Tragflächen bei hoher G-Last und feuchter Luft (neu), Pilot mit Helm, Visier, Sauerstoffmaske und Schlauch (neu) | Rumpfform und Haube aus vereinfachten Querschnitten | Blechstöße, Nieten, Beschriftungen, Fahrwerksfederung | Hitzeflimmern bräuchte einen eigenen Verzerrungsdurchlauf, nicht umgesetzt |
| 7 | Schiffe und Boote | Bugwelle, Kielwasser, Lichter (bestehend) | Modelle vereinfacht | Einzelne Container, Balkone, Takelage im Detail; Bewegung mit den neuen Wellen | – |
| 8 | USS Harry S. Truman | Silhouette, Insel, drehende Radare, Fangseile, Katapulte, Aufzüge, geparkte Flugzeuge, Deckpersonal in Funktionsfarben, Nachtbeleuchtung (Vorversionen) | – | Reifenspuren, Geländer, Leitern, Türen, Heckströmung im Detail, animiertes Personal | – |
| 9 | Personen | – | Pilot, Retter und Besatzung aus einfachen Formen mit beweglichen Armen und Beinen | Anatomische Modelle mit Skelettanimation, Gesichter, Fußgänger | Lizenzierte Figuren mit Skelett waren nicht abrufbar |
| 10 | Wasser | **Gerstner-Wellen** (6 Wellenzüge, windabhängig) auf einem Gitter, das der Kamera folgt; Höhe im Pazifik voll, in der Bucht und im Flachwasser schwächer; Fresnel physikalisch (2 %); Spiegelungen; Tiefenfarben; Schaumkronen auf Wellenkämmen; Brandung; Sonnenglanz; keine sichtbaren Kachelmuster aus der Höhe | – | Unterwasser-Lichtabsorption beim Abtauchen; Bugwellen, die die Oberfläche verformen | Schiffe und Träger schwimmen nicht auf den neuen Wellen mit |
| 11 | Vegetation | Drei Baumarten (Monterey-Zypresse, Eukalyptus, Küsten-Eiche) mit unregelmäßigen Kronen statt Kegeln, Wind bewegt die Kronen; Gelände mit Busch- und Grasflecken in drei Maßstäben und Fels an steilen Hängen | Sandstrände (bestehend) | Gras als Halme, Sträucher als Einzelobjekte, Felsmodelle | Fels an Steilhängen nur mit WebGL 2 |
| 12 | Himmel, Wetter, Licht | Wolkenschatten (wandern mit dem Wind über Land, Stadt und Wasser), Regen, Gewitter mit Blitzen und verzögertem Donner, nasse, stärker spiegelnde Oberflächen, Tropfen auf der Haube, Nebelbänke am Golden Gate, Sonnenstand und Mondphasen (bestehend), Wetter wählbar | Wolken sind weiche Bildtafeln, wirken aus der Nähe flach | Volumetrische Wolken | – |
| 13 | Leistung und Optionen | 5 Stufen: Niedrig, Mittel, Hoch, Ultra, Fotorealistisch; Bildratenanzeige; automatische Auflösungsanpassung; Instanzen; Ausblenden ferner Gebäude; Wellenstärke und Baumanzahl je Stufe; Handys starten auf „Mittel“ | – | Textur-Kompression, Nachladen von Kacheln | 60 Bilder/s konnten hier nur im Software-Renderer gemessen werden (≈55) |
| 14 | Qualitätssicherung | Getestet: Deck, Cockpit, Außenansicht, Tiefflug, Überflug San Francisco, Golden Gate, Landung mit ILS, ausgestiegener Pilot, Tag, Nacht, Regen, Gewitter. Alle Einsätze und Landungen in allen drei Steuermodi laufen wie vorher. | – | Test auf echten Grafikkarten und Handys | – |

## Nächste Stufen (Vorschlag)
1. Mit den Werkzeugen in `tools/` echte Gebäude und Höhen laden. Danach kann ich die Fassaden nach Gebäudetyp verfeinern.
2. Austauschbare glTF-Modelle: Sobald lizenzierte Dateien vorliegen (z. B. von dir hochgeladen), ersetzt ein Lader die eingebauten Modelle.
3. Fototexturen (CC0) für Gelände, Asphalt und Fassaden, sobald ambientCG oder Poly Haven freigegeben sind oder du die Dateien hochlädst.
4. Straßenverkehr auf OSM-Straßen mit Fahrzeugtypen und Lichtern.
5. Schiffe auf den Wellen schwimmen lassen.

# Stufe 2 – Mobil-Optimierung übernommen, Realismus erweitert (29.12.2026)

Grundlage ist deine auf dem Samsung Galaxy Z Flip 7 getestete Datei `SKYWARD75-Mobil.html` (Sicherung: `backup/SKYWARD75-Mobil_referenz.html`).
Ihr Spielcode wurde vollständig in die Module unter `js/game/` übernommen. Bis auf die Musik-Anpassung (Datei statt eingebettet)
ist er zeichengenau gleich; das Build-Werkzeug erzeugt daraus wieder eine Einzeldatei im gleichen Aufbau.

## Übernommene Optimierungen (alle aktiv)
- Grafikstufen **Mobil Lite** und **Mobil** sowie Mittel, Hoch, Ultra, Fotorealistisch; Schnellwahl im Menü
- Dynamische Renderauflösung nach gemessener Bildrate (Messfenster 0,8 s, Senken unter 32 FPS, Anheben über 52 FPS), Pixelbudget je Stufe
- Detailstufen: Gelände in 4 Stufen je Kachel, Bäume nah als Modell und fern als Ersatzform, Stadt fern mit einfachem Material
- Ausblenden außerhalb des Sichtfelds für Bäume, Geländekacheln, Stadtzellen, Wahrzeichen, Schiffe, Flugzeuge, Möwen
- Zusammenfassung: Wolken und Nebel je Textur ein Zeichenaufruf, Decklampen gebündelt, geparkte Jets zu wenigen Geometrien vereinigt, Gebäude mit 2 statt 6 Materialgruppen
- Meer in den Mobilstufen in einem Durchgang (Wellen, Schaum, Himmel, Sonnenreflex) ohne Spiegelbild-Rendering; Schatten in den Mobilstufen aus
- Feste Zahl von Lichtquellen, damit Blitze und Explosionen keine Shader neu übersetzen
- Brückenverkehr nur in Kameranähe und in größeren Zeitabständen aktualisiert
- Bildratenmessung, Ergebnis nach dem Vorführflug, Rundblick über die Bucht im Menü, privater Kartenimport im Browser

## Neue Verbesserungen in Stufe 2 (geräteabhängig)
| Verbesserung | Stufen | Kosten |
|---|---|---|
| F/A-18: Blechstöße, Wartungsklappen, Verschmutzung, Ruß am Heck, Längsschlieren, unterschiedliche Rauheit, Grundton Ghost Grey (`shaders/jet_surface.glsl`) | alle außer Mobil Lite | nur Pixelrechnung auf der eigenen Maschine, keine Geometrie, keine Textur |
| Flugdeck: Reifenabrieb in der Aufsetzzone, Öl- und Kerosinflecken, abgefahrener Belag | alle | einmalig beim Start gemalt, im Flug kostenlos |
| Meer: Wellengruppen (Dünungssätze wechseln über die Fläche und mit der Zeit) | alle mit Wellen | ein Texturzugriff je Eckpunkt |
| Kielwasser hinter der Truman als Schaumspur, die sich mit der Entfernung verbreitert und auflöst | Mobil, Mobil Lite | wenige Rechenschritte je Pixel |

## Leistung – **simuliert**, nicht auf deinem Gerät gemessen
Software-Renderer (SwiftShader) in einem Headless-Browser, Bildschirm 412 × 915 bei Pixelfaktor 2,6 (wie Flip 7), Werte je Bild: Dreiecke / Zeichenaufrufe.
Bildraten aus dieser Umgebung sind nicht aussagekräftig und werden deshalb nicht angegeben.

| Stufe | Szene | Deine Referenz | Projekt (Module) | Einzeldatei |
|---|---|---|---|---|
| Mobil Lite | Deck | 66.010 / 121 | 66.010 / 121 | 66.012 / 122 |
| Mobil Lite | Cockpit | 30.578 / 55 | 30.578 / 55 | 30.578 / 55 |
| Mobil Lite | Stadt | 129.482 / 47 | 129.484 / 48 | 129.484 / 48 |
| Mobil Lite | GoldenGate | 163.781 / 58 | 163.781 / 58 | 163.781 / 58 |
| Mobil | Deck | 76.976 / 126 | 76.976 / 126 | 76.976 / 126 |
| Mobil | Cockpit | 43.608 / 55 | 43.608 / 55 | 43.608 / 55 |
| Mobil | Stadt | 138.844 / 54 | 138.844 / 54 | 138.844 / 54 |
| Mobil | GoldenGate | 177.063 / 69 | 177.063 / 69 | 177.063 / 69 |
| Hoch | Deck | 237.417 / 304 | 237.417 / 304 | 237.417 / 304 |
| Hoch | Cockpit | 180.707 / 157 | 180.707 / 157 | 180.707 / 157 |
| Hoch | Stadt | 352.135 / 209 | 352.135 / 209 | 352.135 / 209 |
| Hoch | GoldenGate | 433.193 / 282 | 433.193 / 282 | 433.193 / 282 |

Ergebnis: Dreiecke und Zeichenaufrufe sind in allen Szenen gleich. Die neuen Effekte fügen keine Geometrie und keine Zeichenaufrufe hinzu.
Die zusätzliche Pixelrechnung ist klein, auf deinem Gerät aber **nicht gemessen**. Bitte nach dem Vorführflug die angezeigte Bildrate vergleichen;
fällt sie, schaltet `JETU.uDet` bzw. die Stufe Mobil Lite den Oberflächen-Shader ab.

Hinweis: Du nennst 114.000 Dreiecke am Flugdeck. In meiner Szene „Deck“ sind es 77.000 (Mobil). Der Unterschied kommt vermutlich von Blickwinkel und Seitenverhältnis.

## Noch offen nach Stufe 2
- Cockpit: bereits funktionsfähig, in dieser Stufe nicht weiter verfeinert
- Wolken und atmosphärische Tiefe: unverändert (Bildtafeln, Nebel)
- Deckpersonal bewegt sich nicht, Gebäude, Fahrzeuge, Personen wie in Stufe 1
- Messung der Bildrate auf echten Geräten (nur du kannst das: Vorführflug, Ergebnis am Ende)


# Stufe 3 – Start vom Bugkatapult, Nahbereichsabwehr (29.12.2026)

## Start vom Katapult 1 (Steuerbord-Bug) – vollständig
- Bisher rollte der Jet mittig über das schräge Landedeck, wo auch ein Decksmann stand. Jetzt steht er auf Katapult 1 (rechtes Bugkatapult) vor dem Strahlabweiser
  und wird entlang der Schiffsachse über 84 m auf 86 m/s (rund 167 Knoten) in knapp 2 Sekunden beschleunigt; Dampf steigt aus dem Katapultschlitz.
- Personal aus dem Startweg und von der Landebahn verlegt; die drei geparkten Jets neben Katapult 1 stehen 2,5 m weiter außen.
- Startkurs 009° (Schiffskurs), der Autopilot im Vorführflug dreht danach wie bisher auf Kurs.

## Nahbereichsabwehr Phalanx (Mk 15 CIWS) – vollständig, vereinfacht
- Drei Lafetten auf Sponsons: Steuerbord vorn, Backbord achtern, Steuerbord achtern. Modell aus einfachen Formen (Radarkuppel, sechs Rohre, Munitionstrommel), kein Detailmodell.
- Selbständige Zielsuche bis 2,6 km, Feuer bis 1,8 km, Schwenken mit begrenzter Geschwindigkeit, Vorhalt, Feuerstöße bis 2,6 s mit Pause,
  Leuchtspur (ein instanziertes Netz), Mündungsfeuer, Ton abhängig von der Entfernung, Funkmeldungen.
- Beschießt nur feindliche Ziele: keine Maschinen mit Kennung „ruhig“ (Regierungsmaschine, zu identifizierende Kontakte), nie über das eigene Deck,
  Feuerpause, sobald dein Jet in der Schusslinie ist.
- Trefferwirkung als Wahrscheinlichkeit je halbe Sekunde, abhängig von Entfernung und Zielart. Simuliert: von 12 Marschflugkörpern zerstörte sie 5 –
  sie ist die letzte Verteidigungslinie, abfangen musst weiterhin du.
- Nicht umgesetzt: RAM- und Sea-Sparrow-Starter der echten Truman.

## Leistung – simuliert (Software-Renderer, wie oben), Dreiecke / Zeichenaufrufe
| Stufe | Szene | vor Stufe 3 | nach Stufe 3 |
|---|---|---|---|
| Mobil Lite | Deck | 66.010 / 121 | 72.153 / 124 |
| Mobil Lite | Cockpit | 30.578 / 55 | 30.380 / 54 |
| Mobil Lite | Stadt | 129.484 / 48 | 129.484 / 48 |
| Mobil Lite | GoldenGate | 163.781 / 58 | 163.781 / 58 |
| Mobil | Deck | 76.976 / 126 | 83.119 / 129 |
| Mobil | Cockpit | 43.608 / 55 | 43.056 / 54 |
| Mobil | Stadt | 138.844 / 54 | 138.844 / 54 |
| Mobil | GoldenGate | 177.063 / 69 | 177.063 / 69 |
| Hoch | Deck | 237.417 / 304 | 260.507 / 325 |
| Hoch | Cockpit | 180.707 / 157 | 184.005 / 156 |
| Hoch | Stadt | 352.135 / 209 | 352.135 / 209 |
| Hoch | GoldenGate | 433.193 / 282 | 433.193 / 282 |

Die Szene „Deck“ zeigt jetzt den Bug statt der Mitte, deshalb ändern sich auch Cockpit und Deck leicht. Die Lafetten kosten etwa 2.000 Dreiecke und 7 Zeichenaufrufe
(nur in Kameranähe; über 8 km werden sie ausgeblendet). Echte Bildraten: nicht gemessen.

## Tests (simuliert)
Alle Missionen laufen, Vorführflug endet mit Landung (Note 100), Landung in allen vier Steuerungsarten (Noten 81, 82, 96, 94), keine Fehler.

# Stufe 3b – Zielwahl und Raketenton (29.12.2026)
- Zielwahl: Nach einem Abschuss und beim Druck auf „Ziel“ kommen zuerst feindliche, aufschaltbare Ziele, danach freundliche oder noch nicht identifizierte.
  Bisher sprang die Marke in „Geleitschutz“ nach dem vorletzten Abschuss auf die Regierungsmaschine, die sich nicht aufschalten lässt. Getestet (simuliert): Welle 3, nach dem ersten Abschuss liegt das Ziel auf dem letzten Jäger.
- Raketenstart neu synthetisiert (keine Aufnahme, kein fremdes Material): Klacken der Startschiene, Zündknall, Brüllen des Feststoffmotors mit fallender Tonhöhe,
  Knistern, tiefes Grollen; eigener Start von links zur Mitte geschwenkt, fremde Starts mit Schallverzögerung und Dämpfung nach Entfernung. Spitzenpegel 0,8.

# Stufe 4 – Cockpit und maßstabsgetreuer Träger (29.12.2026)

## Cockpit – teilweise (deutlich verbessert, kein Detailmodell eines echten Hornet-Cockpits)
- Blendschutz neu: gewölbte Haube mit gerundeter Lippe und Aussparung, mattes Antireflex-Material mit Oberflächenstruktur.
- Bedienfeld unter dem HUD (UFC): Tastenfeld, Optionsfenster, grünes Notizfeld; HUD-Gehäuse und Rahmen der Projektionsscheibe.
- Rahmen der Frontscheibe als breites Profil mit Dichtung, drei Rückspiegel.
- Instrumentenbrett mit abgewinkelten Seitenteilen, gravierten Fugen, Dzus-Verschlüssen, beschrifteten Druckknöpfen an den Displays,
  Helligkeitsknöpfen, Master-Arm- und Spin-Schalter, gelb-schwarzem Notabwurfknopf, eingebrannter Verschattung und Prägung (bumpMap, nicht in Mobil Lite).
- Seitenkonsolen mit 8 beschrifteten Feldern, Drehknöpfen und Kippschaltern; geschlossene Cockpitwanne (Seitenwände, Boden, Fußraum).
- Farben werden jetzt richtig in den linearen Farbraum umgerechnet (vorher wirkten Kombi und Blendschutz fast weiß).
- Weiterhin gezeichnet statt modelliert: Knöpfe und Schalter sind Textur, nicht beweglich.

## Träger maßstabsgetreu (Nimitz-Klasse) – vollständig für Hauptmaße
| Maß | Vorbild | vorher | jetzt |
|---|---|---|---|
| Länge über alles | 332,8 m | 334 m | 334 m |
| Breite Flugdeck | 76,8 m | 85 m | 76,8 m |
| Länge Wasserlinie | 317 m | 334 m | 317 m |
| Breite Wasserlinie | 40,8 m | 42 m | 40,8 m |
| Flugdeck über Wasser | rund 17–18 m (57–60 ft) | 22 m | 18 m |
| Mastspitze über Wasser | 65,5 m (215 ft, leicht beladen) | 64,5 m | 65,5 m |
| Tiefgang | 11,3 m | ~10 m | ~10 m |
| Winkeldeck | 9° | 9° | 9° |
Quellen: U.S. Navy Fact File „Aircraft Carriers – CVN“, Wikipedia „Nimitz-class aircraft carrier“, NAVFAC-Kriterien FY99-01 (Höhe 215 ft).
Nicht geprüft: Abmessungen der Insel und Lage einzelner Antennen.
Radar und Phalanx hängen an einer unverzerrten Gruppe, damit sie sich beim Drehen nicht verziehen. Alte Platzhalterkästen für Phalanx/Starter entfernt.
Die drei Jets vorn steuerbord stehen jetzt schräg auf dem Deck, nur die Hecks ragen über die Kante.

## Tests (simuliert)
Missionen alle lauffähig, Vorführflug Note 100, Landung in allen vier Steuerungsarten (81/82/96/94), Katapult und Phalanx wie vorher.
Leistung (Dreiecke/Zeichenaufrufe): Cockpit +824 / +5 in allen Stufen; Deck in Mobil 82.799 / 129 (unverändert), in Hoch +17 Zeichenaufrufe (Schatten). Echte Bildraten nicht gemessen.

# Stufe 4b – Deckbemalung nach Modellfoto (29.12.2026)
Vorlage: Foto eines Truman-Modells vom Nutzer. Umgesetzt: warmgrauer Belag, Verzurrpunkte im 3-m-Raster, durchgehende gelbe Mittellinie und weiße Randlinien
auf dem Winkeldeck, orange gestrichelte Aufzugumrandungen, weiß gestrichelte Bugkatapulte, hellgrauer Laufgang mit Geländer rund ums Deck.
Kosten: nur Textur und zwei Flächen je Deckkante (keine zusätzlichen Zeichenaufrufe).

# Stufe 5 – Inhalte aus dem Truman-Video (The Navy Channel, „Discover the USS Harry S. Truman Aircraft Carrier“) (29.12.2026)
| Bereich | Stand | Umsetzung |
|---|---|---|
| Vier Katapulte | vollständig | 1/2 am Bug, 3/4 auf dem Winkeldeck (Waist, 5° nach Backbord, 95 m Hub). Startkatapult in den Einstellungen wählbar. Strahlabweiser klappen hoch, wenn ein Jet auf dem Katapult steht. |
| Sea Sparrow | vereinfacht | Zwei Mk-29-Starter (8 Zellen) backbord vorn/achtern, schwenken, Rakete mit Rauchspur und Zielverfolgung, 1,8–5 km, je Ziel eine Rakete, Treffer per Wahrscheinlichkeit. Reichweite spielerisch stark verkürzt (echt deutlich mehr), damit Abfangen deine Aufgabe bleibt. |
| VERTREP | vollständig, vereinfacht | Versorgungsschiff steuerbord querab (frei gestaltet, kein bestimmtes Schiff), Seahawk mit Lastnetz pendelt, setzt Paletten am Bug ab, die nach 45 s weggeräumt sind. Fliegt nie über die Landebahn. |
| Lebendiges Deck | teilweise | KI-Jets rollen vom Aufzug 3 zu einem freien Bugkatapult, warten, starten mit Dampf und Nachbrenner; 5 Decksleute laufen Wege ab, alle Figuren bewegen sich leicht; Schlepper fährt an der Insel. Keine Handzeichen, keine Landungen anderer Maschinen. |
| Insel | teilweise | Stufen mit Bullaugen und Fensterbändern, Navigationsbrücke mit geneigten Scheiben und Nocken, verglaster Flugleitstand, Galerien, Türen, Rippen, 5 Kuppeln, geneigtes Planar-Radar (SPS-48E), gewölbte Gitterantenne (SPS-49). Maße der Insel geschätzt, nicht vermessen. |
Weitere: Personal jetzt instanziert (ein Zeichenaufruf), Standplätze aus Katapultwegen und Landebahn verlegt (eine Figur stand in der Insel). KI-Jet und Hubschrauber ohne eigene Lichtquellen, damit keine Shader neu übersetzt werden.
Leistung (simuliert, Dreiecke/Zeichenaufrufe): Mobil Deck 83.213 / 131 (+414 / +2), andere Szenen etwa +1.100 / +1. Echte Bildraten nicht gemessen.
Tests (simuliert): alle vier Katapulte (Bug 86 m/s, Waist 92 m/s), KI-Startzyklus, VERTREP-Zyklus, Sea Sparrow gegen 6 Ziele (4 zerstört), alle Missionen, Landung in allen Steuerungsarten.

# Stufe 6 – Flughäfen der Bucht (29.12.2026)
Innerhalb der Karte (37,49–38,03° N, 122,76–122,03° W):
| Flughafen | Pisten | Stand |
|---|---|---|
| San Francisco International (SFO) | 10L/28R, 10R/28L, 1L/19R, 1R/19L | Pisten nach FAA-Schwellen neu, Terminal und Turm wie bisher |
| Oakland International (OAK) | 12/30, 10L/28R, 10R/28L, 15/33 | vollständig nach Schwellenkoordinaten |
| Hayward Executive (HWD) | 10L/28R, 10R/28L | vollständig nach Schwellenkoordinaten |
| Half Moon Bay (HAF) | 12/30 | vollständig nach Schwellenkoordinaten |
| San Carlos (SQL) | 12/30 | vollständig nach Schwellenkoordinaten |
| Buchanan Field, Concord (CCR) | 1L/19R, 1R/19L, 14L/32R, 14R/32L | vollständig nach Schwellenkoordinaten |
| ehem. NAS Alameda (geschlossen 1997) | 13/31, 7/25 | Lage geschätzt (Mittelpunkt, Länge, Richtung), gelbe Sperrkreuze, keine Befeuerung |
Quelle Pisten: FAA-Daten über AirNav.com (Abruf Dez. 2026); NAS Alameda: Wikipedia (Längen, Lage).
Außerhalb der Karte und daher nicht enthalten: San José, Palo Alto, Moffett Field, Livermore, Napa, Gnoss Field.
- Markierungen nach FAA-Schema: Schwellenbalken nach Breite, Kennziffer mit L/R, Zielpunkt (305 m), Aufsetzzone bei SFO/OAK, unterbrochene Mittellinie, Randlinien.
- Rollwege, Vorfeld, Hallen, Abfertigung und Türme schematisch (Lage geschätzt). Befeuerung (Rand weiß, Schwelle grün/rot) bei Dämmerung und Nacht.
- Gelände: Raster auf 60 × 60 km erweitert, Flughäfen auf Platzhöhe eingeebnet mit weichem Übergang, Aufschüttungen (Oakland, San Carlos, Alameda Point) als Landflächen.
  Ufer Coyote Point–Redwood City von Hand nachgezeichnet (ungefähr). Bäume und Stadtgebiet bleiben auf der bisherigen Fläche.
- Bekannte Grenze: östlich von 122,03° W endet das Gelände gerade (Rasterende), etwa 1,3 km östlich von Buchanan Field.
- Landen auf diesen Pisten ist im Flugmodell nicht vorgesehen (nur Träger).
Kosten je Flughafen: 1 Zeichenaufruf Boden (Atlastextur), 1 Gebäude, nachts 1 Befeuerung; über 35 km ausgeblendet.
Leistung (simuliert): Deck/Cockpit unverändert, Stadt +7 Zeichenaufrufe, Golden Gate −6. Ladezeit im Software-Renderer 4,0 s.
Tests (simuliert): alle Missionen, Landung in allen Steuerungsarten.

# Stufe 6b – Funk geprüft (29.12.2026)
Funk vollständig vorhanden: englischer Funkverkehr (Hintergrund, LSO, Einsätze, Phalanx, Sea Sparrow) mit Rauschen, deutsche Einsatzmeldungen.
Simuliert getestet: 2 Minuten Qualifikation, 3–6 englische Funksprüche und alle deutschen Meldungen erscheinen.
- Sprachausgabe: bisher nur mit einer auf dem Gerät installierten englischen Stimme; jetzt ersatzweise jede englische Stimme des Geräts. Ob dein Samsung spricht, hängt von den installierten Sprachdaten ab (Android: Einstellungen → Allgemeine Verwaltung → Text-in-Sprache).
- Phalanx und Sea Sparrow beschießen keine Übungsdrohnen mehr (sonst war die Qualifikation ohne eigenen Abschuss bestanden).

# Stufe 7 – Fahrzeuge, Hubschrauber, Personen (29.12.2026)
- MH-60S Seahawk neu: Rumpf aus 11 Ellipsenschnitten, Cockpit- und Kinnverglasung, Schiebetür und Fenster, Triebwerke mit Auslässen, Rettungswinde,
  Heckausleger mit Pylon, Heckrotor rechts (dreht), Höhenleitwerk, Hauptfahrwerk an Streben und Spornrad, Hauptrotor mit Nabe und vier Blättern mit gelben Spitzen, Kennung NAVY.
- RHIB: V-Rumpf, umlaufender Schlauchkragen (Röhre), Steuerkonsole mit Scheibe, Radarbügel mit Blaulicht, zwei Außenborder, Besatzung mit orangen Rettungswesten.
- Rettung an Land: Sanitäts-HMMWV (M997-ähnlich) mit Kofferaufbau, roten Kreuzen, Felgen, Scheinwerfern und Rundumleuchten (statt Jeep).
- Piloten und Bootsbesatzung: Ober-/Unterarme, Ober-/Unterschenkel mit Knie, Stiefel, Gurtzeug, Westentaschen, Hals, Helm mit Visier und Maske.
- Deckpersonal: Trikot, Schwimmweste mit Reflexstreifen, Ärmel und Helm in Westenfarbe; Gesicht, Brille, Hose, Stiefel neutral (2 Instanznetze, je 1 Zeichenaufruf), nur unter 2 km Kameraabstand.
- Brückenverkehr: Autos mit Haube, geneigter Front- und Heckscheibe, Fenstern, Rädern und Lichtleisten (Mobil Lite: einfache Form).
- Farbraum: Farben dieser Modelle werden jetzt richtig umgerechnet (vorher zu hell und verwaschen).
- Teilweise: Figuren haben keine Finger oder Gesichtszüge; Deckpersonal ohne Arm- und Beinbewegung beim Gehen.
Leistung (simuliert, Dreiecke/Zeichenaufrufe): Mobil Deck 97.775/130 (+13.692/+1), Stadt 164.984/61 (+24.080/−1), Golden Gate 203.083/63 (+24.080/−1);
Mobil Lite unverändert bis auf das Deck; Hoch Deck +6 Zeichenaufrufe. Echte Bildraten nicht gemessen.
Tests (simuliert): alle Missionen, Landung in allen Steuerungsarten, Rettung per Boot, Hubschrauber mit Winde, Fahrzeug an Land und U-Boot.

# Stufe 8 – Installierbare Web-App (29.12.2026)
Manifest (Vollbild, eigenes Symbol), Service Worker (online zuerst, Offline-Kopie aller 81 App-Dateien), Veröffentlichung über GitHub Pages bei jedem Hochladen.
Getestet (simuliert): Service Worker speichert 82 Einträge, Spiel startet ohne Netz. Installation auf dem Samsung nicht getestet (nur auf dem Gerät möglich).
Keine APK-Datei: Android-Werkzeuge sind in der Arbeitsumgebung gesperrt. Chrome erzeugt bei der Installation selbst ein App-Paket (WebAPK).

## 29.12.2026 (ChatGPT) · Testbericht für Claude

- **Vollständig** dokumentiert sind die [Tests zu `35dce85a`](./SKYWARD75-Test-35dce85a.md) mit Schritten zum Nachstellen. Geändert wurde nur die Dokumentation.
- **Teilweise geprüft** sind die 14 Übungen und Einsätze. Alle starteten in der Simulation. Vier Katapultstarts und fünf Trägerlandungen im Freiflug gelangen.
- **Offen** sind zwei Korrekturen. Ein unvollständiges Update kann die funktionierende Offline-Kopie löschen. Bei „Hochziehen: Stick nach oben“ stürzt der Autopilot im Vorführflug ins Meer.
- **Leistung** wurde mit vorgegebenen Bildintervallen geprüft. Bei simulierten 7 FPS schaltete die Anzeige auf „Lite“. Die Bildrate auf dem Galaxy Z Flip 7 wurde nicht gemessen.

## 29.12.2026 (Claude) · Beide Fehler aus dem Testbericht behoben
- **Vollständig:** Autopilot im Vorführflug unabhängig von „Hochziehen: Stick nach oben/unten“. Die Umkehr gilt nur für Spielereingaben (Touch, Neigung, Tasten), nicht für `G.ap`.
  Simuliert geprüft: Einfach, Arcade, Simulation × beide Stickrichtungen × 7/30/60 FPS = 18 von 18 Landungen am Fangseil, Einstellung bleibt erhalten; Spielereingabe weiter umgekehrt (G.sy +0,93 / −0,93).
- **Vollständig:** Offline-Update. Der Service Worker installiert eine neue Version nur, wenn alle Dateien geladen wurden; sonst wird die neue Kopie verworfen und die letzte vollständige bleibt aktiv.
  Simuliert geprüft: Update mit blockierter `js/game/29-flug.js` → alte Kopie (82 Einträge) bleibt, Offline-Start gelingt; späteres Update ohne Blockade → vollständiger Wechsel (82 Einträge), alte Kopie entfernt.

## 29.12.2026 (Claude) · Ausbauplan Schritt 1: Gamepad, Maus, Tastenhilfe
- **Vollständig:** Gamepad über die Gamepad-API (Standard-Belegung Xbox/PlayStation): linker Stick Rollen/Nicken mit Totzone und feinfühliger Mitte, RT/LT Schub (RT ganz = Nachbrenner),
  A Katapult/Kanone/Aktion, B Rakete, X Täuschkörper, Y Ziel, Steuerkreuz Fahrwerk/Haken/Klappen/Luftbremse, Back Kamera, Start Pause, L3+R3 Schleudersitz. LB/RB und rechter Stick bleiben frei für Schritt 2 (Seitenruder).
- **Vollständig:** Maussteuerung (nur mit Maus/Touchpad, in den Einstellungen einschaltbar): Klick ins Bild fängt den Zeiger, Maus als virtueller Knüppel mit Anzeige, linke Taste Kanone, rechte Rakete, Rad Schub, mittlere Taste mittig, Esc gibt frei.
- **Vollständig:** Tastenhilfe für Tastatur, Maus und Gamepad: F1 oder ?, Knopf „Tasten“ im Menü und in der Pause; pausiert den Flug.
- Gamepad/Maus sind eine zusätzliche Eingabequelle (EX) neben Tastatur, Touch und Neigung; „Hochziehen“ gilt für alle.
- Getestet (simuliert, mit nachgebildetem Gamepad): Schub, Katapult, Rollen, Nicken, Fahrwerk, Kanone, Pause, Maus-Knüppel; alle Missionen, Landung in allen Steuerungsarten.
  Nicht getestet: echtes Gamepad und echte Maus am Gerät.

## 29.12.2026 (Claude) · Ausbauplan Schritt 2: Seitenruder, Wind, Bodenwarnung
- **Vollständig:** Seitenruder: Tasten A/D, Gamepad LB/RB oder rechter Stick. Giert gegen die Richtungsstabilität, erzeugt Schiebewinkel und Seitenkraft; Schiebewinkel rollt mit (V-Form-Effekt).
  Simuliert: 3 s volles Ruder rechts → Kurs +12…13°, Schiebewinkel 7,5…7,8°, Rolllage 3° (Einfach) bis 15° (Simulation).
- **Vollständig:** Wind wirkt auf das Flugmodell (Fahrt gegenüber der Luft). Grundwind je Einsatz 330°–010°, 3–9 m/s, Gewitter 10–14 m/s, Grenzschicht (unten schwächer),
  Böen (τ 2,5 s) und Turbulenz (τ 0,45 s; stärker unter 300 m, in Wolken, bei Gewitter). Wind wird beim Start gefunkt; Geschwindigkeitsanzeigen zeigen die Fahrt gegenüber der Luft.
  Hinweis: Der Träger liegt fest; ein echter Träger dreht in den Wind, deshalb kommt der Wind über Deck überwiegend von vorn.
- **Vollständig:** Bodenwarnung (GPWS) mit HUD-Schrift, Sirenenton und Ansage: SINK RATE / PULL UP (Sinkrate), TERRAIN / PULL UP (Vorausschau 3/6/10 s, nur bei Annäherung), TOO LOW.
  Im Landeanflug (Fahrwerk aus, < 9 km vom Träger) keine Warnung vor Wasser. Gebäude und Brücken werden nicht berücksichtigt.
- Getestet (simuliert): 9 Vorführflüge bei Wind bis 17 kt ohne Fehlalarm gelandet; Landung in allen vier Steuerungsarten (Noten 63/84/90/90 statt 81/82/96/94 ohne Wind); alle Missionen;
  Sturzflug → PULL UP bei 497 m; Kurs auf Mount Tamalpais → TERRAIN.

## Raketenkamera (Bild im Bild)

- Neues Modul `js/game/34b-raketenkamera.js`. Feuert der Spieler eine Rakete ab, öffnet sich oben rechts ein kleines Fenster. Das Fenster sitzt oben links (rechts liegen Karte und Aussteigen-Knopf). Die Kamera fliegt hinter der Rakete her und blickt auf das Ziel; je weiter das Ziel weg ist, desto enger wird das Bild.
- Unten im Fenster stehen Entfernung zum Ziel und Flugzeit. Nach einem Treffer steht dort **TREFFER** (grün), nach einem Fehlschuss **VERFEHLT** (rot). Das Fenster bleibt danach noch 2,5 s offen und schließt sich dann.
- Ausschalten in den Einstellungen („Raketenkamera: an/aus“). Antippen des Fensters schließt es sofort.
- Leistung:
  - In den Stufen ohne Nachbearbeitung (Mobil Lite, Mobil, Mittel) wird direkt in den Bildausschnitt gezeichnet, mit denselben Shadern wie das Hauptbild. So entstehen keine Ruckler durch neue Shader. Die Sichtweite ist in den schnellen Stufen auf 7 km begrenzt.
  - In den Stufen mit Nachbearbeitung wird in eine eigene kleine Bildfläche gezeichnet, nur jedes 2. Bild neu.
  - Es gibt keine neue Schattenberechnung und keine Wasserspiegelung für das Fenster.
  - Kosten nur während eine eigene Rakete fliegt (simuliert, SwiftShader):

    | Stufe | Zeichenaufrufe ohne Fenster | Zusätzlich durch das Fenster |
    |---|---|---|
    | Mobil | ~128 | +33 |
    | Mittel | ~340 | +31 |

  - Die FPS auf echten Geräten sind **nicht gemessen**.
- Simulierter Test: Treffer und Fehlschuss jeweils in den Stufen Mobil Lite, Mobil, Mittel, Hoch und Ultra. Es gab keine Shaderfehler und keinen Kontextverlust, und alle Einsätze laufen wie zuvor.

## Schritt 3: Three.js 0.188.0 (statt r128)

- Neue Grafikbibliothek: Three.js **0.188.0** (aktuelle stabile Version, fest eingetragen in `tools/three188/package.json`).
  - Daraus wird mit esbuild ein einziges Skript gebaut: `js/vendor/three188/three-bundle.js`. Es enthält Three.js und die Nachbearbeitung (EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, FXAA).
  - Neu bauen: im Ordner `tools/three188` `npm ci && sh bauen.sh` ausführen.
- **Abweichung von der Vorgabe „über CDN laden“:** Die Bibliothek liegt als Kopie im Projekt. Die Version ist trotzdem fest.
  - Grund: Die installierte App muss offline starten, die Einzeldatei SKYWARD75.html braucht alles eingebettet, und das Spiel läuft ohne ES-Module als ein Skript.
  - Ein CDN-Abruf würde beim ersten Start offline scheitern.
- **Kompatibilitätsschicht** (`tools/three188/entry.js`), damit das Bild wie mit r128 aussieht:
  - Die Farbverwaltung ist aus, die alte Lichtberechnung ist nachgebildet (Lichtstärken ×π, alte Entfernungsabschwächung, keine zusätzliche Himmelsspiegelung), und Punkt- und Spotlichter haben wieder die Abschwächung 1.
  - Die alten Schreibweisen `encoding` und `outputEncoding` werden weiter angenommen.
  - Die alten Namen `PCFSoftShadowMap` und `WebGLMultisampleRenderTarget` werden auf die neuen Fassungen umgeleitet.
  - In den Stufen mit Nachbearbeitung (Hoch, Ultra, Foto) holt ein eigener Durchgang die ACES-Tonabbildung nach. r188 wendet sie dort nicht mehr an; ohne diesen Durchgang war das Bild deutlich überstrahlt.
- Himmel (`Sky.js`) und Wasser (`Water.js`) bleiben in der r128-Fassung, weil das Spiel ihre Shader erweitert. Angepasst wurden nur zwei Kleinigkeiten (siehe `js/vendor/three188/legacy/README.txt`).
- Spielcode: Nur eine Stelle musste geändert werden, die Bäume-Instanzen (`updateRange` → `addUpdateRange`).
- **Rückfall:** Mit `?three=128` hinter der Adresse startet die alte Fassung r128. Sie ist weiter im Projekt und in der Offline-App enthalten.
- Prüfung (simuliert, SwiftShader):
  - Gleiche Szenen mit beiden Fassungen verglichen: Deck, Bucht, Cockpit, Nacht, in den Stufen Mobil, Hoch und Ultra. Das Bild ist praktisch gleich; Cockpitwände sind minimal heller (Lichtberechnung jetzt pro Pixel statt pro Eckpunkt).
  - Die Zeichenaufrufe sind gleich, z. B. Mobil-Deck 155/155 und Ultra-Deck 474/477.
  - Bildzeiten in SwiftShader schwanken zu stark für eine Aussage. **Echte FPS sind nicht gemessen.**
  - Es gab keine Fehler und keine Warnungen in der Konsole. Alle Einsätze, die Landetests, die Raketenkamera und die Einzeldatei laufen.

## Schritt 4: Tageszeit mit echtem Sonnenstand

- Neues Modul `js/game/19c-tageszeit.js` und eine neue Einstellung „Tageszeit“: wie Einsatz (Standard, bisherige Stimmungen unverändert) · jetzt (Ortszeit SF) · 06:30 · 09:00 · 12:30 · 17:00 · 19:00 · 22:00.
- Der Sonnenstand wird für San Francisco (37,79° N, 122,42° W) aus Datum und Uhrzeit berechnet. Grundlage ist die NOAA-Näherung mit Deklination und Zeitgleichung.
  - Kontrolle gegen bekannte Werte: 21.12. 12:00 PST ergibt 28,7° (erwartet etwa 28,8°), 21.6. 13:10 PDT ergibt 75,6°, Sonnenuntergang am 29.12. gegen 16:58 ergibt −0,5°.
- Die Stimmung geht fließend über, sortiert nach Sonnenhöhe: Nacht (−4°), Dämmerung (−1°), Abendrot (2,6°), Morgen (8,6°), Vormittag (20°), Mittag (35°). Die Stützpunkte sind genau die bisherigen Stimmungen.
  - Mitgeführt werden Himmel, Sonnenlicht (Farbe, Stärke, Richtung), Umgebungslicht, Belichtung, Dunst, Wasserfarbe, Wolkenfarbe, Wolkenschatten, Wellen und Lampen.
  - Morgens und abends unterscheiden sich Dunst und Wolkenfarbe. Nachts kommt das Licht vom Mond.
- Die Sonne wandert im Flug in Echtzeit. Die Stimmung wird neu berechnet, wenn die Sonne 0,8° weitergewandert ist, in der Dämmerung etwa alle 4 Minuten.
  - Die Neuberechnung im Flug liest die Dunstfarbe ohne Warten aus (Pixelpuffer mit Fence). Gemessen in SwiftShader: vorher etwa 1 000 ms Halt, jetzt 4 bis 12 ms. **Auf echten Geräten ist das nicht gemessen.**
  - Die Dunstfarbe wird jetzt mit einem einzigen Auslesen statt acht bestimmt. Das Ergebnis ist bei allen Stimmungen auf den Farbwert genau gleich.
- Beim Start meldet der Funk zusammen mit dem Wind die Ortszeit und die Sonnenhöhe.
- Bei Nebel, Regen und Gewitter bleibt die bisherige Wetterstimmung.
- Den neuen Himmel aus Three.js 0.188 (mit eigenen Wolken) habe ich **nicht** übernommen. Das Spiel hat schon eigene Wolken, beide zusammen würden sich doppeln, und der bisherige Himmel ist auf dem Handy erprobt.

## Steuerung: schnellere, saubere Kurven

- Problem (gemessen, simuliert): In „Arcade“ rollte die Maschine bei schräg gehaltenem Stick (rechts + ziehen) weiter bis auf den Rücken und spiralte nach unten; eine 90°-Kurve kam nie zustande. In „Einfach“ war die Schräglage auf etwa 52° begrenzt, Ziehen ließ die Maschine steigen statt enger zu kurven, und 90° dauerten 18 s.
- Ursachen:
  - Der Touch-Stick war rund; schräg erreichte jede Achse nur 71 %, und durch die starke Kennlinie blieben davon nur etwa 45 % übrig.
  - Querruder kommandierten nur eine Rollrate, ohne Grenze.
  - Bei losgelassenem Stick richtete die Stabilisierung die Flügel sofort wieder gerade aus.
- Änderungen:
  - **Touch-Stick:** Schräg sind beide Achsen voll, die Kennlinie ist sanfter (halber Ausschlag gibt 33 % statt 24 %). Wer fast gerade zieht, rollt nicht mehr versehentlich mit.
  - **Arcade, Kurvenassistent:** Sobald gezogen wird, steuert der Stick seitlich die Schräglage statt einer Rollrate: voll bis 85°, halb etwa 40°. Ohne Ziehen sind freie Rollen weiter möglich.
  - **Lagehaltung:** Stick los bedeutet, die Schräglage bleibt (wie bei der Flugsteuerung der Hornet); nur unter 8° wird gerade ausgerichtet. In Schräglage bis etwa 73° hält die Stabilisierung die Nase oben.
  - **Einfach:** Schräglage bis 80°, schnelleres Einrollen. Ab etwa 15° Schräglage hält der Assistent die Höhe, und Ziehen macht die Kurve enger bis 7 G.
  - Simulation: nur der neue Touch-Stick; das Flugmodell ist absichtlich ohne Hilfen.
- Messung (simuliert, 3000 m, 740 km/h, Stick schräg rechts + ziehen):

  | Modus | 90° vorher | 90° jetzt | 180° jetzt | größte Schräglage jetzt | Höhenänderung |
  |---|---|---|---|---|---|
  | Arcade | nie (Spirale) | 4,6 s | 10,5 s | 91° | −176 m |
  | Einfach | 18,1 s | 4,9 s | 11,6 s | 85° | +81 m |

  Mit halbem Ausschlag in Arcade geht es bis 69° Schräglage, 180° in 11,4 s, ohne Überrollen.
- Vorführflug, Manöverschau, Training, Einsätze und Landetests laufen wie vorher.

## Schritt 5: echtes Gelände

- Höhenmodell `data/dem.json`: Raster 75 m, 880 × 889 Punkte, 37,45–38,05° N und 122,75–122,0° W (die ganze Spielwelt).
  - Quelle: Terrain Tiles (Mapzen/Tilezen, AWS Open Data) mit Daten von USGS 3DEP/NED und NASA SRTM, beides gemeinfrei.
  - Einmalig geladen durch den GitHub-Ablauf „Geländedaten laden“ (`.github/workflows/gelaende.yml`), weil der Datenserver aus der Arbeitsumgebung nicht erreichbar ist. Der Ablauf ist vom Nutzer freigegeben und lässt sich jederzeit von Hand erneut starten.
- Das Spiel nutzt die Daten automatisch (`tools/import_dem.py`). Die Küstenlinie kommt weiter aus `coast.json`, Flughäfen bleiben eben, SFO bleibt auf 3,5 m.
- Kontrolle: Mount Tamalpais hat im Datensatz 782 m (echt 784 m). Im Spiel stehen an den angefragten Punkten 779 m (Mount Tamalpais), 250 m (Twin Peaks), 331 m (San Bruno Mountain), 483 m (Grizzly Peak) und 210 m (Angel Island).
  - Die Gipfel der früheren, selbst modellierten Berge waren teils höher angesetzt.
- Bodenbemalung nach Lage, wie in der Bay Area:
  - Nordhänge mit Eichen- und Lorbeerwald, Südhänge mit trockenem goldenem Gras.
  - Ab 220 m nimmt Buschland (Chaparral) zu, steile Hänge zeigen Fels.
  - An flachen Ufern liegt Sand mit nassem Rand.
- Schnee gibt es nicht: Kein Berg der Bucht ist hoch genug.
- Gitter des Geländes unverändert 100 m (kleine Inseln 8–30 m), deshalb gleiche Dreieckszahl und gleiche Leistung wie vorher.
- Die Einzeldatei enthält das Höhenmodell jetzt ebenfalls (+2 MB).
- Geprüft (simuliert): Golden Gate Bridge mit Anschluss an beide Ufer, Mount Tamalpais, Twin Peaks und die Hügel von Oakland. Alle Einsätze und Landetests laufen.

## Flughafenbetrieb, Teil 1: Landen überall, Anflughilfe, Tower, Befeuerung

- Neues Modul `js/game/13b-flughafenbetrieb.js`.
- **Landen auf allen offenen Flughäfen:** SFO, Oakland, Hayward, Half Moon Bay, San Carlos und Buchanan Field, zusammen 32 Pistenrichtungen aus den echten Schwellenkoordinaten. NAS Alameda bleibt geschlossen.
- **Außenlandungen:** Der Untergrund wird erkannt:
  - Landbar: Piste, Flughafengelände, Wiese oder Feld.
  - Nicht landbar: Stadt, Wald, Gelände steiler als 7°, Wasser.
- **Grenzen beim Aufsetzen:**
  - Piste: Sinkrate bis 5,5 m/s gut, bis 9 m/s harte Landung (Schaden), darüber Absturz.
  - Flughafengelände: 4,5 m/s gut, bis 7 m/s hart.
  - Wiese: 4 m/s gut, bis 6 m/s hart.
  - Außerdem: Schräglage höchstens 15°, Nicklage nicht unter −4° (sonst Bugrad zuerst), Fahrt begrenzt.
  - Ohne Fahrwerk: Bauchlandung bis 3,5 m/s Sinken und 95 m/s Fahrt. Danach bleibt die Maschine am Boden.
- **Am Boden:**
  - Ausrollen mit Rollwiderstand je Untergrund, Radbremse (Bremse/B) je Untergrund verschieden stark.
  - Bugradsteuerung über Stick seitlich oder A/D. In „Einfach“ und mit Stabilisierung hält sie die Mittellinie.
  - Gefälle wirkt mit. Auf der Wiese reißt über 317 km/h das Fahrwerk ab.
  - Erneuter Start: Vollschub, bei Rotationsgeschwindigkeit (252 km/h, mit Klappen 223 km/h) ziehen.
- **Landemodus:** Fahrwerk ausfahren, Flughafen näher als 35 km und näher als der Träger.
  - Die Pistenrichtung wird nach Flugrichtung und Lage gewählt.
  - Danach kommen Funkruf und Freigabe vom Tower; Half Moon Bay hat keinen Tower und bekommt eine Landemeldung.
  - ILS mit Lokalisierer und 3°-Gleitweg im HUD, mit Haupt- und Voreinflugzeichen.
  - Die gewählte Bahn wird befeuert: Randfeuer, Mittellinie, Schwelle und Ende, Anflugbefeuerung (ALSF-2 900 m bzw. MALSR 720 m) mit Lauffeuer, PAPI mit vier Feuern. Die PAPI-Farben richten sich nach dem echten Höhenwinkel des Betrachters (2,5° / 2,83° / 3,17° / 3,5°).
  - ILS, Funk und Befeuerung beziehen sich immer auf dieselbe Pistenrichtung.
  - Wird auf einer Piste Vollschub gegeben, kommt die Startfreigabe. „Zum Landeanflug“ setzt die Maschine 6 km vor die gewählte Bahn.
  - In „Einfach“ fliegt der Assistent Lokalisierer und Gleitweg bis zum Aufsetzen, mit kleinem Abfangen.
  - Die Bodenwarnung (GPWS) schweigt im Endanflug auf die gewählte Bahn.
- **Ende eines Einsatzes:** Ist der Auftrag erfüllt, beendet eine Landung mit Stillstand auf einem Flughafen oder einer Wiese den Einsatz, mit Bewertung nach Sinkrate, Abstand zur Mittellinie und Untergrund.
- **Tests (simuliert):**
  - Einfach, Anflug Oakland 30: ILS erfasst, Tower-Freigabe, Aufsetzen mit 3,6 m/s, Stillstand auf der Mittellinie, Start mit Freigabe.
  - Außenlandung auf einer Wiese bei San Mateo, Bauchlandung auf SFO 28L, Aufschlag in der Stadt (Absturz, wie gewollt).
  - Alle Trägerlandungen, Einsätze und Kurventests laufen wie vorher.

## Flughafenbetrieb, Teil 2: Gebäude, Vorfeld, Flug- und Bodenverkehr (SFO, Oakland, kleine Plätze)

- Neues Modul `js/game/16b-flughafenleben.js`. Die Lage der Terminals, Piers, Hallen und des Towers ist **nach Kartenkenntnis geschätzt, nicht vermessen**; Pisten und Betriebsrichtungen sind echt.
- **SFO:**
  - Sieben Piers (Boarding Areas A–G) mit 63 Gates beidseitig, Fluggastbrücken, gelben Einfahrlinien und Vorfeldmasten mit Strahlern.
  - International Terminal, Terminals 1–3, Parkhaus, Tower (67 m), Wartungshallen im Norden, Frachthallen, Feuerwache.
  - Rollwege mit Mittellinie, Rollhaltschilder, blaue Rollwegfeuer.
  - Betrieb nach dem „West Plan“: Landungen auf 28L/28R, Starts auf 1L/1R.
- **Oakland:** Terminals 1 und 2 mit 24 Gates, Fracht- und Wartungshallen, Tower, North Field mit Kleinflugzeugen. Landungen und Starts auf 30.
- **Hayward, Half Moon Bay, San Carlos, Buchanan:** Reihen geparkter Kleinflugzeuge.
- **Verkehrsflugzeuge in drei Größen:** Mittelstrecke (39 m, wie A320/737), Großraum (65 m, wie 777) und Regionaljet (32 m, wie E175), mit zehn Airline-Farben am Leitwerk.
- **Ablauf einer Maschine:** Endanflug ab 14 km auf 3°, Aufsetzen, Ausrollen, Rollen zum freien Gate (manchmal mit Follow-me-Wagen), Abfertigung, Zurückschieben mit Schlepper, Rollen zum Rollhalt, Warten, Aufrollen, Startlauf, Steigflug.
  - Bei der Abfertigung fahren Tankwagen, Gepäckschlepper mit Wagen und Cateringwagen zum Flugzeug und wieder zurück.
- **Staffelung:**
  - Eine Bahn ist belegt, solange eine Landung näher als 4,5 km ist oder eine Maschine ausrollt, aufrollt oder startet. Starts warten, bis sie frei ist.
  - Zwischen zwei Starts liegen mindestens 55 s, zwischen zwei neuen Anflügen 70–130 s, und es sind höchstens zwei Anflüge gleichzeitig unterwegs.
  - Fliegt der Spieler eine Bahn dieses Flughafens an oder steht er auf einer, warten Starts und neue Anflüge.
- **Weitere Fahrzeuge:** Busse pendeln zwischen Terminal und Vorfeld. Die Flughafenfeuerwehr rückt bei harter Landung, Bauchlandung oder Absturz in Flughafennähe aus.
- **Nachts:** Terminalfenster und Towerkanzel leuchten, dazu Vorfeldstrahler, Rollwegfeuer, Hindernisfeuer am Tower und Positionslichter samt Blitzlicht aller Verkehrsflugzeuge.
- **Zusammenstoß** mit einem Verkehrsflugzeug in der Luft oder am Boden ist ein Absturz.
- **Leistung:**
  - Alle Flugzeuge und Fahrzeuge sind Instanzen, je Typ ein Zeichenaufruf. Gebäude sind je Flughafen zu einem Aufruf zusammengefasst, Lichter ebenfalls.
  - Die Simulation läuft nur im Umkreis von 25 km, Fahrzeuge sind nur bis 6,5 km sichtbar.
  - Gemessen (simuliert, Stufe Mobil, Blick auf SFO): 112–116 → 122–134 Zeichenaufrufe, 107 000 → 155 000 Dreiecke.
- Die alten, schematischen Terminals von SFO und die beiden festen Anflüge auf 28R sind ersetzt.
- „Einfach“-Anflug: kräftigeres Abfangen unter 25 m. Drei Landungen in Oakland setzten mit 2,1 bis 2,8 m/s auf.

## Skyline von San Francisco, überarbeitet

- Die bisherigen Zufallshochhäuser im Financial District (bis 240 m) sind ersetzt.
  - Neu sind 30 markante Gebäude an ihren echten Positionen mit echten Höhen und ungefähren Grundrissen (Liste `SKY` in `09-stadt-gebaeude-als-instanzen.js`). Die Lage ist nach Kartenkenntnis geschätzt, auf etwa 50 m genau, nicht vermessen.
  - Darunter: 181 Fremont, 555 California (dunkler Granit), 345 California, Millennium Tower, 50 Fremont, Park Tower, One Rincon Hill, Lumina, die vier Embarcadero Center, 44 Montgomery, One Sansome, 425 Market, 555 Mission, 333 Bush, Hilton, Marriott Marquis, The Harrison, Spear Tower, Federal Building, Fox Plaza, Fairmont und Mark Hopkins auf dem Nob Hill.
  - Die vorhandenen Modelle von Salesforce Tower, Transamerica Pyramid, Coit Tower, Ferry Building und Sutro Tower bleiben.
- Sonderformen:
  - 101 California als Glaszylinder mit schrägem Foyer.
  - 181 Fremont mit Spitze und Diagonalverbänden, 345 California mit Zwillingstürmchen.
  - Salesforce Transit Center mit Dachpark, City Hall mit Kuppel und goldener Laterne.
- Die Füllbebauung bleibt unter den echten Türmen: Financial District 30–100 m, SoMa 18–75 m. So stechen die markanten Türme aus jeder Richtung hervor.
- Nachts: Fassadenfenster wie bisher, dazu rote Hindernisfeuer auf den sechs höchsten Türmen, die beleuchtete Kuppel der City Hall und die Krone des Salesforce Tower.
- Kollision gilt für alle neuen Gebäude.
- Leistung unverändert, die Gebäude stecken in denselben Instanz-Gruppen.

## Schritt 6: Bodentexturen (Splatting)

- **Fehlerkorrektur vorab:** Radbremse und Klappen wirkten am Boden nicht. Beide Tasten waren auf „nur in der Luft“ beschränkt. Behoben; im Test Stillstand 18 s nach dem Aufsetzen.
- Neues Modul `js/game/07d-bodentexturen.js`: vier nahtlose Texturen (Gras, trockenes Gras/Erde, Fels, Sand), jeweils mit Farb- und Normalenkarte, als Texturarray (WebGL 2).
- **Mischung je Bildpunkt:**
  - Fels nach Steilheit (ab etwa 20°).
  - Sand an hellen, flachen Ufern unter 6 m.
  - Sonst Gras oder trockenes Gras, je nach Grünheit der bisherigen Bodenfarbe.
  - Die Bodenfarben aus Landnutzung, Hangrichtung und Höhe bleiben die Grundlage, die Texturen liefern Struktur und Lichtrelief. Stadtflächen bekommen nur schwache Struktur.
- **Gegen sichtbare Wiederholung:** zwei Maßstäbe (7 m und 41 m). Die feine Struktur und die Normalenkarten wirken bis etwa 1 km, alles wird zwischen 4 und 11 km ausgeblendet.
- **Stufen:** Mobil Lite ohne Texturen (wie bisher), Mobil nur Farbstruktur, ab Mittel zusätzlich Normalenkarten und feiner Maßstab.
- **Ehrlich:** Die Texturen sind **selbst erzeugt** (`tools/make_ground_textures.py`, prozedural). Keine Fototexturen, weil Poly Haven und ambientCG aus der Arbeitsumgebung nicht erreichbar sind. Austausch gegen CC0-Fototexturen gleicher Größe ist vorbereitet (`assets/textures/LIESMICH.txt`).
- **Leistung:** Zeichenaufrufe unverändert. Die Bildzeit in SwiftShader schwankt zu stark für eine Aussage; **auf dem Handy nicht gemessen.**
- Download: +1 MB (acht JPG-Dateien). Die Einzeldatei enthält sie eingebettet.

## Freie Daten: CC0-Fototexturen und OpenStreetMap-Gebäude

- Ablauf „Freie Daten laden“ (`.github/workflows/daten.yml`), einmal gestartet.
  - `tools/import_polyhaven.py` lädt die Bodentexturen von Poly Haven (CC0): Aerial Grass Rock, Dry Ground 01, Rock Face, Coast Sand 01. Autoren: Rob Tuytel, Greg Zaal, Dario Barresi. Quellen stehen in `assets/textures/quellen.json`.
  - `tools/import_osm_buildings.py` lädt 13 686 Gebäudegrundrisse der Innenstadt (37,768–37,812° N, 122,430–122,385° W) mit Höhen aus OpenStreetMap. Grundrisse unter 80 m² werden weggelassen, Linien leicht vereinfacht; 3,7 MB.
- Die Fototexturen liefern vor allem Helligkeitsstruktur. Die Farben der Bay Area bleiben aus der Bodenfarbe, sonst wirkten die grauen Steine der Grastextur bläulich.
- **OSM-Gebäude:**
  - Echte Straßenzüge und Grundrisse, je Gebäude eine Farbe aus einer Palette passend zur Höhe. Außerhalb des Gebiets bleibt die erzeugte Bebauung.
  - Die eigenen Wahrzeichen-Modelle (Salesforce Tower, Transamerica, 101 California, Ferry Building, Coit Tower, City Hall, Oracle Park) ersetzen dort die OSM-Klötze. Die eigenen Pier- und Transit-Center-Modelle entfallen, weil OSM sie genauer hat.
  - Ein Datenfehler (160-m-„Gebäude“ im Wasser) wird abgefangen.
- **Speicher:** Die Gebäudegeometrie gibt ihre Zahlenfelder nach dem Hochladen zur Grafikkarte frei, die Quelldaten werden verworfen. Gemessen nach der Speicherbereinigung (simuliert): 97 → 139 MB JS-Speicher, davon etwa 8 MB Texturen.
- **Leistung** (simuliert, Mobil, Blick auf die Innenstadt): Zeichenaufrufe 130–148 → 120–135, Dreiecke 290 000 → 430 000. Ladezeit 3,3 → 3,6 s.
- **Quellenangabe:** Im Menü erscheint „© OpenStreetMap-Mitwirkende, ODbL 1.0“, dazu die Angaben zu den Höhendaten.

## Schritt 7: eigenes GPU-Partikelsystem

- Neues Modul `js/game/31c-partikel.js`.
- **Vorher:** Jedes Rauch-, Feuer- und Funkenteilchen war ein eigenes Sprite mit eigenem Zeichenaufruf, höchstens 320 gleichzeitig.
- **Jetzt:** Ringpuffer mit 1 600 Instanzen je Textur und Mischart, ein Zeichenaufruf je Gruppe.
  - Bahn (Anfangsgeschwindigkeit mit Luftwiderstand, Schwerkraft, Auftrieb, Wind), Wachstum, Farbverlauf, Ein- und Ausblenden, Drehung und das Verschwinden unter der Wasserlinie rechnet der Vertex-Shader aus dem Alter.
  - Die CPU schreibt nur neue Teilchen, und hochgeladen wird nur der geänderte Bereich.
- Gleiche Schnittstelle `fx(p,o)`: Alle Effekte (Explosionen, Rauch, Feuer, Kondensstreifen, Staub beim Rollen auf der Wiese) laufen unverändert darüber. Nur die Wasserringe nutzen den alten Weg.
- Gemessen (simuliert, Mobil): drei große Explosionen mit 522 gleichzeitigen Teilchen kosten etwa 28 zusätzliche Zeichenaufrufe; früher war es einer je Teilchen.

## Schritt 8: genauere Kollisionen

- Geprüft wird jetzt an fünf Punkten statt nur in der Mitte: Mitte, Nase, Heck und beide Flügelspitzen (Spannweite 12,3 m, Länge 17 m).
  - Prüfziele: Gebäude (auch OSM-Grundrisse), Brücken, Gelände und Wasser.
- Eigene Meldungen, z. B. „Die Flügelspitze hat ein Gebäude gestreift“ oder „Flügelspitze ins Wasser getaucht“.
- Bei einer Landung mit Fahrwerk auf einer Piste ist eine Schräglage bis 15° erlaubt.
- Tests (simuliert): 4 m über dem Wasser mit 70° Schräglage gibt Absturz, 10 m gerade nicht, ein Vorbeiflug knapp neben dem Salesforce Tower gibt Absturz.

## Neue Einsätze und Landeschule

- Neues Modul `js/game/26b-einsaetze-flughafen.js`, zwei neue Abschnitte im Menü.
- **Flughafen-Einsätze:**
  - **Notlandung in Oakland:** Das rechte Triebwerk fällt aus, der Treibstoff ist knapp. Der Tower gibt Piste 30 frei. Erfolg mit Stillstand auf einer Bahn in Oakland, bewertet nach Aufsetzpunkt, Mittellinie und Sinkrate.
  - **Funkstille nach SFO:** Ein Verkehrsflugzeug ohne Funk hält auf die Innenstadt zu. Abfangen, 5 s auf unter 400 m danebenbleiben, dann folgt es. Es wird in den Endanflug auf 28R geführt und landet. Schießen oder ein Erreichen der Innenstadt bedeutet Scheitern.
  - **Sperrgebiet Oracle Park:** Eine Drohne hält auf das Stadion zu. Abschuss nur über Wasser; Trümmer über Land oder eine Drohne am Stadion bedeuten Scheitern.
  - **Nebel-ILS SFO:** Landung im dichten Nebel auf SFO 28L nach Instrumenten.
- **Landeschule** (die beste Punktzahl steht in der Liste):
  - **Platzrunde Oakland:** Start auf Piste 30, drei Ringe, Landung auf 30.
  - **Seitenwind SFO 28R:** Wind aus 010° mit 22 kt.
  - **Außenlandung:** Wiese am Ufer bei San Mateo an einer Rauchsäule, höchstens 400 m daneben.
  - **Kurze Bahn Hayward 28R:** etwa 1 000 m lang und 23 m breit; Abzug, wenn die Maschine über das Bahnende rollt.
- Einsätze können die Landebahn vorgeben (ILS, Funk und Befeuerung gelten dann dieser Bahn) oder die Anflughilfe abschalten.
- **Fehler behoben:** Der Wind wurde vor dem Laden der Wetterstimmung berechnet; Sturm galt deshalb erst beim nächsten Einsatz.
- **Tests (simuliert, Testpilot in „Einfach“):**
  - Notlandung Oakland 81 Punkte, Nebel-ILS 64, Platzrunde 61, Kurze Bahn 58, Seitenwind 37 (der Testpilot korrigiert den Wind schlecht).
  - Außenlandung direkt aufgesetzt: 40 Punkte.
  - Funkstille: Das Abfangen löst das Folgen aus. Sperrgebiet: Ein Abschuss über Wasser erfüllt den Auftrag.

## Komfort: Landewetter, ziviler Funk, Wiederholung, Freiflug fortsetzen

- Neues Modul `js/game/36d-komfort.js`. Es zeichnet nichts zusätzlich: gemessen keine weiteren Zeichenaufrufe (simuliert).
- **Einstellungen** (im Menü bei den Optionen, werden gespeichert):
  - **Sichtweite** normal, 10 km, 4 km oder 1,5 km. Der Dunst wird so dicht, dass in dieser Entfernung kaum noch etwas zu sehen ist.
  - **Landewind** normal oder „stark und böig“: Der zufällige Wind wird 2,6-mal so stark, höchstens etwa 28 kt, mit Böen. Einsätze mit festem Wind (zum Beispiel Seitenwind SFO) bleiben unverändert.
  - **Ziviler Funk** an oder aus.
- **Ziviler Funk:** Sind Sie näher als 26 km an einem Flughafen, spricht der Tower (englisch) mit den Verkehrsflugzeugen: Landung abrollen, vor der Bahn warten, aufrollen, Startfreigabe mit Wind, Übergabe an den Abflug. Die Rufzeichen sind zufällig, etwa „United 482“. Höchstens alle 16 s; Militärfunk und eigene Meldungen gehen vor.
- **Wiederholung:** Das Spiel merkt sich die letzten 90 s des eigenen Flugs, 15 Mal pro Sekunde. Am Ende eines Einsatzes zeigt die Schaltfläche „Wiederholung“ den Flug mit wechselnden Kameras: Verfolger, Vorbeiflug, Seitenansicht. Ein Tippen, Esc oder die Leertaste beendet sie.
  - **Grenze:** Gezeigt wird nur das eigene Flugzeug. Gegner, Schüsse und Explosionen werden nicht nachgespielt. Rauch, der noch in der Luft hängt, bleibt stehen.
- **Freiflug fortsetzen:** Im Freiflug werden Position, Lage, Tempo, Schub, Fahrwerk und Treibstoff alle 5 s gespeichert, außerdem bei Pause und beim Wechsel in eine andere App. Gespeichert wird nur in der Luft oder an Land auf einem Flughafen, nicht auf dem Träger. Ganz oben in der Einsatzliste steht dann „Freiflug fortsetzen“; der Stand gilt 14 Tage.
- **Tests (simuliert):**
  - Optionen schalten um.
  - Bei 4 km Sicht steigt die Nebeldichte von 0,00003 auf 0,00043.
  - Starker Wind: 18 bis 28 kt mit Böen.
  - Wiederholung mit Bildschirmfotos geprüft: Das Flugzeug ist sichtbar, die Kameras wechseln, danach kehrt das Spiel zum Abschlussfenster zurück.
  - Gespeicherter Freiflug startet wieder in 895 m Höhe.
  - Ziviler Funk: In 4 min bei SFO und Oakland kamen 2 Tower-Funksprüche.
  - Nachprüfung nach dem Einbau:
    - Alle Trägereinsätze laufen wie vorher.
    - Trägerlandungen: Arcade 78 und Simulation 87 Punkte. Der Testpilot in „Einfach“ verfehlt zufällig wie schon vorher.
    - Flughafentests, Notlandung 77, Nebel-ILS 59, Kurze Bahn 75.
  - Leistung (simuliert, Stufe „mobil“): Deck 140 Zeichenaufrufe, Stadt 62, wie vorher.

## Flughäfen nach OpenStreetMap, freie Anflugzonen, neue Verkehrsflugzeuge, Air Force One

- **Freie Bahnen:** Jede Bahn hat jetzt eine hindernisfreie Zone (`rwyZone` in 07). Sie umfasst die Bahn mit ±160 m Streifen und vor jedem Bahnende 1 200 m Anflug- bzw. Abflugtrichter, der sich auf ±300 m aufweitet. Dort entstehen keine Füllgebäude, OSM-Gebäude, Flughafengebäude oder Bäume.
  - Anlass: In SFO standen Stadt-Füllgebäude vor 28L, und eine geschätzte Halle stand auf 10L.
  - Geprüft (simuliert): Senkrechte Strahlen entlang aller SFO-Bahnen treffen kein Gebäude mehr.
- **Echte Flughafendaten:** Neues Werkzeug `tools/import_osm_airports.py`, Workflow „Flughafendaten laden“, Daten in `data/airports.json` (© OpenStreetMap-Mitwirkende, ODbL).
  - Inhalt für SFO, OAK, Hayward, San Carlos, Half Moon Bay und Concord: Rollwege mit Breite, Vorfelder, Gebäude, Abstellplätze, Halteplätze.
  - Neues Modul `13c-flughafen-osm.js` zeichnet Rollwege (Belag, gelbe Mittel- und Randlinien), Vorfelder und Gebäude: Terminals mit Glasband, Hallen mit Tor. Die geschätzten Rollwege und Gebäude entfallen, wenn die Daten da sind.
  - Der zivile Verkehr rollt auf dem echten Rollweg-Netz: kürzester Weg von der Abrollstelle zum Abstellplatz und vom Abstellplatz zum Rollhalt vor der Startbahn. Gezählt (simuliert) in SFO: 202 Abstellplätze aus OSM; in 15 min liefen 4 komplette Abläufe vom Abstellplatz bis zum Start.
  - **Grenzen:**
    - Fluggastbrücken sind bei den OSM-Abstellplätzen nicht gebaut.
    - SFO hat in OSM nur 18 Vorfeldflächen. Unter jedem Abstellplatz liegt deshalb eine eigene Betonfläche.
    - Die Ein-Datei-Fassung enthält die OSM-Flughäfen nicht und nutzt weiter die geschätzte Anlage.
- **Verkehrsflugzeuge neu** (`04b-verkehrsflugzeuge.js`, selbst gebaut):
  - Glatter Rumpf mit Bugform und hochgezogenem Heck.
  - Gepfeilte Flügel mit Profildicke, V-Stellung und Winglets.
  - Triebwerksgondeln mit Einlauf, Fan und Spinner; Fahrwerk.
  - Bemalung als gezeichnete Textur: Fenster, Türen, Cockpitscheiben, Blechstöße, Kennzeichen.
  - Drei Größen, angelehnt an A320, 787 und E175. Keine echten Airline-Logos. Ehrlich gesagt: gut erkennbare, ordentliche Modelle, aber nicht fotorealistisch wie ein Simulator mit fotogrammetrischen Modellen.
  - Auf „Mobil“ und „Lite“ werden sie mit weniger Dreiecken gebaut. Die Detailstufe gilt ab dem nächsten Laden.
- **Air Force One** (Einsatz „Geleitschutz“): Boeing 747-200 / VC-25A mit Oberdeck-Höcker und vier Triebwerken. Bemalung: weiß, hellblaue Unterseite, dunkelblaues Fensterband mit Goldlinie, Schriftzug „UNITED STATES OF AMERICA“, Flagge am Leitwerk, Kennung 28000, vereinfachtes Siegel. Alle Texte im Einsatz nennen jetzt die Air Force One.
- **Leistung** (simuliert, gezählte Dreiecke, Innenstadt):
  - Mobil: 495 000, vorher 530 000. Verkehrsflugzeuge und OSM-Flughäfen werden erst unter 11 bzw. 10 bis 14 km gezeichnet, Instanzen nur so viele, wie belegt sind.
  - Hoch: 1,36 Mio., vorher 1,19 Mio.
  - Zeichenaufrufe wie vorher.

## Flugdeck der Truman mit Kanten

- Der Deckumriss (`DP` in 07c) ist jetzt nach dem Vorbild der Nimitz-Klasse aus geraden Kanten mit harten Ecken gebaut, statt einer runden Linie.
  - Stumpfer, schmaler Bug.
  - Backbord eine lange gerade Kante des Winkeldecks bis zur spitzen Ecke vorn links, von dort gerade und schräg zurück zum Bug.
  - Aufzug 4 als Ausbuchtung hinten links, eckiges Heck, Steuerbord gerade mit den Ausbuchtungen der Aufzüge.
- Prüfung (simuliert): Trägerlandungen fangen in Arcade (91) und Simulation (82); der Testpilot in „Einfach“ verfehlt zufällig wie vorher.
- Unverändert: Der Rumpf unter dem Deck bleibt rund geformt, wie beim echten Schiff.

## Zusammenstöße mit anderen Luftfahrzeugen und TCAS

- **Fehler:** Bisher prüfte das Spiel nur grob, ob der Mittelpunkt des eigenen Jets nahe an einem Verkehrsflugzeug am Flughafen war. Gegner, Air Force One, Frachter, Flugzeuge im Reiseflug, Kleinflugzeug, Hubschrauber und der startende KI-Jet auf dem Träger konnten durchflogen werden.
- **Neu** (`30c-kollision-tcas.js`):
  - Jedes andere Luftfahrzeug bekommt einmalig ein Belegungsraster aus seiner echten Form (Zellen 1,5 m, Flächen werden abgetastet).
  - Geprüft werden die fünf Kollisionspunkte des eigenen Jets (Mitte, Nase, Heck, Flügelspitzen), und zwar entlang der Bewegung seit dem letzten Rechenschritt. So rutscht auch bei hoher Annäherungsgeschwindigkeit nichts durch.
  - Beim Zusammenstoß explodiert auch das andere Flugzeug. Die Air Force One verschwindet, und der Einsatz scheitert.
  - **Grenze:** Am eigenen Jet zählen nur diese fünf Punkte. Ein streifender Kontakt mit dem Rumpf zwischen zwei Punkten kann durchgehen.
- **Tests (simuliert):**
  - Frontal in einen Jäger und in die Air Force One: Absturz, das Ziel ist zerstört.
  - Jäger 10 m seitlich (Flügel trifft Flügel): Absturz.
  - Jäger 22 m seitlich, Air Force One 40 m seitlich, Frachter 8 m über dem eigenen Jet: kein Absturz.
  - Am Boden in ein geparktes Verkehrsflugzeug: Absturz; 40 und 60 m daneben: nichts.
  - Querdurchgänge durch die Air Force One in Schritten von 7 und 14 m: Treffer bis 28 m seitlich (Flügel), ab 35 m keiner.
- **TCAS** (vereinfacht nach TCAS II, Einstellung „TCAS: an/aus“):
  - Verkehrshinweis (TA) etwa 40 s vor der größten Annäherung: Ansage „Traffic, traffic“, Text „TCAS: VERKEHR“.
  - Ausweichanweisung (RA) etwa 25 s vorher: „Climb, climb“ oder „Descend, descend“, Text „TCAS: STEIGEN/SINKEN“; danach „Clear of conflict“.
  - Radar oben rechts: Raute für anderen Verkehr, gefüllte Raute für nahen Verkehr, gelber Kreis bei TA, rotes Quadrat bei RA. Dazu der Höhenunterschied in Hunderten Fuß und ein Pfeil für Steigen oder Sinken.
  - Erfasst werden Flugzeuge mit Transponder: zivile Flugzeuge in der Luft, Frachter und friedliche Ziele. Nicht erfasst werden feindliche Jäger, die Air Force One im Geleitschutz und die eigene Rotte.
  - Unter 300 m über Grund gibt es keine RA, unter 120 m keine Hinweise. Bei Formationsflug ohne Annäherung bleibt TCAS still.
  - Test (simuliert): Frachter frontal, 30 m höher, Annäherung 320 m/s. TA bei 9,0 km, RA „Descend“ bei 8,0 km (25 s), „Clear of conflict“ nach dem Vorbeiflug.

## Ruhiger ILS-Anflug, Fluggastbrücken, Abfertigungsfahrzeuge

- **Fehler beim ILS-Anflug (Steuerung „Einfach“):**
  - Ursache: Sobald die Anflughilfe einrastete, wollte sie sofort auf den Gleitweg und drückte die Nase in etwa 1 s um rund 10° nach unten. Das passierte sogar, wenn das Flugzeug unter dem Gleitweg war.
  - Jetzt blendet sich die Hilfe über 4 s ein. Den Gleitweg übernimmt sie erst nahe am Pfad, wie beim echten ILS von unten; vorher hält sie nur die Richtung. Ein Funkhinweis sagt, ob du über oder unter dem Gleitweg bist. Die Korrektur nach unten ist schwächer begrenzt.
  - Gemessen (simuliert), Anflug Oakland 30 aus 12 km in 1 200, 630 und 400 m Höhe: keine Nickbewegung mehr beim Einrasten, vorher ging die Nase von +7° auf −3°. Aus 6 km auf dem Pfad geht das Sinken in etwa 4 s gleichmäßig auf 8 m/s.
  - Trägerlandung im Test: Jetzt fängt auch der Testpilot in „Einfach“ (84 Punkte); Arcade 90, Simulation 90.
- **Fluggastbrücken** an den OSM-Abstellplätzen:
  - Aufbau: Rotunde am Terminal, Tunnel mit Fensterband, Kabine an der vorderen linken Tür, Stützbein mit Rädern.
  - Eine Brücke entsteht nur, wenn eine Terminalwand höchstens etwa 50 m entfernt links vor der Tür liegt. Gezählt (simuliert): SFO 52, Oakland 7.
  - Ohne Brücke steht ein Treppenwagen an der Tür.
- **Abfertigungsfahrzeuge** am Stand:
  - Gepäckband-Wagen hinten rechts, beim Großraumflugzeug zwei.
  - Bodenstromaggregat vorn.
  - Treppenwagen bei Ständen ohne Brücke.
  - Dazu wie bisher Tankwagen, Gepäckschlepper, Catering, Pushback und Busse.
  - Die Fahrzeuge fahren ab, wenn die Maschine zurückgeschoben wird.
- **Flughafengelände frei:** Auf Rollwegen und Vorfeldern stehen keine zufälligen Stadt-Füllgebäude und keine Bäume mehr.
- **Leistung** (simuliert): Innenstadt mobil weiter 495 000 Dreiecke. Brücken und Fahrzeuge sind zusammengefasst bzw. Instanzen.

## Personen mit mehr Details

- Neuer Menschenbaukasten `06b-personen.js`, alles selbst gebaut.
  - Körper: Proportionen eines Erwachsenen (1,78 m), Gelenke als Kapseln, ovaler Rumpf, Kopf mit Kinn, Nase und Ohren, Hände mit Daumen, Stiefel mit Spitze.
  - Fünf Hauttöne.
  - Drei Posen: stehen, gehen (Schritt, im Wechsel gespiegelt), einweisen (Arme oben bzw. seitlich).
- **Flugdeck-Crew der Truman:**
  - Trikot und Schwimmweste in der Funktionsfarbe mit silbernen Reflexstreifen.
  - „Cranial“-Helm mit Gehörschutz-Kapseln, Brille und Reflexstreifen.
  - Handschuhe, Knieschoner, Stiefel.
  - Läufer gehen mit Schrittpose, gelbe Einweiser stehen mit erhobenen Armen.
- **Vorfeldpersonal an SFO und Oakland** (neu):
  - Warnweste (orange, gelb, gelbgrün) mit Streifen, Mütze und roter Gehörschutz.
  - Je Stand zwei Leute am Gepäckband, einer am Bug und einer an der Treppe, wenn es keine Brücke gibt.
  - Bei einer Ankunft wartet ein Einweiser mit erhobenen Armen vor dem Abstellplatz.
  - Alle gehen weg, wenn die Maschine zurückgeschoben wird.
- **Abgestellte Fahrzeuge:** Catering und Schlepper stehen nicht mehr unter Flügel oder Triebwerk, sondern an der hinteren rechten Tür bzw. hinter dem Flügel.
- **Unverändert:** Der Pilot (Schleudersitz, Fallschirm, Rettung) und die Bootsbesatzung behalten ihr bisheriges, schon gegliedertes Modell.
- **Detailstufe:** Auf „Mobil“ und „Lite“ hat eine Figur rund 1 250–1 550 Dreiecke, auf hohen Stufen mehr. Es gibt nur so viele Instanzen je Pose wie Figuren sie brauchen.
- **Leistung** (simuliert, mobil, Dreiecke / Zeichenaufrufe):
  - Deck 135 000 / 138, vorher 208 000 / 140.
  - Innenstadt 256 000 / 53, vorher 367 000 / 62.
  - SFO 339 000 / 60, vorher 261 000 / 57.
  - Der Rückgang an Deck und in der Stadt kommt vor allem daher, dass auf den Flughafengeländen keine Füllhäuser und Bäume mehr stehen. In SFO kosten Personen, Fahrzeuge und Brücken etwa 78 000 Dreiecke mehr.

## Ruhigeres, natürlicheres Wasser

- **Anlass:** Das Wasser lenkte beim Fliegen ab. Auf hoher Grafikstufe war es grauweiß und schlierig, auf allen Stufen flimmerten Riffelmuster bis zum Horizont.
- **Ursachen:**
  - Die Wasseroberfläche wurde auch wie eine matte Fläche von der Sonne beleuchtet und sah dadurch grau aus.
  - Die Spiegelung des hellen Himmels war stark verzerrt.
  - Die feinen Riffel waren auch in großer Entfernung voll sichtbar, dazu kamen zu viele Schaumkronen.
- **Geändert:**
  - Hohe Stufen (`07b`): Matte Sonnenbeleuchtung des Wassers stark gesenkt, Tiefenfarbe etwas kräftiger. Spiegelung schwächer, leicht blau getönt und kaum noch verzerrt (Verzerrung 0,8 statt 2,2).
  - Mobil (`36b`): Riffel um etwa 40 % schwächer.
  - Alle Stufen: Riffel und Wellennormalen werden mit der Entfernung flacher (ab 200–250 m, bis 3–3,5 km). Schaumkronen erst bei kräftigem Wind und schwächer.
- **Geprüft** (simuliert, Bildschirmfotos in 60, 400 und 2 500 m auf „Mobil“ und „Hoch“): Das Wasser ist jetzt in allen Höhen blaugrün statt grauweiß, und der Sonnenglanz bleibt.
- **Leistung:** unverändert, nur Shader-Rechnung.

## Fahrt und Höhe des Ziels im HUD

- Bei Luftzielen (Jäger, Drohnen, Marschflugkörper, Frachter, Air Force One, eigene F/A-18, Ausbilder) steht unter Name und Entfernung eine zweite Zeile.
  - Inhalt: Geschwindigkeit in km/h, Höhe über Meer in m, Pfeil ▲/▼ beim Steigen oder Sinken (ab 2 m/s), in Klammern der Höhenunterschied zur eigenen Maschine.
  - Beispiel: „429 km/h · 1.800 m (+66 m)“.
  - Die Werte kommen aus der Bewegung des Ziels und sind leicht geglättet. Sie erscheinen auch beim Pfeil am Bildrand, wenn das Ziel nicht im Bild ist.
- Test (simuliert): Air Force One fliegt im Einsatz „Geleitschutz“ 120 m/s; angezeigt werden 429 km/h.

## Deck-Crew mit Sicherheitsabstand

- **Anlass:** Beim Start standen Leute der Deck-Crew dicht am Jet oder direkt auf der Katapultbahn.
- **Neu** (`07c`):
  - **Sperrflächen:** jede Katapultbahn ±12 m auf ganzer Länge, dazu 25 m hinter dem Startpunkt (Strahlabweiser, Abgas), und der Landebereich des Winkeldecks ±16 m.
  - Liegt ein Platz in einer Sperrfläche, rückt die Figur seitlich heraus. Geht das nicht, nimmt sie den nächsten sicheren Platz im 2-m-Raster, mit 2,5 m Abstand zur Deckkante, nicht in der Insel und mindestens 3 m neben anderen.
  - **Läufer:** Kreuzt ihr Weg eine Sperrfläche, bleiben sie stehen.
- **Test** (simuliert): In 40 s Spielzeit mit Messung alle 0,5 s stand keine der 28 Figuren in einer Sperrfläche oder außerhalb des Decks. Vorher lagen 9 Plätze auf oder an den Bahnen.

## Messflug: Bildrate auf dem eigenen Gerät messen

- Neuer Eintrag „Messflug (Leistung)“ unter Ausbildung (`26c-messflug.js`).
- **Ablauf:**
  - Die Maschine fliegt etwa 2½ Minuten von allein eine feste Strecke: Truman, Golden Gate, Innenstadt (430 m), Bucht (160 m), SFO.
  - Gemessen wird die echte Zeit zwischen zwei gezeichneten Bildern. Die ersten 3 s zählen nicht.
- **Ergebnis je Abschnitt:**
  - Bildrate: Durchschnitt, Median und die langsamsten 1 % der Bilder.
  - Zeichenaufrufe und Dreiecke.
  - Dazu Grafikstufe, Auflösung, Pixelfaktor und Grafikchip.
- **Ausgabe:** Kurzfassung im Abschlussfenster. „Ergebnis kopieren“ legt die volle Fassung in die Zwischenablage, sonst erscheint sie im Fenster zum Markieren. Gespeichert wird sie unter `skyward75_messflug`.
- Hinweis: Die Bildrate ist durch die Bildwiederholrate des Bildschirms begrenzt (meist 60 oder 120).

## Messung auf dem Samsung (echt, nicht simuliert)

- Gerät: Samsung mit Xclipse 950 (ANGLE/Vulkan), Stufe „Mobil“, 411×806, Pixelfaktor 1,32.
- Ergebnis: in allen fünf Abschnitten im Schnitt 60 FPS, das ist die Bildschirmgrenze. Die langsamsten 1 % der Bilder liegen bei 49–50 FPS.
- Zeichenaufrufe: Träger 134, Golden Gate 391, Innenstadt 112, Bucht 109, SFO 110.
- Dreiecke: 162 k bis 447 k.
- Die Golden Gate fällt mit den meisten Zeichenaufrufen auf, bremst aber nicht.

## Küste bei SFO: Anflug über Wasser

- Um jeden Flughafen wird eine Landfläche aufgeschüttet (konvexe Hülle in `07`). Bisher reichte sie 260 m über jedes Pistenende hinaus, deshalb lag vor SFO 28L/28R Land statt Bucht.
- An SFO und Oakland bildet sich die Hülle jetzt aus den Pistenenden mit 130 m Rand und allen echten Rollwegen und Vorfeldern (OSM). Kleine Plätze im Inland behalten 260 m, damit beim Überrollen des Bahnendes kein Abhang kommt.
- Ergebnis: Vor 28L/28R und im Norden liegt Wasser, die Anflugbefeuerung steht über der Bucht.
- Flughafentests (simuliert) wie vorher, auch die Landeschule Hayward.

## Katapultstart mit Startteam

- Zwei feste Mitglieder der Deck-Crew in Gelb gehören zum gewählten Katapult.
  - Einweiser 34 m vor dem Jet.
  - Shooter 9 m voraus und 14 m seitlich.
- **Ablauf:**
  - Schub unter 80 %: Der Einweiser winkt mit erhobenen Armen ein.
  - Schub voll: Der Shooter grüßt 1,6 s und gibt dann das Startzeichen, den Arm flach nach vorn. Funk: „Hornet, you are ready. Launch.“
  - Das Zeichen bleibt während des Katapultstarts und 4 s danach, danach verschwindet das Team.
- Zwei neue Posen im Baukasten: Gruß und Startzeichen. Der Shooter nutzt eine eigene Instanz, deren Form je Pose getauscht wird; das sind 3 Zeichenaufrufe mehr, nur in der Nähe des Trägers.
- Der Strahlabweiser fährt wie bisher hoch.
- Test (simuliert): alle vier Katapulte; der Ablauf Einwinken → Gruß → Startzeichen → Start → ausgeblendet stimmt.

## Kennung „75“ am Bug

- **Vorher:** Die Zahl war rund 30 m hoch, in vollem Weiß und als Letztes gemalt, sodass sie Katapultbahnen und Linien überdeckte.
- **Jetzt:** etwa 18 m hoch, leicht abgetretene Farbe und vor den Katapultbahnen gemalt; Bahnen und gestrichelte Linien laufen sichtbar darüber.

## Wiederholung mit Gegnern, Raketen und Explosionen

- Neben dem eigenen Jet werden jetzt alle Gegner und Ziele (auch Air Force One, Frachter, Drohnen, Marschflugkörper) und alle Raketen 15-mal pro Sekunde mitgeschrieben, ebenso jede Explosion mit Ort und Größe.
- Beim Abspielen gleiten sie zwischen den Proben. Abgeschossene Flugzeuge erscheinen für die Wiederholung wieder, und die Explosionen zünden zur richtigen Zeit erneut.
- Danach ist alles wie vorher: Zerstörte bleiben weg, lebende stehen an ihrem aktuellen Ort.
- **Grenzen:** Rauchspuren, Leuchtspur der Kanone und Täuschkörper werden nicht nachgespielt.
- Test (simuliert): Drohne abgeschossen, danach Wiederholung. Beide Drohnen waren zu sehen, die Explosion wurde abgespielt, danach war der Zustand korrekt wiederhergestellt.

## Nachtbeleuchtung an den Flughäfen, dunkles Wasser bei Nacht

- **Terminals (OSM):** Das Glasband ist ein eigenes, leicht vorgesetztes Band. Tagsüber ist es dunkles Glas, mit der Dunkelheit wird es warm beleuchtet (ein Zeichenaufruf je Flughafen).
- **Vorfeldmasten:** An jedem dritten Abstellplatz steht ein 22-m-Mast mit Strahlerkopf. Nachts wirft er einen weichen, warmen Lichtkegel (38 m) aufs Vorfeld, alle Kegel eines Flughafens in einem Zeichenaufruf.
- **Wasser bei Nacht:** Die Eigenfarbe des Wassers hing nicht am Licht und leuchtete nachts türkis. Jetzt folgt sie der Helligkeit der Sonne bzw. des Mondes, auf allen Stufen.
- Schon vorher vorhanden: Fenster in der Stadt, Straßenlichter, Brückenbeleuchtung, Bahn- und Rollwegfeuer.
- **Fehler behoben:** Wenn die Bodentexturen schneller geladen waren als das Grafikmodul, blieben die Fototexturen ausgeschaltet; die Konsole meldete „Bodentexturen fehlen“. Jetzt wird kurz gewartet.

## Pilot und Bootsbesatzung mit mehr Details

- Neues Modul `32b-pilot-details.js`. Es ergänzt das vorhandene, bewegliche Pilotenmodell; Gelenke und Animationen bleiben gleich.
- Neu am Modell:
  - Sauerstoffschlauch von der Maske über die Brust.
  - Visierband und goldener Mittelstreifen am Helm.
  - US-Flagge an der linken Schulter, Namensschild auf der Brust.
  - Taschen der Anti-G-Hose, Kniebrett mit Band am rechten Oberschenkel.
  - Handschuhe mit Daumen und Stulpe, Stiefel mit runder Spitze und Absatz.
- Gilt auch für die Besatzung von Boot und Hubschrauber, die dasselbe Modell nutzt.
- **Grenze:** Gesicht und Körperform bleiben wie bisher; den neuen Menschenbaukasten nutzt der Pilot nicht, damit die Animationen erhalten bleiben.

## Bewegliche Fluggastbrücken

- Rotunde fest; Tunnel, Kabine und Stützbein sind Instanzen. Das sind drei Zeichenaufrufe für alle Brücken, sichtbar unter 11 km.
- Steht eine Maschine am Stand (abgestellt oder in Abfertigung), fährt die Brücke in etwa 9 s an die vordere linke Tür.
- Beim Zurückschieben und an leeren Ständen zieht sie sich auf etwa 40 % ihrer Länge zurück.
- Test (simuliert): 10 min Flughafenbetrieb in SFO. Brücken an belegten Ständen fahren aus, beim Pushback wieder ein.

## Fehlerbehebung: Pilot versinkt an Land, Knacken im Hintergrund (30.12.2026)
- Gestrandeter Pilot steht jetzt auf der **gezeichneten** Geländefläche (Strahl auf die Geländekachel). Vorher wurde die fein gerechnete Höhe benutzt; das gezeichnete 100-m-Raster liegt an Kuppen mehrere Meter höher. Simuliert geprüft: Fußhöhe = Kachelhöhe an zwei Hängen, Bild ohne Versinken.
- Funkrauschen nur noch, wenn tatsächlich eine Stimme spricht. Ohne Sprachausgabe oder bei laufender Ansage blieb vorher nur ein kurzes Knacken (Hintergrundfunk alle 16–50 s, ziviler Funk). Am Boden nach dem Ausstieg kein Hintergrundfunk mehr.
- Rauschen, Piepton und Geräusche mit kurzem Einblenden statt hartem Einsatz (verhindert Klicks). Ungültige Lautstärkewerte werden abgefangen.
- Ob das Knacken auf dem Samsung damit ganz weg ist, ist **nicht gemessen** – bitte auf dem Gerät prüfen.

## Punkt 7: Tower-Funk selbst führen (30.12.2026)
- Neue Einstellung „Tower-Funk: selbst / automatisch“ (Standard: selbst). Automatisch verhält sich wie bisher.
- Funk-Schaltfläche rechts (Taste U = wichtigste Meldung). In der Luft: „Landung anfragen“ → Landefreigabe oder „Nummer zwei“ hinter zivilem Verkehr im Endanflug, Freigabe folgt, sonst „Durchstarten“ kurz vor der Schwelle. „Durchstarten melden“, nach dem Start „Abflug melden“ (Frequenzwechsel).
- Am Boden: „Rollfreigabe anfordern“ → Ground wählt die Abflugbahn (Abflugbahnen des Flughafens, Gegenwind bevorzugt) und zeigt den Weg mit grünen Mittellinienfeuern über den OSM-Rollweggraphen bis zur Halteposition. „Startbereit melden“ → ggf. „Halten, Landeverkehr“ → „Aufrollen und warten“ → Startfreigabe.
- Ohne Freigabe: Warnung des Towers beim Startversuch und Hinweis nach einer Landung ohne Freigabe (keine Punktabzüge).
- Simuliert geprüft: kompletter Ablauf in SFO (Rollfreigabe 1L, Halteposition, Aufrollen, Startfreigabe), Landefreigabe 28R, Staffelung hinter zivilem Anflug, Warnung bei Start ohne Freigabe. Landeeinsätze f1, f4, l4 wie vorher. Zusatzlast: ein Zeichenaufruf nur während des Rollens.

## Punkt 9: Ein-Datei-Version mit OSM-Daten (30.12.2026)
- `SKYWARD75.html` enthält jetzt auch die OSM-Gebäude (`buildings.json`) und die OSM-Flughafendaten (`airports.json`): 13,1 MB statt 8,3 MB. Damit hat die Einzeldatei dieselben Gebäude, Rollwege, Gates, Fluggastbrücken und grünen Rollwegfeuer wie die Web-Version.
- Kleine Fassung weiter möglich: `python3 tools/build_single.py klein.html --ohne-osm` (8,3 MB).
- Simuliert geprüft (Datei direkt geöffnet, ohne Server): startet fehlerfrei, Rollweggraphen aller sechs Flughäfen geladen, SFO mit 202 Gates wie die Web-Version. Ladezeit und Speicher auf dem Handy nicht gemessen.

## Großes Paket 30.12.2026 nachmittags
**Kleinigkeiten**
- „Katapult“-Schaltfläche und alle Schaltflächen werden bei jedem Wechsel des Flugzustands neu gesetzt (Katapult nur an Deck). „Floß“ wird an Land und an Deck nicht mehr angeboten. Landung am Fallschirm an Land setzt den Piloten ebenfalls auf die gezeichnete Geländefläche.
- Golden Gate: Die Messung zeigte 391 Aufrufe auf dem Samsung. Ursache waren nicht die Brücken, sondern 70 einzelne Fassadenbänder am Salesforce Tower (je eigenes Material) und 154 einzelne Containerstapel an den Kränen in Oakland. Beides ist jetzt zusammengefasst. Gleiche Kameraposition, Stufe mobil, simuliert: 553 → 331 Zeichenaufrufe (mit Schattenpass). Aussehen unverändert (Bildvergleich).
**Sprachfunk** (Modul 36g): 🎙-Schaltfläche neben dem Tower-Funk oder Taste I; Spracherkennung des Browsers (englische Sprechfunk-Wendungen und deutsche Stichworte). Unpassende Meldung → Tower „say again“. Simuliert geprüft: Erkennung der Wendungen und Ablauf bis zur Rollfreigabe. Echte Spracherkennung konnte ich nicht testen (braucht Mikrofon, Chrome schickt den Ton zur Erkennung an Google).
**Kampagne „Pacific Watch“** (Modul 26d): acht Tage mit eigener Geschichte, Lagebericht, Tageszeit, Freischaltung Tag für Tag, Punktekonto, Kampagnenrang (Ensign bis Commander), Abschluss mit Auszeichnung, Neubeginn möglich. Die Flugaufgaben sind die vorhandenen Einsätze. Simuliert geprüft: Freischaltung, Punkte, Rang, Abschluss.
**E-2 Hawkeye und Luftbetankung** (Modul 33c): Hawkeye als einfaches, selbst gebautes Modell aus Grundkörpern nach Maßen (kein fotorealistisches Modell), startet abwechselnd mit der KI-Hornet, zweiter Hawkeye kreist in 4,5 km um die Truman. Neuer Einsatz „Luftbetankung“ (Weitere Einsätze): F/A-18-Tanker mit Tankbehälter, Schlauch und Korb, Kontakt mit 0,3–4,5 m/s Annäherung, Verbindung reißt bei mehr als 6,5 m Abweichung, 65 kg/s. Simuliert geprüft: Aufschließen, Kontakt, Abriss, Neukontakt, 2500 kg, Rückkehr.
**Vibration und Doppler** (Modul 36f): Vibration bei Aufsetzen, Fangseil, Katapult, Kanone, Treffer, Explosion in der Nähe, Ausstieg, Absturz (Einstellung „Vibration“, nur sichtbar, wo der Browser sie kann). Doppler für das nächste fremde Flugzeug in 3 km. Simuliert geprüft: Vibrationsmuster beim Katapultstart und Kanonenfeuer, Dopplerfaktor > 1 beim Anflug, < 1 nach dem Vorbeiflug. Wie es sich auf dem Handy anfühlt und anhört: nicht geprüft.
**Leistung (simuliert, SwiftShader)**: Stufe mobil Deck 143 / Stadt 67 / SFO 62 / Golden Gate 58 Aufrufe; keine Fehler. Missionen, Trägerlandungen und Flughafeneinsätze wie vorher.

## Messflug auf „hoch“ (echte Messung, Samsung Xclipse 950, 30.12.2026 14:38, quer 918×411)
- Median 58–60 FPS in allen Abschnitten, aber Durchschnitt 44–54 und langsamste 1 % nur 15–25 FPS (Träger 45): Auf „hoch“ gibt es regelmäßige Ruckler. „hoch“ bleibt deshalb nicht Standard; Standard auf dem Handy bleibt „mobil“ (60 FPS, langsamste 1 %: 49).
- Fehler in der Messung gefunden: Mit Nachbearbeitung (ab „hoch“) setzte jeder Zeichendurchgang die Zähler zurück, angezeigt wurde nur der letzte (1 Aufruf, 0 Dreiecke). Jetzt werden alle Durchgänge eines Bildes gezählt (simuliert: hoch ≈ 500 Aufrufe, 600 k Dreiecke am Träger).
- Der Messflug zeigt jetzt zusätzlich je Abschnitt die Zahl der Ruckler über 50 ms.
- Versuch, Shader vorab zu übersetzen: brachte simuliert keine messbare Verbesserung (andere Shader-Fassungen als im Flug), deshalb wieder entfernt.

## Außenansicht mit dem Finger drehen (31.12.2026)
- In der Außenansicht (Sicht hinter dem Flugzeug): mit einem Finger über den freien Bildbereich wischen = Kamera um das Flugzeug drehen (waagerecht ganz herum, senkrecht von unten bis schräg oben); zwei Finger auseinander/zusammen = näher/weiter (0,35- bis 4-fach); Doppeltippen = zurück hinter das Flugzeug. Am PC: Maus ziehen und Mausrad (nicht im Maus-Steuermodus).
- Gedrehte Kamera schaut auf das Flugzeug, bleibt über Deck bzw. Boden. Der Steuerknüppel unten links und alle Schaltflächen bleiben unverändert; gewischt wird auf dem übrigen Bild.
- Simuliert geprüft (Touch-Ereignisse im Handyformat): Drehung um 90° zur Seite, Bild korrekt, keine Fehler.

## Messflug „hoch“ hochkant (echte Messung, Samsung, 31.12.2026 18:26)
- Mit korrekten Zählern: Träger 312 Aufrufe / 724 k Dreiecke, Golden Gate 588 / 1073 k, Innenstadt 292 / 622 k, Bucht 238 / 1216 k, SFO 244 / **2750 k** (Median nur 31 FPS, 27 Ruckler). Pixelfaktor war von der automatischen Auflösung schon auf 0,72 gesenkt: Die Grafikkarte war überlastet.
- Ursache gefunden: Ab „mittel“ ist das Wasser ein Spiegel und zeichnet die **ganze Szene ein zweites Mal** – mit allen Menschen, Fahrzeugen, Bäumen, Flugzeugen, Fluggastbrücken.
- Änderung: In die Spiegelung kommen nur noch große Dinge (Himmel, Wolken, Gelände, Brücken, Wahrzeichen, große Gebäude, Träger, eigenes Flugzeug). Auf „mittel“ und „hoch“ wird das Spiegelbild jedes zweite Bild erneuert (Ultra/Foto weiter jedes Bild). „mobil“ ist nicht betroffen (anderes Wasser ohne Spiegel).
- Simuliert, Stufe hoch, gleiche Messpunkte: Träger 325 k → 265 k Dreiecke, Golden Gate 1171 k → 866 k, SFO 766 k → 541 k; Zeichenaufrufe −20 bis −27 %. Die 2,75 Mio. vom Gerät ließen sich in der Simulation nicht nachstellen (dort höchstens 0,8 Mio.); ob SFO auf dem Gerät jetzt flüssig ist, zeigt erst ein neuer Messflug.

## Messflug „hoch“ quer (echte Messung, Samsung, 31.12.2026 20:34) und SFO-Entlastung
- Echte Messung nach der Spiegel-Änderung: Träger und Golden Gate jetzt **60 FPS** (langsamste 1 %: 38/40, 1–2 Ruckler), Innenstadt/Bucht 54 FPS (14 Ruckler), **SFO 39 FPS, 243 Ruckler, 1812 k Dreiecke**.
- Die Simulation zeichnete bisher weniger als das Handy, weil die Handy-Ausgabe (mobileEdition) auf „hoch“ feinere Personen und Flugzeuge baut. Mit dieser Einstellung nachgestellt: SFO 2758 k (alt) – passt zu den 2750 k vom Gerät.
- Hauptursache über SFO: **110 Vorfeld-Mitarbeiter** in hoher Auflösung (je ~3500 Dreiecke) plus Schattenpass = ~1,45 Mio. Dreiecke, obwohl sie aus der Luft nur Pixel groß sind. Jetzt einfache Figuren, Schatten nur unter 700 m Abstand, sichtbar bis 3 km.
- Verkehrsflugzeuge der Flughafen-Pools: Rumpf 16×30 statt 28×56 Segmente (9,7 k statt 16,3 k Punkte je Modell). Instanzen (Flugzeuge, Menschen, Fahrzeuge, Deck-Crew) werden nicht mehr im Wasser gespiegelt.
- Simuliert wie auf dem Handy (hoch, quer): Träger 959 k → 668 k Dreiecke, Golden Gate 1660 k → 1192 k, SFO 2758 k → 627 k. Wie viele Ruckler auf dem Gerät bleiben, zeigt der nächste Messflug.

## Messflug „hoch“ quer (echte Messung, Samsung, 1.1.2027 02:38)
- SFO deutlich besser: 847 k statt 1812 k Dreiecke, Ø 50 statt 39 FPS, 33 statt 243 Ruckler. Träger 59 FPS / 3 Ruckler, Bucht 56 / 0, Innenstadt 55 / 9.
- Golden Gate diesmal 96 Ruckler bei fast gleicher Last wie vorher (819 k statt 778 k; damals 2 Ruckler). Unterschied: Pixelfaktor 1,35 statt 0,89. Die automatische Auflösung schaute nur auf den Durchschnitt und stellte trotz vieler Bilder über 40 ms die volle Auflösung ein.
- Änderung: Die automatische Auflösung zählt jetzt Ruckler mit. Ab 3 Bildern über 40 ms in 0,8 s geht sie um 10 % herunter, und sie erhöht erst wieder nach etwa 3 ruckelfreien Sekunden. Nicht simulierbar (hängt an der echten Grafikkarte) – der nächste Messflug zeigt die Wirkung.

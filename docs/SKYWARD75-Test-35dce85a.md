# SKYWARD 75 · Test vom 29.12.2026

[Quellstand 35dce85a](https://github.com/thpfeiff/skyward75/tree/35dce85a28a070b890df6503e137a68f21db5ad7) · [Veröffentlichung Nr. 3](https://github.com/thpfeiff/skyward75/actions/runs/52567310367) · [Spiel](https://thpfeiff.github.io/skyward75/) · [Google-Suche zum Projekt](https://www.google.com/search?q=site%3Agithub.com%2Fthpfeiff%2Fskyward75)

**Zwei Fehler ließen sich im Test reproduzieren.** Zuerst sollte die App bei einem unterbrochenen Update die letzte vollständige Offline-Version behalten. Für den Vorführflug hilft bis zur Korrektur die Einstellung „Hochziehen: Stick nach unten“.

## 1. Nach einem unvollständigen Update scheitert der Offline-Start

**So lässt sich der Fehler nachstellen**

1. Eine vollständige ältere Version im Cache belassen.
2. Beim Installieren der neuen Version das Laden von `js/game/29-flug.js` einmal scheitern lassen.
3. Die neue Version aktivieren und das Spiel ohne Netz erneut öffnen.

**Beobachtung im simulierten Cache**

Der neue Cache enthielt 81 von 82 Einträgen. Der Service Worker löschte die vollständige Vorgängerversion. Die fehlende Datei lieferte offline HTTP 503. Der Start brach mit „Datei fehlt: js/game/29-flug.js“ ab. Bei vollständiger Installation stimmten alle 82 Offline-Antworten mit den Originaldateien überein. Das Spiel erreichte das Menü und den Freiflug auf dem Deck.

**Ursache und Empfehlung**

Die Installationsroutine fängt jeden Downloadfehler einzeln ab. Die Aktivierung entfernt anschließend die älteren Versionen. Erst alle für den Start erforderlichen Dateien erfolgreich speichern und prüfen. Bei einem Fehler die Installation abbrechen und die letzte vollständige Version aktiv lassen. Danach den Test mit unterbrochener und anschließend erfolgreicher Aktualisierung wiederholen.

[Service-Worker-Vorlage](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/tools/sw_vorlage.js#L4-L9) · [Startlader](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/boot.js#L10-L22) · [Google-Suche](https://www.google.com/search?q=site%3Adeveloper.mozilla.org+Service+Worker+install+waitUntil+failed+cache+activate)

## 2. Die umgekehrte Stickrichtung beeinflusst den Autopiloten

**So lässt sich der Fehler nachstellen**

1. Im Hauptmenü „Hochziehen: Stick nach oben“ einstellen.
2. „Vorführflug“ auswählen und starten. Keine weitere Steuereingabe geben.
3. Mit „Hochziehen: Stick nach unten“ denselben Flug wiederholen.

**Ergebnis mit Katapult 1 und Steuerung „Einfach“**

Die Testumgebung gab die Bildintervalle vor. Die Zeiten laufen ab Beginn des Vorführflugs. Sie beschreiben den Aufprall, die Abbruchmeldung erschien erst nach rund acht Sekunden.

| Simulierte Bildrate | Stick nach oben | Stick nach unten |
|---|---|---|
| 7 FPS | Aufprall nach 6,59 s | Landung mit 99/100 |
| 30 FPS | Aufprall nach 6,52 s | Landung mit 99/100 |
| 60 FPS | Aufprall nach 6,58 s | Landung mit 100/100 |

Ein getrennter Test mit 30 Simulationsschritten pro Sekunde bestätigte den Fehler auch in „Arcade“ und „Simulation“.

**Ursache und Empfehlung**

Der Autopilot schreibt seinen Steuerbefehl in `I.y`. Anschließend kehrt das Flugmodell mit `opt.inv` die Richtung des gesamten Höhensteuerbefehls um. Die Umkehr sollte ausschließlich für Spielereingaben gelten. Der Vorführflug sollte bei beiden Einstellungen ohne Eingriff landen. Die gewählte Stickrichtung muss für den folgenden Freiflug erhalten bleiben.

[Autopilot](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/25-ausbildung-manoever.js#L13-L16) · [Flugsteuerung](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/30-flugmodell-quaternionen-anstellwinkel-auftrieb.js#L35-L37) · [Google-Suche](https://www.google.com/search?q=site%3Agithub.com%2Fthpfeiff%2Fskyward75+apDemo+opt.inv)

## Weitere Prüfergebnisse

| Prüfpunkt | Ergebnis | Spielcode |
|---|---|---|
| Übungen und Einsätze | Alle 14 starteten über die Testschnittstelle und liefen jeweils gut zehn simulierte Sekunden. Die sechs gesperrten Kampagneneinsätze wurden direkt geladen. Die komplette Kampagne wurde nicht durchgespielt. | [Einsatzliste](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/26-einsaetze.js) |
| Katapulte | Alle vier Starts gelangen. Bei 60 Schritten pro Sekunde hoben die Jets an den Bugkatapulten mit 85,8 m/s und auf dem Winkeldeck mit 91,7 m/s ab. Bei 79 % Schub blieb der Jet auf dem Deck. | [Katapulte](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/07c-gelaende-baeume.js#L162-L165) · [Startfreigabe](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/28-aktionen.js#L3) |
| Freiflug mit „Zum Landeanflug“ | Fünf von fünf Landungen am Fangseil mit simulierten Steuereingaben. Einfach mit Hilfe 80 Punkte, Arcade und Simulation mit Hilfe jeweils 86, ohne Hilfe jeweils 85. | [Anflug](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/28-aktionen.js#L10) · [Landung](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/30-flugmodell-quaternionen-anstellwinkel-auftrieb.js#L63-L70) |
| Flugfunktionen | Pause, Sichtwechsel, Fahrwerk und Luftbremse reagierten. Beim Überschreiten von Mach 1 löste das Spiel die Funkmeldung und Kameravibration aus. | [Eingabe](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/36-eingabe.js) · [Überschall](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/33-ueberschall.js#L9) |
| Rettung und Deckbetrieb | Nach dem Ausstieg öffnete sich der Fallschirm. Ein Boot rettete den Piloten. Ein KI-Jet rollte zum Katapult und startete. Der Versorgungshubschrauber setzte eine Palette ab. | [Rettung](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/32-schleudersitz-fallschirm-ueberleben-und.js) · [Deckbetrieb](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/33b-flugdeck-leben.js) |
| Grafik | Der lokale Software-Renderer zeigte unter anderem Cockpit, Träger, Anflug, Gewitter und alle vier Ansichten der Bucht. Bei vorgegebenen 7 FPS wechselte die Anzeige auf „Lite“. | [Grafik](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/36b-grafik-engine.js) · [Bildrate](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/js/game/99-schleife-und-start.js#L33-L55) |

## Aussagekraft

Der [automatische Durchlauf Nr. 2](https://github.com/thpfeiff/skyward75/actions/runs/52565417299) scheiterte bei der Pages-Konfiguration. Der [manuelle Durchlauf Nr. 3](https://github.com/thpfeiff/skyward75/actions/runs/52567310367/job/162649899531) veröffentlichte denselben Commit erfolgreich. Die aus 81 App-Dateien reproduzierte Versionskennung `591bee175713` stimmt mit dem Veröffentlichungsprotokoll überein. [Google-Suche](https://www.google.com/search?q=site%3Agithub.com%2Fthpfeiff%2Fskyward75+Actions+Pages)

Die Live-Seite antwortete mit HTTP 200. Der Cloud-Browser meldete in beiden Grafikvarianten „Error creating WebGL context“. Für die Flugtests liefen die unveränderten Spielmodule lokal über `window.nordwacht` mit nachgebildeter Browserumgebung. Die Offline-Tests nutzten die veröffentlichte Service-Worker-Logik mit simuliertem Cache und Netz. Die Grafikprüfung lief separat mit Mesa und OpenGL ES bei 915 × 385 Pixeln. [Testschnittstelle](https://github.com/thpfeiff/skyward75/blob/35dce85a28a070b890df6503e137a68f21db5ad7/README.md#prüfen) · [Google-Suche](https://www.google.com/search?q=three.js+%22Error+creating+WebGL+context%22)

**Offen bleiben** die tatsächliche Bildrate, die Bedienung per Touch und Neigung, die Tonausgabe sowie ein Offline-Neustart der installierten App auf dem Galaxy Z Flip 7. Für die Tests blieben Spielcode und Live-Version unverändert.

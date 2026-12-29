# Integrations-Cockpit

**Soll / Ist der Integrationsziele für den Asylsozialdienst der Stadt Bern – aus den Excel-Exporten, die es schon gibt.**

Prototyp vom *AI for Access Hackathon* (Bern, 20.–21.11.2026). Läuft vollständig im Browser, offline, ohne Server.
Alle gezeigten Daten sind **fiktiv**.

![Cockpit mit fiktiven Testdaten](assets/screenshot-cockpit.png)

**Ausprobieren:** <https://integrations-topaz.vercel.app> · <https://gosialiber.github.io/Integrations-Cockpit/>
→ im Reiter **Daten** auf **«Testdaten laden»** klicken. Die Daten werden im Browser erzeugt; es wird nichts hochgeladen.

---

## Worum es geht

Der Asylsozialdienst wird dafür entschädigt, dass Geflüchtete drei Integrationsziele innerhalb einer Frist erreichen:

| Ziel | Wer | Frist |
|---|---|---|
| **1 · Sprache A1** | VA und FL ab 16 Jahren | 3 Jahre ab Einreise |
| **2 · Arbeit** ≥ 60 % während 6 Monaten (1. Arbeitsmarkt) oder Ausbildung Sek II / Tertiär | VA und FL ab 16 Jahren | bis Zuständigkeitsende |
| **3 · 12 Monate ohne Sozialhilfe** | ganzer Haushalt (Dossier) | bis Zuständigkeitsende |

Heute sieht niemand auf einen Blick, wer auf Kurs ist und wer Unterstützung braucht. Das Fallführungssystem lässt sich
nicht ändern und nicht anbinden – es kann nur Excel exportieren. Das Cockpit nimmt genau diese Exporte, so wie sie
kommen, und beantwortet die Frage: **Wen rufe ich diese Woche an, und warum?**

## Grundsätze

- **Excel rein, Excel raus.** Deutsche Spaltennamen, Schweizer Datumsformat, mehrere Zeilen pro Person (Verlauf).
  Nächsten Monat: dieselben Klicks, keine Vorbereitung. Jede Liste lässt sich als `.xlsx` exportieren.
- **Daten bleiben auf dem Computer.** Kein Backend, kein CDN, keine Telemetrie. Die Seite sperrt alle
  Netzwerkverbindungen (`Content-Security-Policy: connect-src 'none'`). Nichts wird gespeichert – nach dem Schliessen
  sind die Daten weg (gemerkt wird nur die Sprache).
- **Fakten statt Urteile.** Jede Ampel hat eine Begründung mit Daten, z.B. *«Frist A1 am 23.01.2027 (noch 2 Mt.).
  Aktueller Stand: A0. Kein Sprachkurs erfasst.»* Keine Empfehlungen, keine Bewertung von Personen.
- **Muster nur für Gruppen, nie ein Score pro Person.** Gruppen mit weniger als 5 Personen werden ausgeblendet.
- **Regeln sind nachprüfbar.** Alle Regeln stehen an einer Stelle ([`js/rules.js`](js/rules.js)), mit deutschen
  Kommentaren, Tests und einer Liste der Annahmen ([`ANNAHMEN.md`](ANNAHMEN.md)) zur Bestätigung durch den ASD.

## Die Reiter

| Reiter | Inhalt |
|---|---|
| **Daten** | Exporte per Drag & Drop laden (alle auf einmal). Jede Tabelle wird an ihren Spalten erkannt, nicht am Dateinamen. Anzeige von Zeilen, Personen, Zeitraum, fehlenden Spalten und unlesbaren Werten, mit Vorschau. Oder: «Testdaten laden». |
| **Cockpit** | Kennzahlen (Diese Woche handeln · Gefährdet · Noch nicht gemeldet · Datenqualität), Karten pro Ziel, **Anrufliste** mit Begründung und Frist, Matrix Klient:in × Ziel (ein Klick auf eine Ampel öffnet das Ziel mit der Regel dahinter), Übersicht pro Fallführung und Einreisejahr. Filter nach Fallführung – ein Filter, kein Login. |
| **Ziel 1 · 2 · 3** | Soll / Ist pro Ziel: wer im Zielbereich ist, Frist, erreicht (Datum, Nachweis), gefährdet, verpasst, erreicht aber noch nicht gemeldet. Summen pro Fallführung und Einreisejahr, Excel-Export. |
| **Muster** | «Was hilft?» – Erfolgsquoten nach Gruppen (Alter, Schuljahre, Alphabetisierung, Muttersprache, erster Sprachkurs, Anzahl Kurse, Unterbringung …), faire Messung (kürzlich Eingereiste zählen nicht als Misserfolg), Vergleich innerhalb ähnlicher Gruppen, stärkste Unterschiede. Zusammenhänge, keine Beweise für Ursachen. |

**Ampel:** grün = erreicht · gelb = offen, im Plan · rot = gefährdet (weniger als 6 Monate bis zur Frist) oder verpasst ·
grau = nicht im Zielbereich. Immer mit Symbol und Text, nie nur Farbe.

Oberfläche auf **Deutsch und Englisch** (Umschalter oben rechts); in der englischen Ansicht stehen die ASD-Begriffe in Klammern.

## Starten

Keine Installation, kein Build.

```bash
git clone https://github.com/gosialiber/Integrations-Cockpit.git
cd Integrations-Cockpit
open index.html          # macOS – oder index.html per Doppelklick im Browser öffnen
```

Dann Excel-Exporte in das Feld im Reiter **Daten** ziehen – oder die Beispieldateien aus [`testdata/`](testdata/)
(alle 11 `Testdaten_*.xlsx` auf einmal) – oder «Testdaten laden» klicken.

Erwartete Exporte (Spalten wie in [`templates/`](templates/)): Klient · Asylverfahrensstand · Asylgeschäftsdaten ·
Dossierperson · Finanzielle Unterstützung · Unterbringung · Sprachstand · Integrationsförderung und Ausbildung ·
Erwerb · ZEMIS Tätigkeit · Integrationszielerreichung. Optional als 12. Tabelle: `Situationsanalyse_Merkmale`
(Ergebnis des KI-Schritts, siehe unten).

## KI-Schritt: Merkmale aus der Situationsanalyse (optional)

Die Situationsanalyse ist Freitext. Ein separates Skript liest die Berichte und gewinnt daraus wenige Merkmale pro
Person (z.B. Arbeitsfähigkeit eingeschränkt, Betreuung Kleinkinder, Motivation). Das Ergebnis
`Situationsanalyse_Merkmale.xlsx` wird im Cockpit als 12. Tabelle geladen und nur für **Gruppenvergleiche** im Reiter
Muster verwendet.

```bash
python3 -I tools/extract.py                  # LM Studio, falls lokal verfügbar, sonst Regeln (ohne KI)
python3 -I tools/extract.py --mode mock      # nur Regeln, ohne KI
python3 -I tools/extract.py --compare        # KI-Ergebnis mit den Regeln vergleichen
```

- Nur Python-Standardbibliothek. Das Sprachmodell läuft **lokal** in [LM Studio](https://lmstudio.ai)
  (`localhost:1234`); andere Adressen werden abgelehnt.
- Vorher wird pseudonymisiert: Namen, Zemis- und Dossier-Nummern, Daten, Telefon, E-Mail → Platzhalter.
  Gesendet wird nur der Abschnitt «Individuelle Potenzialerhebung» einer Person.
- Ausgegeben werden nur Merkmale (Schlüssel Zemis-Nr.), keine Texte. Im Terminal erscheinen nur Zählungen.

## Testdaten

[`testdata/`](testdata/) enthält synthetische Exporte (160 Haushalte, ~450 fiktive Personen) und passende
Situationsanalyse-Texte – mit eingebauten Mustern und Datenqualitäts-Fällen, damit die Auswertung etwas zu finden hat.
Details: [`testdata/README.md`](testdata/README.md).

```bash
osascript -l JavaScript tools/generate.jxa.js     # neu erzeugen (macOS), schreibt nach testdata/
open tools/generator.html                         # oder im Browser, lädt testdata.zip herunter
```

Echte Exporte gehören **nie** ins Repository.

## Tests

Die Regeln sind reine Funktionen und werden mit 71 Tests geprüft:

```bash
open tests.html                                   # im Browser
osascript -l JavaScript tools/test.jxa.js         # im Terminal (macOS)
```

## Aufbau

```
index.html              App (Seitenleiste, Kopfleiste, Inhalt)
css/app.css             Gestaltung
js/schema.js            die 11 (+1) Tabellen: erwartete Spalten und Typen
js/parse.js             Excel lesen, Tabellen erkennen, Werte prüfen
js/rules.js             Regeln der Ziele 1–3 (Fristen, 60 %, 6 / 12 Monate, Änderung 2027)
js/cockpit.js           Anrufliste, Kennzahlen, Matrix, Übersicht
js/patterns.js          Gruppenvergleiche für «Muster» (n < 5 ausgeblendet)
js/i18n.js              Texte DE / EN
js/charts.js            kleine SVG-Diagramme, ohne Bibliothek
js/views/*.js           ein Reiter pro Datei
js/tests.js, tests.html Regel-Tests
lib/xlsx.full.min.js    SheetJS (Excel lesen und schreiben), lokal eingebunden
tools/                  Testdaten-Generator, Test-Runner, KI-Schritt (extract.py)
templates/              Spaltenvorlagen der Exporte (ohne echte Daten)
assets/                 Bilder für dieses README
```

Technik: HTML, CSS und Vanilla-JavaScript in einfachen `<script>`-Dateien – keine Module, kein Build, öffnet direkt
von der Festplatte. Bezeichner im Code auf Englisch, Kommentare auf Deutsch, damit der ASD die Regeln lesen kann.

## Weitere Dokumente

- [`ANNAHMEN.md`](ANNAHMEN.md) – Annahmen zu den Regeln, bitte durch den ASD bestätigen
- [`PROMPT.md`](PROMPT.md) – Auftrag, Vorgaben und Entscheide während des Hackathons
- [`DEMO.md`](DEMO.md) – Ablauf und Sprechtext für das Demo-Video

Die Materialien der Challenge (Aufgabe, Datenmodell, Vorlage Situationsanalyse) gehören der Stadt Bern und sind
nicht im Repository.

## Stand und Grenzen

Ein Prototyp aus zwei Tagen, getestet nur mit synthetischen Daten. Vor dem Einsatz mit echten Daten:
Annahmen in `ANNAHMEN.md` durch den ASD bestätigen lassen, mit einem echten Export prüfen und den Datenschutz
(revDSG) formell abklären. Bekannte offene Punkte stehen in `ANNAHMEN.md` (z.B. M.9 – sekundäre Sperrung kleiner Gruppen).

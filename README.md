# Ads Intelligence

Zeigt, was das Ergebnis auf Amazon bewegt hat: die eigene Werbung, Produkt und Bestand oder etwas von außen.

![Überblick im Musterbericht: Umsatz, Kosten, Werbung und was danach übrig bleibt](bilder/ueberblick.png)

Der ACOS steigt, der Umsatz sinkt, und im nächsten Termin fragt jemand, warum. War es die Budgeterhöhung? Das leere Lager? Die Herbstferien? Ads Intelligence stellt Werbung, Bestellungen und Einflüsse nebeneinander, rechnet bis auf das herunter, was nach Ware, Gebühren und Werbung übrig bleibt, und sagt zu jeder Werbeänderung, ob sie sich trägt.

Gedacht ist es für Marketplace Manager, die ihre Zahlen verstehen und erklären müssen: sich selbst, Kolleginnen und Kollegen, der Geschäftsführung.

- **Ergebnis statt Einzelwert.** ACOS, ROAS und TACOS stehen immer neben dem Break-even und dem Betrag, der übrig bleibt.
- **Einflüsse.** Werbeänderungen, Produkt und Bestand sowie Äußeres wie Ferien oder Aktionstage, jeweils mit geschätzter Wirkung in Euro.
- **Urteile.** Je 14 Tage vor und nach einer Werbeänderung im Vergleich, für das ganze Produkt. Das Ergebnis lautet: trägt sich, trägt sich nicht oder kein klarer Effekt.
- **Verantwortliche.** Eigene Kategorien wie Intern, Agentur oder Software. Das Tool zeigt auch, wo zwei davon auf denselben Suchbegriff bieten.
- **Alte und neue Kampagnen** getrennt nach Startdatum.
- **Einseiter für die Geschäftsführung**, eine A4-Seite zum Drucken oder als PDF.
- **Fragen an die Zahlen** im Chat. Er arbeitet mit festen Regeln auf denselben Berechnungen, ohne KI und ohne Verbindung nach außen.

## Starten

Das ganze Tool ist eine einzige HTML-Datei. Es gibt nichts zu installieren.

| Weg | So geht es |
| --- | --- |
| Im Browser | <https://www.relaunch.org/ads-intelligence/> öffnen |
| Vom eigenen Rechner | [`ads-intelligence.html`](https://github.com/mrcjng/ads-intelligence/releases/latest/download/ads-intelligence.html) herunterladen und doppelt anklicken. Läuft auch ohne Internet |
| Auf dem eigenen Server | Dieselbe Datei auf den Webspace oder ins Intranet legen. Eine Datenbank braucht es nicht |

Der Musterbericht zeigt alles mit den erfundenen Zahlen der erfundenen Marke Auerfeld. Wer das Einlesen üben möchte, ohne eigene Zahlen anzufassen, nimmt die Dateien aus [`beispiel/`](beispiel).

Am besten läuft es in Chrome oder Edge am Rechner, weil nur diese Browser direkt in die Projektdatei schreiben. In Firefox und Safari wird die Projektdatei heruntergeladen.

## Was es braucht

| Quelle | Woher | Wofür |
| --- | --- | --- |
| Kosten je Produkt | einmal selbst eintragen | Deckungsbeitrag und Break-even |
| Beworbene Produkte, mit Tageswerten | Amazon Ads, „Messung und Bericht“ | Kosten, Klicks und Verkäufe je Kampagne, Produkt und Tag |
| Alle Bestellungen | Seller Central, Berichte, „Versand durch Amazon“ | Umsatz und Stück, auch ohne Anzeige |
| Kampagnenliste | Amazon Ads, Kampagnen, Exportieren | Kampagnenart, Portfolio, Startdatum |
| Targeting, freiwillig | Amazon Ads, „Messung und Bericht“ | doppelte Suchbegriffe |

Alle Klickwege und Einstellungen stehen im Tool unter „Anleitung“.

Die bisherigen „Berichte für gesponserte Anzeigen“ stellt Amazon zum 31. Dezember 2026 ein. Der neue Bericht ordnet Verkäufe anders zu. Alte und neue Dateien deshalb nicht mischen.

## Wo die Zahlen liegen

Gerechnet wird im Browser. Das Tool lädt nichts hoch, es kennt weder Benutzerkonto noch Server, und seine Sicherheitsregel (`connect-src 'none'`) untersagt dem Browser jede Verbindung, über die das Skript Daten verschicken könnte. Gespeichert wird in einer Projektdatei (`*.ads.json`) an einem selbst gewählten Ort, dazu kommt eine Arbeitskopie im Browser. Aus dem Bestellbericht übernimmt das Tool nur Datum, ASIN, Stück und Preis.

Die Projektdatei enthält Umsätze und Kosten im Klartext. Sie gehört in einen geschützten Ordner und nicht in ein Repository.

## Was es nicht kann

- Ein Vorher-Nachher-Vergleich zeigt einen zeitlichen Zusammenhang, keinen Beweis.
- Retouren und Erstattungen sind nicht abgezogen.
- Verkäufe über Anzeigen rechnet das Tool mit der Marge des beworbenen Produkts, auch wenn am Ende ein anderes gekauft wurde.
- Ein Projekt gilt für einen Marktplatz und einen Mehrwertsteuersatz.
- Vendor Central wird nicht gelesen, und es gibt keinen automatischen Abruf.

## Stand

Version 0.1, die erste öffentliche Fassung. Geprüft sind die Berechnungen und das Einlesen von Werbeberichten im bisherigen Format. Der Bestellbericht und die deutschen Spaltennamen des neuen Werbeberichts sind nach der Dokumentation von Amazon gebaut und noch nicht an vielen Konten erprobt. Erkennt das Tool eine Datei nicht, sagt es das.

## Mitmachen

Rückmeldungen und Verbesserungsvorschläge sind willkommen, am liebsten als [Issue](https://github.com/mrcjng/ads-intelligence/issues), sonst an marco@relaunch.org. Bei Problemen mit einer Datei hilft die Kopfzeile, also die Spaltennamen. Bitte keine echten Zahlen mitschicken, Issues sind öffentlich.

Wer Hilfe beim Einrichten oder eine laufende Betreuung möchte, schreibt ebenfalls an marco@relaunch.org.

## Entwicklung

```bash
npm install
npm test        # Berechnungen, Einlesen, Texte
npm run build   # schreibt index.html neu
```

| Ordner | Inhalt |
| --- | --- |
| `src/engine.js` | Berechnungen: Kennzahlen, Wirkung von Einflüssen, Urteile |
| `src/import/` | Berichte erkennen, lesen und übernehmen |
| `src/report.js` | Texte und Werte für alle Ansichten |
| `src/ui/` | Oberfläche (Preact) |
| `src/demo.js` | die erfundenen Zahlen des Musterberichts |
| `beispiel/` | dieselben Zahlen als Berichtsdateien, erzeugt mit `npm run beispiel` |

`index.html` ist das fertige Ergebnis und liegt bewusst mit im Repository, damit niemand etwas bauen muss.

Für ein neues Release genügt auf GitHub ein Tag wie `v0.1.0`. GitHub testet, baut und hängt die Datei dann selbst an. Sie heißt immer `ads-intelligence.html`, damit der Download-Link gleich bleibt. Die Version steht in `package.json`.

## Lizenz

[MIT](LICENSE). Enthalten sind [Preact](https://preactjs.com) (MIT) sowie die Schriften National Park und Schibsted Grotesk (SIL Open Font License 1.1), Texte unter [`lizenzen/`](lizenzen).

Ads Intelligence ist ein unabhängiges Tool und steht in keiner Verbindung zu Amazon.

// Anleitung: wo es läuft, was exportiert wird, wo was eingetragen wird
const H2 = 'margin: 0; font-size: clamp(25px, 2.3vw, 32px); line-height: 1.14; font-weight: 700; letter-spacing: -0.022em';
const H3 = 'margin: 0; font-size: 21px; line-height: 1.25; font-weight: 700; letter-spacing: -0.01em';
const P = 'margin: 8px 0 0; max-width: 46em; text-wrap: pretty';
const P16 = 'margin: 12px 0 0; font-size: 16px; text-wrap: pretty';
const TWO = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(400px, 100%), 1fr)); gap: 32px 64px; margin-top: 28px';
const BTN =
  'display: inline-flex; align-items: center; min-height: 46px; padding: 0 18px; border-radius: 4px; background: #123A2F; color: #FFFFFF; font-size: 16px; font-weight: 700; text-decoration: none';
const BTN2 = BTN.replace('background: #123A2F; color: #FFFFFF', 'border: 1.5px solid #123A2F; box-sizing: border-box; color: #10261F');

const Abschnitt = ({ id, t, intro, children }) => (
  <section id={id} style="scroll-margin-top: 20px; padding: clamp(32px, 3.4vw, 48px) 0; border-top: 2px solid #123A2F">
    <h2 style={H2}>{t}</h2>
    <p style={P}>{intro}</p>
    {children}
  </section>
);
const Pfad = ({ x }) => (
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 11px 14px; border-radius: 4px; background: #E9EFEC; font-size: 16px; font-weight: 600">
    {x.map((t, i) => (
      <span key={t} style="display: inline-flex; align-items: center; gap: 10px">
        {i > 0 && (
          <svg width="9" height="14" viewBox="0 0 9 14" aria-hidden="true" style="flex: none">
            <path d="M1.5 1.5 L7 7 L1.5 12.5" fill="none" stroke="#51635C" stroke-width="2" />
          </svg>
        )}
        {t}
      </span>
    ))}
  </div>
);
const Angaben = ({ x }) => (
  <dl style="display: grid; grid-template-columns: clamp(100px, 22%, 150px) minmax(0, 1fr); gap: 8px 20px; margin: 14px 0 0; font-size: 16px">
    {x.map(([a, b]) => [<dt style="font-weight: 600">{a}</dt>, <dd style="margin: 0; text-wrap: pretty">{b}</dd>])}
  </dl>
);
const Schritte = ({ x }) => (
  <ol class="schritte" style="margin: 16px 0 0; padding: 0; list-style: none; display: grid; gap: 16px">
    {x.map(([a, b]) => (
      <li key={a}>
        <strong>{a}</strong>
        <span>{b}</span>
      </li>
    ))}
  </ol>
);
const Tabelle = ({ min, head, rows, right = [] }) => (
  <div style="overflow-x: auto; margin-top: 10px">
    <table class="t n" style={`width: 100%; min-width: ${min}px; font-size: 16px; line-height: 23px`}>
      <thead>
        <tr>
          {head.map((t, i) => (
            <th key={i} scope="col" style={`text-align: ${right.includes(i) ? 'right' : 'left'}; font-size: 14px; font-weight: 600; color: #51635C`}>
              {t}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, k) => (
          <tr key={k}>
            {r.map((c, i) =>
              i ? (
                <td key={i} style={right.includes(i) ? 'text-align: right; white-space: nowrap' : 'text-align: left'}>
                  {c}
                </td>
              ) : (
                <th key={i} scope="row" style="text-align: left; font-weight: 600">
                  {c}
                </th>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
const Quelle = ({ t, wann, last, children }) => (
  <div style={`display: flex; flex-wrap: wrap; gap: 12px 48px; padding: 24px 0;${last ? '' : ' border-bottom: 1px solid #D5DDD9'}`}>
    <div style="flex: 1 1 230px">
      <h3 style={H3}>{t}</h3>
      <p style="margin: 4px 0 0; font-size: 16px; color: #51635C">{wann}</p>
    </div>
    <div style="flex: 4 1 min(560px, 100%); min-width: 0">{children}</div>
  </div>
);
const Art = ({ c, r, t }) => (
  <span style="display: flex; gap: 10px">
    <span
      aria-hidden="true"
      style={`flex: none; width: 14px; height: 14px; margin-top: 5px; box-sizing: border-box; background: ${c}; border: 2px solid ${r}`}
    />
    {t}
  </span>
);

const INHALT = [
  ['ort', 'Wo das Tool läuft'],
  ['kosten', 'Kosten je Produkt hinterlegen'],
  ['exporte', 'Berichte herunterladen'],
  ['einlesen', 'Dateien einlesen'],
  ['eintragen', 'Einflüsse eintragen'],
  ['monat', 'Einmal im Monat'],
  ['grenzen', 'Was das Tool nicht kann'],
];

export const Anleitung = ({ base }) => (
  <main style="padding: clamp(28px, 3.4vw, 48px) clamp(16px, 5%, 64px) 40px">
    <div style="max-width: 1080px; margin: 0 auto">
      <h1 style="margin: 0; font-size: clamp(32px, 3.4vw, 46px); line-height: 1.08; font-weight: 700; letter-spacing: -0.026em">Anleitung</h1>
      <p style="margin: 10px 0 0; max-width: 34em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.32; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty">
        Vom ersten Export bis zum ersten Urteil.
      </p>
      <nav aria-label="Inhalt" style="margin: 22px 0 36px">
        <ol style="margin: 0; padding: 0; list-style: none">
          {INHALT.map(([id, t], k) => (
            <li key={id} style="padding: 4px 0">
              <a href={'#anleitung/' + id} style="display: inline-block; font-weight: 600; text-underline-offset: 4px">
                {k + 1}. {t}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <Abschnitt
        id="ort"
        t="1. Wo das Tool läuft"
        intro="Das ganze Tool ist eine einzige HTML-Datei. Sie rechnet im Browser und schickt keine Daten weg, egal woher sie geöffnet wird."
      >
        <Tabelle
          min={760}
          head={['', 'So geht es', 'Passt für']}
          rows={[
            [
              'Als Webseite',
              <>
                Die{' '}
                <a href="https://www.relaunch.org/ads-intelligence/" style="font-weight: 600; text-underline-offset: 4px">
                  Seite auf relaunch.org
                </a>{' '}
                öffnen. Es muss nichts installiert werden, neue Fassungen sind sofort da.
              </>,
              'den schnellen Anfang',
            ],
            [
              'Vom eigenen Rechner',
              <>
                Auf{' '}
                <a href="https://github.com/mrcjng/ads-intelligence/releases/latest" style="font-weight: 600; text-underline-offset: 4px">
                  GitHub
                </a>{' '}
                die Datei{' '}
                <a
                  href="https://github.com/mrcjng/ads-intelligence/releases/latest/download/ads-intelligence.html"
                  style="font-weight: 600; text-underline-offset: 4px"
                >
                  ads-intelligence.html
                </a>{' '}
                herunterladen und doppelt anklicken. Das geht auch ohne Internet.
              </>,
              'Rechner, auf denen fremde Seiten gesperrt sind',
            ],
            [
              'Auf dem eigenen Server',
              <>Dieselbe Datei auf den Webspace oder ins Intranet legen. Eine Datenbank braucht es nicht.</>,
              'Teams, die alle dieselbe Fassung nutzen sollen',
            ],
          ]}
        />
        <p style="margin: 20px 0 0; max-width: 48em; text-wrap: pretty">
          Das Tool ist kostenlos und quelloffen. Auf{' '}
          <a href="https://github.com/mrcjng/ads-intelligence" style="font-weight: 600; text-underline-offset: 4px">
            GitHub
          </a>{' '}
          liegen der Quelltext, alle Versionen und{' '}
          <a href="https://github.com/mrcjng/ads-intelligence/tree/main/beispiel" style="font-weight: 600; text-underline-offset: 4px">
            Beispieldateien
          </a>{' '}
          mit erfundenen Zahlen, mit denen sich das Einlesen üben lässt. Dort ist auch Platz für{' '}
          <a href="https://github.com/mrcjng/ads-intelligence/issues" style="font-weight: 600; text-underline-offset: 4px">
            Fehler und Wünsche
          </a>
          .
        </p>
        <div style={TWO}>
          <div>
            <h3 style={H3}>Projekt anlegen</h3>
            <Schritte
              x={[
                [
                  'In Chrome oder Edge öffnen',
                  'Nur diese Browser schreiben direkt in eine Datei. In Firefox und Safari wird die Projektdatei nach jeder Sitzung neu heruntergeladen.',
                ],
                ['„Eigene Zahlen einlesen“ wählen', 'Auf der Startseite. Danach im Reiter „Daten“ die Berichte hineinziehen.'],
                [
                  '„In Datei sichern“ wählen und einen Ordner bestimmen',
                  'Ab dann wird jede Änderung dort gespeichert. Der Browser allein ist kein sicherer Ort, er darf seine Daten löschen.',
                ],
              ]}
            />
          </div>
          <div>
            <h3 style={H3}>Im Team arbeiten</h3>
            <p style={P16}>
              Liegt die Projektdatei auf einem gemeinsamen Laufwerk, öffnen alle denselben Stand über „Projekt öffnen“. Bearbeiten sollte sie immer
              nur eine Person zur selben Zeit.
            </p>
            <p style={P16}>Hat inzwischen jemand anders gespeichert, überschreibt das Tool nichts. Es fragt, welcher Stand gelten soll.</p>
            <p style={P16}>
              Wer die Projektdatei hat, sieht alle Zahlen darin. Sie gehört deshalb in einen Ordner, den nur die richtigen Personen öffnen können.
            </p>
          </div>
        </div>
      </Abschnitt>

      <Abschnitt
        id="kosten"
        t="2. Kosten je Produkt hinterlegen"
        intro="Amazon kennt die Herstellungskosten nicht, deshalb stehen sie in keinem Bericht. Ohne sie gibt es keinen Break-even und kein Urteil. Eingetragen werden sie einmal, im Reiter „Daten“. Die Produkte erscheinen dort nach dem ersten Einlesen von selbst."
      >
        <Tabelle
          min={860}
          right={[1, 2, 3, 4, 5, 6]}
          head={['Produkt', 'Preis netto', 'Herstellung oder Einkauf', 'Provision 15 %', 'Lager und Versand', 'Deckungsbeitrag', 'Break-even']}
          rows={[
            ['Trinkflasche', '20,92 €', '5,30 €', '3,73 €', '3,94 €', <strong>7,95 €</strong>, <strong>38,0 %</strong>],
            ['Brotdose', '25,13 €', '6,85 €', '4,49 €', '4,24 €', <strong>9,55 €</strong>, <strong>38,0 %</strong>],
            ['Thermobecher', '23,45 €', '7,60 €', '4,19 €', '4,16 €', <strong>7,50 €</strong>, <strong>32,0 %</strong>],
          ]}
        />
        <p style="margin: 6px 0 0; font-size: 15px; color: #51635C">Beispiel aus dem Muster, netto und pro Stück.</p>
        <div style={TWO}>
          <div>
            <h3 style={H3}>Woher die Werte kommen</h3>
            <Angaben
              x={[
                ['Herstellung', 'Herstellungskosten bei eigener Produktion, sonst der Einkaufspreis. Meist kennt sie die Buchhaltung.'],
                ['Provision', 'Anteil am Bruttopreis, je Kategorie verschieden. Voreingestellt sind 15 %.'],
                [
                  'Versand',
                  'Mit Versand durch Amazon die Versandgebühr aus dem Bericht „Gebührenvorschau“ in Seller Central, sonst Porto und Verpackung.',
                ],
                ['Lager', 'Lagergebühr, umgelegt auf ein Stück.'],
                ['Preis', 'Kommt aus dem Bestellbericht, Rabatte sind schon abgezogen.'],
              ]}
            />
          </div>
          <div>
            <h3 style={H3}>Was daraus entsteht</h3>
            <p style={P16}>
              Der Break-even ist der Deckungsbeitrag geteilt durch den Nettopreis. Bei der Trinkflasche sind das 7,95 € von 20,92 €, also 38 %. Kostet
              die Werbung mehr als 38 % des Umsatzes, den sie bringt, macht der Verkauf Verlust.
            </p>
            <p style={P16}>Ändert sich ein Wert, legt „Neuer Wert ab …“ eine zweite Zeile mit Datum an. Ältere Tage behalten ihre alten Kosten.</p>
            <p style={P16}>Viele Produkte lassen sich auch als Tabelle pflegen: „Als CSV sichern“, in Excel ausfüllen, wieder einlesen.</p>
          </div>
        </div>
      </Abschnitt>

      <Abschnitt
        id="exporte"
        t="3. Berichte herunterladen"
        intro="Zwei Berichte kommen jeden Monat dazu, die Kampagnenliste nur bei neuen Kampagnen. Menünamen gelten für die deutsche Oberfläche, Stand Dezember 2026. Amazon benennt sie gelegentlich um."
      >
        <div style="margin-top: 14px; border-top: 1px solid #D5DDD9">
          <Quelle t="Beworbene Produkte" wann="Jeden Monat, aus Amazon Ads">
            <Pfad x={['Amazon Ads', 'Messung und Bericht', 'Bericht']} />
            <Angaben
              x={[
                ['Vorlage', '„Beworbenes Produkt“, auf Englisch „Advertised product“'],
                ['Zeiteinheit', 'Datum. „Tag des Monats“ genügt nicht, dort fehlt der Monat.'],
                ['Dimensionen', 'Kampagne mit Name und ID, beworbenes Produkt mit ASIN und Marktplatz'],
                ['Kennzahlen', 'Impressionen, Klicks, Gesamtkosten, Käufe, Verkäufe'],
                [
                  'Zeitraum',
                  'Beim ersten Mal so weit zurück wie möglich, laut Amazon bis zu 15 Monate. Lässt sich der Zeitraum nicht am Stück wählen, mehrere Berichte ziehen. Danach jeweils der Vormonat und die zwei Wochen davor.',
                ],
                ['Datei', 'CSV'],
              ]}
            />
            <p style="margin: 16px 0 0; padding: 12px 14px; border-left: 4px solid #C2472E; background: #FBF1EE; font-size: 16px; text-wrap: pretty">
              <strong>Die alten Berichte enden am 31. Dezember 2026.</strong> Gemeint sind die „Berichte für gesponserte Anzeigen“. Der neue Bericht
              ordnet Verkäufe anders zu, deshalb alte und neue Dateien nicht mischen, sondern den Rückblick einmal komplett aus dem neuen Bericht
              ziehen.
            </p>
          </Quelle>
          <Quelle t="Alle Bestellungen" wann="Jeden Monat, aus Seller Central">
            <Pfad x={['Seller Central', 'Berichte', 'Versand durch Amazon', 'Verkäufe', 'Alle Bestellungen']} />
            <Angaben
              x={[
                ['Zeitraum', 'Der ganze Vormonat. Je Abruf sind etwa 30 Tage möglich, längere Zeiträume deshalb in Teilen ziehen.'],
                ['Datei', 'Textdatei mit Tabulatoren, unverändert lassen. Excel kann Datumsangaben beim Speichern umschreiben.'],
                [
                  'Inhalt',
                  'Auch Bestellungen mit eigenem Versand sind enthalten. Stornos zählen nicht, offene Bestellungen erst, wenn Amazon einen Preis nennt.',
                ],
                ['Käuferdaten', 'Ort und Postleitzahl werden beim Einlesen verworfen. Übernommen werden Datum, ASIN, Produktname, Stück und Preis.'],
              ]}
            />
          </Quelle>
          <Quelle t="Kampagnenliste" wann="Einmal, danach bei neuen Kampagnen">
            <Pfad x={['Amazon Ads', 'Kampagnen', 'Spalten', 'Exportieren']} />
            <Angaben
              x={[
                ['Wichtig', 'Vor dem Export die Spalte „Portfolio“ einblenden. Ohne sie fehlt der Filter nach Portfolio.'],
                [
                  'Umfang',
                  'Auch pausierte Kampagnen anzeigen und die Zahl der Ergebnisse je Seite hochstellen. Exportiert wird nur, was auf der Seite steht.',
                ],
                [
                  'Liefert',
                  'Kampagnenart, Portfolio, Budget und Startdatum. Aus dem Startdatum entsteht die Gruppe „Alter“: Bestand gegen neue Kampagnen.',
                ],
                [
                  'Banner',
                  'Sponsored Brands nennt im Werbebericht keine ASIN. Im Reiter „Daten“ wird deshalb einmal gewählt, zu welchem Produkt eine solche Kampagne gehört.',
                ],
              ]}
            />
          </Quelle>
          <Quelle t="Targeting" wann="Freiwillig" last>
            <p style="margin: 0; font-size: 16px; text-wrap: pretty">
              Der Bericht „Targeting“ aus Amazon Ads mit denselben Einstellungen zeigt, wo zwei Verantwortliche auf denselben Suchbegriff bieten.
            </p>
          </Quelle>
        </div>
      </Abschnitt>

      <Abschnitt
        id="einlesen"
        t="4. Dateien einlesen"
        intro="Im Reiter „Daten“ alle Dateien auf einmal hineinziehen. Das Tool erkennt jeden Bericht an seinen Spalten, auf Deutsch und auf Englisch. Übernommen wird erst nach der Prüfung, die zum Beispiel so aussieht:"
      >
        <Tabelle
          min={820}
          head={['Datei', 'Erkannt als', 'Zeitraum', 'Ergebnis']}
          rows={[
            ['Kampagnen.csv', 'Kampagnenliste', '–', '17 Kampagnen, davon 1 neu'],
            ['Beworbene_Produkte.csv', 'Beworbene Produkte', '17. September bis 31. Oktober', '31 neue Tage, 14 erneuert'],
            ['Alle_Bestellungen.txt', 'Alle Bestellungen', '1. bis 31. Oktober', '31 neue Tage'],
          ]}
        />
        <p style="margin: 14px 0 0; max-width: 46em; text-wrap: pretty">
          Doppelt eingelesene Tage zählen nicht doppelt. Der neue Wert ersetzt den alten, weil Amazon Verkäufe noch bis zu 14 Tage nach dem Klick
          zuordnet. Der Reiter „Daten“ zeigt, wie weit die Berichte reichen und wo Lücken sind. Der Bericht umfasst nur Tage, für die Werbung und
          Bestellungen vorliegen.
        </p>
      </Abschnitt>

      <Abschnitt
        id="eintragen"
        t="5. Einflüsse eintragen"
        intro="Ein Einfluss ist alles, was das Ergebnis bewegt hat. Kein Bericht von Amazon verrät, wer wann warum etwas geändert hat, deshalb trägt das Team Einflüsse selbst ein, am besten noch am selben Tag. Es gibt drei Arten:"
      >
        <Tabelle
          min={820}
          head={['Art', 'Beispiele', 'Was das Tool daraus macht']}
          rows={[
            [
              <Art c="#123A2F" r="#123A2F" t="Werbeänderung" />,
              'Gebote, Budget oder Ziel-ACOS angepasst, Kampagne gestartet oder pausiert, Suchbegriffe ausgeschlossen',
              <>
                <strong>Urteil nach vier Wochen:</strong> trägt sich, trägt sich nicht oder kein klarer Effekt
              </>,
            ],
            [
              <Art c="#F4B8AB" r="#123A2F" t="Produkt und Bestand" />,
              'Ausverkauft, Preis geändert, Buy Box verloren, neue Bilder, Angebotsseite gesperrt',
              'Geschätzte Wirkung in Euro',
            ],
            [
              <Art c="#3B47A8" r="#3B47A8" t="Äußerer Einfluss" />,
              'Prime Day, Ferien, Feiertage, Aktion eines Wettbewerbers',
              'Geschätzte Wirkung in Euro',
            ],
          ]}
        />
        <p style={P + '; margin-top: 16px'}>
          Nur Werbeänderungen bekommen ein Urteil. Die beiden anderen Arten erklären das Ergebnis. Dauern sie höchstens zwei Wochen, werden ihre Tage
          aus den Urteilen herausgerechnet. So fällt ein leeres Lager nicht auf die Werbung zurück.
        </p>
        <div style={TWO}>
          <div>
            <h3 style={H3}>Wo es eingetragen wird</h3>
            <p style="margin: 8px 0 18px; font-size: 16px; text-wrap: pretty">
              Im Reiter „Einflüsse“ auf „Einfluss eintragen“ klicken und zuerst die Art wählen. Bei Werbeänderungen folgen Datum und Kampagne, sonst
              Zeitraum und betroffene Produkte. Je genauer der Eintrag, desto besser: „Budget von 60 auf 120 €“ statt „Budget angepasst“.
            </p>
            <a href={`#${base}/einfluesse/neu`} style={BTN}>
              Einfluss {base === 'muster' ? 'im Muster ' : ''}eintragen
            </a>
          </div>
          <div>
            <h3 style={H3}>Damit ein klares Urteil möglich wird</h3>
            <p style="margin: 8px 0 0; font-size: 16px; text-wrap: pretty">
              Zwischen zwei Werbeänderungen am selben Produkt sollten mindestens 14 Tage liegen, sonst lässt sich die Wirkung nicht trennen. Ein
              Urteil gibt es frühestens 28 Tage nach der Änderung: 14 Tage Vergleich, dann 14 Tage, in denen Amazon noch Verkäufe zuordnet.
            </p>
          </div>
        </div>
      </Abschnitt>

      <Abschnitt id="monat" t="6. Einmal im Monat" intro="Nach dem ersten Mal wiederholt sich derselbe Ablauf.">
        <Schritte
          x={[
            [
              'Beide Berichte ziehen',
              'Beworbene Produkte und Alle Bestellungen, jeweils für den Vormonat. Der Werbebericht beginnt zwei Wochen früher.',
            ],
            ['Einlesen und Prüfung ansehen', 'Danach zeigt der Reiter „Daten“, ob Tage oder Kosten fehlen.'],
            [
              'Einflüsse vervollständigen',
              'Nachtragen, woran im Alltag niemand gedacht hat. Unter „Als Nächstes“ stehen auffällige Tage ohne Eintrag.',
            ],
            ['Urteile lesen', 'Was sich nicht trägt, zurücknehmen. Was keinen klaren Effekt zeigt, verdient keinen weiteren Aufwand.'],
            ['Einseiter weitergeben', 'Eine Seite für die Geschäftsführung, gedruckt oder als PDF.'],
          ]}
        />
        <div style="display: flex; flex-wrap: wrap; gap: 12px 14px; margin-top: 28px">
          <a href="#muster" style={BTN}>
            Musterbericht ansehen
          </a>
          <a href="#muster/einseiter" style={BTN2}>
            Einseiter ansehen
          </a>
        </div>
      </Abschnitt>

      <Abschnitt id="grenzen" t="7. Was das Tool nicht kann" intro="Damit niemand mehr aus den Zahlen liest, als sie hergeben.">
        <ul style="margin: 14px 0 0; padding-left: 20px; display: grid; gap: 8px; max-width: 48em">
          <li>Ein Vorher-Nachher-Vergleich zeigt einen zeitlichen Zusammenhang, keinen Beweis.</li>
          <li>Retouren und Erstattungen sind nicht abgezogen.</li>
          <li>Verkäufe über Anzeigen rechnet das Tool mit der Marge des beworbenen Produkts, auch wenn am Ende ein anderes gekauft wurde.</li>
          <li>Ein Projekt gilt für einen Marktplatz und einen Mehrwertsteuersatz.</li>
          <li>Verkäufe über Vendor Central werden nicht gelesen.</li>
          <li>Es gibt keinen automatischen Abruf. Die Berichte kommen von Hand.</li>
        </ul>
      </Abschnitt>
    </div>
  </main>
);

import { Fragment } from 'preact';

export const Start = ({ v }) => (
  <>
    <main>
      <section style="background: #F4B8AB; padding-top: clamp(28px, 4vw, 56px)">
        <div style="max-width: 1232px; margin: 0 auto; padding: 0 clamp(16px, 5%, 64px)">
          <h1 style="margin: 0; max-width: 15em; font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-weight: 800; font-size: clamp(40px, 5.6vw, 76px); line-height: 1; letter-spacing: -0.015em; text-wrap: balance">
            Hat sich die Änderung gelohnt?
          </h1>
          <p style="margin: clamp(14px, 1.6vw, 22px) 0 0; max-width: 34em; font-size: clamp(18px, 1.6vw, 22px); line-height: 1.4; text-wrap: pretty">
            Ads Intelligence zeigt, was das Ergebnis auf Amazon bewegt hat: die eigene Werbung, Produkt und Bestand oder etwas von außen. Für
            Marketplace Manager, die wissen wollen, was hinter ihren Zahlen steckt.
          </p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 14px; margin-top: 24px">
            {v.own && (
              <a
                class="prim"
                href="#projekt"
                style="display: inline-flex; align-items: center; min-height: 50px; padding: 0 22px; border-radius: 4px; background: #3B47A8; color: #FFFFFF; font-size: 17px; font-weight: 700; text-decoration: none"
              >
                Weiter mit „{v.own}“
              </a>
            )}
            <a
              class="prim"
              href="#muster"
              style="display: inline-flex; align-items: center; min-height: 50px; padding: 0 22px; border-radius: 4px; background: #123A2F; color: #FFFFFF; font-size: 17px; font-weight: 700; text-decoration: none"
            >
              Musterbericht ansehen
            </a>
            <a
              href="#anleitung"
              style="display: inline-flex; align-items: center; min-height: 47px; padding: 0 20px; border: 1.5px solid #123A2F; border-radius: 4px; color: #10261F; font-size: 17px; font-weight: 700; text-decoration: none"
            >
              Anleitung lesen
            </a>
            {!v.own && (
              <button
                type="button"
                onClick={v.fresh}
                style="min-height: 47px; padding: 0 20px; border: 1.5px solid #123A2F; border-radius: 4px; background: transparent; color: #10261F; font: inherit; font-size: 17px; font-weight: 700; cursor: pointer"
              >
                Eigene Zahlen einlesen
              </button>
            )}
            <span style="font-size: 16px">Kostenlos, läuft im Browser, lädt nichts hoch.</span>
          </div>
        </div>
        <div
          ref={v.ref}
          role="group"
          aria-label="Ergebnis nach Werbung pro Tag von August bis Oktober, mit Einflüssen"
          style="margin-top: clamp(24px, 3vw, 40px)"
        >
          <div style={v.wrap}>
            <svg style={v.svg} viewBox={v.vb} preserveAspectRatio="none" aria-hidden="true">
              <path d={v.path} fill="#123A2F" />
            </svg>
            {v.flags.map((f, i) => (
              <Fragment key={i}>
                <div style={f.p}></div>
                <div style={f.q}></div>
                <button type="button" class="flag" onClick={f.pick} aria-pressed={f.on} style={f.s}>
                  <span style={f.i}>
                    <span style={f.a}>{f.t}</span>
                    <span style="display: block; font-size: 13px; line-height: 17px; white-space: nowrap">{f.d}</span>
                  </span>
                </button>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <section class="dark" aria-label="Ausgewählter Einfluss" style="background: #123A2F; color: #FFFFFF; padding-bottom: 48px">
        <div aria-hidden="true" style="position: relative; height: 24px; font-size: 14px; color: #D3E2DB">
          {v.ticks.map((k, i) => (
            <span key={i} style={k.s}>
              {k.t}
            </span>
          ))}
        </div>
        <div
          aria-live="polite"
          style="max-width: 1232px; margin: 0 auto; padding: 26px clamp(16px, 5%, 64px) 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(290px, 100%), 1fr)); gap: 28px 56px; align-items: start"
        >
          <div>
            <div style="font-size: 16px; color: #D3E2DB">{v.o.meta}</div>
            <h2 style="margin: 6px 0 0; font-size: 26px; line-height: 1.18; font-weight: 700; letter-spacing: -0.02em; text-wrap: balance">
              {v.o.title}
            </h2>
            <p style="margin: 10px 0 0; font-size: 16px; color: #D3E2DB; text-wrap: pretty">{v.o.reason}</p>
          </div>
          <div>
            <table style="width: 100%; border-collapse: collapse; font-size: 16px">
              <thead>
                <tr>
                  <th scope="col" style="padding: 0 0 8px; text-align: left; font-size: 14px; font-weight: 600; color: #D3E2DB">
                    Durchschnitt
                  </th>
                  <th scope="col" style="padding: 0 0 8px 12px; text-align: right; font-size: 14px; font-weight: 600; color: #D3E2DB">
                    {v.o.ha}
                  </th>
                  <th scope="col" style="padding: 0 0 8px 12px; text-align: right; font-size: 14px; font-weight: 600; color: #D3E2DB">
                    {v.o.hb}
                  </th>
                </tr>
              </thead>
              <tbody>
                {v.o.rows.map((r, i) => (
                  <tr key={i}>
                    <th scope="row" style="padding: 9px 0; border-top: 1px solid #4C7667; text-align: left; font-weight: 400">
                      {r.t}
                    </th>
                    <td style="padding: 9px 0 9px 12px; border-top: 1px solid #4C7667; text-align: right; white-space: nowrap; color: #D3E2DB">
                      {r.a}
                    </td>
                    <td style="padding: 9px 0 9px 12px; border-top: 1px solid #4C7667; text-align: right; white-space: nowrap; font-weight: 700">
                      {r.b}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 12px">
              {v.o.ja && (
                <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true" style="flex: none">
                  <circle cx="19" cy="19" r="18" fill="#FFFFFF" />
                  <path d="M10.5 19.5 L16.5 25.5 L28 13" fill="none" stroke="#123A2F" stroke-width="4" />
                </svg>
              )}
              {v.o.nein && (
                <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true" style="flex: none">
                  <circle cx="19" cy="19" r="18" fill="#FF9E88" />
                  <path d="M12 12 L26 26 M26 12 L12 26" fill="none" stroke="#123A2F" stroke-width="4" />
                </svg>
              )}
              <span style="font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-weight: 700; font-size: 27px; line-height: 1.1">
                {v.o.verdict}
              </span>
            </div>
            <div style="margin-top: 10px; font-size: 22px; font-weight: 700">{v.o.amount}</div>
            <p style="margin: 8px 0 0; font-size: 16px; color: #D3E2DB; text-wrap: pretty">{v.o.foot}</p>
          </div>
        </div>
      </section>

      <section style="padding: clamp(44px, 5vw, 72px) clamp(16px, 5%, 64px) 0">
        <div style="max-width: 1232px; margin: 0 auto">
          <h2 style="margin: 0; font-size: clamp(27px, 2.6vw, 36px); line-height: 1.12; font-weight: 700; letter-spacing: -0.024em">
            Vier Fragen, die der Bericht beantwortet
          </h2>
          <p style="margin: 8px 0 0; font-size: 17px; color: #51635C">Antworten aus dem Musterbericht der erfundenen Marke Auerfeld.</p>
          <div style="margin-top: 22px; border-top: 2px solid #123A2F">
            {v.fragen.map((x, i) => (
              <div
                key={i}
                style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 40px; padding: 18px 0; border-bottom: 1px solid #D5DDD9"
              >
                <h3 style="flex: 1 1 300px; margin: 0; font-size: 20px; line-height: 1.3; font-weight: 700; text-wrap: balance">{x.q}</h3>
                <p style="flex: 2 1 380px; margin: 0; text-wrap: pretty">{x.a}</p>
                <a href={x.h} style="flex: 0 0 190px; min-height: 32px; white-space: nowrap; font-weight: 600; text-underline-offset: 4px">
                  {x.l}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style="padding: clamp(44px, 5vw, 72px) clamp(16px, 5%, 64px) 0">
        <div style="max-width: 1232px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 44px 72px; align-items: start">
          <div>
            <h2 style="margin: 0; font-size: clamp(27px, 2.6vw, 36px); line-height: 1.12; font-weight: 700; letter-spacing: -0.024em">
              In fünf Schritten zum Urteil
            </h2>
            <ol class="schritte" style="margin: 22px 0 0; padding: 0; list-style: none; display: grid; gap: 20px">
              <li>
                <strong>Kosten je Produkt einmal hinterlegen</strong>
                <span>Herstellungskosten oder Einkaufspreis, dazu Amazon-Gebühren und Versand. Daraus entsteht der Break-even.</span>
              </li>
              <li>
                <strong>Zwei Berichte im Monat herunterladen</strong>
                <span>Einer kommt aus Amazon Ads, einer aus Seller Central.</span>
              </li>
              <li>
                <strong>Dateien ins Browserfenster ziehen</strong>
                <span>Das Tool erkennt Bericht und Zeitraum und zeigt vor dem Speichern, was fehlt.</span>
              </li>
              <li>
                <strong>Einflüsse eintragen</strong>
                <span>Eigene Werbeänderungen ebenso wie leere Lager, neue Preise, Ferien und Aktionstage.</span>
              </li>
              <li>
                <strong>Nach vier Wochen das Urteil lesen</strong>
                <span>Jede Werbeänderung trägt sich, trägt sich nicht oder zeigt keinen klaren Effekt.</span>
              </li>
            </ol>
            <a href="#anleitung" style="display: inline-block; margin-top: 22px; font-weight: 600; text-underline-offset: 4px">
              Alle Klickwege in der Anleitung
            </a>
          </div>
          <div style="padding: clamp(20px, 2.4vw, 32px); border-radius: 6px; background: #E9EFEC">
            <h2 style="margin: 0; font-size: 25px; line-height: 1.18; font-weight: 700; letter-spacing: -0.018em">
              Die Zahlen bleiben im eigenen Haus
            </h2>
            <p style="margin: 12px 0 0; text-wrap: pretty">
              Gerechnet wird auf dem eigenen Rechner. Alle Importe und Einträge liegen in einer Projektdatei, zum Beispiel auf dem Firmenlaufwerk. Es
              gibt kein Benutzerkonto und keinen Server, der mitliest.
            </p>
            <p style="margin: 12px 0 0; text-wrap: pretty">
              Das ganze Tool ist eine einzige HTML-Datei. Sie läuft auf dieser Seite, vom eigenen Rechner oder auf dem eigenen Webserver.
            </p>
            <h3 style="margin: 24px 0 0; font-size: 18px; font-weight: 700">Was vorhanden sein muss</h3>
            <ul style="margin: 8px 0 0; padding-left: 20px; display: grid; gap: 5px">
              <li>Verkauf über Seller Central mit Amazon-Werbung</li>
              <li>Herstellungskosten oder Einkaufspreis je Produkt</li>
              <li>Chrome oder Edge auf einem Rechner</li>
            </ul>
          </div>
        </div>
      </section>

      <section style="padding: clamp(44px, 5vw, 72px) clamp(16px, 5%, 64px) clamp(52px, 6vw, 84px)">
        <div style="max-width: 1232px; margin: 0 auto">
          <h2 style="margin: 0; font-size: clamp(27px, 2.6vw, 36px); line-height: 1.12; font-weight: 700; letter-spacing: -0.024em">
            Das Tool ist kostenlos, Hilfe gibt es dazu
          </h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 28px 48px; margin-top: 24px">
            <div style="border-top: 2px solid #123A2F; padding-top: 14px">
              <h3 style="margin: 0; font-size: 20px; font-weight: 700">Selbst nutzen</h3>
              <p style="margin: 6px 0 0; text-wrap: pretty">
                Kostenlos und ohne Anmeldung. Der Quelltext liegt offen auf{' '}
                <a href="https://github.com/mrcjng/ads-intelligence" style="font-weight: 600; text-underline-offset: 4px">
                  GitHub
                </a>
                , jede Rechnung lässt sich dort nachlesen.
              </p>
            </div>
            <div style="border-top: 2px solid #123A2F; padding-top: 14px">
              <h3 style="margin: 0; font-size: 20px; font-weight: 700">Einrichten lassen</h3>
              <p style="margin: 6px 0 0; text-wrap: pretty">
                Erste Berichte einlesen, Kostentabelle aufbauen, Kampagnen zuordnen. Einmalig, zu einem vorher vereinbarten Preis.
              </p>
            </div>
            <div style="border-top: 2px solid #123A2F; padding-top: 14px">
              <h3 style="margin: 0; font-size: 20px; font-weight: 700">Betreuen lassen</h3>
              <p style="margin: 6px 0 0; text-wrap: pretty">
                Jeden Monat ein zweiter Blick auf Ergebnis und Ursachen. Umfang und Preis richten sich nach dem Aufwand.
              </p>
            </div>
          </div>
          <p style="margin: 26px 0 0">
            Fragen zu Einrichtung oder Betreuung:{' '}
            <a href="mailto:marco@relaunch.org" style="font-weight: 600; text-underline-offset: 4px">
              marco@relaunch.org
            </a>
          </p>
        </div>
      </section>
    </main>
  </>
);

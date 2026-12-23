import { Fragment } from 'preact';

export const Blatt = ({ v }) => (
  <>
    <div
      ref={v.sheetRef}
      class="sheet"
      style="width: 100%; max-width: 794px; min-height: 1123px; margin: 0 auto; box-shadow: 0 4px 24px rgba(18,58,47,.28); display: flex; flex-direction: column; background: #FFFFFF; color: #10261F; font-size: 15px; line-height: 20px"
    >
      {v.sh.any && (
        <div style={`padding: 8px ${v.sh.pad}px 9px; background: #123A2F; color: #FFFFFF`}>
          <div style="font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-size: 21px; line-height: 25px; font-weight: 700">
            {v.sh.banner}
          </div>
          <div style="font-size: 14px; line-height: 19px">{v.sh.bannerSub}</div>
        </div>
      )}
      <div style="background: #F4B8AB; padding-top: 16px">
        <div style={`padding: 0 ${v.sh.pad}px`}>
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 2px 20px; font-size: 14px">
            <span style="display: inline-flex; align-items: center; gap: 9px; font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-weight: 800; font-size: 17px">
              <svg width="26" height="18" viewBox="0 0 34 24" aria-hidden="true">
                <path d="M0 24 L9 9 L14 16 L22 2 L34 24 Z" fill="#123A2F" />
              </svg>
              Ads Intelligence
            </span>
            <span>
              {v.project.name} auf {v.land}, {v.sh.per}
            </span>
          </div>
          <h1 style="margin: 10px 0 0; font-weight: 700; font-size: 27px; line-height: 31px; letter-spacing: -0.024em; text-wrap: balance">
            {v.sh.title}
          </h1>
          <p style="margin: 6px 0 0; text-wrap: pretty">{v.sh.lead}</p>
        </div>
        <div style="margin-top: 8px">
          <div style={v.sh.chart.wrap}>
            <svg style={v.sh.chart.svg} viewBox={v.sh.chart.vb} aria-hidden="true">
              <path d={v.sh.chart.before} fill="#4C7667" />
              <path d={v.sh.chart.now} fill="#123A2F" />
            </svg>
            <span style={v.sh.chart.zero}>0 €</span>
            {v.sh.chart.pins.map((q, i) => (
              <Fragment key={i}>
                <div aria-hidden="true" style={q.p}></div>
                <div aria-hidden="true" style={q.s}>
                  {q.no}
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
      <div style="position: relative; height: 24px; line-height: 24px; font-size: 13px; background: #123A2F; color: #FFFFFF">
        {v.sh.chart.ticks.map((q, i) => (
          <span key={i} style={q.s}>
            {q.t}
          </span>
        ))}
        <span style={`position: absolute; right: ${v.sh.pad}px; white-space: nowrap`}>{v.sh.chart.peak}</span>
      </div>

      <div style={`flex: 1 1 auto; display: flex; flex-direction: column; padding: 12px ${v.sh.pad}px 14px`}>
        <h2 style="margin: 0; font-size: 18px; line-height: 23px; font-weight: 700; letter-spacing: -0.01em">{v.sh.causeHead}</h2>
        {v.sh.causes.map((q, i) => (
          <div
            key={i}
            style="display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; gap: 0 12px; padding: 4px 0 5px; border-bottom: 1px solid #D5DDD9"
          >
            <span style="width: 24px; height: 24px; margin-top: 1px; border-radius: 50%; background: #10261F; color: #FFFFFF; font-size: 14px; line-height: 24px; font-weight: 700; text-align: center">
              {q.no}
            </span>
            <div style="min-width: 0">
              <div style="font-weight: 700">{q.n}</div>
              <div style="font-size: 13px; line-height: 17px; color: #3D524A">{q.s}</div>
            </div>
            <div style={q.vs}>{q.v}</div>
          </div>
        ))}
        {v.sh.noCause && <p style="margin: 6px 0">Kein erfasster Einfluss hatte hier eine messbare Wirkung.</p>}
        {v.sh.hasDiff && (
          <>
            {v.sh.hasRest && (
              <div style="display: flex; justify-content: space-between; gap: 12px; padding: 4px 0 4px 36px">
                <span>{v.sh.restText}</span>
                <span style={v.sh.restS}>{v.sh.rest}</span>
              </div>
            )}
            <div style="display: flex; justify-content: space-between; gap: 12px; padding: 4px 0 0 36px; border-top: 2px solid #123A2F; font-weight: 700">
              <span>{v.sh.sumText}</span>
              <span style={v.sh.diffS}>{v.sh.diff}</span>
            </div>
          </>
        )}
        {v.sh.estimate && <p style="margin: 5px 0 0; font-size: 13px; line-height: 17px; color: #3D524A">{v.sh.estimate}</p>}

        {v.sh.hasWho && (
          <>
            <h2 style="margin: 12px 0 0; font-size: 18px; line-height: 23px; font-weight: 700; letter-spacing: -0.01em">
              Wer mit Werbung was gebracht hat
            </h2>
            <div style="overflow-x: auto">
              <table class="k" style="width: 100%; min-width: 520px">
                <thead>
                  <tr>
                    <th scope="col" style="width: 35%; text-align: left">
                      Verantwortlich
                    </th>
                    <th scope="col" style="width: 15%; text-align: right">
                      Werbekosten
                    </th>
                    <th scope="col" style="width: 19%; text-align: right">
                      Bleibt nach Werbung
                    </th>
                    <th scope="col" style="width: 13%; text-align: right">
                      {v.sh.prevHead}
                    </th>
                    <th scope="col" style="width: 18%; text-align: right">
                      Ohne Markensuche
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {v.sh.who.map((q, i) => (
                    <tr key={i}>
                      <th scope="row" style="text-align: left; font-weight: 600">
                        {q.n} <span style="font-weight: 400; color: #3D524A">{q.sub}</span>
                      </th>
                      <td style="text-align: right">{q.ad}</td>
                      <td style="text-align: right">
                        <span style={q.rs}>{q.res}</span>
                      </td>
                      <td style="text-align: right">{q.prev}</td>
                      <td style="text-align: right">
                        <span style={q.ns}>{q.no}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style="margin: 4px 0 0; font-size: 13px; line-height: 17px; color: #3D524A; text-wrap: pretty">
              Zählt nur Verkäufe über Anzeigen. Wer nach der Marke sucht, hätte oft auch so gekauft, daher die letzte Spalte.
            </p>
          </>
        )}

        {v.sh.chgShow && (
          <h2 style="margin: 12px 0 4px; font-size: 18px; line-height: 23px; font-weight: 700; letter-spacing: -0.01em">
            Was an der Werbung geändert wurde
          </h2>
        )}
        {v.sh.hasChg && (
          <>
            {v.sh.chg.map((q, i) => (
              <div
                key={i}
                style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 12px; padding: 3px 0 4px; border-top: 1px solid #D5DDD9"
              >
                <div style="min-width: 0">
                  <div style="font-weight: 700">{q.t}</div>
                  <div style="font-size: 13px; line-height: 17px; color: #3D524A">{q.s}</div>
                </div>
                <div style="text-align: right; white-space: nowrap">
                  <div style="font-weight: 700">{q.v}</div>
                  <div style="font-size: 13px; line-height: 17px; color: #3D524A">{q.u}</div>
                </div>
              </div>
            ))}
          </>
        )}
        {v.sh.noChg && <p style="margin: 0">In diesem Zeitraum wurde keine Werbeänderung erfasst.</p>}
        {v.sh.chgMore && <p style="margin: 2px 0 0; font-size: 13px; line-height: 17px; color: #3D524A">{v.sh.chgMore}</p>}

        {v.sh.isNow && (
          <div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-top: 12px">
            <h2 style="margin: 0; font-size: 18px; line-height: 23px; font-weight: 700; letter-spacing: -0.01em">Was zu entscheiden ist</h2>
            {v.sh.hasDec && (
              <span
                aria-hidden="true"
                style="display: grid; grid-template-columns: auto 40px 40px; font-size: 13px; font-weight: 600; text-align: center; color: #3D524A"
              >
                <span style={v.sh.decH}>Erwartet</span>
                <span>Ja</span>
                <span>Nein</span>
              </span>
            )}
          </div>
        )}
        {v.sh.dec.map((q, i) => (
          <Fragment key={i}>
            {v.sh.hasDec && (
              <div style={v.sh.decG}>
                <div style="min-width: 0; padding: 2px 0 3px">
                  <div style="font-weight: 700">{q.t}</div>
                  <div style="font-size: 13px; line-height: 17px; color: #3D524A">{q.s}</div>
                </div>
                <div style={v.sh.decE}>
                  <div style="font-weight: 700">{q.v}</div>
                  <div style="font-size: 13px; line-height: 17px; color: #3D524A">{q.u}</div>
                </div>
                <div style="display: grid; grid-template-columns: 40px 40px">
                  <button
                    type="button"
                    onClick={q.yes}
                    aria-pressed={q.isY}
                    aria-label={q.ay}
                    style="display: flex; align-items: center; justify-content: center; height: 41px; padding: 0; border: 0; background: transparent; cursor: pointer; font: inherit"
                  >
                    <span style={q.by}>{q.y}</span>
                  </button>
                  <button
                    type="button"
                    onClick={q.no}
                    aria-pressed={q.isN}
                    aria-label={q.an}
                    style="display: flex; align-items: center; justify-content: center; height: 41px; padding: 0; border: 0; background: transparent; cursor: pointer; font: inherit"
                  >
                    <span style={q.bn}>{q.x}</span>
                  </button>
                </div>
              </div>
            )}
          </Fragment>
        ))}
        {v.sh.noDec && <p style="margin: 6px 0 0">Für diese Auswahl steht keine Entscheidung an.</p>}
        {v.sh.isPast && (
          <p style="margin: 6px 0 0; font-size: 13px; line-height: 17px; color: #3D524A">
            Offene Entscheidungen stehen auf der Seite für den Oktober.
          </p>
        )}

        <div style="margin-top: auto; padding-top: 9px">
          <div style="display: flex; flex-wrap: wrap; gap: 4px 24px; padding-top: 6px; border-top: 2px solid #123A2F">
            {v.sh.kpis.map((q, i) => (
              <div key={i} style="flex: 1 1 200px; min-width: 0">
                <div style="font-weight: 700">
                  {q.t} {q.v}
                </div>
                <div style="font-size: 13px; line-height: 17px; color: #3D524A">{q.s}</div>
              </div>
            ))}
          </div>
          <p style="margin: 5px 0 0; font-size: 12px; line-height: 15px; color: #3D524A; text-wrap: pretty">
            ACOS: Werbekosten geteilt durch Umsatz über Anzeigen. ROAS: umgekehrt. TACOS: Werbekosten geteilt durch gesamten Umsatz. {v.sh.foot}
          </p>
        </div>
      </div>
    </div>
  </>
);

export const Rahmen = ({ v }) => (
  <>
    <section
      class="rahmen"
      aria-label="Einseiter für die Geschäftsführung"
      style="background: #DCE5E1; color: #10261F; padding: 20px clamp(0px, 3%, 40px) 56px"
    >
      <div
        class="nur-schirm"
        style="max-width: 794px; margin: 0 auto 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 24px; padding: 0 12px"
      >
        <div style="flex: 1 1 360px; font-size: 15px">
          <strong style="display: block; font-size: 17px">Eine Seite für die Geschäftsführung</strong>Zeitraum und Filter oben bestimmen den Inhalt.
          Ohne Filter gilt das ganze Konto.
        </div>
        <button
          type="button"
          onClick={v.print}
          style="min-height: 44px; padding: 0 18px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer"
        >
          Drucken oder als PDF sichern
        </button>
        {v.repHint && (
          <div style="flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; font-size: 15px">
            <span>Die Filter aus dem Bericht sind hier ausgeschaltet: {v.repText}.</span>
            <button
              type="button"
              onClick={v.take}
              style="min-height: 44px; padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
            >
              Übernehmen
            </button>
          </div>
        )}
        {v.any && (
          <div style="flex: 1 1 100%">
            <button
              type="button"
              onClick={v.reset}
              style="min-height: 44px; padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-size: 15px; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
            >
              Ganzes Konto zeigen
            </button>
          </div>
        )}
      </div>
      <Blatt v={v} />
    </section>
  </>
);

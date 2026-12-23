import { Fragment } from 'preact';

export const Urteile = ({ v }) => (
  <>
    <section id="urteile" style="padding: 36px clamp(16px, 5%, 64px) 80px">
      <div style="max-width: 1232px; margin: 0 auto">
        <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px 40px">
          <div style="flex: 1 1 520px">
            <h1 style="margin: 0; font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.12; letter-spacing: -0.024em">Urteile</h1>
            <p style="margin: 8px 0 0; max-width: 42em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty">
              {v.logHead}
            </p>
          </div>
          <button
            type="button"
            onClick={v.openAd}
            style="min-height: 44px; padding: 0 18px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer"
          >
            Werbeänderung eintragen
          </button>
        </div>
        <p style="margin: 12px 0 0; max-width: 48em; text-wrap: pretty">
          Ein Urteil bekommen nur Werbeänderungen. Die anderen Einflüsse erklären das Ergebnis. Kurze davon werden herausgerechnet, damit sie das
          Urteil nicht verfälschen. Verglichen werden 14 Tage vorher und nachher für das ganze Produkt, hochgerechnet auf einen Monat. Klar ist ein
          Urteil erst, wenn die Wirkung größer ist als die normale Schwankung.
        </p>

        {!v.hasLog && !v.hasBef && (
          <p style="margin: 28px 0 0; padding: 16px 18px; border-radius: 6px; background: #E9EFEC; max-width: 46em">
            Noch keine Werbeänderung eingetragen. Ein Eintrag braucht Datum, Kampagne und was geändert wurde. Auch zurückliegende Änderungen lassen
            sich eintragen, solange Tageswerte davor und danach vorliegen.
          </p>
        )}
        {v.hasLog && (
          <>
            <h2 style="margin: 32px 0 0; font-weight: 700; font-size: 25px; line-height: 1.18; letter-spacing: -0.018em">{v.logT}</h2>
            <div style="overflow-x: auto; margin-top: 6px">
              <table class="t" style="width: 100%; min-width: 960px; font-size: 16px; line-height: 22px">
                <thead>
                  <tr>
                    <th scope="col" style="width: 11%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Datum
                    </th>
                    <th scope="col" style="width: 35%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Werbeänderung
                    </th>
                    <th scope="col" style="width: 13%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Werbung pro Tag
                    </th>
                    <th scope="col" style="width: 11%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      ACOS
                    </th>
                    <th scope="col" style="width: 9%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Grenz-ACOS
                    </th>
                    <th scope="col" style="width: 9%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Pro Monat
                    </th>
                    <th scope="col" style="width: 12%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Urteil
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {v.log.map((x, i) => (
                    <tr key={i}>
                      <td style="text-align: left; white-space: nowrap">{x.d}</td>
                      <th scope="row" style="text-align: left; font-weight: 400">
                        <button
                          type="button"
                          onClick={x.go}
                          style="padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-weight: 700; text-align: left; cursor: pointer"
                        >
                          {x.t}
                        </button>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.s}</span>
                        <span style="display: block; margin-top: 2px; font-size: 15px; line-height: 20px">{x.why}</span>
                      </th>
                      <td style="text-align: right; white-space: nowrap">
                        {x.adB}
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">vorher {x.adA}</span>
                      </td>
                      <td style="text-align: right; white-space: nowrap">
                        <span style={x.acS}>{x.acB}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.acA}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.be}</span>
                      </td>
                      <td style="text-align: right">{x.mg}</td>
                      <td style="text-align: right; white-space: nowrap">
                        <span style={x.effS}>{x.eff}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.nz}</span>
                      </td>
                      <td style="text-align: right">
                        <span style={x.vS}>{x.v}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.vs}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {v.hasBef && (
          <>
            <h2 style="margin: 44px 0 0; font-weight: 700; font-size: 25px; line-height: 1.18; letter-spacing: -0.018em">Davor</h2>
            <div style="overflow-x: auto; margin-top: 6px">
              <table class="t" style="width: 100%; min-width: 960px; font-size: 16px; line-height: 22px">
                <thead>
                  <tr>
                    <th scope="col" style="width: 11%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Datum
                    </th>
                    <th scope="col" style="width: 35%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Werbeänderung
                    </th>
                    <th scope="col" style="width: 13%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Werbung pro Tag
                    </th>
                    <th scope="col" style="width: 11%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      ACOS
                    </th>
                    <th scope="col" style="width: 9%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Grenz-ACOS
                    </th>
                    <th scope="col" style="width: 9%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Pro Monat
                    </th>
                    <th scope="col" style="width: 12%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Urteil
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {v.logBef.map((x, i) => (
                    <tr key={i}>
                      <td style="text-align: left; white-space: nowrap">{x.d}</td>
                      <th scope="row" style="text-align: left; font-weight: 400">
                        <button
                          type="button"
                          onClick={x.go}
                          style="padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-weight: 700; text-align: left; cursor: pointer"
                        >
                          {x.t}
                        </button>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.s}</span>
                        <span style="display: block; margin-top: 2px; font-size: 15px; line-height: 20px">{x.why}</span>
                      </th>
                      <td style="text-align: right; white-space: nowrap">
                        {x.adB}
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">vorher {x.adA}</span>
                      </td>
                      <td style="text-align: right; white-space: nowrap">
                        <span style={x.acS}>{x.acB}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.acA}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.be}</span>
                      </td>
                      <td style="text-align: right">{x.mg}</td>
                      <td style="text-align: right; white-space: nowrap">
                        <span style={x.effS}>{x.eff}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.nz}</span>
                      </td>
                      <td style="text-align: right">
                        <span style={x.vS}>{x.v}</span>
                        <span style="display: block; font-size: 13px; line-height: 17px; color: #51635C">{x.vs}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <h2 style="margin: 44px 0 0; font-weight: 700; font-size: 25px; line-height: 1.18; letter-spacing: -0.018em">Als Nächstes</h2>
        <p style="margin: 6px 0 0; font-size: 19px; line-height: 1.3; font-weight: 600">{v.dlHead}</p>
        <p style="margin: 6px 0 0; max-width: 48em">Was umgesetzt wird, ist danach selbst eine Werbeänderung und bekommt hier sein Urteil.</p>
        <div style="margin-top: 18px; border-top: 2px solid #123A2F">
          {v.dl.map((x, i) => (
            <div
              key={i}
              style="display: flex; flex-wrap: wrap; gap: 12px 40px; align-items: center; padding: 20px 0; border-bottom: 1px solid #D5DDD9"
            >
              <div style="flex: 1 1 420px; min-width: 0">
                <h3 style="margin: 0; font-size: 20px; font-weight: 700; line-height: 1.3">{x.t}</h3>
                <p style="margin: 4px 0 0; color: #51635C">{x.s}</p>
              </div>
              {x.open && (
                <div style="display: flex; gap: 10px">
                  <button
                    type="button"
                    onClick={x.act || x.yes}
                    style="min-height: 44px; padding: 0 20px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-weight: 600; cursor: pointer"
                  >
                    {x.act ? x.actT : 'Umsetzen'}
                  </button>
                  <button
                    type="button"
                    onClick={x.no}
                    style="min-height: 44px; padding: 0 20px; border: 1.5px solid #123A2F; border-radius: 4px; background: transparent; color: #123A2F; font: inherit; font-weight: 600; cursor: pointer"
                  >
                    Verwerfen
                  </button>
                </div>
              )}
              {x.done && (
                <div style="display: flex; align-items: center; gap: 18px">
                  <strong>{x.text}</strong>
                  <button
                    type="button"
                    onClick={x.undo}
                    style="min-height: 44px; padding: 0; border: 0; background: transparent; color: #123A2F; font: inherit; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
                  >
                    Zurücknehmen
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
);

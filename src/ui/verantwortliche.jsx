import { Fragment } from 'preact';

export const Verantwortliche = ({ v }) => (
  <>
    <section id="verantwortliche" style="padding: 36px clamp(16px, 5%, 64px) 80px">
      <div style="max-width: 1232px; margin: 0 auto">
        <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px 40px">
          <div style="flex: 1 1 520px">
            <h1 style="margin: 0; font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.12; letter-spacing: -0.024em">
              Verantwortliche
            </h1>
            <p style="margin: 8px 0 0; max-width: 42em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty">
              {v.respHead}.
            </p>
          </div>
          <button
            type="button"
            onClick={v.toggleEdit}
            aria-expanded={v.edit}
            style="min-height: 44px; padding: 0 18px; border: 1.5px solid #123A2F; border-radius: 4px; background: #FFFFFF; color: #123A2F; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer"
          >
            {v.editLabel}
          </button>
        </div>
        <p style="margin: 12px 0 0; max-width: 48em; text-wrap: pretty">
          Deckungsbeitrag aus Verkäufen über Anzeigen, minus Werbekosten. Honorare und Softwaregebühren sind nicht abgezogen. Wer nach der eigenen
          Marke sucht, hätte oft auch ohne Anzeige gekauft, deshalb steht der Markenname getrennt.
        </p>

        {v.edit && (
          <div style="margin-top: 26px; padding: 22px clamp(14px, 2vw, 24px); border-radius: 6px; background: #E9EFEC">
            <h3 style="margin: 0; font-size: 20px; font-weight: 700">Wer steuert Werbung?</h3>
            <p style="margin: 4px 0 0; max-width: 46em; font-size: 16px; color: #3D524A">
              Die Kategorien sind Vorschläge. Umbenennen, löschen und neue anlegen wirkt sofort im ganzen Bericht, auch auf Filter und Urteile.
            </p>
            <div style="display: grid; gap: 10px; margin-top: 16px">
              {v.cats.map((x, i) => (
                <div
                  key={i}
                  style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px 12px; padding-bottom: 10px; border-bottom: 1px solid #C5D0CB"
                >
                  <div style="flex: 1 1 200px; min-width: 0">
                    <label for={x.idA} style="display: block; font-size: 14px; font-weight: 600">
                      Kategorie
                    </label>
                    <input
                      id={x.idA}
                      type="text"
                      value={x.cat}
                      onInput={x.onCat}
                      style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                    />
                  </div>
                  <div style="flex: 1 1 200px; min-width: 0">
                    <label for={x.idB} style="display: block; font-size: 14px; font-weight: 600">
                      Name (freiwillig)
                    </label>
                    <input
                      id={x.idB}
                      type="text"
                      value={x.name}
                      onInput={x.onName}
                      style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                    />
                  </div>
                  <div style="flex: 0 0 120px; min-height: 44px; display: flex; align-items: center; font-size: 15px">{x.count}</div>
                  <button
                    type="button"
                    onClick={x.del}
                    aria-label={x.aria}
                    style="min-height: 44px; padding: 0 12px; border: 0; background: transparent; color: #A8341C; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
                  >
                    Löschen
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={v.addCat}
              style="margin-top: 14px; min-height: 44px; padding: 0 18px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer"
            >
              Kategorie anlegen
            </button>
            <h3 style="margin: 26px 0 0; font-size: 18px; font-weight: 700">Viele Kampagnen auf einmal zuordnen</h3>
            <form onSubmit={v.applyRule} style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 12px; margin-top: 8px">
              <div style="flex: 1 1 240px">
                <label for="regel" style="display: block; font-size: 14px; font-weight: 600">
                  Name enthält
                </label>
                <input
                  id="regel"
                  type="text"
                  value={v.rule}
                  onInput={v.onRule}
                  autocomplete="off"
                  placeholder="Zum Beispiel: AG1 |"
                  style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                />
              </div>
              <div style="flex: 0 1 220px">
                <label for="regel-kat" style="display: block; font-size: 14px; font-weight: 600">
                  Kategorie
                </label>
                <select
                  id="regel-kat"
                  value={v.ruleCat}
                  onChange={v.onRuleCat}
                  style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                >
                  {v.ruleOpts.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.cat}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                style="min-height: 44px; padding: 0 18px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer"
              >
                Zuordnen
              </button>
              <span aria-live="polite" style="min-height: 44px; display: flex; align-items: center; font-size: 15px">
                {v.ruleHits}
              </span>
            </form>
            <h3 style="margin: 26px 0 0; font-size: 18px; font-weight: 700">Einzelne Kampagnen</h3>
            <p style="margin: 4px 0 0; max-width: 46em; font-size: 16px; color: #3D524A">
              Das Häkchen „Marke“ kennzeichnet Kampagnen auf den eigenen Markennamen.
            </p>
            <label for="kamp-suche" style="display: block; margin-top: 10px; font-size: 14px; font-weight: 600">
              Kampagne suchen
            </label>
            <input
              id="kamp-suche"
              type="search"
              value={v.find}
              onInput={v.onFind}
              autocomplete="off"
              style="width: 100%; max-width: 420px; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
            />
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(460px, 100%), 1fr)); gap: 8px 36px; margin-top: 12px">
              {v.assign.map((z) => (
                <div key={z.n} style="display: grid; grid-template-columns: minmax(0, 1fr) 170px auto; align-items: center; gap: 12px">
                  <label for={z.id} style="font-size: 15px; line-height: 1.35; overflow-wrap: anywhere">
                    {z.n}
                  </label>
                  <select
                    id={z.id}
                    value={z.v}
                    onChange={z.set}
                    style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                  >
                    {v.catOpts.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.cat}
                      </option>
                    ))}
                  </select>
                  <label for={z.idB} style="display: inline-flex; align-items: center; gap: 7px; min-height: 44px; font-size: 15px; cursor: pointer">
                    <input
                      id={z.idB}
                      type="checkbox"
                      checked={z.brand}
                      onChange={z.onBrand}
                      style="width: 20px; height: 20px; margin: 0; accent-color: #123A2F"
                    />
                    Marke
                  </label>
                </div>
              ))}
            </div>
            {v.assignMore && <p style="margin: 12px 0 0; font-size: 15px">{v.assignMore}</p>}
          </div>
        )}

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 44px 56px; margin-top: 36px">
          {v.cards.map((x, i) => (
            <div key={i} style="min-width: 0">
              <h3 style="margin: 0; font-size: 20px; font-weight: 700; line-height: 1.3">
                {x.cat}
                {x.hasName && <span style="display: block; font-size: 15px; font-weight: 400; color: #51635C">{x.name}</span>}
              </h3>
              <div style="margin-top: 6px">
                <span style={x.resS}>{x.res}</span>
              </div>
              <div style="font-size: 15px; color: #51635C">{x.prev}</div>
              <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 12px; padding-top: 10px; border-top: 1px solid #C5D0CB; font-size: 15px; line-height: 1.4">
                <div>
                  <div>Kosten</div>
                  <strong>{x.ad}</strong>
                  <div style="font-size: 13px; color: #51635C">{x.share} Anteil</div>
                </div>
                <div>
                  <div>ACOS</div>
                  <span style={x.acosS}>{x.acos}</span>
                  <div style="font-size: 13px; color: #51635C">{x.acosP}</div>
                  <div style="font-size: 13px; color: #51635C">Break-even {x.be}</div>
                </div>
                <div>
                  <div>ROAS</div>
                  <strong>{x.roas}</strong>
                  <div style="font-size: 13px; color: #51635C">{x.roasP}</div>
                </div>
              </div>
              <div style="display: grid; gap: 10px; margin-top: 14px; font-size: 15px">
                <div>
                  <div style="display: flex; justify-content: space-between; gap: 12px">
                    <span>Über den Markennamen</span>
                    <strong>{x.brT}</strong>
                  </div>
                  <div style={x.brB}></div>
                </div>
                <div>
                  <div style="display: flex; justify-content: space-between; gap: 12px">
                    <span>Ohne Markennamen</span>
                    <span style={x.noS}>{x.noT}</span>
                  </div>
                  <div style={x.noB}></div>
                </div>
              </div>
              <div style="margin-top: 14px; font-size: 15px">
                <strong>Werbeänderungen im Zeitraum</strong>
                {x.noCh && <div>Keine erfasst</div>}
                {x.ch.map((h, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={h.go}
                    style="display: block; min-height: 32px; padding: 4px 0; border: 0; background: transparent; color: #10261F; font: inherit; text-align: left; text-decoration: underline; text-decoration-color: #C5D0CB; text-underline-offset: 4px; cursor: pointer"
                  >
                    {h.t}
                    {h.v}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {v.clash && (
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(440px, 100%), 1fr)); gap: 24px 72px; margin-top: 56px; padding-top: 32px; border-top: 1px solid #C5D0CB; align-items: start">
            <div>
              <h2 style="margin: 0; font-weight: 700; font-size: 25px; line-height: 1.18; letter-spacing: -0.018em">Doppelte Suchbegriffe</h2>
              <p style="margin: 6px 0 0; font-size: 19px; line-height: 1.3; font-weight: 600; text-wrap: pretty">{v.kwHead}.</p>
              <p style="margin: 12px 0 0; text-wrap: pretty">
                Sie werben dort für dasselbe Produkt. Übernimmt eine Seite diese Begriffe allein und bleiben die Verkäufe gleich, spart das rund{' '}
                {v.kwSum} im Monat.
              </p>
              <p style="margin: 12px 0 0; font-size: 16px">
                Grundlage sind ganze Monate aus dem Bericht „Targeting“. {v.kwMore} {v.kwInner}
              </p>
            </div>
            <div style="overflow-x: auto">
              <table class="t n" style="width: 100%; min-width: 340px; font-size: 16px">
                <thead>
                  <tr>
                    <th scope="col" style="text-align: left; font-size: 14px; font-weight: 600">
                      Kosten im Zeitraum
                    </th>
                    {v.kwCols.map((t) => (
                      <th key={t} scope="col" style="text-align: right; font-size: 14px; font-weight: 600">
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {v.kw.map((w) => (
                    <tr key={w.t}>
                      <th scope="row" style="text-align: left; font-weight: 400">
                        {w.t}
                      </th>
                      {w.c.map((c, k) => (
                        <td key={k} style="text-align: right; white-space: nowrap">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  </>
);

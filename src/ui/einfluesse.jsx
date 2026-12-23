import { Fragment } from 'preact';

export const Einfluesse = ({ v }) => (
  <>
    <section id="einfluesse" style="padding: 36px clamp(16px, 5%, 64px) 80px">
      <div style="max-width: 1232px; margin: 0 auto">
        <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px 40px">
          <div style="flex: 1 1 520px">
            <h1 style="margin: 0; font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.12; letter-spacing: -0.024em">Einflüsse</h1>
            <p style="margin: 8px 0 0; max-width: 42em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty">
              {v.B.head}.
            </p>
          </div>
          {v.noIform && (
            <button
              type="button"
              onClick={v.openInf}
              style="min-height: 44px; padding: 0 18px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer"
            >
              Einfluss eintragen
            </button>
          )}
        </div>
        <p style="margin: 12px 0 0; max-width: 48em; text-wrap: pretty">{v.B.lead}</p>
        {v.iform && (
          <form onSubmit={v.saveInf} style="margin-top: 24px; padding: 20px clamp(14px, 2vw, 24px); border-radius: 6px; background: #E9EFEC">
            <h2 style="margin: 0; font-size: 20px; font-weight: 700">{v.formT}</h2>
            <p style="margin: 4px 0 0; max-width: 46em; font-size: 16px; color: #3D524A">
              Alles, was das Ergebnis bewegt hat. Kein Export verrät, wer wann warum etwas geändert hat oder was dazwischenkam.
            </p>
            <fieldset style="min-width: 0; margin: 14px 0 0; padding: 0; border: 0">
              <legend style="padding: 0; display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">Art des Einflusses</legend>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 10px">
                {v.arten.map((x, i) => (
                  <label key={i} style={x.s}>
                    <input
                      type="radio"
                      name="art"
                      value={x.id}
                      checked={x.on}
                      onChange={x.pick}
                      style="width: 20px; height: 20px; margin: 2px 0 0; accent-color: #123A2F"
                    />
                    <span style="min-width: 0">
                      <span style="display: block; font-size: 16px; font-weight: 700; line-height: 24px">{x.n}</span>
                      <span style="display: block; font-size: 14px; line-height: 19px; color: #51635C">{x.d}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div style="display: flex; flex-wrap: wrap; gap: 14px 16px; margin-top: 16px">
              {v.isAd && (
                <>
                  <div style="flex: 0 1 180px">
                    <label for="i-tag" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">
                      Datum
                    </label>
                    <input
                      id="i-tag"
                      type="date"
                      min={v.adMin}
                      max={v.dMax}
                      value={v.fD}
                      onInput={v.onFD}
                      style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                    />
                  </div>
                  <div style="flex: 1 1 320px">
                    <label for="i-kamp" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">
                      Kampagne
                    </label>
                    <select
                      id="i-kamp"
                      value={v.fC}
                      onChange={v.onFC}
                      style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                    >
                      {v.campOpts.map((y, i) => (
                        <option key={i} value={y.id}>
                          {y.n}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              {v.notAd && (
                <>
                  <div style="flex: 0 1 180px">
                    <label for="i-von" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">
                      Erster Tag
                    </label>
                    <input
                      id="i-von"
                      type="date"
                      min={v.dMin}
                      max={v.dMax}
                      value={v.iA}
                      onInput={v.onIA}
                      style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                    />
                  </div>
                  <div style="flex: 0 1 180px">
                    <label for="i-bis" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">
                      Letzter Tag
                    </label>
                    <input
                      id="i-bis"
                      type="date"
                      min={v.dMin}
                      max={v.dMax}
                      value={v.iB}
                      onInput={v.onIB}
                      style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                    />
                  </div>
                  <fieldset style="flex: 1 1 420px; min-width: 0; margin: 0; padding: 0; border: 0">
                    <legend style="padding: 0; display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">Betroffene Produkte</legend>
                    <div style="display: flex; flex-wrap: wrap; gap: 0 22px">
                      {v.iProds.map((x, i) => (
                        <label
                          key={i}
                          style="display: inline-flex; align-items: center; gap: 9px; min-height: 44px; font-size: 16px; cursor: pointer"
                        >
                          <input
                            type="checkbox"
                            checked={x.on}
                            onChange={x.toggle}
                            style="width: 20px; height: 20px; margin: 0; accent-color: #123A2F"
                          />
                          {x.n}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}
              <div style="flex: 1 1 100%; height: 0; margin-top: -14px"></div>
              <div style="flex: 1 1 320px">
                <label for="i-was" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">
                  {v.whatL}
                </label>
                <input
                  id="i-was"
                  type="text"
                  value={v.iW}
                  onInput={v.onIW}
                  autocomplete="off"
                  placeholder={v.whatP}
                  style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                />
              </div>
              <div style="flex: 1 1 320px">
                <label for="i-warum" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 3px">
                  {v.whyL}
                </label>
                <input
                  id="i-warum"
                  type="text"
                  value={v.iY}
                  onInput={v.onIY}
                  autocomplete="off"
                  style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                />
              </div>
            </div>
            <p role="alert" style="margin: 10px 0 0; min-height: 22px; font-size: 15px; font-weight: 600; color: #A8341C">
              {v.iErr}
            </p>
            <div style="display: flex; gap: 10px; margin-top: 4px">
              <button
                type="submit"
                style="min-height: 44px; padding: 0 20px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-weight: 600; cursor: pointer"
              >
                Speichern
              </button>
              <button
                type="button"
                onClick={v.closeInf}
                style="min-height: 44px; padding: 0 20px; border: 1.5px solid #123A2F; border-radius: 4px; background: transparent; color: #123A2F; font: inherit; font-weight: 600; cursor: pointer"
              >
                Abbrechen
              </button>
              {v.editing && (
                <button
                  type="button"
                  onClick={v.dropEv}
                  style="min-height: 44px; margin-left: auto; padding: 0 8px; border: 0; background: transparent; color: #A8341C; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
                >
                  Eintrag löschen
                </button>
              )}
            </div>
          </form>
        )}
        {v.B.camp && <p style="margin: 8px 0 0; font-weight: 600">Einflüsse gelten immer für ganze Produkte. Kampagnenfilter wirken hier nicht.</p>}
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(440px, 100%), 1fr)); gap: 44px 72px; margin-top: 36px">
          {v.B.groups.map((g, i) => (
            <div key={i}>
              <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 10px; border-bottom: 2px solid #123A2F">
                <h3 style="margin: 0; display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 700">
                  <span aria-hidden="true" style={g.dot}></span>
                  {g.t}
                </h3>
                <strong style="font-size: 20px">{g.sum}</strong>
              </div>
              {g.rows.map((r, i) => (
                <div key={i} style="padding-top: 13px">
                  {r.link && (
                    <button
                      type="button"
                      class="row"
                      onClick={r.go}
                      style="display: flex; justify-content: space-between; gap: 16px; width: 100%; min-height: 26px; padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; text-align: left; cursor: pointer"
                    >
                      <span class="lab">{r.t}</span>
                      <span style="white-space: nowrap">{r.v}</span>
                    </button>
                  )}
                  {r.plain && (
                    <div style="display: flex; justify-content: space-between; gap: 16px">
                      <span>{r.t}</span>
                      <span style="white-space: nowrap">{r.v}</span>
                    </div>
                  )}
                  <div aria-hidden="true" style="position: relative; height: 12px; margin-top: 5px">
                    <span style="position: absolute; left: 50%; top: -5px; width: 1px; height: 22px; background: #8A9B94"></span>
                    <span style={r.bar}></span>
                  </div>
                </div>
              ))}
              <p style="margin: 14px 0 0; font-size: 15px; color: #51635C">{g.note}</p>
            </div>
          ))}
        </div>
        {v.hasInf && (
          <>
            <h2 style="margin: 48px 0 0; font-weight: 700; font-size: 25px; line-height: 1.18; letter-spacing: -0.018em">{v.infT}</h2>
            <div style="overflow-x: auto; margin-top: 6px">
              <table class="t" style="width: 100%; min-width: 900px; font-size: 16px; line-height: 22px">
                <thead>
                  <tr>
                    <th scope="col" style="width: 15%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Zeitraum
                    </th>
                    <th scope="col" style="width: 36%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Einfluss
                    </th>
                    <th scope="col" style="width: 18%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Art
                    </th>
                    <th scope="col" style="width: 17%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                      Betrifft
                    </th>
                    <th scope="col" style="width: 14%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                      Wirkung im Zeitraum
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {v.inf.map((x, i) => (
                    <tr key={i}>
                      <td style="text-align: left">{x.d}</td>
                      <th scope="row" style="text-align: left; font-weight: 400">
                        <button
                          type="button"
                          onClick={x.go}
                          style="padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-weight: 700; text-align: left; cursor: pointer"
                        >
                          {x.t}
                        </button>
                        <span style="display: block; margin-top: 2px; font-size: 15px; line-height: 20px">{x.why}</span>
                        <button
                          type="button"
                          onClick={x.edit}
                          style="min-height: 32px; padding: 0; border: 0; background: transparent; color: #123A2F; font: inherit; font-size: 14px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
                        >
                          Bearbeiten
                        </button>
                      </th>
                      <td style="text-align: left">
                        <span style="display: flex; gap: 9px">
                          <span aria-hidden="true" style={x.dot}></span>
                          {x.k}
                        </span>
                      </td>
                      <td style="text-align: left">{x.ps}</td>
                      <td style="text-align: right">
                        <span style={x.vS}>{x.v}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  </>
);

import { Fragment } from 'preact';

export const Kopf = ({ v }) => (
  <>
    <header style="background: #F4B8AB; padding: 18px clamp(16px, 5%, 64px) 10px">
      <div style="max-width: 1232px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 28px">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px 18px">
          <a
            href="#start"
            aria-label="Ads Intelligence, zur Startseite"
            style="display: flex; min-height: 44px; color: #10261F; text-decoration: none; align-items: center; gap: 12px; font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-weight: 800; font-size: 22px"
          >
            <svg width="34" height="24" viewBox="0 0 34 24" aria-hidden="true">
              <path d="M0 24 L9 9 L14 16 L22 2 L34 24 Z" fill="#123A2F" />
            </svg>
            Ads Intelligence
          </a>
        </div>
        {v.isReport && (
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; font-size: 15px">
            <nav aria-label="Abschnitte" style="display: flex; flex-wrap: wrap; gap: 0 18px; margin-right: 10px">
              {v.tabs.map((b, i) => (
                <button key={i} type="button" onClick={b.go} aria-current={b.cur} style={b.s}>
                  {b.t}
                </button>
              ))}
            </nav>
            <a
              href="#anleitung"
              style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 1.5px solid #123A2F; border-radius: 4px; box-sizing: border-box; color: #10261F; font-weight: 700; text-decoration: none"
            >
              Anleitung
            </a>
            <button
              type="button"
              onClick={v.openPage}
              style="min-height: 44px; padding: 0 14px; border: 1.5px solid #123A2F; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-weight: 700; cursor: pointer"
            >
              Einseiter
            </button>
            <button
              type="button"
              onClick={v.openChat}
              style="min-height: 44px; padding: 0 14px; border: 0; border-radius: 4px; background: #3B47A8; color: #FFFFFF; font: inherit; font-weight: 700; cursor: pointer"
            >
              Chat
            </button>
          </div>
        )}
        {v.isPage && (
          <button
            type="button"
            onClick={v.closePage}
            style="min-height: 44px; padding: 0 16px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer"
          >
            Zurück zum Bericht
          </button>
        )}
      </div>
    </header>
  </>
);

export const Leiste = ({ v }) => (
  <>
    <div class="leiste" style={v.barStyle}>
      <div style="max-width: 1232px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px">
        <div role="group" aria-label="Zeitraum" style="display: inline-flex; border: 1.5px solid #123A2F; border-radius: 4px; overflow: hidden">
          <button type="button" onClick={v.setM} aria-pressed={v.mMonat} style={v.segM}>
            Monat
          </button>
          <button type="button" onClick={v.setG} aria-pressed={v.isG} style={v.segG}>
            Gesamt
          </button>
          <button type="button" onClick={v.setF} aria-pressed={v.mFrei} style={v.segF}>
            Frei
          </button>
        </div>
        {v.mMonat && (
          <div style="display: inline-flex; align-items: center">
            <button type="button" onClick={v.prevM} disabled={v.noPrev} aria-label="Voriger Monat" style={v.pmS}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M12.5 4 L6.5 10 L12.5 16" fill="none" stroke="currentColor" stroke-width="2.4" />
              </svg>
            </button>
            <label for="monat" style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)">
              Monat wählen
            </label>
            <select
              id="monat"
              value={v.monthV}
              onChange={v.onMonth}
              style="min-height: 44px; border: 0; background: transparent; color: #10261F; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; padding: 0 4px"
            >
              {v.months.map((m) => (
                <option key={m.v} value={m.v}>
                  {m.t}
                </option>
              ))}
            </select>
            <button type="button" onClick={v.nextM} disabled={v.noNext} aria-label="Nächster Monat" style={v.nmS}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M7.5 4 L13.5 10 L7.5 16" fill="none" stroke="currentColor" stroke-width="2.4" />
              </svg>
            </button>
          </div>
        )}
        {v.mFrei && (
          <div style="display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 15px">
            <label for="von" style="font-weight: 600">
              Von
            </label>
            <input
              id="von"
              type="date"
              min={v.dMin}
              max={v.dMax}
              value={v.from}
              onInput={v.setFrom}
              style="min-height: 44px; box-sizing: border-box; padding: 0 8px; border: 1.5px solid rgba(18,58,47,.4); border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
            />
            <label for="bis" style="font-weight: 600">
              bis
            </label>
            <input
              id="bis"
              type="date"
              min={v.dMin}
              max={v.dMax}
              value={v.to}
              onInput={v.setTo}
              style="min-height: 44px; box-sizing: border-box; padding: 0 8px; border: 1.5px solid rgba(18,58,47,.4); border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
            />
          </div>
        )}
        <div role="group" aria-label="Filter" style={`display: flex; flex-wrap: wrap; gap: 8px; margin-left: ${v.fMargin}`}>
          {v.filters.map((f, i) => (
            <div key={i} style="position: relative">
              <button type="button" onClick={f.toggle} aria-expanded={f.open} style={f.s}>
                <span style="text-align: left">
                  <span style="display: block; font-size: 13px; line-height: 16px">{f.t}</span>
                  <span style="display: block; font-weight: 700; line-height: 19px; white-space: nowrap">{f.v}</span>
                </span>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 4 L6 8.5 L10 4" fill="none" stroke="currentColor" stroke-width="2" />
                </svg>
              </button>
              {f.open && (
                <div role="group" aria-label={f.t} style={f.pop}>
                  {f.hasSearch && (
                    <>
                      <label for="suche" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 4px">
                        Name oder ASIN
                      </label>
                      <input
                        id="suche"
                        type="search"
                        value={v.search}
                        onInput={v.onSearch}
                        autocomplete="off"
                        style="width: 100%; box-sizing: border-box; min-height: 44px; padding: 0 10px; margin-bottom: 8px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
                      />
                    </>
                  )}
                  {f.items.map((o, i) => (
                    <label key={i} class="opt" style={o.s}>
                      <input
                        type="checkbox"
                        checked={o.on}
                        disabled={o.off}
                        onChange={o.toggle}
                        style="width: 20px; height: 20px; margin: 2px 0 0; accent-color: #123A2F"
                      />
                      <span style="min-width: 0">
                        <span style="display: block; font-size: 16px; font-weight: 600; line-height: 1.35">{o.n}</span>
                        <span style="display: block; font-size: 14px; line-height: 1.35; color: #51635C">{o.d}</span>
                      </span>
                    </label>
                  ))}
                  {f.none && <p style="margin: 8px; font-size: 15px">Kein Produkt mit diesem Namen oder dieser ASIN.</p>}
                  <div style="position: sticky; bottom: -12px; display: flex; justify-content: space-between; gap: 10px; margin: 8px -12px -12px; padding: 8px 12px 12px; border-top: 1px solid #D5DDD9; background: #FFFFFF">
                    <button
                      type="button"
                      onClick={f.clear}
                      style="min-height: 44px; padding: 0 8px; border: 0; background: transparent; color: #123A2F; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
                    >
                      Alle anzeigen
                    </button>
                    <button
                      type="button"
                      onClick={v.closePop}
                      style="min-height: 44px; padding: 0 18px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer"
                    >
                      Fertig
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  </>
);

const PUNKT = (on) =>
  `display: inline-flex; align-items: center; min-height: 44px; box-sizing: border-box; border-top: 3px solid transparent; border-bottom: 3px solid ${on ? '#123A2F' : 'transparent'}; color: #10261F; font-weight: ${on ? 700 : 500}; text-decoration: none`;

// Kopf für Startseite und Anleitung
export const SeitenKopf = ({ on, own }) => (
  <header style={`background: #F4B8AB; padding: 18px clamp(16px, 5%, 64px) 10px${on === 'anleitung' ? '; border-bottom: 1.5px solid #123A2F' : ''}`}>
    <div style="max-width: 1232px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 28px">
      <a
        href="#start"
        aria-label="Ads Intelligence, zur Startseite"
        style="display: flex; align-items: center; gap: 12px; min-height: 44px; font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-weight: 800; font-size: 22px; color: #10261F; text-decoration: none"
      >
        <svg width="34" height="24" viewBox="0 0 34 24" aria-hidden="true">
          <path d="M0 24 L9 9 L14 16 L22 2 L34 24 Z" fill="#123A2F" />
        </svg>
        Ads Intelligence
      </a>
      <nav aria-label="Seiten" style="display: flex; flex-wrap: wrap; gap: 0 24px; font-size: 16px">
        <a href="#start" aria-current={on === 'start' ? 'page' : undefined} style={PUNKT(on === 'start')}>
          Startseite
        </a>
        {own && (
          <a href="#projekt" style={PUNKT(false)}>
            {own}
          </a>
        )}
        <a href="#muster" style={PUNKT(false)}>
          Musterbericht
        </a>
        <a href="#anleitung" aria-current={on === 'anleitung' ? 'page' : undefined} style={PUNKT(on === 'anleitung')}>
          Anleitung
        </a>
      </nav>
    </div>
  </header>
);
// Impressum und Datenschutz gelten nur für die Seite von relaunch.org, nicht für Kopien auf anderen Servern
const EIGENE_SEITE = typeof location !== 'undefined' && /(^|\.)relaunch\.org$|^mrcjng\.github\.io$/.test(location.hostname);

export const Fuss = () => (
  <footer style="background: #123A2F; color: #D3E2DB; padding: 28px clamp(16px, 5%, 64px) 32px; font-size: 15px">
    <div style="max-width: 1232px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px 48px">
      <p style="margin: 0; max-width: 46em; text-wrap: pretty">
        Marke, Produkte und Zahlen im Muster sind erfunden. Ads Intelligence ist ein unabhängiges Tool und steht in keiner Verbindung zu Amazon.
      </p>
      <p style="margin: 0; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 4px 20px">
        <span>
          Ein Angebot von{' '}
          <a href="https://www.relaunch.org" style="color: #FFFFFF">
            relaunch.org
          </a>
        </span>
        <a href="https://github.com/mrcjng/ads-intelligence/issues" style="color: #FFFFFF">
          Fehler oder Wunsch melden
        </a>
        {EIGENE_SEITE && (
          <>
            <a href="https://www.relaunch.org/impressum.html" style="color: #FFFFFF">
              Impressum
            </a>
            <a href="https://www.relaunch.org/datenschutz.html" style="color: #FFFFFF">
              Datenschutz
            </a>
          </>
        )}
      </p>
    </div>
  </footer>
);

// Reiter „Daten“: Berichte einlesen, Kosten pflegen, Projekt sichern
import { Component } from 'preact';
import { INFO, N, PRODUCTS, START } from '../engine.js';
import { langDatum, isoDay, dayNo, today } from '../dates.js';
import { eur, nf, num, pct, cut } from '../format.js';
import { MARKETS, costAt, market } from '../project.js';
import { decode } from '../import/csv.js';
import { KINDS, readReport } from '../import/reports.js';
import { apply, notes, preview } from '../import/apply.js';
import { download } from '../storage.js';

const H1 = 'margin: 0; font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.12; letter-spacing: -0.024em';
const H2 = 'margin: 0; font-weight: 700; font-size: 25px; line-height: 1.18; letter-spacing: -0.018em';
const LEAD =
  'margin: 8px 0 0; max-width: 42em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty';
const BTN =
  'min-height: 44px; padding: 0 18px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer';
const BTN2 =
  'min-height: 44px; padding: 0 18px; border: 1.5px solid #123A2F; border-radius: 4px; background: #FFFFFF; color: #123A2F; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer';
const LINK =
  'min-height: 32px; padding: 0; border: 0; background: transparent; color: #123A2F; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer';
const FIELD =
  'box-sizing: border-box; min-height: 40px; padding: 0 9px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px';
const TH = 'font-size: 14px; font-weight: 600; color: #51635C';
const SUB = 'display: block; font-size: 13px; line-height: 17px; color: #51635C';
const WAY = {
  costs: ['Einmal selbst eintragen, unten unter „Kosten je Produkt“', 'Deckungsbeitrag und Break-even'],
  ads: ['Amazon Ads, Messung und Bericht, Vorlage „Beworbenes Produkt“ mit Tageswerten', 'Kosten, Klicks und Verkäufe je Kampagne, Produkt und Tag'],
  orders: ['Seller Central, Berichte, Versand durch Amazon, „Alle Bestellungen“', 'Umsatz und Stück je Produkt und Tag, auch ohne Anzeige'],
  campaigns: ['Amazon Ads, Kampagnen, Exportieren, mit eingeblendeter Spalte Portfolio', 'Kampagnenart, Portfolio, Budget, Startdatum'],
  targets: ['Amazon Ads, Vorlage „Targeting“ mit Tageswerten, freiwillig', 'Doppelte Suchbegriffe'],
};
const d = (n) => langDatum(n);
const parse = (v) => {
  const s = String(v)
    .trim()
    .replace(/[€%\s]/g, '');
  if (!s) return null;
  const n = parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};
const show = (v, k = 2) => (v == null ? '' : nf(v, k));

// Zahlenfeld, das erst beim Verlassen übernimmt. So stört das Rechnen nicht beim Tippen
class Zahl extends Component {
  constructor(p) {
    super(p);
    this.state = { t: null, bad: false };
  }
  render({ value, digits = 2, label, onSave, width = 88 }) {
    const { t, bad } = this.state;
    const done = (e) => {
      const n = parse(e.target.value);
      if (n === undefined) return this.setState({ bad: true });
      this.setState({ t: null, bad: false });
      if (n !== value && !(n === null && value == null)) onSave(n);
    };
    return (
      <input
        type="text"
        inputmode="decimal"
        aria-label={label}
        aria-invalid={bad}
        value={t === null ? show(value, digits) : t}
        onInput={(e) => this.setState({ t: e.target.value, bad: false })}
        onBlur={done}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.target.blur();
        }}
        style={`${FIELD}; width: ${width}px; text-align: right;${bad ? ' border-color: #A8341C; color: #A8341C' : ''}`}
      />
    );
  }
}

export class Daten extends Component {
  constructor(p) {
    super(p);
    this.state = { files: [], busy: false, over: false, all: false, ask: null, msg: '' };
    this.take = async (list) => {
      const files = [...list];
      if (!files.length) return;
      this.setState({ busy: true, msg: '' });
      const out = [];
      // Kampagnenliste zuerst: Sie kennt die Länder, die im Werbebericht bei Sponsored Brands fehlen
      const trial = structuredClone(this.props.project),
        read = [];
      for (const f of files) {
        await new Promise((r) => setTimeout(r, 20));
        try {
          if (/\.json$/i.test(f.name)) throw new Error('Das ist eine Projektdatei. Sie lässt sich unten über „Projekt öffnen“ laden.');
          if (/\.xls[xm]?$/i.test(f.name))
            throw new Error('Excel-Dateien werden nicht gelesen. Bitte den Bericht als CSV herunterladen oder in Excel als CSV sichern.');
          read.push(readReport(f.name, decode(await f.arrayBuffer()), trial));
        } catch (e) {
          out.push({ file: f.name, error: e.message });
        }
      }
      const order = ['campaigns', 'ads', 'orders', 'targets', 'costs'];
      read.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || (a.from || 0) - (b.from || 0));
      read.forEach((x) => {
        const y = { x, file: x.file, info: preview(trial, x), notes: notes(trial, x) };
        apply(trial, x, today());
        out.push(y);
      });
      this.setState({ busy: false, files: out });
    };
  }
  accept() {
    const ok = this.state.files.filter((f) => f.x),
      at = today();
    this.props.update((p) => ok.forEach((f) => apply(p, f.x, at)));
    this.setState({ files: [], msg: `${ok.length === 1 ? 'Eine Datei' : num(ok.length) + ' Dateien'} übernommen.` });
  }
  setCost(asin, from, key, v) {
    this.props.update((p) => {
      let c = p.costs.find((x) => x.asin === asin && (x.from || null) === from);
      if (!c) {
        c = { asin, from, make: null, fee: 0.15, ship: 0 };
        p.costs.push(c);
      }
      c[key] = key === 'fee' && v != null ? v / 100 : v;
      if (c.make == null && !c.ship && c.fee === 0.15 && !from) p.costs = p.costs.filter((x) => x !== c);
    });
  }
  costCsv() {
    const p = this.props.project,
      q = (t) => '"' + String(t).replace(/"/g, '""') + '"',
      L = ['ASIN;Name;Herstellung oder Einkauf;Provision in %;Lager und Versand;Gültig ab'];
    this.rows().forEach((r) => {
      const own = p.costs.filter((c) => c.asin === r.asin);
      (own.length ? own : [{ make: null, fee: 0.15, ship: null }]).forEach((c) =>
        L.push([r.asin, q(r.short), show(c.make), show(c.fee * 100, 1), show(c.ship), c.from || ''].join(';')),
      );
    });
    download('Kosten.csv', '\ufeff' + L.join('\r\n'), 'text/csv');
  }
  // Alle bekannten Produkte, wichtigste zuerst. Auch die, die im Bericht noch fehlen
  rows() {
    const p = this.props.project,
      seen = {};
    PRODUCTS.forEach((x) => {
      seen[x.asin] = x;
    });
    return Object.entries(p.products)
      .map(([asin, q]) => {
        const x = seen[asin] || {};
        return {
          asin,
          name: q.name,
          short: q.short || q.name || asin,
          price: x.units ? x.rev / x.units : null,
          rev: x.rev || 0,
          ad: x.ad || 0,
          missing: !!x.missing || !costAt(p, asin, START + N),
        };
      })
      .sort((a, b) => b.rev + b.ad - (a.rev + a.ad) || a.short.localeCompare(b.short, 'de'));
  }
  render({ project: p, update, v, store, demo }) {
    const s = this.state,
      rows = this.rows(),
      shown = s.all ? rows : rows.slice(0, 15),
      last = (k) => {
        const c = p.cover[k];
        return c.length ? 'bis ' + d(c[c.length - 1][1]) : null;
      },
      lastImp = (t) => {
        const L = p.imports.filter((x) => x.type === t);
        return L.length ? 'vom ' + d(L[L.length - 1].at) : null;
      };
    const withCost = rows.filter((r) => costAt(p, r.asin, START + N)).length;
    const stand = {
      costs: rows.length ? `${withCost} von ${rows.length} Produkten` : null,
      ads: last('ads'),
      orders: last('orders'),
      campaigns: lastImp('campaigns') || (demo ? 'vom 14. November 2026' : null),
      targets: p.targets.length ? 'eingelesen' : null,
    };
    const missing = ['ads', 'orders', 'campaigns'].filter((k) => !stand[k]).map((k) => KINDS[k]);
    const head =
      !p.ads.length && !p.orders.length
        ? 'Noch ist nichts eingelesen. Der Werbebericht ist der beste Anfang.'
        : !withCost
          ? 'Jetzt fehlen die Herstellungskosten. Ohne sie gibt es keinen Break-even und kein Ergebnis.'
          : missing.length
            ? `Es fehlt noch: ${missing.join(', ')}.`
            : INFO.gaps
              ? `Alle Quellen sind da, aber für ${INFO.gaps} Tage fehlen Daten.`
              : 'Alle Quellen sind da und lückenlos.';
    const lo = Math.min(...[...p.cover.ads, ...p.cover.orders].map((r) => r[0])),
      hi = Math.max(...[...p.cover.ads, ...p.cover.orders].map((r) => r[1])),
      len = hi - lo + 1;
    const good = s.files.filter((f) => f.x).length;
    return (
      <section id="grundlage" style="padding: 36px clamp(16px, 5%, 64px) 80px">
        <div style="max-width: 1232px; margin: 0 auto">
          <h1 style={H1}>Daten</h1>
          <p style={LEAD}>{head}</p>

          <h2 style={H2 + '; margin-top: 32px'}>Berichte einlesen</h2>
          {demo ? (
            <p style="margin: 8px 0 0; max-width: 46em">
              Das ist der Musterbericht. Eigene Berichte kommen in ein eigenes Projekt.{' '}
              <button type="button" onClick={store.fresh} style={LINK + '; font-size: 17px'}>
                Eigenes Projekt anlegen
              </button>
            </p>
          ) : (
            <>
              <p style="margin: 6px 0 0; max-width: 48em">
                Alle Dateien auf einmal hineinziehen. Gerechnet wird in diesem Browser, hochgeladen wird nichts. Klickwege und Einstellungen stehen in
                der{' '}
                <a href="#anleitung/exporte" style="font-weight: 600; text-underline-offset: 4px">
                  Anleitung
                </a>
                .
              </p>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!s.over) this.setState({ over: true });
                }}
                onDragLeave={() => this.setState({ over: false })}
                onDrop={(e) => {
                  e.preventDefault();
                  this.setState({ over: false });
                  this.take(e.dataTransfer.files);
                }}
                class="ablage"
                style={`display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 16px; margin-top: 14px; min-height: 108px; padding: 16px; border-radius: 6px; border: 2px dashed ${s.over ? '#3B47A8' : '#8A9B94'}; background: ${s.over ? '#E4E7F8' : '#F3F6F5'}; cursor: pointer; text-align: center`}
              >
                <strong style="font-size: 18px">{s.busy ? 'Dateien werden gelesen …' : 'Dateien hierher ziehen'}</strong>
                {!s.busy && (
                  <span>
                    oder <span style="font-weight: 600; text-decoration: underline; text-underline-offset: 4px">auswählen</span>
                  </span>
                )}
                <input
                  type="file"
                  multiple
                  accept=".csv,.txt,.tsv"
                  onChange={(e) => {
                    this.take(e.target.files);
                    e.target.value = '';
                  }}
                  class="nur-vorlesen"
                />
              </label>
            </>
          )}
          <p aria-live="polite" style="margin: 8px 0 0; font-weight: 600; min-height: 1.5em">
            {s.msg}
          </p>
          {s.files.length > 0 && (
            <div style="margin: 6px 0 24px; padding: 18px clamp(14px, 2vw, 24px); border-radius: 6px; background: #E9EFEC">
              <h3 style="margin: 0; font-size: 20px; font-weight: 700">Prüfen, dann übernehmen</h3>
              <div style="overflow-x: auto; margin-top: 6px">
                <table class="t n" style="width: 100%; min-width: 760px; font-size: 16px; line-height: 23px">
                  <thead>
                    <tr>
                      {['Datei', 'Erkannt als', 'Zeitraum', 'Ergebnis'].map((t) => (
                        <th key={t} scope="col" style={'text-align: left;' + TH}>
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.files.map((f, i) => (
                      <tr key={i}>
                        <th scope="row" style="text-align: left; font-weight: 600; overflow-wrap: anywhere; width: 32%">
                          {f.file}
                        </th>
                        {f.error ? (
                          <td colspan="3" style="font-weight: 600; color: #A8341C">
                            {f.error}
                          </td>
                        ) : (
                          <>
                            <td>{KINDS[f.x.type]}</td>
                            <td>{f.x.from ? `${d(f.x.from)} bis ${d(f.x.to)}` : '–'}</td>
                            <td>
                              {f.info}
                              {f.notes.map((n) => (
                                <span key={n} style="display: block; font-size: 14px; line-height: 19px; color: #7A2A16">
                                  {n}.
                                </span>
                              ))}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style="display: flex; gap: 10px; margin-top: 14px">
                {good > 0 && (
                  <button type="button" onClick={() => this.accept()} style={BTN}>
                    Übernehmen
                  </button>
                )}
                <button type="button" onClick={() => this.setState({ files: [] })} style={BTN2}>
                  Verwerfen
                </button>
              </div>
            </div>
          )}
          <div style="overflow-x: auto; margin-top: 10px">
            <table class="t n" style="width: 100%; min-width: 900px; font-size: 16px">
              <thead>
                <tr>
                  {[
                    ['Quelle', 17],
                    ['Woher', 34],
                    ['Wofür', 31],
                    ['Stand', 18],
                  ].map(([t, w]) => (
                    <th key={t} scope="col" style={`width: ${w}%; text-align: left; ${TH}`}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.keys(WAY).map((k) => (
                  <tr key={k}>
                    <th scope="row" style="text-align: left; font-weight: 700">
                      {KINDS[k]}
                    </th>
                    <td>{WAY[k][0]}</td>
                    <td>{WAY[k][1]}</td>
                    <td style={stand[k] ? '' : k === 'targets' ? 'color: #51635C' : 'font-weight: 700; color: #A8341C'}>
                      {stand[k] || (k === 'targets' ? 'nicht genutzt' : 'fehlt')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {rows.length > 0 && (
            <>
              <div
                id="kosten-tabelle"
                style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 8px 24px; margin-top: 44px"
              >
                <h2 style={H2}>Kosten je Produkt</h2>
                <button type="button" onClick={() => this.costCsv()} style={LINK}>
                  Als CSV sichern
                </button>
              </div>
              <p style="margin: 6px 0 0; max-width: 50em">
                Netto und je Stück. Die Provision rechnet Amazon auf den Bruttopreis. Produkte ohne Herstellungskosten bleiben samt ihrer Werbung
                außen vor. Eine ausgefüllte CSV lässt sich oben wieder einlesen.
              </p>
              <div style="overflow-x: auto; margin-top: 8px">
                <table class="t n kosten" style="width: 100%; min-width: 980px; font-size: 16px">
                  <thead>
                    <tr>
                      {[
                        ['Produkt', 'left'],
                        ['Herstellung oder Einkauf', 'right'],
                        ['Provision', 'right'],
                        ['Lager und Versand', 'right'],
                        ['Preis netto', 'right'],
                        ['Deckungsbeitrag', 'right'],
                        ['Break-even', 'right'],
                        ['Gültig', 'left'],
                      ].map(([t, a]) => (
                        <th key={t} scope="col" style={`text-align: ${a}; ${TH}`}>
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {shown.flatMap((r) => {
                      const own = p.costs.filter((c) => c.asin === r.asin).sort((a, b) => String(a.from || '').localeCompare(String(b.from || '')));
                      return (own.length ? own : [{ from: null, make: null, fee: 0.15, ship: null }]).map((c, i) => {
                        const db = r.price != null && c.make != null ? r.price * (1 - c.fee * (1 + p.vat)) - c.make - (c.ship || 0) : null,
                          from = c.from || null,
                          set = (k) => (n) => this.setCost(r.asin, from, k, n),
                          nm = r.short;
                        return (
                          <tr key={r.asin + from}>
                            <th scope="row" style="text-align: left; font-weight: 400; width: 26%">
                              {i === 0 ? (
                                <>
                                  <input
                                    type="text"
                                    aria-label={'Kurzname für ' + r.asin}
                                    value={r.short}
                                    onChange={(e) => {
                                      const t = e.target.value.trim();
                                      update((q) => {
                                        q.products[r.asin].short = t || q.products[r.asin].name;
                                      });
                                    }}
                                    style={FIELD + '; width: 100%; font-weight: 600'}
                                  />
                                  <span style={SUB + '; margin-top: 3px'} title={r.name}>
                                    {r.asin}
                                    {r.name && r.name !== r.short ? ', ' + cut(r.name, 46) : ''}
                                  </span>
                                </>
                              ) : (
                                <span style="font-size: 15px; color: #51635C">Neuer Stand</span>
                              )}
                            </th>
                            <td style="text-align: right">
                              <Zahl value={c.make} label={'Herstellung oder Einkauf, ' + nm} onSave={set('make')} />
                            </td>
                            <td style="text-align: right; white-space: nowrap">
                              <Zahl
                                value={c.fee * 100}
                                digits={1}
                                label={'Provision in Prozent, ' + nm}
                                onSave={(n) => set('fee')(n == null ? 15 : n)}
                                width={64}
                              />{' '}
                              %
                            </td>
                            <td style="text-align: right">
                              <Zahl value={c.ship} label={'Lager und Versand, ' + nm} onSave={(n) => set('ship')(n == null ? 0 : n)} />
                            </td>
                            <td style="text-align: right; padding-top: 18px">{eur(r.price, 2)}</td>
                            <td
                              style={`text-align: right; padding-top: 18px; font-weight: 700; color: ${db != null && db < 0 ? '#A8341C' : '#10261F'}`}
                            >
                              {eur(db, 2)}
                            </td>
                            <td style="text-align: right; padding-top: 18px; font-weight: 700">{db == null ? '–' : pct(db / r.price)}</td>
                            <td style="text-align: left; padding-top: 10px; white-space: nowrap; font-size: 15px">
                              {from ? (
                                <>
                                  <input
                                    type="date"
                                    aria-label={'Gültig ab, ' + nm}
                                    value={from}
                                    onChange={(e) => {
                                      const t = e.target.value;
                                      if (dayNo(t) !== null)
                                        update((q) => {
                                          q.costs.find((x) => x.asin === r.asin && x.from === from).from = t;
                                        });
                                    }}
                                    style={FIELD + '; font-size: 15px'}
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      update((q) => {
                                        q.costs = q.costs.filter((x) => !(x.asin === r.asin && x.from === from));
                                      })
                                    }
                                    style={LINK + '; margin-left: 10px; color: #A8341C'}
                                  >
                                    Entfernen
                                  </button>
                                </>
                              ) : c.make != null ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    update((q) => {
                                      let t = isoDay(today());
                                      while (q.costs.some((x) => x.asin === r.asin && x.from === t)) t = isoDay(dayNo(t) - 1);
                                      q.costs.push({ ...c, from: t });
                                    })
                                  }
                                  style={LINK}
                                >
                                  Neuer Wert ab …
                                </button>
                              ) : null}
                            </td>
                          </tr>
                        );
                      });
                    })}
                  </tbody>
                </table>
              </div>
              {rows.length > 15 && (
                <button type="button" onClick={() => this.setState({ all: !s.all })} style={LINK + '; margin-top: 10px; min-height: 44px'}>
                  {s.all ? 'Nur die 15 wichtigsten zeigen' : `Alle ${rows.length} Produkte zeigen`}
                </button>
              )}
            </>
          )}

          {INFO.open && INFO.open.length > 0 && (
            <>
              <h2 style={H2 + '; margin-top: 44px'}>Kampagnen ohne Produkt</h2>
              <p style="margin: 6px 0 0; max-width: 50em">
                Sponsored Brands nennt im Bericht keine ASIN. Einmal zugeordnet, zählt die Kampagne auch bei allen weiteren Importen zu diesem
                Produkt.
              </p>
              <div style="display: grid; gap: 8px; margin-top: 12px; max-width: 860px">
                {INFO.open.slice(0, 40).map((c, i) => (
                  <div
                    key={c.cid}
                    style="display: grid; grid-template-columns: minmax(0, 1fr) 90px minmax(170px, 260px); align-items: center; gap: 14px"
                  >
                    <label for={'produkt-' + i} style="overflow-wrap: anywhere">
                      {c.cid}
                    </label>
                    <span style="text-align: right">{eur(c.ad)}</span>
                    <select
                      id={'produkt-' + i}
                      value=""
                      onChange={(e) => {
                        const a = e.target.value;
                        if (a)
                          update((q) => {
                            q.campaigns[c.cid].asin = a;
                          });
                      }}
                      style={FIELD + '; width: 100%'}
                    >
                      <option value="">Produkt wählen</option>
                      {rows.map((r) => (
                        <option key={r.asin} value={r.asin}>
                          {r.short}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </>
          )}

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 40px 64px; margin-top: 48px">
            <div>
              <h2 style={H2}>So weit reichen die Daten</h2>
              <p style="margin: 8px 0 0; font-size: 16px; color: #51635C; text-wrap: pretty">
                Der erste Import holt den Rückblick. Danach genügt ein Import im Monat: der Vormonat und die zwei Wochen davor, weil Amazon Verkäufe
                nachträgt.
              </p>
              {len > 0 && Number.isFinite(len) ? (
                <>
                  <div style="display: grid; gap: 14px; margin-top: 18px">
                    {['ads', 'orders'].map((k) => (
                      <div key={k}>
                        <div style="display: flex; justify-content: space-between; gap: 12px; font-size: 15px">
                          <span style="font-weight: 600">{KINDS[k]}</span>
                          <span style="color: #51635C">
                            {p.cover[k].length
                              ? p.cover[k].length === 1
                                ? `${d(p.cover[k][0][0])} bis ${d(p.cover[k][0][1])}`
                                : `${p.cover[k].length} Abschnitte mit Lücken`
                              : 'fehlt'}
                          </span>
                        </div>
                        <div aria-hidden="true" style="position: relative; height: 14px; margin-top: 4px; background: #E9EFEC; border-radius: 2px">
                          {p.cover[k].map(([a, b], i) => (
                            <span
                              key={i}
                              style={`position:absolute;top:0;height:14px;left:${(((a - lo) / len) * 100).toFixed(2)}%;width:${(((b - a + 1) / len) * 100).toFixed(2)}%;background:#123A2F;border-radius:2px`}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-top: 6px; font-size: 13px; color: #51635C">
                    <span>{d(lo)}</span>
                    <span>{d(hi)}</span>
                  </div>
                  <p style="margin: 10px 0 0; font-size: 15px">
                    Im Bericht: {N ? `${d(START)} bis ${d(START + N - 1)}` : 'noch nichts'}
                    {N && INFO.useOrders ? ', soweit beide Quellen vorliegen' : ''}.
                  </p>
                </>
              ) : null}
              {p.imports.length > 0 && (
                <details style="margin-top: 12px">
                  <summary style="min-height: 40px; line-height: 40px; font-weight: 600">Letzte Importe</summary>
                  <ul style="margin: 4px 0 0; padding: 0; list-style: none; display: grid; gap: 7px; font-size: 15px">
                    {[...p.imports]
                      .reverse()
                      .slice(0, 12)
                      .map((x, i) => (
                        <li key={i}>
                          <strong>{d(x.at)}</strong>, {KINDS[x.type]}
                          {x.from ? `, ${d(x.from)} bis ${d(x.to)}` : ''}
                          <span style={SUB + '; overflow-wrap: anywhere'}>{x.file}</span>
                        </li>
                      ))}
                  </ul>
                </details>
              )}
            </div>
            <div id="sichern">
              <h2 style={H2}>Wo die Daten liegen</h2>
              {demo ? (
                <p style="margin: 8px 0 0; font-size: 16px; color: #51635C; text-wrap: pretty">
                  Der Musterbericht wird nicht gespeichert. Bei einem eigenen Projekt liegen alle Importe, Kosten und Einflüsse in einer Projektdatei
                  im eigenen Ordner.
                </p>
              ) : (
                <>
                  <p style="margin: 8px 0 0; font-size: 16px; text-wrap: pretty">{store.text}</p>
                  <div style="display: grid; gap: 14px; margin-top: 16px">
                    <div style="display: flex; flex-wrap: wrap; gap: 10px 14px">
                      <div style="flex: 1 1 200px">
                        <label for="p-name" style="display: block; font-size: 14px; font-weight: 600">
                          Name des Projekts
                        </label>
                        <input
                          id="p-name"
                          type="text"
                          value={p.name}
                          onChange={(e) => {
                            const t = e.target.value.trim();
                            if (t)
                              update((q) => {
                                q.name = t;
                              });
                          }}
                          style={FIELD + '; width: 100%; min-height: 44px'}
                        />
                      </div>
                      <div style="flex: 0 1 180px">
                        <label for="p-land" style="display: block; font-size: 14px; font-weight: 600">
                          Marktplatz
                        </label>
                        <select
                          id="p-land"
                          value={p.market}
                          disabled={p.imports.length > 0}
                          title={p.imports.length ? 'Nach dem ersten Import fest. Für ein anderes Land ein neues Projekt anlegen.' : ''}
                          onChange={(e) => {
                            const t = e.target.value;
                            update((q) => {
                              q.market = t;
                              q.vat = market(t).vat;
                            });
                          }}
                          style={FIELD + '; width: 100%; min-height: 44px'}
                        >
                          {MARKETS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div style="flex: 0 1 130px">
                        <span style="display: block; font-size: 14px; font-weight: 600">Mehrwertsteuer</span>
                        <Zahl
                          value={p.vat * 100}
                          digits={1}
                          label="Mehrwertsteuer in Prozent"
                          onSave={(n) =>
                            update((q) => {
                              q.vat = (n == null ? 19 : n) / 100;
                            })
                          }
                        />{' '}
                        %
                      </div>
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 10px">
                      {store.buttons.map((b) => (
                        <button key={b.t} type="button" onClick={b.go} style={b.main ? BTN : BTN2}>
                          {b.t}
                        </button>
                      ))}
                    </div>
                    {store.error && (
                      <p role="alert" style="margin: 0; font-weight: 600; color: #A8341C">
                        {store.error}
                      </p>
                    )}
                    {s.ask ? (
                      <div style="padding: 14px 16px; border-radius: 6px; background: #FBF1EE">
                        <p style="margin: 0">
                          <strong>Projekt aus diesem Browser entfernen?</strong> Eine gesicherte Projektdatei im Ordner bleibt erhalten
                          {store.file ? '.' : '. Dieses Projekt ist noch in keiner Datei gesichert und wäre verloren.'}
                        </p>
                        <div style="display: flex; gap: 10px; margin-top: 10px">
                          <button type="button" onClick={store.remove} style={BTN.replace('#123A2F', '#A8341C')}>
                            Entfernen
                          </button>
                          <button type="button" onClick={() => this.setState({ ask: null })} style={BTN2}>
                            Behalten
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button type="button" onClick={() => this.setState({ ask: 1 })} style={LINK + '; color: #A8341C; justify-self: start'}>
                        Projekt aus diesem Browser entfernen
                      </button>
                    )}
                  </div>
                </>
              )}
              <p style="margin: 16px 0 0; font-size: 16px; color: #51635C; text-wrap: pretty">
                Aus dem Bestellbericht werden nur Datum, ASIN, Stück und Preis übernommen. Ort und Postleitzahl der Käufer verwirft das Tool beim
                Einlesen.
              </p>
            </div>
          </div>

          {v && <h2 style={H2 + '; margin-top: 48px'}>Kennzahlen</h2>}
          {v && (
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 24px 56px; margin-top: 14px">
              {v.defs.map((x) => (
                <div key={x.t} style="min-width: 0">
                  <h3 style="margin: 0; font-size: 18px; font-weight: 700">{x.t}</h3>
                  <div style="font-size: 21px; font-weight: 700; color: #123A2F">{x.v}</div>
                  <p style="margin: 4px 0 0; font-size: 15px; color: #51635C; text-wrap: pretty">{x.d}</p>
                </div>
              ))}
            </div>
          )}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 30px 56px; margin-top: 40px; padding-top: 28px; border-top: 1px solid #C5D0CB">
            {[
              [
                'So entsteht ein Urteil',
                'Verglichen werden je 14 Tage vor und nach einer Werbeänderung, immer für das ganze Produkt samt Verkäufen ohne Anzeige. Kurze Einflüsse fallen heraus. Ein klares Urteil gibt es nur, wenn der Unterschied größer ist als die normale Schwankung des Produkts. Die misst derselbe Vergleich an Tagen, um die herum niemand etwas geändert hat.',
              ],
              [
                'Alle Umsätze netto',
                'Umsatz, Deckungsbeitrag und Werbekosten sind ohne Mehrwertsteuer. Quotienten wie ACOS werden immer aus den Summen des gewählten Ausschnitts gerechnet, nie gemittelt. Retouren sind nicht abgezogen.',
              ],
              [
                'Was offen bleibt',
                'Ein Vorher-Nachher-Vergleich zeigt einen zeitlichen Zusammenhang, keinen Beweis. Lange Einflüsse wie Ferien lassen sich nicht herausrechnen. Durch Rundung können Summen um einen Euro abweichen.',
              ],
            ].map(([t, x]) => (
              <div key={t}>
                <h3 style="margin: 0; font-size: 18px; font-weight: 700">{t}</h3>
                <p style="margin: 6px 0 0; font-size: 16px; color: #51635C; text-wrap: pretty">{x}</p>
              </div>
            ))}
          </div>
          {v && (
            <details style="margin-top: 28px; border-top: 1px solid #C5D0CB; padding-top: 6px">
              <summary style="min-height: 44px; line-height: 44px; font-weight: 600">Alle Tageswerte als Tabelle</summary>
              <div style="overflow: auto; max-height: 420px; margin-top: 8px">
                <table class="t n" style="width: 100%; min-width: 700px; font-size: 15px">
                  <thead>
                    <tr>
                      {['Tag', 'Umsatz', 'Werbekosten', 'ACOS', 'ROAS', 'TACOS', 'Bleibt übrig'].map((t, i) => (
                        <th key={t} scope="col" style={`text-align: ${i ? 'right' : 'left'}`}>
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {v.days.map((z) => (
                      <tr key={z.d}>
                        <th scope="row" style="text-align: left; font-weight: 400">
                          {z.d}
                        </th>
                        {[z.rev, z.ad, z.acos, z.roas, z.tacos].map((x, i) => (
                          <td key={i} style="text-align: right">
                            {x}
                          </td>
                        ))}
                        <td style="text-align: right; font-weight: 700">{z.res}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </div>
      </section>
    );
  }
}

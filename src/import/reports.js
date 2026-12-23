// Berichte erkennen und in eine gemeinsame Form bringen. Verändert noch nichts am Projekt.
import { dayNo, ranges } from '../dates.js';
import { campKey, market } from '../project.js';
import { parseCsv, toIso, toNum } from './csv.js';

// Spaltennamen in der englischen und deutschen Oberfläche, alles klein geschrieben
const COL = {
  date: ['date', 'datum'],
  camp: ['campaign name', 'kampagnenname', 'campaign', 'kampagne', 'name der kampagne'],
  cid: ['campaign id', 'kampagnen-id', 'kampagnen id', 'id der kampagne'],
  asin: [
    'advertised product id',
    'advertised asin',
    'beworbene asin',
    'beworbene produkt-id',
    'beworbenes produkt-id',
    'id des beworbenen produkts',
    'produkt-id des beworbenen produkts',
    'asin des beworbenen produkts',
  ],
  land: ['advertised product marketplace', 'marketplace', 'marktplatz des beworbenen produkts', 'marktplatz', 'country', 'land'],
  kind: ['ad product', 'werbeprodukt', 'anzeigenprodukt', 'type', 'typ', 'campaign type', 'kampagnentyp'],
  imp: ['impressions', 'impressionen'],
  clk: ['clicks', 'klicks'],
  cost: ['total cost', 'gesamtkosten', 'spend', 'ausgaben', 'cost', 'kosten'],
  ord: [
    'purchases',
    'käufe',
    'orders',
    'bestellungen',
    '7 day total orders (#)',
    '14 day total orders (#)',
    '7 tage bestellungen gesamt (#)',
    '14 tage bestellungen gesamt (#)',
  ],
  sales: ['sales', 'verkäufe', 'umsatz', '7 day total sales', '14 day total sales', '7 tage umsatz gesamt', '14 tage umsatz gesamt'],
  target: ['targeting', 'ausrichtung', 'keyword', 'ziel'],
  match: ['targeting match type', 'match type', 'übereinstimmungstyp', 'targeting-übereinstimmungstyp', 'übereinstimmungstyp der ausrichtung'],
  targetId: ['target id', 'target bid', 'ziel-id', 'zielgebot'],
  pf: ['portfolio name', 'portfolioname', 'portfolio', 'name des portfolios'],
  start: ['campaign start date', 'kampagnenstartdatum', 'startdatum', 'start date'],
  budget: ['campaign budget amount', 'betrag des kampagnenbudgets', 'budget', 'tagesbudget', 'daily budget'],
};
const find = (head, key) => {
  const h = head.map((x) => x.toLowerCase().replace(/\s*\((eur|€)\)$/, ''));
  for (const n of COL[key]) {
    const i = h.indexOf(n);
    if (i >= 0) return i;
  }
  return -1;
};

const LAND = {
  DE: ['germany', 'deutschland', 'de'],
  FR: ['france', 'frankreich', 'fr'],
  IT: ['italy', 'italien', 'it'],
  ES: ['spain', 'spanien', 'es'],
  NL: ['netherlands', 'niederlande', 'nl'],
  BE: ['belgium', 'belgien', 'be'],
  SE: ['sweden', 'schweden', 'se'],
  PL: ['poland', 'polen', 'pl'],
  GB: ['united kingdom', 'vereinigtes königreich', 'großbritannien', 'uk', 'gb'],
  US: ['united states', 'vereinigte staaten', 'usa', 'us'],
};
// Amazon schreibt den französischen Marktplatz als UAMAZON_FR
export const landOf = (v) => {
  const s = String(v || '')
    .trim()
    .toLowerCase();
  if (!s) return '';
  const m = /amazon[_.](?:com\.|co\.)?([a-z]{2})$/.exec(s);
  if (m) return m[1] === 'uk' ? 'GB' : m[1].toUpperCase();
  for (const [k, L] of Object.entries(LAND)) if (L.includes(s)) return k;
  return s.toUpperCase();
};
const typeOf = (v) => {
  const s = String(v || '').toLowerCase();
  if (/^sbv|video/.test(s)) return 'SBV';
  if (/^sb|brands/.test(s)) return 'SB';
  if (/^sd|display/.test(s)) return 'SD';
  if (/^sp|products|produkte/.test(s)) return 'SP';
  return '';
};
const isGerman = (head) => head.some((h) => /klicks|käufe|kampagne|gesamtkosten|verkäufe/i.test(h));

export const KINDS = {
  ads: 'Beworbene Produkte',
  orders: 'Alle Bestellungen',
  campaigns: 'Kampagnenliste',
  targets: 'Targeting',
  costs: 'Kosten je Produkt',
};

export const detect = (head) => {
  const h = head.map((x) => x.toLowerCase());
  if (h.includes('purchase-date') && h.includes('asin')) return 'orders';
  if (h.includes('asin') && h.some((x) => x.startsWith('herstellung'))) return 'costs';
  const date = find(head, 'date') >= 0,
    camp = find(head, 'camp') >= 0,
    cost = find(head, 'cost') >= 0;
  if (camp && !date && (find(head, 'start') >= 0 || find(head, 'budget') >= 0)) return 'campaigns';
  if (camp && cost && find(head, 'asin') < 0 && (find(head, 'match') >= 0 || find(head, 'targetId') >= 0)) return 'targets';
  if (camp && cost && find(head, 'asin') >= 0) return 'ads';
  return null;
};

const fail = (msg) => {
  throw new Error(msg);
};
const need = (head, keys) => {
  const L = {},
    miss = [];
  const NAME = {
    date: 'Datum',
    camp: 'Kampagnenname',
    asin: 'beworbene ASIN',
    imp: 'Impressionen',
    clk: 'Klicks',
    cost: 'Gesamtkosten',
    ord: 'Käufe',
    sales: 'Verkäufe',
    target: 'Targeting',
  };
  keys.forEach((k) => {
    L[k] = find(head, k);
    if (L[k] < 0 && NAME[k]) miss.push(NAME[k]);
  });
  if (miss.length)
    fail(
      `Es fehlen Spalten: ${miss.join(', ')}. Den Bericht mit diesen Angaben neu erstellen.` +
        (miss.includes('Datum') && head.some((h) => /day|tag/i.test(h)) ? ' „Tag des Monats“ genügt nicht, gebraucht wird „Datum“.' : ''),
    );
  return L;
};

const adsOf = (head, rows, land) => {
  const c = need(head, ['date', 'camp', 'asin', 'imp', 'clk', 'cost', 'ord', 'sales']);
  c.cid = find(head, 'cid');
  c.land = find(head, 'land');
  c.kind = find(head, 'kind');
  const de = isGerman(head),
    M = new Map(),
    days = new Set(),
    ids = {},
    kinds = {},
    other = {},
    blank = {},
    cache = {};
  let lost = 0;
  for (const r of rows) {
    const d = (cache[r[c.date]] = cache[r[c.date]] === undefined ? dayNo(toIso(r[c.date])) : cache[r[c.date]]);
    const name = campKey(r[c.camp]);
    if (d === null || !name) {
      lost++;
      continue;
    }
    const l = c.land < 0 ? land : landOf(r[c.land]);
    if (l && l !== land) {
      other[l] = (other[l] || 0) + 1;
      continue;
    }
    const asin = /^[A-Z0-9]{10}$/.test(r[c.asin].trim()) ? r[c.asin].trim() : '';
    const v = [toNum(r[c.imp], de) || 0, toNum(r[c.clk], de) || 0, toNum(r[c.cost], de) || 0, toNum(r[c.ord], de) || 0, toNum(r[c.sales], de) || 0];
    if (c.cid >= 0) ids[name] = String(r[c.cid]).replace(/[="]/g, '').trim();
    if (c.kind >= 0) {
      const t = typeOf(r[c.kind]);
      if (t) kinds[name] = t;
    }
    days.add(d);
    if (!v.some(Boolean)) continue;
    // Dieselbe Kombination kommt mehrfach vor, etwa bei mehreren Anzeigengruppen. Addieren, nicht überschreiben
    const key = d + '\u0001' + name + '\u0001' + asin,
      o = M.get(key);
    if (o)
      v.forEach((x, i) => {
        o[3 + i] += x;
      });
    else M.set(key, [d, name, asin, ...v]);
    if (!l) blank[name] = 1;
  }
  const out = [...M.values()].map((r) => {
    r[5] = Math.round(r[5] * 100) / 100;
    r[7] = Math.round(r[7] * 100) / 100;
    return r;
  });
  return { rows: out, days: [...days], ids, kinds, lost, other, blank: Object.keys(blank) };
};

const ordersOf = (head, rows, land, vat) => {
  const h = head.map((x) => x.toLowerCase()),
    at = (n) => h.indexOf(n),
    c = {
      d: at('purchase-date'),
      st: at('order-status'),
      ch: at('sales-channel'),
      name: at('product-name'),
      asin: at('asin'),
      q: at('quantity'),
      p: at('item-price'),
      pr: at('item-promotion-discount'),
      is: at('item-status'),
    };
  if (c.q < 0 || c.p < 0) fail('Im Bestellbericht fehlen Menge oder Preis. Gebraucht wird der unveränderte Bericht „Alle Bestellungen“.');
  const m = market(land),
    zone = new Intl.DateTimeFormat('en-CA', { timeZone: m.zone, year: 'numeric', month: '2-digit', day: '2-digit' }),
    cache = {};
  const dayOf = (v) => {
    const k = v.slice(0, 13) + v.slice(19);
    if (cache[k] === undefined) {
      const t = Date.parse(v);
      cache[k] = Number.isNaN(t) ? dayNo(toIso(v)) : dayNo(zone.format(t));
    }
    return cache[k];
  };
  const M = new Map(),
    days = new Set(),
    names = {},
    other = {};
  let lost = 0,
    storno = 0,
    pending = 0;
  for (const r of rows) {
    const d = dayOf(String(r[c.d] || '').trim()),
      asin = (r[c.asin] || '').trim();
    if (d === null || !asin) {
      lost++;
      continue;
    }
    if (c.ch >= 0 && r[c.ch]) {
      const l = landOf(r[c.ch]);
      if (l !== land) {
        const n = /non-amazon/i.test(r[c.ch]) ? 'andere Kanäle' : l;
        other[n] = (other[n] || 0) + 1;
        continue;
      }
    }
    days.add(d);
    if (/cancel|storniert/i.test(r[c.st] || '') || /cancel/i.test((c.is >= 0 && r[c.is]) || '')) {
      storno++;
      continue;
    }
    const q = toNum(r[c.q]) || 0,
      p = toNum(r[c.p]);
    if (c.name >= 0 && r[c.name]) names[asin] = r[c.name];
    if (!q) continue;
    // Offene Bestellungen haben noch keinen Preis. Beim nächsten Import sind sie vollständig
    if (p === null) {
      pending++;
      continue;
    }
    const net = Math.max(0, p - Math.abs((c.pr >= 0 && toNum(r[c.pr])) || 0)) / (1 + vat),
      key = d + '|' + asin,
      o = M.get(key);
    if (o) {
      o[2] += q;
      o[3] += net;
    } else M.set(key, [d, asin, q, net]);
  }
  return {
    rows: [...M.values()].map((r) => {
      r[3] = Math.round(r[3] * 100) / 100;
      return r;
    }),
    days: [...days],
    names,
    lost,
    storno,
    pending,
    other,
  };
};

const campaignsOf = (head, rows, land) => {
  const c = {};
  ['camp', 'land', 'kind', 'pf', 'start', 'budget'].forEach((k) => {
    c[k] = find(head, k);
  });
  const de = isGerman(head),
    out = [],
    other = {};
  for (const r of rows) {
    const name = campKey(r[c.camp]);
    if (!name) continue;
    const l = c.land < 0 ? land : landOf(r[c.land]);
    if (l && l !== land) {
      other[l] = (other[l] || 0) + 1;
      continue;
    }
    out.push({
      name,
      type: c.kind < 0 ? '' : typeOf(r[c.kind]),
      pf: c.pf < 0 ? null : (r[c.pf] || '').trim(),
      start: c.start < 0 ? null : toIso(r[c.start]),
      budget: c.budget < 0 ? null : toNum(r[c.budget], de),
    });
  }
  return { rows: out, noPf: c.pf < 0, other, cutOff: [50, 100, 200, 300].includes(rows.length) };
};

const targetsOf = (head, rows, land) => {
  const c = need(head, ['date', 'camp', 'target', 'cost', 'sales']);
  c.land = find(head, 'land');
  const de = isGerman(head),
    M = new Map(),
    days = new Set(),
    other = {},
    cache = {};
  for (const r of rows) {
    const iso = (cache[r[c.date]] = cache[r[c.date]] === undefined ? toIso(r[c.date]) : cache[r[c.date]]);
    if (!iso) continue;
    const l = c.land < 0 ? land : landOf(r[c.land]);
    if (l && l !== land) {
      other[l] = (other[l] || 0) + 1;
      continue;
    }
    days.add(dayNo(iso));
    const cost = toNum(r[c.cost], de) || 0,
      t = String(r[c.target] || '')
        .trim()
        .toLowerCase()
        .replace(/^asin(?:-expanded)?="?([a-z0-9]{10})"?$/, (_, a) => 'ASIN ' + a.toUpperCase());
    // Automatische Ausrichtungen wie „loose-match“ sind keine Suchbegriffe
    if (!cost || !t || /^(loose|close)-match$|^substitutes$|^complements$|^\*$/.test(t)) continue;
    const key = iso.slice(0, 7) + '\u0001' + campKey(r[c.camp]) + '\u0001' + t,
      o = M.get(key),
      s = toNum(r[c.sales], de) || 0;
    if (o) {
      o[3] += cost;
      o[4] += s;
    } else M.set(key, [iso.slice(0, 7), campKey(r[c.camp]), t, cost, s]);
  }
  return {
    rows: [...M.values()].map((r) => {
      r[3] = Math.round(r[3] * 100) / 100;
      r[4] = Math.round(r[4] * 100) / 100;
      return r;
    }),
    days: [...days],
    other,
  };
};

const costsOf = (head, rows) => {
  const h = head.map((x) => x.toLowerCase()),
    at = (t) => h.findIndex((x) => x.startsWith(t)),
    c = { asin: at('asin'), name: at('name'), make: at('herstellung'), fee: at('provision'), ship: at('lager'), from: at('gültig') };
  const out = [];
  for (const r of rows) {
    const asin = (r[c.asin] || '').trim();
    if (!asin) continue;
    const v = (k) => (c[k] < 0 ? null : toNum(r[c[k]], true)),
      fee = v('fee');
    out.push({
      asin,
      name: c.name < 0 ? '' : r[c.name],
      make: v('make'),
      fee: fee === null ? null : fee > 1 ? fee / 100 : fee,
      ship: v('ship'),
      from: c.from < 0 ? null : toIso(r[c.from]),
    });
  }
  return { rows: out };
};

// Eine Datei lesen. Ergebnis: { type, from, to, rows, notes }
export const readReport = (name, text, project) => {
  const { head, rows } = parseCsv(text);
  if (!rows.length) fail('Die Datei enthält keine Zeilen.');
  const type = detect(head),
    land = project.market;
  if (!type)
    fail(
      'Dieser Bericht wurde nicht erkannt. Gelesen werden „Beworbene Produkte“, „Alle Bestellungen“, die Kampagnenliste, „Targeting“ und die eigene Kostentabelle.',
    );
  const x =
    type === 'ads'
      ? adsOf(head, rows, land)
      : type === 'orders'
        ? ordersOf(head, rows, land, project.vat)
        : type === 'campaigns'
          ? campaignsOf(head, rows, land)
          : type === 'targets'
            ? targetsOf(head, rows, land)
            : costsOf(head, rows);
  if (!x.rows.length) {
    const o = Object.keys(x.other || {});
    fail(
      o.length
        ? `Die Datei enthält nur Daten für ${o.join(', ')}. Dieses Projekt gilt für ${market(land).name}.`
        : 'Die Datei enthält keine verwertbaren Zeilen.',
    );
  }
  const d = x.days || [],
    r = ranges(d);
  return { file: name, type, ...x, days: undefined, from: d.length ? r[0][0] : null, to: d.length ? r[r.length - 1][1] : null, total: rows.length };
};

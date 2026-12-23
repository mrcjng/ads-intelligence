// Rechenkern. load() macht aus einer Projektdatei Tagesreihen, der Rest rechnet nur damit.
// Grundregel: immer Summen, nie gespeicherte Quotienten. ACOS & Co. entstehen erst in kpi().
import { TYPES, costAt } from './project.js';
import { MONAT, MONATK, WT, dayNo, isoDay, langDatum } from './dates.js';
import { cut, div } from './format.js';

export { TYPES };
export let N = 0; // Zahl der Tage im Bericht
export let START = 0; // erster Tag
export let FINAL = 0; // letzter Tag, dessen Verkäufe Amazon fertig zugeordnet hat
export let MONTHS = [],
  MSHORT = [],
  MSTART = [],
  YEAR = '';
export let PRODUCTS = [],
  LIVE = [],
  CAMPS = [],
  PFS = [],
  EVENTS = [],
  TARGETS = [];
export let DATA = { P: {}, C: {} };
export let INFO = {};
let GAP = new Set();
const memo = { eff: {}, noise: {}, judge: {}, impact: {} };

export const prod = (id) => PRODUCTS.find((p) => p.id === id);
export const camp = (id) => CAMPS.find((c) => c.id === id);
export const ev = (id) => EVENTS.find((e) => e.id === id);
export const pairId = (cid, asin) => cid + '\u0001' + asin;
// Eine Kampagne kann mehrere Produkte bewerben. CAMPS enthält je Paar einen Eintrag, gezählt werden Kampagnen
export const nCamps = (list) => new Set(list.map((c) => c.cid)).size;
export const campsOf = (prods) => CAMPS.filter((c) => prods.includes(c.prod));

// ---------- Tage im Bericht ----------
export const mOf = (i) => {
  let m = 0;
  while (m < MONTHS.length - 1 && i >= MSTART[m + 1]) m++;
  return m;
};
export const dOf = (i) => new Date((START + i) * 864e5).getUTCDate();
export const dayLong = (i) => WT[new Date((START + i) * 864e5).getUTCDay()] + ', ' + dOf(i) + '. ' + MONTHS[mOf(i)];
export const dayMed = (i) => dOf(i) + '. ' + MONTHS[mOf(i)];
export const rangeText = (a, b) =>
  a === b ? dayMed(a) : mOf(a) === mOf(b) ? dOf(a) + '. ' + (b === a + 1 ? 'und ' : 'bis ') + dayMed(b) : dayMed(a) + ' bis ' + dayMed(b);
export const iso = (i) => isoDay(START + i);
export const fromIso = (s) => {
  const d = dayNo(s);
  return d === null ? null : Math.max(0, Math.min(N - 1, d - START));
};
export const inRange = (s) => {
  const d = dayNo(s);
  return d !== null && d >= START && d < START + N;
};
export const span = (a, b) => {
  const r = [];
  for (let i = Math.max(0, a); i <= Math.min(N - 1, b); i++) r.push(i);
  return r;
};
export const isGap = (i) => GAP.has(i);
export const dueText = (e) => langDatum(START + e.from + 27, YEAR === '');

// ---------- Laden ----------
export function load(project) {
  Object.values(memo).forEach((m) => Object.keys(m).forEach((k) => delete m[k]));
  const { ads, orders, cover } = project;
  const lo = (r) => (r.length ? r[0][0] : null),
    hi = (r) => (r.length ? r[r.length - 1][1] : null);
  const hasOrders = orders.length > 0;
  let a = lo(cover.ads),
    z = hi(cover.ads);
  let noOverlap = false;
  if (a !== null && hasOrders) {
    // Nur Tage, für die beide Berichte vorliegen, lassen sich vergleichen
    const a2 = Math.max(a, lo(cover.orders)),
      z2 = Math.min(z, hi(cover.orders));
    if (z2 - a2 >= 0) {
      a = a2;
      z = z2;
    } else noOverlap = true;
  }
  START = a === null ? 0 : a;
  N = a === null ? 0 : z - a + 1;
  const useOrders = hasOrders && !noOverlap;
  const asOf = project.imports.filter((x) => x.type === 'ads').reduce((m, x) => Math.max(m, x.at), 0);
  FINAL = Math.min(N - 1, asOf - 14 - START);

  MONTHS = [];
  MSHORT = [];
  MSTART = [];
  const years = new Set();
  for (let i = 0; i < N; i++) {
    const d = new Date((START + i) * 864e5);
    years.add(d.getUTCFullYear());
    if (i === 0 || d.getUTCDate() === 1) {
      MSTART.push(i);
      MONTHS.push([d.getUTCMonth(), d.getUTCFullYear()]);
    }
  }
  YEAR = years.size === 1 ? ' ' + [...years][0] : '';
  MSHORT = MONTHS.map(([m, y]) => MONATK[m] + (YEAR ? '' : ' ' + String(y).slice(2)));
  MONTHS = MONTHS.map(([m, y]) => MONAT[m] + (YEAR ? '' : ' ' + y));
  MSTART.push(N);

  const inCover = (list, d) => list.some((r) => d >= r[0] && d <= r[1]);
  GAP = new Set(span(0, N - 1).filter((i) => !inCover(cover.ads, START + i) || (useOrders && !inCover(cover.orders, START + i))));

  // Produkte
  const row = () => new Float64Array(N),
    P = {},
    raw = {};
  const need = (asin) => (raw[asin] = raw[asin] || { u: row(), rev: row() });
  if (useOrders)
    orders.forEach(([d, asin, u, rev]) => {
      const i = d - START;
      if (i >= 0 && i < N) {
        const r = need(asin);
        r.u[i] += u;
        r.rev[i] += rev;
      }
    });
  const pairs = {},
    open = {};
  ads.forEach(([d, cid, asin0, imp, clk, ad, ord, rev]) => {
    const i = d - START;
    if (i < 0 || i >= N) return;
    const c = project.campaigns[cid],
      asin = asin0 || (c && c.asin) || '';
    if (!asin) {
      open[cid] = (open[cid] || 0) + ad;
      return;
    }
    const id = pairId(cid, asin),
      t = (pairs[id] = pairs[id] || { cid, asin, imp: row(), clk: row(), ad: row(), ord: row(), rev: row(), db: row() });
    t.imp[i] += imp;
    t.clk[i] += clk;
    t.ad[i] += ad;
    t.ord[i] += ord;
    t.rev[i] += rev;
    if (!useOrders) {
      const r = need(asin);
      r.u[i] += ord;
      r.rev[i] += rev;
    } else need(asin);
  });
  const adOf = {};
  Object.values(pairs).forEach((t) => {
    adOf[t.asin] = (adOf[t.asin] || 0) + t.ad.reduce((x, y) => x + y, 0);
  });
  const ratio = {};
  PRODUCTS = Object.keys(raw)
    .map((asin) => {
      const q = project.products[asin] || {},
        r = raw[asin],
        cost = costAt(project, asin, START + N - 1),
        units = r.u.reduce((x, y) => x + y, 0),
        rev = r.rev.reduce((x, y) => x + y, 0);
      const o = { id: asin, asin, name: q.name || asin, short: q.short || q.name || asin, units, rev, ad: adOf[asin] || 0, noAds: !adOf[asin] };
      if (!cost) {
        o.missing = 'Herstellungskosten fehlen';
        return o;
      }
      // Deckungsbeitrag je Tag: Umsatz minus Ware, Versand und Provision. Die Provision rechnet Amazon auf den Bruttopreis
      const db = row(),
        rt = row(),
        all = rev > 0 ? 1 - (cost.fee || 0) * (1 + project.vat) - (((cost.make || 0) + (cost.ship || 0)) * units) / rev : 0;
      let last = all,
        k = null,
        kEnd = -1;
      const many = project.costs.filter((c) => c.asin === asin && c.make != null).length > 1;
      for (let i = 0; i < N; i++) {
        if (many || kEnd < 0) {
          k = costAt(project, asin, START + i);
          kEnd = N;
        }
        db[i] = r.rev[i] - r.u[i] * ((k.make || 0) + (k.ship || 0)) - (k.fee || 0) * (1 + project.vat) * r.rev[i];
        if (r.rev[i] > 0) last = db[i] / r.rev[i];
        rt[i] = last;
      }
      P[asin] = { u: r.u, rev: r.rev, db };
      ratio[asin] = rt;
      return o;
    })
    .sort((x, y) => (x.missing ? 1 : 0) - (y.missing ? 1 : 0) || y.rev - x.rev || y.ad - x.ad);
  LIVE = PRODUCTS.filter((p) => !p.missing).map((p) => p.id);

  // Kampagnen, je beworbenem Produkt ein Eintrag
  const C = {};
  CAMPS = Object.entries(pairs)
    .filter(([, t]) => LIVE.includes(t.asin))
    .map(([id, t]) => {
      const c = project.campaigns[t.cid] || {};
      for (let i = 0; i < N; i++) t.db[i] = t.rev[i] * ratio[t.asin][i];
      C[id] = t;
      let first = 0;
      while (first < N && !t.ad[first] && !t.imp[first]) first++;
      const s = c.start ? dayNo(c.start) : null;
      return {
        id,
        cid: t.cid,
        name: t.cid,
        prod: t.asin,
        type: c.type || 'SP',
        pf: c.pf || 'Ohne Portfolio',
        brand: !!c.brand,
        budget: c.budget,
        started: s,
        start: s !== null && s > START ? s - START : 0,
        first,
        cost: t.ad.reduce((x, y) => x + y, 0),
      };
    })
    .sort((x, y) => y.cost - x.cost);
  PFS = [...new Set(CAMPS.map((c) => c.pf))].sort((x, y) => x.localeCompare(y, 'de'));
  DATA = { P, C };
  TARGETS = project.targets || [];

  // Einflüsse
  const byCid = {};
  CAMPS.forEach((c) => {
    (byCid[c.cid] = byCid[c.cid] || []).push(c);
  });
  const lost = [];
  EVENTS = project.events
    .map((e) => {
      const from = dayNo(e.from) - START,
        to = (e.to ? dayNo(e.to) : dayNo(e.from)) - START;
      if (to < 0 || from > N - 1) {
        lost.push(e);
        return null;
      }
      const o = {
        ...e,
        from: Math.max(0, from),
        to: Math.min(N - 1, to),
        short: e.short || cut(e.title, 30),
        reason: e.reason || (e.kind === 'werbung' ? 'Keine Begründung eingetragen.' : 'Keine Erläuterung eingetragen.'),
      };
      if (e.kind === 'werbung') {
        const list = byCid[e.camp] || [];
        // Nur Produkte, für die die Kampagne rund um die Änderung wirklich lief
        const near = list.filter((c) => {
          const t = C[c.id].ad;
          for (let i = Math.max(0, from - 14); i <= Math.min(N - 1, from + 13); i++) if (t[i] > 0) return true;
          return false;
        });
        const use = near.length ? near : list;
        if (!use.length) {
          lost.push(e);
          return null;
        }
        return { ...o, cid: e.camp, camps: use.map((c) => c.id), prods: [...new Set(use.map((c) => c.prod))] };
      }
      const ps = (e.prods && e.prods.length ? e.prods : LIVE).filter((p) => LIVE.includes(p));
      if (!ps.length) {
        lost.push(e);
        return null;
      }
      return { ...o, prods: ps, all: !e.prods || !e.prods.length, long: to - from >= 14, base: e.base ? e.base.map((d) => dayNo(d) - START) : null };
    })
    .filter(Boolean)
    .sort((x, y) => x.from - y.from)
    .map((e, i) => ({ ...e, no: i + 1 }));

  const miss = PRODUCTS.filter((p) => p.missing);
  INFO = {
    empty: N === 0,
    useOrders,
    hasOrders,
    noOverlap,
    gaps: GAP.size,
    missing: miss,
    missingAd: miss.reduce((s, p) => s + p.ad, 0),
    open: Object.entries(open)
      .map(([cid, ad]) => ({ cid, ad }))
      .sort((x, y) => y.ad - x.ad),
    lost,
    asOf,
  };
}

// ---------- Rechnen ----------
export const add = (days, prods, camps) => {
  const s = { n: days.length, rev: 0, db: 0, u: 0, ad: 0, imp: 0, clk: 0, ord: 0, adrev: 0, addb: 0 };
  prods.forEach((p) => {
    const a = DATA.P[p];
    if (a)
      days.forEach((i) => {
        s.rev += a.rev[i];
        s.db += a.db[i];
        s.u += a.u[i];
      });
  });
  camps.forEach((c) => {
    const a = DATA.C[c.id];
    days.forEach((i) => {
      s.ad += a.ad[i];
      s.imp += a.imp[i];
      s.clk += a.clk[i];
      s.ord += a.ord[i];
      s.adrev += a.rev[i];
      s.addb += a.db[i];
    });
  });
  return s;
};
// campMode: Es zählen nur Verkäufe über Anzeigen, nicht der ganze Umsatz des Produkts
export const kpi = (s, campMode) => ({
  ...s,
  res: (campMode ? s.addb : s.db) - s.ad,
  cost: campMode ? s.adrev - s.addb : s.rev - s.db,
  acos: div(s.ad, s.adrev),
  roas: div(s.adrev, s.ad),
  tacos: div(s.ad, s.rev),
  be: div(s.addb, s.adrev),
  beRoas: div(s.adrev, s.addb),
  marge: div(s.db, s.rev),
  ctr: div(s.clk, s.imp),
  cpc: div(s.ad, s.clk),
  cvr: div(s.ord, s.clk),
});

// Kurze Einflüsse, die einen Vorher-Nachher-Vergleich stören: nicht Werbung, gleiches Produkt, im Zeitfenster
export const disturb = (e) =>
  EVENTS.filter((x) => x.kind !== 'werbung' && !x.long && x.prods.some((p) => e.prods.includes(p)) && x.to >= e.from - 14 && x.from <= e.from + 13);

// Normale Schwankung je Produkt: derselbe Vergleich an allen Tagen, um die herum niemand etwas geändert hat.
// Neun von zehn dieser Scheinvergleiche liegen unter dem Wert. Nur was darüber liegt, bekommt ein klares Urteil.
export const noiseOf = (prods) => {
  const key = [...prods].sort().join(',');
  if (memo.noise[key] != null) return memo.noise[key];
  const ch = EVENTS.filter((x) => x.kind === 'werbung' && x.prods.some((p) => prods.includes(p))).map((x) => x.from),
    all = campsOf(prods),
    D = [];
  const res = new Float64Array(N);
  prods.forEach((p) => {
    const a = DATA.P[p];
    if (a) for (let i = 0; i < N; i++) res[i] += a.db[i];
  });
  all.forEach((c) => {
    const a = DATA.C[c.id];
    for (let i = 0; i < N; i++) res[i] -= a.ad[i];
  });
  const mean = (days) => days.reduce((s, i) => s + res[i], 0) / days.length;
  const collect = (skipOwn) => {
    for (let i = 14; i <= N - 14; i++) {
      if (skipOwn && ch.some((c) => c > i - 14 && c < i + 14)) continue;
      const bad = disturb({ prods, from: i }),
        ok = (d) => !GAP.has(d) && !bad.some((x) => d >= x.from && d <= x.to),
        b = span(i - 14, i - 1).filter(ok),
        a = span(i, i + 13).filter(ok);
      if (b.length < 7 || a.length < 7) continue;
      D.push(Math.abs(mean(a) - mean(b)));
    }
  };
  collect(true);
  // Wer ständig etwas ändert, hat keine ruhigen Tage. Dann zählt der ganze Verlauf, das macht Urteile vorsichtiger
  if (D.length < 20) {
    D.length = 0;
    collect(false);
  }
  D.sort((x, y) => x - y);
  return (memo.noise[key] = D.length ? D[Math.floor(D.length * 0.9)] : Infinity);
};

export const judge = (e, adj = true) => {
  const key = e.id + '|' + adj;
  if (memo.judge[key]) return memo.judge[key];
  const D = disturb(e),
    out = (i) => GAP.has(i) || D.some((x) => i >= x.from && i <= x.to);
  const b0 = span(e.from - 14, e.from - 1).filter((i) => !GAP.has(i)),
    a0 = span(e.from, e.from + 13).filter((i) => !GAP.has(i));
  const before = adj ? b0.filter((i) => !out(i)) : b0,
    after = adj ? a0.filter((i) => !out(i)) : a0;
  const all = campsOf(e.prods),
    own = e.camps.map(camp);
  const x = kpi(add(before, e.prods, all)),
    y = kpi(add(after, e.prods, all));
  const cx = kpi(add(before, e.prods, own)),
    cy = kpi(add(after, e.prods, own));
  const pd = (s, k) => s[k] / (s.n || 1);
  const perDay = pd(y, 'res') - pd(x, 'res'),
    dRev = pd(y, 'rev') - pd(x, 'rev'),
    dAd = pd(y, 'ad') - pd(x, 'ad');
  const solid = dAd * 14 >= 50 && dRev * 14 >= 100;
  const O = EVENTS.filter((q) => q.kind === 'werbung' && q.id !== e.id && Math.abs(q.from - e.from) < 14 && q.prods.some((p) => e.prods.includes(p)));
  const open = e.from + 13 > FINAL,
    thin = before.length < 7 || after.length < 7;
  const noise = noiseOf(e.prods);
  const verdict = open ? 'offen' : thin ? 'duenn' : O.length ? 'gemischt' : Math.abs(perDay) <= noise ? 'unklar' : perDay > 0 ? 'ja' : 'nein';
  return (memo.judge[key] = {
    O,
    noise,
    D,
    before,
    after,
    skipped: adj ? [...b0, ...a0].filter(out) : [],
    x,
    y,
    cx,
    cy,
    pd,
    perDay,
    month: perDay * 30,
    dRev,
    dAd,
    dDb: pd(y, 'db') - pd(x, 'db'),
    marg: solid ? dAd / dRev : null,
    verdict,
    clear: verdict === 'ja' || verdict === 'nein',
    wait: verdict === 'offen' || verdict === 'duenn',
  });
};

// Wirkung eines Einflusses je Tag gegen vergleichbare Tage
export const impactOf = (e, sel) => {
  const prods = sel ? e.prods.filter((p) => sel.includes(p)) : e.prods,
    key = e.id + '|' + prods.join(',');
  if (memo.impact[key]) return memo.impact[key];
  const others = EVENTS.filter((x) => x.kind !== 'werbung' && !x.long && x.id !== e.id && x.prods.some((p) => prods.includes(p)));
  const clean = (i) => !GAP.has(i) && !others.some((x) => i >= x.from && i <= x.to) && !(i >= e.from && i <= e.to);
  const base = (e.base ? span(e.base[0], e.base[1]) : [...span(e.from - 14, e.from - 1), ...span(e.to + 1, e.to + 14)]).filter(clean);
  const days = span(e.from, e.to).filter((i) => !GAP.has(i) && !others.some((x) => i >= x.from && i <= x.to));
  const all = campsOf(prods);
  const x = kpi(add(base, prods, all)),
    y = kpi(add(days, prods, all));
  const perDay = y.res / (y.n || 1) - x.res / (x.n || 1);
  // Wenige Tage schwanken stärker als vierzehn, deshalb wächst die Schwelle bei kurzen Einflüssen
  const noise = noiseOf(prods) * Math.sqrt(14 / Math.max(1, Math.min(14, days.length)));
  return (memo.impact[key] = {
    base,
    days,
    x,
    y,
    perDay,
    noise,
    flat: !days.length || !base.length || Math.abs(perDay) <= noise,
    total: perDay * days.length,
  });
};

export const effectIn = (id, days, sel) => {
  const e = ev(id),
    key = id + '|' + (sel || LIVE).join(',');
  if (!memo.eff[key]) {
    if (e.kind === 'werbung') {
      const j = judge(e),
        hit = e.prods.some((p) => (sel || LIVE).includes(p));
      memo.eff[key] = { perDay: j.clear && hit ? j.perDay : 0, on: (i) => i >= e.from && !GAP.has(i) && e.prods.some((p) => DATA.P[p].u[i] > 0) };
    } else {
      const m = impactOf(e, sel || LIVE);
      memo.eff[key] = { perDay: m.flat ? 0 : m.perDay, on: (i) => m.days.includes(i) };
    }
  }
  const m = memo.eff[key];
  return m.perDay ? m.perDay * days.filter(m.on).length : 0;
};

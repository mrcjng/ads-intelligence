// Musterprojekt „Auerfeld“: Marke, Produkte und Zahlen sind erfunden und jedes Mal gleich.
// Es läuft durch dieselbe Rechnung wie ein eigenes Projekt.
import { dayNo, isoDay } from './dates.js';
import { emptyProject } from './project.js';

const N = 184,
  MSTART = [0, 31, 61, 92, 123, 153, 184],
  BASE = dayNo('2026-05-01');
const di = (m, d) => MSTART[m - 5] + d - 1;
const PRODUCTS = [
  { id: 'flasche', name: 'Trinkflasche 500 ml', short: 'Trinkflasche', asin: 'B0MUSTER01', net: 20.92, db: 7.95, base: 56 },
  { id: 'dose', name: 'Brotdose mit Fächern', short: 'Brotdose', asin: 'B0MUSTER02', net: 25.13, db: 9.55, base: 29 },
  { id: 'becher', name: 'Thermobecher 350 ml', short: 'Thermobecher', asin: 'B0MUSTER03', net: 23.45, db: 7.5, base: 21 },
  { id: 'rucksack', name: 'Rucksack Grundschule', short: 'Rucksack', asin: 'B0MUSTER04', net: 41.93, db: 13.4, base: 8.5 },
  { id: 'deckel', name: 'Ersatzdeckel Trinkflasche', short: 'Ersatzdeckel', asin: 'B0MUSTER05', net: 6.64, db: 2.35, base: 12, noAds: true },
  { id: 'mappe', name: 'Federmappe', short: 'Federmappe', asin: 'B0MUSTER06', missing: 'Herstellungskosten fehlen' },
];
const LIVE = PRODUCTS.filter((p) => !p.missing).map((p) => p.id);
const prod = (id) => PRODUCTS.find((p) => p.id === id);
const AUTO = ['c1', 'c2', 'c3', 'c7', 'c8', 'c11', 'c12'];
// Kosten je Tag, Klickpreis, Conversion, Klickrate
const CAMPS = [
  {
    id: 'c1',
    name: 'SP | Trinkflasche | Marke',
    prod: 'flasche',
    type: 'SP',
    pf: 'Markenschutz',
    resp: 'in',
    spend: 14,
    cpc: 0.28,
    cvr: 0.2,
    ctr: 0.021,
  },
  {
    id: 'c2',
    name: 'SP | Trinkflasche | Generisch exakt',
    prod: 'flasche',
    type: 'SP',
    pf: 'Kernsortiment',
    resp: 'sw',
    spend: 62,
    cpc: 0.62,
    cvr: 0.095,
    ctr: 0.0062,
  },
  {
    id: 'c3',
    name: 'SP | Trinkflasche | Auto',
    prod: 'flasche',
    type: 'SP',
    pf: 'Kernsortiment',
    resp: 'sw',
    spend: 10,
    cpc: 0.45,
    cvr: 0.08,
    ctr: 0.0041,
  },
  {
    id: 'c4',
    name: 'SP | Trinkflasche | Generisch weit',
    prod: 'flasche',
    type: 'SP',
    pf: 'Wachstum',
    resp: 'in',
    spend: 58,
    cpc: 0.66,
    cvr: 0.092,
    ctr: 0.0048,
  },
  {
    id: 'c5',
    name: 'SBV | Trinkflasche | Schulstart',
    prod: 'flasche',
    type: 'SBV',
    pf: 'Saison Schule',
    resp: 'in',
    spend: 16,
    cpc: 0.82,
    cvr: 0.086,
    ctr: 0.0094,
    start: di(8, 3),
  },
  {
    id: 'c6',
    name: 'SD | Trinkflasche | Retargeting',
    prod: 'flasche',
    type: 'SD',
    pf: 'Wachstum',
    resp: 'in',
    spend: 20,
    cpc: 0.54,
    cvr: 0.036,
    ctr: 0.0019,
    start: di(9, 14),
  },
  { id: 'c7', name: 'SP | Brotdose | Marke', prod: 'dose', type: 'SP', pf: 'Markenschutz', resp: 'in', spend: 7, cpc: 0.27, cvr: 0.21, ctr: 0.023 },
  {
    id: 'c8',
    name: 'SP | Brotdose | Generisch exakt',
    prod: 'dose',
    type: 'SP',
    pf: 'Kernsortiment',
    resp: 'sw',
    spend: 34,
    cpc: 0.58,
    cvr: 0.088,
    ctr: 0.0066,
  },
  {
    id: 'c9',
    name: 'SP | Brotdose | Wortgruppe',
    prod: 'dose',
    type: 'SP',
    pf: 'Kernsortiment',
    resp: 'in',
    spend: 35,
    cpc: 0.52,
    cvr: 0.06,
    ctr: 0.0051,
  },
  {
    id: 'c10',
    name: 'SB | Brotdose | Banner',
    prod: 'dose',
    type: 'SB',
    pf: 'Saison Schule',
    resp: 'in',
    spend: 15,
    cpc: 0.74,
    cvr: 0.094,
    ctr: 0.0078,
    start: di(5, 11),
  },
  {
    id: 'c11',
    name: 'SP | Thermobecher | Marke',
    prod: 'becher',
    type: 'SP',
    pf: 'Markenschutz',
    resp: 'in',
    spend: 4,
    cpc: 0.26,
    cvr: 0.2,
    ctr: 0.02,
  },
  {
    id: 'c12',
    name: 'SP | Thermobecher | Generisch exakt',
    prod: 'becher',
    type: 'SP',
    pf: 'Kernsortiment',
    resp: 'sw',
    spend: 25,
    cpc: 0.6,
    cvr: 0.091,
    ctr: 0.0059,
  },
  {
    id: 'c13',
    name: 'SP | Thermobecher | Fremde ASINs',
    prod: 'becher',
    type: 'SP',
    pf: 'Wachstum',
    resp: 'in',
    spend: 9,
    cpc: 0.5,
    cvr: 0.058,
    ctr: 0.0028,
  },
  {
    id: 'c14',
    name: 'SP | Rucksack | Marke',
    prod: 'rucksack',
    type: 'SP',
    pf: 'Markenschutz',
    resp: 'in',
    spend: 5,
    cpc: 0.3,
    cvr: 0.092,
    ctr: 0.018,
  },
  {
    id: 'c15',
    name: 'SP | Rucksack | Generisch exakt',
    prod: 'rucksack',
    type: 'SP',
    pf: 'Kernsortiment',
    resp: 'in',
    spend: 9,
    cpc: 0.7,
    cvr: 0.051,
    ctr: 0.0055,
  },
  {
    id: 'c16',
    name: 'SP | Rucksack | Generisch weit',
    prod: 'rucksack',
    type: 'SP',
    pf: 'Wachstum',
    resp: 'in',
    spend: 33,
    cpc: 0.84,
    cvr: 0.046,
    ctr: 0.0044,
  },
  {
    id: 'c17',
    name: 'SBV | Rucksack | Weihnachten',
    prod: 'rucksack',
    type: 'SBV',
    pf: 'Wachstum',
    resp: 'in',
    spend: 36,
    cpc: 0.95,
    cvr: 0.02,
    ctr: 0.0087,
    start: di(10, 26),
  },
];
// Ein Satz je Einfluss für Leser ohne Amazon-Kenntnisse steht in plain
const EVENTS = [
  {
    id: 'banner',
    kind: 'werbung',
    from: di(5, 11),
    camps: ['c10'],
    prods: ['dose'],
    short: 'Banner Brotdose gestartet',
    title: 'Sponsored-Brands-Banner für die Brotdose gestartet',
    reason: 'Die Marke soll oben in den Suchergebnissen stehen, wenn Eltern nach Brotdosen suchen.',
  },
  {
    id: 'zielacos',
    kind: 'werbung',
    from: di(6, 8),
    camps: ['c2'],
    prods: ['flasche'],
    short: 'Ziel-ACOS gesenkt',
    title: 'Ziel-ACOS der Trinkflasche von 35 auf 30 % gesenkt',
    reason: 'Neue Vorgabe an die Software: weniger bezahlen für Suchbegriffe, die kaum noch wachsen.',
  },
  {
    id: 'prime',
    kind: 'markt',
    from: di(6, 23),
    to: di(6, 26),
    prods: ['flasche', 'dose', 'becher', 'rucksack', 'deckel'],
    short: 'Prime Day',
    title: 'Prime Day bringt vier Ausnahmetage',
    reason: 'Amazon-weiter Aktionstag. Er hebt alle Produkte, unabhängig davon, wer die Werbung steuert.',
  },
  {
    id: 'sommer',
    kind: 'markt',
    from: di(7, 20),
    to: di(9, 1),
    prods: ['flasche', 'dose'],
    long: true,
    base: [di(7, 1), di(7, 19)],
    short: 'Sommerferien NRW',
    title: 'Sommerferien in Nordrhein-Westfalen',
    reason: 'In den Ferien fehlt der tägliche Schulbedarf. Zum Ferienende zieht er wieder an.',
  },
  {
    id: 'video1',
    kind: 'werbung',
    from: di(8, 3),
    camps: ['c5'],
    prods: ['flasche'],
    short: 'Video Schulstart',
    title: 'Videokampagne zum Schulstart für die Trinkflasche gestartet',
    reason: 'Vor dem Schulanfang Aufmerksamkeit bei Eltern aufbauen.',
  },
  {
    id: 'buybox',
    kind: 'betrieb',
    from: di(8, 10),
    to: di(8, 14),
    prods: ['flasche'],
    short: 'Buy Box verloren',
    title: 'Buy Box der Trinkflasche fünf Tage verloren',
    reason: 'Ein Wiederverkäufer war günstiger. Ohne Buy Box schaltet Amazon die meisten Anzeigen nicht aus.',
  },
  {
    id: 'schule',
    kind: 'markt',
    from: di(9, 2),
    to: di(9, 7),
    prods: ['flasche', 'dose'],
    base: [di(9, 8), di(9, 21)],
    short: 'Schulanfang NRW',
    title: 'Schulanfang in Nordrhein-Westfalen treibt den Schulbedarf',
    reason: 'In der ersten Schulwoche kaufen Familien mehr Trinkflaschen und Brotdosen.',
  },
  {
    id: 'retarget',
    kind: 'werbung',
    from: di(9, 14),
    camps: ['c6'],
    prods: ['flasche'],
    short: 'Retargeting gestartet',
    title: 'Sponsored-Display-Kampagne für die Trinkflasche gestartet',
    reason: 'Tipp aus einem Gespräch mit Amazon: Besucher der Produktseite erneut ansprechen.',
  },
  {
    id: 'negativ',
    kind: 'werbung',
    from: di(9, 22),
    camps: ['c9'],
    prods: ['dose'],
    short: 'Suchbegriffe ausgeschlossen',
    title: '14 Suchbegriffe ohne Kauf bei der Brotdose ausgeschlossen',
    reason: 'Begriffe wie „brotdose zum bemalen“ kosteten jeden Tag Geld und brachten seit Juli keinen Verkauf.',
  },
  {
    id: 'budget',
    kind: 'werbung',
    from: di(10, 1),
    camps: ['c4'],
    prods: ['flasche'],
    short: 'Budget Trinkflasche verdoppelt',
    title: 'Tagesbudget für „Generisch weit“ von 60 auf 120 € erhöht',
    reason: 'Vor den Prime Deal Days mehr Sichtbarkeit aufbauen und die Nachfrage danach mitnehmen.',
  },
  {
    id: 'deal',
    kind: 'markt',
    from: di(10, 6),
    to: di(10, 7),
    prods: ['flasche', 'dose', 'becher', 'rucksack', 'deckel'],
    short: 'Prime Deal Days',
    title: 'Prime Deal Days bringen zwei Ausnahmetage',
    reason: 'Amazon-weiter Aktionstag. Er hebt alle Produkte, unabhängig davon, wer die Werbung steuert.',
  },
  {
    id: 'gebot',
    kind: 'werbung',
    from: di(10, 8),
    camps: ['c12'],
    prods: ['becher'],
    short: 'Gebote Thermobecher erhöht',
    title: 'Gebote für den Thermobecher um 20 % angehoben',
    reason: 'Automatische Anpassung: Die Software erwartet zum Herbst mehr Suchen nach Thermobechern.',
  },
  {
    id: 'lager',
    kind: 'betrieb',
    from: di(10, 12),
    to: di(10, 16),
    prods: ['becher'],
    base: [di(10, 8), di(10, 31)],
    short: 'Thermobecher ausverkauft',
    title: 'Thermobecher fünf Tage ausverkauft',
    reason: 'Der Bestand bei Amazon stand auf null, die Nachlieferung traf erst am 17. Oktober ein.',
  },
  {
    id: 'ferien',
    kind: 'markt',
    from: di(10, 17),
    to: di(10, 31),
    prods: ['flasche', 'dose'],
    long: true,
    base: [di(10, 8), di(10, 16)],
    short: 'Herbstferien NRW',
    title: 'Herbstferien in Nordrhein-Westfalen dämpfen den Schulbedarf',
    reason: 'In den Ferien kaufen Familien weniger Trinkflaschen und Brotdosen.',
  },
  {
    id: 'listing',
    kind: 'betrieb',
    from: di(10, 19),
    to: di(10, 20),
    prods: ['dose'],
    base: [di(10, 17), di(10, 31)],
    short: 'Brotdose gesperrt',
    title: 'Angebotsseite der Brotdose zwei Tage gesperrt',
    reason: 'Amazon verlangte einen fehlenden Nachweis zum Lebensmittelkontakt. Nach dem Einreichen war die Seite wieder online.',
  },
  {
    id: 'video2',
    kind: 'werbung',
    from: di(10, 26),
    camps: ['c17'],
    prods: ['rucksack'],
    open: true,
    short: 'Video Rucksack',
    title: 'Videokampagne für den Rucksack gestartet',
    reason: 'Der Rucksack soll vor Weihnachten bekannter werden.',
  },
];
const ev = (id) => EVENTS.find((e) => e.id === id);
const inEv = (i, id) => {
  const e = ev(id);
  return i >= e.from && i <= (e.to || e.from);
};
const SEASON = {
  flasche: [
    [0, 0.92],
    [45, 1.04],
    [80, 1.06],
    [110, 1.09],
    [122, 1.06],
    [130, 1],
    [183, 1],
  ],
  dose: [
    [0, 0.86],
    [60, 0.9],
    [95, 1.08],
    [122, 1.08],
    [130, 1],
    [183, 1],
  ],
  becher: [
    [0, 0.74],
    [60, 0.6],
    [100, 0.66],
    [137, 0.93],
    [183, 1.03],
  ],
  rucksack: [
    [0, 0.95],
    [50, 1.2],
    [80, 1.8],
    [108, 1.8],
    [126, 1.1],
    [135, 1],
    [183, 1],
  ],
  deckel: [
    [0, 0.95],
    [183, 1.02],
  ],
};
const lerp = (pts, x) => {
  for (let k = 1; k < pts.length; k++)
    if (x <= pts[k][0]) {
      const [a, b] = pts[k - 1],
        [c, d] = pts[k];
      return b + ((d - b) * (x - a)) / (c - a);
    }
  return pts[pts.length - 1][1];
};

const generate = () => {
  let s = 20261031;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const nz = (w) => 1 + (rnd() + rnd() - 1) * w;
  const WD = [1.08, 1.06, 1.02, 1, 0.98, 0.93, 0.95]; // So..Sa
  const P = {},
    C = {};
  LIVE.forEach((p) => {
    P[p] = { u: [], rev: [], db: [] };
  });
  CAMPS.forEach((c) => {
    C[c.id] = { imp: [], clk: [], ad: [], ord: [], rev: [], db: [], acc: rnd() };
  });
  for (let i = 0; i < N; i++) {
    const wd = WD[(5 + i) % 7]; // 1. Mai 2026 = Freitag
    const f = {},
      dem = {},
      off = {};
    LIVE.forEach((p) => {
      let x = lerp(SEASON[p], i),
        d = 1;
      const school = p === 'flasche' || p === 'dose';
      if (school && inEv(i, 'sommer')) x *= 0.93;
      if (school && inEv(i, 'schule')) x *= 1.15 - (i - di(9, 2)) * 0.012;
      if (school && inEv(i, 'ferien')) x *= 0.9;
      if (inEv(i, 'prime')) d = { flasche: 2.1, dose: 1.85, becher: 1.5, rucksack: 1.7, deckel: 1.2 }[p];
      if (inEv(i, 'deal')) d = { flasche: 2.35, dose: 2, becher: 1.75, rucksack: 1.5, deckel: 1.25 }[p];
      f[p] = x * wd;
      dem[p] = d;
      off[p] = false;
    });
    off.becher = inEv(i, 'lager');
    off.dose = inEv(i, 'listing');
    const bb = inEv(i, 'buybox');
    // zusätzliche Stück je Tag durch Werbeänderungen (ohne Verkäufe, die ohnehin gekommen wären)
    const plus = {
      flasche: (i < di(6, 8) ? 0.5 : 0) + (i >= di(8, 3) ? 2.7 : 0) + (i >= di(9, 14) ? 0.9 : 0) + (i >= di(10, 1) ? 2.2 : 0),
      dose: (i >= di(5, 11) ? 2.4 : 0) - (i >= di(9, 22) ? 0.05 : 0),
      becher: i >= di(10, 8) ? 4 : 0,
      rucksack: i >= di(10, 26) ? 0.6 : 0,
      deckel: 0,
    };
    const start = { flasche: 52.4, dose: 26.7, becher: 21, rucksack: 8.5, deckel: 12 };
    LIVE.forEach((p) => {
      const q = prod(p);
      let u = (start[p] + plus[p]) * f[p] * dem[p] * nz(0.055);
      if (off[p]) u = 0;
      if (p === 'flasche' && bb) u *= 0.36;
      u = Math.round(u);
      P[p].u.push(u);
      P[p].rev.push(u * q.net);
      P[p].db.push(u * q.db);
    });
    CAMPS.forEach((c) => {
      const o = C[c.id],
        q = prod(c.prod);
      let sp = c.spend,
        cpc = c.cpc,
        cvr = c.cvr;
      const live = i >= (c.start || 0) && !off[c.prod];
      if (c.id === 'c2' && i < di(6, 8)) {
        sp *= 1.2;
        cpc *= 1.09;
        cvr *= 0.965;
      }
      if (c.id === 'c4' && i >= di(10, 1)) {
        sp = 116;
        cpc = 0.79;
        cvr = 0.073;
      }
      if (c.id === 'c9' && i >= di(9, 22)) {
        sp = 22.5;
        cvr = 0.092;
        cpc = 0.53;
      }
      if (c.id === 'c12' && i >= di(10, 8)) {
        sp = 39;
        cpc = 0.69;
        cvr = 0.107;
      }
      const x = f[c.prod],
        special = dem[c.prod] > 1;
      sp *= Math.pow(x, 0.6) * nz(0.09) * (special ? (AUTO.includes(c.id) ? 1.45 : 1.06) : 1);
      if (special) {
        cvr *= 1.5;
      }
      if (c.prod === 'flasche' && bb) {
        sp *= 0.12;
        cvr *= 0.5;
      }
      if (!live) sp = 0;
      cpc *= nz(0.05);
      const clk = Math.round(sp / cpc);
      const ad = Math.round(clk * cpc * 100) / 100;
      o.acc += clk * cvr * Math.pow(x, 0.25);
      const ord = Math.min(Math.floor(o.acc), P[c.prod].u[i]);
      o.acc -= Math.floor(o.acc);
      o.clk.push(clk);
      o.ad.push(ad);
      o.imp.push(clk ? Math.round(clk / (c.ctr * nz(0.12))) : 0);
      o.ord.push(ord);
      o.rev.push(ord * q.net);
      o.db.push(ord * q.db);
    });
  }
  return { P, C };
};
const WERBUNG = [
  ['trinkflasche kinder 500 ml', 0.05, 0.034],
  ['trinkflasche schule auslaufsicher', 0.033, 0.021],
  ['edelstahl trinkflasche kinder', 0.026, 0.0165],
  ['trinkflasche grundschule', 0.012, 0.009],
];
const MAKE = { flasche: 5.3, dose: 6.85, becher: 7.6, rucksack: 14.2, deckel: 1.6 };
const PLAIN = {
  budget: 'Tagesbudget einer Trinkflaschen-Kampagne von 60 auf 120 € verdoppelt',
  prime: 'Amazon-weite Aktion, hebt alle Produkte unabhängig von der Werbung.',
  deal: 'Amazon-weite Aktion, hebt alle Produkte unabhängig von der Werbung.',
  sommer: 'In den Ferien fehlt der tägliche Schulbedarf.',
  schule: 'In der ersten Schulwoche kaufen Familien mehr.',
  ferien: 'In den Ferien kaufen Familien weniger Schulbedarf.',
  buybox: 'Ein Wiederverkäufer war günstiger, eigene Anzeigen liefen kaum noch.',
  lager: 'Die Nachlieferung traf erst am 17. Oktober ein.',
  listing: 'Amazon verlangte einen fehlenden Nachweis zum Lebensmittelkontakt.',
};

let ready = null;
export const demoProject = () => {
  if (ready) return structuredClone(ready);
  const p = emptyProject('Auerfeld'),
    D = generate(),
    asin = (id) => prod(id).asin,
    name = (id) => CAMPS.find((c) => c.id === id).name,
    r2 = (v) => Math.round(v * 100) / 100;
  p.demo = true;
  p.cats[1].name = 'Musterbid';
  PRODUCTS.forEach((q) => {
    p.products[q.asin] = { name: q.name, short: q.short };
    if (!q.missing) p.costs.push({ asin: q.asin, from: null, make: MAKE[q.id], fee: 0.15, ship: q.net * (1 - 0.15 * 1.19) - q.db - MAKE[q.id] });
  });
  LIVE.forEach((id) =>
    D.P[id].u.forEach((u, i) => {
      if (u) p.orders.push([BASE + i, asin(id), u, u * prod(id).net]);
    }),
  );
  for (let i = 0; i < N; i++) p.orders.push([BASE + i, asin('mappe'), 3 + (i % 3), (3 + (i % 3)) * 11.76]);
  const START = {
      c1: '2024-02-12',
      c2: '2024-02-12',
      c3: '2024-02-12',
      c4: '2025-09-01',
      c7: '2024-02-12',
      c8: '2024-02-12',
      c9: '2025-01-20',
      c11: '2025-03-03',
      c12: '2025-03-03',
      c13: '2026-02-09',
      c14: '2025-06-02',
      c15: '2025-06-02',
      c16: '2026-03-16',
    },
    BUDGET = { c2: 80, c4: 120, c12: 45, c16: 40, c17: 40, c8: 40, c9: 30 };
  CAMPS.forEach((c) => {
    p.campaigns[c.name] = {
      type: c.type,
      pf: c.pf,
      budget: BUDGET[c.id] || 25,
      start: c.start ? isoDay(BASE + c.start) : START[c.id] || '2025-01-20',
      resp: c.resp,
      brand: c.pf === 'Markenschutz',
      asin: '',
    };
    const t = D.C[c.id];
    for (let i = 0; i < N; i++)
      if (t.imp[i] || t.ad[i]) p.ads.push([BASE + i, c.name, asin(c.prod), t.imp[i], t.clk[i], t.ad[i], t.ord[i], t.rev[i]]);
  });
  // Doppelte Suchbegriffe als Monatswerte
  MSTART.slice(0, 6).forEach((a, m) => {
    const sum = (id, k) => D.C[id][k].slice(a, MSTART[m + 1]).reduce((x, y) => x + y, 0),
      mon = isoDay(BASE + a).slice(0, 7);
    WERBUNG.forEach(([t, s2, s4]) => {
      [
        ['c2', s2],
        ['c4', s4],
      ].forEach(([id, s]) => p.targets.push([mon, name(id), t, r2(sum(id, 'ad') * s), r2(sum(id, 'rev') * s)]));
    });
  });
  p.events = EVENTS.map((e) => ({
    id: e.id,
    kind: e.kind,
    from: isoDay(BASE + e.from),
    to: isoDay(BASE + (e.to || e.from)),
    title: e.title,
    short: e.short,
    reason: e.reason,
    plain: PLAIN[e.id],
    ...(e.camps ? { camp: name(e.camps[0]) } : { prods: e.prods.length === LIVE.length ? [] : e.prods.map(asin) }),
    ...(e.base ? { base: e.base.map((d) => isoDay(BASE + d)) } : {}),
  }));
  p.cover = { ads: [[BASE, BASE + N - 1]], orders: [[BASE, BASE + N - 1]] };
  const im = (at, a, b) => {
    const from = BASE + a,
      to = BASE + b;
    p.imports.push(
      { type: 'ads', file: 'Beworbene_Produkte.csv', at: dayNo(at), from, to },
      { type: 'orders', file: 'Alle_Bestellungen.txt', at: dayNo(at), from: BASE + Math.max(a, a === 0 ? 0 : a + 14), to },
    );
  };
  im('2026-08-01', 0, 91);
  im('2026-09-01', 78, 122);
  im('2026-10-01', 109, 152);
  im('2026-11-14', 139, 183);
  p.imports.push({ type: 'campaigns', file: 'Kampagnen.csv', at: dayNo('2026-11-14'), from: null, to: null });
  ready = p;
  return structuredClone(p);
};

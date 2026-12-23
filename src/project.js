// Aufbau einer Projektdatei. Alles, was gespeichert wird, steht hier.
//
//   ads      [Tag, Kampagnenschlüssel, ASIN, Impressionen, Klicks, Kosten, Käufe, Verkäufe netto]
//   orders   [Tag, ASIN, Stück, Umsatz netto]
//   targets  [Monat JJJJ-MM, Kampagnenschlüssel, Suchbegriff, Kosten, Verkäufe]
//
// Tage sind ganze Zahlen (siehe dates.js), Beträge ohne Mehrwertsteuer.
import { dayNo, mergeRanges } from './dates.js';

export const VERSION = 1;
export const TYPES = [
  { id: 'SP', name: 'Sponsored Products' },
  { id: 'SB', name: 'Sponsored Brands' },
  { id: 'SBV', name: 'Sponsored Brands Video' },
  { id: 'SD', name: 'Sponsored Display' },
];
export const MARKETS = [
  { id: 'DE', name: 'Amazon.de', land: 'Deutschland', zone: 'Europe/Berlin', vat: 0.19 },
  { id: 'FR', name: 'Amazon.fr', land: 'Frankreich', zone: 'Europe/Paris', vat: 0.2 },
  { id: 'IT', name: 'Amazon.it', land: 'Italien', zone: 'Europe/Rome', vat: 0.22 },
  { id: 'ES', name: 'Amazon.es', land: 'Spanien', zone: 'Europe/Madrid', vat: 0.21 },
  { id: 'NL', name: 'Amazon.nl', land: 'Niederlande', zone: 'Europe/Amsterdam', vat: 0.21 },
  { id: 'BE', name: 'Amazon.com.be', land: 'Belgien', zone: 'Europe/Brussels', vat: 0.21 },
];
export const market = (id) => MARKETS.find((m) => m.id === id) || MARKETS[0];
export const CATS = [
  { id: 'in', cat: 'Intern', name: '' },
  { id: 'sw', cat: 'Software', name: '' },
  { id: 'a1', cat: 'Agentur 1', name: '' },
  { id: 'a2', cat: 'Agentur 2', name: '' },
  { id: 'ac', cat: 'Amazon Consultant', name: '' },
];

export const emptyProject = (name = 'Mein Projekt', land = 'DE') => ({
  app: 'ads-intelligence',
  v: VERSION,
  name,
  market: land,
  vat: market(land).vat,
  demo: false,
  saved: null,
  products: {},
  campaigns: {},
  cats: CATS.map((c) => ({ ...c })),
  costs: [],
  ads: [],
  orders: [],
  targets: [],
  events: [],
  decisions: {},
  imports: [],
  cover: { ads: [], orders: [] },
});

// Kampagnen haben im Kampagnen-Export keine ID. Der Name ist deshalb der gemeinsame Schlüssel.
export const campKey = (name) => String(name || '').trim();

export const guessType = (name) => {
  if (/\bSBV\b|video/i.test(name)) return 'SBV';
  if (/\bSB\b|\bHSA\b|banner/i.test(name)) return 'SB';
  if (/\bSD\b|display|retargeting/i.test(name)) return 'SD';
  return 'SP';
};
export const guessBrand = (name) => /(^|[^a-zäöü])(marke|brand|branded|markenschutz|defen[cs]e)([^a-zäöü]|$)/i.test(name);

export const touchCampaign = (p, name) => {
  const k = campKey(name);
  if (!p.campaigns[k]) p.campaigns[k] = { type: guessType(k), pf: '', budget: null, start: null, resp: '', brand: guessBrand(k), asin: '' };
  return k;
};
export const shortName = (t) => {
  const w = String(t || '')
    .replace(/[|,;(].*$/, '')
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .join(' ');
  return w.length > 28 ? w.slice(0, 27).trim() + '…' : w;
};
export const touchProduct = (p, asin, title) => {
  if (!p.products[asin]) p.products[asin] = { name: '', short: '' };
  const q = p.products[asin];
  if (title && !q.name) {
    q.name = title;
    if (!q.short) q.short = shortName(title);
  }
  return q;
};

// Kosten je Stück, gültig ab einem Tag. make und ship netto in Euro, fee als Anteil vom Bruttopreis
export const costAt = (p, asin, day) => {
  let best = null;
  for (const c of p.costs) {
    if (c.asin !== asin || c.make == null) continue;
    const from = c.from ? dayNo(c.from) : -Infinity;
    if (from <= day && (!best || from >= best.f)) best = { ...c, f: from };
  }
  // Vor dem ersten Eintrag gilt der früheste, sonst fehlte jedem Rückblick der Anfang
  if (!best)
    best =
      p.costs.filter((c) => c.asin === asin && c.make != null).sort((a, b) => String(a.from || '').localeCompare(String(b.from || '')))[0] || null;
  return best;
};

export const addCover = (p, kind, from, to) => {
  p.cover[kind] = mergeRanges([...p.cover[kind], [from, to]]);
};

// Alte oder fremde Dateien sauber abweisen
export const readProject = (text) => {
  let p;
  try {
    p = JSON.parse(text);
  } catch (e) {
    throw new Error('Die Datei ist keine Projektdatei von Ads Intelligence.');
  }
  if (!p || p.app !== 'ads-intelligence') throw new Error('Die Datei ist keine Projektdatei von Ads Intelligence.');
  if (p.v > VERSION) throw new Error('Die Projektdatei stammt aus einer neueren Fassung des Tools. Bitte zuerst das Tool aktualisieren.');
  const e = emptyProject();
  return { ...e, ...p, cover: { ...e.cover, ...(p.cover || {}) } };
};

// Gelesene Berichte ins Projekt übernehmen
import { dayNo } from '../dates.js';
import { addCover, campKey, touchCampaign, touchProduct } from '../project.js';

const inCover = (list, d) => list.some((r) => d >= r[0] && d <= r[1]);
const countDays = (list, from, to) => {
  let old = 0;
  for (let d = from; d <= to; d++) if (inCover(list, d)) old++;
  return { neu: to - from + 1 - old, alt: old };
};

// Umbenannte Kampagnen behalten ihre Geschichte: gleiche ID, neuer Name
const rename = (p, from, to) => {
  if (!p.campaigns[to]) p.campaigns[to] = { ...p.campaigns[from] };
  else p.campaigns[to] = { ...p.campaigns[from], ...Object.fromEntries(Object.entries(p.campaigns[to]).filter(([, v]) => v)) };
  delete p.campaigns[from];
  p.ads.forEach((r) => {
    if (r[1] === from) r[1] = to;
  });
  p.targets.forEach((r) => {
    if (r[1] === from) r[1] = to;
  });
  p.events.forEach((e) => {
    if (e.camp === from) e.camp = to;
  });
};

// Sponsored-Brands-Zeilen nennen kein Land. Sie zählen, wenn die Kampagne im Projekt bekannt ist
// oder die Datei ohnehin nur ein Land enthält
export const unsure = (p, x) => (x.type !== 'ads' || !Object.keys(x.other).length ? [] : x.blank.filter((n) => !p.campaigns[n]));

export const preview = (p, x) => {
  if (x.type === 'campaigns') {
    const neu = x.rows.filter((r) => !p.campaigns[campKey(r.name)]).length;
    return `${x.rows.length} Kampagnen` + (neu ? `, davon ${neu} neu` : '');
  }
  if (x.type === 'costs') return `${x.rows.length} Produkte`;
  if (x.type === 'targets') return `${x.rows.length} Suchbegriffe je Monat und Kampagne`;
  const { neu, alt } = countDays(p.cover[x.type], x.from, x.to);
  return [neu ? `${neu} ${neu === 1 ? 'neuer Tag' : 'neue Tage'}` : '', alt ? `${alt} erneuert` : ''].filter(Boolean).join(', ');
};

export const notes = (p, x) => {
  const L = [],
    o = Object.entries(x.other || {}).filter(([k]) => k !== 'andere Kanäle');
  if (o.length)
    L.push(`${o.reduce((s, [, n]) => s + n, 0).toLocaleString('de-DE')} Zeilen anderer Länder übersprungen (${o.map(([k]) => k).join(', ')})`);
  const u = unsure(p, x);
  if (u.length) L.push(`${u.length} Kampagnen ohne Land übersprungen. Zuerst die Kampagnenliste einlesen, dann diese Datei noch einmal`);
  if (x.type === 'campaigns' && x.noPf) L.push('Die Spalte Portfolio fehlt. Sie muss vor dem Export eingeblendet sein');
  if (x.cutOff) L.push(`Genau ${x.total} Zeilen: Die Liste ist wahrscheinlich abgeschnitten. In Amazon Ads mehr Ergebnisse je Seite einstellen`);
  if (x.storno) L.push(`${x.storno} Stornos nicht gezählt`);
  if (x.pending) L.push(`${x.pending} offene Bestellungen ohne Preis nicht gezählt`);
  if (x.lost) L.push(`${x.lost} Zeilen ohne Datum oder Zuordnung übersprungen`);
  return L;
};

export const apply = (p, x, at) => {
  const done = { file: x.file, type: x.type, from: x.from, to: x.to, at, info: preview(p, x) };
  if (x.type === 'ads') {
    const skip = new Set(unsure(p, x)),
      known = {};
    Object.entries(p.campaigns).forEach(([k, c]) => {
      if (c.id) known[c.id] = k;
    });
    Object.entries(x.ids).forEach(([name, id]) => {
      if (id && known[id] && known[id] !== name && !x.ids[known[id]]) rename(p, known[id], name);
    });
    const rows = x.rows.filter((r) => !skip.has(r[1])),
      camps = new Set(rows.map((r) => r[1]));
    p.ads = p.ads.filter((r) => !(r[0] >= x.from && r[0] <= x.to && camps.has(r[1]))).concat(rows);
    camps.forEach((k) => {
      touchCampaign(p, k);
      if (x.ids[k]) p.campaigns[k].id = x.ids[k];
      if (x.kinds[k]) p.campaigns[k].type = x.kinds[k];
    });
    rows.forEach((r) => {
      if (r[2]) touchProduct(p, r[2]);
    });
    addCover(p, 'ads', x.from, x.to);
  } else if (x.type === 'orders') {
    // Am ersten und letzten Tag kann die Datei mitten am Tag beginnen oder enden. Dort gilt der größere Wert
    const edge = (d) => d === x.from || d === x.to,
      old = new Map();
    p.orders.forEach((r) => {
      if (edge(r[0])) old.set(r[0] + '|' + r[1], r);
    });
    const M = new Map(x.rows.map((r) => [r[0] + '|' + r[1], r]));
    old.forEach((r, k) => {
      const n = M.get(k);
      if (!n || n[2] < r[2]) M.set(k, r);
    });
    p.orders = p.orders.filter((r) => r[0] < x.from || r[0] > x.to).concat([...M.values()]);
    Object.entries(x.names).forEach(([a, n]) => touchProduct(p, a, n));
    x.rows.forEach((r) => touchProduct(p, r[1]));
    addCover(p, 'orders', x.from, x.to);
  } else if (x.type === 'campaigns') {
    x.rows.forEach((r) => {
      const k = touchCampaign(p, r.name),
        c = p.campaigns[k];
      if (r.type) c.type = r.type;
      if (r.pf !== null) c.pf = r.pf;
      if (r.start) c.start = r.start;
      if (r.budget !== null) c.budget = r.budget;
    });
  } else if (x.type === 'targets') {
    const months = new Set(x.rows.map((r) => r[0])),
      camps = new Set(x.rows.map((r) => r[1]));
    p.targets = p.targets.filter((r) => !(months.has(r[0]) && camps.has(r[1]))).concat(x.rows);
  } else if (x.type === 'costs') {
    x.rows.forEach((r) => {
      const q = touchProduct(p, r.asin);
      if (r.name) q.short = r.name;
      if (!q.name) q.name = r.name || r.asin;
      const from = r.from && dayNo(r.from) !== null ? r.from : null,
        i = p.costs.findIndex((c) => c.asin === r.asin && (c.from || null) === from),
        c = { asin: r.asin, from, make: r.make, fee: r.fee === null ? 0.15 : r.fee, ship: r.ship || 0 };
      if (i >= 0) p.costs[i] = c;
      else p.costs.push(c);
    });
  }
  p.imports.push(done);
  return done;
};

// Tage als ganze Zahl seit dem 1.1.1970, unabhängig von Zeitzone und Sommerzeit
export const dayNo = (iso) => {
  const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!p) return null;
  const t = Date.UTC(+p[1], +p[2] - 1, +p[3]) / 864e5;
  return isoDay(t) === iso ? t : null;
};
export const isoDay = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
export const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const MONATK = ['Jan.', 'Feb.', 'März', 'April', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
export const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
export const langDatum = (n, year = true) => {
  const d = new Date(n * 864e5);
  return d.getUTCDate() + '. ' + MONAT[d.getUTCMonth()] + (year ? ' ' + d.getUTCFullYear() : '');
};
export const today = () => {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
};
// Zusammenhängende Bereiche aus einer Menge von Tagen
export const ranges = (days) => {
  const L = [...days].sort((a, b) => a - b),
    out = [];
  for (const d of L) {
    const r = out[out.length - 1];
    if (r && d <= r[1] + 1) r[1] = Math.max(r[1], d);
    else out.push([d, d]);
  }
  return out;
};
export const mergeRanges = (list) => {
  const L = list.map((r) => [...r]).sort((a, b) => a[0] - b[0]),
    out = [];
  for (const x of L) {
    const r = out[out.length - 1];
    if (r && x[0] <= r[1] + 1) r[1] = Math.max(r[1], x[1]);
    else out.push(x);
  }
  return out;
};

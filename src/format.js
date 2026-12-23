// Zahlen und Texte auf Deutsch
export const NB = '\u00a0';
export const nf = (v, d = 0) => new Intl.NumberFormat('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }).format(Math.abs(v));
// Ein gerundeter Nullwert bekommt kein Minuszeichen
export const neg = (v, d = 0) => Number(Math.abs(v).toFixed(d)) !== 0 && v < 0;
export const eur = (v, d = 0) => (v == null ? '–' : (neg(v, d) ? '−' : '') + nf(v, d) + NB + '€');
export const sgn = (v, d = 0) => (neg(v, d) ? '−' : '+') + nf(v, d) + NB + '€';
export const pct = (v, d = 1) => (v == null ? '–' : (neg(v * 100, d) ? '−' : '') + nf(v * 100, d) + NB + '%');
export const num = (v, d = 0) => (v == null ? '–' : nf(v, d));
export const cut = (t, n) => (t.length > n ? t.slice(0, n - 1).trim() + '…' : t);
export const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const klein = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const WORT = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
export const wort = (n) => WORT[n] || String(n);
// Zahl und folgendes Wort nicht trennen
export const nn = (s) => s.replace(/ (\d)/g, NB + '$1');
export const div = (a, b) => (b ? a / b : null);

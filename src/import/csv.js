// CSV und Textdateien mit Tabulator lesen. Gibt Kopfzeile und Zeilen als Arrays zurück
export const decode = (buf) => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch (e) {
    return new TextDecoder('windows-1252').decode(buf);
  }
};
const delimiter = (line) => {
  const n = { '\t': 0, ';': 0, ',': 0 };
  let q = false;
  for (const c of line) {
    if (c === '"') q = !q;
    else if (!q && c in n) n[c]++;
  }
  return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
};
export const parseCsv = (text) => {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  // Manche Exporte beginnen mit Leerzeilen
  text = text.replace(/^(\s*\r?\n)+/, '');
  const end = text.indexOf('\n'),
    sep = delimiter(end < 0 ? text : text.slice(0, end)),
    len = text.length;
  // Tabulator-Berichte aus Seller Central setzen keine Anführungszeichen, dort sind sie Teil des Textes
  const quotes = sep !== '\t',
    rows = [];
  let row = [],
    i = 0;
  while (i < len) {
    let v;
    if (quotes && text[i] === '"') {
      let j = i + 1;
      v = '';
      for (;;) {
        const k = text.indexOf('"', j);
        if (k < 0) {
          v += text.slice(j);
          i = len;
          break;
        }
        v += text.slice(j, k);
        if (text[k + 1] === '"') {
          v += '"';
          j = k + 2;
        } else {
          i = k + 1;
          break;
        }
      }
      while (i < len && text[i] !== sep && text[i] !== '\n') i++;
    } else {
      let j = i;
      while (j < len && text[j] !== sep && text[j] !== '\n') j++;
      v = text.slice(i, j);
      i = j;
    }
    if (v.endsWith('\r')) v = v.slice(0, -1);
    row.push(v);
    if (i >= len) break;
    if (text[i] === '\n') {
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else if (i === len - 1) row.push('');
    i++;
  }
  if (row.length && (row.length > 1 || row[0] !== '')) rows.push(row);
  const head = (rows.shift() || []).map((h) => h.trim());
  return { head, rows };
};

// Zahlen in deutscher und englischer Schreibweise, mit oder ohne Währung
export const toNum = (v, de) => {
  if (v == null) return null;
  let s = String(v)
    .replace(/[^\d.,\-−()]/g, '')
    .replace('−', '-');
  if (!/\d/.test(s)) return null;
  const minus = /^\(.*\)$/.test(s) || s.includes('-');
  s = s.replace(/[()-]/g, '');
  const c = s.lastIndexOf(','),
    p = s.lastIndexOf('.');
  if (c >= 0 && p >= 0) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (c >= 0) s = s.match(/,/g).length > 1 || (!de && s.length - c === 4) ? s.replace(/,/g, '') : s.replace(',', '.');
  else if (p >= 0) s = s.match(/\./g).length > 1 || (de && /[€$£]/.test(String(v)) && s.length - p === 4) ? s.replace(/\./g, '') : s;
  const n = parseFloat(s);
  return Number.isFinite(n) ? (minus ? -n : n) : null;
};

const M = {
  jan: 1,
  feb: 2,
  mär: 3,
  mar: 3,
  mrz: 3,
  apr: 4,
  mai: 5,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  okt: 10,
  oct: 10,
  nov: 11,
  dez: 12,
  dec: 12,
};
const p2 = (n) => String(n).padStart(2, '0');
// "Aug 19, 2026", "19. Aug. 2026", "19.08.2026", "19/08/2026", "2026-08-19"
export const toIso = (v) => {
  const s = String(v || '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(s);
  if (m) return `${m[3]}-${p2(m[2])}-${p2(m[1])}`;
  m = /^([A-Za-zäöüÄÖÜ]{3})[a-zäöü]*\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(s);
  if (m && M[m[1].toLowerCase()]) return `${m[3]}-${p2(M[m[1].toLowerCase()])}-${p2(m[2])}`;
  m = /^(\d{1,2})\.?\s+([A-Za-zäöüÄÖÜ]{3})[a-zäöü]*\.?,?\s+(\d{4})$/.exec(s);
  if (m && M[m[2].toLowerCase()]) return `${m[3]}-${p2(M[m[2].toLowerCase()])}-${p2(m[1])}`;
  return null;
};

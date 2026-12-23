import test from 'node:test';
import assert from 'node:assert/strict';
import { demoProject } from '../src/demo.js';
import * as E from '../src/engine.js';
import { Report } from '../src/report.js';

globalThis.window = { scrollTo() {}, addEventListener() {}, removeEventListener() {} };
globalThis.document = { getElementById: () => null };
export const mount = (project) => {
  E.load(project);
  const r = new Report({
    project,
    isGap: E.isGap,
    nav() {},
    onTab() {},
    update(f) {
      f(project);
      E.load(project);
    },
  });
  r.props = r.props || {};
  r.props = {
    project,
    isGap: E.isGap,
    nav() {},
    onTab() {},
    update(f) {
      f(project);
      E.load(project);
    },
  };
  r.setState = (u) => {
    r.state = { ...r.state, ...(typeof u === 'function' ? u(r.state) : u) };
  };
  return r;
};
const walk = (x, path = '') => {
  if (x === undefined) throw new Error('undefined in ' + path);
  if (typeof x === 'number' && Number.isNaN(x)) throw new Error('NaN in ' + path);
  if (typeof x === 'string' && /NaN|undefined|Infinity|\[object/.test(x)) throw new Error(path + ': ' + x.slice(0, 120));
  if (Array.isArray(x)) x.forEach((y, i) => walk(y, path + '[' + i + ']'));
  else if (x && typeof x === 'object' && !(x instanceof Set) && !['project', 'info'].includes(path.split('.').pop()))
    Object.entries(x).forEach(([k, v]) => {
      if (v !== undefined) walk(v, path + '.' + k);
    });
};
export { walk };

test('Alle Zeiträume und Filter ergeben vollständige Texte', () => {
  const r = mount(demoProject());
  let n = 0;
  const F = [
    {},
    { prods: ['B0MUSTER03'] },
    { types: ['SD'] },
    { pfs: ['Wachstum'] },
    { resps: ['sw'] },
    { prods: ['B0MUSTER05'] },
    { resps: ['a1'] },
  ];
  for (const t of [
    ...[0, 1, 2, 3, 4, 5].map((month) => ({ mode: 'monat', month })),
    { mode: 'gesamt' },
    { mode: 'frei', from: 100, to: 112 },
    { mode: 'frei', from: 3, to: 3 },
  ])
    for (const f of F)
      for (const page of [false, true])
        for (const metric of ['res', 'acos', 'rev']) {
          r.setState({ prods: [], types: [], pfs: [], resps: [], ...t, ...f, page, metric, sel: null });
          walk(r.renderVals(), 'v');
          n++;
        }
  assert.ok(n > 300);
});
test('Vorschläge im Muster', () => {
  const r = mount(demoProject()),
    v = r.renderVals();
  console.log(v.dlHead, v.dl.map((x) => '\n  - ' + x.t + ' | ' + x.s).join(''));
  console.log(v.kwHead, v.kwCols, v.kw, v.kwSum);
  assert.ok(v.dl.length >= 4);
});
test('Einfluss eintragen, bearbeiten, löschen', () => {
  const p = demoProject(),
    r = mount(p),
    ev = { preventDefault() {} };
  r.form({});
  r.setState({ fD: '2026-09-01', fC: 'SP | Thermobecher | Fremde ASINs' });
  r.renderVals().saveInf(ev);
  assert.match(r.state.iErr, /geändert/);
  r.setState({ iW: 'Fremde ASINs ausgeschlossen' });
  r.renderVals().saveInf(ev);
  assert.equal(p.events.length, 17);
  assert.equal(r.state.iform, false);
  assert.equal(r.state.month, 4);
  const id = p.events[16].id;
  r.editEvent(id);
  assert.equal(r.state.iW, 'Fremde ASINs ausgeschlossen');
  r.setState({ iW: 'Fremde ASINs raus' });
  r.renderVals().saveInf(ev);
  assert.equal(p.events.length, 17);
  assert.equal(p.events[16].title, 'Fremde ASINs raus');
  r.drop(id);
  assert.equal(p.events.length, 16);
  r.form({ iK: 'betrieb', iA: '2026-10-25', iB: '2026-10-21', iW: 'x', iP: ['B0MUSTER04'] });
  r.renderVals().saveInf(ev);
  assert.match(r.state.iErr, /Ende/);
});
test('Fragen an die Zahlen', () => {
  const r = mount(demoProject());
  for (const q of [
    'Warum ist der ACOS gestiegen?',
    'Welche Kampagnen liegen über dem Break-even?',
    'Welche Werbeänderungen haben sich gelohnt?',
    'Wie war der TACOS der Brotdose im August?',
    'Hat sich das höhere Budget gelohnt?',
    'Welches Produkt bringt am meisten?',
    'Warum hat sich das Ergebnis verändert?',
    'Was ist mit der Federmappe?',
    'bla',
  ]) {
    r.renderVals();
    const a = r.answer(q);
    walk({ ...a, go: null }, q);
    console.log('?', q, '→', a.text.slice(0, 170));
  }
});

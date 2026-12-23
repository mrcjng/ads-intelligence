import test from 'node:test';
import assert from 'node:assert/strict';
import { demoProject } from '../src/demo.js';
import * as E from '../src/engine.js';

test('Musterprojekt ergibt die Oktoberzahlen des Entwurfs', () => {
  E.load(demoProject());
  assert.equal(E.N, 184);
  const k = E.kpi(E.add(E.span(153, 183), E.LIVE, E.CAMPS));
  assert.equal(Math.round(k.res), 20015);
  assert.equal(Math.round(k.rev), 89746);
  assert.equal(Math.round(k.ad), 12419);
  assert.equal(k.acos.toFixed(3), '0.264');
  assert.equal(k.tacos.toFixed(3), '0.138');
});
test('Urteile wie im Entwurf', () => {
  const j = (id) => E.judge(E.ev(id));
  assert.equal(j('budget').verdict, 'nein');
  assert.equal(Math.round(j('budget').month), -1246);
  assert.equal(j('gebot').verdict, 'ja');
  assert.equal(Math.round(j('gebot').month), 624);
  assert.equal(j('banner').verdict, 'unklar');
  assert.equal(j('video2').verdict, 'offen');
  assert.equal(E.dueText(E.ev('video2')), '22. November');
  assert.equal(Math.round(E.impactOf(E.ev('lager')).total), -682);
  assert.equal(E.impactOf(E.ev('sommer')).flat, true);
});

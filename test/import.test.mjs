import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { demoProject } from '../src/demo.js';
import { emptyProject, readProject } from '../src/project.js';
import { decode, parseCsv, toIso, toNum } from '../src/import/csv.js';
import { detect, landOf, readReport } from '../src/import/reports.js';
import { apply, notes } from '../src/import/apply.js';
import { dayNo, isoDay } from '../src/dates.js';
import * as E from '../src/engine.js';

const file = (n) => decode(fs.readFileSync(new URL('../beispiel/' + n, import.meta.url)));
const all = () => {
  const p = emptyProject('Auerfeld'),
    at = dayNo('2026-11-14');
  for (const n of ['Kampagnen.csv', 'Beworbene_Produkte.csv', 'Alle_Bestellungen.txt', 'Targeting.csv', 'Kosten.csv'])
    apply(p, readReport(n, file(n), p), at);
  return p;
};

test('Zahlen in beiden Schreibweisen', () => {
  for (const [t, de, v] of [
    ['1.177,46 €', true, 1177.46],
    ['€1,177.46', false, 1177.46],
    ['16.27', false, 16.27],
    ['16,27', true, 16.27],
    ['0,07', true, 0.07],
    ['1,234', false, 1234],
    ['1.234 €', true, 1234],
    ['105743', true, 105743],
    ['', true, null],
    ['–', true, null],
    ['-3,5', true, -3.5],
  ])
    assert.equal(toNum(t, de), v, t);
});
test('Datumsangaben', () => {
  for (const [t, v] of [
    ['Aug 19, 2026', '2026-08-19'],
    ['19.08.2026', '2026-08-19'],
    ['01/06/2020', '2020-06-01'],
    ['2026-08-19', '2026-08-19'],
    ['19. Aug. 2026', '2026-08-19'],
    ['Okt. 3, 2026', '2026-10-03'],
    ['12', null],
  ])
    assert.equal(toIso(t), v, t);
});
test('CSV mit Anführungszeichen, Trennzeichen und Zeilenumbruch', () => {
  assert.deepEqual(parseCsv('\ufeffa,b\n"x, ""y""",2\n"z\nz",\n').rows, [
    ['x, "y"', '2'],
    ['z\nz', ''],
  ]);
  assert.deepEqual(parseCsv('a;b\r\n1;2\r\n').rows, [['1', '2']]);
  assert.deepEqual(parseCsv('a\tb\n5" Rohr\t2\n').rows, [['5" Rohr', '2']]);
});
test('Marktplätze', () => {
  for (const [t, v] of [
    ['AMAZON_DE', 'DE'],
    ['UAMAZON_FR', 'FR'],
    ['Amazon.de', 'DE'],
    ['Deutschland', 'DE'],
    ['Germany', 'DE'],
    ['Amazon.com.be', 'BE'],
    ['', ''],
  ])
    assert.equal(landOf(t), v, t);
});
test('Deutsche Spaltenköpfe werden erkannt', () => {
  assert.equal(
    detect(['Bundesland', 'Kampagnenname', 'Land', 'Typ', 'Kampagnenstartdatum', 'Betrag des Kampagnenbudgets', 'Gesamtkosten']),
    'campaigns',
  );
  assert.equal(detect(['Datum', 'Kampagnenname', 'Beworbene ASIN', 'Klicks', 'Gesamtkosten']), 'ads');
  assert.equal(detect(['irgendwas']), null);
});
test('Beispieldateien ergeben denselben Bericht wie das Muster', () => {
  E.load(demoProject());
  const k = (m) => E.kpi(E.add(E.span(...m), E.LIVE, E.CAMPS)),
    want = [k([153, 183]), k([92, 122])];
  const p = all();
  // Sponsored Brands kommt ohne ASIN und muss einmal zugeordnet werden
  E.load(p);
  assert.equal(E.INFO.open.length, 3);
  p.campaigns['SB | Brotdose | Banner'].asin = 'B0MUSTER02';
  p.campaigns['SBV | Trinkflasche | Schulstart'].asin = 'B0MUSTER01';
  p.campaigns['SBV | Rucksack | Weihnachten'].asin = 'B0MUSTER04';
  E.load(p);
  assert.equal(E.INFO.open.length, 0);
  assert.equal(E.N, 184);
  [k([153, 183]), k([92, 122])].forEach((x, i) => {
    for (const f of ['rev', 'ad', 'res', 'adrev', 'ord', 'u'])
      assert.ok(Math.abs(x[f] - want[i][f]) <= Math.max(1, Math.abs(want[i][f]) * 0.002), `${f}: ${x[f]} statt ${want[i][f]}`);
  });
  assert.equal(p.campaigns['SB | Brotdose | Banner'].type, 'SB');
  assert.equal(p.campaigns['SP | Trinkflasche | Marke'].pf, 'Markenschutz');
  assert.equal(p.campaigns['SP | Trinkflasche | Marke'].brand, true);
});
test('Stornos und andere Länder zählen nicht', () => {
  const p = emptyProject(),
    x = readReport('a', file('Alle_Bestellungen.txt'), p);
  assert.ok(x.storno > 0);
  assert.ok(x.other.FR > 0);
  assert.ok(!JSON.stringify(x).includes('Musterstadt'));
});
test('Zweimal einlesen ändert nichts', () => {
  const p = all(),
    a = JSON.stringify([p.ads.length, p.orders.length, p.ads.reduce((s, r) => s + r[5], 0).toFixed(2), p.orders.reduce((s, r) => s + r[2], 0)]);
  for (const n of ['Beworbene_Produkte.csv', 'Alle_Bestellungen.txt', 'Targeting.csv', 'Kosten.csv']) apply(p, readReport(n, file(n), p), 1);
  assert.equal(
    JSON.stringify([p.ads.length, p.orders.length, p.ads.reduce((s, r) => s + r[5], 0).toFixed(2), p.orders.reduce((s, r) => s + r[2], 0)]),
    a,
  );
  assert.equal(p.costs.length, 5);
});
test('Umbenannte Kampagne behält Verlauf und Einflüsse', () => {
  const p = all(),
    t = file('Beworbene_Produkte.csv').replaceAll('SP | Brotdose | Wortgruppe', 'SP | Brotdose | Phrase'),
    n = p.ads.filter((r) => r[1] === 'SP | Brotdose | Wortgruppe').length;
  p.events.push({ id: 'x', kind: 'werbung', camp: 'SP | Brotdose | Wortgruppe', from: '2026-09-22', to: '2026-09-22', title: 'Test' });
  p.campaigns['SP | Brotdose | Wortgruppe'].resp = 'in';
  apply(p, readReport('neu', t, p), 1);
  assert.equal(p.ads.filter((r) => r[1] === 'SP | Brotdose | Phrase').length, n);
  assert.ok(!p.campaigns['SP | Brotdose | Wortgruppe']);
  assert.equal(p.events[0].camp, 'SP | Brotdose | Phrase');
  assert.equal(p.campaigns['SP | Brotdose | Phrase'].resp, 'in');
});
test('Mehrere Länder ohne Kampagnenliste: Sponsored Brands wird nicht geraten', () => {
  const h = 'Campaign name,Advertised product ID,Advertised product marketplace,Date,Impressions,Clicks,Total cost,Purchases,Sales\n',
    p = emptyProject();
  const x = readReport(
    'a',
    h +
      'A,B0AAAAAAA1,AMAZON_DE,"Aug 01, 2026",10,1,1.00,0,0\nB,B0AAAAAAA1,AMAZON_ES,"Aug 01, 2026",10,1,1.00,0,0\nC,,,"Aug 01, 2026",10,1,5.00,0,0\n',
    p,
  );
  assert.match(notes(p, x).join(' '), /ohne Land/);
  apply(p, x, 1);
  assert.deepEqual(
    p.ads.map((r) => r[1]),
    ['A'],
  );
});
test('Verständliche Fehler', () => {
  const p = emptyProject();
  assert.throws(() => readReport('a', 'x,y\n1,2\n', p), /nicht erkannt/);
  assert.throws(
    () =>
      readReport(
        'a',
        'Campaign name,Advertised product ID,Day of month,Impressions,Clicks,Total cost,Purchases,Sales\nA,B0AAAAAAA1,3,1,1,1,1,1\n',
        p,
      ),
    /Tag des Monats/,
  );
  assert.throws(
    () =>
      readReport(
        'a',
        'Campaign name,Advertised product ID,Advertised product marketplace,Date,Impressions,Clicks,Total cost,Purchases,Sales\nA,B0AAAAAAA1,AMAZON_ES,"Aug 01, 2026",1,1,1,1,1\n',
        p,
      ),
    /nur Daten für ES/,
  );
  assert.throws(() => readProject('{"a":1}'), /keine Projektdatei/);
  assert.throws(() => readProject('{"app":"ads-intelligence","v":99}'), /neueren Fassung/);
});
test('Lücken, geänderte Kosten und fehlende Bestellungen', () => {
  const p = demoProject();
  p.orders = [];
  p.cover.orders = [];
  E.load(p);
  assert.equal(E.INFO.useOrders, false);
  assert.ok(E.LIVE.length >= 4);
  const q = demoProject();
  q.cover.ads = [
    [q.cover.ads[0][0], q.cover.ads[0][0] + 60],
    [q.cover.ads[0][0] + 71, q.cover.ads[0][1]],
  ];
  E.load(q);
  assert.equal(E.INFO.gaps, 10);
  assert.ok(E.isGap(65));
  const r = demoProject();
  E.load(r);
  const a = E.kpi(E.add(E.span(153, 183), ['B0MUSTER01'], [])).db;
  r.costs.push({ asin: 'B0MUSTER01', from: '2026-10-01', make: 6.3, fee: 0.15, ship: r.costs[0].ship });
  E.load(r);
  const b = E.add(E.span(153, 183), ['B0MUSTER01'], []);
  assert.equal(Math.round(a - b.db), Math.round(b.u));
  assert.equal(isoDay(E.START), '2026-05-01');
});

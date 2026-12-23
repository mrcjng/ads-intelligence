// Schreibt den Musterbericht so in Dateien, wie Amazon sie exportiert. Zum Ausprobieren des Einlesens und für die Tests.
import fs from 'node:fs';
import { demoProject } from '../src/demo.js';
import { isoDay } from '../src/dates.js';

const p = demoProject(),
  out = (n, t) => {
    fs.writeFileSync('beispiel/' + n, t);
    console.log(n, (t.length / 1024).toFixed(0) + ' KB');
  };
const EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const us = (d) => {
  const [y, m, t] = isoDay(d).split('-');
  return `"${EN[m - 1]} ${t}, ${y}"`;
};
const names = Object.keys(p.campaigns),
  id = (n) => String(100000000000001 + names.indexOf(n) * 7);

out(
  'Beworbene_Produkte.csv',
  '\ufeff' +
    [
      'Budget currency,Campaign ID,Campaign name,Ad group ID,Ad group name,Advertised product ID,Advertised product marketplace,Advertised product SKU,Date,Impressions,Clicks,Total cost,Detail page views,Purchases,Sales,Units sold,Sales (promoted),Sales (halo)',
      ...p.ads.map(([d, c, a, imp, clk, ad, ord, rev]) => {
        const sb = /^SBV? /.test(c);
        return `EUR,"=""${id(c)}""",${c},"=""${id(c)}9""",${c},${sb ? '' : a},${sb ? '' : 'AMAZON_DE'},${sb ? '' : 'AF-' + a.slice(-2)},${us(d)},${imp},${clk},${ad.toFixed(2)},,${ord},${rev.toFixed(2)},${ord},${rev.toFixed(2)},0.00`;
      }),
    ].join('\n') +
    '\n',
);

out(
  'Kampagnen.csv',
  '\ufeff' +
    [
      'State,Campaign name,Country,Status code,Status,Type,Targeting,Portfolio name,Campaign bid strategy,Campaign start date,Campaign end date,Campaign budget amount (converted),Campaign budget amount,Cost type,Impressions,Clicks,Total cost,Purchases,Sales,ACOS,ROAS',
      ...names.map((n) => {
        const c = p.campaigns[n],
          [y, m, t] = c.start.split('-'),
          b = `€${c.budget.toFixed(2)}`;
        return `ENABLED,${n},Germany,CAMPAIGN_STATUS_ENABLED,Delivering,${c.type === 'SB' ? 'SB2' : c.type},MANUAL,${c.pf},Dynamic bidding (down only),${t}/${m}/${y},,${b},${b},CPC,0,0,€0.00,0,€0.00,0,0`;
      }),
    ].join('\n') +
    '\n',
);

// Eine Zeile je Bestellung, dazu ein paar Stornos, offene Bestellungen und ein anderes Land
const head =
  'amazon-order-id\tmerchant-order-id\tpurchase-date\tlast-updated-date\torder-status\tfulfillment-channel\tsales-channel\torder-channel\tship-service-level\tproduct-name\tsku\tasin\titem-status\tquantity\tcurrency\titem-price\titem-tax\tshipping-price\tshipping-tax\tgift-wrap-price\tgift-wrap-tax\titem-promotion-discount\tship-promotion-discount\tship-city\tship-state\tship-postal-code\tship-country\tpromotion-ids';
const L = [head];
let n = 0;
const line = (d, a, q, price, o = {}) => {
  n++;
  const t = `${isoDay(d)}T${String(6 + (n % 14)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}:11+00:00`,
    nr = `302-${String(1000000 + n)}-${String(7000000 + n * 3)}`;
  L.push(
    [
      nr,
      nr,
      t,
      t,
      o.st || 'Shipped',
      'Amazon',
      o.ch || 'Amazon.de',
      '',
      'Expedited',
      p.products[a].name,
      'AF-' + a.slice(-2),
      a,
      o.st || 'Shipped',
      q,
      'EUR',
      price,
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      'Musterstadt',
      '',
      '00000',
      'DE',
      '',
    ].join('\t'),
  );
};
p.orders.forEach(([d, a, u, net]) => {
  const g = ((net / u) * 1.19).toFixed(2);
  let rest = u;
  while (rest > 0) {
    const q = Math.min(rest, 1 + (n % 6));
    line(d, a, q, (g * q).toFixed(2));
    rest -= q;
  }
  if ((d + u) % 41 === 0) line(d, a, 1, g, { st: 'Cancelled' });
  if ((d + u) % 97 === 0) line(d, a, 1, g, { ch: 'Amazon.fr' });
});
out('Alle_Bestellungen.txt', L.join('\n') + '\n');

const p2 = (v) => v.toFixed(2).replace('.', ',');
out(
  'Kosten.csv',
  '\ufeff' +
    [
      'ASIN;Name;Herstellung oder Einkauf;Provision in %;Lager und Versand;Gültig ab',
      ...p.costs.map((c) => `${c.asin};${p.products[c.asin].short};${p2(c.make)};15,0;${p2(c.ship)};`),
    ].join('\r\n') +
    '\r\n',
);

out(
  'Targeting.csv',
  '\ufeff' +
    [
      'Budget currency,Date,Campaign ID,Campaign name,Ad group ID,Ad group name,Targeting,Targeting match type,Advertised product marketplace,Target ID,Target bid,Target type,Target status,Impressions,Clicks,Total cost,Purchases,Sales,Units sold',
      ...p.targets.map(([m, c, t, ad, s], i) => {
        const [y, mo] = m.split('-');
        return `EUR,"${EN[mo - 1]} 15, ${y}","=""${id(c)}""",${c},"=""1""",${c},${t},EXACT,AMAZON_DE,${900 + i},0.60,,ENABLED,900,40,${ad.toFixed(2)},4,${s.toFixed(2)},4`;
      }),
    ].join('\n') +
    '\n',
);

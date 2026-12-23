import { Component } from 'preact';
import { CAMPS, LIVE, add, ev, impactOf, judge, kpi, rangeText, span } from '../engine.js';
import { eur, pct, sgn } from '../format.js';
import { KIND, VERDICT } from '../report.js';
import { Start } from './start.jsx';

// Der Verlauf auf der Startseite zeigt August bis Oktober aus dem Muster
const V0 = 92,
  V1 = 183,
  SIGNS = ['buybox', 'negativ', 'budget', 'deal', 'lager'],
  KURZ = { negativ: 'Begriffe ausgeschlossen', budget: 'Budget verdoppelt' };
const TINT = { werbung: ['#123A2F', '#FFFFFF'], betrieb: ['#FFFFFF', '#10261F'], markt: ['#3B47A8', '#FFFFFF'] };
const BRAND = "font-family:'National Park','Schibsted Grotesk',Arial,sans-serif;";
export class StartSeite extends Component {
  constructor(props) {
    super(props);
    this.state = { w: 1360, sel: 'budget' };
    this.ref = (el) => {
      if (this.ro) {
        this.ro.disconnect();
        this.ro = null;
      }
      if (!el) return;
      const m = () => {
        const w = Math.round(el.offsetWidth);
        if (w && Math.abs(w - this.state.w) > 1) this.setState({ w });
      };
      this.ro = new ResizeObserver(m);
      this.ro.observe(el);
      m();
    };
  }
  componentWillUnmount() {
    if (this.ro) this.ro.disconnect();
  }
  renderVals() {
    const { w, sel } = this.state,
      n = V1 - V0 + 1,
      step = w / n,
      phone = w < 700,
      cx = (i) => (i - V0 + 0.5) * step,
      pad = phone ? 12 : Math.max(16, Math.min(64, w * 0.05));
    const val = span(V0, V1).map((i) => kpi(add([i], LIVE, CAMPS)).res),
      TOP = Math.max(...val),
      plotH = phone ? 150 : 250,
      th = phone ? 50 : 60,
      fh = phone ? 44 : 54;
    const L = SIGNS.filter((id) => !phone || id !== 'buybox').map(ev),
      tiers = [];
    const F = L.map((e) => {
      const name = (phone && KURZ[e.id]) || e.short,
        x = cx(e.from),
        wd = Math.round(Math.max(name.length * (phone ? 7.4 : 9), rangeText(e.from, e.to).length * 7.2) + (phone ? 34 : 42)),
        flip = x + wd > w - 12,
        left = flip ? Math.max(2, x - wd) : x;
      let t = 0;
      while ((tiers[t] || []).some((o) => left < o[1] + 8 && left + wd > o[0] - 8)) t++;
      (tiers[t] = tiers[t] || []).push([left, left + wd]);
      return { e, name, x, wd, flip, left, t };
    });
    const sky = Math.max(
        ...F.map((f) => {
          let u = 0;
          for (let i = Math.max(0, Math.floor(f.left / step) - 1); i <= Math.min(n - 1, Math.ceil((f.left + f.wd) / step)); i++)
            u = Math.max(u, val[i]);
          return f.t * th + fh + 16 - plotH * (1 - u / TOP);
        }),
        0,
      ),
      H = sky + plotH,
      y = (v) => sky + plotH * (1 - Math.max(0, v) / TOP);
    const path =
      'M0 ' +
      H +
      'L0 ' +
      y(val[0]).toFixed(1) +
      val.map((v, i) => 'L' + ((i + 0.5) * step).toFixed(1) + ' ' + y(v).toFixed(1)).join('') +
      'L' +
      w +
      ' ' +
      y(val[n - 1]).toFixed(1) +
      'L' +
      w +
      ' ' +
      H +
      'Z';
    const flags = F.map(({ e, name, x, wd, flip, left, t }) => {
      const on = e.id === sel,
        [bg, fg] = TINT[e.kind],
        top = t * th,
        yv = y(val[e.from - V0]);
      return {
        t: name,
        d: rangeText(e.from, e.to),
        on,
        pick: () => this.setState({ sel: e.id }),
        s: `position:absolute;left:${left.toFixed(1)}px;top:${top}px;width:${wd}px;height:${fh}px;padding:0;border:0;font:inherit;cursor:pointer;z-index:${on ? 4 : 3};background:${bg};color:${fg};text-align:${flip ? 'right' : 'left'};clip-path:${flip ? 'polygon(12px 0,100% 0,100% 100%,12px 100%,0 50%)' : 'polygon(0 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,0 100%)'}`,
        i: `display:block;box-sizing:border-box;height:${fh}px;padding:${phone ? 4 : 6}px ${flip ? 12 : 22}px 0 ${flip ? 22 : 12}px;${on ? `background:linear-gradient(${fg},${fg}) ${flip ? 'right 12px' : 'left 12px'} bottom 4px/calc(100% - 34px) 3px no-repeat` : ''}`,
        a: `display:block;${BRAND}font-size:${phone ? 14 : 16}px;font-weight:700;line-height:${phone ? 18 : 20}px;white-space:nowrap`,
        p: `position:absolute;left:${(x - (on ? 1.5 : 0.75)).toFixed(1)}px;top:${top + 10}px;width:${on ? 3 : 1.5}px;height:${Math.max(0, yv - top - 10).toFixed(1)}px;background:${bg};z-index:${on ? 2 : 1}`,
        q: on
          ? `position:absolute;left:${(x - 1.5).toFixed(1)}px;top:${yv.toFixed(1)}px;width:3px;height:${Math.max(0, H - yv).toFixed(1)}px;background:#F4B8AB;z-index:2`
          : 'display:none',
      };
    });
    const e = ev(sel),
      ad = e.kind === 'werbung',
      o = { title: e.title, meta: rangeText(e.from, e.to) + ', ' + KIND[e.kind].one, reason: e.reason };
    if (ad) {
      const j = judge(e, true),
        pd = (s, k) => s[k] / (s.n || 1);
      Object.assign(o, {
        verdict: VERDICT[j.verdict],
        amount: sgn(j.month) + ' im Monat',
        ja: j.verdict === 'ja',
        nein: j.verdict === 'nein',
        rows: [
          ['Werbung pro Tag', pd(j.x, 'ad'), pd(j.y, 'ad')],
          ['Deckungsbeitrag vor Werbung', pd(j.x, 'db'), pd(j.y, 'db')],
          ['Bleibt nach Werbung', pd(j.x, 'res'), pd(j.y, 'res')],
        ],
        foot:
          `Vergleich der 14 Tage davor und danach für das ganze Produkt` +
          (j.D.length ? `, ${j.D.map((x) => x.short).join(' und ')} herausgerechnet` : '') +
          '.',
      });
    } else {
      const m = impactOf(e);
      Object.assign(o, {
        verdict: m.total < 0 ? 'Lag nicht an der Werbung' : 'Kam nicht von der Werbung',
        amount: sgn(m.total) + ' insgesamt',
        ja: false,
        nein: false,
        rows: [
          ['Umsatz pro Tag', m.x.rev / m.x.n, m.y.rev / m.y.n],
          ['Werbung pro Tag', m.x.ad / m.x.n, m.y.ad / m.y.n],
          ['Bleibt nach Werbung', m.x.res / m.x.n, m.y.res / m.y.n],
        ],
        foot: 'Betroffene Tage im Vergleich mit gewöhnlichen Tagen davor und danach.',
      });
    }
    o.info = !ad;
    o.offen = ad && !o.ja && !o.nein;
    o.rows = o.rows.map(([t, a, b]) => ({ t, a: eur(a), b: eur(b) }));
    o.ha = ad ? 'Vorher' : 'Sonst';
    o.hb = ad ? 'Nachher' : 'An diesen Tagen';
    const okt = kpi(add(span(153, 183), LIVE, CAMPS)),
      geb = judge(ev('gebot'), true),
      bud = judge(ev('budget'), true),
      diff = Math.round(okt.res) - Math.round(kpi(add(span(123, 152), LIVE, CAMPS)).res);
    return {
      own: this.props.own,
      fresh: this.props.fresh,
      ref: this.ref,
      wrap: `position:relative;height:${H.toFixed(1)}px`,
      svg: `position:absolute;left:0;top:0;width:100%;height:${H.toFixed(1)}px;display:block`,
      vb: `0 0 ${w} ${H.toFixed(1)}`,
      path,
      flags,
      o,
      ticks: [
        [92, 'August'],
        [123, 'September'],
        [153, 'Oktober'],
      ].map(([i, t], k) => ({ t, s: `position:absolute;left:${(k ? (i - V0) * step : pad).toFixed(1)}px` })),
      fragen: [
        {
          q: 'Was bleibt nach der Werbung übrig?',
          a: `Im Oktober ${eur(okt.res)} von ${eur(okt.rev)} Umsatz. Der ACOS liegt bei ${pct(okt.acos)}, tragbar wären ${pct(okt.be)}.`,
          l: 'Überblick ansehen',
          h: '#muster',
        },
        {
          q: 'Warum hat sich das Ergebnis verändert?',
          a: `Im Oktober blieben ${eur(Math.abs(diff))} ${diff < 0 ? 'weniger' : 'mehr'} als im September. Am meisten kosteten das doppelte Budget für die Trinkflasche, die Herbstferien und fünf Tage ohne Thermobecher im Lager. Die Prime Deal Days glichen das zum großen Teil aus.`,
          l: 'Einflüsse ansehen',
          h: '#muster/einfluesse',
        },
        {
          q: 'Welche Werbeänderung hat sich gelohnt?',
          a: `Höhere Gebote für den Thermobecher bringen rund ${eur(geb.month)} im Monat. Das doppelte Budget für die Trinkflasche kostet rund ${eur(-bud.month)}.`,
          l: 'Urteile ansehen',
          h: '#muster/urteile',
        },
        {
          q: 'Was gehört vor die Geschäftsführung?',
          a: 'Eine Seite mit Ergebnis, Ursachen und nächsten Schritten, auch als PDF.',
          l: 'Einseiter ansehen',
          h: '#muster/einseiter',
        },
      ],
    };
  }
  render() {
    return <Start v={this.renderVals()} />;
  }
}

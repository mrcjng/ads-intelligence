// Der Bericht. Die Klasse hält Auswahl und Filter, renderVals() rechnet daraus alles, was die Seiten zeigen.
// Gespeichert wird nichts hier, sondern über this.change() im Projekt.
import { Component } from 'preact';
import {
  CAMPS,
  DATA,
  EVENTS,
  INFO,
  LIVE,
  MONTHS,
  MSHORT,
  MSTART,
  N,
  PFS,
  PRODUCTS,
  START,
  TARGETS,
  TYPES,
  YEAR,
  add,
  campsOf,
  dOf,
  dayLong,
  dayMed,
  disturb,
  dueText,
  effectIn,
  ev,
  fromIso,
  impactOf,
  inRange,
  iso,
  judge,
  kpi,
  mOf,
  nCamps,
  prod,
  rangeText,
  span,
} from './engine.js';
import { NB, cut, div, eur, gross, neg, nf, nn, num, pct, sgn, wort } from './format.js';
import { isoDay } from './dates.js';
import { market } from './project.js';

// Einträge je Kampagne und Produkt wieder zu Kampagnen zusammenfassen
const byCid = (list) => {
  const M = new Map();
  list.forEach((c) => {
    if (!M.has(c.cid)) M.set(c.cid, { cid: c.cid, cs: [] });
    M.get(c.cid).cs.push(c);
  });
  return [...M.values()];
};
export const KIND = {
  werbung: { bg: '#123A2F', fg: '#FFFFFF', name: 'Werbeänderungen', one: 'Werbeänderung' },
  betrieb: {
    bg: '#F4B8AB',
    fg: '#10261F',
    line: '#C98372',
    ring: 'box-shadow:inset 0 0 0 1.5px #123A2F;',
    name: 'Produkt und Bestand',
    one: 'Produkt und Bestand',
  },
  markt: { bg: '#3B47A8', fg: '#FFFFFF', name: 'Äußere Einflüsse', one: 'Äußerer Einfluss' },
};
export const VERDICT = {
  ja: 'Trägt sich',
  nein: 'Trägt sich nicht',
  offen: 'Noch nicht beurteilbar',
  unklar: 'Kein klarer Effekt',
  gemischt: 'Nicht trennbar',
  duenn: 'Zu wenig Daten',
};
const BAD = '#8E2410',
  GOOD = '#123A2F';
const METRICS = {
  res: { t: 'Bleibt nach Werbung', f: eur, up: 1 },
  rev: { t: 'Umsatz netto', f: eur, up: 1 },
  ad: { t: 'Werbekosten', f: eur, up: 0 },
  cost: { t: 'Ware und Gebühren', f: eur, up: 0 },
  acos: { t: 'ACOS', f: pct, up: -1, ratio: 1 },
  roas: { t: 'ROAS', f: (v) => num(v, 2), up: 1, ratio: 1 },
  tacos: { t: 'TACOS', f: pct, up: -1, ratio: 1 },
};
const diffText = (m, a, b) => {
  if (a == null || b == null) return '';
  const d = a - b;
  if (m === 'acos' || m === 'tacos' || m === 'cvr' || m === 'ctr')
    return (neg(d * 100, m === 'ctr' ? 2 : 1) ? '−' : '+') + nf(d * 100, m === 'ctr' ? 2 : 1) + NB + 'Pkt.';
  if (m === 'res') return sgn(Math.round(a) - Math.round(b));
  if (m === 'roas') return (neg(d, 2) ? '−' : '+') + nf(d, 2);
  if (m === 'cpc') return sgn(d, 2);
  return b ? (neg((a / b - 1) * 100, 1) ? '−' : '+') + nf((a / b - 1) * 100, 1) + NB + '%' : '';
};
const toneOf = (m, a, b, bad, good) => {
  const u = (METRICS[m] || {}).up;
  if (!u || a == null || b == null || a === b) return 'inherit';
  return (a - b) * u > 0 ? good : bad;
};
const niceStep = (x) => {
  const p = Math.pow(10, Math.floor(Math.log10(x)));
  const r = x / p;
  return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p;
};
const nK = (n) => num(n) + (n === 1 ? ' Kampagne' : ' Kampagnen');
const TABS = [
  ['ueberblick', 'Überblick'],
  ['einfluesse', 'Einflüsse'],
  ['urteile', 'Urteile'],
  ['produkte', 'Produkte'],
  ['kampagnen', 'Kampagnen'],
  ['verantwortliche', 'Verantwortliche'],
  ['grundlage', 'Daten'],
];
const FKEYS = ['prods', 'types', 'pfs', 'resps'];

export class Report extends Component {
  constructor(props) {
    super(props);
    // Beginn mit dem letzten vollständigen Monat
    let month = Math.max(0, MONTHS.length - 1);
    if (month > 0 && dOf(N - 1) < 25) month--;
    this.state = {
      cw: 1232,
      mode: 'monat',
      month,
      from: MSTART[month] || 0,
      to: Math.max(0, N - 1),
      prods: [],
      types: [],
      pfs: [],
      resps: [],
      open: null,
      search: '',
      metric: 'res',
      sel: props.project.demo ? 'budget' : null,
      adj: true,
      kind: 'alle',
      hover: null,
      drag: null,
      group: 'camp',
      sort: 'ad',
      dir: -1,
      edit: false,
      seq: 1,
      chat: false,
      input: '',
      msgs: [],
      page: !!props.sheet,
      tab: N ? props.tab || 'ueberblick' : 'grundlage',
      iform: !!props.form,
      iK: 'werbung',
      fD: iso(Math.max(0, N - 1)),
      fC: '',
      iA: iso(Math.max(0, N - 5)),
      iB: iso(Math.max(0, N - 1)),
      iP: [],
      iW: '',
      iY: '',
      iErr: '',
      rep: null,
      sw: 794,
      rule: '',
      ruleCat: 'in',
      find: '',
    };
    this.onKey = (e) => {
      if (e.key === 'Escape' && (this.state.open || this.state.chat)) this.setState({ open: null, chat: false });
    };
    this.chartRef = (el) => {
      if (this.ro) {
        this.ro.disconnect();
        this.ro = null;
      }
      if (!el) return;
      const measure = () => {
        const cw = Math.round(el.offsetWidth);
        if (cw && Math.abs(cw - this.state.cw) > 1) this.setState({ cw });
      };
      this.ro = new ResizeObserver(measure);
      this.ro.observe(el);
      measure();
    };
    this.sheetRef = (el) => {
      if (this.rs) {
        this.rs.disconnect();
        this.rs = null;
      }
      if (!el) return;
      const measure = () => {
        const sw = Math.round(el.offsetWidth);
        if (sw && Math.abs(sw - this.state.sw) > 1) this.setState({ sw });
      };
      this.rs = new ResizeObserver(measure);
      this.rs.observe(el);
      measure();
    };
    this.msgRef = (el) => {
      this.msgEl = el;
    };
    const at = (e) => {
      const r = e.currentTarget.getBoundingClientRect(),
        v = this.view;
      return Math.max(v[0], Math.min(v[1], v[0] + Math.floor(((e.clientX - r.left) / r.width) * (v[1] - v[0] + 1))));
    };
    this.move = (e) => {
      const i = at(e);
      if (i !== this.state.hover) this.setState((s) => ({ hover: i, drag: s.drag ? { ...s.drag, b: i } : null }));
    };
    this.down = (e) => {
      const i = at(e);
      this.setState({ drag: { a: i, b: i } });
    };
    this.up = () =>
      this.setState((s) => {
        if (!s.drag) return {};
        const a = Math.min(s.drag.a, s.drag.b),
          b = Math.max(s.drag.a, s.drag.b);
        return b - a >= 2 ? { drag: null, mode: 'frei', from: a, to: b } : { drag: null };
      });
    this.leave = () => this.setState({ hover: null, drag: null });
  }
  componentDidMount() {
    window.addEventListener('keydown', this.onKey);
  }
  componentWillUnmount() {
    window.removeEventListener('keydown', this.onKey);
    if (this.ro) this.ro.disconnect();
    if (this.rs) this.rs.disconnect();
  }
  get project() {
    return this.props.project;
  }
  resp(cid) {
    const c = this.project.campaigns[cid];
    return (c && c.resp) || 'none';
  }
  change(f) {
    this.props.update(f);
  }
  // Der Einseiter hat eigene Filter: Er beginnt immer mit dem ganzen Konto, der Bericht behält seine Auswahl
  openPage() {
    this.props.onTab('einseiter');
    this.setState((s) => ({
      page: true,
      open: null,
      chat: false,
      rep: Object.fromEntries(FKEYS.map((k) => [k, s[k]])),
      ...Object.fromEntries(FKEYS.map((k) => [k, []])),
    }));
    this.top();
  }
  closePage() {
    this.props.onTab(this.state.tab);
    this.setState((s) => ({ page: false, open: null, ...(s.rep || {}), rep: null }));
    this.top();
  }
  top() {
    setTimeout(() => window.scrollTo(0, 0), 30);
  }
  go(id) {
    const ev0 = id === 'ereignis';
    const tab = id === 'verlauf' || ev0 ? 'ueberblick' : id;
    this.setState({ tab, open: null });
    this.props.onTab(tab);
    setTimeout(() => {
      const el = ev0 && document.getElementById('ereignis');
      if (el) el.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    }, 40);
  }
  filterText(s, full) {
    const g = (L, f, t) => (L.length > 2 && !full ? [L.length + NB + t] : L.map(f));
    return [
      ...g(s.prods, (p) => prod(p).short, 'Produkte'),
      ...g(s.types, (t) => TYPES.find((x) => x.id === t).name, 'Kampagnenarten'),
      ...g(s.pfs, (x) => x, 'Portfolios'),
      ...g(s.resps, (x) => this.catName(x), 'Verantwortliche'),
    ].join(', ');
  }
  catName(id, full) {
    const c = this.project.cats.find((x) => x.id === id);
    return c ? c.cat.replace(/ (\d)/g, NB + '$1') + (full && c.name ? ' (' + c.name + ')' : '') : 'Nicht zugeordnet';
  }

  side(q) {
    return q === 'none' ? 'nicht zugeordnete Kampagnen' : this.catName(q);
  }
  decide(id, v) {
    this.change((p) => {
      if (v) p.decisions[id] = v;
      else delete p.decisions[id];
    });
  }
  drop(id) {
    this.change((p) => {
      p.events = p.events.filter((e) => e.id !== id);
    });
    this.setState({ iform: false, editId: null });
  }
  // Formular öffnen, leer oder mit einem vorhandenen Eintrag
  form(over) {
    this.setState({ iform: true, iErr: '', editId: null, iW: '', iY: '', iP: [], ...over });
    this.go('einfluesse');
  }
  editEvent(id) {
    const e = this.project.events.find((x) => x.id === id);
    this.form({
      editId: id,
      iK: e.kind,
      iW: e.title,
      iY: e.reason || '',
      ...(e.kind === 'werbung' ? { fD: e.from, fC: e.camp } : { iA: e.from, iB: e.to, iP: e.prods && e.prods.length ? e.prods : LIVE }),
    });
  }

  // Suchbegriffe, auf die mehrere Kampagnen für dasselbe Produkt bieten. Grundlage sind ganze Monate
  twins(S) {
    const months = new Set(S.dP.map((i) => iso(i).slice(0, 7))),
      info = {},
      T = {};
    S.camps.forEach((c) => {
      (info[c.cid] = info[c.cid] || { type: c.type, prods: new Set() }).prods.add(c.prod);
    });
    TARGETS.forEach(([m, cid, t, ad, sales]) => {
      if (!months.has(m) || !info[cid]) return;
      const o = (T[t] = T[t] || {}),
        x = (o[cid] = o[cid] || { ad: 0, sales: 0 });
      x.ad += ad;
      x.sales += sales;
    });
    const cross = [];
    let inner = 0;
    Object.entries(T).forEach(([t, o]) => {
      const ids = Object.keys(o);
      const hit = ids.filter((a) =>
        ids.some((b) => a !== b && info[a].type === info[b].type && [...info[a].prods].some((p) => info[b].prods.has(p))),
      );
      if (hit.length < 2) return;
      const by = {};
      hit.forEach((id) => {
        const q = this.resp(id),
          x = (by[q] = by[q] || { ad: 0, sales: 0 });
        x.ad += o[id].ad;
        x.sales += o[id].sales;
      });
      const rs = Object.keys(by);
      if (rs.length < 2) {
        inner++;
        return;
      }
      const all = rs.map((q) => by[q].ad),
        sum = all.reduce((a, b) => a + b, 0);
      const less = sum - Math.max(...all);
      // Wenige Euro auf einer Seite sind kein Konflikt
      if (less >= 5) cross.push({ t, by, sum, less });
    });
    cross.sort((a, b) => b.sum - a.sum);
    const cost = {};
    cross.forEach((x) =>
      Object.entries(x.by).forEach(([q, y]) => {
        cost[q] = (cost[q] || 0) + y.ad;
      }),
    );
    return {
      cross,
      inner,
      resps: Object.keys(cost)
        .sort((a, b) => cost[b] - cost[a])
        .slice(0, 3),
      save: cross.reduce((a, x) => a + x.less, 0) / Math.max(1, months.size),
    };
  }

  // Vorschläge aus den letzten 31 Tagen. Jeder nennt, was er bringt und wer zuständig ist
  ideas(S) {
    if (!N) return [];
    const L = [],
      last = span(N - 31, N - 1),
      f = 30 / last.length,
      inS = (cid) => S.camps.some((c) => c.cid === cid),
      who = (cid) => this.catName(this.resp(cid)),
      seen = new Set();
    const mine = EVENTS.filter((e) => e.kind === 'werbung' && inS(e.cid));
    mine
      .filter((e) => e.from >= N - 92 && judge(e).verdict === 'nein')
      .forEach((e) => {
        const j = judge(e);
        seen.add(e.cid);
        L.push({
          id: 'zurueck:' + e.id,
          w: -j.month,
          t: 'Zurücknehmen: ' + e.title,
          s: `Zuständig: ${who(e.cid)}. Erwartet: rund ${eur(-j.month)} mehr im Monat, ACOS der Kampagne wieder bei etwa ${pct(j.cx.acos, 0)}.`,
          short: `${who(e.cid)}. Die Änderung kostet mehr, als sie einbringt.`,
          v: sgn(-j.month),
          u: 'im Monat',
        });
      });
    byCid(S.camps)
      .map((g) => ({ g, k: kpi(add(last, [], g.cs), true) }))
      .filter(({ g, k }) => !seen.has(g.cid) && !g.cs[0].brand && k.ad > 0 && k.res * f < -30 && Math.min(...g.cs.map((c) => c.first)) < N - 28)
      .sort((a, b) => a.k.res - b.k.res)
      .slice(0, 3)
      .forEach(({ g, k }) =>
        L.push({
          id: 'verlust:' + g.cid + ':' + iso(N - 1).slice(0, 7),
          w: -k.res * f,
          t: `Kampagne „${g.cid}“ senken oder beenden`,
          s: `Zuständig: ${who(g.cid)}. ACOS ${pct(k.acos, 0)}, tragbar sind ${pct(k.be, 0)}. Rund ${eur(-k.res * f)} fehlen im Monat, selbst wenn alle zugeordneten Verkäufe ohne die Anzeige ausgeblieben wären.`,
          short: `${who(g.cid)}. ACOS ${pct(k.acos, 0)}, tragbar sind ${pct(k.be, 0)}.`,
          v: sgn(-k.res * f),
          u: 'im Monat',
        }),
      );
    L.sort((a, b) => b.w - a.w);
    const now = this.scope({ mode: 'frei', from: N - 31, to: N - 1 }),
      tw = this.twins(now);
    if (tw.cross.length)
      L.push({
        id: 'doppelt:' + iso(N - 1).slice(0, 7),
        t: `${gross(wort(tw.cross.length))} ${tw.cross.length === 1 ? 'gemeinsamen Suchbegriff' : 'gemeinsame Suchbegriffe'} nur noch in einer Hand bewerben`,
        s: `Betrifft: ${tw.resps.map((q) => this.side(q)).join(' und ')}. Bleiben die Verkäufe gleich, spart das rund ${eur(tw.save)} im Monat.`,
        short: `${gross(tw.resps.map((q) => this.side(q)).join(' und '))} bieten gegeneinander.`,
        v: 'rund ' + sgn(tw.save),
        u: 'im Monat',
      });
    // Tage ohne jeden Verkauf bei Produkten, die sich sonst täglich verkaufen
    if (INFO.useOrders && !S.campMode)
      S.prods.forEach((p) => {
        const u = DATA.P[p].u,
          a = Math.max(0, N - 62),
          avg = span(a, N - 1).reduce((x, i) => x + u[i], 0) / (N - a);
        if (avg < 2) return;
        for (let i = a; i < N; i++) {
          if (u[i]) continue;
          let z = i;
          while (z + 1 < N && !u[z + 1]) z++;
          const n = z - i + 1,
            e = EVENTS.find((x) => x.kind === 'betrieb' && x.prods.includes(p) && x.from <= z && x.to >= i);
          if (n >= 3 && e)
            L.push({
              id: 'vorrat:' + p + ':' + iso(i),
              t: `Vorrat für „${prod(p).short}“ absichern`,
              s: `${n} Tage ohne Verkauf vom ${rangeText(i, z)} kosteten rund ${eur(Math.abs(impactOf(e, [p]).total))}.`,
              short: `${n} Tage ohne Verkauf, ${rangeText(i, z)}.`,
              v: eur(Math.abs(impactOf(e, [p]).total)),
              u: 'je Ausfall',
            });
          else if (n >= 2 && !e && !EVENTS.some((x) => x.kind !== 'werbung' && x.prods.includes(p) && x.from <= z && x.to >= i))
            L.push({
              id: 'luecke:' + p + ':' + iso(i),
              t: `„${prod(p).short}“: ${n} Tage ohne Verkauf, ${rangeText(i, z)}`,
              s: 'Dafür ist kein Einfluss eingetragen. Ohne Eintrag verfälschen diese Tage die Urteile.',
              short: 'Kein Einfluss eingetragen.',
              v: 'offen',
              u: 'Ursache fehlt',
              actT: 'Eintragen',
              act: () => this.form({ iK: 'betrieb', iA: iso(i), iB: iso(z), iP: [p] }),
            });
          i = z;
        }
      });
    // Kosten einer Kampagne springen, ohne dass jemand etwas eingetragen hat
    byCid(S.camps)
      .map((g) => {
        const m = (a, z) => {
          const d = span(a, z);
          return add(d, [], g.cs).ad / (d.length || 1);
        };
        return { g, x: m(N - 28, N - 15), y: m(N - 14, N - 1) };
      })
      .filter(
        ({ g, x, y }) => N >= 28 && Math.abs(y - x) >= 10 && (y > x * 1.6 || y < x * 0.4) && !mine.some((e) => e.cid === g.cid && e.from >= N - 35),
      )
      .sort((a, b) => Math.abs(b.y - b.x) - Math.abs(a.y - a.x))
      .slice(0, 2)
      .forEach(({ g, x, y }) =>
        L.push({
          id: 'sprung:' + g.cid + ':' + iso(N - 14),
          t: `„${g.cid}“: Kosten von ${eur(x)} auf ${eur(y)} am Tag`,
          s: `Zuständig: ${who(g.cid)}. In den letzten zwei Wochen deutlich verändert, aber keine Werbeänderung eingetragen.`,
          short: 'Keine Werbeänderung eingetragen.',
          v: 'offen',
          u: 'Eintrag fehlt',
          actT: 'Eintragen',
          act: () => this.form({ iK: 'werbung', fD: iso(N - 14), fC: g.cid }),
        }),
      );
    mine
      .filter((e) => judge(e).verdict === 'offen')
      .slice(-3)
      .forEach((e) =>
        L.push({
          id: 'warten:' + e.id,
          t: `Bis ${dueText(e)} unverändert lassen: ${e.title}`,
          s: `Zuständig: ${who(e.cid)}. Erst dann sind zwei volle Wochen abgerechnet und ein Urteil möglich.`,
          short: `${who(e.cid)}. Erst dann ist ein Urteil möglich.`,
          v: 'offen',
          u: 'noch kein Urteil',
        }),
      );
    return L;
  }

  scope(over) {
    const s = { ...this.state, ...over };
    let P,
      C = null,
      t,
      ct,
      sh,
      csh;
    if (s.mode === 'monat') {
      P = [MSTART[s.month], MSTART[s.month + 1] - 1];
      t = MONTHS[s.month];
      sh = MSHORT[s.month];
      if (s.month > 0) {
        C = [MSTART[s.month - 1], MSTART[s.month] - 1];
        ct = MONTHS[s.month - 1];
        csh = MSHORT[s.month - 1];
      }
    } else if (s.mode === 'gesamt') {
      P = [0, N - 1];
      t = MONTHS.length > 1 ? MONTHS[0] + ' bis ' + MONTHS[MONTHS.length - 1] : MONTHS[0];
      sh = 'Gesamt';
    } else {
      P = [Math.min(s.from, s.to), Math.max(s.from, s.to)];
      const n = P[1] - P[0] + 1;
      t = rangeText(P[0], P[1]);
      sh = 'Auswahl';
      if (P[0] - n >= 0) {
        C = [P[0] - n, P[0] - 1];
        ct = rangeText(C[0], C[1]);
        csh = 'davor';
      }
    }
    const prods = s.prods.length ? LIVE.filter((p) => s.prods.includes(p)) : LIVE;
    const campMode = !!(s.types.length || s.pfs.length || s.resps.length);
    const camps = CAMPS.filter(
      (c) =>
        prods.includes(c.prod) &&
        (!s.types.length || s.types.includes(c.type)) &&
        (!s.pfs.length || s.pfs.includes(c.pf)) &&
        (!s.resps.length || s.resps.includes(this.resp(c.cid))),
    );
    const dP = span(P[0], P[1]),
      dC = C ? span(C[0], C[1]) : null;
    return {
      P,
      C,
      t,
      ct,
      sh,
      csh,
      prods,
      campMode,
      camps,
      dP,
      dC,
      cur: kpi(add(dP, prods, camps), campMode),
      prev: dC ? kpi(add(dC, prods, camps), campMode) : null,
    };
  }
  who(e) {
    return e.kind === 'werbung' ? this.catName(this.resp(e.cid)) : KIND[e.kind].one;
  }
  events(S) {
    const v = this.view;
    return EVENTS.filter(
      (e) =>
        e.prods.some((p) => S.prods.includes(p)) &&
        (e.kind !== 'werbung'
          ? !S.campMode || S.camps.some((c) => e.prods.includes(c.prod))
          : !S.campMode || e.camps.some((id) => S.camps.some((c) => c.id === id))) &&
        e.to >= v[0] &&
        e.from <= v[1] &&
        (e.from >= v[0] || e.to - v[0] >= 2),
    );
  }
  pick(id) {
    this.setState((s) => ({ sel: id, adj: true, kind: s.kind === 'alle' || s.kind === ev(id).kind ? s.kind : 'alle' }));
  }
  toggleIn(key, id) {
    this.setState((s) => ({ [key]: s[key].includes(id) ? s[key].filter((x) => x !== id) : [...s[key], id] }));
  }

  chart(S, vis, cur) {
    const { cw, hover, drag, metric, adj } = this.state,
      M = METRICS[metric],
      [v0, v1] = this.view,
      n = v1 - v0 + 1;
    const phone = cw < 640,
      step = cw / n,
      cx = (i) => (i - v0 + 0.5) * step,
      plotH = phone ? 210 : 290;
    const pins = cw < 1000,
      tierH = pins ? 48 : 60,
      flagH = pins ? 44 : 54;
    const val = {};
    for (let i = v0; i <= v1; i++) {
      const k = kpi(add(M.ratio ? span(i - 6, i) : [i], S.prods, S.camps), S.campMode);
      val[i] = k[metric] == null ? 0 : metric === 'rev' && S.campMode ? k.adrev : k[metric];
    }
    const vals = Object.values(val),
      hi = Math.max(...vals, M.ratio && S.cur.be && metric === 'acos' ? S.cur.be : 0, M.ratio && metric === 'roas' ? S.cur.beRoas || 0 : 0),
      lo = Math.min(0, ...vals);
    const st = niceStep(((hi || 1) - lo) / 3.4),
      TOP = (hi || 1) * 1.08,
      BOT = lo < 0 ? lo * 1.15 : 0,
      rng = TOP - BOT;
    const eff = Object.fromEntries(this.bridge(S).items.map((x) => [x.e.id, Math.abs(x.v)])),
      top5 = [...vis]
        .sort((a, b) => (eff[b.id] || 0) - (eff[a.id] || 0))
        .slice(0, 5)
        .map((e) => e.id),
      sign = (e) => !pins && (top5.includes(e.id) || (cur && e.id === cur.id));
    const plots = vis.map((e) => {
      const pin = !sign(e);
      const a = Math.max(e.from, v0),
        x = e.from === e.to ? cx(a) : (a - v0) * step + 1;
      const wd = pin ? 44 : Math.round(Math.max(e.short.length * 9, rangeText(e.from, e.to).length * 7.2) + 42);
      const flip = !pin && x + wd > cw,
        left = pin ? Math.max(0, Math.min(cw - 44, x - 22)) : flip ? x - wd : x;
      let under = 0;
      for (let i = Math.max(v0, v0 + Math.floor(left / step) - 1); i <= Math.min(v1, v0 + Math.ceil((left + wd) / step)); i++)
        under = Math.max(under, val[i]);
      return { e, pin, a, x, wd, flip, left, under, peak: under > TOP * 0.66 ? 0 : 1 };
    });
    const tiers = [];
    const placed = [...plots]
      .filter((f) => pins || !f.pin)
      .sort((a, b) => a.peak - b.peak || a.x - b.x)
      .map((f) => {
        let t = 0;
        while ((tiers[t] || []).some((o) => f.left < o[1] + 6 && f.left + f.wd > o[0] - 6)) t++;
        (tiers[t] = tiers[t] || []).push([f.left, f.left + f.wd]);
        return { ...f, t };
      })
      .concat(pins ? [] : plots.filter((f) => f.pin).map((f) => ({ ...f, t: -1 })))
      .sort((a, b) => a.e.no - b.e.no);
    const skyH = Math.max(40, ...placed.map((f) => f.t * tierH + flagH + (pins ? 14 : 34) - plotH * ((TOP - f.under) / rng)));
    const H = skyH + plotH,
      y = (v) => skyH + plotH * ((TOP - v) / rng),
      y0 = y(0);
    const poly = (a, b) => {
      if (a > b) return 'M0 0Z';
      const at = (px) => {
        const f = px / step - 0.5,
          i = Math.max(0, Math.min(n - 1, Math.floor(f))),
          j = Math.min(n - 1, i + 1),
          k = Math.max(0, Math.min(1, f - i));
        return val[v0 + i] + (val[v0 + j] - val[v0 + i]) * k;
      };
      const xa = (a - v0) * step,
        xb = (b - v0 + 1) * step,
        p = [
          [xa, y0],
          [xa, y(at(xa))],
        ];
      for (let i = a; i <= b; i++) p.push([cx(i), y(val[i])]);
      p.push([xb, y(at(xb))], [xb, y0]);
      return 'M' + p.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
    };
    const flags = placed.map(({ e, pin, a, x, wd, flip, left, t }) => {
      const k = KIND[e.kind],
        on = cur && e.id === cur.id,
        yv = y(Math.max(0, val[a])),
        top = t < 0 ? yv - 42 : t * tierH;
      return {
        no: e.no,
        label: e.short,
        date: rangeText(e.from, e.to),
        pick: () => this.pick(e.id),
        pressed: on,
        aria: rangeText(e.from, e.to) + ': ' + e.title,
        pin,
        sign: !pin,
        txt: pins ? e.no : '',
        box:
          `position:absolute;left:${left}px;top:${top}px;width:${wd}px;height:${pin ? 44 : flagH}px;z-index:${on ? 4 : 3};background:${pin && !pins ? 'transparent' : k.bg};color:${k.fg};border:0;padding:0;font:inherit;cursor:pointer;` +
          (pin
            ? 'border-radius:50%;text-align:center;'
            : `text-align:${flip ? 'right' : 'left'};clip-path:${flip ? 'polygon(12px 0,100% 0,100% 100%,12px 100%,0 50%)' : 'polygon(0 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,0 100%)'};`),
        inner:
          pin && !pins
            ? `display:block;width:18px;height:18px;margin:13px;border-radius:50%;background:${k.bg};${k.ring || ''}`
            : pin
              ? `display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;box-shadow:${on ? 'inset 0 0 0 3px ' + k.bg + ',inset 0 0 0 5px ' + k.fg : 'none'};font-weight:700;font-size:16px`
              : `display:block;padding:${flip ? '6px 12px 0 22px' : '6px 22px 0 12px'};height:54px;box-sizing:border-box;${on ? `background:linear-gradient(${k.fg},${k.fg}) ${flip ? 'right 12px' : 'left 12px'} bottom 5px/calc(100% - 34px) 3px no-repeat` : ''}`,
        pole: `position:absolute;left:${x - (on ? 1.5 : 0.75)}px;top:${top + 20}px;width:${on ? 3 : 1.5}px;height:${Math.max(0, (on ? H : yv) - top - 20)}px;background:${k.line || k.bg};z-index:${on ? 2 : 1};pointer-events:none`,
        poleIn: on
          ? `position:absolute;left:${x - 1.5}px;top:${yv}px;width:3px;height:${Math.max(0, H - yv)}px;background:#F4B8AB;z-index:2;pointer-events:none`
          : 'display:none',
      };
    });
    const seg = [],
      HATCH = 'repeating-linear-gradient(135deg,#8FB3A5 0 2px,transparent 2px 5px)';
    const push = (list, bg) => {
      let s = null,
        p = null;
      const L = list.filter((i) => i >= v0 && i <= v1).sort((a, b) => a - b);
      L.forEach((i) => {
        if (p === null || i !== p + 1) {
          if (s !== null) seg.push([s, p, bg]);
          s = i;
        }
        p = i;
      });
      if (s !== null) seg.push([s, p, bg]);
    };
    let keys = [];
    if (cur && cur.kind === 'werbung') {
      const j = judge(cur, adj);
      push(j.before, '#8FB3A5');
      push(j.after, '#F4B8AB');
      push(j.skipped, HATCH);
      keys = [
        ['#8FB3A5', 'Vorher'],
        ['#F4B8AB', 'Nachher'],
      ];
      if (j.skipped.length) keys.push([HATCH, 'Nicht gewertet']);
    } else if (cur) {
      const m = impactOf(cur, S.prods);
      push(m.base, '#8FB3A5');
      push(m.days, '#F4B8AB');
      keys = [
        ['#8FB3A5', 'Vergleichstage'],
        ['#F4B8AB', 'Betroffene Tage'],
      ];
    }
    const strip = seg.map(([a, b, c]) => ({
      s: `position:absolute;top:0;height:10px;left:${(a - v0) * step + 0.5}px;width:${Math.max(2, (b - a + 1) * step - 1)}px;background:${c}`,
    }));
    const every = n > 100 ? 0 : n > 45 ? 7 : n > 20 ? 5 : n > 9 ? 2 : 1,
      tk = [];
    const put = (i) => {
      const x = (i - v0) * step;
      if (cw - x > 46 && !tk.some((t) => Math.abs(t.x - x) < 62)) tk.push({ x, i });
    };
    for (let i = v0; i <= v1; i++) if (dOf(i) === 1) put(i);
    put(v0);
    if (every) for (let i = v0; i <= v1; i++) if ((dOf(i) - 1) % every === 0) put(i);
    const ticks = tk.map(({ x, i }) => ({ s: `position:absolute;left:${x}px;top:0;white-space:nowrap`, t: dOf(i) + '. ' + MSHORT[mOf(i)] }));
    const grid = [];
    for (let g = Math.ceil(BOT / st) * st; g < TOP; g += st)
      if (Math.abs(g) > 1e-9) {
        const w = Math.ceil(64 / step),
          L = [],
          R = [];
        for (let q = 0; q < w; q++) {
          L.push(val[Math.min(v1, v0 + q)]);
          R.push(val[Math.max(v0, v1 - q)]);
        }
        const gap = (24 / plotH) * rng,
          inL = Math.min(...L) > g + gap,
          outR = Math.max(...R) < g,
          outL = Math.max(...L) < g,
          inR = Math.min(...R) > g + gap,
          side = inL ? 'left:8px' : outR ? 'right:0' : inR ? 'right:8px' : outL ? 'left:0' : null,
          inside = inL || (!outR && inR);
        grid.push({
          line: `position:absolute;left:0;right:0;top:${y(g)}px;height:1px;background:#123A2F;opacity:.22;pointer-events:none`,
          lab:
            side === null
              ? 'display:none'
              : `position:absolute;${side};top:${y(g) - 20}px;font-size:13px;line-height:18px;color:${inside ? '#FFFFFF' : '#123A2F'};pointer-events:none;z-index:1`,
          t: M.f(g, M.ratio ? 0 : 0),
        });
      }
    // Bezugslinie: Break-even oder Schnitt des Vergleichszeitraums
    let ref = null;
    const rv =
      metric === 'acos'
        ? S.cur.be
        : metric === 'roas'
          ? S.cur.beRoas
          : !S.prev
            ? null
            : M.ratio
              ? S.prev[metric]
              : (metric === 'rev' && S.campMode ? S.prev.adrev : S.prev[metric]) / S.prev.n;
    if (rv != null && rv > 0 && rv < TOP)
      ref = { t: metric === 'acos' || metric === 'roas' ? 'Break-even ' + M.f(rv) : 'Schnitt ' + S.ct + ' ' + M.f(rv) };
    const inMount = ref && val[v1] > rv && val[Math.max(v0, v1 - Math.ceil(150 / step))] > rv * 1.12;
    const ry = ref ? y(rv) + (inMount ? 4 : -22) : 0,
      rBlock =
        ref &&
        ((!pins && plots.some((f) => f.pin && f.x > cw - 190)) ||
          placed.some((f) => f.t >= 0 && f.left + f.wd > cw - 175 && f.t * tierH < ry + 22 && f.t * tierH + flagH > ry));
    if (ref) {
      ref.line = `position:absolute;left:0;right:0;top:${y(rv)}px;height:0;border-top:1.5px dashed #FFFFFF;z-index:1;pointer-events:none;mix-blend-mode:difference`;
      ref.lab = `position:absolute;${rBlock ? 'left' : 'right'}:0;top:${ry}px;padding:0 6px;font-size:13px;line-height:18px;font-weight:600;background:#FFFFFF;color:#10261F;border-radius:3px;z-index:2;pointer-events:none`;
    }
    let tip = null;
    if (hover !== null && hover >= v0 && hover <= v1 && !drag) {
      const k = kpi(add([hover], S.prods, S.camps), S.campMode),
        x = cx(hover),
        right = x > cw - 250;
      tip = {
        line: `position:absolute;left:${x}px;top:${skyH}px;width:1px;height:${plotH}px;background:#FFFFFF;z-index:5;pointer-events:none;mix-blend-mode:difference`,
        dot: `position:absolute;left:${x - 5}px;top:${y(val[hover]) - 5}px;width:10px;height:10px;border-radius:50%;background:#FFFFFF;box-shadow:0 0 0 2px #123A2F;z-index:5;pointer-events:none`,
        box: `position:absolute;${right ? `right:${cw - x + 12}px` : `left:${x + 12}px`};top:${skyH + 8}px;width:220px;background:#FFFFFF;color:#10261F;padding:12px 14px;z-index:6;pointer-events:none;border-radius:4px;box-shadow:0 6px 20px rgba(18,58,47,.28)`,
        date: dayLong(hover),
        big: M.f(val[hover]),
        name: M.t + (M.ratio ? ', letzte 7 Tage' : ''),
        rows: [
          ['Bleibt nach Werbung', eur(k.res)],
          ['Werbekosten', eur(k.ad)],
          ['ACOS', pct(k.acos)],
          ['ROAS', num(k.roas, 2)],
          ['TACOS', pct(k.tacos)],
        ].map(([a, b]) => ({ a, b })),
      };
    }
    const dr =
      drag && Math.abs(drag.a - drag.b) >= 1
        ? {
            s: `position:absolute;left:${(Math.min(drag.a, drag.b) - v0) * step}px;width:${(Math.abs(drag.a - drag.b) + 1) * step}px;top:${skyH}px;height:${plotH}px;background:rgba(143,153,222,.42);border:1.5px solid #3B47A8;box-sizing:border-box;z-index:5;pointer-events:none`,
            l: `position:absolute;left:${Math.max(0, Math.min(cw - 200, (Math.min(drag.a, drag.b) - v0) * step))}px;top:${skyH - 30}px;background:#3B47A8;color:#FFFFFF;padding:3px 10px;border-radius:4px;font-size:14px;font-weight:600;z-index:7;pointer-events:none;white-space:nowrap`,
            t: rangeText(Math.min(drag.a, drag.b), Math.max(drag.a, drag.b)),
          }
        : null;
    return {
      flags,
      strip,
      ticks,
      grid,
      ref,
      hasRef: !!ref,
      keys: keys.map(([c, t]) => ({ c: 'background:' + c, t })),
      tip,
      hasTip: !!tip,
      dr,
      hasDr: !!dr,
      pins,
      signs: !pins,
      svgStyle: `position:absolute;left:0;top:0;width:${cw}px;height:${H}px;display:block`,
      vb: `0 0 ${cw} ${H}`,
      before: poly(v0, S.P[0] - 1),
      now: poly(S.P[0], S.P[1]),
      wrap: `position:relative;isolation:isolate;background:#FFFFFF;height:${H}px`,
      base: `position:absolute;left:0;right:0;top:${y0 - 0.5}px;height:1px;background:#F4B8AB;z-index:1;pointer-events:none`,
      hit: `position:absolute;left:0;top:${skyH}px;width:100%;height:${plotH}px;z-index:2;cursor:crosshair;touch-action:pan-y`,
      caption: M.t + (M.ratio ? ', gleitend über 7 Tage' : ', pro Tag'),
    };
  }

  tiles(S) {
    const { cur, prev, campMode: cm } = S,
      st = this.state,
      metric = st.metric,
      tight = st.cw < 1180;
    const mk = (k, op) => {
      const M = METRICS[k],
        get = (s) => (s ? (k === 'rev' && cm ? s.adrev : s[k]) : null),
        a = get(cur),
        b = get(prev),
        on = metric === k,
        base = cm ? cur.adrev : cur.rev;
      const ctx = {
        rev: cm ? num(cur.ord) + ' Bestellungen' : pct(div(cur.adrev, cur.rev), 0) + ' über Anzeigen',
        cost: pct(div(cur.cost, base), 0) + ' vom Umsatz',
        ad: eur(cur.ad / cur.n) + ' pro Tag',
        res: pct(div(cur.res, base), 0) + ' vom Umsatz',
        acos: 'Break-even ' + pct(cur.be),
        roas: 'Break-even ' + num(cur.beRoas, 2),
        tacos: cm ? 'Anteil der Auswahl' : 'Break-even ' + pct(cur.marge),
      }[k];
      return {
        op,
        hasOp: !!op,
        t: k === 'rev' && cm ? 'Anzeigenumsatz' : k === 'res' && cm ? 'Rest nach Werbung' : M.t,
        v: M.f(a),
        hasPrev: b != null && a != null,
        d: diffText(k, a, b),
        than: !S.csh ? '' : S.csh === 'davor' ? 'zu davor' : 'zu ' + S.csh,
        dStyle: `font-weight:700;color:${toneOf(k, a, b, on ? '#FFB9A8' : BAD, on ? '#CFE6DB' : GOOD)}`,
        ctx,
        on,
        pick: () => this.setState({ metric: k }),
        s: `display:block;width:100%;min-width:0;height:100%;text-align:left;font:inherit;cursor:pointer;border:0;border-radius:4px;padding:11px ${tight ? 10 : 12}px 12px;color:${on ? '#FFFFFF' : '#10261F'};background:${on ? '#123A2F' : '#EDF2F0'}`,
        tS: `display:block;font-size:${tight ? 14 : 15}px;font-weight:600;line-height:20px;white-space:nowrap`,
        sub: `display:block;font-size:14px;line-height:19px;white-space:nowrap;color:${on ? '#D3E2DB' : '#2C443C'}`,
      };
    };
    return { sum: [mk('rev'), mk('cost', '−'), mk('ad', '−'), mk('res', '=')], ratio: ['acos', 'roas', 'tacos'].map((k) => mk(k)) };
  }

  panel(S, e, vis) {
    if (!e) return { has: false, none: true };
    const adj = this.state.adj,
      o = {
        has: true,
        none: false,
        date: rangeText(e.from, e.to),
        who: this.who(e),
        title: e.title,
        reason: e.reason,
        isAd: e.kind === 'werbung',
        isCase: e.kind !== 'werbung',
        reasonBy: e.kind === 'werbung' ? 'Begründung: ' + this.who(e) : 'Was passiert ist',
        camp:
          e.kind === 'werbung'
            ? e.cid
            : e.prods
                .filter((p) => S.prods.includes(p))
                .map((p) => prod(p).short)
                .join(', '),
      };
    const i = vis.indexOf(e);
    o.prev = () => this.pick(vis[(i + vis.length - 1) % vis.length].id);
    o.next = () => this.pick(vis[(i + 1) % vis.length].id);
    o.pos = i + 1 + ' von ' + vis.length;
    const bar = (v, max, c) =>
      `height:16px;border-radius:0 4px 4px 0;background:${c};width:${Math.max(0.6, (Math.max(0, v) / max) * 100).toFixed(1)}%`;
    const mk = (rows, max) => rows.map(([t, a, b]) => ({ t, a: eur(a), b: eur(b), sa: bar(a, max, '#8FB3A5'), sb: bar(b, max, '#F4B8AB') }));
    const cells = (list) =>
      list.map(([t, m, f, a, b, note]) => ({
        t,
        a: f(a),
        b: f(b),
        d: a == null || b == null ? 'neu' : diffText(m, b, a),
        ds: `font-weight:700;color:${toneOf(m, b, a, '#FFB9A8', '#CFE6DB')}`,
        note: note || '',
      }));
    if (o.isAd) {
      const j = judge(e, adj),
        be = j.y.be,
        pd = j.pd,
        max = Math.max(pd(j.x, 'db'), pd(j.y, 'db')) * 1.02;
      o.rows = mk(
        [
          ['Deckungsbeitrag vor Werbung', pd(j.x, 'db'), pd(j.y, 'db')],
          ['Werbekosten', pd(j.x, 'ad'), pd(j.y, 'ad')],
          ['Bleibt nach Werbung', pd(j.x, 'res'), pd(j.y, 'res')],
        ],
        max,
      );
      o.scope = `${e.prods.length > 2 ? e.prods.length + ' Produkte' : e.prods.map((p) => prod(p).short).join(' und ')} gesamt, Durchschnitt pro Tag, ${j.before.length} Tage vorher und ${j.after.length} Tage nachher`;
      o.la = 'Vorher';
      o.lb = 'Nachher';
      o.hasSwitch = j.D.length > 0;
      o.noSwitch = !o.hasSwitch;
      o.switchLabel = 'Herausrechnen: ' + j.D.map((x) => x.short).join(', ');
      o.track = `flex:none;width:52px;height:30px;border-radius:15px;position:relative;background:${adj ? '#F4B8AB' : 'transparent'};box-shadow:inset 0 0 0 2px ${adj ? '#F4B8AB' : '#BFD3CA'}`;
      o.knob = `position:absolute;top:5px;left:${adj ? 27 : 5}px;width:20px;height:20px;border-radius:50%;background:${adj ? '#123A2F' : '#BFD3CA'}`;
      o.verdict = VERDICT[j.verdict] + (o.hasSwitch && !adj ? ' (unbereinigt)' : '');
      o.ja = j.verdict === 'ja';
      o.nein = j.verdict === 'nein';
      o.offen = !o.ja && !o.nein;
      o.amount =
        j.verdict === 'duenn'
          ? ''
          : j.verdict === 'offen'
            ? 'Urteil ab ' + dueText(e)
            : j.verdict === 'gemischt'
              ? sgn(j.month) + ' im Monat für beide'
              : sgn(j.month) + ' im Monat';
      const more =
        j.dAd >= 0
          ? `Für ${eur(j.dAd)} mehr Werbung am Tag kommen ${eur(j.dDb)} zusätzlicher Deckungsbeitrag herein.`
          : `Die Werbung kostet ${eur(-j.dAd)} weniger am Tag, der Deckungsbeitrag ändert sich um ${sgn(j.dDb)}.`;
      o.say =
        j.verdict === 'gemischt'
          ? `Fast gleichzeitig wurde auch „${j.O[0].short}“ geändert. Der Unterschied lässt sich nicht einer der beiden Änderungen zuordnen.`
          : j.verdict === 'duenn'
            ? `Für einen Vergleich braucht es mindestens sieben gewöhnliche Tage davor und danach. Vorhanden sind ${j.before.length} und ${j.after.length}.`
            : j.verdict === 'offen'
              ? 'Amazon ordnet Verkäufe bis zu 14 Tage nach dem Klick zu. Für ein Urteil ist es noch zu früh.'
              : o.hasSwitch && !adj
                ? 'Mit den kurzen Einflüssen im Zeitraum. Der Unterschied zur bereinigten Rechnung stammt nicht aus der Werbeänderung.'
                : more +
                  (j.verdict === 'unklar'
                    ? ` Der Unterschied ist kleiner als die normale Schwankung von bis zu ${eur(j.noise)} am Tag.`
                    : ` Das ist mehr als die normale Schwankung von bis zu ${eur(j.noise)} am Tag.`);
      o.cells = cells([
        ['ACOS der Kampagne', 'acos', pct, j.cx.acos, j.cy.acos, 'Break-even ' + pct(be)],
        ['ROAS der Kampagne', 'roas', (v) => num(v, 2), j.cx.roas, j.cy.roas, 'Break-even ' + num(be ? 1 / be : null, 2)],
        ['TACOS des Produkts', 'tacos', pct, j.x.tacos, j.y.tacos, 'Marge vor Werbung ' + pct(j.y.marge)],
        ['Klickpreis (CPC)', 'cpc', (v) => eur(v, 2), j.cx.cpc, j.cy.cpc, num(j.cy.clk / (j.cy.n || 1)) + ' Klicks pro Tag'],
        ['Conversion (CVR)', 'cvr', pct, j.cx.cvr, j.cy.cvr, num(j.cy.ord / (j.cy.n || 1), 1) + ' Bestellungen pro Tag'],
      ]);
      o.cells.push({
        t: 'Grenz-ACOS',
        a: '',
        b: j.wait ? 'offen' : j.marg == null ? 'entfällt' : pct(j.marg, 0),
        d: '',
        ds: '',
        note: j.wait
          ? j.verdict === 'offen'
            ? 'ab ' + dueText(e)
            : 'zu wenig Daten'
          : j.marg == null
            ? j.dAd < 0
              ? 'Kosten sind gesunken'
              : 'zu wenig Mehrumsatz'
            : `${eur(j.marg, 2)} Werbung je zusätzlichem Euro Umsatz, tragbar sind ${eur(be, 2)}`,
      });
    } else {
      const m = impactOf(e, S.prods),
        a = m.x.res / (m.x.n || 1),
        b = m.y.res / (m.y.n || 1),
        ra = m.x.rev / (m.x.n || 1),
        rb = m.y.rev / (m.y.n || 1),
        max = Math.max(ra, rb) * 1.02;
      o.rows = mk(
        [
          ['Umsatz netto', ra, rb],
          ['Werbekosten', m.x.ad / (m.x.n || 1), m.y.ad / (m.y.n || 1)],
          ['Bleibt nach Werbung', a, b],
        ],
        max,
      );
      o.scope = o.camp + ', Durchschnitt pro Tag';
      o.la = 'Vergleichstage';
      o.lb = 'Betroffene Tage';
      o.amount = sgn(m.total);
      o.verdict = m.flat ? 'Kein klarer Effekt' : m.total < 0 ? 'Hat Ergebnis gekostet' : 'Hat Ergebnis gebracht';
      o.say =
        `Geschätzt für ${m.days.length} Tage` +
        (m.days.length < e.to - e.from + 1 ? ', Tage mit anderen kurzen Einflüssen nicht mitgezählt.' : '.') +
        (m.flat ? ` Der Unterschied ist kleiner als die normale Schwankung von bis zu ${eur(m.noise)} am Tag.` : '');
      const hits = EVENTS.filter((x) => x.kind === 'werbung' && vis.includes(x) && disturb(x).includes(e));
      o.links = hits.map((x) => ({ t: x.short, go: () => this.pick(x.id) }));
      o.hasLinks = hits.length > 0;
      o.noLinks = !o.hasLinks;
      o.cells = cells([
        ['ACOS', 'acos', pct, m.x.acos, m.y.acos, 'Break-even ' + pct(m.x.be)],
        ['ROAS', 'roas', (v) => num(v, 2), m.x.roas, m.y.roas, 'Break-even ' + num(m.x.beRoas, 2)],
        ['TACOS', 'tacos', pct, m.x.tacos, m.y.tacos, 'Marge vor Werbung ' + pct(m.x.marge)],
        ['Klickpreis (CPC)', 'cpc', (v) => eur(v, 2), m.x.cpc, m.y.cpc, num(m.y.clk / (m.y.n || 1)) + ' Klicks pro Tag'],
        ['Conversion (CVR)', 'cvr', pct, m.x.cvr, m.y.cvr, 'Bestellungen je Klick'],
        ['Verkaufte Stück', 'u', (v) => num(v), m.x.u / (m.x.n || 1), m.y.u / (m.y.n || 1), 'pro Tag'],
      ]);
      o.cells.forEach((c) => {
        if (c.d === 'neu') c.d = '';
      });
    }
    return o;
  }

  bridge(S) {
    const full = (d) => kpi(add(d, S.prods, campsOf(S.prods)), false),
      k1 = full(S.dP),
      k0 = S.dC ? full(S.dC) : null;
    const items = EVENTS.filter((e) => e.prods.some((p) => S.prods.includes(p)) && !(e.kind === 'werbung' && judge(e).wait))
      .map((e) => ({
        e,
        v:
          effectIn(e.id, S.dC || e.kind !== 'werbung' ? S.dP : S.dP.filter((i) => i < e.from + 30), S.prods) -
          (S.dC ? effectIn(e.id, S.dC, S.prods) : 0),
      }))
      .filter((x) => Math.abs(x.v) >= 15);
    const day = k0 ? ((k1.n - k0.n) * k0.res) / k0.n : 0,
      sum = items.reduce((a, x) => a + Math.round(x.v), 0),
      diff = k0 ? Math.round(k1.res) - Math.round(k0.res) : null,
      rest = k0 ? diff - sum - Math.round(day) : null;
    const max = Math.max(1, ...items.map((x) => Math.abs(x.v)), Math.abs(day), Math.abs(rest || 0));
    const row = (t, v, go, hatch) => ({
      t,
      v: sgn(v),
      go,
      link: !!go,
      plain: !go,
      bar: `position:absolute;top:0;height:12px;${v < 0 ? 'right' : 'left'}:50%;width:${((Math.abs(v) / max) * 48.5).toFixed(1)}%;border-radius:${v < 0 ? '4px 0 0 4px' : '0 4px 4px 0'};background:${hatch ? 'repeating-linear-gradient(135deg,#7E8F88 0 2px,transparent 2px 6px)' : v < 0 ? '#C2472E' : '#123A2F'}`,
    });
    const groups = ['werbung', 'betrieb', 'markt'].map((k) => {
      const L = items.filter((x) => x.e.kind === k).sort((a, b) => a.v - b.v);
      return {
        t: KIND[k].name,
        sum: !L.length ? '0' + NB + '€' : sgn(L.reduce((a, x) => a + Math.round(x.v), 0)),
        dot: `width:14px;height:14px;box-sizing:border-box;background:${KIND[k].bg};border:2px solid ${k === 'markt' ? '#3B47A8' : '#123A2F'}`,
        rows: L.map((x) =>
          row(x.e.short + (x.e.kind !== 'werbung' && S.C && x.e.to < S.P[0] ? ', nur im Vergleich' : ''), x.v, () => {
            this.pick(x.e.id);
            this.go('ereignis');
          }),
        ),
        empty: !L.length,
        note: !L.length
          ? 'Kein Einfluss mit messbarer Wirkung in diesem Ausschnitt.'
          : k === 'werbung'
            ? 'Ob sich eine Werbeänderung auf Dauer trägt, steht unter „Urteile“.'
            : '',
      };
    });
    if (k0) {
      const R = [row('Nicht zugeordnet', rest, null, true)];
      if (Math.round(day))
        R.unshift(
          row(Math.abs(k1.n - k0.n) + (Math.abs(k1.n - k0.n) === 1 ? ' Tag ' : ' Tage ') + (k1.n > k0.n ? 'mehr' : 'weniger') + ' im Zeitraum', day),
        );
      groups.push({
        t: 'Kalender und Rest',
        sum: sgn(rest + Math.round(day)),
        dot: 'display:none',
        rows: R,
        empty: false,
        note: 'Der Rest ist normale Schwankung und Werbeänderungen ohne klares Urteil. Er wird offen gezeigt und nicht verteilt.',
      });
    }
    const s = items.filter((x) => x.e.kind === 'werbung' || x.e.to >= S.P[0]).sort((a, b) => b.v - a.v),
      hiI = s[0],
      loI = s[s.length - 1];
    const head =
      (hiI && hiI.v > 0 ? `Am meisten half: ${hiI.e.short} (${sgn(hiI.v)}). ` : '') +
      (loI && loI.v < 0 ? `Am meisten kostete: ${loI.e.short} (${sgn(loI.v)})` : '');
    return {
      groups,
      head: head || 'Keine erfassten Einflüsse in diesem Ausschnitt',
      lead: k0
        ? `So setzen sich die ${sgn(diff)} gegenüber ${S.ct} zusammen. Ein Klick zeigt den Einfluss im Verlauf.`
        : 'Geschätzte Wirkung aller erfassten Einflüsse im Zeitraum. Werbeänderungen zählen nur mit ihren ersten 30 Tagen, danach lässt sich die Wirkung nicht mehr sauber trennen.',
      camp: S.campMode,
      items,
    };
  }

  rowsFor(S, list) {
    const c2 = (m, f, a, b) => {
      const tone = toneOf(m, a, b, '#A8341C', '#1E6B52'),
        t = a != null && b != null && f(a) !== f(b);
      return {
        a: f(a),
        b: b == null ? '' : f(b),
        up: t && tone !== 'inherit' ? (a > b ? '▲' : '▼') : '',
        us: `font-size:10px;vertical-align:2px;margin-right:5px;color:${tone}`,
        bs: 'display:block;font-size:13px;line-height:17px;font-weight:400;color:#51635C',
      };
    };
    return list.map((r) => {
      const a = r.a,
        b = S.dC ? r.b : null,
        g = (k) => (b ? b[k] : null);
      const over = a.acos != null && a.be != null && a.acos > a.be;
      return {
        ...r,
        imp: c2('imp', num, a.imp, g('imp')),
        clk: c2('clk', num, a.clk, g('clk')),
        ctr: c2('ctr', (v) => pct(v, 2), a.ctr, g('ctr')),
        cpc: c2('cpc', (v) => eur(v, 2), a.cpc, g('cpc')),
        cvr: c2('cvr', pct, a.cvr, g('cvr')),
        ad: c2('ad', eur, a.ad, g('ad')),
        adrev: c2('adrev', eur, a.adrev, g('adrev')),
        rev: c2('rev', eur, a.rev, g('rev')),
        acos: c2('acos', pct, a.acos, g('acos')),
        roas: c2('roas', (v) => num(v, 2), a.roas, g('roas')),
        tacos: c2('tacos', pct, a.tacos, g('tacos')),
        res: c2('res', eur, a.res, g('res')),
        be: pct(a.be),
        acosS: `font-weight:700;color:${over ? '#A8341C' : '#10261F'}`,
        resS: `font-weight:700;color:${a.res < 0 ? '#A8341C' : '#10261F'}`,
        bar: `position:relative;flex:1 1 auto;height:5px;border-radius:3px;background:#E3EAE7`,
        fill: `position:absolute;left:0;top:0;height:5px;border-radius:3px;width:${Math.min(100, ((a.acos || 0) / 0.8) * 100).toFixed(0)}%;background:${over ? '#C2472E' : '#123A2F'}`,
        tick:
          a.be != null
            ? `position:absolute;left:${Math.min(100, (a.be / 0.8) * 100).toFixed(0)}%;top:-3px;width:2px;height:11px;background:#10261F`
            : 'display:none',
      };
    });
  }

  // ---------- Eine Seite für die Geschäftsführung ----------
  sheet(S, { title, cards }) {
    const st = this.state,
      { cur: k, prev: b, campMode: cm } = S,
      W = st.sw,
      phone = W < 600,
      mon = st.mode === 'monat',
      ct = mon ? S.ct : 'davor',
      any = FKEYS.some((x) => st[x].length);
    const red = '#A8341C',
      ink = '#10261F';
    const rv = cm ? k.adrev : k.rev,
      rb = b && (cm ? b.adrev : b.rev);
    const none = cm && !k.ad && !(b && b.ad),
      lead = none
        ? 'Ein anderer Zeitraum oder weniger Filter zeigen mehr.'
        : [
            [cm ? 'Anzeigenumsatz' : 'Umsatz', rv, rb],
            ['Ware und Gebühren', k.cost, b && b.cost],
            ['Werbung', k.ad, b && b.ad],
          ]
            .map(([t, a, c]) => `${t} ${eur(a)}` + (c ? ` (${neg((a / c - 1) * 100, 1) ? '−' : '+'}${nf((a / c - 1) * 100, 1)}${NB}%)` : ''))
            .join(' − ');
    // Ursachen: Ereignisse; mit Kampagnenfilter die Kampagnen selbst, weil Ereignisse für ganze Produkte gelten
    let L,
      more = 0;
    if (cm)
      L = byCid(S.camps)
        .map((g) => {
          const x = kpi(add(S.dP, [], g.cs), true),
            y = S.dC && kpi(add(S.dC, [], g.cs), true);
          return {
            n: cut(g.cid, 70),
            v: x.res - (y ? y.res : 0),
            s:
              this.catName(this.resp(g.cid)) +
              '. ' +
              (y && y.ad
                ? `Werbekosten von ${eur(y.ad)} auf ${eur(x.ad)}, ACOS von ${pct(y.acos)} auf ${pct(x.acos)}.`
                : `Werbekosten ${eur(x.ad)}, ACOS ${pct(x.acos)}` + (y ? ', neu gestartet.' : '.')),
            ad: x.ad + (y ? y.ad : 0),
          };
        })
        .filter((x) => x.ad > 0);
    else
      L = this.bridge(S).items.map(({ e, v }) => {
        const early = S.dC && e.kind !== 'werbung' && e.to < S.P[0];
        if (e.kind !== 'werbung')
          return early
            ? {
                e,
                v,
                n: (mon ? `Im ${S.ct}: ` : 'Davor: ') + cut(e.title, 80),
                s: `${mon ? 'Im ' + S.t : 'Im gewählten Zeitraum'} nicht mehr, deshalb ein ${v > 0 ? 'Plus' : 'Minus'} im Vergleich.`,
              }
            : { e, v, n: cut(e.title, 90), s: `${rangeText(e.from, e.to)}. ${e.plain || cut(e.reason, 90)}` };
        const j = judge(e, true),
          more = Math.round(j.dAd),
          db = Math.round(j.dDb);
        return {
          e,
          v,
          n: e.plain || cut(e.title, 90),
          s:
            `${this.who(e)}, ab ${dayMed(e.from)}. ` +
            (more > 0
              ? db > 0
                ? `${eur(more)} mehr Werbung am Tag bringen ${eur(db)} mehr Deckungsbeitrag.`
                : `${eur(more)} mehr Werbung am Tag bringen keinen Mehrertrag.`
              : `${eur(-more)} weniger Werbung am Tag, Deckungsbeitrag ${sgn(db)}.`),
        };
      });
    L.sort((x, y) => Math.abs(y.v) - Math.abs(x.v));
    more = Math.max(0, L.length - 3);
    const top = L.slice(0, 3).map((x, i) => ({ ...x, no: i + 1 }));
    const diff = b ? Math.round(k.res) - Math.round(b.res) : null,
      rest = b ? diff - top.reduce((a, x) => a + Math.round(x.v), 0) : null,
      dd = b ? k.n - b.n : 0;
    const amt = (v, bold) => `white-space:nowrap;text-align:right;font-weight:${bold ? 700 : 600};color:${v < 0 ? red : ink}`;
    const causes = top.map((x) => ({ no: x.no, n: x.n, s: x.s, v: sgn(x.v), vs: amt(Math.round(x.v), 1) }));
    const small = L.slice(3).reduce((a, x) => a + Math.round(x.v), 0),
      dayV = b && dd && !cm ? Math.round((dd * b.res) / b.n) : 0;
    const restText = !b
      ? ''
      : cm
        ? more
          ? more + (more === 1 ? ' weitere Kampagne' : ' weitere Kampagnen')
          : 'Rundung'
        : [
            more ? `${more} ${more === 1 ? 'kleinerer Einfluss' : 'kleinere Einflüsse'} ${sgn(small)}` : '',
            dayV ? `${Math.abs(dd)} ${Math.abs(dd) === 1 ? 'Tag' : 'Tage'} ${dd > 0 ? 'mehr' : 'weniger'} ${sgn(dayV)}` : '',
            `nicht zugeordnet ${sgn(rest - small - dayV)}`,
          ]
            .filter(Boolean)
            .join(', ');
    // Verlauf; mit Ausschnitt-Hinweis und vielen Entscheidungen flacher, damit es bei einer Seite bleibt
    const isNow = S.P[1] >= N - 7,
      tight = any && isNow && (!st.prods.length || st.prods.length > 2);
    const v0 = S.C ? S.C[0] : S.P[0],
      v1 = S.P[1],
      n = v1 - v0 + 1,
      step = W / n,
      val = [];
    for (let i = v0; i <= v1; i++) val.push(kpi(add([i], S.prods, S.camps), cm).res);
    const hi = Math.max(1, ...val),
      lo = Math.min(0, ...val),
      plotH = tight ? (cm ? 44 : 30) : 74,
      sky = cm ? 22 : 32,
      H = sky + plotH,
      rng = hi * 1.04 - lo,
      y = (v) => sky + plotH * ((hi * 1.04 - v) / rng),
      cx = (i) => (i - v0 + 0.5) * step;
    const at = (px) => {
      const f = px / step - 0.5,
        i = Math.max(0, Math.min(n - 1, Math.floor(f))),
        j = Math.min(n - 1, i + 1),
        t = Math.max(0, Math.min(1, f - i));
      return val[i] + (val[j] - val[i]) * t;
    };
    const poly = (a, c) => {
      if (a > c) return 'M0 0Z';
      const xa = (a - v0) * step,
        xb = (c - v0 + 1) * step,
        p = [
          [xa, y(0)],
          [xa, y(at(xa))],
        ];
      for (let i = a; i <= c; i++) p.push([cx(i), y(val[i - v0])]);
      p.push([xb, y(at(xb))], [xb, y(0)]);
      return 'M' + p.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
    };
    const pins = [],
      set = [];
    top
      .filter((x) => x.e)
      .map((x) => ({ ...x, i: Math.max(v0, x.e.from) }))
      .sort((a, c) => a.i - c.i)
      .forEach((x) => {
        const px = Math.max(16, Math.min(W - 16, cx(x.i))),
          t = set.some((q) => Math.abs(q - px) < 27) ? px + 27 - Math.min(...set.map((q) => Math.abs(q - px))) : px,
          left = Math.min(W - 16, t);
        set.push(left);
        const yv = y(Math.max(0, val[x.i - v0]));
        pins.push({
          no: x.no,
          s: `position:absolute;left:${(left - 12).toFixed(1)}px;top:0;width:24px;height:24px;border-radius:50%;background:${ink};color:#FFFFFF;font-size:14px;font-weight:700;line-height:24px;text-align:center`,
          p: `position:absolute;left:${(left - 0.75).toFixed(1)}px;top:24px;width:1.5px;height:${Math.max(0, yv - 24).toFixed(1)}px;background:${ink}`,
        });
      });
    const pk = v0 + val.indexOf(Math.max(...val)),
      ticks = [];
    if (S.C && mon)
      ticks.push(
        { s: `position:absolute;left:${phone ? 18 : 44}px;white-space:nowrap`, t: S.ct },
        { s: `position:absolute;left:${((S.P[0] - v0) * step).toFixed(1)}px;white-space:nowrap;font-weight:700`, t: S.t },
      );
    else if (st.mode === 'gesamt')
      MONTHS.forEach((m, i) => {
        if (!phone || i % 2 === 0)
          ticks.push({ s: `position:absolute;left:${Math.max(i ? 0 : phone ? 18 : 44, MSTART[i] * step).toFixed(1)}px;white-space:nowrap`, t: m });
      });
    else
      ticks.push(
        { s: `position:absolute;left:${phone ? 18 : 44}px;white-space:nowrap`, t: S.C ? 'Zeit davor' : S.t },
        ...(S.C ? [{ s: `position:absolute;left:${((S.P[0] - v0) * step).toFixed(1)}px;white-space:nowrap;font-weight:700`, t: S.t }] : []),
      );
    // Verantwortliche: höchstens fünf Zeilen
    const cap = tight && cm ? 4 : 5,
      five = cards.length > cap ? [...cards].sort((x, z) => z.adV - x.adV) : cards,
      head = five.slice(0, cards.length > cap ? cap - 1 : cap),
      tail = five.slice(head.length);
    const w1 = (n0, sub, a, r, p, no) => ({
        n: n0,
        sub,
        ad: eur(a),
        res: eur(r),
        rs: amt(r, 1),
        prev: !S.dC ? '' : p == null ? 'neu' : eur(p),
        no: eur(no),
        ns: amt(no),
      }),
      sumOf = (key) => tail.reduce((a, x) => a + (x[key] || 0), 0);
    const who = head.map((x) => w1(x.cat, x.name, x.adV, x.resV, x.prevV, x.no));
    if (tail.length) who.push(w1(`Weitere (${tail.length})`, '', sumOf('adV'), sumOf('resV'), sumOf('prevV'), sumOf('no')));
    // Entscheidungen oder, bei abgeschlossenen Zeiträumen, die Änderungen darin
    const hit = (e) => e.prods.some((p) => S.prods.includes(p)) && (!cm || e.camps.some((id) => S.camps.some((c) => c.id === id)));
    const box = `display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;box-sizing:border-box;border:1.5px solid ${ink};border-radius:3px;font-size:16px;font-weight:700;line-height:1;background:#FFFFFF;color:${ink}`;
    const dec = this.ideas(S)
      .filter((x) => !x.act)
      .slice(0, 5)
      .map((x) => {
        const d = this.project.decisions[x.id],
          tog = (q) => () => this.decide(x.id, d === q ? null : q);
        return {
          t: nn(cut(x.t, 88)),
          s: x.short,
          v: x.v,
          u: x.u,
          yes: tog('ja'),
          no: tog('nein'),
          isY: d === 'ja',
          isN: d === 'nein',
          by: box,
          bn: box,
          y: d === 'ja' ? '✕' : '',
          x: d === 'nein' ? '✕' : '',
          ay: 'Ja: ' + x.t,
          an: 'Nein: ' + x.t,
        };
      });
    const chgAll = EVENTS.filter((e) => e.kind === 'werbung' && e.from >= S.P[0] && e.from <= S.P[1] && hit(e)).sort(
        (x, z) => (judge(z).wait ? 0 : Math.abs(judge(z).month)) - (judge(x).wait ? 0 : Math.abs(judge(x).month)),
      ),
      whoShow = who.length > 2,
      chgShow = !isNow || !whoShow,
      chgMax = isNow ? 3 : 4;
    const chg = chgAll.slice(0, chgMax).map((e) => {
      const j = judge(e);
      return {
        t: cut(e.title, 80),
        s: `${this.who(e)}, ${dayMed(e.from)}`,
        v: VERDICT[j.verdict],
        u:
          j.verdict === 'offen'
            ? 'ab ' + dueText(e)
            : j.verdict === 'duenn'
              ? 'weniger als sieben Vergleichstage'
              : j.verdict === 'unklar'
                ? 'innerhalb der normalen Schwankung'
                : sgn(j.month) + ' im Monat',
      };
    });
    const kp = (t, a, z, lim) => ({ t, v: a, s: [z != null ? (S.csh || 'davor') + ' ' + z : '', lim].filter(Boolean).join(', ') });
    return {
      any,
      banner: 'Nur ein Ausschnitt: ' + this.filterText(st),
      bannerSub:
        (FKEYS.some((x) => st[x].length > 2) ? this.filterText(st, 1) + '. ' : '') +
        'Nicht das Ergebnis des ganzen Kontos.' +
        (cm ? ' Es zählen nur Verkäufe über diese Anzeigen.' : ''),
      title: title.replace(/^.*?: (im|vom|von) /, (m, a) => a.charAt(0).toUpperCase() + a.slice(1) + ' '),
      lead,
      per: S.t + YEAR,
      chart: {
        wrap: `position:relative;height:${H}px`,
        svg: `position:absolute;left:0;top:0;width:${W}px;height:${H}px;display:block`,
        vb: `0 0 ${W} ${H}`,
        before: poly(v0, S.P[0] - 1),
        now: poly(S.P[0], S.P[1]),
        zero:
          lo < -hi * 0.15
            ? `position:absolute;left:${phone ? 18 : 44}px;top:${(y(0) - 19).toFixed(1)}px;padding:0 4px;background:#F4B8AB;font-size:13px;line-height:18px`
            : 'display:none',
        pins,
        ticks,
        peak: phone || none || !mon ? '' : `Pro Tag, Spitze ${eur(val[pk - v0])} am ${dayMed(pk)}`,
      },
      pad: phone ? 18 : 44,
      causeHead: b ? 'Warum sich das Ergebnis verändert hat' : cm ? 'Welche Kampagnen am meisten bewegten' : 'Was am meisten bewegt hat',
      causes,
      noCause: !causes.length,
      hasDiff: b != null && !none,
      hasRest: !cm || !!more || !!rest,
      rest: b ? sgn(rest) : '',
      restS: amt(rest || 0),
      restText: !restText ? 'Übrige' : restText === 'Rundung' ? restText : /^nicht zug/.test(restText) ? 'Nicht zugeordnet' : 'Übrige: ' + restText,
      sumText: !b ? '' : mon ? `Unterschied zum ${S.ct}` : 'Unterschied zum Zeitraum davor',
      diff: b ? sgn(diff) : '',
      diffS: amt(diff || 0, 1),
      estimate: b ? '' : 'Geschätzte Wirkung im Zeitraum. Ein gleich langer Zeitraum davor liegt nicht vor.',
      decG: `display:grid;grid-template-columns:minmax(0,1fr) ${phone ? '' : 'auto '}80px;gap:0 12px;align-items:center;border-top:1px solid #D5DDD9;min-height:42px`,
      decE: phone ? 'grid-row:2;padding-bottom:7px' : 'text-align:right;white-space:nowrap',
      decH: phone ? 'display:none' : 'margin-right:12px',
      who,
      hasWho: whoShow,
      chgShow,
      chgMore:
        chgAll.length > chgMax
          ? `${chgAll.length - chgMax} weitere ${chgAll.length - chgMax === 1 ? 'Werbeänderung steht' : 'Werbeänderungen stehen'} im Bericht.`
          : '',
      prevHead: S.dC ? (mon ? S.ct : 'Davor') : '',
      isNow,
      isPast: !isNow,
      dec,
      hasDec: isNow && dec.length > 0,
      noDec: isNow && !dec.length,
      chg,
      noChg: chgShow && !chg.length,
      hasChg: chgShow && chg.length > 0,
      kpis: [
        kp('ACOS', pct(k.acos), b && b.acos != null ? pct(b.acos) : null, k.be != null ? 'tragbar bis ' + pct(k.be) : ''),
        kp('ROAS', num(k.roas, 2), b && b.roas != null ? num(b.roas, 2) : null, k.beRoas ? 'nötig sind ' + num(k.beRoas, 2) : ''),
        kp('TACOS', pct(k.tacos), b && b.tacos != null ? pct(b.tacos) : null, cm ? 'Anteil der Auswahl' : 'tragbar bis ' + pct(k.marge)),
      ],
      foot:
        'Beträge netto, vor Fixkosten und Honoraren. ' +
        (cm ? '' : 'Einzelne Ursachen sind aus dem Vergleich mit ähnlichen Tagen geschätzt. ') +
        (st.prods.length || !INFO.missing.length
          ? ''
          : `Ohne ${INFO.missing.length === 1 ? INFO.missing[0].short : INFO.missing.length + ' Produkte'}, Herstellungskosten fehlen. `) +
        (this.project.demo ? 'Muster: Marke und Zahlen sind erfunden.' : ''),
    };
  }

  // ---------- Fragen an die Zahlen ----------
  answer(q) {
    const s = ' ' + q.toLowerCase().replace(/[?!.,;:]/g, ' ') + ' ',
      st = this.state,
      has = (...w) => w.some((x) => s.includes(x));
    const over = {},
      named = [];
    MONTHS.forEach((m, i) => {
      if (s.includes(' ' + m.toLowerCase().replace(/ \d{4}$/, '') + ' ')) {
        over.mode = 'monat';
        over.month = i;
        named.push(m);
      }
    });
    if (has('gesamt', 'insgesamt', 'halbjahr', 'alle monate')) over.mode = 'gesamt';
    const pf = PRODUCTS.filter((p) => (p.short && s.includes(p.short.toLowerCase())) || s.includes(p.asin.toLowerCase()));
    if (pf.some((p) => p.missing))
      return {
        text: `Für „${pf.find((p) => p.missing).short}“ fehlen die Herstellungskosten. Ohne sie gibt es weder Break-even noch ein Ergebnis nach Werbung, deshalb ist das Produkt nicht im Bericht.`,
        rows: [],
        basis: 'Produktliste',
        label: 'Datenstand ansehen',
        go: () => this.go('grundlage'),
      };
    if (pf.length) over.prods = pf.map((p) => p.id);
    if (has('video')) over.types = ['SBV'];
    else if (has('display', 'retargeting')) over.types = ['SD'];
    else if (has('sponsored products')) over.types = ['SP'];
    else if (has('sponsored brands', 'banner')) over.types = ['SB'];
    PFS.forEach((p) => {
      if (s.includes(p.toLowerCase())) over.pfs = [p];
    });
    const rc = this.project.cats.filter(
      (c) =>
        s.includes(c.cat.toLowerCase()) ||
        (c.name && s.includes(c.name.toLowerCase())) ||
        (/^software/i.test(c.cat) && has('gebotssoftware')) ||
        (/consultant/i.test(c.cat) && has('consultant', 'amazon-berater')) ||
        (/^intern/i.test(c.cat) && has(' eigenes team', ' intern ', ' wir selbst')),
    );
    const isResp = has('agentur', 'software', 'consultant', ' intern ', 'verantwortlich', 'dienstleister') || rc.length;
    if (rc.length) over.resps = rc.map((c) => c.id);
    const S = this.scope(over),
      k = S.cur,
      b = S.prev,
      per = S.t + YEAR;
    const who = [
      over.prods && over.prods.map((p) => prod(p).short).join(', '),
      over.types && TYPES.find((t) => t.id === over.types[0]).name,
      over.pfs && over.pfs[0],
      over.resps && over.resps.map((r) => this.catName(r)).join(', '),
    ]
      .filter(Boolean)
      .join(', ');
    const names = [S.prods.length === LIVE.length ? 'alle Produkte' : S.prods.map((p) => prod(p).short).join(', '), nK(nCamps(S.camps))];
    const basis = `Grundlage: ${per}, ${names.join(', ')}`;
    const show = {
      label: 'Im Bericht zeigen',
      go: () => {
        this.setState({ ...over, chat: st.cw >= 1000 });
        this.go('verlauf');
      },
    };
    const metric = has('tacos')
      ? 'tacos'
      : has('acos')
        ? 'acos'
        : has('roas')
          ? 'roas'
          : has('klickpreis', 'cpc')
            ? 'cpc'
            : has('conversion', 'cvr')
              ? 'cvr'
              : has('werbekosten', 'spend', 'ausgegeben', 'kostet')
                ? 'ad'
                : has('gebühren', 'einkaufspreis', 'warenkosten', 'ware ')
                  ? 'cost'
                  : has('umsatz')
                    ? 'rev'
                    : has('ergebnis', 'gewinn', 'übrig', 'bleibt', 'verdient', 'deckungsbeitrag')
                      ? 'res'
                      : null;
    const F = { ...Object.fromEntries(Object.entries(METRICS).map(([a, m]) => [a, m.f])), cpc: (v) => eur(v, 2), cvr: pct },
      T = { ...Object.fromEntries(Object.entries(METRICS).map(([a, m]) => [a, m.t])), cpc: 'Klickpreis', cvr: 'Conversion' };
    const line = (n, m, x, y) => ({ a: n, b: F[m](x), c: y == null ? '' : (S.csh || '') + ' ' + F[m](y) });
    if (has('was ist', 'was bedeutet', 'erklär', 'definition', 'unterschied zwischen')) {
      if (has('grenz'))
        return {
          text: 'Der Grenz-ACOS betrachtet nur das zusätzliche Geld: Mehrkosten geteilt durch Mehrumsatz. Liegt er über dem Break-even, macht die Erhöhung Verlust, auch wenn der durchschnittliche ACOS noch gut aussieht.',
          rows: [],
          basis: 'Steht bei jeder Werbeänderung unter „Urteile“',
          label: 'Urteile ansehen',
          go: () => this.go('urteile'),
        };
      return {
        text: 'ACOS sind Werbekosten geteilt durch den Umsatz, den Amazon den Anzeigen zuordnet. ROAS ist der Kehrwert. TACOS teilt die Werbekosten durch den gesamten Umsatz, auch den ohne Anzeige. Steigt der ACOS bei gleichem TACOS, verschiebt sich nur, was über Anzeigen läuft.',
        rows: ['acos', 'roas', 'tacos'].map((m) => line(T[m], m, k[m], b && b[m])),
        basis,
        ...show,
      };
    }
    if (has('änderung', 'maßnahme') && !has('warum', 'wieso')) {
      const L = EVENTS.filter(
          (e) => e.kind === 'werbung' && e.prods.some((p) => S.prods.includes(p)) && (!named.length || (e.from >= S.P[0] && e.from <= S.P[1])),
        )
          .map((e) => ({ e, j: judge(e, true) }))
          .sort((x, y) => (y.j.wait ? -1e9 : y.j.month) - (x.j.wait ? -1e9 : x.j.month)),
        yes = L.filter((x) => x.j.verdict === 'ja');
      return {
        text: L.length
          ? `${gross(wort(yes.length))} von ${wort(L.length)} Werbeänderungen ${yes.length === 1 ? 'trägt' : 'tragen'} sich. Die Wirkung ist auf einen Monat hochgerechnet:`
          : 'In diesem Zeitraum wurde keine Werbeänderung eingetragen.',
        rows: L.map((x) => ({ a: x.e.short, b: x.j.wait ? 'offen' : x.j.verdict === 'unklar' ? 'unklar' : sgn(x.j.month), c: VERDICT[x.j.verdict] })),
        basis: 'Grundlage: je 14 Tage vorher und nachher, kurze Einflüsse herausgerechnet',
        label: 'Urteile ansehen',
        go: () => {
          this.setState({ chat: st.cw >= 1000 });
          this.go('urteile');
        },
      };
    }
    if (has('warum', 'wieso', 'weshalb', 'woran', 'grund', 'ursache')) {
      if (!b)
        return {
          text: 'Für diesen Zeitraum gibt es keinen gleich langen Zeitraum davor. Mit einem späteren Monat lässt sich die Ursache berechnen.',
          rows: [],
          basis,
          ...show,
        };
      const m = metric || 'res';
      if (m === 'res' || m === 'rev') {
        const B = this.bridge(S),
          L = [...B.items].sort((x, y) => Math.abs(y.v) - Math.abs(x.v)).slice(0, 4);
        return {
          text: `${T[m]}: ${F[m](k[m])}, ${st.mode === 'frei' && !named.length ? 'im Zeitraum davor' : 'im ' + S.ct} waren es ${F[m](b[m])}. Diese Einflüsse haben das Ergebnis am stärksten bewegt:`,
          rows: L.map((x) => ({ a: x.e.short, b: sgn(x.v), c: '' })),
          basis,
          label: 'Einflüsse ansehen',
          go: () => {
            this.setState({ ...over, chat: st.cw >= 1000 });
            this.go('einfluesse');
          },
        };
      }
      const mm = m === 'acos' || m === 'roas' || m === 'tacos' ? m : 'acos',
        tot = (f) => {
          const x = kpi(
              add(
                S.dP,
                S.prods,
                S.camps.filter((c) => c.cid !== f),
              ),
              S.campMode,
            ),
            y = kpi(
              add(
                S.dC,
                [],
                S.camps.filter((c) => c.cid === f),
              ),
              true,
            ),
            r = S.dP.length / S.dC.length;
          return div(x.ad + y.ad * r, x.adrev + y.adrev * r);
        };
      const L = byCid(S.camps)
          .map((g) => ({ g, a: kpi(add(S.dP, [], g.cs), true), b: kpi(add(S.dC, [], g.cs), true), v: k.acos - tot(g.cid) }))
          .sort((x, y) => (k.acos >= b.acos ? y.v - x.v : x.v - y.v)),
        top = L[0];
      if (!top || k.acos == null || b.acos == null) return { text: 'Für diese Auswahl gibt es zu wenig Werbedaten.', rows: [], basis, ...show };
      return {
        text: `Der ACOS ging von ${pct(b.acos)} auf ${pct(k.acos)}. Den größten Anteil hat „${top.g.cid}“ (${this.catName(this.resp(top.g.cid))}). Ohne ihre Veränderung läge der ACOS bei ${pct(k.acos - top.v)}.`,
        rows: [
          line('ACOS dieser Kampagne', 'acos', top.a.acos, top.b.acos),
          line('Klickpreis', 'cpc', top.a.cpc, top.b.cpc),
          line('Conversion', 'cvr', top.a.cvr, top.b.cvr),
          line('Werbekosten', 'ad', top.a.ad, top.b.ad),
        ],
        basis,
        label: 'Kampagne ansehen',
        go: () => {
          this.setState({ ...over, group: 'camp', sort: 'acos', dir: -1, chat: st.cw >= 1000 });
          this.go('kampagnen');
        },
      };
    }
    if (has('break-even', 'breakeven', 'break even', 'verlust', 'unrentabel', 'lohnen sich nicht', 'lohnt sich nicht')) {
      const all = byCid(S.camps),
        L = all
          .map((g) => ({ g, a: kpi(add(S.dP, [], g.cs), true) }))
          .filter((x) => x.a.ad > 0 && x.a.res < 0)
          .sort((x, y) => x.a.res - y.a.res),
        sum = L.reduce((a, x) => a + x.a.res, 0);
      return {
        text: L.length
          ? `${L.length} von ${all.length} Kampagnen liegen über ihrem Break-even. Zusammen fehlen dadurch ${eur(-sum)}.`
          : 'Keine Kampagne liegt über ihrem Break-even.',
        rows: L.slice(0, 6).map((x) => ({ a: x.g.cid, b: pct(x.a.acos), c: 'Break-even ' + pct(x.a.be) })),
        basis,
        label: 'Kampagnen ansehen',
        go: () => {
          this.setState({ ...over, group: 'camp', sort: 'res', dir: 1, chat: st.cw >= 1000 });
          this.go('kampagnen');
        },
      };
    }
    if (has('beste', 'schlechteste', 'höchste', 'niedrigste', 'welches produkt', 'welche kampagne', 'welcher', 'welche ', 'vergleich', 'wer ')) {
      const m = metric || 'res',
        byCamp = has('kampagne'),
        byResp = !byCamp && (isResp || has('wer ')),
        low = m === 'acos' || m === 'tacos' || m === 'cpc',
        worst = has('schlechteste') || (low ? has('höchste') : has('niedrigste'));
      const base = byResp ? this.scope({ ...over, resps: rc.length > 1 ? over.resps : [] }) : S;
      const L = (
        byCamp
          ? byCid(base.camps).map((g) => ({ n: g.cid, a: kpi(add(base.dP, [], g.cs), true), b: base.dC && kpi(add(base.dC, [], g.cs), true) }))
          : byResp
            ? this.project.cats.map((c) => {
                const x = base.camps.filter((y) => this.resp(y.cid) === c.id);
                return {
                  n: this.catName(c.id, true),
                  a: kpi(add(base.dP, base.prods, x), true),
                  b: base.dC && kpi(add(base.dC, base.prods, x), true),
                };
              })
            : base.prods.map((p) => ({
                n: prod(p).short,
                a: kpi(
                  add(
                    base.dP,
                    [p],
                    base.camps.filter((c) => c.prod === p),
                  ),
                  base.campMode,
                ),
                b:
                  base.dC &&
                  kpi(
                    add(
                      base.dC,
                      [p],
                      base.camps.filter((c) => c.prod === p),
                    ),
                    base.campMode,
                  ),
              }))
      )
        .filter((x) => x.a[m] != null && (x.a.ad > 0 || (!byCamp && !byResp && !low && m !== 'roas')))
        .sort((x, y) => (low ? 1 : -1) * (x.a[m] - y.a[m]) * (worst ? -1 : 1));
      if (L.length)
        return {
          text: `${T[m]} im Vergleich: ${worst ? 'Am schlechtesten' : 'Am besten'} schneidet ${L[0].n} ab, mit ${F[m](L[0].a[m])}.`,
          rows: L.slice(0, 6).map((x) => line(x.n, m, x.a[m], x.b && x.b[m])),
          basis: `Grundlage: ${per}` + (byResp ? ', Verkäufe über Anzeigen' : ''),
          label: byCamp ? 'Kampagnen ansehen' : byResp ? 'Verantwortliche ansehen' : 'Produkte ansehen',
          go: () => {
            this.setState({ ...(byResp ? { ...over, resps: [] } : over), chat: st.cw >= 1000 });
            this.go(byCamp ? 'kampagnen' : byResp ? 'verantwortliche' : 'produkte');
          },
        };
    }
    // Einflüsse über Wörter aus ihrem Titel finden, der jüngste Treffer zählt
    const hitEv = [...EVENTS]
      .reverse()
      .map((e) => ({
        e,
        n: (e.title + ' ' + e.short)
          .toLowerCase()
          .split(/[^a-zäöüß0-9]+/)
          .filter((w, i, L) => w.length > 4 && L.indexOf(w) === i && s.includes(w)).length,
      }))
      .sort((x, y) => y.n - x.n)[0];
    if (hitEv && hitEv.n >= (metric || pf.length ? 2 : 1) && !(metric && over.types)) {
      const e = hitEv.e,
        go = {
          label: 'Einfluss ansehen',
          go: () => {
            this.setState({ mode: 'monat', month: mOf(e.from), prods: [], types: [], pfs: [], resps: [], chat: st.cw >= 1000 });
            this.pick(e.id);
            this.go('ereignis');
          },
        };
      if (e.kind === 'werbung') {
        const j = judge(e, true);
        return {
          text:
            `${e.title}, ${dayMed(e.from)}, ${this.who(e)}. Urteil: ${VERDICT[j.verdict]}` +
            (j.verdict === 'offen'
              ? `, möglich ab ${dueText(e)}.`
              : `, ${sgn(j.month)} im Monat bei einer normalen Schwankung von ± ${eur(j.noise * 30)}.`),
          rows: [
            { a: 'Werbekosten pro Tag', b: eur(j.pd(j.y, 'ad')), c: 'vorher ' + eur(j.pd(j.x, 'ad')) },
            { a: 'Deckungsbeitrag pro Tag', b: eur(j.pd(j.y, 'db')), c: 'vorher ' + eur(j.pd(j.x, 'db')) },
            { a: 'Grenz-ACOS', b: j.marg == null ? 'entfällt' : pct(j.marg, 0), c: 'Break-even ' + pct(j.y.be, 0) },
          ],
          basis:
            `Grundlage: ${j.before.length} Tage vorher, ${j.after.length} Tage nachher` +
            (j.D.length ? ', bereinigt um ' + j.D.map((x) => x.short).join(', ') : ''),
          ...go,
        };
      }
      const m = impactOf(e);
      return {
        text: `${e.title}. Geschätzte Wirkung: ${sgn(m.total)}${m.flat ? ', kleiner als die normale Schwankung' : ''}.`,
        rows: [
          { a: 'Bleibt nach Werbung pro Tag', b: eur(m.y.res / m.y.n), c: 'sonst ' + eur(m.x.res / m.x.n) },
          { a: 'Umsatz pro Tag', b: eur(m.y.rev / m.y.n), c: 'sonst ' + eur(m.x.rev / m.x.n) },
        ],
        basis: `Grundlage: ${m.days.length} betroffene und ${m.base.length} Vergleichstage`,
        ...go,
      };
    }
    if (metric || who || named.length) {
      const ms = metric
          ? [metric, ...['acos', 'roas', 'tacos', 'ad', 'res'].filter((x) => x !== metric)].slice(0, 5)
          : ['res', 'ad', 'acos', 'roas', 'tacos'],
        m = metric || 'res',
        gv = (x, y) => (x ? (y === 'rev' && S.campMode ? x.adrev : x[y]) : null);
      if (k.ad === 0 && S.campMode) return { text: `Für ${who} gab es im gewählten Zeitraum keine Werbung.`, rows: [], basis, ...show };
      return {
        text:
          `${T[m]}${who ? ', ' + who : ''}: ${F[m](gv(k, m))}` +
          (b && gv(b, m) != null
            ? `, ${st.mode === 'frei' && !named.length ? 'im Zeitraum davor' : 'im ' + S.ct} waren es ${F[m](gv(b, m))}.`
            : '.') +
          (m === 'acos' && k.be ? ` Der Break-even liegt bei ${pct(k.be)}.` : ''),
        rows: ms.slice(1).map((x) => line(T[x], x, gv(k, x), b && gv(b, x))),
        basis,
        ...show,
      };
    }
    return {
      text: 'Diese Frage lässt sich noch nicht zuordnen. Verstanden werden Fragen nach Kennzahlen, Produkten, Kampagnen, Verantwortlichen, Monaten und erfassten Einflüssen.',
      rows: [],
      basis: '',
      label: '',
      go: null,
    };
  }
  ask(q) {
    const t = (q || '').trim();
    if (!t) return;
    const r = this.answer(t);
    this.setState((s) => ({ chat: true, input: '', msgs: [...s.msgs, { q: t, ...r }] }));
    setTimeout(() => {
      const el = this.msgEl,
        qs = el && el.querySelectorAll('[data-q]');
      if (qs && qs.length) el.scrollTop = qs[qs.length - 1].offsetTop - 12;
    }, 60);
  }

  // Was der Leser über die Zahlen wissen muss, bevor er ihnen glaubt
  warnings(S) {
    const L = [];
    if (!INFO.hasOrders && N)
      L.push('Der Bestellbericht fehlt. Es zählt nur, was Amazon den Anzeigen zuordnet, TACOS und Ergebnis sind deshalb unvollständig.');
    if (INFO.noOverlap) L.push('Werbebericht und Bestellbericht überschneiden sich zeitlich nicht. Der Bericht zeigt vorerst nur die Werbung.');
    const g = S.dP.filter((i) => this.props.isGap(i)).length;
    if (g) L.push(`Für ${g} ${g === 1 ? 'Tag' : 'Tage'} in diesem Zeitraum fehlen Daten.`);
    if (INFO.missing.length && !this.project.demo && LIVE.length)
      L.push(
        `${INFO.missing.length === 1 ? 'Ein Produkt ist' : INFO.missing.length + ' Produkte sind'} ohne Herstellungskosten und nicht enthalten` +
          (INFO.missingAd >= 1 ? `, darin ${eur(INFO.missingAd)} Werbekosten.` : '.'),
      );
    if (INFO.open.length && LIVE.length)
      L.push(
        `${INFO.open.length === 1 ? 'Eine Kampagne hat' : INFO.open.length + ' Kampagnen haben'} noch kein Produkt, darin ${eur(INFO.open.reduce((a, x) => a + x.ad, 0))} Werbekosten.`,
      );
    return L;
  }

  tabs() {
    const st = this.state;
    return TABS.map(([a, t]) => ({
      t,
      cur: st.tab === a ? 'page' : 'false',
      go: () => this.go(a),
      s: `min-height:44px;padding:0 2px;border:0;border-bottom:3px solid ${st.tab === a ? '#123A2F' : 'transparent'};border-top:3px solid transparent;background:transparent;color:#10261F;font:inherit;font-weight:${st.tab === a ? 700 : 500};cursor:pointer`,
    }));
  }
  // Ohne Tage oder ohne Kosten gibt es nichts zu rechnen. Die Seiten bekommen dann nur, was sie zum Navigieren brauchen
  emptyVals() {
    const st = this.state;
    return {
      isEmpty: true,
      isReport: true,
      isPage: false,
      anyOpen: false,
      warn: [],
      project: this.project,
      demo: this.project.demo,
      tab: Object.fromEntries(TABS.map(([a]) => [a, st.tab === a])),
      tabs: this.tabs(),
      goData: () => this.go('grundlage'),
      openPage: () => this.go('grundlage'),
      openChat: () => this.go('grundlage'),
      closePage() {},
      closePop() {},
    };
  }

  renderVals() {
    if (!N || !LIVE.length) return this.emptyVals();
    const st = this.state,
      project = this.project,
      cats = project.cats,
      S = this.scope();
    this.view = [S.C ? S.C[0] : S.P[0], S.P[1]];
    const all = this.events(S),
      vis = all.filter((e) => st.kind === 'alle' || e.kind === st.kind);
    let cur = vis.find((e) => e.id === st.sel);
    if (!cur && vis.length) cur = [...vis].sort((a, b) => Math.abs(effectIn(b.id, S.dP, S.prods)) - Math.abs(effectIn(a.id, S.dP, S.prods)))[0];
    const c = this.chart(S, vis, cur),
      small = st.cw < 1000,
      phone = st.cw < 640,
      { cur: k, prev: b } = S,
      B = this.bridge(S);
    const chip = (on) =>
      `display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:4px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;color:#10261F;background:${on ? '#E3EBE7' : 'transparent'};border:1.5px solid ${on ? '#123A2F' : '#A9BAB3'}`;
    const seg = (on) =>
      `min-height:44px;padding:0 14px;border:0;font:inherit;font-size:15px;font-weight:600;cursor:pointer;color:${on ? '#FFFFFF' : '#10261F'};background:${on ? '#123A2F' : 'transparent'}`;
    const nP = st.prods.length,
      what = S.campMode
        ? (nCamps(S.camps) === 1 ? '„' + S.camps[0].name + '“' : nK(nCamps(S.camps))) + ': '
        : nP
          ? (nP <= 2 ? S.prods.map((p) => prod(p).short).join(' und ') : nP + ' Produkte') + ': '
          : '';
    const inT = st.mode === 'frei' ? 'Vom ' + S.t : st.mode === 'gesamt' ? 'Von ' + S.t : 'Im ' + S.t,
      dRes = b ? Math.round(k.res) - Math.round(b.res) : 0,
      thanT = st.mode === 'monat' ? 'im ' + S.ct : `in den ${S.dP.length} Tagen davor`;
    const pre = what + (what ? inT.charAt(0).toLowerCase() + inT.slice(1) : inT);
    const empty = S.campMode && !k.ad && !(b && b.ad),
      same = b && !dRes ? `, genauso viel wie ${thanT}` : '';
    const title = empty
      ? `Für diese Auswahl lief ${inT.charAt(0).toLowerCase() + inT.slice(1)} keine Werbung`
      : k.res < 0
        ? `${pre} kostete die Werbung ${eur(-k.res)} mehr, als sie einbrachte` +
          (b ? `, ${eur(Math.abs(dRes))} ${dRes < 0 ? 'schlechter' : 'besser'} als ${thanT}` : '')
        : `${pre} blieben nach Werbung ${eur(k.res)}` +
          (same || !b ? same : `, ${eur(Math.abs(dRes))} ${dRes < 0 ? 'weniger' : 'mehr'} als ${thanT}`);
    const av = B.items.filter((x) => (x.e.kind === 'betrieb' || x.e.kind === 'werbung') && x.v < -40).sort((x, y) => x.v - y.v)[0];
    const lead =
      (!S.campMode && av
        ? `Größter vermeidbarer Posten: „${av.e.short}“ (${this.who(av.e)}), geschätzt ${eur(av.v)}. ` +
          (b && dRes < 0 && -av.v > -dRes ? `Ohne ihn läge der ${st.mode === 'monat' ? S.t : 'Zeitraum'} vorn. ` : '')
        : '') +
      (k.acos != null
        ? (b && b.acos != null ? `Der ACOS ging von ${pct(b.acos)} auf ${pct(k.acos)}` : `Der ACOS liegt bei ${pct(k.acos)}`) +
          `, tragbar sind ${pct(k.be)}.`
        : 'Für diese Auswahl läuft keine Werbung.');
    const mkItems = (key, list) =>
      list.map((x) => ({
        ...x,
        on: st[key].includes(x.id),
        off: !!x.off,
        toggle: () => !x.off && this.toggleIn(key, x.id),
        s: `display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;align-items:start;padding:9px 8px;border-radius:4px;cursor:${x.off ? 'default' : 'pointer'};opacity:1`,
      }));
    const short = (t) => t.replace('Sponsored ', ''),
      q = st.search.trim().toLowerCase(),
      sum = (key, f) => (st[key].length === 0 ? 'Alle' : st[key].length === 1 ? short(f(st[key][0])) : st[key].length + ' gewählt');
    const F = [
      {
        key: 'prods',
        t: 'Produkt',
        v: sum('prods', (x) => prod(x).short),
        search: true,
        items: mkItems(
          'prods',
          PRODUCTS.filter((p) => !q || (p.name + ' ' + p.short + ' ' + p.asin).toLowerCase().includes(q)).map((p) => ({
            id: p.id,
            n: p.name,
            d:
              p.asin +
              (p.missing
                ? ', ' + p.missing + ', nicht im Bericht'
                : p.noAds
                  ? ', verkauft ohne Werbung'
                  : ', ' + nK(nCamps(CAMPS.filter((x) => x.prod === p.id)))),
            off: p.missing,
          })),
        ),
      },
      {
        key: 'types',
        t: 'Kampagnenart',
        v: sum('types', (x) => TYPES.find((y) => y.id === x).name),
        items: mkItems(
          'types',
          TYPES.filter((x) => CAMPS.some((y) => y.type === x.id)).map((x) => ({
            id: x.id,
            n: x.name,
            d: nK(nCamps(CAMPS.filter((y) => y.type === x.id))),
          })),
        ),
      },
      {
        key: 'pfs',
        t: 'Portfolio',
        v: sum('pfs', (x) => x),
        items: mkItems(
          'pfs',
          PFS.map((x) => ({ id: x, n: x, d: nK(nCamps(CAMPS.filter((y) => y.pf === x))) })),
        ),
      },
      {
        key: 'resps',
        t: 'Verantwortlich',
        v: sum('resps', (x) => this.catName(x)),
        items: mkItems(
          'resps',
          [
            ...cats,
            ...(CAMPS.some((y) => !cats.some((z) => z.id === this.resp(y.cid))) ? [{ id: 'none', cat: 'Nicht zugeordnet', name: '' }] : []),
          ].map((x) => ({ id: x.id, n: x.cat, d: (x.name ? x.name + ', ' : '') + nK(nCamps(CAMPS.filter((y) => this.resp(y.cid) === x.id))) })),
        ),
      },
    ].map((f) => ({
      ...f,
      hasSearch: !!f.search,
      open: st.open === f.key,
      none: !f.items.length,
      toggle: () => this.setState((s) => ({ open: s.open === f.key ? null : f.key, search: '' })),
      clear: () => this.setState({ [f.key]: [] }),
      hasSel: st[f.key].length > 0,
      s: `display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:3px 12px;border-radius:4px;font:inherit;font-size:15px;cursor:pointer;color:#10261F;background:${st[f.key].length ? '#FFFFFF' : 'transparent'};border:1.5px solid ${st[f.key].length || st.open === f.key ? '#123A2F' : 'rgba(18,58,47,.4)'}`,
      pop:
        (phone
          ? 'position:fixed;left:12px;right:12px;bottom:12px;max-height:72vh'
          : `position:absolute;top:52px;${f.key === 'resps' || f.key === 'pfs' ? 'right:0' : 'left:0'};width:340px;max-height:520px`) +
        ';overflow:auto;z-index:31;background:#FFFFFF;color:#10261F;border-radius:6px;padding:12px;box-shadow:0 12px 36px rgba(18,58,47,.32)',
    }));
    const any = nP || S.campMode;
    // Produkte
    const pr = this.rowsFor(
      S,
      S.prods.map((p) => {
        const cs = S.camps.filter((x) => x.prod === p);
        return {
          id: p,
          n: prod(p).short,
          asin: prod(p).asin,
          a: kpi(add(S.dP, [p], cs), S.campMode),
          b: S.dC && kpi(add(S.dC, [p], cs), S.campMode),
          pick: () => this.setState((s) => ({ prods: s.prods.length === 1 && s.prods[0] === p ? [] : [p] })),
        };
      }),
    );
    const totalRow = this.rowsFor(S, [{ n: 'Gesamt', a: k, b }])[0];
    const byRes = [...pr].sort((x, y) => y.a.res - x.a.res),
      moved = S.dC ? [...pr].sort((x, y) => Math.abs(y.a.res - y.b.res) - Math.abs(x.a.res - x.b.res))[0] : null,
      bestP = byRes[0];
    const dP0 = moved ? Math.round(moved.a.res) - Math.round(moved.b.res) : 0,
      prHead =
        pr.length === 1
          ? `${bestP.n}: ${eur(bestP.a.res)} nach Werbung` + (moved ? `, ${sgn(dP0)} gegenüber ${st.mode === 'monat' ? S.ct : 'davor'}.` : '.')
          : `${bestP.n} trägt mit ${eur(bestP.a.res)} am meisten bei` +
            (!moved || !dP0
              ? '.'
              : moved === bestP
                ? dP0 < 0
                  ? `, hat aber auch am stärksten nachgegeben: ${sgn(dP0)}.`
                  : ` und hat am stärksten zugelegt: ${sgn(dP0)}.`
                : `. Am stärksten verändert hat sich ${moved.n}: ${sgn(dP0)}.`);
    const overBE = byCid(S.camps)
        .map((g) => kpi(add(S.dP, [], g.cs), true))
        .filter((x) => x.ad > 0),
      bad = overBE.filter((x) => x.acos == null || x.acos > x.be),
      crHead = !overBE.length
        ? 'In dieser Auswahl läuft keine Kampagne.'
        : !bad.length
          ? `Alle ${overBE.length === 1 ? 'Werbung dieser Auswahl liegt' : overBE.length + ' Kampagnen liegen'} unter dem Break-even.`
          : `${bad.length} von ${nK(overBE.length)} ${bad.length === 1 ? 'liegt' : 'liegen'} über dem Break-even. ${bad.length === 1 ? 'Sie kostet' : 'Sie kosten zusammen'} ${eur(-bad.reduce((q, x) => q + x.res, 0))} mehr, als ${bad.length === 1 ? 'sie einbringt' : 'sie einbringen'}.`;
    // Kampagnen
    const recent = START + N - 183,
      G = {
        camp: byCid(S.camps).map((g) => ({ key: g.cid, n: g.cid, sub: g.cs[0].pf + ', ' + this.catName(this.resp(g.cid)), cs: g.cs })),
        age: [
          { key: 'alt', n: 'Bestandskampagnen', sub: 'älter als sechs Monate', cs: S.camps.filter((x) => x.started !== null && x.started < recent) },
          {
            key: 'neu',
            n: 'Neue Kampagnen',
            sub: 'in den letzten sechs Monaten gestartet',
            cs: S.camps.filter((x) => x.started !== null && x.started >= recent),
          },
          { key: 'ohne', n: 'Startdatum unbekannt', sub: 'Kampagnenliste einlesen', cs: S.camps.filter((x) => x.started === null) },
        ],
        type: TYPES.map((t) => ({ key: t.id, n: t.name, cs: S.camps.filter((x) => x.type === t.id) })),
        pf: PFS.map((t) => ({ key: t, n: t, cs: S.camps.filter((x) => x.pf === t) })),
        resp: [
          ...cats.map((t) => ({ key: t.id, n: t.cat, sub: t.name, cs: S.camps.filter((x) => this.resp(x.cid) === t.id) })),
          { key: 'none', n: 'Nicht zugeordnet', cs: S.camps.filter((x) => !cats.some((y) => y.id === this.resp(x.cid))) },
        ],
        prod: S.prods.map((p) => ({ key: p, n: prod(p).short, sub: prod(p).asin, cs: S.camps.filter((x) => x.prod === p) })),
      }[st.group]
        .filter((g) => g.cs.length)
        .map((g) => ({ ...g, a: kpi(add(S.dP, [], g.cs), true), b: S.dC && kpi(add(S.dC, [], g.cs), true) }))
        .filter((g) => g.a.ad > 0 || (g.b && g.b.ad > 0))
        .sort((x, y) =>
          st.sort === 'n'
            ? x.n.localeCompare(y.n, 'de') * st.dir * -1
            : ((x.a[st.sort] == null ? -1e9 : x.a[st.sort]) - (y.a[st.sort] == null ? -1e9 : y.a[st.sort])) * st.dir,
        );
    const cr = this.rowsFor(S, G).map((g) => ({ ...g, sub: (g.sub ? g.sub + ', ' : nK(nCamps(g.cs)) + ', ') + 'Break-even ' + g.be }));
    const ct = this.rowsFor(S, [{ n: 'Gesamt', a: kpi(add(S.dP, [], S.camps), true), b: S.dC && kpi(add(S.dC, [], S.camps), true) }])[0];
    const col = (key, t) => ({
      t,
      sort: () => this.setState((s) => ({ sort: key, dir: s.sort === key ? -s.dir : key === 'n' ? -1 : -1 })),
      arrow: st.sort === key ? (st.dir < 0 ? '↓' : '↑') : '',
      aria: st.sort === key ? (st.dir < 0 ? 'descending' : 'ascending') : 'none',
    });
    const H = {};
    [
      ['n', { camp: 'Kampagne', age: 'Alter', type: 'Kampagnenart', pf: 'Portfolio', resp: 'Verantwortlich', prod: 'Produkt' }[st.group]],
      ['imp', 'Impr.'],
      ['clk', 'Klicks'],
      ['ctr', 'CTR'],
      ['cpc', 'CPC'],
      ['cvr', 'CVR'],
      ['ad', 'Kosten'],
      ['adrev', 'Umsatz'],
      ['acos', 'ACOS'],
      ['roas', 'ROAS'],
      ['res', 'Rest'],
    ].forEach(([a, t]) => {
      H[a] = col(a, t);
    });
    // Verantwortliche
    const adAll = S.camps.length ? add(S.dP, [], S.camps).ad : 0,
      cards = [...cats, { id: 'none', cat: 'Nicht zugeordnet', name: '' }]
        .map((x) => ({ x, cs: S.camps.filter((y) => (x.id === 'none' ? !cats.some((z) => z.id === this.resp(y.cid)) : this.resp(y.cid) === x.id)) }))
        .filter((y) => y.cs.length && add(S.dP, [], y.cs).ad > 0)
        .map(({ x, cs }) => {
          const kk = (d, l) => kpi(add(d, [], l), true),
            a = kk(S.dP, cs),
            p = S.dC && kk(S.dC, cs),
            br = kk(
              S.dP,
              cs.filter((y) => y.brand),
            ).res,
            no = kk(
              S.dP,
              cs.filter((y) => !y.brand),
            ).res;
          const ch = EVENTS.filter((e) => e.kind === 'werbung' && e.from >= S.P[0] && e.from <= S.P[1] && cs.some((y) => y.cid === e.cid)).map(
            (e) => ({
              t: e.short + ': ',
              v: VERDICT[judge(e, true).verdict].toLowerCase(),
              go: () => {
                this.pick(e.id);
                this.go('ereignis');
              },
            }),
          );
          return {
            id: x.id,
            adV: a.ad,
            prevV: p && p.ad ? p.res : null,
            cat: x.cat,
            name: x.name,
            hasName: !!x.name,
            res: eur(a.res),
            resV: a.res,
            prev: p && p.ad ? S.csh + ' ' + eur(p.res) : '',
            share: pct(div(a.ad, adAll), 0),
            ad: eur(a.ad),
            acos: pct(a.acos),
            acosP: p && p.acos != null ? S.csh + ' ' + pct(p.acos) : 'neu',
            be: pct(a.be),
            roas: num(a.roas, 2),
            roasP: p && p.roas != null ? S.csh + ' ' + num(p.roas, 2) : 'neu',
            acosS: `font-weight:700;color:${a.acos > a.be ? '#A8341C' : '#10261F'}`,
            resS: `font-weight:700;font-size:36px;line-height:1.15;letter-spacing:-0.025em;color:${a.res < 0 ? '#A8341C' : '#10261F'}`,
            br,
            no,
            ch,
            hasCh: ch.length > 0,
            noCh: !ch.length,
          };
        });
    const mx = Math.max(1, ...cards.flatMap((x) => [Math.abs(x.br), Math.abs(x.no)]));
    cards.forEach((x) => {
      const bs = (v, col2) =>
        `margin-top:4px;height:10px;width:${Math.max(0.5, (Math.abs(v) / mx) * 100).toFixed(1)}%;background:${v < 0 ? '#C2472E' : col2};border-radius:0 4px 4px 0`;
      x.brT = eur(x.br);
      x.noT = eur(x.no);
      x.brB = bs(x.br, '#7FA294');
      x.noB = bs(x.no, '#123A2F');
      x.noS = `font-weight:700;color:${x.no < 0 ? '#A8341C' : '#10261F'}`;
    });
    const lead2 = [...cards].sort((x, y) => y.resV - x.resV),
      top = lead2[0],
      bot = lead2[lead2.length - 1];
    const loose = cards.find((x) => x.id === 'none'),
      respHead = !cards.length
        ? 'Keine Werbung in dieser Auswahl'
        : loose && cards.length === 1
          ? 'Noch ist keine Kampagne zugeordnet. Unter „Kategorien verwalten“ geht das auch für viele auf einmal'
          : loose && top === loose
            ? `${pct(div(loose.adV, adAll), 0)} der Werbekosten sind noch niemandem zugeordnet`
            : cards.length === 1
              ? `${nn(top.cat)} steuert alle gezeigten Kampagnen`
              : `${nn(top.cat)} bringt am meisten` +
                (top.br > 0 && top.resV > 0 && top.br >= top.resV
                  ? ', aber nur über den Markennamen'
                  : top.br > 0 && top.resV > 0 && top.br / top.resV > 0.5
                    ? `, ${pct(top.br / top.resV, 0)} davon über den Markennamen`
                    : '') +
                (bot.resV < 0 ? `. ${nn(bot.cat)} kostet mehr, als hereinkommt` : '');
    const twins = this.twins(S);
    const dl = this.ideas(S).map((x) => {
      const d = project.decisions[x.id];
      return {
        t: x.t,
        s: x.s,
        open: !d,
        done: !!d,
        text: d === 'ja' ? 'Wird umgesetzt' : 'Verworfen',
        yes: () => this.decide(x.id, 'ja'),
        no: () => this.decide(x.id, 'nein'),
        undo: () => this.decide(x.id, null),
        act: x.act || null,
        actT: x.actT,
      };
    });
    const wz = wort,
      logOf = (L) =>
        L.map((e) => {
          const j = judge(e, true),
            pd = (x, k) => x[k] / (x.n || 1),
            be = j.cy.be || j.y.marge,
            tone = { ja: '#1E6B52', nein: '#A8341C' }[j.verdict] || '#10261F',
            was = j.cx.ad > 0;
          return {
            d: dayMed(e.from),
            t: e.title,
            own: true,
            s: `${this.who(e)}, ${e.cid}`,
            why: e.reason,
            adA: eur(pd(j.cx, 'ad')),
            adB: eur(pd(j.cy, 'ad')),
            acA: was ? 'vorher ' + pct(j.cx.acos) : 'neue Kampagne',
            acB: pct(j.cy.acos),
            be: 'Break-even ' + pct(be),
            acS: `font-weight:700;color:${j.cy.acos > be ? '#A8341C' : '#10261F'}`,
            mg: j.wait || j.marg == null ? '–' : pct(j.marg, 0),
            eff: j.wait ? '–' : sgn(j.month),
            effS: `font-weight:${j.verdict === 'ja' || j.verdict === 'nein' ? 700 : 400};color:${j.verdict === 'nein' ? '#A8341C' : '#10261F'}`,
            nz: j.wait || !Number.isFinite(j.noise) ? '' : 'normal ±' + NB + eur(j.noise * 30),
            v: VERDICT[j.verdict],
            vS: `font-weight:700;color:${tone}`,
            vs:
              j.verdict === 'offen'
                ? 'ab ' + dueText(e)
                : j.verdict === 'gemischt'
                  ? 'zwei Änderungen zugleich'
                  : j.verdict === 'duenn'
                    ? `${j.before.length} und ${j.after.length} Tage`
                    : '',
            go: () => {
              this.setState({ mode: 'monat', month: mOf(e.from) });
              this.pick(e.id);
              this.go('ereignis');
            },
            edit: () => this.editEvent(e.id),
          };
        });
    const adEv = EVENTS.filter(
        (e) =>
          e.kind === 'werbung' && e.prods.some((p) => S.prods.includes(p)) && (!S.campMode || e.camps.some((c) => S.camps.some((x) => x.id === c))),
      ),
      inP = adEv.filter((e) => e.from >= S.P[0] && e.from <= S.P[1]).reverse(),
      bef = adEv.filter((e) => e.from < S.P[0]).reverse(),
      vd = (L, ...k) => L.filter((e) => k.includes(judge(e, true).verdict)).length;
    const cnt = [
      [vd(inP, 'ja'), 'trägt sich', 'tragen sich'],
      [vd(inP, 'nein'), 'trägt sich nicht', 'tragen sich nicht'],
      [vd(inP, 'unklar'), 'zeigt keinen klaren Effekt', 'zeigen keinen klaren Effekt'],
      [vd(inP, 'offen', 'gemischt', 'duenn'), 'lässt sich noch nicht beurteilen', 'lassen sich noch nicht beurteilen'],
    ]
      .filter((x) => x[0])
      .map(([n, a, b2]) => `${wz(n)} ${n === 1 ? a : b2}`);
    const judged = [...inP, ...bef].map((e) => judge(e, true)).filter((j) => j.verdict === 'ja' || j.verdict === 'nein'),
      net = judged.reduce((q, j) => q + j.month, 0);
    const logHead =
      (inP.length
        ? `${gross(wz(inP.length))} ${inP.length === 1 ? 'Werbeänderung' : 'Werbeänderungen'} ${inT.charAt(0).toLowerCase() + inT.slice(1)}` +
          (inP.length === 1 ? `, sie ${cnt[0].replace(/^\S+ /, '')}. ` : `: ${cnt.join(', ')}. `)
        : `${inT} wurde keine Werbeänderung eingetragen. `) +
      (judged.length > 1
        ? `Die ${judged.length === 2 ? 'beiden' : wz(judged.length)} klaren Ergebnisse seit ${MONTHS[0]} ergeben zusammen rund ${sgn(net)} im Monat.`
        : '');
    const saveInf = (e) => {
      e.preventDefault();
      const ad = st.iK === 'werbung',
        at = (d) => (inRange(d) ? fromIso(d) : null),
        a = at(ad ? st.fD : st.iA),
        z = ad ? a : at(st.iB),
        what = st.iW.trim(),
        no = (t) => this.setState({ iErr: t });
      if (ad) {
        const c = CAMPS.find((x) => x.cid === st.fC);
        if (!c) return no('Bitte eine Kampagne wählen.');
        if (!what) return no('Bitte eintragen, was geändert wurde.');
        if (a === null || a < 7) return no('Für einen Vergleich braucht es mindestens sieben Tage davor, im Bericht also ab dem ' + dayMed(7) + '.');
        if ((c.start || 0) > a) return no(`Diese Kampagne läuft erst seit dem ${dayMed(c.start)}.`);
      } else {
        if (!what) return no('Bitte eintragen, was passiert ist.');
        if (!st.iP.length) return no('Bitte mindestens ein Produkt wählen.');
        if (a === null || z === null)
          return no('Bitte Anfang und Ende angeben, im Bericht zwischen dem ' + dayMed(0) + ' und dem ' + dayMed(N - 1) + '.');
        if (z < a) return no('Das Ende liegt vor dem Anfang.');
        if (z - a > 60) return no('Bitte höchstens zwei Monate eintragen. Längere Entwicklungen lassen sich nicht mit den Tagen davor vergleichen.');
      }
      const x = {
        id: st.editId || 'e' + Date.now().toString(36) + st.seq,
        kind: st.iK,
        from: iso(a),
        to: iso(z),
        title: what,
        reason: st.iY.trim(),
        ...(ad ? { camp: st.fC } : { prods: st.iP.length === LIVE.length ? [] : st.iP }),
      };
      this.change((p) => {
        const k = p.events.findIndex((q) => q.id === x.id);
        if (k >= 0)
          p.events[k] = {
            ...x,
            ...(p.events[k].title === x.title ? { short: p.events[k].short, plain: p.events[k].plain } : {}),
            ...(p.events[k].from === x.from && p.events[k].to === x.to ? { base: p.events[k].base } : {}),
          };
        else p.events.push(x);
      });
      this.setState((q) => ({
        seq: q.seq + 1,
        iform: false,
        editId: null,
        iW: '',
        iY: '',
        iErr: '',
        mode: 'monat',
        month: mOf(a),
        sel: x.id,
        prods: [],
        types: [],
        pfs: [],
        resps: [],
      }));
    };
    const inf = EVENTS.filter(
      (e) => (e.kind === 'werbung' ? adEv.includes(e) : e.prods.some((p) => S.prods.includes(p))) && e.to >= S.P[0] && e.from <= S.P[1],
    )
      .reverse()
      .map((e) => {
        const ad = e.kind === 'werbung',
          j = ad && judge(e, true),
          q = !ad && impactOf(e, S.prods),
          days = S.dC || !ad ? S.dP : S.dP.filter((i) => i < e.from + 30),
          v = effectIn(e.id, days, S.prods);
        const word = ad
          ? j.verdict === 'ja' || j.verdict === 'nein'
            ? ''
            : j.verdict === 'unklar'
              ? 'kein klarer Effekt'
              : j.verdict === 'gemischt'
                ? 'nicht trennbar'
                : j.verdict === 'duenn'
                  ? 'zu wenig Daten'
                  : 'noch offen'
          : !q.days.length || !q.base.length
            ? 'nicht schätzbar'
            : q.flat
              ? 'kein klarer Effekt'
              : '';
        return {
          d: rangeText(e.from, e.to),
          t: e.title,
          why: e.reason,
          k: KIND[e.kind].one,
          dot: `flex:none;width:12px;height:12px;margin-top:5px;box-sizing:border-box;background:${KIND[e.kind].bg};border:1.5px solid ${e.kind === 'markt' ? '#3B47A8' : '#123A2F'}`,
          ps: ad ? e.cid : e.prods.length === LIVE.length ? 'Alle Produkte' : e.prods.map((p) => prod(p).short).join(', '),
          v: word || sgn(v),
          vS: `white-space:nowrap;font-weight:${word ? 400 : 700};color:${!word && v < 0 ? '#A8341C' : '#10261F'}`,
          own: true,
          go: () => {
            if (e.from < S.P[0] || e.from > S.P[1]) this.setState({ mode: 'monat', month: mOf(e.from) });
            this.pick(e.id);
            this.go('ereignis');
          },
          edit: () => this.editEvent(e.id),
        };
      });
    const q2 = st.find.trim().toLowerCase(),
      assign = st.edit
        ? Object.entries(project.campaigns)
            .filter(([k]) => !q2 || k.toLowerCase().includes(q2))
            .sort((a, b) => a[0].localeCompare(b[0], 'de'))
        : [],
      rl = st.rule.trim().toLowerCase(),
      hits = rl ? Object.keys(project.campaigns).filter((k) => k.toLowerCase().includes(rl)) : [];
    const setCat = (id, f) => (e) => {
      const v = e.target.value;
      this.change((p) => {
        p.cats.find((x) => x.id === id)[f] = v;
      });
    };
    return {
      chartRef: this.chartRef,
      msgRef: this.msgRef,
      move: this.move,
      down: this.down,
      up: this.up,
      leave: this.leave,
      adj: st.adj,
      toggle: () => this.setState((s) => ({ adj: !s.adj })),
      fMargin: phone ? '0' : 'auto',
      barStyle: `${small ? '' : 'position:sticky;top:0;'}z-index:30;background:#F4B8AB;border-bottom:1.5px solid #123A2F;padding:8px clamp(16px, 5%, 64px)`,
      headTitle: title,
      lead,
      small,
      mMonat: st.mode === 'monat',
      mFrei: st.mode === 'frei',
      segM: seg(st.mode === 'monat'),
      segG: seg(st.mode === 'gesamt'),
      segF: seg(st.mode === 'frei'),
      setM: () => this.setState({ mode: 'monat' }),
      setG: () => this.setState({ mode: 'gesamt' }),
      setF: () => this.setState({ mode: 'frei', from: S.P[0], to: S.P[1] }),
      isG: st.mode === 'gesamt',
      months: MONTHS.map((t, i) => ({ v: String(i), t: t + YEAR })),
      dMin: iso(0),
      dMax: iso(Math.max(0, N - 1)),
      adMin: iso(Math.min(N - 1, 7)),
      monthV: String(st.month),
      onMonth: (e) => this.setState({ month: Number(e.target.value) }),
      prevM: () => this.setState((s) => ({ month: Math.max(0, s.month - 1) })),
      nextM: () => this.setState((s) => ({ month: Math.min(MONTHS.length - 1, s.month + 1) })),
      noPrev: st.month === 0,
      noNext: st.month >= MONTHS.length - 1,
      pmS: `width:44px;height:44px;border:0;background:transparent;color:#10261F;cursor:pointer;padding:0;opacity:${st.month === 0 ? 0.35 : 1}`,
      nmS: `width:44px;height:44px;border:0;background:transparent;color:#10261F;cursor:pointer;padding:0;opacity:${st.month >= MONTHS.length - 1 ? 0.35 : 1}`,
      from: iso(Math.min(st.from, st.to)),
      to: iso(Math.max(st.from, st.to)),
      setFrom: (e) => {
        const i = fromIso(e.target.value);
        if (i !== null) this.setState((s) => ({ from: i, to: Math.max(i, s.to) }));
      },
      setTo: (e) => {
        const i = fromIso(e.target.value);
        if (i !== null) this.setState((s) => ({ to: i, from: Math.min(i, s.from) }));
      },
      filters: F,
      anyOpen: !!st.open,
      closePop: () => this.setState({ open: null }),
      search: st.search,
      onSearch: (e) => this.setState({ search: e.target.value }),
      any: !!any,
      reset: () => this.setState({ prods: [], types: [], pfs: [], resps: [] }),
      compare: S.C ? 'Vergleich: ' + (st.mode === 'monat' ? S.ct + YEAR : rangeText(S.C[0], S.C[1])) : 'Kein gleich langer Zeitraum davor vorhanden',
      campNote: S.campMode
        ? `Kampagnenfilter aktiv: ${nCamps(S.camps)} von ${nCamps(CAMPS)} Kampagnen. Ergebnis und Umsatz zählen nur Verkäufe, die Amazon diesen Anzeigen zuordnet.`
        : '',
      campMode: S.campMode,
      tiles: this.tiles(S),
      tileWrap: `display:grid;gap:12px 26px;margin-top:18px;grid-template-columns:${st.cw >= 1000 ? 'minmax(0,1.72fr) minmax(0,1fr)' : 'minmax(0,1fr)'}`,
      sumCols: `display:grid;gap:8px;grid-template-columns:${phone ? 'minmax(0,1fr)' : 'repeat(4,minmax(0,auto))'}`,
      ratCols: `display:grid;gap:8px;grid-template-columns:repeat(${st.cw < 430 ? 2 : 3},minmax(0,1fr))`,
      kinds: [['alle', 'Alle'], ...Object.keys(KIND).map((x) => [x, KIND[x].name])].map(([a, t]) => ({
        t: `${t} (${all.filter((e) => a === 'alle' || e.kind === a).length})`,
        on: st.kind === a,
        dot: a === 'alle' ? 'display:none' : `width:12px;height:12px;flex:none;background:${KIND[a].bg}`,
        pick: () => this.setState({ kind: a }),
        s: chip(st.kind === a),
      })),
      c,
      tip: c.tip || {},
      dr: c.dr || {},
      ref: c.ref || {},
      p: this.panel(S, cur, vis),
      list: vis.map((e) => ({
        no: e.no,
        t: e.short,
        d: rangeText(e.from, e.to),
        pick: () => this.pick(e.id),
        on: cur && e.id === cur.id,
        s: `display:grid;grid-template-columns:28px minmax(0,1fr);gap:8px;align-items:center;min-height:48px;padding:5px 12px;text-align:left;font:inherit;font-size:15px;line-height:19px;cursor:pointer;border-radius:4px;border:1.5px solid ${cur && e.id === cur.id ? '#F4B8AB' : '#4C7667'};color:${cur && e.id === cur.id ? '#10261F' : '#FFFFFF'};background:${cur && e.id === cur.id ? '#F4B8AB' : 'transparent'}`,
      })),
      B,
      pr,
      prHead,
      tot: totalRow,
      colRes: S.campMode ? 'Rest nach Werbung' : 'Bleibt nach Werbung',
      hasPrev: !!S.dC,
      prevName: S.dC ? 'Zweite Zeile: ' + (st.mode === 'monat' ? S.ct : 'gleiche Zeit davor') + '.' : 'Kein Vergleichszeitraum vorhanden.',
      H,
      cr,
      ct,
      crHead,
      groups: [
        ['camp', 'Kampagne'],
        ['age', 'Alter'],
        ['type', 'Kampagnenart'],
        ['pf', 'Portfolio'],
        ['resp', 'Verantwortlich'],
        ['prod', 'Produkt'],
      ].map(([a, t]) => ({
        t,
        on: st.group === a,
        pick: () => this.setState({ group: a }),
        s: `min-height:44px;padding:0 14px;border-radius:4px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;border:1.5px solid ${st.group === a ? '#123A2F' : '#C5D0CB'};color:${st.group === a ? '#FFFFFF' : '#10261F'};background:${st.group === a ? '#123A2F' : 'transparent'}`,
      })),
      noCamps: !cr.length,
      cards,
      respHead,
      edit: st.edit,
      toggleEdit: () => this.setState((s) => ({ edit: !s.edit })),
      editLabel: st.edit ? 'Fertig' : 'Kategorien verwalten',
      cats: cats.map((x) => ({
        ...x,
        count: nK(nCamps(CAMPS.filter((y) => this.resp(y.cid) === x.id))),
        idA: 'kat-' + x.id,
        idB: 'name-' + x.id,
        onCat: setCat(x.id, 'cat'),
        onName: setCat(x.id, 'name'),
        del: () => {
          this.change((p) => {
            p.cats = p.cats.filter((y) => y.id !== x.id);
            Object.values(p.campaigns).forEach((c) => {
              if (c.resp === x.id) c.resp = '';
            });
          });
          this.setState((s) => ({ resps: s.resps.filter((y) => y !== x.id) }));
        },
        aria: x.cat + ' löschen',
      })),
      addCat: () =>
        this.change((p) => {
          p.cats.push({ id: 'k' + Date.now().toString(36), cat: 'Neue Kategorie', name: '' });
        }),
      find: st.find,
      onFind: (e) => this.setState({ find: e.target.value }),
      assign: assign.slice(0, 60).map(([k, c], i) => ({
        id: 'zu-' + i,
        idB: 'marke-' + i,
        n: k,
        v: cats.some((y) => y.id === c.resp) ? c.resp : '',
        brand: !!c.brand,
        set: (e) => {
          const v = e.target.value;
          this.change((p) => {
            p.campaigns[k].resp = v;
          });
        },
        onBrand: (e) => {
          const v = e.target.checked;
          this.change((p) => {
            p.campaigns[k].brand = v;
          });
        },
      })),
      assignMore: assign.length > 60 ? `${assign.length - 60} weitere. Die Suche grenzt die Liste ein.` : '',
      catOpts: [{ id: '', cat: 'Nicht zugeordnet' }, ...cats],
      rule: st.rule,
      onRule: (e) => this.setState({ rule: e.target.value }),
      ruleCat: st.ruleCat === 'marke' || cats.some((c) => c.id === st.ruleCat) ? st.ruleCat : (cats[0] || {}).id || '',
      onRuleCat: (e) => this.setState({ ruleCat: e.target.value }),
      ruleOpts: [...cats, { id: 'marke', cat: 'Als Marke kennzeichnen' }],
      ruleHits: st.rule.trim() ? nK(hits.length) : '',
      applyRule: (e) => {
        e.preventDefault();
        const mark = st.ruleCat === 'marke',
          to = cats.some((c) => c.id === st.ruleCat) ? st.ruleCat : (cats[0] || {}).id;
        if (!hits.length || !(mark || to)) return;
        this.change((p) => {
          hits.forEach((k) => {
            if (mark) p.campaigns[k].brand = true;
            else p.campaigns[k].resp = to;
          });
        });
        this.setState({ rule: '' });
      },
      clash: twins.cross.length > 0,
      kwHead: `Bei ${twins.cross.length === 1 ? 'einem Suchbegriff' : wort(twins.cross.length) + ' Suchbegriffen'} bieten ${twins.resps.map((q) => this.side(q)).join(' und ')} gegeneinander`,
      kwCols: twins.resps.map((q) => this.catName(q)),
      kw: twins.cross.slice(0, 10).map((x) => ({ t: x.t, c: twins.resps.map((q) => (x.by[q] ? eur(x.by[q].ad) : '–')) })),
      kwMore: twins.cross.length > 10 ? `Gezeigt sind die zehn teuersten von ${num(twins.cross.length)}.` : '',
      kwInner: twins.inner
        ? `${gross(twins.inner === 1 ? 'ein weiterer doppelter Suchbegriff liegt' : wort(twins.inner) + ' weitere doppelte Suchbegriffe liegen')} in einer Hand und ${twins.inner === 1 ? 'steht' : 'stehen'} deshalb nicht hier.`
        : '',
      kwSum: eur(twins.save),
      dl,
      dlHead: !dl.length
        ? 'Aus den letzten 31 Tagen ergibt sich gerade kein Vorschlag.'
        : `${gross(dl.length === 1 ? 'ein Vorschlag' : wort(dl.length) + ' Vorschläge')} aus den letzten 31 Tagen, ${((o) => (!o ? 'alle sind entschieden' : o === 1 ? 'einer ist noch offen' : wort(o) + ' sind noch offen'))(dl.filter((x) => x.open).length)}.`,
      defs: [
        ['Ware und Gebühren', 'Herstellung oder Einkauf, Amazon-Provision, Lager und Versand je verkauftem Stück.', eur(k.cost)],
        ['ACOS', 'Werbekosten geteilt durch Umsatz über Anzeigen.', pct(k.acos)],
        ['ROAS', 'Umsatz über Anzeigen geteilt durch Werbekosten.', num(k.roas, 2)],
        ['TACOS', 'Werbekosten geteilt durch gesamten Umsatz, auch ohne Anzeige.', pct(k.tacos)],
        ['Break-even-ACOS', 'Deckungsbeitrag vor Werbung geteilt durch Umsatz. Darüber macht die Anzeige Verlust.', pct(k.be)],
        ['Grenz-ACOS', 'Mehrkosten geteilt durch Mehrumsatz einer Werbeänderung. Zeigt, was das zusätzliche Geld bringt.', 'je Urteil'],
      ].map(([t, d, v]) => ({ t, d, v })),
      defT: S.t,
      days:
        st.tab !== 'grundlage'
          ? []
          : S.dP.map((i) => {
              const x = kpi(add([i], S.prods, S.camps), S.campMode);
              return {
                d: dayLong(i),
                rev: eur(S.campMode ? x.adrev : x.rev),
                ad: eur(x.ad),
                acos: pct(x.acos),
                roas: num(x.roas, 2),
                tacos: pct(x.tacos),
                res: eur(x.res),
              };
            }),
      chat: st.chat,
      chatOff: !st.chat && !st.open && !st.page,
      hint: phone ? '„Frei“ wählt einen eigenen Zeitraum.' : 'Ziehen wählt einen Zeitraum.',
      openChat: () => this.setState({ chat: true }),
      closeChat: () => this.setState({ chat: false }),
      input: st.input,
      onInput: (e) => this.setState({ input: e.target.value }),
      send: (e) => {
        e.preventDefault();
        this.ask(st.input);
      },
      msgs: st.msgs.map((m) => ({ ...m, hasRows: m.rows.length > 0, hasBasis: !!m.basis, hasGo: !!m.go })),
      chatScope: S.t + ', ' + (nP ? S.prods.map((p) => prod(p).short).join(', ') : 'alle Produkte') + (S.campMode ? ', ' + nK(nCamps(S.camps)) : ''),
      sugg: (project.demo
        ? [
            'Warum ist der ACOS gestiegen?',
            'Welche Kampagnen liegen über dem Break-even?',
            'Welche Werbeänderungen haben sich gelohnt?',
            'Wie war der TACOS der Brotdose im August?',
            'Hat sich das höhere Budget gelohnt?',
          ]
        : [
            'Warum hat sich das Ergebnis verändert?',
            'Warum ist der ACOS gestiegen?',
            'Welche Kampagnen liegen über dem Break-even?',
            'Welche Werbeänderungen haben sich gelohnt?',
            'Welches Produkt bringt am meisten?',
          ]
      )
        .filter((t) => !st.msgs.some((x) => x.q === t))
        .map((t) => ({ t, go: () => this.ask(t) })),
      noMsgs: !st.msgs.length,
      log: logOf(inP),
      hasLog: inP.length > 0,
      logT: gross(inT),
      logBef: logOf(bef),
      hasBef: bef.length > 0,
      logHead,
      openAd: () => this.form({ iK: 'werbung' }),
      isAd: st.iK === 'werbung',
      notAd: st.iK !== 'werbung',
      fD: st.fD,
      fC: st.fC,
      onFD: (e) => this.setState({ fD: e.target.value, iErr: '' }),
      onFC: (e) => this.setState({ fC: e.target.value, iErr: '' }),
      whyL: st.iK === 'werbung' ? 'Warum? (freiwillig)' : 'Erläuterung (freiwillig)',
      whatL: st.iK === 'werbung' ? 'Was wurde geändert?' : 'Was ist passiert?',
      whatP: 'Zum Beispiel: ' + { werbung: 'Budget von 60 auf 120 €', betrieb: 'Preis um 3 € erhöht', markt: 'Wettbewerber mit Rabattaktion' }[st.iK],
      arten: [
        ['werbung', 'Werbeänderung', 'Gebote, Budget, Kampagnen, Suchbegriffe. Bekommt später ein Urteil.'],
        ['betrieb', 'Produkt und Bestand', 'Ausverkauft, neuer Preis, neue Bilder, Buy Box verloren.'],
        ['markt', 'Äußerer Einfluss', 'Prime Day, Ferien, Aktion eines Wettbewerbers.'],
      ].map(([id, n, d]) => ({
        id,
        n,
        d,
        on: st.iK === id,
        pick: () => this.setState({ iK: id, iErr: '' }),
        s: `display:grid;grid-template-columns:20px minmax(0,1fr);gap:10px;align-items:start;padding:11px 13px 12px;border-radius:4px;background:#FFFFFF;cursor:pointer;border:1.5px solid ${st.iK === id ? '#123A2F' : '#C5D0CB'}`,
      })),
      inf,
      hasInf: inf.length > 0,
      noInf: !inf.length,
      infT: 'Alle Einflüsse ' + inT.charAt(0).toLowerCase() + inT.slice(1),
      iform: st.iform,
      noIform: !st.iform,
      openInf: () => this.form({}),
      closeInf: () => this.setState({ iform: false, editId: null, iErr: '' }),
      editing: !!st.editId,
      formT: st.editId ? 'Einfluss bearbeiten' : 'Einfluss eintragen',
      dropEv: () => this.drop(st.editId),
      iA: st.iA,
      iB: st.iB,
      iW: st.iW,
      iY: st.iY,
      iErr: st.iErr,
      onIA: (e) => {
        const v = e.target.value;
        this.setState((s) => ({ iA: v, iB: s.iB < v ? v : s.iB, iErr: '' }));
      },
      onIB: (e) => this.setState({ iB: e.target.value, iErr: '' }),
      onIW: (e) => this.setState({ iW: e.target.value, iErr: '' }),
      onIY: (e) => this.setState({ iY: e.target.value }),
      saveInf,
      iProds: LIVE.map((p) => ({
        id: p,
        n: prod(p).short,
        on: st.iP.includes(p),
        toggle: () => this.setState((s) => ({ iErr: '', iP: s.iP.includes(p) ? s.iP.filter((x) => x !== p) : [...s.iP, p] })),
      })),
      campOpts: [
        { id: '', n: 'Bitte wählen' },
        ...byCid(CAMPS)
          .map((g) => ({ id: g.cid, n: g.cid }))
          .sort((a, b) => a.n.localeCompare(b.n, 'de')),
      ],
      tab: Object.fromEntries(TABS.map(([a]) => [a, !st.page && st.tab === a])),
      tabs: this.tabs(),
      project,
      land: market(project.market).name,
      demo: project.demo,
      info: INFO,
      warn: this.warnings(S),
      isEmpty: false,
      goData: () => this.go('grundlage'),
      toStart: () => this.props.nav('start'),
      toGuide: () => this.props.nav('anleitung'),
      print: () => window.print(),
      isReport: !st.page,
      isPage: st.page,
      openPage: () => this.openPage(),
      closePage: () => this.closePage(),
      sheetRef: this.sheetRef,
      repHint: !!(st.rep && FKEYS.some((x) => st.rep[x].length) && !any),
      repText: st.rep ? this.filterText(st.rep) : '',
      take: () => this.setState((s) => ({ ...s.rep })),
      sh: st.page ? this.sheet(S, { title, cards }) : {},
      chatBox: phone
        ? 'position:fixed;inset:0;z-index:50'
        : 'position:fixed;right:20px;bottom:20px;top:20px;max-height:860px;margin-top:auto;width:420px;z-index:50;border-radius:8px;box-shadow:0 16px 50px rgba(18,58,47,.4)',
    };
  }

  render() {
    return this.props.children(this.renderVals());
  }
}

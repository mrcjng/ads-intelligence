// Einstieg: Seiten, aktives Projekt, Speichern
import { Component, render } from 'preact';
import { LIVE, N, START, isGap, load } from './engine.js';
import { emptyProject, readProject } from './project.js';
import { demoProject } from './demo.js';
import { Report } from './report.js';
import * as store from './storage.js';
import { Fuss, Kopf, Leiste, SeitenKopf } from './ui/kopf.jsx';
import { Ueberblick } from './ui/ueberblick.jsx';
import { Einfluesse } from './ui/einfluesse.jsx';
import { Urteile } from './ui/urteile.jsx';
import { Kampagnen, Produkte } from './ui/tabellen.jsx';
import { Verantwortliche } from './ui/verantwortliche.jsx';
import { Daten } from './ui/daten.jsx';
import { Chat } from './ui/chat.jsx';
import { Rahmen } from './ui/einseiter.jsx';
import { StartSeite } from './ui/startseite.jsx';
import { Anleitung } from './ui/anleitung.jsx';

const TAB = {
  ueberblick: 'ueberblick',
  einfluesse: 'einfluesse',
  urteile: 'urteile',
  produkte: 'produkte',
  kampagnen: 'kampagnen',
  verantwortliche: 'verantwortliche',
  daten: 'grundlage',
  einseiter: 'einseiter',
};
const TABNAME = Object.fromEntries(Object.entries(TAB).map(([a, b]) => [b, a]));
const route = () => {
  const [page, a, b] = decodeURIComponent(location.hash.slice(1)).split('/');
  return { page: ['muster', 'projekt', 'anleitung'].includes(page) ? page : page === 'start' ? 'start' : '', a: a || '', b: b || '' };
};
const zeit = () => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const FONT =
  "font-family: 'Schibsted Grotesk', 'Helvetica Neue', Arial, sans-serif; font-size: 17px; line-height: 1.5; color: #10261F; background: #FFFFFF; overflow-x: clip; min-height: 100vh";
const STREIF =
  'min-height: 32px; padding: 0; border: 0; background: transparent; color: #FFFFFF; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer';

class App extends Component {
  constructor(p) {
    super(p);
    this.state = { r: route(), ready: false, rev: 0, save: 'leer', at: null, error: '' };
    this.demo = null;
    this.own = null;
    this.handle = null;
    this.stamp = null;
    this.loaded = null;
    window.addEventListener('hashchange', () => this.visit());
    // Beim Schließen nichts verlieren
    window.addEventListener('beforeunload', (e) => {
      if (this.timer) {
        this.flush();
        e.preventDefault();
      }
    });
    this.update = (f) => {
      const p = this.current();
      f(p);
      this.loaded = null;
      this.setState((s) => ({ rev: s.rev + 1 }));
      if (p === this.own) this.plan();
    };
  }
  async componentDidMount() {
    const c = await store.loadCopy();
    if (c.project) {
      this.own = c.project;
      this.handle = c.handle;
      this.stamp = c.stamp;
    }
    const save = !c.project ? 'leer' : !c.handle ? 'browser' : (await store.isAllowed(c.handle)) ? 'datei' : 'gesperrt';
    this.setState({ ready: true, save });
    if (!location.hash && this.own) location.hash = '#projekt';
    else this.visit();
    if (save === 'datei') this.compare();
  }
  visit() {
    const r = route();
    if (r.page === 'projekt' && !this.own && this.state.ready) {
      location.hash = '#start';
      return;
    }
    this.setState({ r });
    if (r.page === 'anleitung' && r.a)
      setTimeout(() => {
        const el = document.getElementById(r.a);
        if (el) el.scrollIntoView({ block: 'start' });
      }, 60);
    else window.scrollTo(0, 0);
  }
  current() {
    return this.state.r.page === 'projekt' && this.own ? this.own : (this.demo = this.demo || demoProject());
  }
  ensure() {
    const p = this.current();
    if (this.loaded !== p) {
      load(p);
      this.loaded = p;
    }
    return p;
  }

  // ---------- Speichern ----------
  plan() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 500);
  }
  async flush() {
    clearTimeout(this.timer);
    this.timer = null;
    const p = this.own;
    if (!p) return;
    p.saved = new Date().toISOString();
    const copy = await store.saveCopy(p);
    if (!this.handle) {
      this.setState({ save: copy ? 'browser' : 'nirgends', at: zeit() });
      return;
    }
    if (this.state.save === 'gesperrt' || this.state.save === 'fremd') return;
    await this.toFile({});
  }
  async toFile(o) {
    try {
      const x = await store.writeFile(this.handle, this.own, this.stamp, o);
      if (x.state === 'ok') {
        this.stamp = x.stamp;
        this.setState({ save: 'datei', at: zeit(), error: '' });
      } else this.setState({ save: x.state });
    } catch (e) {
      this.setState({ save: 'fehlt', error: 'Die Datei ließ sich nicht schreiben. Ist das Laufwerk erreichbar?' });
    }
  }
  // Hat jemand anders die Datei geändert, seit sie zuletzt gelesen wurde?
  async compare() {
    try {
      const f = await this.handle.getFile();
      if (this.stamp && f.lastModified > this.stamp + 1) this.setState({ save: 'fremd' });
    } catch (e) {
      this.setState({ save: 'fehlt' });
    }
  }
  async tryIt(f) {
    try {
      this.setState({ error: '' });
      await f();
    } catch (e) {
      this.setState({ error: e.message || 'Das hat nicht geklappt.' });
    }
  }
  take(x) {
    if (!x) return;
    this.own = x.project;
    this.handle = x.handle || null;
    this.stamp = x.stamp || null;
    this.loaded = null;
    store.saveCopy(this.own);
    this.setState((s) => ({ save: x.handle ? 'datei' : 'browser', at: zeit(), rev: s.rev + 1, gen: (s.gen || 0) + 1 }));
    if (route().page !== 'projekt') location.hash = '#projekt';
  }
  fresh() {
    if (!this.own) {
      this.own = emptyProject();
      this.handle = null;
      this.setState({ save: 'browser' });
      this.plan();
    }
    location.hash = '#projekt/daten';
  }
  async unlock() {
    if (
      !((await this.handle.queryPermission({ mode: 'readwrite' })) === 'granted') &&
      (await this.handle.requestPermission({ mode: 'readwrite' })) !== 'granted'
    )
      return;
    const f = await this.handle.getFile();
    if (this.stamp && f.lastModified > this.stamp + 1) this.setState({ save: 'fremd' });
    else await this.toFile({});
  }
  pickOld() {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = '.json';
    i.onchange = () =>
      this.tryIt(async () => {
        const f = i.files[0];
        if (f) this.take({ project: readProject(await f.text()) });
      });
    i.click();
  }
  storeView() {
    const { save, at, error } = this.state,
      can = store.canWriteFiles(),
      name = this.handle && this.handle.name;
    const openB = { t: 'Projekt öffnen', go: () => this.tryIt(async () => (can ? this.take(await store.openFile()) : this.pickOld())) };
    const saveB = {
      t: name ? 'In andere Datei sichern' : 'In Datei sichern',
      main: !name,
      go: () =>
        this.tryIt(async () => {
          const x = await store.createFile(this.own);
          if (x) {
            this.handle = x.handle;
            this.stamp = x.stamp;
            this.setState({ save: 'datei', at: zeit() });
          }
        }),
    };
    const loadB = {
      t: 'Projektdatei herunterladen',
      main: true,
      go: () => {
        store.downloadProject(this.own);
        this.setState({ at: zeit() });
      },
    };
    const T = {
      browser: can
        ? 'Dieses Projekt liegt bisher nur in diesem Browser. Der darf seine Daten löschen, deshalb gehört es in eine Datei, zum Beispiel auf das Firmenlaufwerk.'
        : 'Dieses Projekt liegt in diesem Browser. Er kann nicht selbst in Dateien schreiben, deshalb nach jeder Sitzung die Projektdatei herunterladen. Mit Chrome oder Edge geschieht das von allein.',
      nirgends:
        'Dieser Browser erlaubt kein Speichern, etwa in einem privaten Fenster. Das Projekt geht beim Schließen verloren, wenn es nicht in eine Datei gesichert wird.',
      datei: `Gesichert in „${name}“. Jede Änderung wird dort sofort gespeichert.`,
      gesperrt: `Das Projekt gehört zur Datei „${name}“. Nach einem Neustart braucht der Browser dafür einmal die Erlaubnis.`,
      fremd: `Die Datei „${name}“ wurde inzwischen an anderer Stelle geändert. Welcher Stand soll gelten?`,
      fehlt: `Die Datei „${name}“ ist nicht erreichbar. Der letzte Stand liegt noch in diesem Browser.`,
      leer: '',
    };
    const extra =
      save === 'gesperrt'
        ? [{ t: 'Erlauben und speichern', main: true, go: () => this.tryIt(() => this.unlock()) }]
        : save === 'fremd'
          ? [
              { t: 'Stand aus der Datei laden', main: true, go: () => this.tryIt(async () => this.take(await store.readHandle(this.handle))) },
              { t: 'Datei mit diesem Stand überschreiben', go: () => this.tryIt(() => this.toFile({ ask: true, force: true })) },
            ]
          : [];
    const S = {
      browser: 'nur in diesem Browser gespeichert',
      nirgends: 'nicht gespeichert',
      datei: `gespeichert in ${name}${at ? ', ' + at + ' Uhr' : ''}`,
      gesperrt: `Datei ${name} braucht eine Erlaubnis`,
      fremd: `Datei ${name} wurde an anderer Stelle geändert`,
      fehlt: `Datei ${name} nicht erreichbar`,
    };
    return {
      save,
      text: T[save],
      short: S[save],
      error,
      file: save === 'datei',
      buttons: [...extra, ...(can ? [saveB, openB] : [loadB, openB])],
      act: extra[0] || (save === 'browser' || save === 'nirgends' || save === 'fehlt' ? (can ? { ...saveB, t: 'In Datei sichern' } : loadB) : null),
      fresh: () => this.fresh(),
      remove: async () => {
        clearTimeout(this.timer);
        this.timer = null;
        await store.forget();
        this.own = null;
        this.handle = null;
        this.stamp = null;
        this.setState({ save: 'leer' });
        location.hash = '#start';
      },
    };
  }

  render(_, { r, ready, gen }) {
    if (!ready) return <div style={FONT} />;
    const page = r.page || 'start',
      own = this.own && this.own.name;
    if (page === 'start') {
      this.ensure();
      return (
        <div style={FONT}>
          <SeitenKopf on="start" own={own} />
          <StartSeite own={own} fresh={() => this.fresh()} />
          <Fuss />
        </div>
      );
    }
    if (page === 'anleitung')
      return (
        <div style={FONT}>
          <SeitenKopf on="anleitung" own={own} />
          <Anleitung base={this.own ? 'projekt' : 'muster'} />
          <Fuss />
        </div>
      );
    const project = this.ensure(),
      s = this.storeView(),
      demo = project.demo;
    // Neue Berichte verschieben den Zeitraum. Dann beginnt der Bericht frisch, im selben Reiter
    const key = [page, START, N, gen || 0, LIVE.length > 0, r.b].join('|');
    const tab = r.a === 'einseiter' ? 'ueberblick' : TAB[r.a] || (LIVE.length ? 'ueberblick' : 'grundlage');
    return (
      <div style={FONT}>
        <Report
          key={key}
          project={project}
          tab={tab}
          sheet={r.a === 'einseiter'}
          form={r.b === 'neu'}
          update={this.update}
          isGap={isGap}
          nav={(p) => {
            location.hash = '#' + p;
          }}
          onTab={(t) => history.replaceState(null, '', `#${page}/${TABNAME[t] || t}`)}
        >
          {(v) => (
            <div class={v.isPage ? 'mit-blatt' : ''}>
              <div class="stand" style="background: #123A2F; color: #FFFFFF; padding: 4px clamp(16px, 5%, 64px); font-size: 14px">
                <div style="max-width: 1232px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 20px; min-height: 32px">
                  {demo ? (
                    <>
                      <span>Musterbericht mit erfundenen Zahlen</span>
                      <button type="button" onClick={() => this.fresh()} style={STREIF}>
                        {own ? `Zu „${own}“` : 'Eigene Zahlen einlesen'}
                      </button>
                    </>
                  ) : (
                    <>
                      <span>
                        <strong>{project.name}</strong>, {s.short}
                      </span>
                      {s.act && (
                        <button type="button" onClick={s.act.go} style={STREIF}>
                          {s.act.t}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
              <Kopf v={v} />
              {v.anyOpen && (
                <button
                  type="button"
                  onClick={v.closePop}
                  aria-label="Auswahl schließen"
                  style="position: fixed; inset: 0; z-index: 29; border: 0; padding: 0; background: transparent; cursor: default"
                />
              )}
              {!v.isEmpty && <Leiste v={v} />}
              {v.isPage ? (
                !v.isEmpty && <Rahmen v={v} />
              ) : (
                <main>
                  {!v.tab.grundlage && !v.isEmpty && v.warn.length > 0 && (
                    <div style="padding: 14px clamp(16px, 5%, 64px) 0">
                      <div
                        role="note"
                        style="max-width: 1232px; margin: 0 auto; box-sizing: border-box; padding: 10px 14px; border-left: 4px solid #C2472E; background: #FBF1EE; font-size: 15px"
                      >
                        {v.warn.map((t) => (
                          <div key={t}>{t}</div>
                        ))}
                        <button
                          type="button"
                          onClick={v.goData}
                          style="min-height: 32px; padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
                        >
                          Unter „Daten“ ergänzen
                        </button>
                      </div>
                    </div>
                  )}
                  {v.tab.grundlage ? (
                    <Daten project={project} update={this.update} v={v.isEmpty ? null : v} store={s} demo={demo} />
                  ) : v.isEmpty ? (
                    <section style="padding: 60px clamp(16px, 5%, 64px) 120px">
                      <div style="max-width: 1232px; margin: 0 auto">
                        <h1 style="margin: 0; font-size: 32px; line-height: 1.15; letter-spacing: -0.02em">Noch keine Zahlen</h1>
                        <p style="margin: 10px 0 20px; max-width: 40em">
                          {N
                            ? 'Die Berichte sind eingelesen. Jetzt fehlen die Herstellungskosten je Produkt.'
                            : 'Der Bericht entsteht, sobald ein Werbebericht eingelesen und die Kosten je Produkt eingetragen sind.'}
                        </p>
                        <button
                          type="button"
                          onClick={v.goData}
                          style="min-height: 46px; padding: 0 20px; border: 0; border-radius: 4px; background: #123A2F; color: #FFFFFF; font: inherit; font-weight: 700; cursor: pointer"
                        >
                          Zu den Daten
                        </button>
                      </div>
                    </section>
                  ) : (
                    <>
                      {v.tab.ueberblick && <Ueberblick v={v} />}
                      {v.tab.einfluesse && <Einfluesse v={v} />}
                      {v.tab.urteile && <Urteile v={v} />}
                      {v.tab.produkte && <Produkte v={v} />}
                      {v.tab.kampagnen && <Kampagnen v={v} />}
                      {v.tab.verantwortliche && <Verantwortliche v={v} />}
                    </>
                  )}
                </main>
              )}
              {!v.isEmpty && !v.isPage && <Chat v={v} />}
            </div>
          )}
        </Report>
      </div>
    );
  }
}

render(<App />, document.getElementById('app'));

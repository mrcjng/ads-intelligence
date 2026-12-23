// Speichern. Maßgeblich ist die Projektdatei im Ordner des Nutzers, der Browser hält nur eine Arbeitskopie.
import { readProject } from './project.js';

const DB = 'ads-intelligence',
  STORE = 'kv';
const open = () =>
  new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
const run = async (mode, f) => {
  const db = await open();
  try {
    return await new Promise((ok, no) => {
      const t = db.transaction(STORE, mode),
        q = f(t.objectStore(STORE));
      t.oncomplete = () => ok(q && q.result);
      t.onerror = () => no(t.error);
      t.onabort = () => no(t.error);
    });
  } finally {
    db.close();
  }
};
const get = (k) => run('readonly', (s) => s.get(k));
const put = (k, v) => run('readwrite', (s) => s.put(v, k));
const del = (k) => run('readwrite', (s) => s.delete(k));

export const canWriteFiles = () => typeof window.showSaveFilePicker === 'function';
const TYPE = [{ description: 'Projekt von Ads Intelligence', accept: { 'application/json': ['.json'] } }];
const fileName = (p) =>
  (p.name || 'Projekt')
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .trim()
    .replace(/\s+/g, '-') + '.ads.json';

export const loadCopy = async () => {
  try {
    const [p, h, stamp] = await Promise.all([get('project'), get('handle'), get('stamp')]);
    return { project: p ? readProject(JSON.stringify(p)) : null, handle: h || null, stamp: stamp || null };
  } catch (e) {
    return { project: null, handle: null, stamp: null };
  }
};
export const saveCopy = async (project) => {
  try {
    await put('project', project);
    return true;
  } catch (e) {
    return false;
  }
};
export const forget = async () => {
  try {
    await del('project');
    await del('handle');
    await del('stamp');
  } catch (e) {
    /* war nie gespeichert */
  }
};

const allowed = async (h, ask) => {
  const o = { mode: 'readwrite' };
  if ((await h.queryPermission(o)) === 'granted') return true;
  return ask ? (await h.requestPermission(o)) === 'granted' : false;
};
export const isAllowed = async (h) => {
  try {
    return await allowed(h, false);
  } catch (e) {
    return false;
  }
};

const write = async (h, project) => {
  const w = await h.createWritable();
  await w.write(JSON.stringify(project));
  await w.close();
  const f = await h.getFile();
  await put('stamp', f.lastModified);
  return f.lastModified;
};

// Neue Projektdatei anlegen. Ergebnis { handle, stamp } oder null, wenn der Dialog geschlossen wurde
export const createFile = async (project) => {
  let h;
  try {
    h = await window.showSaveFilePicker({ suggestedName: fileName(project), types: TYPE });
  } catch (e) {
    if (e.name === 'AbortError') return null;
    throw e;
  }
  const stamp = await write(h, project);
  await put('handle', h);
  return { handle: h, stamp };
};
// In die vorhandene Datei schreiben. Hat sie inzwischen jemand anders geändert, wird nichts überschrieben
export const writeFile = async (h, project, stamp, { ask = false, force = false } = {}) => {
  if (!(await allowed(h, ask))) return { state: 'gesperrt' };
  let f;
  try {
    f = await h.getFile();
  } catch (e) {
    return { state: 'fehlt' };
  }
  if (!force && stamp && f.lastModified > stamp + 1) return { state: 'fremd' };
  return { state: 'ok', stamp: await write(h, project) };
};
export const openFile = async () => {
  let h;
  try {
    [h] = await window.showOpenFilePicker({ types: TYPE });
  } catch (e) {
    if (e.name === 'AbortError') return null;
    throw e;
  }
  return readHandle(h);
};
export const readHandle = async (h) => {
  const f = await h.getFile(),
    project = readProject(await f.text());
  await allowed(h, true);
  await put('handle', h);
  await put('stamp', f.lastModified);
  return { project, handle: h, stamp: f.lastModified };
};
export const download = (name, text, type = 'application/json') => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
export const downloadProject = (p) => download(fileName(p), JSON.stringify(p));

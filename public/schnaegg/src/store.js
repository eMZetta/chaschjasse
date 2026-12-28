// Spielstand. Im Browser liegt er in localStorage. iOS darf diesen Speicher in Apps bei Platzmangel
// löschen, deshalb geht in der App zusätzlich eine Kopie an das Preferences-Plugin (UserDefaults).
// Beide Kopien tragen eine laufende Nummer (rev). Beim Start gewinnt die neuere.
const PRE = 'schnaegg-', REV = PRE + 'rev', SAVE = 'schnaegg-save';

// Zugriff auf das Plugin, null im Browser
export function nativePrefs(cap = globalThis.window?.Capacitor) {
  if (!cap?.isNativePlatform?.()) return null;
  return {
    get: async () => (await cap.nativePromise('Preferences', 'get', { key: SAVE }))?.value ?? null,
    set: value => cap.nativePromise('Preferences', 'set', { key: SAVE, value }),
  };
}

// Führt zwei Spielstände zusammen, zum Beispiel von iPhone und iPad. Fortschritt geht nie verloren:
// Sterne, Aufträge und Ausbauten zählen von beiden. Guthaben und Einstellungen kommen vom neueren Stand.
export function mergeSaves(a, b, bNewer) {
  const out = bNewer ? { ...a, ...b } : { ...b, ...a }, obj = v => v && typeof v === 'object' && !Array.isArray(v);
  for (const k of ['stars', 'up', 'stats', 'tasks', 'ach', 'talks']) {
    if (!obj(a[k]) || !obj(b[k])) continue;
    out[k] = { ...a[k] };
    for (const i in b[k]) out[k][i] = typeof b[k][i] === 'number' ? Math.max(a[k][i] || 0, b[k][i]) : a[k][i] || b[k][i];
  }
  for (const k of ['best', 'rank']) if (a[k] != null && b[k] != null) out[k] = Math.max(a[k], b[k]);
  for (const k of ['daily', 'weekly']) if (a[k] && b[k]) out[k] = a[k].key === b[k].key ? { ...a[k], done: !!(a[k].done || b[k].done) } : a[k].key > b[k].key ? a[k] : b[k];
  return out;
}

const within = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('Zeitüberschreitung')), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });

export function createStore({ ls = globalThis.localStorage, native = nativePrefs(), cloud = null, wait = 1500, delay = 200, onLate = () => {} } = {}) {
  let data = {}, rev = 0, frozen = false, timer = null, queue = Promise.resolve();
  let dev = Math.random().toString(36).slice(2, 10), cloudRead = !cloud; // dev: Kennung dieses Geräts, steckt in seinen Sicherungen
  let synced = !native; // erst wenn die native Kopie gelesen ist, darf sie überschrieben werden

  try {
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i); if (!k.startsWith(PRE) || k === REV) continue;
      try { data[k.slice(PRE.length)] = JSON.parse(ls.getItem(k)); } catch {}
    }
    rev = Number(ls.getItem(REV)) || 0;
  } catch {}
  const startRev = rev; // auch eine verspätet gelesene Kopie wird mit dem Stand beim Start verglichen

  function toLocal() {
    try {
      for (const k of Array.from({ length: ls.length }, (_, i) => ls.key(i))) if (k.startsWith(PRE) && !(k.slice(PRE.length) in data)) ls.removeItem(k);
      for (const k in data) ls.setItem(PRE + k, JSON.stringify(data[k]));
      ls.setItem(REV, String(rev));
    } catch {}
  }
  // Liest die native Kopie. Ist sie neuer, ersetzt sie den lokalen Stand.
  async function pull() {
    const raw = await within(native.get(), wait);
    let save = null; try { save = JSON.parse(raw); } catch {}
    synced = true; if (save?.dev) dev = save.dev;
    if (!save || !save.data || !(save.rev > startRev)) return false;
    data = save.data; rev = Math.max(rev, save.rev); toLocal();
    return true;
  }
  // Holt den Stand eines anderen Geräts aus der Cloud. Liefert true, wenn er etwas Neues gebracht hat.
  async function absorb() {
    if (!cloud) return false;
    const raw = await within(cloud.get(), wait); cloudRead = true;
    let save = null; try { save = JSON.parse(raw); } catch {}
    if (!save?.data || !save.dev || save.dev === dev) return false;
    const next = mergeSaves(data, save.data, save.rev > rev), sort = o => JSON.stringify(Object.entries(o).sort(([x], [y]) => (x < y ? -1 : 1)));
    if (sort(next) === sort(data)) return false;
    data = next; rev = Math.max(rev, save.rev) + 1; toLocal();
    return true;
  }
  async function push() {
    // Konnte beim Start nicht gelesen werden: zuerst nachsehen, damit kein guter Stand verloren geht
    // und das Spiel neu laden lassen. Bis dahin darf nichts mehr geschrieben werden.
    if (!synced && await pull()) { frozen = true; onLate(); return; }
    await within(native.set(JSON.stringify({ rev, dev, data })), wait);
    if (cloud && cloudRead) await within(cloud.set(JSON.stringify({ rev, dev, data })), wait);
  }
  function flush() {
    clearTimeout(timer); timer = null;
    if (!native) return queue;
    return queue = queue.then(push).catch(() => {});
  }

  return {
    // Vor dem ersten get() abwarten. Hängt das Plugin, startet das Spiel nach kurzer Zeit trotzdem.
    async load() {
      if (!native) return;
      try { if (!await pull() && Object.keys(data).length) flush(); } catch {}
      try { if (await absorb()) flush(); } catch {}
    },
    get: (k, d) => (data[k] == null ? d : data[k]),
    set(k, v) {
      if (frozen) return;
      data[k] = JSON.parse(JSON.stringify(v)); rev++;
      try { ls.setItem(PRE + k, JSON.stringify(v)); ls.setItem(REV, String(rev)); } catch {}
      if (native && !timer) timer = setTimeout(flush, delay);
    },
    flush,
    // Später nochmals in der Cloud nachsehen, aber nie mitten in einer Runde. Bei true muss das Spiel neu laden.
    async sync() {
      if (frozen) return false;
      try { if (!await absorb()) return false; } catch { return false; }
      frozen = true; await flush(); return true;
    },
    async clear() { frozen = false; data = {}; rev++; synced = cloudRead = true; toLocal(); await flush(); },
  };
}

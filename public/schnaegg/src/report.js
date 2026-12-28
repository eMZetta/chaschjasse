// Fehlerprotokoll auf dem Gerät. Es wird nichts verschickt: Der Bericht geht nur hinaus, wenn man ihn selbst teilt.
// Erkennt Fehler im Spiel und ob die App beim letzten Mal sichtbar beendet wurde, also vermutlich abgestürzt ist.
const LOG = 'sgLog', RUN = 'sgRun', MAX = 30;
const ls = () => globalThis.localStorage;
const read = k => { try { return JSON.parse(ls().getItem(k)); } catch { return null; } };
const write = (k, v) => { try { if (v == null) ls().removeItem(k); else ls().setItem(k, JSON.stringify(v)); } catch {} };

const KEEP = 12;
let doc = null, away = false, trail = [], t0 = Date.now(); // letzte Schritte dieser Sitzung, mit Sekunden seit dem Laden
export const entries = () => read(LOG) || [];
export function add(kind, text) {
  const list = entries(), last = list[list.length - 1], msg = String(text).slice(0, 900);
  if (last && last.kind === kind && last.text === msg && kind === 'Fehler') { last.n = (last.n || 1) + 1; write(LOG, list); return; } // derselbe Fehler in jedem Bild
  list.push({ at: new Date().toISOString(), kind, text: msg, trail: trail.slice(-KEEP) });
  write(LOG, list.slice(-MAX));
}
// Im Hintergrund und in der App-Übersicht nie markieren: Dort beendet iOS Apps ganz normal,
// auch wenn man sie wegwischt. In der Übersicht ist die Seite noch sichtbar, deshalb meldet das die App selbst (sgInactive).
const mark = () => doc?.hidden || away || write(RUN, { trail: trail.slice(-KEEP) });
// Schritt merken, zum Beispiel «Start Level 12»
export function step(text) { trail.push(`${((Date.now() - t0) / 1000).toFixed(1)}s ${text}`); if (trail.length > 20) trail.shift(); mark(); }

// Liefert true, wenn die letzte Sitzung im Vordergrund abgebrochen ist
export function install(win = globalThis.window) {
  const old = read(RUN);
  trail = []; t0 = Date.now(); doc = win.document; away = false;
  // Stirbt nur der Prozess des WebViews, lädt Capacitor die Seite neu. Nach einem Neustart der App ist es ein normaler Aufruf.
  const again = win.performance?.getEntriesByType?.('navigation')[0]?.type === 'reload';
  if (old) { trail = old.trail || []; add('Abbruch', again ? 'Der WebView-Prozess ist abgestürzt, die App lief weiter und hat die Seite neu geladen.' : 'Die App wurde im Vordergrund beendet.'); trail = []; }
  // Safari schreibt die Meldung selbst nicht in stack, deshalb beides
  const what = (err, msg) => [msg || (err && `${err.name}: ${err.message}`), err?.stack].filter(Boolean).join('\n') || 'unbekannt';
  win.addEventListener('error', e => add('Fehler', what(e.error, e.message) + (e.filename ? ` (${e.filename.split('/').pop()}:${e.lineno})` : '')));
  win.addEventListener('unhandledrejection', e => add('Fehler', e.reason instanceof Error ? what(e.reason) : String(e.reason ?? 'unbekannt')));
  win.addEventListener('sgMemory', () => step('Speicherwarnung von iOS')); // meldet die App (SchnaeggPlugin.swift)
  win.document.addEventListener('visibilitychange', () => (win.document.hidden ? write(RUN, null) : mark()));
  win.addEventListener('pagehide', () => write(RUN, null));
  win.addEventListener('sgInactive', () => { away = true; write(RUN, null); });
  win.addEventListener('sgActive', () => { away = false; mark(); });
  mark();
  return !!old;
}
export function text(version, native = []) {
  const own = entries().map(e => `\n[${e.at}] ${e.kind}${e.n ? ` (${e.n}×)` : ''}\n${e.text}\nZuletzt: ${(e.trail || []).join(' > ') || '–'}`).join('\n');
  const w = globalThis.window, screen = w ? `\nBildschirm ${w.innerWidth}×${w.innerHeight}, Pixeldichte ${w.devicePixelRatio}` : '';
  return `Grüezi Schnägg ${version}\n${globalThis.navigator?.userAgent || ''}${screen}\n` + (own || '\nKeine Fehler aufgezeichnet.')
    + native.map(n => `\n\n--- Absturzprotokoll von iOS ---\n${n}`).join('');
}

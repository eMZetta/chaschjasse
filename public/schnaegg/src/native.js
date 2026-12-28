// Zugang zu den eigenen nativen Funktionen der iOS-App (ios/App/App/SchnaeggPlugin.swift).
// Im Browser und bei jedem Fehler kommt null zurück, das Spiel läuft dann einfach ohne weiter.
const cap = () => globalThis.window?.Capacitor;
export const isNative = () => !!cap()?.isNativePlatform?.();
const call = async (method, opts = {}) => {
  if (!isNative()) return null;
  try { return await cap().nativePromise('Schnaegg', method, opts); } catch { return null; }
};

// Game Center und iCloud sind erst nutzbar, wenn sie im Build eingeschaltet sind (README, «Game Center und iCloud»)
let on = null;
export const services = async () => (on ??= (await call('status'))?.services === true);

const SAVE = 'schnaegg-save';
export const cloud = {
  get: async () => ((await services()) ? (await call('cloudGet', { key: SAVE }))?.value ?? null : null),
  set: async value => { if (await services()) await call('cloudSet', { key: SAVE, value }); },
};
export const BOARDS = { endlos: 'ch.schnaeggeplag.endlos', tag: 'ch.schnaeggeplag.tag', woche: 'ch.schnaeggeplag.woche' };
export const login = async () => (await services()) && (await call('login'))?.ok === true;
export const submit = async (board, score) => { if (await services()) await call('submit', { board: BOARDS[board], score: Math.round(score) }); };
export const showBoards = () => call('showBoards');
export const crashes = async () => (await call('crashes'))?.items || [];
// image: PNG als Base64 ohne Vorspann, freiwillig
export const share = async (text, image) => (await call('share', image ? { text, image } : { text }))?.ok === true;
export const askReview = async () => (await call('review'))?.ok === true;

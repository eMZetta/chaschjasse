// Ausrüstung deines Zwergs nach Dienstgrad, in den Einheiten von GNOME (scene.js, Kasten 330 × 450).
// back liegt hinter der Figur, front über dem Körper, head bewegt sich mit dem Kopf. Die Zipfelmütze ragt immer oben heraus.
import { insignia } from './ranks.js';

const GOLD = '#ffc233', RED = '#e8402a', OLIV = '#6f7f42';
const medal = (x, y, c) => `<path d="M${x} ${y - 16}V${y}" stroke-width="22" stroke-linecap="butt"/><path d="M${x} ${y - 13}V${y - 2}" stroke="${c}" stroke-width="12" stroke-linecap="butt"/><circle cx="${x}" cy="${y + 7}" r="10" fill="${GOLD}" stroke-width="6"/>`;
const HELM = `<path d="M60 166Q56 60 162 56Q268 60 262 166Q160 136 60 166Z" fill="${OLIV}"/><path d="M84 132Q92 88 134 78" stroke="#a7b56f" stroke-width="11" fill="none"/><path d="M44 172Q160 128 278 172" stroke-width="34" fill="none"/><path d="M44 172Q160 128 278 172" stroke="#8f9f5c" stroke-width="16" fill="none"/>`;
const cap = gold => `<path d="M46 116Q48 62 160 56Q274 62 276 114Q268 140 250 146Q160 118 72 148Q52 138 46 116Z" fill="${OLIV}"/><path d="M72 104Q84 82 118 76" stroke="#a7b56f" stroke-width="10" fill="none"/><path d="M70 172L70 142Q160 114 252 142L252 170Q160 142 70 172Z" fill="${RED}"/><path d="M82 154Q160 130 240 153" stroke="${GOLD}" stroke-width="7" fill="none"/><path d="M62 180Q160 140 262 178Q248 198 214 186Q160 172 112 188Q74 200 62 180Z" fill="#2b1a12"/>${gold ? `<path d="M56 126Q160 92 266 124" stroke="${GOLD}" stroke-width="9" fill="none"/><path d="M92 183Q160 160 232 181" stroke="${GOLD}" stroke-width="7" fill="none"/>` : ''}`;
const board = (x, y, r, big) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-11" width="52" height="22" rx="9" fill="${GOLD}" stroke-width="7"/>${big ? `<path d="M-20 14V28M-7 14V32M7 14V32M20 14V28" stroke-width="12"/><path d="M-20 12V27M-7 12V31M7 12V31M20 12V27" stroke="${GOLD}" stroke-width="5"/>` : ''}</g>`;
const RIBBONS = [RED, '#1f4fa8', '#63b046', '#b874e0', '#fffdf6', RED, '#1f4fa8'];
const PLACES = [[214, 298], [242, 298], [228, 330], [186, 318], [158, 330], [130, 318], [104, 300]]; // die letzten hängen am Bart

export function uniform(rank) {
  const medals = rank >= 10 ? 7 : rank >= 7 ? 3 : rank >= 3 ? 2 : rank >= 2 ? 1 : 0, off = rank >= 5;
  const back = rank >= 9 ? `<path d="M96 238Q22 300 12 418Q84 436 160 424Q240 438 312 416Q302 300 226 238Z" fill="#c42a1c"/><path d="M20 404Q84 420 160 409Q240 422 304 402" stroke="${GOLD}" stroke-width="8" fill="none"/>` : '';
  const front = !rank ? '' : PLACES.slice(0, medals).map(([x, y], i) => medal(x, y, RIBBONS[i])).join('')
    + (rank >= 6 ? board(88, 262, -28, rank >= 10) + board(240, 254, 18, rank >= 10) : '');
  const head = !rank ? '' : (rank >= 10 ? `<path d="M262 128Q318 96 306 34Q296 6 272 26Q286 44 268 54Q284 70 262 80Q274 96 254 104Z" fill="#fffdf6"/><path d="M262 122Q290 92 290 40" stroke="#c9b89a" stroke-width="5" fill="none"/>` : '')
    + (off ? `<g transform="translate(0 -20)">${cap(rank >= 8)}</g>` : rank >= 4 ? HELM : '')
    + `<g transform="translate(${rank >= 4 ? 162 : 176} ${off ? 80 : 108}) rotate(${rank >= 4 ? 0 : 6}) scale(${off ? 1 : 1.25})">${insignia(rank)}</g>`;
  return { back, front, head };
}

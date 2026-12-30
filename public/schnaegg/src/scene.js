// Illustrationen für die Menüs als SVG: Titelkulisse, Hauptfiguren und Weltkarte.
import { ICONS } from './ui.js';
const INK = '#2b1a12';
const num = v => +v.toFixed(1);

/* ---------- Bausteine ---------- */
export const tree = (x, y, s, c = ['#3f8a3c', '#57a548', '#2f6e35']) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0L-4 -50H5L8 0Z" fill="#6b4426"/><circle cx="-24" cy="-58" r="27" fill="${c[2]}"/><circle cx="25" cy="-60" r="26" fill="${c[2]}"/><circle cx="0" cy="-82" r="35" fill="${c[0]}"/><circle cx="-13" cy="-92" r="18" fill="${c[1]}"/><circle cx="17" cy="-70" r="11" fill="${c[1]}"/></g>`;
export const fir = (x, y, s, c = ['#2c6650', '#3a7d60']) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0V-16H5V0Z" fill="#5b3a22"/><path d="M-30 -12L0 -60L30 -12Z M-24 -38L0 -84L24 -38Z M-17 -64L0 -106L17 -64Z" fill="${c[0]}"/><path d="M-30 -12L0 -60L-4 -12Z M-24 -38L0 -84L-3 -38Z M-17 -64L0 -106L-2 -64Z" fill="${c[1]}"/></g>`;
export const flag = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-74" stroke="#e9dcc2" stroke-width="5" stroke-linecap="round"/><path d="M3 -72Q18 -78 30 -71T50 -72V-32Q38 -26 27 -32T3 -32Z" fill="#e0301e"/><path d="M22 -65h9v9h9v9h-9v9h-9v-9h-9v-9h9Z" fill="#fff"/></g>`;
// Schrebergarten-Häuschen
export const hut = (x, y, s, wall = '#c4532f', lit = false) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="1" rx="84" ry="8" fill="#000" opacity=".14"/><path d="M-66 0V-70L0 -116L66 -70V0Z" fill="${wall}"/><path d="M0 -116L66 -70V0H22V-101Z" fill="#000" opacity=".1"/><path d="M-66 -52H66M-66 -34H66M-66 -16H66" stroke="#000" opacity=".12" stroke-width="3"/><path d="M-84 -62L0 -122L84 -62" fill="none" stroke="#5b2f1d" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path d="M-84 -66L0 -126L84 -66" fill="none" stroke="#8a4a2c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><rect x="16" y="-52" width="32" height="52" rx="3" fill="#4d2a18"/><circle cx="42" cy="-25" r="2.6" fill="#ffc233"/><rect x="-46" y="-54" width="42" height="32" rx="3" fill="#fff8e6"/><path d="M-42 -50H-27V-40H-42ZM-23 -50H-8V-40H-23ZM-42 -36H-27V-26H-42ZM-23 -36H-8V-26H-23Z" fill="${lit ? '#ffd56e' : '#8cc7de'}"/><rect x="-50" y="-22" width="50" height="9" rx="3" fill="#6b3a22"/><g fill="#ff6f5e"><circle cx="-44" cy="-25" r="5.5"/><circle cx="-25" cy="-27" r="6"/><circle cx="-7" cy="-25" r="5.5"/></g><g fill="#ffc233"><circle cx="-34" cy="-24" r="4.5"/><circle cx="-16" cy="-24" r="4.5"/></g></g>`;
export const sunflower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q-5 -50 2 -104" stroke="#3f8a3c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-2 -40Q-30 -58 -36 -38Q-22 -24 -2 -36M0 -58Q26 -76 34 -56Q22 -42 0 -52" fill="#4f9d36"/><g transform="translate(2 -110)">${[0, 30, 60, 90, 120, 150].map(a => `<ellipse rx="31" ry="8.5" fill="${a % 60 ? '#ffb21f' : '#ffcf4a'}" transform="rotate(${a})"/>`).join('')}<circle r="14" fill="#5b3419"/><circle cx="-3" cy="-3" r="7.5" fill="#7c4a25"/></g></g>`;
export const cabbage = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 2Q-42 -22 -18 -24Q0 -46 19 -24Q42 -22 34 2Q0 14 -34 2Z" fill="#4c9a43"/><circle cx="0" cy="-12" r="18" fill="#8ccb5e"/><path d="M0 4Q-3 -12 0 -26M0 -6Q-9 -12 -11 -19M0 -6Q9 -12 11 -19" stroke="#c7eb9c" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
export const carrotTop = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0Q0 -9 9 0Z" fill="#f28c28"/><path d="M0 -3Q-16 -18 -13 -32M0 -3V-38M0 -3Q16 -18 13 -32" stroke="#57a548" stroke-width="6.5" stroke-linecap="round" fill="none"/></g>`;
export const pumpkin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-15" cy="-16" rx="17" ry="19" fill="#d9661a"/><ellipse cx="15" cy="-16" rx="17" ry="19" fill="#d9661a"/><ellipse cy="-16" rx="15" ry="21" fill="#f08a2c"/><ellipse cx="-5" cy="-22" rx="4" ry="9" fill="#ffb35c"/><path d="M-2 -35Q0 -45 8 -46" stroke="#4f7a2a" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
export const cloud = (x, y, s, o = .9) => `<g class="cloud" style="opacity:${o}"><path transform="translate(${x} ${y}) scale(${s})" d="M-70 18A22 22 0 0 1 -62 -24A36 36 0 0 1 4 -40A29 29 0 0 1 54 -22A21 21 0 0 1 64 18Z" fill="#fff"/></g>`;
export const peaks = (pts, base, col, snow, shade) => pts.map(([x, h, w]) => {
  const y = base - h, f = .3; // Schneekappe bis 30 % der Höhe
  return `<path d="M${x - w} ${base}L${x} ${y}L${x + w} ${base}Z" fill="${col}"/><path d="M${x} ${y}L${x + w} ${base}H${num(x + w * .16)}L${num(x - w * .05)} ${num(y + h * .5)}Z" fill="${shade}"/><path d="M${x} ${y}L${num(x + w * f)} ${num(y + h * f)}L${num(x + w * .13)} ${num(y + h * .24)}L${x} ${num(y + h * .36)}L${num(x - w * .12)} ${num(y + h * .23)}L${num(x - w * f)} ${num(y + h * f)}Z" fill="${snow}"/>`;
}).join('');
export const fence = (x0, x1, y, h, col = '#f3e6cb', dark = '#cfb88f') => {
  let s = `<path d="M${x0} ${y - h * .68}H${x1}M${x0} ${y - h * .26}H${x1}" stroke="${dark}" stroke-width="${h * .12}"/>`;
  for (let x = x0; x < x1; x += h * .44) s += `<path d="M${num(x)} ${y}V${num(y - h * .86)}L${num(x + h * .12)} ${y - h}L${num(x + h * .24)} ${num(y - h * .86)}V${y}Z" fill="${col}"/>`;
  return s;
};
// Beet in leichter Perspektive mit einer Reihe Gemüse
export const bed = (x, y, w, veg, n, s) => `<path d="M${x} ${y}Q${x + w / 2} ${y - 20 * s} ${x + w} ${y}L${x + w + 14 * s} ${y + 22 * s}Q${x + w / 2} ${y + 36 * s} ${x - 14 * s} ${y + 22 * s}Z" fill="#7a4a28"/><path d="M${x} ${y}Q${x + w / 2} ${y - 20 * s} ${x + w} ${y}L${x + w + 4} ${y + 7 * s}Q${x + w / 2} ${y - 9 * s} ${x - 4} ${y + 7 * s}Z" fill="#96613a"/>` + Array.from({ length: n }, (_, i) => veg(num(x + w * (i + .5) / n), y + 4 * s, s)).join('');
export const grass = (x0, x1, y, col, step = 34, h = 24) => {
  let d = ''; for (let x = x0, i = 0; x < x1; x += step, i++) { const k = h * (.7 + (i * 7 % 5) / 8); d += `M${x} ${y}Q${x - 3} ${num(y - k)} ${x - 9} ${num(y - k)}Q${x + 5} ${num(y - k * .7)} ${x + 7} ${y}ZM${x + 8} ${y}Q${x + 10} ${num(y - k * 1.2)} ${x + 18} ${num(y - k * 1.1)}Q${x + 13} ${num(y - k * .5)} ${x + 16} ${y}Z`; }
  return `<path d="${d}" fill="${col}"/>`;
};

// Bunker im Hang mit Schiessscharte und Tarnung
export const bunker = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 0Q-66 -50 -30 -62Q0 -76 34 -62Q68 -50 62 0Z" fill="#5d6b3a"/><path d="M-30 -62Q0 -76 34 -62Q50 -56 58 -38Q20 -52 -56 -38Q-48 -56 -30 -62Z" fill="#7b8a4a"/><path d="M-40 0V-38H40V0Z" fill="#a9aea4" stroke="#2b1a12" stroke-width="4"/><rect x="-28" y="-30" width="34" height="9" rx="3" fill="#1d221e"/><circle cx="-18" cy="-25.5" r="3" fill="#fff"/><circle cx="-6" cy="-25.5" r="3" fill="#fff"/><path d="M14 0V-27H32V0Z" fill="#5d6b3a" stroke="#2b1a12" stroke-width="4"/></g>`;

/* ---------- Titelkulisse ---------- */
export const BACKDROP = `<svg class="backdrop" viewBox="0 0 1600 740" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="bSky" x2="0" y2="1"><stop stop-color="#3fa9e0"/><stop offset=".55" stop-color="#a8dff2"/><stop offset=".75" stop-color="#fdf1c8"/></linearGradient>
<radialGradient id="bSun"><stop stop-color="#fffbe0"/><stop offset=".14" stop-color="#fffbe0"/><stop offset=".2" stop-color="#fff3b8" stop-opacity=".6"/><stop offset=".6" stop-color="#fff3b8" stop-opacity=".16"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></radialGradient>
<linearGradient id="bLawn" x2="0" y2="1"><stop stop-color="#8ccb4f"/><stop offset="1" stop-color="#4f9d36"/></linearGradient></defs>
<rect y="-900" width="1600" height="901" fill="#3fa9e0"/><rect width="1600" height="740" fill="url(#bSky)"/><circle cx="1130" cy="190" r="330" fill="url(#bSun)"/>
${cloud(250, 250, 1.15, .75)}${cloud(820, 120, 1.3)}${cloud(1390, 150, 1, .8)}
${peaks([[90, 190, 230], [420, 240, 260], [730, 200, 230], [1010, 255, 270], [1310, 215, 250], [1570, 250, 250]], 470, '#8fb4d0', '#f7fbff', '#7ba2c2')}
<path d="M0 440Q200 372 430 420T880 408T1280 414T1600 392V740H0Z" fill="#86bf7c"/>
<path d="M0 478Q260 420 540 458T1060 446T1600 452V740H0Z" fill="#68ad55"/>
${[40, 118, 560, 640, 905, 1440, 1545].map((x, i) => tree(x, 480 + i % 2 * 8, .72 + i % 3 * .14)).join('')}
${hut(300, 512, 1.06, '#c4532f')}${flag(404, 512, 1.5)}${hut(1250, 508, .95, '#3f78a8')}${hut(760, 494, .66, '#d8a13c')}
${fence(0, 1600, 530, 46)}
<path d="M0 524Q800 498 1600 524V740H0Z" fill="url(#bLawn)"/>
${bed(40, 560, 330, cabbage, 5, .8)}${bed(1290, 556, 280, pumpkin, 4, .8)}${bed(470, 552, 250, carrotTop, 7, .8)}
<path d="M0 640Q400 596 820 622T1600 612V740H0Z" fill="#4c9838"/>
${grass(0, 1600, 640, '#4c9838', 46, 26)}
${sunflower(1480, 660, 1.3)}${sunflower(1552, 676, 1.6)}${sunflower(36, 660, 1.3)}
</svg>`;

/* ---------- Gegenstände im Titelbild ---------- */
// Die Knöpfe im Titelbild stehen als Gegenstände in der Wiese, das Holzschild mit dem Namen kommt aus styles.css.
// Kontur wie bei den Figuren, Boden bei y = 100.
const thing = (body, tufts = [14, 118]) => `<svg viewBox="0 0 150 106" aria-hidden="true"><ellipse cx="75" cy="99" rx="64" ry="7" opacity=".18"/><g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${body}</g>${tufts.map(x => grass(x, x + 20, 105, '#3c8230', 10, 15)).join('')}</svg>`;
const put = (k, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="none">${ICONS[k]}</g>`;
const stump = '<path d="M42 72Q44 90 34 100H116Q106 90 108 72Z" fill="#8a5a35"/><path d="M54 84V94M92 82V92M74 88V97" stroke="#6b4426" stroke-width="4"/><ellipse cx="75" cy="72" rx="33" ry="9" fill="#e0b070"/><ellipse cx="75" cy="72" rx="18" ry="4.500" fill="none" stroke="#b98448" stroke-width="3"/>';
// Gartentor: offen führt der Weg ins Endlose, sonst hängt ein Schloss daran
const gate = open => {
  const bush = (x, f) => `<path d="M${x} 100Q${x - 16 * f} 88 ${x - 6 * f} 76Q${x - 8 * f} 60 ${x + 8 * f} 60Q${x + 22 * f} 58 ${x + 22 * f} 74V100Z" fill="#57a548"/>`;
  const leaf = x => [0, 1, 2, 3].map(i => `<path d="M${x + i * 16} 98V${54 - (i % 3 ? 5 : 0)}L${x + 7 + i * 16} ${46 - (i % 3 ? 5 : 0)}L${x + 14 + i * 16} ${54 - (i % 3 ? 5 : 0)}V98Z" fill="#f3e6cb"/>`).join('');
  return thing((open ? '<path d="M44 100Q62 82 78 76Q66 70 76 62H84Q82 70 94 77Q98 86 106 100Z" fill="#e8cf9a" stroke="none"/><path d="M42 52L58 60V96L42 100ZM108 52L92 60V96L108 100Z" fill="#f3e6cb"/>' : leaf(43) + '<path d="M44 84H106" stroke-width="10"/><path d="M44 84H106" stroke="#cfb88f" stroke-width="4"/>')
    + bush(16, 1) + bush(134, -1) + '<path d="M31 100V30H43V100ZM107 100V30H119V100Z" fill="#8a5a35"/><path d="M24 34Q75 -6 126 34L122 44Q75 8 28 44Z" fill="#b9793f"/>'
    + (open ? '<path d="M58 22V32M92 22V32"/><path d="M50 31H100V57H50Z" fill="#fffdf6"/>' + put('endless', 54, 23, .88) : `<g transform="translate(57 50) scale(.75)" color="#ffc233"><path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke-width="13"/><path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#b9c4cc" stroke-width="5"/><rect x="8" y="21" width="32" height="23" rx="6" fill="#ffc233"/><path d="M24 30v5"/></g>`), [2, 128]);
};
const kohl = x => `<path d="M${x - 17} 66Q${x - 22} 50 ${x - 10} 48Q${x} 36 ${x + 10} 48Q${x + 22} 50 ${x + 17} 66Z" fill="#4c9a43"/><path d="M${x} 66V50M${x} 58L${x - 8} 52M${x} 58L${x + 8} 52" fill="none" stroke="#c7eb9c" stroke-width="3"/>`;
const ruebli = x => `<path d="M${x} 62L${x - 10} 38M${x} 62V32M${x} 62L${x + 10} 38" stroke-width="12"/><path d="M${x} 62L${x - 10} 38M${x} 62V32M${x} 62L${x + 10} 38" stroke="#63b046" stroke-width="5.500"/><path d="M${x - 9} 68Q${x} 50 ${x + 9} 68Z" fill="#f58a26"/>`;
export const DOCK = {
  gateOpen: gate(true), gateShut: gate(false),
  bed: thing(`${kohl(32)}${ruebli(60)}${kohl(88)}<path d="M10 66H110V98H10Z" fill="#b9793f"/><path d="M12 82H108" stroke-width="3"/><path d="M18 62H26V100H18ZM94 62H102V100H94Z" fill="#8a5a35"/>${put('garden', 92, 46, 1.14)}`),
  book: thing(`<path d="M30 64H120V98H30Z" fill="#b9793f"/><path d="M32 81H118" stroke-width="3"/><path d="M38 64V98M112 64V98" stroke-width="3"/>${put('book', 34, 2, 1.7)}`),
  cup: thing(stump + put('cup', 39, 4, 1.5)),
  easel: thing(`<path d="M75 6V88M50 60L34 100M100 60L116 100" stroke-width="12"/><path d="M75 6V88M50 60L34 100M100 60L116 100" stroke="#c98b4b" stroke-width="5"/><path d="M36 14H114V74H36Z" fill="#fffdf6"/><path d="M44 22H88V66H44Z" fill="#7fc04b" stroke-width="3.500"/><path d="M44 36.500H88M44 51.500H88M58.500 22V66M73.500 22V66" stroke-width="2.500"/><circle cx="51" cy="44" r="4" fill="#e8402a" stroke-width="2.500"/><path d="M30 74H120V82H30Z" fill="#b9793f"/><path d="M80 60L85 46L108 20L118 29L95 55Z" fill="#ffc233"/><path d="M80 60L85 46L95 55Z" fill="#fff3d6"/>`),
};

/* ---------- Figuren ---------- */
const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="11"/><g class="pupil"><circle cx="${x - 10}" cy="${y + 5}" r="${r * .46}" fill="${INK}"/><circle cx="${x - 15}" cy="${y - 2}" r="${r * .16}" fill="#fff"/></g>`;
export const spiral = (cx, cy, r, turns, start) => { let d = ''; for (let i = 0; i <= 80; i++) { const t = i / 80, a = start - t * turns * Math.PI * 2, q = r * (1 - t * .93); d += (i ? 'L' : 'M') + num(cx + Math.cos(a) * q) + ' ' + num(cy + Math.sin(a) * q); } return d; };
// Dieselbe Schnecke wie auf dem App-Icon
export const SNAIL = `<svg class="fig fig-snail" viewBox="40 60 460 400" aria-hidden="true"><defs><radialGradient id="fSh" cx=".38" cy=".32" r=".8"><stop stop-color="#e0703a"/><stop offset="1" stop-color="#8f3518"/></radialGradient></defs>
<ellipse cx="268" cy="434" rx="206" ry="18" opacity=".22"/><g class="breathe">
<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M118 270L98 150M182 262L204 138" stroke-width="42"/><path d="M118 276L98 150M182 268L204 138" stroke="#f39a3d" stroke-width="20"/><path d="M62 342C54 262 102 226 154 230C210 234 232 276 244 330L404 372C452 384 486 404 480 420C478 428 468 430 456 430L112 430C78 430 66 388 62 342Z" fill="#f39a3d" stroke-width="12"/></g>
<path d="M92 412C150 424 340 424 452 418" stroke="#d9772a" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M84 300C92 262 118 248 150 250" stroke="#ffc380" stroke-width="10" stroke-linecap="round" fill="none"/>
<circle cx="326" cy="262" r="132" fill="url(#fSh)" stroke="${INK}" stroke-width="12"/><path d="${spiral(326, 262, 98, 2.3, 2.5)}" fill="none" stroke="#ffe2ad" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/><path d="M248 186Q276 154 318 148" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".45"/>
${eye(98, 136, 39)}${eye(206, 124, 39)}<path d="M60 92L122 106M248 78L184 98" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
<path d="M86 326Q118 366 162 330Z" fill="#7a1f1a" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><path d="M108 333h30v13h-30Z" fill="#fff"/></g></svg>`;

// General Schlarpi: dieselbe Schnecke in Oliv, mit Schirmmütze, Schnauz und Orden (Mütze wie in sprites.js)
const recolor = (s, map) => Object.entries(map).reduce((a, [x, y]) => a.split(x).join(y), s);
export const GENERAL = recolor(SNAIL, { 'fig-snail': 'fig-snail fig-general', fSh: 'fShG', '#f39a3d': '#a9b05e', '#d9772a': '#7c8440', '#ffc380': '#dfe4a6', '#e0703a': '#7b8a4a', '#8f3518': '#3f4a28', '#ffe2ad': '#ffc233' })
  .replace(/<\/g><\/svg>$/, () => `<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M72 196Q60 128 150 120Q244 126 230 196Q150 168 72 196Z" fill="#5d6b3a" stroke-width="10"/><path d="M78 238L74 194Q150 164 228 194L222 238Q150 212 78 238Z" fill="#e8402a" stroke-width="9"/><path d="M92 214Q150 190 208 214" fill="none" stroke="#ffc233" stroke-width="7"/><path d="M42 262Q50 226 152 226Q136 252 42 262Z" fill="${INK}" stroke-width="6"/><path d="M150 140L157 156L174 158L161 169L165 186L150 177L135 186L139 169L126 158L143 156Z" fill="#ffc233" stroke-width="5"/><path d="M88 316Q106 298 124 312Q142 298 162 314" fill="none" stroke-width="13"/>${['#e8402a', '#1f4fa8', '#ffc233'].map((c, i) => `<path d="M${124 + i * 32} 374V390" stroke="${c}" stroke-width="15" stroke-linecap="butt"/><circle cx="${124 + i * 32}" cy="402" r="10" fill="#ffc233" stroke-width="5"/>`).join('')}</g></g></svg>`);

// Der Gartenzwerg mit Schaufel, schaut nach rechts
export const GNOME = `<svg class="fig fig-gnome" viewBox="0 0 330 450" aria-hidden="true"><defs><linearGradient id="gH" x2="1" y2="0"><stop stop-color="#f2503a"/><stop offset="1" stop-color="#c92c19"/></linearGradient><linearGradient id="gC" x2="1" y2="0"><stop stop-color="#3f7fe0"/><stop offset="1" stop-color="#2458ad"/></linearGradient></defs>
<ellipse cx="158" cy="432" rx="122" ry="14" opacity=".22"/>
<g class="breathe" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
<path d="M92 388H150V424H74Q70 396 92 388ZM166 388H222Q246 396 242 424H166Z" fill="#6b3f22"/>
<path d="M276 120V352" stroke-width="24"/><path d="M276 120V352" stroke="#c98b4b" stroke-width="9"/><path d="M254 112H298" stroke-width="26"/><path d="M254 112H298" stroke="#c98b4b" stroke-width="10"/><path d="M246 338H306V384Q300 418 276 430Q252 418 246 384Z" fill="#b9c4cc"/><path d="M262 352V384" stroke="#eef3f6" stroke-width="8"/>
<path d="M84 250Q52 330 66 396Q156 418 250 396Q262 330 232 250Z" fill="url(#gC)"/>
<path d="M62 348Q156 372 256 348L257 374Q156 398 62 374Z" fill="#4a2a18"/><rect x="138" y="350" width="42" height="36" rx="6" fill="#ffc233"/>
<path d="M94 262Q44 276 34 322Q30 346 54 350Q76 350 82 326L98 300Z" fill="url(#gC)"/><circle cx="52" cy="352" r="19" fill="#f6c79a"/>
<path d="M222 262Q258 262 284 248" stroke-width="54" fill="none"/><path d="M222 262Q258 262 280 250" stroke="#2c66c4" stroke-width="34" fill="none"/><circle cx="280" cy="246" r="23" fill="#f6c79a"/><path d="M268 240Q280 234 292 240" stroke-width="6" fill="none"/>
<path d="M86 170Q84 252 160 252Q236 252 234 170Z" fill="#f6c79a"/>
<path d="M80 196Q70 260 104 292Q122 336 162 350Q202 334 218 292Q250 258 238 196Q220 222 196 220Q176 212 162 220Q146 212 128 220Q100 222 80 196Z" fill="#fffdf6"/><path d="M122 262Q132 290 150 304M198 258Q192 284 178 298" stroke="#dcd3c3" stroke-width="7" fill="none"/>
<path d="M164 232Q146 248 118 238Q130 222 150 220ZM164 232Q182 248 210 238Q198 222 178 220Z" fill="#fffdf6" stroke-width="8"/>
<ellipse cx="168" cy="206" rx="22" ry="18" fill="#f09a76"/><ellipse cx="161" cy="199" rx="7" ry="5" fill="#ffd0b5" stroke="none"/>
<g stroke="none"><ellipse cx="134" cy="186" rx="9" ry="12" fill="${INK}"/><ellipse cx="200" cy="186" rx="9" ry="12" fill="${INK}"/><circle cx="137" cy="181" r="3.6" fill="#fff"/><circle cx="203" cy="181" r="3.6" fill="#fff"/><ellipse cx="106" cy="206" rx="11" ry="7" fill="#f09a76" opacity=".7"/><ellipse cx="222" cy="206" rx="9" ry="7" fill="#f09a76" opacity=".7"/></g>
<path d="M66 172Q92 60 178 14Q196 8 198 26Q206 96 254 168Q160 138 66 172Z" fill="url(#gH)"/><path d="M110 124Q130 78 164 50" stroke="#ff9480" stroke-width="10" fill="none"/>
<path d="M62 176Q160 136 258 172" stroke-width="36" fill="none"/><path d="M62 176Q160 136 258 172" stroke="#ffc233" stroke-width="17" fill="none"/>
<path d="M118 170Q134 160 148 168M188 168Q204 160 216 170" stroke="#fffdf6" stroke-width="10" fill="none"/>
</g></svg>`;

/* ---------- Weltkarte ---------- */
// Höhe 400 Einheiten, Breite je nach Anzahl Levels. Die Knoten liegen als Buttons darüber.
const STEP = 112, LEAD = 222, TAIL = 70, H = 400;
export function mapLayout(levels) {
  const nodes = [], worlds = []; let x = 0;
  for (const w of [1, 2, 3, 4]) {
    const list = levels.map((L, i) => [L, i]).filter(([L]) => L.world === w), x0 = x;
    list.forEach(([, i], k) => nodes[i] = { x: x0 + LEAD + k * STEP, y: 238 + Math.sin(k * 1.05 + w) * 54 + (k % 2 ? 8 : -8) });
    x += LEAD + (list.length - 1) * STEP + TAIL + 40;
    worlds.push({ w, x0, x1: x, idx: list.map(([, i]) => i) });
  }
  return { W: x, H, nodes, worlds };
}
function curve(p) {
  let d = `M${num(p[0].x)} ${num(p[0].y)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${num(b.x + (c.x - a.x) / 6)} ${num(b.y + (c.y - a.y) / 6)} ${num(c.x - (e.x - b.x) / 6)} ${num(c.y - (e.y - b.y) / 6)} ${num(c.x)} ${num(c.y)}`;
  }
  return d;
}
const hills = (x0, x1, y, amp, step, col) => {
  let d = `M${x0} ${H}V${y}`; for (let x = x0, i = 0; x < x1; x += step, i++) d += `Q${x + step / 2} ${y - (i % 2 ? amp : amp * .35)} ${Math.min(x1, x + step)} ${y}`;
  return `<path d="${d}V${H}Z" fill="${col}"/>`;
};
// deko: Feldlager aus scenes.js, liegt vor dem Weg am unteren Rand
export function mapSvg(M, reached, deko = '') {
  const [A, B, C, E] = M.worlds, W = M.W, pc = x => num(x / W * 100) + '%';
  const blend = (a, b, c, e) => `<stop offset="${pc(A.x1 - 70)}" stop-color="${a}"/><stop offset="${pc(B.x0 + 60)}" stop-color="${b}"/><stop offset="${pc(B.x1 - 70)}" stop-color="${b}"/><stop offset="${pc(C.x0 + 60)}" stop-color="${c}"/><stop offset="${pc(C.x1 - 60)}" stop-color="${c}"/><stop offset="${pc(E.x0 + 70)}" stop-color="${e}"/>`;
  const each = (x0, x1, step, f) => { let s = ''; for (let x = x0, i = 0; x < x1; x += step, i++) s += f(x + (i * 37 % 23) - 11, i); return s; };
  const lead = [{ x: -40, y: 290 }, ...M.nodes], full = curve(lead), done = curve(lead.slice(0, reached + 2));
  const nightTree = ['#1d4a4a', '#2a6058', '#143a3f'];
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
<linearGradient id="mS">${blend('#6cc4ea', '#1c2560', '#58b4e8', '#9fb2ba')}</linearGradient><linearGradient id="mG">${blend('#7fc04b', '#24524c', '#86c652', '#8f9a7c')}</linearGradient><linearGradient id="mB">${blend('#61a744', '#183f42', '#69b046', '#6b7a5c')}</linearGradient><linearGradient id="mF">${blend('#438a36', '#0f2c33', '#4a9140', '#4c5843')}</linearGradient>
<linearGradient id="mL" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#mS)"/><rect width="${W}" height="150" fill="url(#mL)"/>
${each(120, A.x1 - 120, 380, (x, i) => cloud(x, 62 + i % 2 * 24, .55, .85))}
${each(B.x0 + 70, B.x1 - 60, 31, (x, i) => `<circle cx="${x}" cy="${14 + i * 47 % 92}" r="${1.2 + i % 3 * .6}" fill="#fff6cf"/>`)}
<path transform="translate(${B.x0 + 520} 62)" d="M8 -29A30 30 0 1 0 29 8A24 24 0 0 1 8 -29Z" fill="#fff3c4"/>
${peaks([[A.x0 + 260, 60, 110], [A.x0 + 420, 76, 130], [A.x0 + 1010, 70, 120], [A.x0 + 1180, 58, 110]], 160, '#9cc9dd', '#f4fbff', '#8cbcd3')}
${peaks([[C.x0 + 130, 96, 110], [C.x0 + 270, 132, 130], [C.x0 + 430, 108, 120], [C.x0 + 590, 138, 135], [C.x0 + 760, 112, 120]], 172, '#7f9fba', '#fff', '#6c8dab')}
${peaks([[E.x0 + 60, 120, 120], [E.x0 + 230, 150, 150], [E.x0 + 420, 128, 130], [E.x0 + 610, 156, 150], [E.x0 + 800, 132, 130]], 176, '#77837f', '#eef3f2', '#667270')}
${hills(0, W, 152, 26, 210, 'url(#mB)')}
${each(40, A.x1 - 60, 92, (x, i) => i % 3 === 1 ? hut(x, 172, .42, ['#c4532f', '#3f78a8', '#d8a13c'][(i / 3 | 0) % 3]) : tree(x, 168 + i % 2 * 5, .48 + i % 2 * .1))}
${each(B.x0 + 40, B.x1 - 40, 96, (x, i) => i % 3 === 1 ? hut(x, 172, .42, '#54406b', true) : tree(x, 169, .52, nightTree))}
${each(C.x0 + 40, C.x1 - 40, 78, (x, i) => i % 4 === 2 ? hut(x, 172, .44, '#8a5a35') : fir(x, 170 + i % 2 * 5, .5 + i % 3 * .08))}
${each(E.x0 + 60, E.x1 - 30, 118, (x, i) => i % 2 ? fir(x, 172, .5, ['#3d5646', '#4d6a57']) : bunker(x, 178, .62))}
${fence(0, A.x1 - 46, 180, 19)}${fence(A.x1 - 46, B.x1 - 40, 180, 19, '#6a7f9a', '#4b5f7c')}
<path d="M0 178H${W}V${H}H0Z" fill="url(#mG)"/>
${each(300, A.x1 - 120, 336, (x, i) => bed(x, 206 + i % 2 * 6, 104, [cabbage, carrotTop, pumpkin][i % 3], 4, .4))}
<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${full}" stroke="#000" opacity=".16" stroke-width="34" transform="translate(0 5)"/><path d="${full}" stroke="#a98a5f" stroke-width="30"/><path d="${full}" stroke="#c9ab7c" stroke-width="22"/><path d="${done}" stroke="#f7dfae" stroke-width="22"/></g>
${each(230, A.x1 - 80, 300, (x, i) => i % 2 ? pumpkin(x, 372, .75) : sunflower(x, 388, .6))}
${each(B.x0 + 130, B.x1 - 60, 250, x => `<g transform="translate(${x} 372)"><circle cy="-46" r="56" fill="#ffd56e" opacity=".16"/><circle cy="-46" r="30" fill="#ffd56e" opacity=".22"/><path d="M0 0V-32" stroke="#10202c" stroke-width="6"/><rect x="-12" y="-62" width="24" height="31" rx="4" fill="#ffd56e" stroke="#10202c" stroke-width="5"/><path d="M-15 -64H15" stroke="#10202c" stroke-width="7" stroke-linecap="round"/></g>`)}
${each(E.x0 + 110, E.x1 - 40, 170, (x, i) => i % 2 ? bunker(x, 384, .8) : `<g transform="translate(${x} 380)" stroke="#2b1a12" stroke-width="4" stroke-linejoin="round">${[-26, 0, 26].map(a => `<path d="M${a - 11} 0L${a} -30L${a + 11} 0Z" fill="#b7bcb2"/>`).join('')}</g>`)}
${each(C.x0 + 120, C.x1 - 60, 190, (x, i) => i % 2 ? `<g transform="translate(${x} 374)"><path d="M-30 0Q-32 -24 -10 -28Q16 -34 28 0Z" fill="#8d979f"/><path d="M-20 -14Q-12 -25 2 -24" stroke="#c5ced4" stroke-width="5" fill="none" stroke-linecap="round"/></g>` : fir(x, 386, .85))}
${deko}
<path d="M0 384Q${W / 4} 370 ${W / 2} 384T${W} 382V${H}H0Z" fill="url(#mF)"/>
${grass(0, W, 386, 'url(#mF)', 40, 16)}</svg>`;
}

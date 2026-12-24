import { card, rect, text, cellText, cellWidth, fmt, compact, plural, fit, wrap, n, HALF, WIDE } from '../core/svg.js';
import { DAYS, MONTHS, addDays, dow, prettyDate, seeded } from '../core/data.js';
import { safeColor } from './insights.js';
import { fortunes, verdicts } from './lines.js';

// Drawn night scenes keep a dark sky in every theme, so windows and sparks still read.
const night = (t) => (t.mode === 'dark' ? { sky: t.bg, far: t.sunk, near: t.ramp[1], glow: t.accent, star: t.ink, mute: t.mute, ink: t.ink } : { sky: '#171c36', far: '#262e55', near: '#36437a', glow: '#ffc46b', star: '#e8ecff', mute: '#a6b0dc', ink: '#eef1ff' });
const stars = (r, w, h, c, k = 60) => Array.from({ length: k }, () => `<circle cx="${n(r() * w)}" cy="${n(r() * h)}" r="${n(0.5 + r() * 0.8)}" fill="${c}" opacity="${n(0.3 + r() * 0.6)}"${r() > 0.75 ? ` class="tw" style="animation-delay:-${n(r() * 4)}s"` : ''}/>`).join('');
const TW = '.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{50%{opacity:.1}}';

function skyline({ p, t }) {
  const w = WIDE, h = 250, r = seeded(p.login + 'city'), c = night(t), ground = 218;
  const tot = p.weeks.map((x) => x.reduce((a, d) => a + d.count, 0)), max = Math.max(1, ...tot);
  let b = rect(0, 0, w, h, c.sky) + stars(r, w, 130, c.star);
  b += `<circle cx="744" cy="74" r="20" fill="${c.star}"/><circle cx="752" cy="68" r="18" fill="${c.sky}"/>`;
  for (let x = -10; x < w; ) { const bw = 24 + r() * 34, bh = 28 + r() * 52; b += rect(x, ground - bh, bw, bh, c.far); x += bw + r() * 6; }
  p.weeks.forEach((col, i) => {
    const x = 18 + i * 15, bh = tot[i] ? 16 + 122 * Math.sqrt(tot[i] / max) : 5, bw = 13.4;
    b += rect(x, ground - bh, bw, bh, c.near);
    if (tot[i] === max) b += `<path d="M${n(x + bw / 2)} ${n(ground - bh)}v-16" stroke="${c.near}" stroke-width="1.6"/><circle class="bl" cx="${n(x + bw / 2)}" cy="${n(ground - bh - 17)}" r="2.2" fill="${t.warm}"/>`;
    const act = col.filter((d) => d.count).length / 7;
    for (let y = ground - bh + 5; y < ground - 6; y += 7.4) for (let k = 0; k < 3; k++) if (r() < act * 0.85) b += rect(x + 2 + k * 3.6, y, 2.2, 3.6, c.glow, 0, r() > 0.955 ? `class="fl" style="animation-delay:-${n(r() * 9)}s"` : '');
  });
  b += rect(0, ground, w, h - ground, c.sky) + rect(0, ground, w, 1.5, c.near) + text(20, 238, 'Each tower is a week. Taller means busier, and lit windows mean more active days.', { size: 12, fill: c.mute });
  b += text(20, 31, 'Commit city', { size: 15, weight: 600, fill: c.ink }) + text(20, 49, `${compact(p.total)} contributions built this`, { size: 12, fill: c.mute });
  return card({ w, h, t, desc: `A night skyline for ${p.login}. Each of 53 towers is one week.`, body: b, css: `${TW}.bl{animation:bl 2s steps(1) infinite}@keyframes bl{50%{opacity:.15}}.fl{animation:fl 9s steps(1) infinite}@keyframes fl{0%{opacity:1}40%{opacity:.08}70%{opacity:1}}` });
}

function fireworks({ p, t }) {
  const w = WIDE, h = 270, r = seeded(p.login + 'boom'), c = night(t), T = 14, max = Math.max(1, ...p.months.map((m) => m.total));
  const cols = t.mode === 'dark' ? [t.accent, t.cool, t.pink, t.good, t.warm] : ['#ffc46b', '#7dcfff', '#c9b0ff', '#a9d978', '#ff8aa0'];
  let b = rect(0, 0, w, h, c.sky) + stars(r, w, 200, c.star, 45);
  p.months.forEach((m, i) => {
    const x = 55 + i * 65.5, f = Math.sqrt(m.total / max), R = 11 + 32 * f, y = 206 - 96 * f, delay = n((i / 12) * T * 0.8), col = cols[i % 5];
    b += text(x, 246, m.label, { size: 11.5, fill: c.mute, anchor: 'middle' });
    if (!m.total) return;
    b += `<path class="tr" style="animation-delay:${delay}s" d="M${n(x)} 228V${n(y)}" stroke="${col}" stroke-width="1.4" stroke-dasharray="3 5" opacity=".35"/>`;
    let rays = '';
    const k = 14;
    for (let j = 0; j < k; j++) { const a = (j / k) * Math.PI * 2, rr = R * (j % 2 ? 0.68 : 1); const X = Math.cos(a), Y = Math.sin(a); rays += `<path d="M${n(X * rr * 0.32)} ${n(Y * rr * 0.32)}L${n(X * rr * 0.86)} ${n(Y * rr * 0.86)}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${n(X * rr)}" cy="${n(Y * rr)}" r="1.7" fill="${j % 2 ? c.star : col}"/>`; }
    b += `<g transform="translate(${n(x)} ${n(y)})"><g class="bo" style="animation-delay:${delay}s">${rays}</g></g>` + (m.total === max ? text(x, y + R + 17, compact(m.total), { size: 12, weight: 600, fill: c.ink, anchor: 'middle' }) : '');
  });
  b += text(20, 31, 'Twelve months of fireworks', { size: 15, weight: 600, fill: c.ink }) + text(w - 20, 31, 'Bigger and higher means a busier month', { size: 12, fill: c.mute, anchor: 'end' });
  return card({ w, h, t, desc: `Fireworks for each month: ${p.months.map((m) => `${m.label} ${m.total}`).join(', ')}.`, body: b, css: `${TW}.bo{animation:bo ${T}s ease-out infinite both}@keyframes bo{0%,5%{transform:scale(.02);opacity:0}6%{opacity:1}14%{transform:scale(1)}78%{transform:scale(1);opacity:1}92%,100%{transform:scale(1.06) translateY(6px);opacity:0}}.tr{animation:tr ${T}s ease-out infinite both}@keyframes tr{0%{clip-path:inset(100% -5px 0 -5px);opacity:.9}5%{clip-path:inset(0 -5px 0 -5px);opacity:.9}20%,100%{opacity:0}}` });
}

function aquarium({ p, t }) {
  const w = WIDE, h = 250, r = seeded(p.login + 'fish'), dark = t.mode === 'dark';
  const water = dark ? [t.ramp[1], t.bg] : ['#bfe0ef', '#7fb4d3'], list = p.languages.slice(0, 7);
  let b = rect(0, 0, w, h, 'url(#w)');
  const sand = dark ? t.sunk : '#e6d3a5', weed = dark ? t.good : '#3e7d4f', ink = dark ? t.ink : '#12303f', mute = dark ? t.mute : '#1f4a60';
  for (let i = 0; i < 9; i++) { const x = 30 + r() * 770, k = 34 + r() * 56; b += `<path class="wd" style="animation-delay:-${n(r() * 5)}s;transform-origin:${n(x)}px 226px" d="M${n(x)} 230q-9 -${n(k / 3)} 0 -${n(k / 1.8)}t0 -${n(k / 2.2)}" fill="none" stroke="${weed}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`; }
  b += `<path d="M0 226q140 -12 300 0t330 -3t200 3v30H0z" fill="${sand}"/>`;
  for (let i = 0; i < 12; i++) b += `<circle class="bu" style="animation-delay:-${n(r() * 9)}s;animation-duration:${n(6 + r() * 5)}s" cx="${n(30 + r() * 770)}" cy="222" r="${n(1.5 + r() * 3)}" fill="none" stroke="${ink}" stroke-opacity=".4"/>`;
  const lane = [1, 4, 0, 5, 2, 6, 3];
  list.forEach((l, i) => {
    const s = 0.55 + 1.35 * Math.sqrt(l.share), y = 70 + (lane[i] % list.length) * (112 / Math.max(1, list.length - 1)), dur = n(22 + i * 4 + r() * 6), dir = i % 2 ? -1 : 1, x = 80 + ((i * 3) % list.length) * (575 / Math.max(1, list.length - 1)) + (dir < 0 ? 70 : 0), col = safeColor(l.color, t);
    const fish = `<path d="M-22 0Q-4 -19 20 -3Q24 0 20 3Q-4 19 -22 0z" fill="${col}"/><path class="tl" d="M-19 0L-36 -11Q-31 0 -36 11z" fill="${col}"/><path d="M-4 -11Q2 -19 9 -8z" fill="${col}"/><path d="M4 -8Q-1 0 4 8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/><circle cx="13" cy="-2.6" r="2.9" fill="#fff"/><circle cx="13.8" cy="-2.6" r="1.4" fill="#111"/>`;
    const time = `style="animation-duration:${dur}s;animation-delay:-${n(dur * r() * 0.4)}s"`;
    b += `<g transform="translate(${n(x)} ${n(y)})"><g class="sw${dir < 0 ? 'l' : ''}" ${time}><g transform="scale(${n(dir * s)} ${n(s)})" stroke="${ink}" stroke-opacity=".35" stroke-width=".6"><g class="tu" ${time}>${fish}</g></g>${text(0, 19 * s + 9, `${l.name} ${Math.round(l.share * 100) || '<1'}%`, { size: 11.5, fill: ink, anchor: 'middle' })}</g></g>`;
  });
  if (!list.length) b += text(w / 2, 130, 'An empty tank. Push some code and a fish moves in.', { size: 14, fill: ink, anchor: 'middle' });
  b += text(20, 31, 'Language aquarium', { size: 15, weight: 600, fill: ink }) + text(w - 20, 31, 'Bigger fish, more code', { size: 12, fill: mute, anchor: 'end' });
  return card({ w, h, t, desc: `An aquarium where each language is a fish: ${list.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(', ')}.`, body: b, defs: `<linearGradient id="w" x2="0" y2="1"><stop stop-color="${water[0]}"/><stop offset="1" stop-color="${water[1]}"/></linearGradient>`, css: `.sw{animation:sw 24s ease-in-out infinite}@keyframes sw{47%,50%{transform:translate(90px,-5px)}97%{transform:translate(0,0)}}.swl{animation:swl 24s ease-in-out infinite}@keyframes swl{47%,50%{transform:translate(-90px,5px)}97%{transform:translate(0,0)}}.tu{animation:tu 24s linear infinite}@keyframes tu{0%,47%{transform:scaleX(1)}50%,97%{transform:scaleX(-1)}}.tl{transform-origin:-19px 0;animation:tl .7s ease-in-out infinite alternate}@keyframes tl{to{transform:scaleX(.6)}}.wd{animation:wd 5s ease-in-out infinite alternate}@keyframes wd{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}.bu{animation:bu 9s linear infinite}@keyframes bu{to{transform:translateY(-190px);opacity:0}}` });
}

function train({ p, t }) {
  const w = WIDE, h = 200, r = seeded(p.login + 'rail'), track = 158;
  let b = '';
  let hill = `M0 ${track}`;
  for (let x = 0; x <= w; x += 83) hill += `Q${x + 41} ${n(70 + r() * 50)} ${x + 83} ${n(112 + r() * 26)}`;
  b += `<path d="${hill}V${track}z" fill="${t.sunk}"/>`;
  b += `<path d="M0 ${track + 4}H${w}" stroke="${t.mute}" stroke-width="2"/><g class="sl">${Array.from({ length: 46 }, (_, i) => rect(i * 20 - 20, track + 6, 9, 3, t.line)).join('')}</g>`;
  const wheel = (x, y, R) => `<g transform="translate(${x} ${y})"><g class="wh"><circle r="${R}" fill="${t.ink}"/><circle r="${R - 2.4}" fill="${t.bg}"/><path d="M-${R - 1} 0H${R - 1}M0 -${R - 1}V${R - 1}" stroke="${t.ink}" stroke-width="1.4"/></g></g>`;
  p.months.forEach((m, i) => {
    const x = 18 + i * 57;
    // One crate per active day, stacked seven to a row.
    for (let k = 0; k < Math.min(31, m.active); k++) b += rect(x + 2.5 + (k % 7) * 6.8, 131 - Math.floor(k / 7) * 6.8, 5.8, 5.8, t.ramp[2 + ((k * 7 + i) % 3)], 1);
    b += rect(x, 138, 51, 12, i === 11 ? t.accent : t.ramp[1], 2) + text(x + 25.5, 148, m.label, { size: 10, weight: 600, fill: i === 11 ? t.bg : t.mode === 'dark' ? '#ffffff' : t.ink, anchor: 'middle' });
    b += `<path d="M${x + 51} 146h6" stroke="${t.mute}" stroke-width="2"/>` + wheel(x + 11, 154, 6) + wheel(x + 40, 154, 6);
  });
  const e = 18 + 12 * 57;
  b += rect(e, 100, 34, 48, t.warm, 3) + rect(e + 8, 108, 17, 15, t.sunk, 2) + rect(e - 4, 95, 42, 7, t.ink, 2) + rect(e + 32, 118, 58, 30, t.warm, 4) + rect(e + 70, 98, 10, 21, t.ink, 1) + rect(e + 67, 95, 16, 5, t.ink, 1) + `<path d="M${e + 90} 150l14 6h-18z" fill="${t.mute}"/>` + rect(e, 146, 90, 5, t.ink) + wheel(e + 16, 151, 9) + wheel(e + 48, 154, 6.5) + wheel(e + 72, 154, 6.5);
  [0, 1, 2].forEach((i) => (b += `<circle class="sm" style="animation-delay:-${i * 1.1}s" cx="${e + 75}" cy="86" r="6" fill="${t.mute}" opacity=".5"/>`));
  b += text(20, 186, 'Each crate is a day you showed up.', { size: 12, fill: t.mute });
  return card({ w, h, t, title: 'Freight year', note: `${plural(p.activeDays, 'active day')} on board`, desc: `A train with one wagon per month: ${p.months.map((m) => `${m.label} ${m.active} active days`).join(', ')}.`, body: b, css: `.wh{animation:wh 1.6s linear infinite}@keyframes wh{to{transform:rotate(360deg)}}.sl{animation:sl .8s linear infinite}@keyframes sl{to{transform:translateX(-20px)}}.sm{animation:sm 3.3s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes sm{from{transform:translate(0,0) scale(.4);opacity:.6}to{transform:translate(-64px,-46px) scale(2);opacity:0}}` });
}

const PET = {
  egg: ['....XXXX....', '...XooooX...', '..XoooosoX..', '..XosoooooX.', '.XooooooosX.', '.XoosoooooX.', '.XooooosooX.', '..XoooooooX.', '..XXoooooXX.', '....XXXXX...'],
  kid: ['............', '...X....X...', '..XoX..XoX..', '..XooXXooX..', '.XooooooooX.', '.XoEooooEoX.', '.XooooooooX.', '.XoooMMoooX.', '..XooooooX..', '...XX..XX...'],
  adult: ['.X........X.', '.XoX....XoX.', '.XooXXXXooX.', 'XooooooooooX', 'XooEooooEooX', 'XooooooooooX', 'XsoooMMooosX', '.XooooooooX.', '.XoXooooXoX.', '..XX.XX.XX..'],
};
function pet({ p, t }) {
  const w = HALF, h = 220, stage = p.allTime < 50 ? 'egg' : p.allTime < 600 ? 'kid' : 'adult', s = 10;
  const mood = p.idle >= 7 ? 'asleep' : p.recent7 >= 25 ? 'thrilled' : p.recent7 >= 8 ? 'happy' : 'peckish';
  const line = { asleep: `Asleep. Last fed ${plural(p.idle, 'day')} ago.`, thrilled: 'Bouncing off the walls.', happy: 'Well fed and content.', peckish: 'Could eat a commit.' }[mood];
  const names = ['Bitsy', 'Null', 'Pixel', 'Segfault', 'Mochi', 'Patch', 'Biscuit', 'Tuple', 'Kernel', 'Pickle', 'Rebase', 'Momo', 'Stack', 'Gizmo', 'Vim', 'Lambda'];
  const name = names[Math.floor(seeded(p.login + 'pet')() * names.length)];
  const eye = t.mode === 'dark' ? t.bg : t.ink;
  const col = { X: t.ink, o: t.ramp[3], s: t.pink, M: eye };
  let g = '';
  PET[stage].forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    const X = 34 + x * s, Y = 62 + y * s;
    if (c === 'E') { g += rect(X, Y, s + 0.4, s + 0.4, col.o); g += mood === 'asleep' ? rect(X, Y + 5, s, 2.5, eye) : `<rect class="ey" x="${X}" y="${Y}" width="${s}" height="${s}" fill="${eye}"/>`; } else g += rect(X, Y, s + 0.4, s + 0.4, col[c]);
  }));
  let b = `<ellipse cx="94" cy="172" rx="48" ry="5" fill="${t.sunk}"/><g class="${mood === 'asleep' ? 'br' : 'bo'}">${g}</g>`;
  if (mood === 'asleep') b += ['z', 'Z'].map((z, i) => text(152 + i * 10, 84 - i * 14, z, { size: 13 + i * 5, weight: 600, fill: t.mute })).join('');
  if (mood === 'thrilled') b += `<path class="ht" d="M158 70c-5-8-15-2-9 6l9 9 9-9c6-8-4-14-9-6z" fill="${t.warm}"/>`;
  const xp = stage === 'egg' ? p.allTime / 50 : stage === 'kid' ? (p.allTime - 50) / 550 : 1;
  const meters = [['Fed', Math.min(1, p.recent7 / 25)], ['Bond', Math.min(1, p.streak.days / 30)], ['Growth', Math.max(0, xp)]];
  b += text(196, 72, line, { size: 13.5, fill: t.ink, weight: 600 });
  meters.forEach(([k, v], i) => { const y = 104 + i * 26; b += text(196, y, k, { size: 12.5, fill: t.mute }); for (let j = 0; j < 10; j++) b += rect(254 + j * 13.4, y - 10, 11.4, 11, j < Math.round(v * 10) ? t.ramp[3] : t.sunk, 2); });
  b += text(196, 186, stage === 'egg' ? `Hatches at 50 contributions` : stage === 'kid' ? 'Grows up at 600 contributions' : 'Fully grown', { size: 12, fill: t.mute });
  return card({ w, h, t, title: `${name}, the repo pet`, note: 'Feeds on commits', desc: `${name} is ${mood}. ${line}`, body: b, css: `.bo{animation:bo ${mood === 'thrilled' ? 0.7 : 1.8}s ease-in-out infinite}@keyframes bo{50%{transform:translateY(-${mood === 'thrilled' ? 9 : 4}px)}}.br{transform-origin:94px 170px;animation:br 3.6s ease-in-out infinite}@keyframes br{50%{transform:scaleY(.96)}}.ey{transform-box:fill-box;transform-origin:center;animation:ey 4.4s infinite}@keyframes ey{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.12)}}.ht{transform-box:fill-box;transform-origin:center;animation:ht .7s ease-in-out infinite}@keyframes ht{50%{transform:scale(1.25)}}` });
}

function receipt({ p, t }) {
  const w = HALF, known = p.commits != null, y = 128 + (known ? 7 : 4) * 21, h = y + 177, paper = '#fbfaf5', ink = '#26262b', mute = '#66666e', L = 72, R = w - 72;
  const m = (x, y, s, o = {}) => text(x, y, s, { size: 13, fill: ink, mono: true, ...o });
  const rule = (y) => `<path d="M${L} ${y}H${R}" stroke="${mute}" stroke-dasharray="4 3"/>`;
  let edge = `M52 18`;
  for (let x = 52; x < w - 52; x += 9) edge += `l4.5 -6 4.5 6`;
  const x1 = 52 + Math.ceil((w - 104) / 9) * 9;
  edge += `V${h - 16}`;
  for (let x = x1; x > 52; x -= 9) edge += `l-4.5 6 -4.5 -6`;
  let b = `<path d="${edge}z" fill="${paper}" stroke="${t.line}"/>` + cellText(w / 2 - 65.5, 42, 'RECEIPT', 2.9, ink, 0.45) + m(w / 2, 84, fit(`Served to ${p.login}`, 13, 250, true), { anchor: 'middle' }) + m(w / 2, 101, prettyDate(p.today), { anchor: 'middle', fill: mute, size: 12 }) + rule(114);
  const items = (known ? [['commits', p.commits], ['pull requests', p.prs], ['code reviews', p.reviews], ['issues', p.issues]] : [['contributions', p.total]]).concat([['stars', p.stars], ['weekends worked', p.weeks.filter((c) => c.some((d) => (d.i === 0 || d.i === 6) && d.count)).length], ['days off', 365 - p.activeDays]]);
  items.forEach(([k, v], i) => (b += m(L, 136 + i * 21, k) + m(R, 136 + i * 21, fmt(v), { anchor: 'end' })));
  b += rule(y) + m(L, y + 24, 'TOTAL', { size: 16, weight: 700 }) + m(R, y + 24, fmt(p.total), { size: 16, weight: 700, anchor: 'end' }) + m(L, y + 42, 'contributions, one year', { size: 12, fill: mute });
  const coffees = Math.round(p.total / 6.5);
  b += rule(y + 56) + m(L, y + 76, 'coffee (estimated)', { size: 12 }) + m(R, y + 76, fmt(coffees), { size: 12, anchor: 'end' }) + m(L, y + 94, 'sleep', { size: 12 }) + m(R, y + 94, 'OUT OF STOCK', { size: 12, anchor: 'end' });
  const r = seeded(p.login + 'bar');
  for (let x = L + 8; x < R - 10; ) { const bw = 1 + Math.floor(r() * 3); b += rect(x, y + 109, bw, 26, ink); x += bw + 1.5 + Math.floor(r() * 3); }
  b += m(w / 2, y + 151, 'no refunds on force pushes', { size: 11.5, anchor: 'middle', fill: mute });
  return card({ w, h, t, desc: `A shop receipt for ${p.login}: ${items.map((i) => `${i[0]} ${i[1]}`).join(', ')}, total ${p.total}.`, body: b });
}

function constellation({ p, t }) {
  const w = HALF, h = 260, r = seeded(p.login + 'sky'), c = night(t);
  const top = [...p.year].filter((d) => d.count).sort((a, b) => b.count - a.count).slice(0, 11).sort((a, b) => a.date.localeCompare(b.date));
  const a = ['The Restless', 'The Patient', 'The Midnight', 'The Lost', 'The Greater', 'The Tangled', 'The Quiet', 'The Stubborn'], z = ['Compiler', 'Heron', 'Semicolon', 'Fox', 'Lantern', 'Merge', 'Otter', 'Pointer', 'Kettle', 'Octopus'];
  const name = `${a[Math.floor(r() * a.length)]} ${z[Math.floor(r() * z.length)]}`;
  const max = top.reduce((m, d) => Math.max(m, d.count), 1), first = Date.parse(p.year[0].date), span = Date.parse(p.today) - first || 1;
  const pts = top.map((d, i) => ({ x: 34 + (0.3 * ((Date.parse(d.date) - first) / span) + 0.7 * (top.length > 1 ? i / (top.length - 1) : 0.5)) * (w - 68), y: 68 + r() * 126, R: 2 + 3.6 * (d.count / max), d }));
  let b = rect(0, 0, w, h, c.sky) + stars(r, w, 226, c.star, 70);
  b += `<path d="${pts.map((q, i) => `${i ? 'L' : 'M'}${n(q.x)} ${n(q.y)}`).join('')}" fill="none" stroke="${c.mute}" stroke-width="1" stroke-opacity=".75"/>`;
  pts.forEach((q) => (b += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(q.R * 2.4)}" fill="${c.glow}" opacity=".18"/><circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(q.R)}" fill="${q.d.count === max ? c.glow : c.star}"/>`));
  const q = pts.find((k) => k.d.count === max);
  if (q) b += text(Math.min(w - 70, Math.max(60, q.x)), q.y + 22, `${+q.d.date.slice(8)} ${MONTHS[+q.d.date.slice(5, 7) - 1]}`, { size: 11.5, fill: c.ink, anchor: 'middle' });
  b += text(20, 31, name, { size: 15, weight: 600, fill: c.ink }) + text(20, 244, pts.length ? `Your ${pts.length} brightest days, joined in order` : 'No bright days yet, but the sky is ready', { size: 12, fill: c.mute });
  return card({ w, h, t, desc: `${name}: a constellation made from the busiest days of ${p.login}.`, body: b, css: TW });
}

export function classOf(p) {
  const wk = (p.byDow[0].total + p.byDow[6].total) / (p.total || 1), nightShare = p.stampCount ? [22, 23, 0, 1, 2, 3, 4].reduce((a, i) => a + p.hours[i], 0) / p.stampCount : 0;
  if (!p.total) return ['Wanderer', 'The quest log is empty, for now'];
  if ((p.reviews || 0) > (p.commits || 0) * 0.35) return ['Oracle', 'Reads more code than most people write'];
  if (nightShare > 0.38) return ['Necromancer', 'Raises dead branches after dark'];
  if (wk > 0.36) return ['Ranger', 'Hunts bugs at the weekend'];
  if ((p.prs || 0) > (p.commits || 0) * 0.3) return ['Diplomat', 'Settles everything by pull request'];
  if (p.languages.length >= 9) return ['Bard', 'Fluent in too many tongues'];
  if (p.longest.days >= 45) return ['Paladin', 'Bound by oath to the daily commit'];
  if (p.best.count > (p.total / (p.activeDays || 1)) * 6) return ['Berserker', 'Quiet for days, then everything at once'];
  return ['Artificer', 'Builds first, writes the docs later'];
}
function character({ p, t }) {
  const w = HALF, h = 260, [cls, tag] = classOf(p), lv = Math.floor(Math.sqrt(p.allTime / 5)) + 1;
  const next = 5 * lv * lv, prev = 5 * (lv - 1) * (lv - 1), sc = (v, f) => Math.max(1, Math.min(20, Math.round(3 + f * Math.log10(v + 1))));
  const st = [['Strength', sc(p.total, 5), 'contributions'], ['Stamina', sc(p.longest.days, 7.5), 'longest streak'], ['Charisma', sc(p.stars + p.followers, 5.5), 'stars and followers'], ['Wisdom', sc((p.reviews || 0) * 2 + (p.issues || 0), 6), 'reviews and issues'], ['Dexterity', sc(p.languages.length, 13), 'languages']];
  let b = text(20, 54, tag, { size: 12.5, fill: t.mute }) + cellText(w - 20 - cellWidth(String(lv), 5, 0.9), 22, String(lv), 5, t.accent, 0.9) + text(w - 20, 80, 'level', { size: 12, fill: t.mute, anchor: 'end' });
  b += text(20, 80, `${fmt(p.allTime)} of ${fmt(next)} XP`, { size: 12, fill: t.mute }) + rect(20, 88, w - 40, 8, t.sunk, 2) + rect(20, 88, (w - 40) * Math.min(1, (p.allTime - prev) / (next - prev)), 8, t.accent, 2);
  st.forEach(([k, v, why], i) => { const y = 124 + i * 26; b += text(20, y, k, { size: 13, fill: t.ink, weight: 600 }) + text(110, y, String(v), { size: 13, fill: t.ink, anchor: 'end', weight: 600 }); for (let j = 0; j < 20; j++) b += rect(119 + j * 7.8, y - 10, 6.3, 11, j < v ? t.ramp[3] : t.sunk, 1.5); b += text(w - 18, y, why, { size: 11, fill: t.mute, anchor: 'end' }); });
  return card({ w, h, t, title: `${fit(p.login, 15, 130)} the ${cls}`, desc: `Level ${lv} ${cls}. ${st.map((s) => `${s[0]} ${s[1]}`).join(', ')}.`, body: b });
}

const ICON = (k, x, y, t) => {
  const sun = `<g><circle r="10" fill="${t.accent}"/>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -14v-5" stroke="${t.accent}" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</g>`;
  const cloud = (c) => `<path d="M-15 9a8 8 0 0 1 1 -15a11 11 0 0 1 21 -2a8.5 8.5 0 0 1 7 17z" fill="${c}"/>`;
  const g = { sunny: sun, fair: `<g transform="translate(6 -6) scale(.8)">${sun}</g>${cloud(t.mute)}`, cloudy: cloud(t.mute), rain: cloud(t.mute) + [-8, 0, 8].map((i, k2) => `<path class="dr" style="animation-delay:-${k2 * 0.3}s" d="M${i} 13l-2 6" stroke="${t.cool}" stroke-width="2.2" stroke-linecap="round"/>`).join('') }[k];
  return `<g transform="translate(${n(x)} ${n(y)})">${g}</g>`;
};
function forecast({ p, t }) {
  const w = HALF, h = 210;
  let b = '';
  const said = [];
  const out = [1, 2, 3, 4, 5].map((k) => { const d = addDays(p.today, k), s = p.byDow[dow(d)], recent = p.year.slice(-28).filter((x) => x.count).length / 28; const chance = Math.round(((0.6 * s.active) / (s.days || 1) + 0.4 * recent) * 100); return { d, chance, icon: chance >= 75 ? 'sunny' : chance >= 50 ? 'fair' : chance >= 25 ? 'cloudy' : 'rain' }; });
  out.forEach((o, i) => { const x = 50 + i * 77.5; b += text(x, 66, DAYS[dow(o.d)].slice(0, 3), { size: 13, fill: t.ink, weight: 600, anchor: 'middle' }) + ICON(o.icon, x, 102, t) + text(x, 148, `${o.chance}%`, { size: 15, fill: t.ink, weight: 600, anchor: 'middle' }); said.push(`${DAYS[dow(o.d)]} ${o.chance}%`); });
  const best = out.reduce((a, c) => (c.chance > a.chance ? c : a));
  b += text(20, 186, best.chance > 0 ? `Best window for shipping: ${DAYS[dow(best.d)]}.` : 'Dry spell expected. One commit changes the outlook.', { size: 12.5, fill: t.mute });
  return card({ w, h, t, title: 'Commit forecast', note: 'Chance of a commit', desc: `Chance of a commit, from past weekdays: ${said.join(', ')}.`, body: b, css: '.dr{animation:dr .9s linear infinite}@keyframes dr{from{opacity:0;transform:translate(1px,-4px)}40%{opacity:1}to{opacity:0;transform:translate(-2px,5px)}}' });
}

function fortune({ p, t }) {
  const w = HALF, h = 210, r = seeded(p.login + p.today);
  const f = fortunes[Math.floor(r() * fortunes.length)], v = verdicts[Math.floor(r() * verdicts.length)];
  let b = `<path d="M20 58q12 -5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0V136q-12 5 -24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0t-24 0z" fill="${t.sunk}"/>`;
  const l = wrap(f, 16, 320, 3);
  l.forEach((s, i) => (b += text(200, 103 - (l.length - 1) * 11 + i * 22, s, { size: 16, fill: t.ink, anchor: 'middle' })));
  b += text(20, 168, v[0], { size: 12.5, fill: t.mute }) + text(20, 188, `Lucky port ${1024 + Math.floor(r() * 8000)}, lucky exit code ${Math.floor(r() * 3)}`, { size: 12.5, fill: t.mute });
  return card({ w, h, t, title: 'Fortune cookie', note: prettyDate(p.today), desc: f, body: b });
}

export const fun = [
  { id: 'skyline', title: 'Commit city', size: 'wide', moving: true, about: 'Your year as a night skyline, one tower a week.', render: skyline },
  { id: 'pet', title: 'Repo pet', size: 'half', moving: true, about: 'Hatches, grows, and sulks if you stop committing.', render: pet },
  { id: 'character', title: 'Character sheet', size: 'half', about: 'Your class, level and stats, worked out from real activity.', render: character },
  { id: 'fireworks', title: 'Fireworks', size: 'wide', moving: true, about: 'Twelve months, twelve rockets, sized by how much you did.', render: fireworks },
  { id: 'receipt', title: 'Receipt', size: 'half', about: 'An itemised bill for your year of code.', render: receipt },
  { id: 'constellation', title: 'Constellation', size: 'half', moving: true, about: 'Your busiest days, joined up and named.', render: constellation },
  { id: 'aquarium', title: 'Language aquarium', size: 'wide', moving: true, about: 'Each language is a fish. More code, bigger fish.', render: aquarium },
  { id: 'train', title: 'Freight year', size: 'wide', moving: true, about: 'A wagon per month with a crate for each active day.', render: train },
  { id: 'forecast', title: 'Commit forecast', size: 'half', moving: true, about: 'Five days ahead, based on your weekday habits.', render: forecast },
  { id: 'fortune', title: 'Fortune cookie', size: 'half', about: 'A new line every day, the same one all day.', render: fortune },
];

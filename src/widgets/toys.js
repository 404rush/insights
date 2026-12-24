// More drawings. Motion is CSS only, and everything still reads when it stands still.
import { card, rect, text, cellText, fmt, compact, plural, fit, wrap, textWidth, n, HALF, WIDE } from '../core/svg.js';
import { DAYS, MONTHS, addDays, dow, prettyDate, seeded } from '../core/data.js';
import { empty, safeColor } from './insights.js';

const PAPER = '#fbfaf5', INK = '#26262b', SOFT = '#66666e';
const SERIF = `style="font-family:Georgia,'Times New Roman',serif"`;
const sum = (a) => a.reduce((x, y) => x + y, 0);
const week = (c) => sum(c.map((d) => d.count));
const byStars = (p) => [...p.repos].sort((a, b) => b.stars - a.stars || String(b.pushedAt).localeCompare(String(a.pushedAt)));
const lum = (h) => { const m = /^#([0-9a-f]{6})$/i.exec(h); if (!m) return 0.5; const v = parseInt(m[1], 16); return (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255; };
const on = (h) => (lum(h) > 0.58 ? '#15161e' : '#ffffff');

function garden({ p, t }) {
  const w = WIDE, h = 260, list = byStars(p).slice(0, 8), max = Math.max(1, ...list.map((r) => r.stars)), r = seeded(p.login + 'garden'), soil = 214, stem = t.mode === 'dark' ? '#5f9e63' : '#3e7d4f';
  let b = rect(0, soil, w, h - soil, t.sunk);
  if (!list.length) b += text(w / 2, 130, 'Bare soil. Push a repo and something will grow.', { size: 14, fill: t.mute, anchor: 'middle' });
  const st = (w - 40) / Math.max(4, list.length);
  list.forEach((q, i) => {
    const x = 20 + st * (i + 0.5) + (w - 40 - st * list.length) / 2, H = 42 + 88 * Math.sqrt(q.stars / max), c = safeColor(q.color, t), k = 5 + Math.floor(r() * 4), R = 9 + 7 * Math.sqrt(q.stars / max), top = soil - H;
    let f = '';
    for (let j = 0; j < k; j++) f += `<ellipse cx="0" cy="${n(-R)}" rx="${n(R * 0.52)}" ry="${n(R * 0.86)}" transform="rotate(${n((j / k) * 360)})" fill="${c}" stroke="${t.bg}" stroke-width="1"/>`;
    b += `<g class="sw" style="transform-origin:${n(x)}px ${soil}px;animation-delay:-${n(r() * 5)}s"><path d="M${n(x)} ${soil}Q${n(x + (i % 2 ? 10 : -10))} ${n(soil - H / 2)} ${n(x)} ${n(top)}" fill="none" stroke="${stem}" stroke-width="3.5"/><path d="M${n(x)} ${n(soil - H * 0.36)}q16 -14 24 -3q-10 11 -24 3zM${n(x)} ${n(soil - H * 0.52)}q-16 -14 -24 -3q10 11 24 3z" fill="${stem}"/><g transform="translate(${n(x)} ${n(top)})">${f}<circle r="${n(R * 0.5)}" fill="#f6c945" stroke="${t.bg}" stroke-width="1"/></g></g>`;
    b += text(x, soil + 20, fit(q.name, 12, st - 10), { size: 12, weight: 600, fill: t.ink, anchor: 'middle' }) + text(x, soil + 36, plural(q.stars, 'star'), { size: 11, fill: t.mute, anchor: 'middle' });
  });
  return card({ w, h, t, title: 'Repo garden', note: 'More stars, taller flower', desc: list.map((q) => `${q.name}, ${q.stars} stars`).join('; ') || 'An empty garden', body: b, css: '.sw{animation:sw 5s ease-in-out infinite alternate}@keyframes sw{from{transform:rotate(-1.6deg)}to{transform:rotate(1.8deg)}}' });
}

function trail({ p, t }) {
  const w = WIDE, h = 240, tot = p.weeks.map(week), sm = tot.map((v, i) => ((tot[i - 1] ?? v) + 4 * v + (tot[i + 1] ?? v)) / 6), max = Math.max(1, ...sm), base = 204, best = tot.indexOf(Math.max(...tot)), r = seeded(p.login + 'hills');
  const X = (i) => 20 + i * ((w - 40) / 52), Y = (i) => base - 12 - 104 * (sm[i] / max);
  let far = `M0 ${base}`;
  for (let x = 0; x <= w; x += 69) far += `L${x} ${n(96 + r() * 62)}`;
  const line = sm.map((_, i) => `${n(X(i))} ${n(Y(i))}`).join('L');
  let b = `<path d="${far}V${base}z" fill="${t.sunk}"/><path d="M0 ${base}L0 ${n(Y(0))}L${line}L${w} ${n(Y(52))}V${base}z" fill="${t.ramp[1]}"/><path d="M${line}" fill="none" stroke="${t.ramp[3]}" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round"/>`;
  const fx = X(best), fy = Y(best), peak = `${plural(tot[best], 'contribution')} in a week`, half = textWidth(peak, 12.5) / 2;
  if (tot[best]) b += `<path d="M${n(fx)} ${n(fy)}v-30" stroke="${t.ink}" stroke-width="2"/><path d="M${n(fx)} ${n(fy - 30)}l${fx > w - 60 ? -17 : 17} 6l${fx > w - 60 ? 17 : -17} 6z" fill="${t.accent}"/>` + text(Math.min(w - 20 - half, Math.max(20 + half, fx)), fy - 38, peak, { size: 11.5, weight: 600, fill: t.ink, anchor: 'middle' });
  const kf = sm.map((_, i) => `${n((i / 52) * 88)}%{transform:translate(${n(X(i))}px,${n(Y(i))}px)}`).join('');
  const last = `translate(${n(X(52))}px,${n(Y(52))}px)`;
  b += `<g class="hk" style="transform:${last}"><circle cx="0" cy="-21" r="4.5" fill="${t.ink}"/><path d="M0 -16v9M0 -7l-4 7M0 -7l4 7M0 -14l6 4" stroke="${t.ink}" stroke-width="2.4" stroke-linecap="round" fill="none"/><rect x="-7" y="-16" width="5" height="8" rx="1.5" fill="${t.warm}"/><path d="M7 -12l2 12" stroke="${t.mute}" stroke-width="1.4"/></g>`;
  b += text(20, 225, `Week of ${prettyDate(p.weeks[0][0].date)}`, { size: 11.5, fill: t.mute }) + text(w - 20, 225, 'This week', { size: 11.5, fill: t.mute, anchor: 'end' });
  return card({ w, h, t, title: 'The trail so far', note: `${fmt(p.total)} contributions climbed`, desc: `A hiking trail whose height follows weekly contributions. Highest week: ${tot[best]}.`, body: b, css: `.hk{animation:hk 40s linear infinite}@keyframes hk{${kf}100%{transform:${last}}}` });
}

function vinyl({ p, t }) {
  const w = HALF, h = 270, cx = 128, cy = 150, r0 = 42;
  const at = (r, a) => `${n(r * Math.sin(a))} ${n(-r * Math.cos(a))}`;
  let g = `<circle r="104" fill="#15151b"/>`;
  for (let i = 0; i < 7; i++) g += `<circle r="${n(r0 + 6 + i * 8)}" fill="none" stroke="#2c2c36" stroke-width="1"/>`;
  const col = t.mode === 'dark' ? t.ramp : ['', '#4a69b8', '#6f94ea', '#9dbbff', '#d6e3ff'], by = [[], [], [], [], []];
  p.weeks.forEach((c, x) => c.forEach((d) => { if (d.level) { const a = (x / 53) * 2 * Math.PI, z = a + 0.1, r = r0 + 6 + d.i * 8; by[d.level].push(`M${at(r, a)}A${n(r)} ${n(r)} 0 0 1 ${at(r, z)}`); } }));
  by.forEach((a, l) => { if (a.length) g += `<path d="${a.join('')}" stroke="${col[l]}" stroke-width="${2.4 + l * 0.9}" fill="none"/>`; });
  g += `<circle r="${r0 - 4}" fill="${t.accent}"/><path d="M-20 -14h40M-14 -7h28" stroke="${on(t.accent)}" stroke-width="2.5" opacity=".75"/><circle r="4" fill="${t.bg}"/>`;
  let b = `<g transform="translate(${cx} ${cy})"><g class="vi">${g}</g></g><circle cx="244" cy="70" r="10" fill="${t.mute}"/><path d="M244 70L238 158L212 182" fill="none" stroke="${t.mute}" stroke-width="5" stroke-linejoin="round"/><rect x="203" y="176" width="15" height="10" rx="2" fill="${t.ink}" transform="rotate(-42 210 181)"/>`;
  const best = p.months.reduce((a, m) => (m.total > a.total ? m : a));
  b += text(270, 104, 'Side A', { size: 15, weight: 600, fill: t.ink }) + text(270, 124, fit(p.login, 13, 122), { size: 13, fill: t.mute }) + text(270, 160, 'Hit single', { size: 12, fill: t.mute }) + text(270, 178, best.total ? `${best.label}, ${compact(best.total)}` : 'Not yet', { size: 14, weight: 600, fill: t.ink }) + text(270, 206, 'Running time', { size: 12, fill: t.mute }) + text(270, 224, plural(p.activeDays, 'day'), { size: 14, weight: 600, fill: t.ink });
  return card({ w, h, t, title: 'Your year on vinyl', note: 'Loud days glow', desc: `A record with 53 weeks around and 7 grooves, one per weekday. ${p.activeDays} active days.`, body: b, css: '.vi{animation:vi 24s linear infinite}@keyframes vi{to{transform:rotate(360deg)}}' });
}

function bookshelf({ p, t }) {
  const w = WIDE, h = 250, list = byStars(p).slice(0, 14), r = seeded(p.login + 'books'), base = 212;
  const wood = t.mode === 'dark' ? '#6b4a33' : '#b98a5e';
  let x = 26, b = '';
  list.forEach((q) => {
    const bw = 30 + Math.min(20, 5 * Math.log2(q.stars + 1)), bh = 112 + r() * 44, c = safeColor(q.color, t), ink = on(c), y = base - bh;
    if (x + bw > w - 70) return;
    b += rect(x, y, bw, bh, c, 2, `stroke="${t.bg}" stroke-width="1.5"`) + rect(x, y + 9, bw, 2.5, ink, 0, 'opacity=".4"') + rect(x, base - 14, bw, 2.5, ink, 0, 'opacity=".4"');
    b += `<text transform="translate(${n(x + bw / 2 - 4.5)} ${n(y + 20)}) rotate(90)" font-size="13" font-weight="600" fill="${ink}">${text(0, 0, fit(q.name, 13, bh - 42)).replace(/^<text[^>]*>|<\/text>$/g, '')}</text>`;
    x += bw + 1;
  });
  if (!list.length) b += text(w / 2, 150, 'An empty shelf, ready for a first repo.', { size: 14, fill: t.mute, anchor: 'middle' });
  // A plant takes whatever room is left.
  const px = Math.min(w - 54, x + 44);
  b += `<path d="M${n(px)} ${base - 26}q-26 -22 -22 -52q22 14 22 52q-4 -44 10 -62q14 30 -10 62q8 -32 32 -36q-4 28 -32 36" fill="${t.mode === 'dark' ? '#5f9e63' : '#3e7d4f'}"/><path d="M${n(px - 18)} ${base - 28}h36l-5 28h-26z" fill="${t.warm}"/>`;
  b += rect(0, base, w, 9, wood);
  return card({ w, h, t, title: 'The bookshelf', note: 'Thicker books have more stars', desc: `Repos as books: ${list.map((q) => q.name).join(', ')}.`, body: b + text(20, 239, `${plural(p.repoCount, 'title')} published`, { size: 12, fill: t.mute }) });
}

function passport({ p, t }) {
  const w = HALF, h = 290, list = p.languages.slice(0, 6), r = seeded(p.login + 'visa'), inks = ['#2b4c9b', '#a4342f', '#2f6b45', '#6b3f87', '#8a5a12', '#33586b'];
  let b = rect(16, 46, w - 32, h - 62, PAPER, 6, `stroke="${t.line}"`) + `<path d="M${w / 2} 46V${h - 16}" stroke="#ddd8c6"/>`;
  const first = (l) => p.repos.filter((q) => q.lang === l && Date.parse(q.createdAt)).map((q) => new Date(q.createdAt).toISOString().slice(0, 10)).sort()[0];
  list.forEach((l, i) => {
    const x = (i % 2 ? 300 : 112) + (r() - 0.5) * 14, y = 88 + Math.floor(i / 2) * 72 + (r() - 0.5) * 8, rot = n((r() - 0.5) * 20), c = inks[i], d = first(l.name), name = fit(l.name, 14, 104);
    const box = i % 3 === 0 ? `<ellipse rx="68" ry="29" fill="none" stroke="${c}" stroke-width="2.5"/><ellipse rx="62" ry="24" fill="none" stroke="${c}" stroke-width="1"/>` : i % 3 === 1 ? `<rect x="-66" y="-25" width="132" height="50" rx="5" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M-66 -9H66" stroke="${c}"/>` : `<path d="M-56 -26H56L69 0L56 26H-56L-69 0z" fill="none" stroke="${c}" stroke-width="2.5"/>`;
    const lines = i % 3 === 1 ? [-13, 8, 20] : [-10, 6, 18];
    b += `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot})">${box}${text(0, lines[0], 'arrival', { size: 9.5, fill: c, anchor: 'middle' })}${text(0, lines[1], name, { size: 14, weight: 700, fill: c, anchor: 'middle' })}${text(0, lines[2], d ? prettyDate(d) : `${Math.max(1, Math.round(l.share * 100))}% of code`, { size: 9.5, fill: c, anchor: 'middle' })}</g>`;
  });
  if (!list.length) b += text(w / 2, 165, 'No stamps yet', { size: 14, fill: SOFT, anchor: 'middle' });
  return card({ w, h, t, title: 'Language passport', note: plural(p.languages.length, 'country', 'countries') + ' visited', desc: `Passport stamps for ${list.map((l) => l.name).join(', ')}.`, body: b });
}

function hive({ p, t }) {
  const w = HALF, h = 270, d = p.year.slice(-56), honey = [t.sunk, '#f6d98b', '#f0bd48', '#dd9a1c', '#b87410'], R = 15.5, r = seeded(p.login + 'bee');
  const hex = (x, y, s) => 'M' + Array.from({ length: 6 }, (_, k) => `${n(x + s * Math.sin((k * Math.PI) / 3))} ${n(y - s * Math.cos((k * Math.PI) / 3))}`).join('L') + 'z';
  let b = '';
  d.forEach((q, i) => { const row = Math.floor(i / 8), x = 38 + (i % 8) * 27.6 + (row % 2) * 13.8, y = 66 + row * 24; b += `<path d="${hex(x, y, R - 1)}" fill="${honey[q.level]}" stroke="${t.line}" stroke-width=".8"/>`; });
  const bee = '<ellipse rx="4" ry="6.5" cx="-2" cy="-6" fill="#fff" opacity=".85" stroke="#777" stroke-width=".5"/><ellipse rx="4" ry="6" cx="4" cy="-6" fill="#fff" opacity=".85" stroke="#777" stroke-width=".5"/><ellipse rx="9" ry="6" fill="#f2b705" stroke="#3a2a06" stroke-width="1"/><path d="M-2 -5.7v11.4M3 -5v10" stroke="#3a2a06" stroke-width="2.6"/>';
  for (let i = 0; i < 3; i++) b += `<g transform="translate(${n(60 + r() * 150)} ${n(80 + r() * 110)})"><g class="be${i}">${bee}</g></g>`;
  const full = d.filter((q) => q.count).length;
  b += cellText(276, 66, String(full), 6, t.accent, 1.2) + text(276, 137, 'cells filled', { size: 14, weight: 600, fill: t.ink }) + text(276, 156, 'in 56 days', { size: 13, fill: t.mute }) + text(276, 184, full > 40 ? 'Bumper harvest' : full > 20 ? 'Steady honey' : full ? 'Early season' : 'Bees on holiday', { size: 13, fill: t.mute });
  return card({ w, h, t, title: 'The hive', note: 'Busy days, darker honey', desc: `Honeycomb of the last 56 days. ${full} cells are filled.`, body: b, css: `.be0{animation:b0 11s ease-in-out infinite}.be1{animation:b1 14s ease-in-out infinite}.be2{animation:b2 9s ease-in-out infinite}@keyframes b0{25%{transform:translate(50px,-22px)}50%{transform:translate(80px,30px)}75%{transform:translate(10px,40px)}}@keyframes b1{30%{transform:translate(-44px,30px)}60%{transform:translate(20px,52px)}80%{transform:translate(40px,-12px)}}@keyframes b2{33%{transform:translate(28px,34px)}66%{transform:translate(-30px,10px)}}` });
}

function rings({ p, t }) {
  const w = HALF, h = 270, cx = 134, cy = 152, r = seeded(p.login + 'oak'), max = Math.max(1, ...p.months.map((m) => m.total)), raw = p.months.map((m) => 2.2 + 11 * (m.total / max)), k = Math.min(1.3, 92 / sum(raw));
  const ph = r() * 6, blob = (R) => { let d = ''; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * Math.PI, q = R * (1 + 0.035 * Math.sin(3 * a + ph) + 0.02 * Math.sin(5 * a + ph * 2)); d += `${i ? 'L' : 'M'}${n(cx + q * Math.cos(a))} ${n(cy + q * Math.sin(a))}`; } return d + 'z'; };
  let R = 5 + sum(raw) * k, out = [];
  const best = p.months.findIndex((m) => m.total === max);
  let b = `<path d="${blob(R + 7)}" fill="#5a3d28"/>`;
  for (let i = 11; i >= 0; i--) { out[i] = R - (raw[i] * k) / 2; b += `<path d="${blob(R)}" fill="${i === best ? '#e8a34f' : i % 2 ? '#d9b382' : '#c79a65'}" stroke="#8a6238" stroke-width="1"/>`; R -= raw[i] * k; }
  b += `<path d="${blob(5)}" fill="#8a6238"/>`;
  if (best >= 0) b += `<path d="M${n(cx + out[best] * 0.8)} ${n(cy - out[best] * 0.6)}L250 98H262" fill="none" stroke="${t.ink}" stroke-width="1.4"/>` + text(268, 102, `${p.months[best].label}`, { size: 15, weight: 600, fill: t.ink }) + text(268, 121, 'the widest ring', { size: 12.5, fill: t.mute }) + text(268, 138, `${fmt(max)} contributions`, { size: 12.5, fill: t.mute });
  b += text(268, 184, `Oldest ring: ${p.months[0].label}`, { size: 12.5, fill: t.mute }) + text(268, 202, `Bark: ${p.months[11].label}`, { size: 12.5, fill: t.mute });
  return card({ w, h, t, title: 'Tree rings', note: 'One ring a month', desc: `Tree rings by month: ${p.months.map((m) => `${m.label} ${m.total}`).join(', ')}.`, body: b });
}

function coffee({ p, t }) {
  const w = HALF, h = 220, usual = p.total / 52, f = usual ? Math.min(1, p.recent7 / (usual * 1.5)) : p.recent7 ? 1 : 0, top = 178 - 88 * f;
  const cup = 'M54 84H160V160Q160 184 136 184H78Q54 184 54 160z';
  let b = `<path d="M160 102h14q18 0 18 22t-18 22h-14" fill="none" stroke="${t.ink}" stroke-width="7"/><clipPath id="m"><path d="${cup}"/></clipPath><g clip-path="url(#m)">${rect(54, 84, 106, 100, t.sunk)}<path class="wv" d="M0 ${n(top)}q13 -5 26 0t26 0t26 0t26 0t26 0t26 0t26 0t26 0V190H0z" fill="#7a4b2a"/></g><path d="${cup}" fill="none" stroke="${t.ink}" stroke-width="5"/><ellipse cx="107" cy="194" rx="72" ry="5" fill="${t.sunk}"/>`;
  if (f > 0.25) b += [84, 107, 130].map((x, i) => `<path class="st" style="animation-delay:-${i * 0.8}s" d="M${x} 76q-7 -8 0 -15t0 -14" fill="none" stroke="${t.mute}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`).join('');
  const line = !p.recent7 ? 'Empty mug' : p.recent7 > usual * 1.5 ? 'Overflowing' : p.recent7 >= usual ? 'A good strong week' : 'Needs a top-up';
  b += text(214, 88, line, { size: 15, weight: 600, fill: t.ink });
  [['Last 7 days', p.recent7], ['Usual week', Math.round(usual)]].forEach(([k, v], i) => (b += text(214, 120 + i * 24, k, { size: 13, fill: t.mute }) + text(w - 20, 120 + i * 24, fmt(v), { size: 14, weight: 600, fill: t.ink, anchor: 'end' })));
  return card({ w, h, t, title: 'Coffee level', note: 'Commits in, caffeine out', desc: `${line}. ${p.recent7} contributions in 7 days against a usual ${Math.round(usual)}.`, body: b, css: '.wv{animation:wv 3s linear infinite}@keyframes wv{to{transform:translateX(-52px)}}.st{animation:st 3s ease-in-out infinite}@keyframes st{0%{transform:translateY(6px);opacity:0}50%{opacity:.7}100%{transform:translateY(-8px);opacity:0}}' });
}

function dna({ p, t }) {
  const w = WIDE, h = 200, tot = p.weeks.map(week), max = Math.max(1, ...tot), A = 48;
  let b = '';
  tot.forEach((v, i) => {
    const x = 26 + i * 15, l = v ? Math.max(1, Math.ceil((v / max) * 4)) : 0, s = Math.cos(i * 0.32);
    b += `<g transform="translate(${n(x)} 118)"><g class="dn" style="transform:scaleY(${n(s)});animation-delay:-${n(i * 0.306)}s"><path d="M0 -${A}V${A}" stroke="${l ? t.ramp[l] : t.line}" stroke-width="${l ? 2.5 + l : 1.5}"/><circle cy="-${A}" r="5" fill="${t.accent}"/><circle cy="${A}" r="5" fill="${t.cool}"/></g></g>`;
  });
  return card({ w, h, t, title: 'Commit DNA', note: 'One rung a week, thicker when busier', desc: `A helix with 53 rungs, one for each week of ${p.login}'s year.`, body: b, css: '.dn{animation:dn 6s cubic-bezier(.45,.05,.55,.95) infinite}@keyframes dn{0%{transform:scaleY(1)}50%{transform:scaleY(-1)}100%{transform:scaleY(1)}}' });
}

function metro({ p, t }) {
  const w = WIDE, groups = p.languages.map((l) => ({ ...l, stops: byStars(p).filter((r) => r.lang === l.name).slice(0, 5) })).filter((l) => l.stops.length).slice(0, 5), h = 66 + Math.max(2, groups.length) * 46, mid = 78 + ((groups.length - 1) * 46) / 2;
  if (!groups.length) return empty(w, 150, t, 'Repo metro', 'The first line opens with your first public repo');
  let b = '', names = '';
  groups.forEach((g, i) => {
    const y = 78 + i * 46, c = safeColor(g.color, t), dy = Math.abs(y - mid), x1 = 92, x2 = x1 + 22 + dy, end = Math.max(x2 + 150, 300 + g.stops.length * 118 - 60);
    b += `<path d="M56 ${n(mid)}H${x1}L${n(x2)} ${y}H${n(end)}" fill="none" stroke="${t.line}" stroke-width="10" stroke-linejoin="round"/><path d="M56 ${n(mid)}H${x1}L${n(x2)} ${y}H${n(end)}" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>`;
    g.stops.forEach((s, k) => { const x = 270 + k * 118 - (g.stops.length === 5 ? 6 : 0); names += `<circle cx="${n(x)}" cy="${y}" r="7" fill="${t.bg}" stroke="${t.ink}" stroke-width="2.5"/>` + text(x, y - 13, fit(s.name, 11.5, 108), { size: 11.5, fill: t.ink, anchor: 'middle' }); });
    const lab = fit(g.name, 12, 86), lw = textWidth(lab, 12) + 16; names += rect(end - 4, y - 11, lw, 22, c, 4, `stroke="${t.line}" stroke-width=".8"`) + text(end - 4 + lw / 2, y + 4.5, lab, { size: 12, weight: 600, fill: on(c), anchor: 'middle' });
  });
  b += names + `<circle cx="56" cy="${n(mid)}" r="13" fill="${t.bg}" stroke="${t.ink}" stroke-width="4"/>` + text(20, mid + 34, fit(`${p.login} Central`, 12, 130), { size: 12, weight: 600, fill: t.ink });
  return card({ w, h, t, title: 'Repo metro', note: 'Each line is a language, each stop a repo', desc: groups.map((g) => `${g.name} line: ${g.stops.map((s) => s.name).join(', ')}`).join('. '), body: b });
}

function gazette({ p, t }) {
  const w = WIDE, S = (x, y, s, o = {}) => text(x, y, s, { size: 14, fill: INK, extra: SERIF, ...o }), who = fit(p.name, 30, 260), big = p.year.slice(-14).reduce((a, d) => (d.count > a.count ? d : a));
  const [head, lead] = !p.total ? [`All quiet at ${who}`, 'Reporters have waited outside the terminal all year. A first commit would make the front page tomorrow.']
    : p.streak.days >= 7 ? [`${who} makes it ${p.streak.days} days in a row`, `The run began on ${prettyDate(p.streak.from)} and shows no sign of stopping. The record stands at ${plural(p.longest.days, 'day')}.`]
      : p.idle >= 7 ? [`${who} takes a well-earned rest`, `No contributions for ${plural(p.idle, 'day')}. Friends say the laptop is fine and the garden looks great.`]
        : big.count >= 8 ? [`${big.count} in one day for ${who}`, `Witnesses describe a keyboard "too warm to touch" on ${prettyDate(big.date)}. The best day this year remains ${p.best.count}.`]
          : [`${who} keeps on shipping`, `${plural(p.recent14, 'contribution')} in two weeks brings the year to ${fmt(p.total)}, spread over ${plural(p.activeDays, 'active day')}.`];
  let b = S(w / 2, 54, 'The Daily Commit', { size: 34, weight: 700, anchor: 'middle' }) + `<path d="M34 66H${w - 34}M34 88H${w - 34}" stroke="${INK}"/>` + S(34, 82, prettyDate(p.today), { size: 12, fill: SOFT }) + S(w / 2, 82, `Issue ${fmt(p.allTime)}`, { size: 12, fill: SOFT, anchor: 'middle' }) + S(w - 34, 82, 'Free, like the software', { size: 12, fill: SOFT, anchor: 'end' });
  b += S(34, 126, fit(head, 27, 740), { size: 28, weight: 700 }) ;
  const wd = p.byDow.map((d, i) => [d.total, i]).sort((a, c) => c[0] - a[0]), lang = p.languages[0];
  const r = seeded(p.login + p.today + 'ad'), ads = ['Lost: one semicolon, last seen near line 200. Reward offered.', 'For sale: rubber duck, a very good listener, barely used.', 'Wanted: someone who remembers why this works.', 'Free to a good home: 14 unused npm packages.', 'Room to let in /tmp. Short stays only.', 'Found: a TODO from 2019. Owner please collect.'];
  const cols = [['Top story', lead], ['Business', lang ? `${lang.name} led trading with ${Math.round(lang.share * 100)}% of all code. ${fmt(p.stars)} stars are in circulation.` : 'Markets are closed until the first public repo opens.'], ['Weather', wd[0][0] ? `Heavy commits likely on ${DAYS[wd[0][1]]}s. ${DAYS[wd[6][1]]}s stay mostly clear.` : 'Clear skies in every direction.'], ['Classified', ads[Math.floor(r() * ads.length)]]];
  const set = cols.map((c) => wrap(c[1], 13.5, 162, 8)), h = 216 + Math.max(...set.map((l) => l.length)) * 18.5;
  cols.forEach(([k], i) => { const x = 34 + i * 194; if (i) b += `<path d="M${x - 11} 148V${h - 32}" stroke="#cfcab8"/>`; b += S(x, 164, k, { size: 15, weight: 700 }); set[i].forEach((l, j) => (b += S(x, 187 + j * 18.5, l, { size: 13.5 }))); });
  return card({ w, h, t, desc: `The Daily Commit. ${head}. ${cols.map((c) => c.join(': ')).join(' ')}`, body: rect(14, 12, w - 28, h - 24, PAPER, 2, `stroke="${t.line}"`) + b });
}

function bingo({ p, t }) {
  const w = HALF, h = 400, night = p.stampCount ? [0, 1, 2, 3].some((i) => p.hours[i]) : false, early = p.stampCount ? [5, 6].some((i) => p.hours[i]) : false, d0 = (md) => p.year.some((d) => d.date.endsWith(md) && d.count);
  const all = [['Commit on a Sunday', p.byDow[0].active], ['7 day streak', p.longest.days >= 7], ['10 in a day', p.best.count >= 10], ['Commit after midnight', night], ['5 languages', p.languages.length >= 5], ['First star', p.stars >= 1], ['100 this year', p.total >= 100], ['Open an issue', p.issues], ['Review a friend', p.reviews], ['30 day streak', p.longest.days >= 30], ['Up before 7 am', early], ['Code on 1 Jan', d0('-01-01')], ['10 repos', p.repoCount >= 10], ['Pull request', p.prs], ['Active every month', p.months.every((m) => m.active)], ['Follower number 10', p.followers >= 10]];
  const r = seeded(p.login + 'bingo'), sq = all.map((a) => [r(), a]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), hit = sq.map((s) => !!s[1]), k = 90, x0 = 25, y0 = 48;
  const L = [];
  for (let i = 0; i < 4; i++) L.push([0, 1, 2, 3].map((j) => i * 4 + j), [0, 1, 2, 3].map((j) => j * 4 + i));
  L.push([0, 5, 10, 15], [3, 6, 9, 12]);
  const won = L.filter((l) => l.every((i) => hit[i]));
  let b = '';
  sq.forEach(([s], i) => { const x = x0 + (i % 4) * k, y = y0 + Math.floor(i / 4) * 84; b += rect(x, y, k - 4, 80, t.sunk, 4); if (hit[i]) b += `<circle cx="${x + 43}" cy="${y + 40}" r="35" fill="${won.some((l) => l.includes(i)) ? t.accent : t.ramp[3]}" opacity="${t.mode === 'dark' ? 0.42 : 0.3}"/>`; const l = wrap(s, 12, 74, 3); l.forEach((q, j) => (b += text(x + 43, y + 45 - (l.length - 1) * 7.5 + j * 15, q, { size: 12, weight: hit[i] ? 600 : undefined, fill: hit[i] ? t.ink : t.mute, anchor: 'middle' }))); });
  return card({ w, h, t, title: 'Developer bingo', note: won.length ? `Bingo! ${plural(won.length, 'line')}` : `${hit.filter(Boolean).length} of 16`, desc: `Marked: ${sq.filter((_, i) => hit[i]).map((s) => s[0]).join(', ')}.`, body: b });
}

function solar({ p, t }) {
  const w = WIDE, h = 300, cx = w / 2, cy = 160, list = p.languages.slice(0, 7), r = seeded(p.login + 'sun'), sky = t.mode === 'dark' ? t.bg : '#171c36', ink = t.mode === 'dark' ? t.ink : '#eef1ff', mute = t.mode === 'dark' ? t.mute : '#a6b0dc', sun = t.mode === 'dark' ? t.accent : '#ffc46b';
  let b = rect(0, 0, w, h, sky), css = '';
  for (let i = 0; i < 70; i++) b += `<circle cx="${n(r() * w)}" cy="${n(r() * h)}" r="${n(0.5 + r() * 0.8)}" fill="${ink}" opacity="${n(0.2 + r() * 0.6)}"/>`;
  let front = '';
  list.forEach((l, i) => {
    const rx = 88 + i * 46, ry = 30 + i * 12.5, R = 6 + 17 * Math.sqrt(l.share), T = 18 + i * 9, a0 = r(), c = safeColor(l.color, t), pt = (f) => `translate(${n(rx * Math.cos(f * 2 * Math.PI))}px,${n(ry * Math.sin(f * 2 * Math.PI))}px)`;
    b += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${n(ry)}" fill="none" stroke="${mute}" stroke-opacity=".35"/>`;
    css += `.p${i}{animation:p${i} ${T}s linear infinite;animation-delay:-${n(a0 * T)}s}@keyframes p${i}{${Array.from({ length: 25 }, (_, k) => `${n((k / 24) * 100)}%{transform:${pt(k / 24)}}`).join('')}}`;
    front += `<g transform="translate(${cx} ${cy})"><g class="p${i}" style="transform:${pt(a0)}"><circle r="${n(R)}" fill="${c}" stroke="${ink}" stroke-opacity=".5"/>${text(0, R + 13, l.name, { size: 11, fill: ink, anchor: 'middle' })}</g></g>`;
  });
  b += `<circle cx="${cx}" cy="${cy}" r="42" fill="${sun}" opacity=".16"/><circle cx="${cx}" cy="${cy}" r="28" fill="${sun}"/>` + front + text(20, 31, `The ${fit(p.login, 15, 200)} system`, { size: 15, weight: 600, fill: ink }) + text(w - 20, 31, list.length ? 'Bigger planets, more code' : 'Waiting for a first planet', { size: 12, fill: mute, anchor: 'end' });
  return card({ w, h, t, desc: `A solar system with a planet per language: ${list.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(', ')}.`, body: b, css });
}

export function carve(seed, W, H) {
  const r = seeded(seed), open = Array.from({ length: W * H }, () => new Set()), seen = new Set([0]), stack = [0];
  while (stack.length) {
    const c = stack.at(-1), x = c % W, y = Math.floor(c / W), nx = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !seen.has(b * W + a));
    if (!nx.length) { stack.pop(); continue; }
    const [a, b] = nx[Math.floor(r() * nx.length)], d = b * W + a;
    open[c].add(d); open[d].add(c); seen.add(d); stack.push(d);
  }
  const from = new Map([[0, -1]]), q = [0];
  while (q.length && !from.has(W * H - 1)) { const c = q.shift(); for (const d of open[c]) if (!from.has(d)) { from.set(d, c); q.push(d); } }
  const path = [];
  for (let c = W * H - 1; c >= 0; c = from.get(c)) path.unshift(c);
  return { open, path };
}
function maze({ p, t }) {
  const w = HALF, h = 300, W = 20, H = 11, k = 18.5, x0 = 20, y0 = 48, { open, path } = carve(p.login + p.today + 'maze', W, H);
  let d = '';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = y * W + x, X = n(x0 + x * k), Y = n(y0 + y * k); if (x < W - 1 && !open[c].has(c + 1)) d += `M${n(X + k)} ${Y}v${k}`; if (y < H - 1 && !open[c].has(c + W)) d += `M${X} ${n(Y + k)}h${k}`; }
  const c = (i) => `${n(x0 + (i % W + 0.5) * k)} ${n(y0 + (Math.floor(i / W) + 0.5) * k)}`, [ex, ey] = c(W * H - 1).split(' ');
  let b = rect(x0, y0, W * k, H * k, t.sunk, 2) + `<path class="so" pathLength="100" d="M${path.map(c).join('L')}" fill="none" stroke="${t.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100" stroke-dashoffset="100"/><path d="${d}" stroke="${t.ink}" stroke-width="2" stroke-linecap="round"/><rect x="${x0}" y="${y0}" width="${W * k}" height="${n(H * k)}" fill="none" stroke="${t.ink}" stroke-width="2.5" rx="2"/>`;
  b += `<circle cx="${c(0).split(' ')[0]}" cy="${c(0).split(' ')[1]}" r="5" fill="${t.cool}"/><path d="M${ex - 5} ${+ey + 6}v-12l10 4l-10 4" fill="${t.warm}" stroke="${t.warm}" stroke-width="1.5"/>`;
  b += text(20, 276, `Get the dot to the flag. ${plural(path.length - 1, 'step')}, and the answer draws itself.`, { size: 12.5, fill: t.mute });
  return card({ w, h, t, title: 'Daily maze', note: prettyDate(p.today), desc: `A maze that changes every day. The way out takes ${path.length - 1} steps.`, body: b, css: '.so{animation:so 40s linear infinite}@keyframes so{0%,45%{stroke-dashoffset:100}80%,97%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}' });
}

function race({ p, t }) {
  const list = p.languages.slice(0, 5), w = WIDE, h = 72 + Math.max(2, list.length) * 40;
  if (!list.length) return empty(w, 130, t, 'Language Grand Prix', 'No cars on the grid yet');
  let b = '';
  const x0 = 128, x1 = w - 120, lead = list[0].share;
  list.forEach((l, i) => {
    const y = 74 + i * 40, x = x0 + 46 + (x1 - x0 - 46) * (l.share / lead), c = safeColor(l.color, t);
    b += rect(0, y - 17, w, 38, i % 2 ? t.bg : t.sunk) + `<path d="M${x0} ${y + 21}H${x1}" stroke="${t.line}" stroke-dasharray="10 9"/>` + text(20, y + 6, fit(l.name, 13, 100), { size: 13, weight: 600, fill: t.ink });
    b += `<g class="ca" style="--d:${n(x0 - x)}px;animation-duration:${n(2.6 + i * 0.5)}s"><path d="M${n(x - 58)} ${y - 5}h-16M${n(x - 54)} ${y + 5}h-26" stroke="${t.mute}" stroke-width="2" opacity=".7"/><g transform="translate(${n(x - 46)} ${y})"><path d="M0 8V-2L8 -4L15 -12H29L34 -4L46 0V8z" fill="${c}" stroke="${t.ink}" stroke-opacity=".5"/><path d="M17 -9.5h4v5h-8zM24 -9.5h4l3 5h-7z" fill="${t.bg}"/><circle cx="10" cy="9" r="5.5" fill="${t.ink}"/><circle cx="36" cy="9" r="5.5" fill="${t.ink}"/><circle cx="10" cy="9" r="2" fill="${t.bg}"/><circle cx="36" cy="9" r="2" fill="${t.bg}"/></g>${text(x + 40 > x1 ? x1 + 26 : x + 10, y + 6, `${(l.share * 100).toFixed(l.share < 0.1 ? 1 : 0)}%`, { size: 13, fill: t.ink })}</g>`;
  });
  for (let i = 0; i < Math.ceil((list.length * 40) / 8); i++) for (let k = 0; k < 2; k++) b += rect(x1 + (k ? 8 : 0), 57 + i * 8, 8, 8, (i + k) % 2 ? t.ink : t.bg);
  return card({ w, h, t, title: 'Language Grand Prix', note: 'Distance is share of code, next to the leader', desc: list.map((l, i) => `${i + 1}. ${l.name} ${(l.share * 100).toFixed(1)}%`).join(', '), body: b, css: '.ca{animation:ca 3s cubic-bezier(.2,.7,.2,1) both}@keyframes ca{from{transform:translateX(var(--d))}}' });
}

export const toys = [
  { id: 'garden', title: 'Repo garden', size: 'wide', moving: true, about: 'Each repo is a flower. Stars make it grow.', render: garden },
  { id: 'vinyl', title: 'Year on vinyl', size: 'half', moving: true, about: 'Weeks go round, weekdays are the grooves, and it spins.', render: vinyl },
  { id: 'rings', title: 'Tree rings', size: 'half', about: 'A slice of tree with one ring a month.', render: rings },
  { id: 'gazette', title: 'The Daily Commit', size: 'wide', about: 'A front page written from your real activity.', render: gazette },
  { id: 'solar', title: 'Solar system', size: 'wide', moving: true, about: 'Your languages in orbit, sized by how much you write.', render: solar },
  { id: 'hive', title: 'The hive', size: 'half', moving: true, about: 'Eight weeks of honeycomb, with bees.', render: hive },
  { id: 'coffee', title: 'Coffee level', size: 'half', moving: true, about: 'This week against your usual week, by the mug.', render: coffee },
  { id: 'trail', title: 'Mountain trail', size: 'wide', moving: true, about: 'A hiker walks the ups and downs of your year.', render: trail },
  { id: 'bookshelf', title: 'Bookshelf', size: 'wide', about: 'Your repos as books, thicker with every star.', render: bookshelf },
  { id: 'bingo', title: 'Developer bingo', size: 'half', about: 'Sixteen squares that tick themselves off.', render: bingo },
  { id: 'maze', title: 'Daily maze', size: 'half', moving: true, about: 'A new maze every day. Solve it before it solves itself.', render: maze },
  { id: 'metro', title: 'Repo metro', size: 'wide', about: 'A transit map. Lines are languages, stops are repos.', render: metro },
  { id: 'dna', title: 'Commit DNA', size: 'wide', moving: true, about: 'A turning helix with a rung for every week.', render: dna },
  { id: 'race', title: 'Language Grand Prix', size: 'wide', moving: true, about: 'Your top languages race to the line.', render: race },
  { id: 'passport', title: 'Language passport', size: 'half', about: 'A stamp for each language you have visited.', render: passport },
];

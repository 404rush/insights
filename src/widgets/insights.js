import { card, rect, text, cellText, cellWidth, fmt, compact, plural, fit, wrap, n, HALF, WIDE } from '../core/svg.js';
import { DAYS, MONTHS, hourLabel, prettyDate, addDays, seeded } from '../core/data.js';

export const empty = (w, h, t, title, msg) => card({ w, h, t, title, desc: `${title}: ${msg}`, body: wrap(msg, 13, w - 40, 3).map((l, i) => text(20, h / 2 + i * 19, l, { size: 13, fill: t.mute })).join('') });

function overview({ p, t }) {
  const w = HALF, h = 200;
  const big = compact(p.total);
  const rows = [['Commits', p.commits], ['Pull requests', p.prs], ['Reviews', p.reviews], ['Issues', p.issues], ['Stars earned', p.stars], ['Followers', p.followers]];
  let b = cellText(20, 62, big, 7, t.ramp[t.mode === 'dark' ? 4 : 3], 1.4);
  b += text(20, 146, 'contributions', { size: 14, fill: t.ink }) + text(20, 165, 'in the last year', { size: 14, fill: t.mute });
  rows.forEach(([k, v], i) => {
    const y = 66 + i * 22;
    b += text(238, y, k, { size: 13, fill: t.mute }) + text(w - 20, y, v == null ? 'n/a' : fmt(v), { size: 13, fill: t.ink, weight: 600, anchor: 'end' });
  });
  return card({ w, h, t, title: fit(p.name, 15, 300), desc: `${p.login}: ${big} contributions in the last year. ${rows.map(([k, v]) => `${k} ${v ?? 'not available'}`).join(', ')}.`, body: b });
}

function year({ p, t }) {
  const w = WIDE, h = 186, s = 11.6, step = 14.6, x0 = 34, y0 = 62;
  let b = '', prev = '', prevX = -99;
  p.weeks.forEach((col, i) => {
    const m = col[0]?.date.slice(0, 7);
    const x = x0 + i * step;
    if (m && m !== prev) { if (prev && x - prevX > 30 && i < 51) { b += text(x, 54, MONTHS[+m.slice(5) - 1], { size: 11, fill: t.mute }); prevX = x; } prev = m; }
    col.forEach((d) => (b += rect(x, y0 + d.i * step, s, s, t.ramp[d.level], 2)));
  });
  [1, 3, 5].forEach((i) => (b += text(8, y0 + i * step + 9.5, DAYS[i].slice(0, 3), { size: 10, fill: t.mute })));
  return card({ w, h, t, title: 'The last year', note: `${fmt(p.total)} contributions on ${p.activeDays} days`, desc: `Contribution calendar for ${p.login}: ${fmt(p.total)} contributions on ${p.activeDays} days, busiest ${prettyDate(p.best.date)} with ${p.best.count}.`, body: b });
}

function streak({ p, t }) {
  const w = HALF, h = 200, cur = p.streak.days;
  const strip = p.year.slice(-28);
  let b = cellText(20, 56, String(cur), 7, cur ? t.accent : t.mute, 1.4);
  const nx = 32 + cellWidth(String(cur), 7, 1.4);
  b += text(nx, 84, cur === 1 ? 'day in a row' : 'days in a row', { size: 14, fill: t.ink }) + text(nx, 103, cur ? `since ${prettyDate(p.streak.from)}` : 'a commit today starts one', { size: 12, fill: t.mute });
  strip.forEach((d, i) => (b += rect(20 + i * 13.3, 134, 10.8, 10.8, t.ramp[d.level], 2)));
  b += text(20, 176, `Longest: ${plural(p.longest.days, 'day')}`, { size: 13, fill: t.ink, weight: 600 });
  if (p.longest.from) b += text(w - 20, 176, `${prettyDate(p.longest.from)} to ${prettyDate(p.longest.to)}`, { size: 12, fill: t.mute, anchor: 'end' });
  return card({ w, h, t, title: 'Streak', note: 'Last 28 days', desc: `Current streak ${plural(cur, 'day')}. Longest streak ${plural(p.longest.days, 'day')}.`, body: b });
}

function languages({ p, t }) {
  const w = HALF, h = 200;
  if (!p.languages.length) return empty(w, h, t, 'Languages', 'No public code to measure yet');
  const top = p.languages.slice(0, 6);
  const rest = 1 - top.reduce((a, l) => a + l.share, 0);
  const list = rest > 0.004 ? [...top, { name: 'Other', color: t.mute, share: rest }] : top;
  // A waffle with seven rows: one square is about 0.7% of the code.
  const cols = 20, total = cols * 7;
  let left = total;
  const cells = [];
  list.forEach((l, i) => { const k = i === list.length - 1 ? left : Math.min(left, Math.max(1, Math.round(l.share * total))); for (let j = 0; j < k; j++) cells.push(l); left -= k; });
  let b = '';
  const s = 8.4, st = 10;
  cells.forEach((l, i) => (b += rect(20 + Math.floor(i / 7) * st, 58 + (i % 7) * st, s, s, safeColor(l.color, t), 1.5, `stroke="${t.line}" stroke-width=".5"`)));
  b += text(20, 152, 'Each square is about 0.7%', { size: 12, fill: t.mute }) + text(20, 170, 'of the code in public repos', { size: 12, fill: t.mute });
  list.forEach((l, i) => {
    const y = 66 + i * 19;
    b += rect(240, y - 9, 9, 9, safeColor(l.color, t), 1.5, `stroke="${t.line}" stroke-width=".5"`) + text(255, y, fit(l.name, 12.5, 96), { size: 12.5, fill: t.ink }) + text(w - 20, y, `${(l.share * 100).toFixed(l.share < 0.1 ? 1 : 0)}%`, { size: 12.5, fill: t.mute, anchor: 'end' });
  });
  return card({ w, h, t, title: 'Languages', desc: list.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(', '), body: b });
}
export const safeColor = (c, t) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : t.mute);

function activity({ p, t }) {
  const w = WIDE, h = 220, days = p.year.slice(-60), max = Math.max(4, ...days.map((d) => d.count));
  const x0 = 46, x1 = w - 20, y0 = 184, H = 118, st = (x1 - x0) / days.length;
  const tick = max <= 5 ? 2 : max <= 12 ? 5 : max <= 30 ? 10 : max <= 80 ? 25 : Math.ceil(max / 40) * 10;
  let b = '';
  for (let v = 0; v <= max; v += tick) { const y = y0 - (v / max) * H; b += `<path d="M${x0} ${n(y)}H${x1}" stroke="${t.line}" stroke-width="${v ? 0.6 : 1}"/>` + text(x0 - 8, y + 4, fmt(v), { size: 11, fill: t.mute, anchor: 'end' }); }
  const best = days.reduce((a, c) => (c.count > a.count ? c : a), days[0]);
  days.forEach((d, i) => {
    const bh = (d.count / max) * H, x = x0 + i * st + 1.5;
    if (d.count) b += rect(x, y0 - bh, st - 3, bh, d === best ? t.accent : t.ramp[3], 2);
    if (i % 10 === 0) b += text(x + (st - 3) / 2, y0 + 18, `${+d.date.slice(8)} ${MONTHS[+d.date.slice(5, 7) - 1]}`, { size: 11, fill: t.mute, anchor: 'middle' });
  });
  if (best.count) { const bx = Math.max(x0 + 40, Math.min(x1 - 60, x0 + (days.indexOf(best) + 0.5) * st)); b += text(bx, y0 - H - 7, `${fmt(best.count)} on ${prettyDate(best.date).slice(0, -5)}`, { size: 12, fill: t.ink, weight: 600, anchor: 'middle' }); }
  const tot = days.reduce((a, d) => a + d.count, 0);
  return card({ w, h, t, title: 'Last 60 days', note: `${fmt(tot)} contributions`, desc: `Daily contributions over 60 days: ${fmt(tot)} in total, at most ${best.count} in a day.`, body: b });
}

function clock({ p, t }) {
  const w = HALF, h = 230;
  if (!p.stampCount) return empty(w, h, t, 'Coding clock', 'Needs commit times, which only the Action and hosted versions read');
  const cx = 116, cy = 134, r0 = 29, r1 = 66, max = Math.max(...p.hours);
  let b = `<circle cx="${cx}" cy="${cy}" r="${r1}" fill="${t.sunk}"/><circle cx="${cx}" cy="${cy}" r="${r0}" fill="${t.bg}"/>`;
  const at = (r, a) => `${n(cx + r * Math.sin(a))} ${n(cy - r * Math.cos(a))}`;
  const peak = p.hours.indexOf(max);
  p.hours.forEach((c, i) => {
    if (!c) return;
    const a = (i / 24) * 2 * Math.PI + 0.025, z = ((i + 1) / 24) * 2 * Math.PI - 0.025, r = r0 + 2 + (r1 - r0 - 2) * Math.sqrt(c / max);
    b += `<path d="M${at(r0 + 2, a)}L${at(r, a)}A${n(r)} ${n(r)} 0 0 1 ${at(r, z)}L${at(r0 + 2, z)}A${r0 + 2} ${r0 + 2} 0 0 0 ${at(r0 + 2, a)}Z" fill="${i === peak ? t.accent : t.ramp[3]}"/>`;
  });
  [[0, '12 am', 0, -8, 'middle'], [6, '6 am', 6, 4, 'start'], [12, '12 pm', 0, 17, 'middle'], [18, '6 pm', -6, 4, 'end']].forEach(([hr, l, dx, dy, anchor]) => { const a = (hr / 24) * 2 * Math.PI; b += text(cx + r1 * Math.sin(a) + dx, cy - r1 * Math.cos(a) + dy, l, { size: 11, fill: t.mute, anchor }); });
  const share = (a, z) => { let s = 0; for (let i = a; i !== z; i = (i + 1) % 24) s += p.hours[i]; return Math.round((s / p.stampCount) * 100); };
  const parts = [['Morning', share(5, 12)], ['Afternoon', share(12, 17)], ['Evening', share(17, 22)], ['Night', share(22, 5)]];
  b += text(240, 78, `Busiest around ${hourLabel(peak)}`, { size: 14, fill: t.ink, weight: 600 });
  const bestPart = parts.reduce((a, x) => (x[1] > a[1] ? x : a))[0];
  parts.forEach(([k, v], i) => { const y = 108 + i * 26; b += text(240, y, k, { size: 12.5, fill: t.mute }) + rect(308, y - 8, 46, 8, t.sunk, 2) + rect(308, y - 8, 46 * (v / 100), 8, k === bestPart ? t.accent : t.ramp[3], 2) + text(w - 20, y, `${v}%`, { size: 12, fill: t.ink, anchor: 'end' }); });
  b += text(240, 212, `From ${plural(p.stampCount, 'recent commit')}`, { size: 11.5, fill: t.mute });
  return card({ w, h, t, title: 'Coding clock', note: p.zone.replace(/_/g, ' '), desc: `Commits by hour of day. Busiest around ${hourLabel(peak)}. ${parts.map((x) => `${x[0]} ${x[1]}%`).join(', ')}.`, body: b });
}

function week({ p, t }) {
  const w = HALF, h = 230, max = Math.max(1, ...p.byDow.map((d) => d.total));
  const order = [1, 2, 3, 4, 5, 6, 0], top = p.byDow.findIndex((d) => d.total === max);
  let b = '';
  order.forEach((i, k) => {
    const y = 64 + k * 22, d = p.byDow[i];
    b += text(20, y, DAYS[i], { size: 12.5, fill: i === top ? t.ink : t.mute, weight: i === top ? 600 : undefined });
    b += rect(104, y - 11, Math.max(2, 236 * (d.total / max)), 14, i === top ? t.accent : t.ramp[3], 2) + text(112 + Math.max(2, 236 * (d.total / max)), y, fmt(d.total), { size: 12, fill: t.ink });
  });
  return card({ w, h, t, title: top < 0 ? 'No favourite weekday yet' : `${DAYS[top]} does the heavy lifting`, desc: `Contributions by weekday over a year: ${order.map((i) => `${DAYS[i]} ${p.byDow[i].total}`).join(', ')}.`, body: b });
}

const CUP = ['.#######.', '#.#####.#', '#.#####.#', '.#######.', '..#####..', '...###...', '....#....', '..#####..'];
function trophies({ p, t }) {
  const w = WIDE, h = 196;
  const tiers = [['Wood', '#a9744f'], ['Bronze', '#cd7f32'], ['Silver', t.mode === 'dark' ? '#c9d1dc' : '#8793a3'], ['Gold', '#e6b422'], ['Diamond', t.cool]];
  const items = [
    ['Contributor', p.allTime, [1, 100, 500, 2000, 10000], 'contribution'], ['Star catcher', p.stars, [1, 10, 50, 250, 2000], 'star'], ['Maker', p.repoCount, [1, 10, 25, 50, 100], 'repo'],
    ['Polyglot', p.languages.length, [1, 3, 6, 10, 15], 'language'], ['Marathoner', p.longest.days, [2, 7, 30, 100, 365], 'day in a row', 'days in a row'], ['Known face', p.followers, [1, 10, 50, 250, 1000], 'follower'], ['Veteran', Math.floor(p.ageYears), [1, 2, 4, 8, 12], 'year'],
  ];
  let b = rect(0, 124, w, 5, t.line);
  const st = (w - 20) / items.length;
  const said = [];
  items.forEach(([name, v, steps, one, many], i) => {
    const lv = steps.filter((s) => v >= s).length, cx = 10 + st * (i + 0.5), s = 7;
    const col = lv ? tiers[lv - 1][1] : t.sunk;
    CUP.forEach((row, r) => [...row].forEach((c, k) => { if (c === '#') b += rect(cx - 31.5 + k * s, 60 + r * 8, s + 0.3, 8.3, col); }));
    if (lv) b += rect(cx - 10.5, 68, 3.5, 20, '#ffffff', 0, 'opacity=".45"');
    b += text(cx, 149, name, { size: 12.5, fill: t.ink, weight: 600, anchor: 'middle' }) + text(cx, 166, `${compact(v)} ${v === 1 ? one : many || one + 's'}`, { size: 11.5, fill: t.mute, anchor: 'middle' });
    const next = steps[lv];
    b += text(cx, 183, lv ? tiers[lv - 1][0] + (next ? `, next at ${compact(next)}` : ', top tier') : `Unlocks at ${steps[0]}`, { size: 10.5, fill: t.mute, anchor: 'middle' });
    said.push(`${name}: ${lv ? tiers[lv - 1][0] : 'locked'} (${v})`);
  });
  return card({ w, h, t, title: 'Trophy shelf', desc: said.join(', '), body: b });
}

function terminal({ p, t }) {
  const w = WIDE, h = 262, r = seeded(p.login);
  const lines = [['name', p.name], ['on GitHub', p.createdAt ? `since ${prettyDate(p.createdAt.slice(0, 10))}` : 'n/a'], ['repos', `${fmt(p.repoCount)} public, ${fmt(p.stars)} stars`], ['speaks', p.languages.slice(0, 4).map((l) => l.name).join(', ') || 'nothing public yet'], ['uptime', plural(p.streak.days, 'day') + ' in a row'], ['load', `${fmt(p.recent7)} contributions this week`], ['followers', fmt(p.followers)]];
  let b = rect(0, 0, w, 32, t.sunk) + [t.warm, t.accent, t.good].map((c, i) => `<circle cx="${20 + i * 18}" cy="16" r="5" fill="${c}"/>`).join('') + text(w / 2, 20, fit(`${p.login}@github`, 12, 300, true), { size: 12, fill: t.mute, anchor: 'middle', mono: true });
  b += text(24, 60, '$', { size: 14, fill: t.good, mono: true }) + `<g class="ty">${text(40, 60, 'insights --me', { size: 14, fill: t.ink, mono: true })}</g>`;
  // A mirrored 9 by 9 badge drawn from the username, so everyone gets their own.
  let av = '';
  for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) { const v = r(); if (v > 0.46) { const c = v > 0.82 ? t.accent : t.ramp[3]; av += rect(24 + x * 15, 84 + y * 15, 14, 14, c, 1) + (x < 4 ? rect(24 + (8 - x) * 15, 84 + y * 15, 14, 14, c, 1) : ''); } }
  b += `<g class="in">${av}`;
  lines.forEach(([k, v], i) => (b += text(196, 98 + i * 20, k, { size: 14, fill: t.cool, mono: true }) + text(296, 98 + i * 20, fit(v, 14, w - 320, true), { size: 14, fill: t.ink, mono: true })));
  t.ramp.concat([t.accent, t.warm, t.good, t.pink]).forEach((c, i) => (b += rect(196 + i * 22, 230, 20, 10, c)));
  b += `</g>${text(24, 247, '$', { size: 14, fill: t.good, mono: true })}<rect class="cu" x="40" y="235" width="8" height="15" fill="${t.ink}"/>`;
  return card({ w, h, t, desc: `Terminal card for ${p.login}: ${lines.map((l) => l.join(' ')).join(', ')}.`, body: b, css: `.ty{animation:ty 1.1s steps(13) both;clip-path:inset(0 0 0 0)}@keyframes ty{from{clip-path:inset(0 100% 0 0)}}.in{animation:in .1s 1.3s both}@keyframes in{from{opacity:0}}.cu{animation:cu 1.1s steps(1) infinite}@keyframes cu{50%{opacity:0}}` });
}

function repos({ p, t }) {
  const list = [...p.repos].sort((a, b) => b.stars - a.stars || String(b.pushedAt).localeCompare(String(a.pushedAt))).slice(0, 6);
  const w = WIDE, rows = Math.ceil(list.length / 2), h = 56 + Math.max(1, rows) * 74;
  if (!list.length) return empty(w, 130, t, 'Repos', 'No public repos yet');
  let b = '';
  list.forEach((r, i) => {
    const x = 20 + (i % 2) * 405, y = 66 + Math.floor(i / 2) * 74;
    if (i > 1 && !(i % 2)) b += `<path d="M20 ${y - 24}H${w - 20}" stroke="${t.line}"/>`;
    b += text(x, y, fit(r.name, 14, 240), { size: 14, fill: t.ink, weight: 600 }) + text(x + 385, y, plural(r.stars, 'star'), { size: 12.5, fill: t.mute, anchor: 'end' });
    b += text(x, y + 19, fit(r.description || 'No description', 12.5, 380), { size: 12.5, fill: t.mute });
    if (r.lang) b += rect(x, y + 28, 9, 9, safeColor(r.color, t), 1.5, `stroke="${t.line}" stroke-width=".5"`) + text(x + 14, y + 37, r.lang, { size: 12, fill: t.mute });
  });
  return card({ w, h, t, title: 'Repos worth a look', note: `${fmt(p.repoCount)} public in total`, desc: list.map((r) => `${r.name}, ${r.stars} stars`).join('; '), body: b });
}

export const insights = [
  { id: 'overview', title: 'Overview', size: 'half', about: 'Contributions, commits, pull requests, reviews, issues, stars.', render: overview },
  { id: 'streak', title: 'Streak', size: 'half', about: 'Days in a row now, and the longest run ever.', render: streak },
  { id: 'year', title: 'Year grid', size: 'wide', about: 'The contribution calendar, in your theme.', render: year },
  { id: 'languages', title: 'Languages', size: 'half', about: 'Your code as 140 squares, one per 0.7%.', render: languages },
  { id: 'week', title: 'Weekdays', size: 'half', about: 'Which day does the heavy lifting.', render: week },
  { id: 'activity', title: 'Last 60 days', size: 'wide', about: 'Daily contributions, with the best day marked.', render: activity },
  { id: 'clock', title: 'Coding clock', size: 'half', about: 'The hours you commit, in your own time zone.', render: clock },
  { id: 'trophies', title: 'Trophy shelf', size: 'wide', about: 'Seven cups, five tiers each, wood to diamond.', render: trophies },
  { id: 'terminal', title: 'Terminal', size: 'wide', about: 'A neofetch for people, with a badge drawn from your name.', render: terminal },
  { id: 'repos', title: 'Top repos', size: 'wide', about: 'Your six most starred repos.', render: repos },
];

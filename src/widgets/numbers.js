// More of your numbers. Same rules as insights.js: a profile and a theme in, an SVG string out.
import { card, rect, text, cellText, fmt, compact, plural, fit, n, HALF, WIDE } from '../core/svg.js';
import { DAYS, MONTHS, addDays, prettyDate, hourLabel } from '../core/data.js';
import { empty } from './insights.js';

const short = (d) => prettyDate(d).slice(0, -5);
const gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const bars = (t, rows, { x = 110, w = 230, y = 64, step = 22, best } = {}) => {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return rows.map(([k, v], i) => { const Y = y + i * step, bw = v ? Math.max(2, (v / max) * w) : 0, top = best ? k === best : v === max; return text(20, Y, fit(k, 12.5, x - 30), { size: 12.5, fill: top ? t.ink : t.mute, weight: top ? 600 : undefined }) + (bw ? rect(x, Y - 11, bw, 14, top ? t.accent : t.ramp[3], 2) : '') + text(x + bw + 8, Y, compact(v), { size: 12, fill: t.ink }); }).join('');
};

function months({ p, t }) {
  const w = HALF, h = 200, max = Math.max(1, ...p.months.map((m) => m.total)), base = 168, H = 92;
  let b = `<path d="M20 ${base}H${w - 20}" stroke="${t.line}"/>`;
  p.months.forEach((m, i) => {
    const x = 20 + i * 31, bh = (m.total / max) * H, top = m.total === max;
    if (m.total) b += rect(x + 3, base - bh, 23, bh, top ? t.accent : t.ramp[3], 2) + text(x + 14.5, base - bh - 5, m.total < 10000 ? fmt(m.total) : `${Math.round(m.total / 1000)}K`, { size: 10.5, fill: top ? t.ink : t.mute, weight: top ? 600 : undefined, anchor: 'middle' });
    b += text(x + 14.5, base + 16, m.label, { size: 11, fill: t.mute, anchor: 'middle' });
  });
  return card({ w, h, t, title: 'Month by month', note: 'Contributions', desc: p.months.map((m) => `${m.label} ${m.total}`).join(', '), body: b });
}

function pace({ p, t }) {
  const w = WIDE, h = 240, year = p.today.slice(0, 4), prev = String(year - 1), x0 = 56, x1 = w - 116, y0 = 200, H = 138;
  const run = (y) => { let s = 0; return p.past.filter((d) => d.date.startsWith(y)).map((d) => ({ k: gap(`${y}-01-01`, d.date), v: (s += d.count) })); };
  const now = run(year), old = run(prev), max = Math.max(5, now.at(-1)?.v || 0, old.at(-1)?.v || 0);
  const X = (k) => x0 + (k / 365) * (x1 - x0), Y = (v) => y0 - (v / max) * H;
  let b = '';
  const step = 10 ** Math.floor(Math.log10(max)), tick = max / step < 2 ? step / 2 : max / step < 5 ? step : step * 2;
  for (let v = 0; v <= max; v += Math.max(1, tick)) b += `<path d="M${x0} ${n(Y(v))}H${x1}" stroke="${t.line}" stroke-width="${v ? 0.6 : 1}"/>` + text(x0 - 8, Y(v) + 4, compact(v), { size: 11, fill: t.mute, anchor: 'end' });
  MONTHS.forEach((m, i) => (b += text(X(gap(`${year}-01-01`, `${year}-${String(i + 1).padStart(2, '0')}-01`)), y0 + 18, m, { size: 11, fill: t.mute })));
  const line = (a, c, wd) => (a.length ? `<path d="M${a.map((q) => `${n(X(q.k))} ${n(Y(q.v))}`).join('L')}" fill="none" stroke="${c}" stroke-width="${wd}" stroke-linejoin="round"/>` : '');
  b += line(old, t.mute, 1.6) + line(now, t.accent, 2.6);
  const e = now.at(-1), o = old.at(-1);
  let ey = e ? Y(e.v) : 0, oy = o ? Y(o.v) : 0;
  if (e && o && e.k > 300 && Math.abs(ey - oy) < 32) { if (ey <= oy) { ey = Math.min(ey, oy - 32); if (ey < 62) { ey = 62; oy = 94; } } else { oy = Math.min(oy, ey - 32); if (oy < 62) { oy = 62; ey = 94; } } }
  if (e) b += `<circle cx="${n(X(e.k))}" cy="${n(Y(e.v))}" r="4" fill="${t.accent}" stroke="${t.bg}" stroke-width="2"/>` + text(X(e.k) + 10, ey + 1, `${year}`, { size: 12, fill: t.mute }) + text(X(e.k) + 10, ey + 16, fmt(e.v), { size: 13, weight: 600, fill: t.ink });
  if (o) b += text(x1 + 10, oy + 1, prev, { size: 12, fill: t.mute }) + text(x1 + 10, oy + 16, fmt(o.v), { size: 13, fill: t.ink });
  const then = e && o ? old.filter((q) => q.k <= e.k).at(-1)?.v || 0 : 0;
  const note = !e || !o ? 'Running total' : e.v >= then ? `${fmt(e.v - then)} ahead of this day last year` : `${fmt(then - e.v)} behind this day last year`;
  return card({ w, h, t, title: 'This year against last', note, desc: `Running total for ${year}: ${e?.v || 0}. For ${prev}: ${o?.v || 0}.`, body: b });
}

function rhythm({ p, t }) {
  const w = WIDE, h = 250;
  if (!p.stampCount) return empty(w, 130, t, 'Weekly rhythm', 'Needs commit times, which only the Action and hosted versions read');
  const max = Math.max(...p.hourGrid.flat()), order = [1, 2, 3, 4, 5, 6, 0];
  let b = '', best = [0, 0];
  order.forEach((d, r) => {
    b += text(20, 77 + r * 22, DAYS[d], { size: 12, fill: t.mute });
    for (let k = 0; k < 24; k++) { const c = p.hourGrid[d][k]; if (c > p.hourGrid[best[0]][best[1]]) best = [d, k]; b += rect(108 + k * 29.2, 63 + r * 22, 27, 19.6, t.ramp[c ? Math.max(1, Math.ceil((c / max) * 4)) : 0], 3); }
  });
  b += `<rect x="${n(107 + best[1] * 29.2)}" y="${62 + order.indexOf(best[0]) * 22}" width="29" height="21.6" rx="4" fill="none" stroke="${t.accent}" stroke-width="2"/>`;
  for (let k = 0; k < 24; k += 3) b += text(108 + k * 29.2, 232, hourLabel(k), { size: 11, fill: t.mute });
  return card({ w, h, t, title: 'Weekly rhythm', note: `Peak: ${DAYS[best[0]]} around ${hourLabel(best[1])}, ${p.zone.replace(/_/g, ' ')} time`, desc: `Commits by weekday and hour. Busiest on ${DAYS[best[0]]} around ${hourLabel(best[1])}.`, body: b });
}

function records({ p, t }) {
  const w = HALF, h = 220, top = (m) => [...m].reduce((a, c) => (c[1] > a[1] ? c : a), ['', 0]), wk = new Map(), mo = new Map();
  let best = { count: 0 }, rest = { days: 0 }, run = 0, begun = false;
  for (const d of p.past) {
    if (d.count > best.count) best = d;
    const monday = addDays(d.date, -((new Date(d.date).getUTCDay() + 6) % 7));
    wk.set(monday, (wk.get(monday) || 0) + d.count); mo.set(d.date.slice(0, 7), (mo.get(d.date.slice(0, 7)) || 0) + d.count);
    if (d.count) { if (begun && run > rest.days) rest = { days: run, to: d.date }; run = 0; begun = true; } else run++;
  }
  const W = top(wk), M = top(mo), month = (k) => `${MONTHS[+k.slice(5) - 1]} ${k.slice(0, 4)}`;
  const rows = [['Best day', best.count, best.count ? prettyDate(best.date) : ''], ['Best week', W[1], W[1] ? `from ${prettyDate(W[0])}` : ''], ['Best month', M[1], M[1] ? month(M[0]) : ''], ['Longest streak', p.longest.days, 'days'], ['Longest break', rest.days, rest.days ? `days, back on ${prettyDate(rest.to)}` : 'days']];
  let b = '';
  rows.forEach(([k, v, when], i) => { const y = 70 + i * 30; if (i) b += `<path d="M20 ${y - 20}H${w - 20}" stroke="${t.line}"/>`; b += text(20, y, k, { size: 13, fill: t.mute }) + text(172, y, fmt(v), { size: 16, weight: 600, fill: t.ink, anchor: 'end' }) + text(186, y, when, { size: 12.5, fill: t.mute }); });
  return card({ w, h, t, title: 'Personal bests', note: 'All time', desc: rows.map((r) => r.join(' ')).join(', '), body: b });
}

function milestones({ p, t }) {
  const w = WIDE, h = 160, marks = [1, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000], hits = [];
  let s = 0, i = 0;
  for (const d of p.past) { s += d.count; for (; i < marks.length && s >= marks[i]; i++) hits.push([i ? compact(marks[i]) : 'First one', d.date]); }
  const pts = [...(p.createdAt ? [['Joined', p.createdAt.slice(0, 10)]] : []), ...hits.slice(-5)], next = marks[i], perDay = p.year.slice(-28).reduce((a, d) => a + d.count, 0) / 28;
  const st = (w - 150) / Math.max(1, pts.length), y = 92;
  let b = `<path d="M75 ${y}H${n(75 + st * Math.max(0, pts.length - 1))}" stroke="${t.ramp[3]}" stroke-width="3"/>`;
  if (next) b += `<path d="M${n(75 + st * Math.max(0, pts.length - 1))} ${y}H${n(75 + st * pts.length)}" stroke="${t.mute}" stroke-width="2" stroke-dasharray="3 6"/>`;
  pts.forEach(([k, d], j) => { const x = 75 + j * st, last = j === pts.length - 1; b += `<circle cx="${n(x)}" cy="${y}" r="7" fill="${last ? t.accent : t.ramp[3]}" stroke="${t.bg}" stroke-width="2.5"/>` + text(x, y - 18, k, { size: 15, weight: 600, fill: t.ink, anchor: 'middle' }) + text(x, y + 25, prettyDate(d), { size: 11.5, fill: t.mute, anchor: 'middle' }); });
  if (next) { const x = 75 + pts.length * st, left = next - p.allTime, days = perDay ? Math.ceil(left / perDay) : 0; b += `<circle cx="${n(x)}" cy="${y}" r="6.5" fill="${t.bg}" stroke="${t.mute}" stroke-width="2"/>` + text(x, y - 18, compact(next), { size: 15, weight: 600, fill: t.mute, anchor: 'middle' }) + text(x, y + 25, `${fmt(left)} to go`, { size: 11.5, fill: t.ink, anchor: 'middle' }) + (days && days < 1500 ? text(x, y + 42, `about ${plural(days, 'day')}`, { size: 11.5, fill: t.mute, anchor: 'middle' }) : ''); }
  return card({ w, h, t, title: 'Milestones', note: `${fmt(p.allTime)} contributions so far`, desc: pts.map((q) => q.join(' on ')).join(', '), body: b });
}

function hundred({ p, t }) {
  const w = HALF, h = 230, d = p.year.slice(-100), on = d.filter((x) => x.count).length;
  let b = '';
  d.forEach((x, i) => (b += rect(20 + (i % 10) * 16.4, 52 + Math.floor(i / 10) * 16.4, 14, 14, t.ramp[x.level], 2.5)));
  const last = d.slice(-10).filter((x) => x.count).length;
  b += cellText(212, 58, String(on), 7, t.accent, 1.4) + text(212, 139, 'of the last 100 days', { size: 15, fill: t.ink, weight: 600 }) + text(212, 162, `${last} of the last 10`, { size: 13, fill: t.mute }) + text(212, 182, `First square: ${short(d[0].date)}`, { size: 13, fill: t.mute });
  return card({ w, h, t, title: 'Showing up', desc: `Active on ${on} of the last 100 days.`, body: b });
}

function mix({ p, t }) {
  const w = HALF, h = 200, all = [['Commits', p.commits], ['Pull requests', p.prs], ['Reviews', p.reviews], ['Issues', p.issues]];
  if (p.commits == null) return empty(w, h, t, 'Contribution mix', 'Fills in once this runs with a token');
  const sum = all.reduce((a, x) => a + x[1], 0);
  if (!sum) return empty(w, h, t, 'Contribution mix', 'Nothing in the last year yet');
  const col = [t.ramp[3], t.accent, t.good, t.pink], lead = all.reduce((a, x) => (x[1] > a[1] ? x : a));
  let x = 20, b = '';
  const some = all.filter((q) => q[1]).length, room = w - 40 - (some - 1) * 3 - some * 3;
  all.forEach(([k, v], i) => { if (v) { const bw = 3 + (v / sum) * room; b += rect(x, 54, bw, 26, col[i], 3); x += bw + 3; } const y = 112 + i * 22; b += rect(20, y - 10, 11, 11, col[i], 2) + text(40, y, k, { size: 13, fill: t.ink }) + text(300, y, fmt(v), { size: 13, fill: t.ink, weight: 600, anchor: 'end' }) + text(w - 20, y, `${((v / sum) * 100).toFixed(v / sum < 0.1 ? 1 : 0)}%`, { size: 13, fill: t.mute, anchor: 'end' }); });
  return card({ w, h, t, title: `Mostly ${lead[0].toLowerCase()}`, note: 'Last year', desc: all.map((q) => q.join(' ')).join(', '), body: b });
}

function years({ p, t }) {
  const rows = p.years.slice(-6).reverse().map((y) => [y.year, y.total]), h = 76 + Math.max(4, rows.length) * 22;
  if (!rows.length) return empty(HALF, h, t, 'Year by year', 'No contributions yet');
  return card({ w: HALF, h, t, title: 'Year by year', note: `${fmt(p.allTime)} all time`, desc: rows.map((r) => r.join(': ')).join(', '), body: bars(t, rows, { x: 70, w: 250 }) });
}

function stars({ p, t }) {
  const list = [...p.repos].filter((r) => r.stars).sort((a, b) => b.stars - a.stars).slice(0, 6), h = 76 + 4 * 22 + Math.max(0, list.length - 4) * 22;
  if (!list.length) return empty(HALF, h, t, 'Where the stars are', 'No stars yet. The first one is the hardest.');
  return card({ w: HALF, h, t, title: 'Where the stars are', note: plural(p.stars, 'star'), desc: list.map((r) => `${r.name} ${r.stars}`).join(', '), body: bars(t, list.map((r) => [r.name, r.stars]), { x: 138, w: 200, best: list[0].name }) });
}

function lifelines({ p, t }) {
  const list = [...p.repos].filter((r) => Date.parse(r.createdAt) && Date.parse(r.pushedAt)).sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt))).slice(0, 8).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  const w = WIDE, h = 84 + Math.max(2, list.length) * 24;
  if (!list.length) return empty(w, 130, t, 'Project lifelines', 'No public repos yet');
  const a = Date.parse(list[0].createdAt), z = Math.max(a + 864e5, Date.parse(p.today) + 864e5), x0 = 180, x1 = w - 30, X = (d) => x0 + ((Math.min(z, Math.max(a, d)) - a) / (z - a)) * (x1 - x0), base = 54 + list.length * 24;
  let b = '';
  const span = (z - a) / 864e5, step = span > 1500 ? 12 : span > 500 ? 6 : span > 200 ? 3 : span > 60 ? 1 : 0;
  if (step) for (let q = new Date(Date.UTC(new Date(a).getUTCFullYear(), 0, 1)); q < z; q.setUTCMonth(q.getUTCMonth() + step)) if (+q >= a) b += `<path d="M${n(X(+q))} 48V${base}" stroke="${t.line}" stroke-width=".7"/>` + (X(+q) < x1 - 24 ? text(X(+q), base + 16, `${MONTHS[q.getUTCMonth()]} ${String(q.getUTCFullYear()).slice(2)}`, { size: 11, fill: t.mute, anchor: 'middle' }) : '');
  list.forEach((r, i) => { const y = 62 + i * 24, s = X(Date.parse(r.createdAt)), e = Math.max(s + 6, X(Date.parse(r.pushedAt))), live = z - Date.parse(r.pushedAt) < 31 * 864e5; b += text(x0 - 12, y + 5, fit(r.name, 12.5, 150), { size: 12.5, fill: live ? t.ink : t.mute, weight: live ? 600 : undefined, anchor: 'end' }) + rect(s, y - 5, e - s, 11, live ? t.accent : t.ramp[3], 3); });
  return card({ w, h, t, title: 'Project lifelines', note: 'From creation to latest push, active ones highlighted', desc: list.map((r) => `${r.name} from ${String(r.createdAt).slice(0, 10)} to ${String(r.pushedAt).slice(0, 10)}`).join(', '), body: b });
}

export const numbers = [
  { id: 'months', title: 'Month by month', size: 'half', about: 'Twelve months of contributions, best one marked.', render: months },
  { id: 'records', title: 'Personal bests', size: 'half', about: 'Best day, week and month, longest streak and longest break.', render: records },
  { id: 'pace', title: 'Year against year', size: 'wide', about: 'Your running total this year, next to last year.', render: pace },
  { id: 'rhythm', title: 'Weekly rhythm', size: 'wide', about: 'Commits by weekday and hour, in your own time zone.', render: rhythm },
  { id: 'hundred', title: 'Showing up', size: 'half', about: 'How many of the last 100 days had a contribution.', render: hundred },
  { id: 'mix', title: 'Contribution mix', size: 'half', about: 'Commits, pull requests, reviews and issues as shares.', render: mix },
  { id: 'milestones', title: 'Milestones', size: 'wide', about: 'The day you passed 100, 500, 1,000, and when the next is due.', render: milestones },
  { id: 'years', title: 'Year by year', size: 'half', about: 'Totals for up to six years.', render: years },
  { id: 'stars', title: 'Where the stars are', size: 'half', about: 'Which repos earned them.', render: stars },
  { id: 'lifelines', title: 'Project lifelines', size: 'wide', about: 'When each repo began and when you last pushed to it.', render: lifelines },
];

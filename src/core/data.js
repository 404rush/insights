// A "profile" is the plain object that src/fetch.js returns. derive() works out what the widgets need from it.

export function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const iso = (d) => d.toISOString().slice(0, 10);
export const addDays = (s, k) => iso(new Date(Date.parse(s + 'T00:00:00Z') + k * 864e5));
export const dow = (s) => new Date(s + 'T00:00:00Z').getUTCDay();
export const prettyDate = (s) => `${+s.slice(8)} ${MONTHS[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
export const hourLabel = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
const sum = (a) => a.reduce((x, y) => x + y, 0);

export function safeZone(tz) {
  try { new Intl.DateTimeFormat('en-GB', { timeZone: tz }); return tz || 'UTC'; } catch { return 'UTC'; }
}

export function derive(p, { now = new Date(), tz } = {}) {
  const zone = safeZone(tz || p.tz || 'UTC');
  const localToday = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const counts = new Map((p.days || []).map((d) => [d.date, d.count]));
  const last = [...counts.keys()].sort().at(-1);
  // GitHub's calendar can be a day behind or ahead of the reader's zone.
  const today = last && last < localToday && last >= addDays(localToday, -2) ? last : localToday;

  const start = addDays(today, -dow(today) - 52 * 7);
  const weeks = [];
  for (let w = 0, d = start; w < 53; w++) {
    const col = [];
    for (let i = 0; i < 7; i++, d = addDays(d, 1)) if (d <= today) col.push({ date: d, count: counts.get(d) || 0, w, i });
    weeks.push(col);
  }
  const year = weeks.flat().slice(-365);
  const nonzero = year.filter((d) => d.count).map((d) => d.count).sort((a, b) => a - b);
  const q = (f) => nonzero[Math.min(nonzero.length - 1, Math.floor(nonzero.length * f))] || 1;
  const cuts = [q(0.35), q(0.65), q(0.88)];
  const level = (c) => (c <= 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);
  weeks.flat().forEach((d) => (d.level = level(d.count)));

  const allDates = [...counts.keys()].filter((d) => d <= today).sort();
  let longest = { days: 0, from: null, to: null };
  let run = 0;
  let from = null;
  if (allDates.length) for (let d = allDates[0]; d <= today; d = addDays(d, 1)) {
    if (counts.get(d) > 0) { if (!run) from = d; run++; if (run > longest.days) longest = { days: run, from, to: d }; } else run = 0;
  }
  let cur = 0;
  let c = counts.get(today) > 0 ? today : addDays(today, -1);
  const curEnd = c;
  while (counts.get(c) > 0) { cur++; c = addDays(c, -1); }

  const byDow = DAYS.map((_, i) => {
    const list = year.filter((d) => dow(d.date) === i);
    return { total: sum(list.map((d) => d.count)), active: list.filter((d) => d.count).length, days: list.length };
  });
  const months = [];
  for (let k = 11; k >= 0; k--) {
    const m = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1 - k, 1));
    const key = iso(m).slice(0, 7);
    const list = [...counts].filter(([d]) => d.startsWith(key) && d <= today);
    months.push({ key, label: MONTHS[m.getUTCMonth()], total: sum(list.map((x) => x[1])), active: list.filter((x) => x[1]).length });
  }
  const local = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long', hour: '2-digit', hourCycle: 'h23' });
  const hours = Array(24).fill(0);
  const hourGrid = DAYS.map(() => Array(24).fill(0));
  for (const s of p.stamps || []) {
    const part = Object.fromEntries(local.formatToParts(new Date(s)).map((x) => [x.type, x.value]));
    const h = +part.hour % 24;
    hours[h]++; hourGrid[DAYS.indexOf(part.weekday)][h]++;
  }
  const past = allDates.map((d) => ({ date: d, count: counts.get(d) }));
  const years = [];
  for (const d of past) { const y = d.date.slice(0, 4); if (years.at(-1)?.year !== y) years.push({ year: y, total: 0 }); years.at(-1).total += d.count; }
  while (years.length > 1 && !years[0].total) years.shift();

  const langs = [...(p.languages || [])].filter((l) => l.size > 0).sort((a, b) => b.size - a.size);
  const langTotal = sum(langs.map((l) => l.size)) || 1;
  const repos = [...(p.repos || [])];
  const total = sum(year.map((d) => d.count));
  return {
    login: p.login, name: p.name || p.login, bio: p.bio || '', createdAt: p.createdAt, zone, today, weeks, year, months, byDow, hours, hourGrid, past, years,
    stampCount: (p.stamps || []).length, total, allTime: sum([...counts].filter(([d]) => d <= today).map((x) => x[1])),
    activeDays: nonzero.length, best: year.reduce((a, b) => (b.count > a.count ? b : a), year[0]),
    streak: { days: cur, from: cur ? addDays(curEnd, 1 - cur) : null }, longest,
    recent7: sum(year.slice(-7).map((d) => d.count)), recent14: sum(year.slice(-14).map((d) => d.count)),
    idle: (() => { const i = [...year].reverse().findIndex((d) => d.count); return i < 0 ? 365 : i; })(),
    languages: langs.map((l) => ({ ...l, share: l.size / langTotal })), repos,
    stars: p.stars ?? sum(repos.map((r) => r.stars || 0)), repoCount: p.repoCount ?? repos.length,
    followers: p.followers ?? 0, commits: p.commits ?? null, prs: p.prs ?? null, issues: p.issues ?? null, reviews: p.reviews ?? null,
    ageYears: p.createdAt ? (Date.parse(today) - Date.parse(p.createdAt)) / 3.15576e10 : 0,
  };
}

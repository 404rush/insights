// Bug sweeper. One shared field, and the first square anyone opens is always safe.
import { card, rect, text, HALF } from '../core/svg.js';

export const W = 9;
export const H = 7;
export const BUGS = 10;
const near = (i) => { const x = i % W, y = Math.floor(i / W), o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < W && y + b >= 0 && y + b < H) o.push((y + b) * W + x + a); return o; };
export const fresh = () => ({ bugs: null, open: [], flags: [], over: null, last: null, by: [], score: { cleared: 0, bitten: 0 } });
export const cell = (i) => `${'ABCDEFGHI'[i % W]}${Math.floor(i / W) + 1}`;
export const parse = (title) => { const m = /^mines:\s*(flag\s+)?([a-i])\s*([1-7])\s*$/i.exec(title); return m ? { flag: !!m[1], i: (+m[3] - 1) * W + 'abcdefghi'.indexOf(m[2].toLowerCase()) } : null; };
const count = (s, i) => near(i).filter((j) => s.bugs.includes(j)).length;
export function play(state, { i, flag }, user, rng = Math.random) {
  let s = structuredClone(state || fresh());
  if (s.over) s = { ...fresh(), score: s.score };
  if (s.open.includes(i)) return { state: s, ok: false, say: `${cell(i)} is open already.` };
  s.by = [user, ...s.by.filter((u) => u !== user)].slice(0, 5); s.last = i;
  if (flag) { const had = s.flags.includes(i); s.flags = had ? s.flags.filter((j) => j !== i) : [...s.flags, i]; return { state: s, ok: true, say: `${had ? 'Took the flag off' : 'Put a flag on'} ${cell(i)}.` }; }
  if (s.flags.includes(i)) return { state: s, ok: false, say: `${cell(i)} has a flag. Take the flag off first if you are sure.` };
  if (!s.bugs) { const safe = new Set([i, ...near(i)]), pool = Array.from({ length: W * H }, (_, j) => j).filter((j) => !safe.has(j)); s.bugs = []; while (s.bugs.length < BUGS) s.bugs.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]); }
  if (s.bugs.includes(i)) { s.over = 'bitten'; s.score.bitten++; return { state: s, ok: true, say: `${cell(i)} had a bug in it. The next move starts a new field.` }; }
  const q = [i], before = s.open.length;
  while (q.length) { const c = q.pop(); if (s.open.includes(c) || s.flags.includes(c)) continue; s.open.push(c); if (!count(s, c)) q.push(...near(c)); }
  if (s.open.length === W * H - BUGS) { s.over = 'cleared'; s.score.cleared++; return { state: s, ok: true, say: `${cell(i)} was the last one. Field cleared! The next move starts a new field.` }; }
  const k = s.open.length - before;
  return { state: s, ok: true, say: `Opened ${k} square${k > 1 ? 's' : ''}. ${W * H - BUGS - s.open.length} safe ones left.` };
}
export function draw(state, t) {
  const s = state || fresh(), w = HALF, h = 372, k = 38, x0 = 44, y0 = 66, num = t.mode === 'dark' ? [0, t.cool, t.good, t.warm, t.pink] : [0, '#0b6a94', '#3d6816', '#b0243f', '#6639b0'];
  let b = '';
  for (let i = 0; i < W * H; i++) {
    const x = x0 + (i % W) * k, y = y0 + Math.floor(i / W) * k, open = s.open.includes(i), bug = s.over && s.bugs?.includes(i), cx = x + 18, cy = y + 18;
    b += rect(x, y, 36, 36, bug && s.last === i ? t.warm : open ? t.sunk : t.ramp[2], 4);
    if (bug) b += `<ellipse cx="${cx}" cy="${cy + 1}" rx="7" ry="9" fill="${t.bg}" stroke="${t.ink}" stroke-width="1.5"/><path d="M${cx} ${cy - 8}v18M${cx - 7} ${cy - 3}l-5 -3M${cx - 7} ${cy + 2}h-6M${cx - 6} ${cy + 6}l-5 4M${cx + 7} ${cy - 3}l5 -3M${cx + 7} ${cy + 2}h6M${cx + 6} ${cy + 6}l5 4" stroke="${t.ink}" stroke-width="1.5"/>`;
    else if (open) { const c = count(s, i); if (c) b += text(cx, cy + 6, c, { size: 17, weight: 700, fill: num[Math.min(4, c)], anchor: 'middle' }); } else if (s.flags.includes(i)) b += `<path d="M${cx - 4} ${cy + 10}v-20l13 6l-13 6" fill="${t.accent}" stroke="${t.ink}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if (i === s.last && !bug) b += `<rect x="${x + 1}" y="${y + 1}" width="34" height="34" rx="3.5" fill="none" stroke="${t.ink}" stroke-width="2"/>`;
  }
  for (let x = 0; x < W; x++) b += text(x0 + x * k + 18, 58, 'ABCDEFGHI'[x], { size: 12, weight: 600, fill: t.mute, anchor: 'middle' });
  for (let y = 0; y < H; y++) b += text(30, y0 + y * k + 23, y + 1, { size: 12, weight: 600, fill: t.mute, anchor: 'middle' });
  const status = s.over === 'cleared' ? 'Field cleared. Any move starts a new one.' : s.over ? 'Bitten. Any move starts a new field.' : s.open.length ? `${W * H - BUGS - s.open.length} safe squares left${s.by[0] ? `. Last move by ${s.by[0]}` : ''}` : `${BUGS} bugs hiding. The first square is safe.`;
  return card({ w, h, t, title: 'Bug sweeper', note: `Cleared ${s.score.cleared}, bitten ${s.score.bitten}`, desc: status, body: b + text(20, 354, status, { size: 13, fill: t.ink }) });
}

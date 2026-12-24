// Four in a row. Visitors share the red side, a small search plays yellow.
import { card, text, plural, HALF } from '../core/svg.js';

const W = 7, H = 6, at = (c, r) => r * W + c;
const LINES = [];
for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
  const l = [0, 1, 2, 3].map((k) => [c + dc * k, r + dr * k]);
  if (l.every(([x, y]) => x >= 0 && x < W && y >= 0 && y < H)) LINES.push(l.map(([x, y]) => at(x, y)));
}
export const fresh = () => ({ board: Array(W * H).fill(0), over: null, line: null, last: null, by: [], score: { visitors: 0, bot: 0, draws: 0 } });
const drop = (b, c) => { for (let r = 0; r < H; r++) if (!b[at(c, r)]) return at(c, r); return -1; };
const winLine = (b, who) => LINES.find((l) => l.every((i) => b[i] === who));

function value(b) {
  let v = 0;
  for (const l of LINES) { let me = 0, you = 0; for (const i of l) { if (b[i] === 2) me++; else if (b[i] === 1) you++; } if (!you) v += [0, 1, 4, 16, 0][me]; if (!me) v -= [0, 1, 4, 18, 0][you]; }
  return v;
}
function search(b, depth, a, z, who) {
  if (winLine(b, 3 - who)) return who === 2 ? -1000 - depth : 1000 + depth;
  if (!depth) return value(b);
  let best = who === 2 ? -Infinity : Infinity, moved = false;
  for (const c of [3, 2, 4, 1, 5, 0, 6]) {
    const i = drop(b, c); if (i < 0) continue;
    moved = true; b[i] = who; const v = search(b, depth - 1, a, z, 3 - who); b[i] = 0;
    if (who === 2) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); z = Math.min(z, v); }
    if (a >= z) break;
  }
  return moved ? best : 0;
}
export function reply(b, depth = 5) {
  let pick = -1, best = -Infinity;
  for (const c of [3, 2, 4, 1, 5, 0, 6]) { const i = drop(b, c); if (i < 0) continue; b[i] = 2; const v = search(b, depth, -Infinity, Infinity, 1); b[i] = 0; if (v > best) { best = v; pick = c; } }
  return pick;
}

export const parse = (title) => { const m = /^four:\s*([1-7])\s*$/i.exec(title); return m ? { col: +m[1] - 1 } : null; };
export function play(state, { col }, user) {
  let s = structuredClone(state || fresh());
  if (s.over) s = { ...fresh(), score: s.score };
  const i = drop(s.board, col);
  if (i < 0) return { state: s, say: `Column ${col + 1} is full. Pick another one.`, ok: false };
  const end = (who, l) => { s.over = who; s.line = l || null; s.score[who]++; };
  s.board[i] = 1; s.last = i; s.by = [user, ...s.by.filter((u) => u !== user)].slice(0, 5);
  let l = winLine(s.board, 1);
  if (l) { end('visitors', l); return { state: s, ok: true, say: `Four in a row! You won it for the visitors, @${user}. The next move starts a new game.` }; }
  if (s.board.every(Boolean)) { end('draws'); return { state: s, ok: true, say: 'The board is full, so this one is a draw. The next move starts a new game.' }; }
  const c = reply(s.board), j = drop(s.board, c);
  s.board[j] = 2; s.last = j; l = winLine(s.board, 2);
  if (l) { end('bot', l); return { state: s, ok: true, say: `You played column ${col + 1}. The bot played ${c + 1} and won. The next move starts a new game.` }; }
  if (s.board.every(Boolean)) end('draws');
  return { state: s, ok: true, say: `You played column ${col + 1} and the bot answered with ${c + 1}. The board on the README updates within a few minutes.` };
}
export function draw(state, t) {
  const s = state || fresh(), w = HALF, h = 372, c0 = 44, st = 46;
  const red = t.warm, yellow = t.mode === 'dark' ? '#f2c14e' : '#e0a100';
  let b = `<rect x="20" y="66" width="370" height="260" rx="8" fill="${t.ramp[1]}"/>`;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const v = s.board[at(c, r)], x = c0 + 23 + c * st, y = 86 + 10 + (H - 1 - r) * 40;
    b += `<circle cx="${x}" cy="${y}" r="16" fill="${v === 1 ? red : v === 2 ? yellow : t.bg}"/>`;
    if (v === 2) b += `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${t.bg}" stroke-opacity=".55" stroke-width="2"/>`;
    if (at(c, r) === s.last || s.line?.includes(at(c, r))) b += `<circle cx="${x}" cy="${y}" r="17.5" fill="none" stroke="${t.ink}" stroke-width="2.5"/>`;
  }
  for (let c = 0; c < W; c++) b += text(c0 + 23 + c * st, 58, c + 1, { size: 13, weight: 600, fill: t.mute, anchor: 'middle' });
  const status = s.over === 'visitors' ? 'Visitors won. Any move starts a new game.' : s.over === 'bot' ? 'The bot won. Any move starts a new game.' : s.over ? 'A draw. Any move starts a new game.' : s.board.some(Boolean) ? `Your move, red${s.by[0] ? `. Last played by ${s.by[0]}` : ''}` : 'Your move. Visitors play red.';
  b += text(20, 352, status, { size: 13, fill: t.ink });
  return card({ w, h, t, title: 'Four in a row', note: `Visitors ${s.score.visitors}, bot ${s.score.bot}`, desc: `${status} Score: ${plural(s.score.visitors, 'win')} for visitors, ${s.score.bot} for the bot.`, body: b });
}

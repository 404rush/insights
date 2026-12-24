// Pixel wall. Every visitor can paint one square at a time.
import { card, rect, text, fmt, HALF } from '../core/svg.js';

export const SIZE = 32;
export const ROWS = 24;
export const COLOURS = { white: '#f4f4f4', grey: '#8b93a7', black: '#1b1b22', red: '#e5484d', orange: '#f59e0b', yellow: '#f6d74a', lime: '#8fd14f', green: '#2f9e62', cyan: '#46c7d9', blue: '#4177e8', purple: '#8a5cd6', pink: '#f28cc0' };
export const fresh = () => ({ cells: {}, count: 0, by: [] });
export const parse = (title) => {
  const m = /^wall:\s*(\d{1,2})\s*,\s*(\d{1,2})\s*,?\s*([a-z]+)\s*$/i.exec(title);
  if (!m) return null;
  const x = +m[1], y = +m[2], colour = m[3].toLowerCase();
  return x >= 1 && x <= SIZE && y >= 1 && y <= ROWS && Object.hasOwn(COLOURS, colour) ? { x, y, colour } : null;
};
export function play(state, { x, y, colour }, user) {
  const s = structuredClone(state || fresh());
  s.cells[`${x},${y}`] = colour; s.count++; s.by = [user, ...s.by.filter((u) => u !== user)].slice(0, 5);
  return { state: s, ok: true, say: `Painted ${x},${y} ${colour}. That is pixel number ${fmt(s.count)}. The wall on the README updates within a few minutes.` };
}
export function draw(state, t) {
  const s = state || fresh(), w = HALF, h = 372, k = 11, x0 = 30, y0 = 58;
  let b = rect(x0, y0, SIZE * k, ROWS * k, t.sunk);
  for (const [p, c] of Object.entries(s.cells)) { const [x, y] = p.split(',').map(Number); if (Object.hasOwn(COLOURS, c)) b += rect(x0 + (x - 1) * k, y0 + (y - 1) * k, k + 0.2, k + 0.2, COLOURS[c]); }
  let g = '';
  for (let i = 0; i <= SIZE; i++) g += `M${x0 + i * k} ${y0}v${ROWS * k}`;
  for (let i = 0; i <= ROWS; i++) g += `M${x0} ${y0 + i * k}h${SIZE * k}`;
  b += `<path d="${g}" stroke="${t.line}" stroke-width=".5" opacity=".7"/>`;
  [1, 8, 16, 24, 32].forEach((i) => (b += text(x0 + (i - 0.5) * k, y0 - 5, i, { size: 9.5, fill: t.mute, anchor: 'middle' })));
  [1, 8, 16, 24].forEach((i) => (b += text(x0 - 5, y0 + i * k - 2, i, { size: 9.5, fill: t.mute, anchor: 'end' })));
  b += text(20, 352, s.by.length ? `Last painters: ${s.by.slice(0, 3).join(', ')}` : 'Blank so far. Be the first to paint a square.', { size: 13, fill: t.ink });
  return card({ w, h, t, title: 'Pixel wall', note: `${fmt(s.count)} painted`, desc: `A shared ${SIZE} by ${ROWS} pixel wall with ${Object.keys(s.cells).length} squares filled.`, body: b });
}

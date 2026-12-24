// Drawing helpers. Pure strings, so the same code runs in Node, on edge hosts and in a browser.

export const esc = (s) =>
  String(s ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const HALF = 410;
export const WIDE = 830;
const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace`;

export const n = (v) => Math.round(v * 100) / 100;
export const plural = (c, one, many = one + 's') => `${fmt(c)} ${c === 1 ? one : many}`;
export const fmt = (v) => (v == null ? '-' : Math.round(v).toLocaleString('en-US'));
export const compact = (v) => (v < 10000 ? fmt(v) : v < 1e6 ? `${n(Math.round(v / 100) / 10)}K` : `${n(Math.round(v / 1e5) / 10)}M`);

const wide = /[mwMW@%]/;
const thin = /[iljtfrI.,:;'|! ()]/;
export function textWidth(s, size, mono = false) {
  let w = 0;
  for (const c of String(s)) w += mono ? 0.6 : c.codePointAt(0) > 0x2e80 ? 1 : wide.test(c) ? 0.86 : thin.test(c) ? 0.31 : /[A-Z]/.test(c) ? 0.67 : 0.55;
  return w * size;
}
export function fit(s, size, max, mono = false) {
  const chars = [...String(s ?? '')];
  if (textWidth(chars.join(''), size, mono) <= max) return chars.join('');
  while (chars.length && textWidth(chars.join('') + '...', size, mono) > max) chars.pop();
  return chars.join('').trimEnd() + '...';
}
export function wrap(s, size, max, lines = 3) {
  const out = [];
  let line = '';
  for (const word of String(s).split(/\s+/)) {
    if (line && textWidth(`${line} ${word}`, size) > max) { out.push(line); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) out.push(line);
  if (out.length > lines) return [...out.slice(0, lines - 1), fit(out.slice(lines - 1).join(' '), size, max)];
  return out;
}

export const rect = (x, y, w, h, fill, r = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}"${r ? ` rx="${r}"` : ''} fill="${fill}"${extra ? ' ' + extra : ''}/>`;

export function text(x, y, s, { size = 13, fill, weight, anchor, mono, extra = '' } = {}) {
  return `<text x="${n(x)}" y="${n(y)}" font-size="${size}"${fill ? ` fill="${fill}"` : ''}${weight ? ` font-weight="${weight}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}${mono ? ' class="m"' : ''}${extra ? ' ' + extra : ''}>${esc(s)}</text>`;
}

// Figures and headings are set in squares on a grid seven rows tall, the same as a contribution graph.
const G = {
  0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010',
  5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100',
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111',
  F: '11111100001000011110100001000010000', G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100',
  K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001100011100110101100111000110001', O: '01110100011000110001100011000101110',
  P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
  U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001', Y: '10001100011000101010001000010000100',
  Z: '11111000010001000100010001000011111', ',': '00000000000000000000000000010000100', '.': '00000000000000000000000000000000100', '-': '00000000000000011111000000000000000', '%': '11000110010001000100010001001100011',
  '?': '01110100010000100010001000000000100', '!': '00100001000010000100001000000000100', '_': '00000000000000000000000000000011111', "'": '00100001000000000000000000000000000', ' ': '00000000000000000000000000000000000', '+': '00000001000010011111001000010000000', '#': '01010010101111101010111110101001010',
};
const NARROW = { ',': [1, 3], '.': [1, 3], ' ': [0, 3], 1: [1, 4], I: [1, 4], '!': [1, 4], "'": [1, 4] };
export function glyphColumns(str) {
  const cols = [];
  for (const ch of String(str).toUpperCase()) {
    const g = Object.hasOwn(G, ch) ? G[ch] : G['?'];
    const [a, b] = Object.hasOwn(NARROW, ch) ? NARROW[ch] : [0, 5];
    for (let c = a; c < b; c++) cols.push(Array.from({ length: 7 }, (_, r) => g[r * 5 + c] === '1'));
    cols.push(Array(7).fill(false));
  }
  cols.pop();
  return cols;
}
export const cellWidth = (str, size, gap = size * 0.18) => glyphColumns(str).length * (size + gap) - gap;
export function cellText(x, y, str, size, fill, gap = size * 0.18) {
  const step = size + gap;
  let d = '';
  glyphColumns(str).forEach((col, c) => col.forEach((on, r) => { if (on) d += `M${n(x + c * step)} ${n(y + r * step)}h${n(size)}v${n(size)}h-${n(size)}z`; }));
  return `<path d="${d}" fill="${fill}"/>`;
}

export function card({ w, h, t, title, note, desc, body, css = '', defs = '', border = true, bare = false }) {
  const label = title ? text(20, 31, title, { size: 15, weight: 600, fill: t.ink }) : '';
  const side = note ? text(w - 20, 31, note, { size: 12, fill: t.mute, anchor: 'end' }) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d"><title id="t">${esc(title || desc)}</title><desc id="d">${esc(desc)}</desc><style>text{font-family:${SANS};font-variant-numeric:tabular-nums}.m{font-family:${MONO};white-space:pre}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs><clipPath id="c"><rect width="${w}" height="${h}" rx="8"/></clipPath>${defs}</defs><g clip-path="url(#c)">${bare ? '' : rect(0, 0, w, h, t.bg)}${body}${label}${side}</g>${border && !bare ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="7.5" fill="none" stroke="${t.line}"/>` : ''}</svg>`;
}

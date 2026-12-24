// Code word. Everybody guesses one letter at a time before the laptop battery runs out.
import { card, rect, text, HALF } from '../core/svg.js';

export const WORDS = [['COMPILER', 'turns source into something that runs'], ['VARIABLE', 'a name for a value that changes its mind'], ['RECURSION', 'see recursion'], ['TERMINAL', 'black window, blinking cursor'], ['REFACTOR', 'same behaviour, less shame'], ['BOOLEAN', 'only two opinions'], ['KEYBOARD', 'you are probably near one'], ['DEBUGGER', 'steps in, steps over, steps out'], ['PIPELINE', 'goes green if you are lucky'], ['ALGORITHM', 'a recipe for machines'], ['CONTAINER', 'works on every machine'], ['MERGE', 'two become one, with conflicts'], ['SYNTAX', 'the grammar police live here'], ['PACKET', 'small parcel, long journey'], ['LAMBDA', 'a function with no name'], ['POINTER', 'knows where it is, not what it is'], ['OVERFLOW', 'too much, in a stack or a buffer'], ['REGEX', 'now you have two problems'], ['FIREWALL', 'polite but firm doorman'], ['CACHE', 'remembers so you do not have to'], ['MATRIX', 'rows, columns and a red pill'], ['PYTHON', 'a snake that likes whitespace'], ['BRANCH', 'grows on a repo'], ['ITERATOR', 'one more, one more, one more']];
export const LIVES = 7;
export const fresh = (rng = Math.random, last = -1) => { let i = Math.floor(rng() * WORDS.length); if (i === last) i = (i + 1) % WORDS.length; return { i, used: '', over: null, by: [], score: { solved: 0, lost: 0 } }; };
const misses = (s) => [...s.used].filter((c) => !WORDS[s.i][0].includes(c)).length;
export const parse = (title) => { const m = /^word:\s*([a-z])\s*$/i.exec(title); return m ? { letter: m[1].toUpperCase() } : null; };
export function play(state, { letter }, user, rng = Math.random) {
  let s = structuredClone(state || fresh(rng));
  if (s.over) s = { ...fresh(rng, s.i), score: s.score };
  const [word] = WORDS[s.i];
  if (s.used.includes(letter)) return { state: s, ok: false, say: `${letter} has been tried already. Pick another letter.` };
  s.used += letter; s.by = [user, ...s.by.filter((u) => u !== user)].slice(0, 5);
  const good = word.includes(letter);
  if ([...word].every((c) => s.used.includes(c))) { s.over = 'solved'; s.score.solved++; return { state: s, ok: true, say: `${letter} finishes it. The word was ${word}. The next letter starts a new word.` }; }
  if (misses(s) >= LIVES) { s.over = 'lost'; s.score.lost++; return { state: s, ok: true, say: `No ${letter}, and the battery is flat. The word was ${word}. The next letter starts a new word.` }; }
  return { state: s, ok: true, say: good ? `Yes, there is ${/[AEFHILMNORSX]/.test(letter) ? 'an' : 'a'} ${letter}.` : `No ${letter}. ${LIVES - misses(s)} bars of battery left.` };
}
export function draw(state, t) {
  const s = state || { i: 0, used: '', over: null, by: [], score: { solved: 0, lost: 0 } }, w = HALF, h = 300, [word, hint] = WORDS[s.i], left = LIVES - misses(s), k = Math.min(38, (w - 40) / word.length), x0 = (w - k * word.length) / 2;
  let b = `<rect x="110" y="52" width="180" height="44" rx="7" fill="none" stroke="${t.ink}" stroke-width="3"/>` + rect(293, 65, 6, 18, t.ink, 2);
  for (let i = 0; i < LIVES; i++) b += rect(117 + i * 24, 59, 21, 30, i < left ? (left <= 2 ? t.warm : t.good) : t.sunk, 3);
  [...word].forEach((c, i) => { const x = x0 + i * k, show = s.used.includes(c) || s.over; b += rect(x + 2, 122, k - 4, 44, t.sunk, 4) + (show ? text(x + k / 2, 152, c, { size: 22, weight: 700, fill: s.used.includes(c) ? t.ink : t.warm, anchor: 'middle' }) : rect(x + k / 2 - 7, 156, 14, 3, t.mute)); });
  b += text(w / 2, 192, `Hint: ${hint}`, { size: 13, fill: t.mute, anchor: 'middle' });
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((c, i) => { const u = s.used.includes(c), hit = u && word.includes(c), x = 34 + (i % 13) * 28.5, y = 226 + Math.floor(i / 13) * 25; b += text(x, y, c, { size: 14, weight: hit ? 700 : undefined, fill: u ? (hit ? t.accent : t.mute) : t.ink, anchor: 'middle', extra: u && !hit ? 'text-decoration="line-through" opacity=".6"' : '' }); });
  const status = s.over === 'solved' ? 'Solved. Any letter starts a new word.' : s.over ? 'Flat battery. Any letter starts a new word.' : s.by[0] ? `Last guess by ${s.by[0]}` : s.used ? `${left} bar${left === 1 ? '' : 's'} of battery left` : 'Guess the first letter';
  return card({ w, h, t, title: 'Code word', note: `Solved ${s.score.solved}, lost ${s.score.lost}`, desc: `${status}. ${word.length} letters. Hint: ${hint}. ${left} bars left.`, body: b + text(20, 284, status, { size: 13, fill: t.ink }) });
}

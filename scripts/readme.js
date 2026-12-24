// Builds docs/GALLERY.md and the gallery part of README.md, so image tags are never typed by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { widgets } from '../src/widgets/index.js';
import { snippet } from '../src/markdown.js';

const show = ['pet', 'character', 'solar', 'gazette', 'vinyl', 'hive', 'garden', 'overview', 'streak', 'trail', 'bingo', 'maze', 'pace', 'fireworks'];
const s = readFileSync('README.md', 'utf8');
writeFileSync('README.md', s.replace(/(<!-- gallery -->)[\s\S]*(<!-- \/gallery -->)/, (_, a, b) => `${a}\n${snippet(show, (id, m) => `gallery/${id}-${m}.svg`)}\n${b}`));

// Half-width cards are paired up so the page has no holes.
const pair = (list) => { const half = list.filter((w) => w.size === 'half'), out = []; for (const w of list.filter((x) => x.size === 'wide')) out.push(w, ...half.splice(0, 2)); return [...out, ...half]; };
const part = (title, list) => `## ${title}\n\n| Name | What it shows |\n| --- | --- |\n${list.map((w) => `| \`${w.id}\` | ${w.about} |`).join('\n')}\n\n${snippet(pair(list).map((w) => w.id), (id, m) => `../gallery/${id}-${m}.svg`)}`;
const fun = widgets.filter((w) => w.kind === 'fun'), num = widgets.filter((w) => w.kind === 'insight');
writeFileSync('docs/GALLERY.md', `# Gallery\n\nAll ${widgets.length} widgets, drawn for a made-up developer. Use the names in the \`widgets\` option. [Back to the README](../README.md)\n\n${part(`Just for fun (${fun.length})`, fun)}\n\n${part(`Your numbers (${num.length})`, num)}\n`);

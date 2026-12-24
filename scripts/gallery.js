// Draws every widget with sample data into gallery/, for the README.
import { mkdirSync, writeFileSync } from 'node:fs';
import { widgets, render } from '../src/widgets/index.js';
import { sampleProfile } from '../src/sample.js';

const out = process.argv[2] || 'gallery';
const now = new Date('2026-12-24T12:00:00Z');
mkdirSync(out, { recursive: true });
const p = sampleProfile(now);
for (const w of widgets) for (const [k, theme] of [['dark', 'tokyonight'], ['light', 'daylight']]) writeFileSync(`${out}/${w.id}-${k}.svg`, render(w.id, p, { theme, now }));
console.log(`${widgets.length} widgets drawn in ${out}/`);

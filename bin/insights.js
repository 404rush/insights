#!/usr/bin/env node
// node bin/insights.js 404rush --widgets skyline,pet --theme nord --out cards
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fetchProfile } from '../src/fetch.js';
import { sampleProfile } from '../src/sample.js';
import { widgets, render } from '../src/widgets/index.js';
import { themes } from '../src/core/themes.js';

const read = () => { try { return parseArgs({ allowPositionals: true, options: { widgets: { type: 'string', default: 'all' }, theme: { type: 'string', default: 'tokyonight' }, tz: { type: 'string', default: Intl.DateTimeFormat().resolvedOptions().timeZone }, out: { type: 'string', default: 'cards' }, sample: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } }); } catch (e) { console.error(`${e.message.split('. ')[0]}. Run with --help to see the options.`); process.exit(1); } };
const { values: v, positionals: [user] } = read();
if (v.help || (!user && !v.sample)) {
  console.log(`Usage: insights <username> [--widgets a,b] [--theme name] [--tz Asia/Kolkata] [--out folder]\n       insights --sample\n\nSet GITHUB_TOKEN first. A token with no scopes is enough.\n\nWidgets: ${widgets.map((w) => w.id).join(', ')}\nThemes:  ${Object.keys(themes).join(', ')}`);
} else {
  try {
    if (!Object.hasOwn(themes, v.theme)) throw new Error(`Unknown theme "${v.theme}". Try one of: ${Object.keys(themes).join(', ')}`);
    const ids = v.widgets === 'all' ? widgets.map((w) => w.id) : v.widgets.split(',').map((s) => s.trim()).filter(Boolean);
    const bad = ids.filter((i) => !widgets.some((w) => w.id === i));
    if (bad.length) throw new Error(`Unknown widget: ${bad.join(', ')}. Run with --help for the list.`);
    const p = v.sample ? sampleProfile() : await fetchProfile(user, { token: process.env.GITHUB_TOKEN, tz: v.tz });
    mkdirSync(v.out, { recursive: true });
    for (const id of ids) writeFileSync(`${v.out}/${id}.svg`, render(id, p, { theme: v.theme, tz: v.tz }));
    console.log(`${ids.length} widget${ids.length === 1 ? '' : 's'} saved in ${v.out}/`);
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}

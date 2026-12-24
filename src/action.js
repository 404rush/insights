import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fetchProfile } from './fetch.js';
import { widgets, render } from './widgets/index.js';
import { themes } from './core/themes.js';
import { openBranch } from './publish.js';
import { snippet } from './markdown.js';

const input = (k, d = '') => (process.env[`INPUT_${k.toUpperCase()}`] || '').trim() || d;
const list = (s) => s.split(/[\s,]+/).filter(Boolean);

async function main() {
  const repo = process.env.GITHUB_REPOSITORY || '';
  const user = input('user', repo.split('/')[0]), token = input('token'), branch = input('branch'), folder = input('folder').replace(/^\/+|\/+$/g, '');
  if (folder.split('/').includes('..')) throw new Error('"folder" must stay inside the repo.');
  const want = input('widgets', 'all');
  const ids = want.toLowerCase() === 'all' ? widgets.map((w) => w.id) : [...new Set(list(want.toLowerCase()))];
  const bad = ids.filter((i) => !widgets.some((w) => w.id === i));
  if (bad.length) throw new Error(`Unknown widget: ${bad.join(', ')}. Choose from: ${widgets.map((w) => w.id).join(', ')}`);
  const look = { dark: input('theme-dark', 'tokyonight'), light: input('theme-light', 'daylight') };
  for (const t of Object.values(look)) if (!Object.hasOwn(themes, t)) throw new Error(`Unknown theme: ${t}. Choose from: ${Object.keys(themes).join(', ')}`);

  console.log(`Reading public activity for ${user}`);
  const profile = await fetchProfile(user, { token, tz: input('timezone', 'UTC'), hideLanguages: input('hide-languages').split(',') });
  const target = branch ? openBranch({ branch, repo, token, server: process.env.GITHUB_SERVER_URL }) : { dir: process.env.GITHUB_WORKSPACE || process.cwd() };
  const at = (f) => { const p = join(target.dir, folder, f); mkdirSync(dirname(p), { recursive: true }); return p; };
  for (const id of ids) for (const [mode, theme] of Object.entries(look)) writeFileSync(at(`${id}-${mode}.svg`), render(id, profile, { theme }));
  console.log(`Drew ${ids.length} widgets, dark and light`);
  if (!branch) return;

  const raw = `https://raw.githubusercontent.com/${repo}/${branch}/${folder ? folder + '/' : ''}`;
  const md = snippet(ids, (id, m) => `${raw}${id}-${m}.svg`);
  // Someone may publish into a branch that already has a README of its own. Never touch that one.
  const mine = '<!-- made by insights -->', readme = existsSync(at('README.md')) ? readFileSync(at('README.md'), 'utf8') : mine;
  const file = readme.includes(mine) ? 'README.md' : 'INSIGHTS.md';
  writeFileSync(at(file), `${mine}\n# Your widgets\n\nMade by [insights](https://github.com/404rush/insights). Copy any block below into your profile README.\n\n${md}\n\n## The same thing as text\n\n\`\`\`html\n${md}\n\`\`\`\n`);
  console.log(target.push('Update widgets') ? `Published to the "${branch}" branch. Open ${file} there to copy the image code.` : 'Nothing changed since the last run.');
}
main().catch((e) => { console.log(`::error::${e.message.replace(/\r?\n/g, ' ')}`); process.exitCode = 1; });

// Writes status.json: is each repo there, when was it last pushed, does its public server answer?
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const out = process.argv[2] || 'dist';
const { tools } = JSON.parse(readFileSync(new URL('../catalog/catalog.json', import.meta.url)));
const get = async (url, headers = {}) => { try { return await fetch(url, { headers: { 'user-agent': '404rush-insights', ...headers }, signal: AbortSignal.timeout(20000) }); } catch { return null; } };
const auth = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
const status = {};
for (const t of tools) {
  const r = await get(`https://api.github.com/repos/${t.repo}`, auth);
  const j = r?.ok ? await r.json() : null;
  const s = { repo: j ? (j.archived ? 'archived' : 'ok') : r?.status === 404 ? 'gone' : 'unknown', pushed: j?.pushed_at?.slice(0, 10) || null, stars: j?.stargazers_count ?? null };
  if (t.demo) { const d = await get(t.demo.replace('USERNAME', 'torvalds')); s.server = d?.ok && /image|svg/.test(d.headers.get('content-type') || '') ? 'up' : 'down'; }
  status[t.repo] = s;
  console.log(t.repo.padEnd(52), s.repo.padEnd(9), s.server || '');
}
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/status.json`, JSON.stringify({ checked: new Date().toISOString(), status }, null, 1));

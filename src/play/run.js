// Runs in play.yml. Titles come from strangers, so they are only read here and never reach a shell.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as four from './four.js';
import * as wall from './wall.js';
import * as word from './word.js';
import * as mines from './mines.js';
import { getTheme } from '../core/themes.js';
import { openBranch } from '../publish.js';

const games = { four, wall, word, mines };
const help = {
  four: 'The title should look like `four: 3`, with a column from 1 to 7.',
  wall: `The title should look like \`wall: 12,5 blue\`. Columns go from 1 to ${wall.SIZE}, rows from 1 to ${wall.ROWS}. Colours: ${Object.keys(wall.COLOURS).join(', ')}.`,
  word: 'The title should look like `word: e`, with a single letter.',
  mines: 'The title should look like `mines: c4`, or `mines: flag c4`. Columns are A to I, rows 1 to 7.',
};
export function apply(states, issue) {
  const id = Object.keys(games).find((g) => new RegExp(`^${g}:`, 'i').test(issue.title));
  if (!id) return null;
  const move = games[id].parse(issue.title);
  if (!move) return { id, say: `I could not read that move. ${help[id]}` };
  const r = games[id].play(states[id], move, issue.user?.login || 'ghost');
  states[id] = r.state;
  return { id, say: r.say };
}

export function takeMoves(states, issues, seen = []) {
  return issues.map((issue) => ({ issue, result: seen.includes(issue.number) ? { say: 'Your move is on the board.' } : apply(states, issue) })).filter((x) => x.result);
}

async function main() {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  const api = async (path, method = 'GET', body) => {
    const r = await fetch(`https://api.github.com/repos/${repo}${path}`, { method, headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': '404rush-insights' }, body: body && JSON.stringify(body) });
    if (r.status === 410 && method === 'GET') return []; // Issues are switched off, as they are on a new fork.
    if (!r.ok) throw new Error(`${method} ${path} gave ${r.status}`);
    return r.json();
  };
  const branch = openBranch({ branch: process.env.BRANCH || 'output', repo, token });
  const file = (f) => join(branch.dir, 'play', f);
  mkdirSync(file(''), { recursive: true });
  const states = {};
  for (const id of Object.keys(games)) if (existsSync(file(`${id}.json`))) states[id] = JSON.parse(readFileSync(file(`${id}.json`), 'utf8'));
  // GitHub drops queued runs when many arrive at once, so each run clears every waiting move.
  const open = (await api('/issues?state=open&sort=created&direction=asc&per_page=100')).filter((i) => !i.pull_request);
  // If a reply failed to post last time, the issue is still open but its move already counted.
  const seen = existsSync(file('played.json')) ? JSON.parse(readFileSync(file('played.json'), 'utf8')) : [];
  const done = takeMoves(states, open, seen);
  writeFileSync(file('played.json'), JSON.stringify([...new Set([...seen, ...done.map((x) => x.issue.number)])].slice(-500)));
  for (const [id, g] of Object.entries(games)) {
    writeFileSync(file(`${id}.json`), JSON.stringify((states[id] ||= g.fresh())));
    for (const [mode, theme] of [['dark', 'tokyonight'], ['light', 'daylight']]) writeFileSync(file(`${id}-${mode}.svg`), g.draw(states[id], getTheme(theme)));
  }
  branch.push(done.length ? `Play ${done.length} move${done.length > 1 ? 's' : ''}` : 'Draw the boards');
  let missed = 0;
  for (const { issue, result } of done) {
    try {
      await api(`/issues/${issue.number}/comments`, 'POST', { body: result.say });
      await api(`/issues/${issue.number}`, 'PATCH', { state: 'closed', state_reason: 'completed' });
    } catch (e) { missed++; console.log(`::warning::Issue ${issue.number}: ${e.message}. The next run will answer it.`); }
  }
  console.log(`${done.length} moves played${missed ? `, ${missed} replies still to send` : ''}`);
}
if (process.env.GITHUB_ACTIONS && process.argv[1]?.endsWith('run.js')) main().catch((e) => { console.log(`::error::${e.message}`); process.exitCode = 1; });

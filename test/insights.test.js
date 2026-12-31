import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { widgets, render } from '../src/widgets/index.js';
import { derive, iso } from '../src/core/data.js';
import { themes } from '../src/core/themes.js';
import { sampleProfile } from '../src/sample.js';
import { fetchProfile, validLogin } from '../src/fetch.js';
import { handle } from '../src/server.js';
import { apply, takeMoves } from '../src/play/run.js';
import * as four from '../src/play/four.js';
import * as wall from '../src/play/wall.js';
import * as word from '../src/play/word.js';
import * as mines from '../src/play/mines.js';
import { carve } from '../src/widgets/toys.js';

const now = new Date('2026-12-24T12:00:00Z');
const empty = { login: 'newbie', name: null, days: [], languages: [], repos: [], stamps: [], createdAt: '2026-12-24' };
const nasty = { ...sampleProfile(now), name: '<script>alert(1)</script>&"', languages: [{ name: '</text><x>', color: '" onload="x', size: 5 }], repos: [{ name: '<b>', description: ']]>&<i>', stars: 1, lang: '<', color: 'red;"' }] };
const day = (k) => iso(new Date(now - k * 864e5));

test('every widget draws in every theme, for busy, empty and hostile profiles', () => {
  for (const w of widgets) for (const theme of Object.keys(themes)) for (const p of [sampleProfile(now), empty, nasty]) {
    const s = render(w.id, p, { theme, now });
    assert.match(s, /^<svg /);
    assert.doesNotMatch(s, /NaN|undefined|Infinity|\[object/, `${w.id} in ${theme} for ${p.login}`);
    assert.doesNotMatch(s, /<script|<x>|<b>|<i>|onload="x/, `${w.id} lets markup through`);
  }
});
test('streak survives a quiet today and breaks after a quiet yesterday', () => {
  const mk = (a) => derive({ login: 'a', days: a.map(([k, count]) => ({ date: day(k), count })) }, { now });
  assert.equal(mk([[0, 0], [1, 2], [2, 1], [3, 0]]).streak.days, 2);
  assert.equal(mk([[0, 0], [1, 0], [2, 1]]).streak.days, 0);
  assert.equal(mk([[0, 1], [1, 1], [2, 1], [5, 1]]).longest.days, 3);
});
test('days in the future do not count', () => {
  const d = derive({ login: 'a', days: [{ date: day(-5), count: 9 }, { date: day(0), count: 1 }] }, { now });
  assert.equal(d.total, 1);
  assert.equal(d.today, day(0));
});
test('usernames', () => {
  for (const ok of ['404rush', 'a', 'a-b']) assert.ok(validLogin(ok));
  for (const no of ['', '-a', 'a--b', 'a/b', 'a"', 'x'.repeat(40)]) assert.ok(!validLogin(no), no);
});

const reply = (body) => {
  const { query } = JSON.parse(body);
  if (query.includes('repositories(')) return { user: { id: 'U', login: 'rush', name: 'Rush', bio: '', createdAt: '2025-03-01T00:00:00Z', followers: { totalCount: 3 }, contributionsCollection: { totalCommitContributions: 7, totalPullRequestContributions: 1, totalPullRequestReviewContributions: 0, totalIssueContributions: 2 }, repositories: { totalCount: 1, nodes: [{ name: 'r', description: null, stargazerCount: 4, forkCount: 0, createdAt: 'x', pushedAt: 'y', isArchived: false, primaryLanguage: { name: 'C', color: '#555555' }, languages: { edges: [{ size: 10, node: { name: 'C', color: '#555555' } }, { size: 90, node: { name: 'HTML', color: '#e34c26' } }] } }] } } };
  if (query.includes('contributionCalendar')) return { user: { y2025: { contributionCalendar: { weeks: [{ contributionDays: [{ date: '2025-05-05', contributionCount: 5 }] }] } } } };
  return { r0: { defaultBranchRef: { target: { history: { nodes: [{ committedDate: '2026-01-01T10:00:00Z' }] } } } } };
};
test('fetching reads all three queries and hides languages', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_u, o) => Response.json({ data: reply(o.body) }));
  const p = await fetchProfile('rush', { token: 'x', hideLanguages: ['html'] });
  assert.deepEqual([p.commits, p.stars, p.days.length, p.stamps.length, p.languages.length], [7, 4, 1, 1, 1]);
});
test('the server draws cards, respects ALLOWED_USERS and never fails with an error page', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_u, o) => Response.json({ data: reply(o.body) }));
  const get = async (q, env = { GITHUB_TOKEN: 'x' }) => { const r = await handle(new Request('https://x.dev/api/' + q), env); assert.equal(r.status, 200); return r.text(); };
  assert.match(await get('overview?user=rush'), /Rush/);
  assert.match(await get('overview?user=rush', { GITHUB_TOKEN: 'x', ALLOWED_USERS: 'someone' }), /only draws cards for its owner/);
  assert.match(await get('nope?user=rush'), /no widget called/);
  assert.match(await get('pet'), /Add \?user=/);
  assert.match(await get(''), /"themes"/);
});

test('four in a row: the bot blocks, wins count, full columns are refused', () => {
  let s = four.fresh();
  s.board[0] = s.board[1] = 1;
  s = four.play(s, { col: 2 }, 'amy').state;
  assert.equal(s.board[3], 2, 'bot blocks the open end');
  const w = four.fresh(); w.board[0] = w.board[1] = w.board[2] = 1;
  const r = four.play(w, { col: 3 }, 'amy');
  assert.equal(r.state.over, 'visitors'); assert.equal(r.state.score.visitors, 1);
  assert.equal(four.play(r.state, { col: 0 }, 'bob').state.over, null, 'next move starts again');
  const f = four.fresh(); for (let i = 0; i < 6; i++) f.board[i * 7] = 1 + (i % 2);
  assert.equal(four.play(f, { col: 0 }, 'amy').ok, false);
});
test('issue titles: good moves play, bad ones get help, others are left alone', () => {
  const states = {}, from = (title) => apply(states, { title, user: { login: 'amy' } });
  assert.match(from('wall: 12,5 blue').say, /Painted/);
  assert.equal(states.wall.cells['12,5'], 'blue');
  for (const bad of ['wall: 99,5 blue', 'wall: 1,1 constructor', 'four: 9', 'four: 1; rm -rf', 'word: ab', 'mines: z9']) assert.match(from(bad).say, /could not read/);
  assert.equal(from('Bug: it broke'), null);
  assert.match(wall.draw(states.wall, themes.nord), /1 painted/);
});
test('the catalog, the recipes and the directory agree', () => {
  const { tools } = JSON.parse(readFileSync('catalog/catalog.json'));
  const files = readdirSync('recipes').map((f) => f.replace('.yml', '')).sort();
  assert.deepEqual(tools.filter((t) => t.recipe).map((t) => t.recipe).sort(), files);
  assert.equal(new Set(tools.map((t) => t.repo)).size, tools.length);
});
test('code word: letters, repeats, winning and losing', () => {
  const start = { i: word.WORDS.findIndex((w) => w[0] === 'CACHE'), used: '', over: null, by: [], score: { solved: 0, lost: 0 } };
  const run = (letters) => [...letters].reduce((s, letter) => word.play(s, { letter }, 'amy').state, start);
  assert.equal(run('CAHE').over, 'solved');
  assert.equal(run('BDFGIJK').over, 'lost');
  assert.equal(word.play(run('C'), { letter: 'C' }, 'bob').ok, false);
  const again = word.play(run('CAHE'), { letter: 'Z' }, 'bob').state;
  assert.equal(again.over, null); assert.notEqual(again.i, start.i); assert.equal(again.score.solved, 1);
});
test('bug sweeper: the first square is safe, flags block, a full clear wins', () => {
  for (let k = 0; k < 40; k++) {
    let s = mines.play(null, { i: k }, 'amy').state;
    assert.equal(s.over, null); assert.equal(new Set(s.bugs).size, mines.BUGS); assert.ok(s.open.length >= 1);
    const f = mines.play(s, { i: s.bugs[0], flag: true }, 'amy').state;
    assert.equal(mines.play(f, { i: s.bugs[0] }, 'amy').ok, false);
    assert.equal(mines.play(s, { i: s.bugs[0] }, 'amy').state.over, 'bitten');
    for (let i = 0; i < mines.W * mines.H; i++) if (!s.bugs.includes(i) && !s.open.includes(i)) s = mines.play(s, { i }, 'amy').state;
    assert.equal(s.over, 'cleared');
  }
  assert.deepEqual(mines.parse('mines: flag C4'), { flag: true, i: 29 }); assert.equal(mines.parse('mines: j1'), null);
});
test('the maze always has a way out', () => {
  for (let k = 0; k < 30; k++) { const { open, path } = carve(`s${k}`, 20, 11); assert.equal(path[0], 0); assert.equal(path.at(-1), 219); path.slice(1).forEach((c, i) => assert.ok(open[path[i]].has(c))); }
});
test('there are 50 things, ids are unique, and README images exist', () => {
  assert.equal(widgets.length + 4 + 1, 50);
  assert.equal(new Set(widgets.map((w) => w.id)).size, widgets.length);
  for (const [file, base] of [['README.md', ''], ['docs/GALLERY.md', 'docs/']]) for (const m of readFileSync(file, 'utf8').matchAll(/(?:src|srcset)="((?:\.\.\/)?gallery\/[^"]+)"/g)) assert.ok(existsSync(base + m[1]), m[1]);
});
test('a move whose reply failed is not played twice', () => {
  const st = {}, issue = { number: 7, title: 'wall: 1,1 red', user: { login: 'amy' } };
  takeMoves(st, [issue]); assert.equal(st.wall.count, 1);
  const again = takeMoves(st, [issue], [7]); assert.equal(st.wall.count, 1); assert.equal(again.length, 1, 'still answered and closed');
});
test('GitHub problems become plain messages', async (t) => {
  let answer; t.mock.method(globalThis, 'fetch', async () => answer());
  answer = () => Response.json({ errors: [{ type: 'RATE_LIMITED', message: 'x' }] }); await assert.rejects(fetchProfile('a', { token: 'x' }), /resets within the hour/);
  answer = () => new Response('<html>'); await assert.rejects(fetchProfile('a', { token: 'x' }), /unreadable/);
  answer = () => Response.json({ data: { user: null } }); await assert.rejects(fetchProfile('a', { token: 'x' }), /No GitHub user/);
});
test('commit times are optional', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_u, o) => (o.body.includes('history(') ? Response.json({ errors: [{ message: 'timeout' }] }) : Response.json({ data: reply(o.body) })));
  const p = await fetchProfile('rush', { token: 'x' }); assert.deepEqual(p.stamps, []); assert.equal(p.commits, 7);
});
test('copied workflows follow the v1 tag, not main', () => {
  for (const f of ['README.md', ...readdirSync('recipes').map((r) => `recipes/${r}`)]) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /404rush\/insights(\/publish)?@main/, f);
    assert.match(s, /404rush\/insights(\/publish)?@v1/, f);
  }
});

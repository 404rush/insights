// ﹏𓊝﹏
import { widgets, render } from './src/widgets/index.js';
import { themes } from './src/core/themes.js';
import { glyphColumns, esc } from './src/core/svg.js';
import { derive, seeded } from './src/core/data.js';
import { sampleProfile } from './src/sample.js';
import { previewProfile } from './src/preview.js';
import { snippet } from './src/markdown.js';
import * as four from './src/play/four.js';
import * as wall from './src/play/wall.js';
import * as word from './src/play/word.js';
import * as mines from './src/play/mines.js';
import colours from './colours.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const pressed = (box, b) => box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));

// A fork published on Pages points at itself.
const host = location.hostname.match(/^([\w-]+)\.github\.io$/i);
const HOME = host ? `${host[1]}/${location.pathname.split('/')[1] || host[1] + '.github.io'}` : '404rush/insights';
$('#repo-link').href = `https://github.com/${HOME}`;
// Forks do not carry the release tags, so a fork's builder points at its own main branch.
const REF = HOME.toLowerCase() === '404rush/insights' ? 'v1' : 'main';
$('#credits').href = `https://github.com/${HOME}/blob/main/CREDITS.md`;
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const known = (id) => widgets.some((w) => w.id === id);
const s = {
  theme: Object.hasOwn(themes, store.get('theme') || '') ? store.get('theme') : matchMedia('(prefers-color-scheme: dark)').matches ? 'tokyonight' : 'daylight',
  profile: sampleProfile(), user: '', real: false, kind: 'all', mode: 'repo', url: '', picked: (store.get('picked') || 'overview,streak,skyline').split(',').filter(known),
};

/* The graph spells whatever is in the username box */
function drawGraph() {
  const t = themes[s.theme], cols = glyphColumns(s.user || 'insights'), small = innerWidth < 620, W = Math.max(small ? 30 : 53, cols.length + (small ? 2 : 4)), off = Math.floor((W - cols.length) / 2), r = seeded('hero');
  let b = '';
  for (let x = 0; x < W; x++) for (let y = 0; y < 7; y++) {
    const on = cols[x - off]?.[y], v = r();
    const fill = on ? t.ramp[v > 0.72 ? 4 : 3] : t.ramp[!cols[x - off] && v > 0.72 ? 1 : 0];
    b += `<rect x="${x * 12}" y="${y * 12}" width="10" height="10" rx="2" fill="${fill}"/>`;
  }
  $('#graph').innerHTML = `<svg viewBox="0 0 ${W * 12 - 2} 82">${b}</svg>`;
}

function paintPage() {
  const t = themes[s.theme], root = document.documentElement.style;
  for (const k of ['bg', 'sunk', 'line', 'ink', 'mute', 'accent']) root.setProperty('--' + k, t[k]);
  root.setProperty('--main', t.mode === 'dark' ? t.ramp[3] : t.ramp[['gameboy', 'github-light'].includes(s.theme) ? 4 : 3]);
  root.setProperty('--on', t.bg);
  document.documentElement.style.colorScheme = t.mode;
}

const img = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const cards = new Map();
function buildGallery() {
  for (const w of widgets) {
    const pic = el('img', { alt: '' }), btn = el('button', { type: 'button' });
    btn.onclick = () => { s.picked = s.picked.includes(w.id) ? s.picked.filter((x) => x !== w.id) : [...s.picked, w.id]; save(); };
    const about = el('p'); about.append(el('strong', { textContent: w.title }), ' ' + w.about);
    const note = ['clock', 'rhythm', 'mix'].includes(w.id) ? el('span') : null; if (note) about.append(note);
    const box = el('article', { className: `w ${w.size}` }, el('div', { className: 'pic' }, pic), el('div', { className: 'cap' }, about, btn));
    $('#gallery').append(box); cards.set(w.id, { box, pic, btn, note, w });
  }
}
function drawGallery() {
  for (const [id, c] of cards) {
    c.pic.src = img(render(id, s.profile, { theme: s.theme, tz: s.real ? tz : 'UTC' }));
    c.pic.alt = `${c.w.title} card for ${s.profile.login}`;
    c.box.hidden = !(s.kind === 'all' || (s.kind === 'moving' ? c.w.moving : c.w.kind === s.kind));
    if (c.note) c.note.textContent = s.real ? ' Fills in once it runs with a token.' : '';
  }
  $('#count').textContent = `${[...cards.values()].filter((c) => !c.box.hidden).length} widgets`;
}
function save() { store.set('picked', s.picked.join(',')); drawPicked(); }

function drawPicked() {
  for (const [id, c] of cards) { const on = s.picked.includes(id); c.box.classList.toggle('on', on); c.btn.textContent = on ? 'Added' : 'Add'; c.btn.setAttribute('aria-pressed', on); c.btn.setAttribute('aria-label', on ? `Remove ${c.w.title}` : `Add ${c.w.title}`); }
  const ol = $('#picked'); ol.replaceChildren();
  s.picked.forEach((id, i) => {
    const { w } = cards.get(id), move = (d) => { const a = [...s.picked]; [a[i], a[i + d]] = [a[i + d], a[i]]; s.picked = a; save(); ol.children[i + d]?.querySelectorAll('button')[d < 0 ? 0 : 1].focus(); };
    const b = (label, sign, fn, off) => el('button', { type: 'button', textContent: sign, ariaLabel: `${label} ${w.title}`, title: label, onclick: fn, disabled: !!off });
    ol.append(el('li', {}, el('span', { textContent: w.title }), b('Move up', '↑', () => move(-1), !i), b('Move down', '↓', () => move(1), i === s.picked.length - 1), b('Remove', '×', () => { s.picked = s.picked.filter((x) => x !== id); save(); })));
  });
  $('#none').hidden = s.picked.length > 0; $('#code').hidden = !s.picked.length;
  drawSteps();
}

const pair = () => (themes[s.theme].mode === 'dark' ? { dark: s.theme, light: s.theme === 'github-dark' ? 'github-light' : 'daylight' } : { light: s.theme, dark: s.theme === 'github-light' ? 'github-dark' : 'tokyonight' });
function workflow() {
  const p = pair();
  return `name: Insights
on:
  schedule:
    - cron: "17 0 * * *"
  workflow_dispatch:
permissions:
  contents: write
jobs:
  draw:
    runs-on: ubuntu-latest
    steps:
      - uses: ${HOME}@${REF}
        with:
          widgets: ${s.picked.join(', ')}
          theme-dark: ${p.dark}
          theme-light: ${p.light}
          timezone: ${tz}
`;
}
function copyBlock(text, label) {
  const b = el('button', { type: 'button', textContent: label });
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Selected, press Ctrl or Cmd C'; }
    setTimeout(() => (b.textContent = label), 2200);
  };
  const pre = el('pre', { textContent: text, tabIndex: 0 });
  return { pre, b };
}
const link = (href, text, cls = 'btn') => el('a', { href, textContent: text, className: cls, target: '_blank', rel: 'noopener' });
function step(title, note, ...kids) { return el('div', {}, el('h3', { textContent: title }), el('p', { textContent: note }), ...kids); }

function drawSteps() {
  const box = $('#steps'), me = (s.real && s.profile.login) || 'YOUR-USERNAME', p = pair();
  if (!s.picked.length) return box.replaceChildren();
  if (s.mode === 'repo') {
    const y = workflow(), c1 = copyBlock(y, 'Copy workflow'), md = snippet(s.picked, (id, m) => `https://raw.githubusercontent.com/${me}/${me}/output/${id}-${m}.svg`), c2 = copyBlock(md, 'Copy README code');
    const row = el('div', { className: 'row' }, c1.b);
    if (s.real) row.append(link(`https://github.com/${me}/${me}/new/main?filename=${encodeURIComponent('.github/workflows/insights.yml')}&value=${encodeURIComponent(y)}`, 'Open it on GitHub', 'btn go'));
    box.replaceChildren(
      step('1. Add the workflow', `Save this as .github/workflows/insights.yml in your profile repo, ${me}/${me}. No token or server needed.`, c1.pre, row),
      step('2. Run it once', 'Open the Actions tab, choose Insights, press Run workflow. After that it runs every night.', el('div', { className: 'row' }, s.real ? link(`https://github.com/${me}/${me}/actions/workflows/insights.yml`, 'Open Actions') : '')),
      step('3. Paste into your README', 'Dark and light versions switch by themselves.', c2.pre, el('div', { className: 'row' }, c2.b)));
  } else {
    const repo = `https://github.com/${HOME}`, base = s.url || 'https://YOUR-APP.vercel.app';
    const md = snippet(s.picked, (id, m) => `${base}/api/${id}?user=${me}&theme=${p[m]}&tz=${encodeURIComponent(tz)}`.replace(/&/g, '&amp;')), c = copyBlock(md, 'Copy README code');
    const input = el('input', { type: 'url', placeholder: 'https://your-app.vercel.app', value: s.url, ariaLabel: 'Address of your deployment' });
    input.onchange = () => { let u = ''; try { const x = new URL(input.value); if (/^https?:$/.test(x.protocol)) u = x.origin; } catch {} s.url = u; input.value = u; drawSteps(); };
    box.replaceChildren(
      step('1. Make a token', 'A classic token with no boxes ticked. It can only read public data.', el('div', { className: 'row' }, link('https://github.com/settings/tokens/new?description=insights', 'Make a token'))),
      step('2. Deploy your copy', `Paste the token as GITHUB_TOKEN. Set ALLOWED_USERS to ${me} so strangers cannot use up your limit.`, el('div', { className: 'row' }, link(`https://vercel.com/new/clone?repository-url=${encodeURIComponent(repo)}&env=GITHUB_TOKEN,ALLOWED_USERS`, 'Vercel'), link(`https://app.netlify.com/start/deploy?repository=${encodeURIComponent(repo)}`, 'Netlify'), link(`https://deploy.workers.cloudflare.com/?url=${encodeURIComponent(repo)}`, 'Cloudflare'), link(`https://render.com/deploy?repo=${encodeURIComponent(repo)}`, 'Render'))),
      step('3. Paste into your README', 'Put in the address you were given and the code updates.', input, c.pre, el('div', { className: 'row' }, c.b)));
  }
}

function drawThemes() {
  const box = $('#themes');
  for (const [id, t] of Object.entries(themes)) {
    const i = el('i'); i.style.background = t.bg; i.style.boxShadow = `inset 0 0 0 1px ${t.line}`;
    [t.ramp[1], t.ramp[3], t.accent].forEach((c) => { const b = el('b'); b.style.background = c; i.append(b); });
    const b = el('button', { type: 'button' }, i, t.name); b.setAttribute('aria-pressed', id === s.theme);
    b.onclick = () => { s.theme = id; store.set('theme', id); pressed(box, b); drawAll(); };
    box.append(b);
  }
}

/* Username */
const say = (m, bad) => { $('#status').textContent = m; $('#status').classList.toggle('bad', !!bad); };
$('#user').oninput = (e) => { s.user = e.target.value.trim().replace(/^.*github\.com\//i, '').split(/[/?#\s]/)[0].replace(/[^a-z\d-]/gi, ''); drawGraph(); };
let turn = 0;
async function load(name) {
  const mine = ++turn;
  say(`Reading ${name}'s public activity`);
  try {
    const p = await previewProfile(name, colours);
    if (mine !== turn) return;
    s.profile = p; s.real = true; store.set('user', p.login);
    say(`Showing ${p.login}. Commit times, pull requests and reviews fill in once it runs with a token.`);
    stopMusic(); drawGallery(); drawSteps(); drawRoll();
  } catch (e) { if (mine === turn) say(e.message, true); }
}
$('#who').onsubmit = (e) => { e.preventDefault(); if (s.user) load(s.user); else { say('Type a username first.', true); $('#user').focus(); } };
$('#kind').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; pressed($('#kind'), b); s.kind = b.dataset.k; drawGallery(); };
$('#mode').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; pressed($('#mode'), b); s.mode = b.dataset.m; drawSteps(); };

/* Four in a row */
const issue = (title) => `https://github.com/${HOME}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent('Press the green button to send your move. A bot plays it and closes this issue.')}`;
let game = four.fresh();
$('#four-link').href = issue('four: 4');
// Inline pictures share one page, so drop the ids that would repeat.
const inline = (svg) => svg.replace(/ id="[tdc]"/g, '').replace(/ aria-labelledby="t d"/, '').replace(/ clip-path="url\(#c\)"/, '');
const drawFour = () => ($('#four').innerHTML = inline(four.draw({ ...game, by: [] }, themes[s.theme])));
for (let c = 0; c < 7; c++) $('#drops').append(el('button', { type: 'button', textContent: c + 1, ariaLabel: `Drop in column ${c + 1}`, onclick: () => {
  const r = four.play(game, { col: c }, 'you'); game = r.state; $('#four-link').href = issue(`four: ${c + 1}`);
  $('#four-say').textContent = game.over === 'visitors' ? 'You win. Nicely done.' : game.over === 'bot' ? 'The bot wins this one.' : game.over ? 'A draw.' : r.ok ? 'Your move.' : r.say; drawFour();
} }));
$('#four-new').onclick = () => { game = { ...four.fresh(), score: game.score }; $('#four-say').textContent = ''; drawFour(); };

/* Pixel wall */
let shared = null, colour = 'blue', at = null;
function drawWall() {
  const st = structuredClone(shared || wall.fresh()); if (at) st.cells[`${at.x},${at.y}`] = colour;
  $('#wall').innerHTML = inline(wall.draw(st, themes[s.theme]));
  if (at) { const a = $('#wall-link'); a.href = issue(`wall: ${at.x},${at.y} ${colour}`); a.classList.remove('off'); a.removeAttribute('aria-disabled'); $('#wall-say').textContent = `Column ${at.x}, row ${at.y}, ${colour}.`; }
}
for (const [n, c] of Object.entries(wall.COLOURS)) { const b = el('button', { type: 'button', title: n, ariaLabel: n }); b.style.background = c; b.setAttribute('aria-pressed', n === colour); b.onclick = () => { colour = n; pressed($('#swatches'), b); drawWall(); }; $('#swatches').append(b); }
const wallBox = $('#wall'); wallBox.tabIndex = 0; wallBox.setAttribute('role', 'group'); wallBox.setAttribute('aria-label', 'Pixel wall, arrow keys move the square');
wallBox.onclick = (e) => { const r = wallBox.getBoundingClientRect(), k = 410 / r.width, x = Math.floor(((e.clientX - r.left) * k - 30) / 11) + 1, y = Math.floor(((e.clientY - r.top) * k - 58) / 11) + 1; if (x >= 1 && y >= 1 && x <= wall.SIZE && y <= wall.ROWS) { at = { x, y }; drawWall(); } };
wallBox.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); at = at ? { x: Math.min(wall.SIZE, Math.max(1, at.x + d[0])), y: Math.min(wall.ROWS, Math.max(1, at.y + d[1])) } : { x: 16, y: 12 }; drawWall(); };

/* Bug sweeper */
let field = mines.fresh(), spot = 31, flagging = false;
const mineBox = $('#mines'); mineBox.tabIndex = 0; mineBox.setAttribute('role', 'group'); mineBox.setAttribute('aria-label', 'Bug sweeper. Arrow keys move, Enter opens, F flags');
const drawMines = () => { mineBox.innerHTML = inline(mines.draw({ ...field, by: [], last: field.over ? field.last : spot }, themes[s.theme])); $('#mines-link').href = issue(`mines: ${flagging ? 'flag ' : ''}${mines.cell(spot).toLowerCase()}`); };
const sweep = (flag) => { const r = mines.play(field, { i: spot, flag }, 'you'); field = r.state; $('#mines-say').textContent = r.say; drawMines(); };
const aim = (e) => { const r = mineBox.getBoundingClientRect(), k = 410 / r.width, x = Math.floor(((e.clientX - r.left) * k - 44) / 38), y = Math.floor(((e.clientY - r.top) * k - 66) / 38); if (x < 0 || y < 0 || x >= mines.W || y >= mines.H) return false; spot = y * mines.W + x; return true; };
mineBox.onclick = (e) => { if (aim(e)) sweep(flagging); };
mineBox.oncontextmenu = (e) => { e.preventDefault(); if (aim(e)) sweep(true); };
mineBox.onkeydown = (e) => { const x = spot % mines.W, y = Math.floor(spot / mines.W), k = { ArrowLeft: x && -1, ArrowRight: x < mines.W - 1 && 1, ArrowUp: y && -mines.W, ArrowDown: y < mines.H - 1 && mines.W }[e.key]; if (k !== undefined) { e.preventDefault(); spot += +k; drawMines(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sweep(flagging); } else if (e.key.toLowerCase() === 'f') sweep(true); };
$('#mines-flag').onclick = (e) => { flagging = !flagging; e.currentTarget.setAttribute('aria-pressed', flagging); drawMines(); };
$('#mines-new').onclick = () => { field = { ...mines.fresh(), score: field.score }; $('#mines-say').textContent = 'New field. The first square is safe.'; drawMines(); };

/* Code word */
let puzzle = word.fresh();
$('#word-link').href = issue('word: e');
function drawWord() { $('#word').innerHTML = inline(word.draw({ ...puzzle, by: [] }, themes[s.theme])); document.querySelectorAll('#keys button').forEach((b) => (b.disabled = !puzzle.over && puzzle.used.includes(b.textContent))); }
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') $('#keys').append(el('button', { type: 'button', textContent: c, ariaLabel: `Guess ${c}`, onclick: () => { const r = word.play(puzzle, { letter: c }, 'you'); puzzle = r.state; $('#word-say').textContent = r.say; $('#word-link').href = issue(`word: ${c.toLowerCase()}`); drawWord(); } }));
$('#word-new').onclick = () => { puzzle = { ...word.fresh(Math.random, puzzle.i), score: puzzle.score }; $('#word-say').textContent = ''; drawWord(); };

/* Music box: seven weekdays on a pentatonic scale, so any year sounds pleasant */
const NOTES = [659.25, 587.33, 523.25, 440, 392, 329.63, 293.66];
let audio = null, timer = null, week = 0;
function drawRoll() {
  const t = themes[s.theme], d = derive(s.profile, { tz });
  $('#roll').innerHTML = `<svg viewBox="0 0 634 82">${d.weeks.map((c, x) => c.map((q) => `<rect data-w="${x}" data-l="${q.level}" data-i="${q.i}" x="${x * 12}" y="${q.i * 12}" width="10" height="10" rx="2" fill="${t.ramp[q.level]}"/>`).join('')).join('')}</svg>`;
}
function stopMusic() { clearInterval(timer); timer = null; $('#play-btn').textContent = 'Play the year'; }
$('#play-btn').onclick = () => {
  if (timer) return stopMusic();
  audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); week = 0; $('#play-btn').textContent = 'Stop';
  const tick = () => {
    if (week > 52) return stopMusic();
    document.querySelectorAll(`#roll rect[data-w="${week}"]`).forEach((q) => {
      const l = +q.dataset.l; if (!l) return;
      q.classList.add('hit'); setTimeout(() => q.classList.remove('hit'), 160);
      const o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime;
      o.type = 'triangle'; o.frequency.value = NOTES[+q.dataset.i] / (week % 8 === 0 && +q.dataset.i > 4 ? 2 : 1);
      g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(0.025 * l, n + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.75);
      o.connect(g).connect(audio.destination); o.start(n); o.stop(n + 0.8);
    });
    week++;
  };
  tick(); timer = setInterval(tick, 190);
};

/* Directory */
let catalog = null, health = {}, how = 'all';
function drawTools() {
  if (!catalog) return;
  const q = $('#find').value.trim().toLowerCase(), box = $('#tools'); box.replaceChildren();
  const inRepo = (t) => t.recipe || t.action;
  const hit = catalog.tools.filter((t) => (!q || `${t.name} ${t.about} ${t.repo}`.toLowerCase().includes(q)) && (how === 'all' || (how === 'repo' ? inRepo(t) : how === 'host' ? t.deploy : t.demo)));
  catalog.groups.forEach((g, i) => {
    const list = hit.filter((t) => t.group === i); if (!list.length) return;
    box.append(el('h3', { textContent: g }));
    for (const t of list) {
      const ul = el('ul'), li = (...k) => ul.append(el('li', {}, ...k)), h = health[t.repo];
      if (t.recipe) li(link(`https://github.com/${HOME}/blob/main/recipes/${t.recipe}.yml`, 'Copy the workflow', ''), t.secret ? ', needs a token' : ''); else if (t.action) li('Runs as an Action, see its README');
      if (t.deploy) li(`Deploy on ${t.deploy.join(', ')}`);
      if (t.demo) li('Has a public server'); if (t.local) li(t.local);
      const flag = t.warn || (h?.repo === 'gone' ? 'Repo is gone' : h?.repo === 'archived' ? 'Archived' : h?.server === 'down' ? 'Public server was down at the last check' : '');
      if (flag) ul.append(el('li', { className: 'flag', textContent: flag }));
      box.append(el('div', { className: 't' }, link(`https://github.com/${t.repo}`, t.name, ''), el('p', { textContent: t.about }), ul));
    }
  });
  if (!hit.length) box.append(el('p', { className: 'soft', textContent: 'No tool matches. Clear the search or choose All.' }));
}
$('#find').oninput = drawTools;
$('#how').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; pressed($('#how'), b); how = b.dataset.h; drawTools(); };

function drawAll() { paintPage(); drawGraph(); drawGallery(); drawPicked(); drawFour(); drawWall(); drawMines(); drawWord(); drawRoll(); }
buildGallery(); drawThemes(); drawAll();
let wide = innerWidth >= 620; addEventListener('resize', () => { if (wide !== innerWidth >= 620) { wide = !wide; drawGraph(); } });
fetch('./catalog.json').then((r) => r.json()).then((c) => { catalog = c; drawTools(); }).catch(() => ($('#tools').textContent = 'The directory did not load. Refresh the page, or read docs/DIRECTORY.md in the repo.'));
const raw = `https://raw.githubusercontent.com/${HOME}/output/`;
fetch(raw + 'play/wall.json').then((r) => (r.ok ? r.json() : null)).then((w) => { if (w?.cells) { shared = w; drawWall(); } }).catch(() => {});
fetch(raw + 'tools/status.json').then((r) => (r.ok ? r.json() : null)).then((h) => { if (h?.status) { health = h.status; drawTools(); } }).catch(() => {});
const first = new URLSearchParams(location.search).get('user') || store.get('user');
if (first) { $('#user').value = first; $('#user').oninput({ target: $('#user') }); if (s.user) load(s.user); }

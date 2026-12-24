// One handler for every host: Request in, Response out.
import { fetchProfile, validLogin } from './fetch.js';
import { widgets, getWidget, render } from './widgets/index.js';
import { getTheme, themes } from './core/themes.js';
import { card, text, wrap, WIDE, HALF } from './core/svg.js';

const cache = new Map();
const TTL = 30 * 60e3;

async function profileFor(user, token) {
  const key = user.toLowerCase(), hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const value = fetchProfile(user, { token });
  cache.set(key, { value, until: Date.now() + TTL });
  value.catch(() => cache.delete(key));
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  return value;
}

function svg(body, seconds) {
  return new Response(body, { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': `public, max-age=${Math.min(seconds, 1800)}, s-maxage=${seconds}, stale-while-revalidate=86400`, 'access-control-allow-origin': '*', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'", 'x-content-type-options': 'nosniff' } });
}
// Problems are drawn as a card with status 200, because GitHub hides images that return an error.
function problem(msg, t, size) {
  const w = size === 'wide' ? WIDE : HALF;
  return svg(card({ w, h: 130, t, title: 'This card could not be drawn', desc: msg, body: wrap(msg, 13, w - 40, 3).map((l, i) => text(20, 62 + i * 19, l, { size: 13, fill: t.mute })).join('') }), 60);
}

export async function handle(request, env = {}) {
  const url = new URL(request.url);
  const id = (url.searchParams.get('widget') || url.pathname.replace(/\/+$/, '').split('/').pop() || '').replace(/\.svg$/, '');
  if (!id || id === 'api') return Response.json({ widgets: widgets.map((w) => ({ id: w.id, title: w.title, about: w.about, size: w.size, url: `/api/${w.id}?user=USERNAME&theme=tokyonight` })), themes: Object.keys(themes) }, { headers: { 'access-control-allow-origin': '*' } });
  const t = getTheme(url.searchParams.get('theme')), w = getWidget(id);
  if (!w) return problem(`There is no widget called "${id.slice(0, 40)}". Open /api for the list.`, t);
  const user = url.searchParams.get('user') || '';
  if (!validLogin(user)) return problem('Add ?user= and a GitHub username to the address.', t, w.size);
  const allowed = (env.ALLOWED_USERS || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (allowed.length && !allowed.includes(user.toLowerCase())) return problem('This copy only draws cards for its owner. Deploy your own, it is free.', t, w.size);
  try {
    return svg(render(id, await profileFor(user, env.GITHUB_TOKEN), { theme: url.searchParams.get('theme'), tz: url.searchParams.get('tz') || undefined }), id === 'fortune' ? 3600 : 14400);
  } catch (e) { return problem(e.message, t, w.size); }
}

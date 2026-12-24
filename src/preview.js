// Browser-only: public data without a token, for live previews. Commits, pull requests, reviews and
// commit times need a token, so those stay empty here and fill in once the Action or a host runs.
import { validLogin } from './fetch.js';

async function json(url, what) {
  let r;
  try { r = await fetch(url, { headers: { accept: 'application/json' } }); } catch { throw new Error(`Could not reach ${what}. An ad blocker or a strict network can cause this.`); }
  if (r.status === 404) throw new Error('No GitHub user with that name.');
  if (r.status === 403 || r.status === 429) throw new Error(`${what} is limiting requests from your network. Try again in an hour.`);
  if (!r.ok) throw new Error(`${what} answered ${r.status}. Try again in a minute.`);
  return r.json();
}
export async function previewProfile(login, colours = {}) {
  if (!validLogin(login)) throw new Error('That does not look like a GitHub username.');
  const gh = 'https://api.github.com/users/' + login;
  const [u, repos, cal] = await Promise.all([json(gh, 'GitHub'), json(`${gh}/repos?per_page=100&sort=pushed`, 'GitHub'), json(`https://github-contributions-api.jogruber.de/v4/${login}`, 'the contributions service')]);
  const own = repos.filter((r) => !r.fork);
  const langs = new Map();
  for (const r of own) if (r.language) langs.set(r.language, (langs.get(r.language) || 0) + Math.max(1, r.size));
  const color = (n) => colours[n] || null;
  return {
    login: u.login, name: u.name || u.login, bio: u.bio, createdAt: u.created_at, followers: u.followers, repoCount: u.public_repos,
    stars: own.reduce((a, r) => a + r.stargazers_count, 0), commits: null, prs: null, issues: null, reviews: null, stamps: [],
    days: cal.contributions.map((d) => ({ date: d.date, count: d.count })),
    languages: [...langs].map(([name, size]) => ({ name, size, color: color(name) })),
    repos: own.filter((r) => !r.archived).map((r) => ({ name: r.name, description: r.description, stars: r.stargazers_count, forks: r.forks_count, lang: r.language, color: color(r.language), createdAt: r.created_at, pushedAt: r.pushed_at })),
  };
}

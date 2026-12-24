// Reads one user's public activity from the GitHub GraphQL API. Works wherever fetch() does.
export const validLogin = (s) => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(s || '');

async function gql(query, variables, token) {
  for (let i = 0; ; i++) {
    let res;
    try { res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': '404rush-insights' }, body: JSON.stringify({ query, variables }) }); } catch {
      if (i < 3) { await new Promise((r) => setTimeout(r, 1000 * 2 ** i)); continue; }
      throw new Error('Could not reach GitHub. Try again in a few minutes.');
    }
    if (res.status >= 500 && i < 3) { await new Promise((r) => setTimeout(r, 1000 * 2 ** i)); continue; }
    if (res.status === 401) throw new Error('GitHub rejected the token. Check that it is set and has not expired.');
    if (res.status === 403 || res.status === 429) throw new Error('GitHub rate limit reached. It resets within the hour.');
    if (!res.ok) throw new Error(`GitHub answered ${res.status}. Try again in a few minutes.`);
    let body;
    try { body = await res.json(); } catch { throw new Error('GitHub sent back something unreadable. Try again in a few minutes.'); }
    if (body.errors?.some((e) => e.type === 'RATE_LIMITED')) throw new Error('GitHub rate limit reached. It resets within the hour.');
    if (body.data?.user === null) throw new Error(`No GitHub user called "${variables.login}". Organisations are not supported.`);
    if (!body.data) throw new Error(`GitHub could not answer: ${body.errors?.[0]?.message || 'unknown error'}`);
    return body.data;
  }
}

const BASE = `query($login:String!){user(login:$login){id login name bio createdAt followers{totalCount}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions totalIssueContributions}
 repositories(first:100,privacy:PUBLIC,isFork:false,ownerAffiliations:OWNER,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{name description stargazerCount forkCount createdAt pushedAt isArchived primaryLanguage{name color} languages(first:12,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`;

export async function fetchProfile(login, { token, hideLanguages = [], tz } = {}) {
  if (!validLogin(login)) throw new Error(`"${String(login).slice(0, 40)}" is not a GitHub username.`);
  if (!token) throw new Error('No token set. Add a GitHub token with no scopes as GITHUB_TOKEN.');
  const { user: u } = await gql(BASE, { login }, token);

  // The calendar covers one year per query, so ask for each year since the account was made.
  const first = new Date(u.createdAt).getUTCFullYear(), lastYear = new Date().getUTCFullYear();
  const years = Array.from({ length: lastYear - first + 1 }, (_, i) => first + i);
  const days = [];
  for (let i = 0; i < years.length; i += 4) {
    const part = years.slice(i, i + 4).map((y) => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){contributionCalendar{weeks{contributionDays{date contributionCount}}}}`).join(' ');
    const d = await gql(`query($login:String!){user(login:$login){${part}}}`, { login }, token);
    for (const y of Object.values(d.user)) for (const w of y.contributionCalendar.weeks) for (const c of w.contributionDays) days.push({ date: c.date, count: c.contributionCount });
  }

  const nodes = u.repositories.nodes.filter(Boolean);
  const hist = nodes.slice(0, 12);
  let stamps = [];
  if (hist.length) {
    const part = hist.map((r, i) => `r${i}:repository(owner:$login,name:${JSON.stringify(r.name)}){defaultBranchRef{target{... on Commit{history(first:100,author:{id:$id}){nodes{committedDate}}}}}}`).join(' ');
    // Very large repos can time out here. The clock then stays empty and every other widget still draws.
    const d = await gql(`query($login:String!,$id:ID!){${part}}`, { login, id: u.id }, token).catch(() => ({}));
    stamps = Object.values(d).flatMap((r) => r?.defaultBranchRef?.target?.history?.nodes?.map((c) => c.committedDate) || []);
  }

  const hide = new Set(hideLanguages.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const langs = new Map();
  for (const r of nodes) for (const e of r.languages.edges) {
    if (hide.has(e.node.name.toLowerCase())) continue;
    const l = langs.get(e.node.name) || { name: e.node.name, color: e.node.color, size: 0 };
    l.size += e.size; langs.set(e.node.name, l);
  }
  const c = u.contributionsCollection;
  return {
    login: u.login, name: u.name || u.login, bio: u.bio, createdAt: u.createdAt, followers: u.followers.totalCount, tz,
    commits: c.totalCommitContributions, prs: c.totalPullRequestContributions, issues: c.totalIssueContributions, reviews: c.totalPullRequestReviewContributions,
    days, stamps, languages: [...langs.values()], repoCount: u.repositories.totalCount, stars: nodes.reduce((a, r) => a + r.stargazerCount, 0),
    repos: nodes.filter((r) => !r.isArchived).map((r) => ({ name: r.name, description: r.description, stars: r.stargazerCount, forks: r.forkCount, lang: r.primaryLanguage?.name, color: r.primaryLanguage?.color, createdAt: r.createdAt, pushedAt: r.pushedAt })),
  };
}

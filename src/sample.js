import { seeded, iso } from './core/data.js';

// A made-up developer, used for the gallery, the tests and the builder before a username is typed.
export function sampleProfile(now = new Date()) {
  const r = seeded('sample');
  const days = [];
  for (let k = 900; k >= 0; k--) {
    const d = new Date(now.getTime() - k * 864e5);
    const wd = d.getUTCDay();
    const season = 0.55 + 0.45 * Math.sin((900 - k) / 38) + (k < 120 ? 0.35 : 0);
    const p = (wd === 0 || wd === 6 ? 0.35 : 0.72) * Math.max(0.25, season);
    const on = r() < p || k < 12;
    days.push({ date: iso(d), count: on ? 1 + Math.floor(r() ** 2.4 * 17 * Math.max(0.4, season)) : (r(), 0) });
  }
  const stamps = [];
  const mood = [5, 4, 2, 1, 0, 0, 0, 1, 2, 5, 8, 9, 6, 4, 6, 8, 9, 7, 5, 4, 8, 12, 14, 10];
  mood.forEach((c, h) => { for (let i = 0; i < c * 2; i++) stamps.push(new Date(Date.UTC(2026, 0, 1 + i, h, 12)).toISOString()); });
  const repo = (name, stars, forks, lang, color, description, months) => ({ name, stars, forks, lang, color, description, createdAt: iso(new Date(now - months * 2.63e9)), pushedAt: iso(new Date(now - months * months * 1.4e7)) });
  return {
    login: 'sample', name: 'Sam Pell', bio: 'Example data, not a real account', createdAt: iso(new Date(now.getTime() - 900 * 864e5)), followers: 214, repoCount: 31, stars: 487,
    commits: 612, prs: 74, issues: 33, reviews: 51, days, stamps, tz: 'UTC',
    languages: [['Python', '#3572A5', 520], ['TypeScript', '#3178c6', 310], ['Jupyter Notebook', '#DA5B0B', 190], ['C', '#555555', 120], ['R', '#198CE7', 90], ['Shell', '#89e051', 45], ['CSS', '#663399', 30]].map(([name, color, size]) => ({ name, color, size })),
    repos: [
      repo('tide-tables', 212, 31, 'Python', '#3572A5', 'Tide predictions for small harbours, with plots', 26),
      repo('paperclip', 148, 12, 'TypeScript', '#3178c6', 'Pin notes to any web page and find them later', 19),
      repo('bus-stop', 71, 9, 'Python', '#3572A5', 'When is the next bus, in one terminal command', 14),
      repo('tinyplot', 39, 4, 'C', '#555555', 'Charts in 400 lines of C', 9),
      repo('field-notes', 12, 1, 'R', '#198CE7', 'Notebooks from a statistics course', 6),
      repo('dotfiles', 5, 0, 'Shell', '#89e051', 'The usual', 25),
    ],
  };
}

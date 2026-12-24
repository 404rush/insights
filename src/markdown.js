import { getWidget } from './widgets/index.js';

/** The README snippet for one widget. `url(theme)` returns the image address for 'dark' or 'light'. */
export function picture(id, url, link) {
  const w = getWidget(id);
  const pic = `<picture><source media="(prefers-color-scheme: dark)" srcset="${url('dark')}"><img alt="${w.title}" src="${url('light')}"${w.size === 'half' ? ' width="49%"' : ''}></picture>`;
  return link ? `<a href="${link}">${pic}</a>` : pic;
}
export function snippet(ids, urlFor) {
  const out = [];
  let half = [];
  const flush = () => { if (half.length) out.push(`<p align="center">\n  ${half.join('\n  ')}\n</p>`); half = []; };
  for (const id of ids) {
    const p = picture(id, (m) => urlFor(id, m));
    if (getWidget(id).size === 'half') { half.push(p); if (half.length === 2) flush(); } else { flush(); out.push(`<p align="center">\n  ${p}\n</p>`); }
  }
  flush();
  return out.join('\n\n');
}

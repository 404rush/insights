import { insights } from './insights.js';
import { numbers } from './numbers.js';
import { fun } from './fun.js';
import { toys } from './toys.js';
import { getTheme } from '../core/themes.js';
import { derive } from '../core/data.js';

export const widgets = [...[...insights, ...numbers].map((w) => ({ ...w, kind: 'insight' })), ...[...fun, ...toys].map((w) => ({ ...w, kind: 'fun' }))];
export const getWidget = (id) => widgets.find((w) => w.id === id);

/** render('skyline', profile, { theme, tz, now }) returns an SVG string. */
export function render(id, profile, { theme, tz, now } = {}) {
  const w = getWidget(id);
  if (!w) throw new Error(`Unknown widget "${id}". Try one of: ${widgets.map((x) => x.id).join(', ')}`);
  return w.render({ p: derive(profile, { tz, now }), t: getTheme(theme) });
}

// Copies the site and the widget code it shares into dist/. No bundler, no packages.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/src', { recursive: true });
cpSync('site', 'dist', { recursive: true });
for (const f of ['core', 'widgets', 'play/four.js', 'play/wall.js', 'play/word.js', 'play/mines.js', 'sample.js', 'preview.js', 'fetch.js', 'markdown.js']) cpSync(`src/${f}`, `dist/src/${f}`, { recursive: true });
cpSync('catalog/catalog.json', 'dist/catalog.json');
console.log('Site built in dist/');

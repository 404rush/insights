import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openBranch } from './publish.js';

const input = (k, d = '') => (process.env[`INPUT_${k.toUpperCase()}`] || '').trim() || d;
try {
  const from = resolve(process.env.GITHUB_WORKSPACE || '.', input('folder', 'dist')), to = input('to');
  if (to.split('/').includes('..')) throw new Error('"to" must stay inside the branch.');
  if (!existsSync(from)) throw new Error(`Nothing to publish: ${input('folder', 'dist')} does not exist. Look at the steps above for the tool that failed.`);
  const b = openBranch({ branch: input('branch', 'output'), repo: process.env.GITHUB_REPOSITORY, token: input('token'), server: process.env.GITHUB_SERVER_URL });
  mkdirSync(join(b.dir, to), { recursive: true });
  cpSync(from, join(b.dir, to), { recursive: true });
  console.log(b.push(`Update ${to || 'files'}`) ? 'Published' : 'Nothing changed');
} catch (e) { console.log(`::error::${e.message.replace(/\r?\n/g, ' ')}`); process.exitCode = 1; }

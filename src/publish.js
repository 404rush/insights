// Keeps generated files on their own branch, so main stays free of bot commits.
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function openBranch({ branch, repo, token, server = 'https://github.com', remote }) {
  if (!/^[\w][\w./-]*$/.test(branch) || branch.includes('..')) throw new Error(`"${branch}" is not a usable branch name.`);
  const dir = mkdtempSync(join(tmpdir(), 'insights-'));
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  // The token goes in through the environment, so it never shows up in a command line or in .git/config.
  if (token) Object.assign(env, { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: `http.${server}/.extraheader`, GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}` });
  const git = (...a) => execFileSync('git', a, { cwd: dir, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  git('init', '-q');
  git('config', 'user.name', 'github-actions[bot]');
  git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  git('remote', 'add', 'origin', remote || `${server}/${repo}.git`);
  if (git('ls-remote', '--heads', 'origin', branch).trim()) {
    git('fetch', '-q', '--depth', '20', 'origin', branch);
    git('checkout', '-q', '-b', branch, 'FETCH_HEAD');
  } else git('checkout', '-q', '--orphan', branch);
  return {
    dir,
    push(message) {
      git('add', '-A');
      if (!git('status', '--porcelain').trim()) return false;
      git('commit', '-q', '-m', message);
      for (let i = 0; ; i++) {
        try { git('push', '-q', 'origin', `HEAD:refs/heads/${branch}`); return true; } catch (e) {
          // Another workflow pushed first. Put our files on top of theirs and try again.
          if (i >= 7) throw new Error(`Could not push to "${branch}". Does the workflow have "contents: write"? ${String(e.stderr || '').slice(0, 300)}`);
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300 + Math.random() * 1200 * (i + 1));
          try { git('pull', '-q', '--rebase', '-X', 'theirs', 'origin', branch); } catch { try { git('rebase', '--abort'); } catch {} }
        }
      }
    },
  };
}

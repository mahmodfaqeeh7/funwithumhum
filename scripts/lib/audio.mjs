// Cross-platform (Windows/Mac/Linux) audio helpers — no shell needed.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';

export function lufs(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128', '-f', 'null', '-'], {encoding: 'utf8'});
  const m = [...(r.stderr ?? '').matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  if (!m) throw new Error(`Could not measure loudness of ${file}`);
  return Number(m[1]);
}

/** Run npx (npx.cmd on Windows needs a shell). */
export const npx = (args, opts = {}) => spawnSync('npx', args, {stdio: 'inherit', shell: process.platform === 'win32', ...opts});

/** Props for remotion via a temp JSON file (inline JSON breaks in the Windows shell). */
export const propsFile = (obj) => {
  fs.mkdirSync('tmp', {recursive: true});
  const f = `tmp/props-${Object.values(obj).join('-')}.json`;
  fs.writeFileSync(f, JSON.stringify(obj));
  return `--props=${f}`;
};

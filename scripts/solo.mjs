// Standalone Short: voice (only missing lines, one voice per character) → render → out/solo/<id>/short[.ar].mp4
// Usage: npm run solo -- --id=solo-001-lights                 English (voice + video)
//        npm run solo -- --id=solo-001-lights --lang=ar       Arabic (needs English voiced first)
//        --render-only (no voice, 0 credits) · --revoice (record every line again) · --over-budget (after Mahmoud's yes)
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {epOut} from './lib/episode.mjs';
import {npx, propsFile} from './lib/audio.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const id = arg('id');
const lang = arg('lang') ?? 'en';
const cfg = JSON.parse(fs.readFileSync('config/episodes.json', 'utf8'));
const ep = cfg.episodes.find((e) => e.id === id && e.solo);
if (!ep) { console.log(`Pick a standalone Short: --id=${cfg.episodes.filter((e) => e.solo).map((e) => e.id).join(' | ')}`); process.exit(1); }

if (!process.argv.includes('--render-only')) {
  const extra = ['--revoice', '--over-budget'].filter((f) => process.argv.includes(f)).map((f) => (f === '--revoice' ? '--force' : f));
  const r = spawnSync(process.execPath, ['--env-file=.env', 'scripts/voice-lines.mjs', `--episode=${id}`, `--lang=${lang}`, ...extra], {stdio: 'inherit'});
  if (r.status !== 0) process.exit(r.status ?? 1);
}
const dir = epOut(ep);
fs.mkdirSync(dir, {recursive: true});
const out = `${dir}/short${lang === 'en' ? '' : `.${lang}`}.mp4`;
console.log(`\n🎬 ${ep.title} (${lang}) → ${out}`);
const r = npx(['remotion', 'render', 'src/index.ts', ep.comp, out, propsFile({lang})]);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`\n✅ Done: ${out}\n   Title/description/tags: episodes/${id}/exports/youtube.md`);

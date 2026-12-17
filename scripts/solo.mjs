// Standalone Short (board style): voice (if not done yet) → render → out/solo/<id>/short.mp4
// Usage: npm run solo -- --id=solo-001-xyz            · --render-only  (skip voice)  · --revoice (record again) · --lang=ar
// Takes already recorded are re-used (0 credits); only missing ones call ElevenLabs.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {epOut} from './lib/episode.mjs';
import {npx} from './lib/audio.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const id = arg('id');
const lang = arg('lang') ?? 'en';
const cfg = JSON.parse(fs.readFileSync('config/episodes.json', 'utf8'));
const ep = cfg.episodes.find((e) => e.id === id && e.solo);
if (!ep) { console.log(`Pick a standalone Short: --id=${cfg.episodes.filter((e) => e.solo).map((e) => e.id).join(' | ')}`); process.exit(1); }

const m = JSON.parse(fs.readFileSync(`episodes/${id}/manifest.json`, 'utf8'));
const missing = m.scenes.flatMap((s) => s.lines).filter((l) => !(lang === 'en' ? l.audio : l.ar?.audio)).length;
if (!process.argv.includes('--render-only') && (missing || process.argv.includes('--revoice'))) {
  console.log(`🎙  Voice (${missing} lines missing) — small takes`);
  const r = spawnSync(process.execPath, ['--env-file=.env', 'scripts/voice-chapters.mjs', `--episode=${id}`, '--chapters=all', `--lang=${lang}`, ...(process.argv.includes('--revoice') ? [] : ['--reuse'])], {stdio: 'inherit'});
  if (r.status !== 0) process.exit(r.status ?? 1);
}
const dir = epOut(ep);
fs.mkdirSync(dir, {recursive: true});
const out = `${dir}/short${lang === 'en' ? '' : `.${lang}`}.mp4`;
console.log(`\n🎬 ${ep.title} → ${out}`);
const r = npx(['remotion', 'render', 'src/index.ts', ep.comp, out, `--props=${JSON.stringify({lang})}`]);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`\n✅ Done: ${out}\n   Title/description/tags: episodes/${id}/exports/youtube.md · cover: episodes/${id}/exports/cover.jpg`);

// Render all Shorts of the current episode (9:16) and write their YouTube titles/descriptions.
// Usage: npm run shorts            · --only=2 · --lang=ar (Arabic version: Arabic voice + Arabic captions)
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pickEpisode, epOut} from './lib/episode.mjs';
import {npx} from './lib/audio.mjs';

const ep = pickEpisode();
const only = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1];
const sf = JSON.parse(fs.readFileSync(`episodes/${ep.id}/shorts.json`, 'utf8'));
const prefix = `${ep.comp}-`;
const lang = process.argv.find((a) => a.startsWith('--lang='))?.split('=')[1] ?? 'en';
const num = ep.out.match(/episode-(\d+)/)?.[1] ?? '000';
const SDIR = `${epOut(ep)}/shorts`;   // e.g. out/ep3/shorts/short1.mp4
fs.mkdirSync(SDIR, {recursive: true});
const notes = [];
for (const sd of sf.shorts) {
  if (only && String(sd.n) !== only) continue;
  if (sd.lines.some((l) => 'hook' in l && !(lang === 'en' ? l.audio : l.ar?.audio))) console.log(`⚠️  Short ${sd.n} has an unvoiced hook — run: npm run voice:shorts -- --lang=${lang}`);
  const out = `${SDIR}/short${sd.n}${lang === 'en' ? '' : `.${lang}`}.mp4`;
  console.log(`\n🎬 Short ${sd.n} · ${sd.title} → ${out}`);
  const r = npx(['remotion', 'render', 'src/index.ts', `${prefix}Short${sd.n}`, out, `--props=${JSON.stringify({lang})}`]);
  if (r.status !== 0) process.exit(r.status ?? 1);
  if (sd.youtube) notes.push(`## Short ${sd.n} — ${sd.title}\nFile: ${out}\n\nTitle: ${sd.youtube.title}\n\nDescription:\n${sd.youtube.description}\n`);
}
fs.mkdirSync(`episodes/${ep.id}/exports`, {recursive: true});
fs.writeFileSync(`episodes/${ep.id}/exports/shorts.md`, `# Shorts — ${ep.title ?? ep.id}\n\n${notes.join('\n')}`);
console.log(`\n✅ Done. Titles/descriptions: episodes/${ep.id}/exports/shorts.md`);

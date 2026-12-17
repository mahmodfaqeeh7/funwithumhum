// Full render of an episode (voice + music + video mixed in one pass), then clears the patch flags.
// Usage: npm run render                       current episode, English (the video you upload)
//        npm run render -- --lang=ar          Arabic AUDIO TRACK only (.m4a, same length) → YouTube Studio → Languages → add audio track
//        npm run render -- --episode=episode-002-x
import fs from 'node:fs';
import {pickEpisode} from './lib/episode.mjs';
import {npx} from './lib/audio.mjs';

const ep = pickEpisode();
const lang = process.argv.find((a) => a.startsWith('--lang='))?.split('=')[1] ?? 'en';
const t0 = Date.now();
if (lang !== 'en') {
  const out = ep.out.replace(/\.mp4$/, `.${lang}.m4a`);
  console.log(`🎧 Rendering ${ep.id} ${lang} audio track → ${out}`);
  const r = npx(['remotion', 'render', 'src/index.ts', ep.comp, out, '--codec=aac', `--props=${JSON.stringify({lang})}`]);
  if (r.status !== 0) process.exit(r.status ?? 1);
  console.log(`\n✅ ${out} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  process.exit(0);
}
console.log(`🎬 Rendering ${ep.id} → ${ep.out}`);
const r = npx(['remotion', 'render', 'src/index.ts', ep.comp, ep.out]);
if (r.status !== 0) process.exit(r.status ?? 1);
const f = `episodes/${ep.id}/manifest.json`;
const m = JSON.parse(fs.readFileSync(f, 'utf8'));
delete m.needsFullRender;
m.pendingPatch = [];
fs.writeFileSync(f, JSON.stringify(m, null, 2) + '\n');
console.log(`\n✅ ${ep.out} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);

// Load the approved script (script/script.md) into the manifest: one beat per line for now.
// Script format: **[c1-2]** English line   and under it   > AR: السطر بالعربي   (the Arabic track of the same line).
// The storyboard step regroups lines into beats and picks visuals later; line ids and audio stay.
// Usage: npm run script:load            (current episode) · re-run safely: keeps audio for unchanged lines (per language)
import fs from 'node:fs';
import {pickEpisode} from './lib/episode.mjs';

const EP = pickEpisode().id;
const mp = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
const md = fs.readFileSync(`episodes/${EP}/${m.script ?? 'script/script.md'}`, 'utf8');

const old = new Map(m.scenes.flatMap((s) => s.lines).map((l) => [l.id, l]));
let chapter = 'Cold open';
const scenes = [];
let last = null;
for (const raw of md.split('\n')) {
  const h = raw.match(/^##\s+(.+)/);
  if (h) { chapter = h[1].replace(/^Chapter\s+\d+:\s*/i, '').trim(); continue; }
  const ar = raw.match(/^>\s*AR:\s*(.+)$/);
  if (ar && last) {
    const t = ar[1].trim();
    const prevAr = old.get(last.id)?.ar;
    last.ar = prevAr && prevAr.text === t ? prevAr : {text: t};
    continue;
  }
  const l = raw.match(/^\*\*\[(c[\dx]+-\d+)\]\*\*\s*(.+)$/);
  if (!l) continue;
  const [, id, raw0] = l;
  const sp = raw0.match(/^\(([A-Z]+)\)\s*/);   // (HUM) text → speaker hum
  const speaker = sp ? sp[1].toLowerCase() : 'narrator';
  const text = sp ? raw0.slice(sp[0].length) : raw0;
  const prev = old.get(id);
  const line = prev && prev.text === text.trim() ? {...prev, speaker} : {id, speaker, text: text.trim()};
  delete line.ar;
  last = line;
  const n = String(scenes.length + 1).padStart(2, '0');
  scenes.push({
    id: `B${n}`, version: 1, status: 'script', chapter, lines: [line],
    estSeconds: Math.round(text.split(/\s+/).length / 2.5 * 10) / 10,
    visual: {type: 'remotion', component: 'MoodScene', props: {text: chapter}},
    transition: 'fade', history: [],
  });
}
m.scenes = scenes;
m.status = 'script';
fs.writeFileSync(mp, JSON.stringify(m, null, 2) + '\n');
const lines = scenes.map((s) => s.lines[0]);
console.log(`✅ ${EP}: ${lines.length} lines · EN needing voice ${lines.filter((l) => !l.audio).length} · AR missing text ${lines.filter((l) => !l.ar).length} · AR needing voice ${lines.filter((l) => l.ar && !l.ar.audio).length}`);

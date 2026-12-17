// Scaffold a new episode with the house standard (folders, manifest, music plan, registry entry).
// Usage: npm run new-episode -- --slug=no-laughing --title="In this town… nobody laughs" --style=toon|blocky
import fs from 'node:fs';
import {episodesConfig} from './lib/episode.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const slug = arg('slug');
const title = arg('title') ?? slug;
const prevStyles = episodesConfig().episodes.filter((e) => !e.solo).map((e) => e.style);
const style = arg('style') ?? (prevStyles.at(-1) === 'toon' ? 'blocky' : 'toon');   // alternate A/B
if (!slug) { console.log('Usage: npm run new-episode -- --slug=madoff --title="..."'); process.exit(1); }

const cfg = episodesConfig();
const n = cfg.episodes.filter((e) => !e.solo).length + 1;   // standalone Shorts don't count
const num = String(n).padStart(3, '0');
const id = `episode-${num}-${slug}`;
const comp = `E${num}`;
if (cfg.episodes.some((e) => e.id === id)) { console.log(`${id} already exists`); process.exit(1); }

for (const d of ['research', 'script', 'storyboard', 'exports']) fs.mkdirSync(`episodes/${id}/${d}`, {recursive: true});
for (const d of ['audio', 'visuals']) fs.mkdirSync(`public/episodes/${id}/${d}`, {recursive: true});

const manifest = {
  id, title, titleAr: '', style, status: 'research', fps: 30, width: 1920, height: 1080,
  introAfter: null, music: null, script: 'script/script.md', videoPriority: [], scenes: [], shorts: [],
};
fs.writeFileSync(`episodes/${id}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
const music = {
  chapters: {}, silence: [], intro: 'curious', outro: 'reflective',
  volume: {underVoice: 0.22, inPauses: 0.5},
  note: 'Fill chapters (c0, c1, …) with: curious | mischief | tension | reflective. Silence ≈5% at the twist + the last lines.',
};
fs.writeFileSync(`episodes/${id}/music.json`, JSON.stringify(music, null, 2) + '\n');
fs.writeFileSync(`episodes/${id}/shorts.json`, JSON.stringify({episode: id, cta: {en: 'Full story on the channel', ar: 'القصة كاملة على القناة'}, shorts: []}, null, 2) + '\n');
fs.writeFileSync(`episodes/${id}/research/sources.md`, `# Sources — ${title}\n\n| Scene | Claim | Status | Source |\n|---|---|---|---|\n`);
fs.writeFileSync(`episodes/${id}/script/script.md`, `# Script: ${title}\n\nStyle: ${style} · EN main track, AR line under each EN line.\n\n**[c0-1]** EN line\n> AR: السطر بالعربي\n`);

const reg = 'src/episodes.ts';
let s = fs.readFileSync(reg, 'utf8');
s = s.replace('// </episodes-imports>', `import ep${num} from '../episodes/${id}/manifest.json';\nimport ep${num}Music from '../episodes/${id}/music.json';\nimport ep${num}Shorts from '../episodes/${id}/shorts.json';\n// </episodes-imports>`);
s = s.replace('  // </episodes-list>', `  {id: '${id}', comp: '${comp}', manifest: ep${num} as unknown as Manifest, music: ep${num}Music as MusicPlan, shorts: ep${num}Shorts as ShortsFile},\n  // </episodes-list>`);
fs.writeFileSync(reg, s);

cfg.episodes.push({id, comp, out: `out/episode-${num}.mp4`, title, style});
cfg.current = id;
fs.writeFileSync('config/episodes.json', JSON.stringify(cfg, null, 2) + '\n');
console.log(`✅ ${id} created and set as current (composition ${comp}, style ${style}).\n   Next: script → storyboard (see docs/PLAYBOOK.md).`);

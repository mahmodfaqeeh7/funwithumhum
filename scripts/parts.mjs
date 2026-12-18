// Split a rendered story episode into vertical parts for YouTube Shorts + Instagram Reels, labelled
// "Part 1 / الجزء الأول"… Each part ends with "Watch Part 2" (last: "The end"). Cuts at chapter starts, 1–3 min each.
// Needs: npm run render (EN video) and, for Arabic parts, npm run render -- --lang=ar (AR track) first.
// Usage: npm run parts                    → out/parts/<id>/part1.mp4 … + part1.ar.mp4 … + posts.md (captions per part)
//        npm run parts -- --lang=en       only English · --lang=ar only Arabic · --only=2 one part
import fs from 'node:fs';
import {pickEpisode} from './lib/episode.mjs';
import {npx, propsFile} from './lib/audio.mjs';
import {planParts} from '../src/lib/storyTimeline.ts';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const ep = pickEpisode();
const timingFile = `episodes/${ep.id}/timing.json`;
if (!fs.existsSync(timingFile)) { console.error('⛔ Parts work for story episodes (with timing.json).'); process.exit(1); }
const m = JSON.parse(fs.readFileSync(`episodes/${ep.id}/manifest.json`, 'utf8'));
const parts = planParts(m, JSON.parse(fs.readFileSync(timingFile, 'utf8')), m.fps);
const langs = arg('lang') ? [arg('lang')] : ['en', 'ar'];
const only = arg('only') ? Number(arg('only')) : null;

// the episode render must be reachable by Remotion → copy into public/renders (git-ignored)
fs.mkdirSync('public/renders', {recursive: true});
const video = ep.out, arTrack = ep.out.replace(/\.mp4$/, '.ar.m4a');
if (!fs.existsSync(video)) { console.error(`⛔ ${video} not found → run: npm run render`); process.exit(1); }
fs.copyFileSync(video, `public/renders/${ep.id}.mp4`);
if (langs.includes('ar')) {
  if (!fs.existsSync(arTrack)) { console.error(`⛔ ${arTrack} not found → run: npm run render -- --lang=ar`); process.exit(1); }
  fs.copyFileSync(arTrack, `public/renders/${ep.id}.ar.m4a`);
}
const dir = `out/parts/${ep.id}`;
fs.mkdirSync(dir, {recursive: true});
const sec = (fr) => (fr / m.fps).toFixed(0);
console.log(`✂️  ${ep.id}: ${parts.length} parts → ${parts.map((p, i) => `P${i + 1} ${sec(p.to - p.from)}s`).join(' · ')}`);

for (const [i, p] of parts.entries()) {
  const n = i + 1;
  if (only && n !== only) continue;
  for (const lang of langs) {
    const out = `${dir}/part${n}${lang === 'en' ? '' : `.${lang}`}.mp4`;
    console.log(`\n🎬 Part ${n} (${lang}) → ${out}`);
    const r = npx(['remotion', 'render', 'src/index.ts', 'Part', out, propsFile({episode: ep.id, part: n, parts: parts.length, from: p.from, to: p.to, lang})]);
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
}

// captions for posting (YouTube Shorts title + Instagram caption) per part
const T = {en: m.title.replace(/^In this town…\s*/i, ''), ar: m.titleAr || 'حارس الساعات'};
const AR = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن'];
const md = [`# Posts — ${m.title}`, '', 'Post one part a day, in order. Pin a comment on each: "Part N+1 tomorrow 👀".', ''];
parts.forEach((p, i) => {
  const n = i + 1, last = n === parts.length;
  md.push(`## Part ${n} (${sec(p.to - p.from)} s)`,
    `- **EN title:** ${m.title} — Part ${n}${last ? ' (Final)' : ''}`,
    `- **EN caption:** In this town, the Hourkeeper takes anyone who sleeps less than 6 hours… Part ${n}/${parts.length}${last ? '. How many hours did YOU sleep? 👇' : '. Part ' + (n + 1) + ' tomorrow 👀'} #shorts #animation #story #thriller`,
    `- **AR title:** ${T.ar} — الجزء ${AR[n] ?? n}${last ? ' (الأخير)' : ''}`,
    `- **AR caption:** بهاي الحارة، حارس الساعات بياخد كل واحد نام أقل من ست ساعات… الجزء ${AR[n] ?? n} من ${parts.length}${last ? '. قديش نمت مبارح؟ 👇' : '. الجزء الجاي بكرا 👀'} #قصص #انيميشن`,
    '');
});
fs.writeFileSync(`${dir}/posts.md`, md.join('\n'));
console.log(`\n✅ Done → ${dir}  (posting captions: ${dir}/posts.md)`);

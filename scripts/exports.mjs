// Publishing exports for the current episode: .srt subtitles per audio language + YouTube chapter timestamps.
// Usage: npm run exports   → episodes/<id>/exports/{subtitles.en.srt, subtitles.ar.srt, chapters.txt}
import fs from 'node:fs';
import {lineOffsets, timeline, TRANSITION_FRAMES} from '../src/lib/manifest.ts';
import {pickEpisode} from './lib/episode.mjs';
import {displayWords} from '../src/lib/displayWords.ts';
import {storyTimeline} from '../src/lib/storyTimeline.ts';

const ep = pickEpisode();
const m = JSON.parse(fs.readFileSync(`episodes/${ep.id}/manifest.json`, 'utf8'));
const fps = m.fps;
const tl = timeline(m);
const byId = Object.fromEntries(m.scenes.map((s) => [s.id, s]));
const out = `episodes/${ep.id}/exports`;
fs.mkdirSync(out, {recursive: true});

const ts = (ms, sep = ',') => {
  const h = Math.floor(ms / 3600000), mi = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = Math.round(ms % 1000);
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`;
};
const yt = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Same grouping as the on-screen subtitles: ≤6 words or ≤2.6 s, break after punctuation.
const paginate = (words, maxWords = 6, maxMs = 2600) => {
  const pages = []; let cur = [];
  for (const w of words) {
    if (cur.length && (cur.length >= maxWords || w.endMs - cur[0].startMs > maxMs)) { pages.push(cur); cur = []; }
    cur.push(w);
    if (/[.!?؟…،]$/.test(w.text)) { pages.push(cur); cur = []; }
  }
  if (cur.length) pages.push(cur);
  // never leave a lonely 1-word cue: glue it to the previous page (up to 8 words)
  for (let i = pages.length - 1; i > 0; i--) {
    if (pages[i].length === 1 && pages[i - 1].length + 1 <= 8) { pages[i - 1].push(...pages[i]); pages.splice(i, 1); }
  }
  return pages;
};

const cuesBy = {en: [], ar: []};
const chapters = [];
// Story episodes (timing.json): one slot per line = longer of EN/AR, both tracks start together.
const timingFile = `episodes/${ep.id}/timing.json`;
if (fs.existsSync(timingFile)) {
  const {lines} = storyTimeline(m, JSON.parse(fs.readFileSync(timingFile, 'utf8')), fps);
  const chapterOf = Object.fromEntries(m.scenes.flatMap((s) => s.lines.map((l) => [l.id, s.chapter])));
  let last = null;
  for (const x of lines) {
    const ch = chapterOf[x.line.id];
    if (ch !== last) { chapters.push({ms: x.startMs, name: ch}); last = ch; }
    for (const [lang, words] of [['en', x.line.words], ['ar', x.line.ar?.words]]) {
      if (!words?.length) continue;
      for (const p of paginate(displayWords(words, lang))) cuesBy[lang].push({a: x.startMs + p[0].startMs, b: x.startMs + p[p.length - 1].endMs + 150, t: p.map((w) => w.text).join(' ')});
    }
  }
  chapters[0].ms = 0; chapters[0].name = chapters[0].name || 'Cold open';
  for (const [lang, cues] of Object.entries(cuesBy)) {
    if (!cues.length) continue;
    for (let i = 0; i < cues.length - 1; i++) cues[i].b = Math.min(cues[i].b, cues[i + 1].a - 20);
    fs.writeFileSync(`${out}/subtitles.${lang}.srt`, cues.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${c.t}\n`).join('\n'));
    console.log(`✅ ${cues.length} ${lang} cues → ${out}/subtitles.${lang}.srt`);
  }
  fs.writeFileSync(`${out}/chapters.txt`, chapters.map((c) => `${yt(c.ms)} ${c.name}`).join('\n') + '\n');
  console.log(`✅ ${chapters.length} chapters → ${out}/chapters.txt`);
  process.exit(0);
}
for (const x of tl) {
  const s = byId[x.id];
  if (!s) continue;
  const startMs = ((x.from + TRANSITION_FRAMES) / fps) * 1000;
  if (s.chapter && !chapters.some((c) => c.name === s.chapter)) chapters.push({name: s.chapter, ms: Math.max(0, (x.from / fps) * 1000)});
  const offs = lineOffsets(s);
  s.lines.forEach((l, i) => {
    for (const [lang, words] of [['en', l.words], ['ar', l.ar?.words]]) {
      if (!words?.length) continue;
      for (const p of paginate(displayWords(words, lang))) {
        cuesBy[lang].push({a: startMs + offs[i] + p[0].startMs, b: startMs + offs[i] + p[p.length - 1].endMs + 150, t: p.map((w) => w.text).join(' ')});
      }
    }
  });
}
for (const [lang, cues] of Object.entries(cuesBy)) {
  if (!cues.length) continue;
  for (let i = 0; i < cues.length - 1; i++) cues[i].b = Math.min(cues[i].b, cues[i + 1].a - 20); // no overlaps
  fs.writeFileSync(`${out}/subtitles.${lang}.srt`, cues.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${c.t}\n`).join('\n'));
  console.log(`✅ ${cues.length} ${lang} subtitle cues → ${out}/subtitles.${lang}.srt`);
}

// YouTube chapters: first must be 0:00, each ≥10 s.
chapters[0].ms = 0;
const intro = tl.find((x) => x.id === 'INTRO');
const list = chapters.filter((c, i) => i === 0 || c.ms - chapters[i - 1].ms >= 10000);
fs.writeFileSync(`${out}/chapters.txt`, list.map((c) => `${yt(c.ms)} ${c.name}`).join('\n') + '\n');
const end = tl[tl.length - 1].to / fps;
console.log(`✅ ${list.length} chapters → ${out}/chapters.txt   (video ${yt(end * 1000)}${intro ? `, intro at ${yt(intro.from / fps * 1000)}` : ''})`);
console.log(fs.readFileSync(`${out}/chapters.txt`, 'utf8'));

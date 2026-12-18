// Dialogue voicing: every line in the voice of its speaker (config/voice.json → cast), the same voices in EN and AR.
// EN sets the timing; AR clips are fitted inside their EN line (sped up ≤ maxTempo, else flagged ⛔ to shorten).
// Usage: npm run voice:lines -- --episode=<id> [--lang=ar] [--lines=c1-2,c1-3] [--force] [--model=eleven_v4] [--over-budget]
// Model per language: config/voice.json → dialogue.models (AR = eleven_v4).
// Lines that already have audio are skipped (0 credits) unless --force or listed in --lines.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {pickEpisode} from './lib/episode.mjs';
import {lufs} from './lib/audio.mjs';
import {ttsVoice, toWords, forSpeech, voiceConfig, langArg, langConfig, castVoice, cleanupChain, logCredits, guardBudget} from './lib/eleven.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const EP = pickEpisode().id;
const LANG = langArg();
const LC = langConfig(LANG);
const D = {...voiceConfig.dialogue, model: arg('model') ?? voiceConfig.dialogue.models?.[LANG] ?? voiceConfig.dialogue.model};
const mp = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
const save = () => fs.writeFileSync(mp, JSON.stringify(m, null, 2) + '\n');
const only = arg('lines')?.split(',');
const force = process.argv.includes('--force');
const dir = `public/episodes/${EP}/audio/${LANG}`;
fs.mkdirSync(`${dir}/raw`, {recursive: true});
const sh = (cmd, a) => execFileSync(cmd, a, {stdio: ['ignore', 'pipe', 'pipe']}).toString();
const ms = (f) => Math.round(Number(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])) * 1000);

const lines = m.scenes.flatMap((s) => s.lines.map((l) => ({s, l})));
const textOf = (l) => (LANG === 'en' ? l.text : l.ar?.text);
const slot = (l) => (LANG === 'en' ? l : (l.ar ??= {text: ''}));
if (LANG !== 'en' && lines.some(({l}) => !l.audio)) { console.error('⛔ Voice English first (npm run voice:lines). The Arabic track is fitted to the English lines.'); process.exit(1); }
const todo = lines.filter(({l}) => textOf(l) && (only ? only.includes(l.id) : force || !slot(l).audio));
if (!todo.length) { console.log(`Nothing to voice for ${LANG} (all lines have audio). Use --force or --lines=… to redo.`); process.exit(0); }

const chars = todo.reduce((n, {l}) => n + forSpeech(textOf(l), LANG).length, 0);
console.log(`🎙  ${EP} · ${LANG} · ${todo.length} lines · model ${D.model}`);
for (const sp of [...new Set(todo.map(({l}) => l.speaker ?? 'narrator'))]) {
  const c = castVoice(sp);
  console.log(`   ${sp.padEnd(9)} → ${c.name}${c.temp ? '   ⚠️ temporary voice' : ''}`);
}
guardBudget(chars, D.model);

const CHAIN = cleanupChain().replace(/,?loudnorm=[^,]*/, '');
const fitWarn = [];
let used = 0;
for (const [i, {s, l}] of todo.entries()) {
  const all = lines.map((x) => x.l);
  const idx = all.indexOf(l);
  const prev = all[idx - 1], next = all[idx + 1];
  const text = forSpeech(textOf(l), LANG);
  const voice = castVoice(l.speaker ?? 'narrator');
  const r = await ttsVoice(text, voice.voiceId, {
    model: D.model, settings: D.settings, seed: voiceConfig.seed,
    previous: prev ? forSpeech(textOf(prev) ?? '', LANG) : undefined, next: next ? forSpeech(textOf(next) ?? '', LANG) : undefined,
  });
  used += text.length;
  const target = slot(l);
  const ver = Number(target.audio?.file.match(/_v(\d+)\.mp3$/)?.[1] ?? 0) + 1;
  const raw = `${dir}/raw/${l.id}_v${ver}.mp3`, wav = `${dir}/raw/${l.id}_v${ver}.wav`;
  fs.writeFileSync(raw, r.audio);
  let words = toWords(r.alignment);
  // trim: start 80 ms before the first word, end 250 ms after the last
  const a = Math.max(0, (words[0]?.startMs ?? 0) - 80) / 1000;
  const b = ((words.at(-1)?.endMs ?? 0) + 250) / 1000;
  sh('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-ss', a.toFixed(3), '-to', b.toFixed(3), '-af', `${CHAIN},afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse`, '-ar', '44100', wav]);
  words = words.map((w) => ({...w, startMs: w.startMs - Math.round(a * 1000), endMs: w.endMs - Math.round(a * 1000)}));
  let tempo = 1;
  if (LANG !== 'en') {
    const dur = ms(wav), en = l.audio.durationMs, max = LC.fit?.maxTempo ?? 1.15;
    if (dur > en) { tempo = Math.min(dur / en, max); if (dur / en > max) fitWarn.push(`${l.id} (+${((dur / max - en) / 1000).toFixed(1)}s)`); }
  }
  const rel = path.posix.join('episodes', EP, 'audio', LANG, `${l.id}_v${ver}.mp3`);
  const gain = -16 - lufs(wav);
  sh('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `${tempo > 1 ? `atempo=${tempo.toFixed(4)},` : ''}volume=${gain.toFixed(2)}dB,alimiter=limit=0.89`, '-b:a', '192k', `public/${rel}`]);
  if (tempo > 1) words = words.map((w) => ({...w, startMs: Math.round(w.startMs / tempo), endMs: Math.round(w.endMs / tempo)}));
  target.audio = {file: rel, durationMs: ms(`public/${rel}`)};
  target.words = words;
  (s.history ??= []).push({at: new Date().toISOString(), what: 'voice-line', lang: LANG, line: l.id, speaker: l.speaker ?? 'narrator', version: ver, model: D.model});
  save();
  console.log(`   ✅ ${String(i + 1).padStart(2)}/${todo.length} ${l.id} ${(l.speaker ?? 'narrator').padEnd(8)} ${(target.audio.durationMs / 1000).toFixed(1)}s${tempo > 1 ? ` (fitted ×${tempo.toFixed(2)})` : ''}`);
}
const c = logCredits(`${EP} ${LANG} lines`, used, D.model);
if (fitWarn.length) console.log(`\nℹ️  Arabic longer than English even at 1.15× — the picture waits for it (no action needed):\n   ${fitWarn.join(' · ')}`);
console.log(`\nDone. ${used} chars ≈ ${c.credits} credits (channel this month: ${c.month}/${c.budget}).`);

// Voice the NEW hook lines of an episode's Shorts, per language (en: hook.text · ar: hook.ar.text, Jordanian primer auto-cut).
// Usage: npm run voice:shorts  [-- --lang=ar]   (only hooks without audio) · --force to redo
import fs from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {tts, toWords, forSpeech, forPace, voiceConfig, langArg, langConfig, cleanupChain, logCredits, guardBudget} from './lib/eleven.mjs';
import {pickEpisode} from './lib/episode.mjs';
import {lufs} from './lib/audio.mjs';

const EP = pickEpisode().id;
const file = `episodes/${EP}/shorts.json`;
const sf = JSON.parse(fs.readFileSync(file, 'utf8'));
const LANG = langArg();
const LC = langConfig(LANG);
const preset = {model: LC.model, settings: LC.settings};
const force = process.argv.includes('--force');
const dir = `public/episodes/${EP}/audio/shorts/${LANG}`;
fs.mkdirSync(`${dir}/raw`, {recursive: true});
const CHAIN = cleanupChain(process.argv.find((a) => a.startsWith('--clean='))?.split('=')[1]).replace(/,?loudnorm=[^,]*/, '');
const todo = sf.shorts.flatMap((sd) => sd.lines.filter((l) => 'hook' in l && (LANG === 'en' ? l.text : l.ar?.text) && (!(LANG === 'en' ? l.audio : l.ar?.audio) || force)));
guardBudget(todo.reduce((n, l) => n + (LANG === 'en' ? l.text : l.ar.text).length + (LC.primer?.length ?? 0), 0), preset.model);
const ms = (f) => Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString()) * 1000);

let used = 0;
for (const sd of sf.shorts) {
  for (const l of sd.lines) {
    if (!todo.includes(l)) continue;
    const t = LANG === 'en' ? l : l.ar;
    const spoken = forPace(forSpeech(t.text, LANG));
    const primer = LC.primer ? `${LC.primer}\n\n` : '';  // accent primer (AR), cut out below
    const text = `${primer}${spoken}`;
    const ver = Number(t.audio?.file.match(/_v(\d+)\.mp3$/)?.[1] ?? 0) + 1;
    const raw = `${dir}/raw/${l.hook}_v${ver}.mp3`, wav = `${dir}/raw/${l.hook}_v${ver}.wav`, out = `${dir}/${l.hook}_v${ver}.mp3`;
    const r = await tts(text, {lang: LANG, model: preset.model, settings: preset.settings, seed: voiceConfig.seed});
    fs.writeFileSync(raw, r.audio);
    // where the hook really starts (after the primer), matching letters only
    const isL = (c) => /[\p{L}\p{N}]/u.test(c);
    const map = []; let flat = '';
    r.alignment.characters.forEach((c, k) => { if (isL(c)) { flat += c; map.push(k); } });
    const probe = [...spoken].filter(isL).join('').slice(0, 10);
    const at = flat.lastIndexOf(probe);
    let cut = primer && at >= 0 ? Math.max(0, r.alignment.character_start_times_seconds[map[at]] - 0.12) : 0;
    // snap the cut into the real pause between the primer and the hook (timestamps can be a bit off)
    if (primer) {
      const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', raw, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';
      const sil = []; let s0 = null;
      for (const ln of log.split('\n')) { const a = ln.match(/silence_start: ([\d.]+)/); if (a) s0 = Number(a[1]); const b = ln.match(/silence_end: ([\d.]+)/); if (b && s0 !== null) { sil.push([s0, Number(b[1])]); s0 = null; } }
      const near = sil.filter(([a, b]) => Math.abs((a + b) / 2 - cut) < 0.9).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0];
      if (near) cut = Math.max(near[0], near[1] - 0.12);
    }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', cut.toFixed(3), '-i', raw, '-af', CHAIN, '-ar', '44100', wav]);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `volume=${(-16 - lufs(wav)).toFixed(2)}dB,alimiter=limit=0.89`, '-b:a', '192k', out]);
    t.audio = {file: `episodes/${EP}/audio/shorts/${LANG}/${l.hook}_v${ver}.mp3`, durationMs: ms(out)};
    t.words = toWords(r.alignment).filter((w) => w.startMs >= cut * 1000).map((w) => ({...w, startMs: w.startMs - Math.round(cut * 1000), endMs: w.endMs - Math.round(cut * 1000)}));
    used += text.length;
    fs.writeFileSync(file, JSON.stringify(sf, null, 2) + '\n');
    console.log(`✅ Short ${sd.n} hook ${l.hook} ${LANG} v${ver}: ${(t.audio.durationMs / 1000).toFixed(1)}s`);
  }
}
const c = used ? logCredits(`${EP} shorts ${LANG}`, used, preset.model) : {credits: 0, month: 0, budget: 0};
console.log(`Done. ≈ ${c.credits} credits (channel this month: ${c.month}/${c.budget}).`);

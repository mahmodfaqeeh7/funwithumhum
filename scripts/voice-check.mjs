// Pronunciation check before spending credits: shows what ElevenLabs will read and flags risky bits.
// EN: digits and ALL-CAPS abbreviations · AR: digits and Latin words the pronunciation map didn't convert.
// Usage: npm run voice:check   (both languages)
import fs from 'node:fs';
import {pickEpisode} from './lib/episode.mjs';
const voiceConfig = JSON.parse(fs.readFileSync('config/voice.json', 'utf8'));

const EP = pickEpisode().id;
const m = JSON.parse(fs.readFileSync(`episodes/${EP}/manifest.json`, 'utf8'));
const forSpeech = (t, lang) => { for (const [a, b] of Object.entries(voiceConfig.langs[lang].pronunciation ?? {})) t = t.split(a).join(b); return t; };
const lines = m.scenes.flatMap((s) => s.lines);
let bad = 0, missingAr = 0, chars = {en: 0, ar: 0};
for (const l of lines) {
  const en = forSpeech(l.text, 'en');
  chars.en += en.length;
  const r1 = en.match(/[0-9]+|\b[A-Z]{2,}\b/g);
  if (r1) { bad++; console.log(`⚠️  EN ${l.id}: ${r1.join(', ')}\n    ${en}`); }
  if (!l.ar?.text) { missingAr++; continue; }
  const ar = forSpeech(l.ar.text, 'ar');
  chars.ar += ar.length;
  const r2 = ar.match(/[0-9]+|[A-Za-z][A-Za-z.'-]*/g);
  if (r2) { bad++; console.log(`⚠️  AR ${l.id}: ${r2.join(', ')}\n    ${ar}`); }
  if (/هلأ/.test(l.ar.text)) { bad++; console.log(`⚠️  AR ${l.id}: «هلأ» → use «هسا»`); }
  // length check: Arabic much longer than English won't fit the picture
  if (ar.length > en.length * 1.25) console.log(`ℹ️  AR ${l.id} is ${Math.round((ar.length / en.length) * 100)}% of the English length — may not fit`);
}
console.log(`\nChars: EN ${chars.en} · AR ${chars.ar} (≈ ${Math.ceil(chars.en * 0.43)} + ${Math.ceil(chars.ar * 0.43)} credits on eleven_v4, before primers)`);
if (missingAr) console.log(`${missingAr} line(s) have no Arabic yet (line.ar.text).`);
console.log(bad ? `${bad} issue(s) → fix the text or add to config/voice.json langs.<lang>.pronunciation.` : '✅ Both languages are clean for the voice.');

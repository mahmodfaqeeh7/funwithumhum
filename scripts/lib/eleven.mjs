// ElevenLabs client: TTS with character timestamps, per language (en = main track, ar = second audio track).
import fs from 'node:fs';

const API = 'https://api.elevenlabs.io/v1';
export const KEY = process.env.ELEVENLABS_API_KEY;
export const voiceConfig = JSON.parse(fs.readFileSync(new URL('../../config/voice.json', import.meta.url)));
export const LANGS = Object.keys(voiceConfig.langs);

export const langArg = (argv = process.argv) => {
  const l = argv.find((a) => a.startsWith('--lang='))?.split('=')[1] ?? 'en';
  if (!voiceConfig.langs[l]) { console.error(`Unknown --lang=${l} (use ${LANGS.join(' | ')})`); process.exit(1); }
  return l;
};
export const langConfig = (lang) => voiceConfig.langs[lang];
export const voiceIdFor = (lang) => {
  const env = langConfig(lang).voiceIdEnv;
  const id = process.env[env] || voiceConfig.cast?.narrator?.voiceId;
  if (!KEY || !id) { console.error(`Missing ELEVENLABS_API_KEY in .env (or ${env})`); process.exit(1); }
  return id;
};
export const cleanupChain = (name = voiceConfig.cleanup) => voiceConfig.cleanupChains[name] ?? voiceConfig.cleanupChains.L;

/** Apply the language's pronunciation map (spoken text only). */
export const forSpeech = (text, lang = 'en') => {
  let t = text;
  for (const [from, to] of Object.entries(langConfig(lang).pronunciation ?? {})) t = t.split(from).join(to);
  return t;
};

/** Medium pace: "…" becomes a comma, except a short dramatic beat (≤2 words before the next stop). */
export const forPace = (text) =>
  text.replace(/…\s*/g, (m, offset, all) => {
    const rest = all.slice(offset + m.length);
    const next = rest.split(/[.؟?!…،,:]/)[0].trim();
    const words = next ? next.split(/\s+/).length : 0;
    return words > 0 && words <= 2 ? '… ' : ', ';
  }).replace(/[,،]\s*([.؟?!])/g, '$1').trim();

export async function tts(text, {lang = 'en', model, settings, seed, format = voiceConfig.outputFormat} = {}) {
  const lc = langConfig(lang);
  const body = {text, model_id: model ?? lc.model, voice_settings: settings ?? lc.settings};
  if (seed !== undefined) body.seed = seed;
  const res = await fetch(`${API}/text-to-speech/${voiceIdFor(lang)}/with-timestamps?output_format=${format}`, {
    method: 'POST',
    headers: {'xi-api-key': KEY, 'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const json = await res.json();
  return {audio: Buffer.from(json.audio_base64, 'base64'), alignment: json.normalized_alignment ?? json.alignment};
}

/** Character timestamps → [{text, startMs, endMs}] words. Drops [audio tags]. */
export function toWords(alignment) {
  const {characters: ch, character_start_times_seconds: st, character_end_times_seconds: en} = alignment;
  const words = [];
  let cur = null, inTag = false;
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (c === '[') { inTag = true; continue; }
    if (inTag) { if (c === ']') inTag = false; continue; }
    if (/\s/.test(c)) { if (cur) { words.push(cur); cur = null; } continue; }
    if (!cur) cur = {text: '', startMs: Math.round(st[i] * 1000), endMs: 0};
    cur.text += c;
    cur.endMs = Math.round(en[i] * 1000);
  }
  if (cur) words.push(cur);
  return words;
}

// ---- credit log for THIS channel (the ElevenLabs account is shared with the first channel) ----
const LOG = new URL('../../config/credits-log.json', import.meta.url);
export const BUDGET = 70000;
export const readLog = () => (fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : {budgetPerMonth: BUDGET, entries: []});
export const monthUsed = (log = readLog(), month = new Date().toISOString().slice(0, 7)) =>
  log.entries.filter((e) => e.at.startsWith(month)).reduce((n, e) => n + e.credits, 0);
/** Credits ≈ characters × model rate (eleven_v4 measured ≈ 0.43 credit/char on the first channel). */
export const estimateCredits = (chars, model = 'eleven_v4') => Math.ceil(chars * (/v4/.test(model) ? 0.43 : 1));
export function logCredits(what, chars, model) {
  const log = readLog();
  const credits = estimateCredits(chars, model);
  log.entries.push({at: new Date().toISOString(), what, chars, credits, model});
  fs.writeFileSync(LOG, JSON.stringify(log, null, 2) + '\n');
  return {credits, month: monthUsed(log), budget: log.budgetPerMonth};
}
/** Stop before a run would push this month past the channel budget (override with --over-budget). */
export function guardBudget(chars, model) {
  const est = estimateCredits(chars, model);
  const used = monthUsed();
  const budget = readLog().budgetPerMonth;
  console.log(`💳 This run ≈ ${est.toLocaleString()} credits · this month so far ${used.toLocaleString()} / ${budget.toLocaleString()}`);
  if (used + est > budget && !process.argv.includes('--over-budget')) {
    console.error(`⛔ Would go over the monthly budget (${budget.toLocaleString()}). Re-run with --over-budget if Mahmoud approved it.`);
    process.exit(1);
  }
}

// ---- cast: one voice per character (config/voice.json → cast) ----
export const castVoice = (speaker = 'narrator') => {
  const c = voiceConfig.cast?.[speaker] ?? voiceConfig.cast?.narrator;
  if (!c) { console.error(`No voice for speaker "${speaker}" in config/voice.json → cast`); process.exit(1); }
  return c;
};
/** TTS with an explicit voice id (dialogue lines). */
export async function ttsVoice(text, voiceId, {model, settings, previous, next, seed, format = voiceConfig.outputFormat} = {}) {
  if (!KEY) { console.error('Missing ELEVENLABS_API_KEY in .env'); process.exit(1); }
  const body = {text, model_id: model, voice_settings: settings};
  if (seed !== undefined) body.seed = seed;
  if (!/eleven_v[34]/.test(model)) { if (previous) body.previous_text = previous; if (next) body.next_text = next; }
  const res = await fetch(`${API}/text-to-speech/${voiceId}/with-timestamps?output_format=${format}`, {
    method: 'POST', headers: {'xi-api-key': KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const json = await res.json();
  return {audio: Buffer.from(json.audio_base64, 'base64'), alignment: json.normalized_alignment ?? json.alignment};
}

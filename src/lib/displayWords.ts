// The voice reads some words through the pronunciation map (config/voice.json langs.<lang>.pronunciation),
// so word timings come back in the spoken form ("Hum-hum", "تشات جي بي تي"). Subtitles must show the written form.
// This merges those spoken word runs back into the written form, keeping their timing.
import voice from '../../config/voice.json' with {type: 'json'};

type W = {text: string; startMs: number; endMs: number};
const PUNCT = /[.،,؟?!:;…"«»]+$/u;
const bare = (t: string) => t.replace(PUNCT, '');

const langs = (voice as {langs: Record<string, {pronunciation?: Record<string, string>}>}).langs;
const rulesFor = (lang: string) =>
  Object.entries(langs[lang]?.pronunciation ?? {})
    .filter(([written, spoken]) => written.trim() !== spoken.trim())
    .map(([written, spoken]) => ({written: written.trim(), spoken: spoken.trim().split(/\s+/).map(bare)}))
    .sort((a, b) => b.spoken.length - a.spoken.length);
const RULES: Record<string, ReturnType<typeof rulesFor>> = Object.fromEntries(Object.keys(langs).map((l) => [l, rulesFor(l)]));

export const displayWords = <T extends W>(words: T[], lang = 'en'): T[] => {
  const rules = RULES[lang] ?? [];
  const out: T[] = [];
  for (let i = 0; i < words.length; ) {
    const rule = rules.find((r) => r.spoken.every((s, k) => words[i + k] && bare(words[i + k].text) === s));
    if (!rule) { out.push(words[i]); i++; continue; }
    const last = words[i + rule.spoken.length - 1];
    const tail = last.text.match(PUNCT)?.[0] ?? '';
    out.push({...words[i], text: rule.written.replace(/[.]$/, '') + tail, endMs: last.endMs});
    i += rule.spoken.length;
  }
  return out;
};

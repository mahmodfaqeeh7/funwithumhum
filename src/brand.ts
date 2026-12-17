import type React from 'react';
import brandJson from '../config/brand.json';

const c = brandJson.colors;
/** Same keys as the first studio's engine (night/navy/cobalt/orange/paper/mist) so every scene keeps working, re-skinned. */
export const C = {
  night: c.night.hex,   // deep teal
  navy: c.navy.hex,     // teal
  cobalt: c.cobalt.hex, // mustard
  orange: c.orange.hex, // tomato — the ONE highlight
  paper: c.paper.hex,   // cream
  mist: c.mist.hex,     // sand
  ink: c.ink.hex,
  hoodie: c.hoodie.hex,
} as const;

/** Fredoka (EN display) · Nunito (EN body) · Baloo Bhaijaan 2 (AR). Each stack falls back to the other script. */
export const F = {
  en: "Fredoka, 'Baloo Bhaijaan 2', sans-serif",
  body: "Nunito, 'Baloo Bhaijaan 2', sans-serif",
  ar: "'Baloo Bhaijaan 2', Fredoka, sans-serif",
} as const;

export type Lang = 'en' | 'ar';
export const LANGS: Lang[] = ['en', 'ar'];

/** Direction + font for text in a language. */
export const textStyle = (lang: Lang = 'en'): React.CSSProperties =>
  lang === 'ar' ? {direction: 'rtl', fontFamily: F.ar} : {direction: 'ltr', fontFamily: F.en};

/** Pick the text for a language from a plain string or {en, ar}. */
export type Text2 = string | {en: string; ar?: string};
export const t2 = (t: Text2 | undefined, lang: Lang = 'en') =>
  t === undefined ? '' : typeof t === 'string' ? t : (lang === 'ar' ? t.ar ?? t.en : t.en);

/** Convert Western digits to Arabic-Indic for on-screen Arabic text. */
export const arDigits = (s: string | number) => String(s).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** Text with no Arabic letters (dates, codes, English titles) must stay LTR inside RTL layouts. */
export const ltrIfLatin = (t: string): React.CSSProperties =>
  /[\u0600-\u06FF]/.test(t) ? {} : {direction: 'ltr', unicodeBidi: 'isolate'};

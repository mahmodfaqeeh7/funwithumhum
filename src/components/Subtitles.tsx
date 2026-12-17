import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {displayWords} from '../lib/displayWords';
import {C, Lang, textStyle} from '../brand';

export type Word = {text: string; startMs: number; endMs: number};

/** Group words into short subtitle "pages" (max words / max duration / break on punctuation). */
export const paginate = (words: Word[], maxWords = 6, maxMs = 2600): Word[][] => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    if (cur.length && (cur.length >= maxWords || w.endMs - cur[0].startMs > maxMs)) {
      pages.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.!?؟…،]$/.test(w.text)) {
      pages.push(cur);
      cur = [];
    }
  }
  if (cur.length) pages.push(cur);
  // never flash a lonely 1-word page: glue it to the previous one
  for (let i = pages.length - 1; i > 0; i--) {
    if (pages[i].length === 1 && pages[i - 1].length + 1 <= maxWords + 2) { pages[i - 1].push(...pages[i]); pages.splice(i, 1); }
  }
  return pages;
};

/** Burned-in captions (Shorts, or a single-language render). The spoken word is bright, the rest softer.
 *  Long episodes ship WITHOUT burned captions: one picture serves both audio tracks → .srt per language instead. */
export const Subtitles: React.FC<{words: Word[]; vertical?: boolean; lang?: Lang}> = ({words: spokenWords, vertical = false, lang = 'en'}) => {
  const words = displayWords(spokenWords, lang);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const page = paginate(words, vertical ? 4 : 6).find((p) => ms >= p[0].startMs && ms <= p[p.length - 1].endMs + 150);
  if (!page) return null;
  return (
    <AbsoluteFill style={{justifyContent: vertical ? 'center' : 'flex-end', alignItems: 'center', paddingBottom: vertical ? 0 : 70}}>
      <div style={{
        ...textStyle(lang), fontWeight: 700, fontSize: vertical ? 84 : 52,
        lineHeight: 1.3, textAlign: 'center', maxWidth: vertical ? 900 : 1500,
        background: vertical ? 'transparent' : 'rgba(18,60,68,.78)', padding: '6px 28px 12px', borderRadius: 16,
        textShadow: vertical ? `0 6px 0 ${C.ink}` : 'none',
        WebkitTextStroke: vertical ? `3px ${C.ink}` : undefined, paintOrder: 'stroke fill',
      }}>
        {page.map((w, i) => {
          const active = ms >= w.startMs && ms <= w.endMs + 80;
          return (
            <span key={i} style={{color: active && vertical ? C.cobalt : C.paper, opacity: active ? 1 : 0.7}}>
              {w.text}{i < page.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

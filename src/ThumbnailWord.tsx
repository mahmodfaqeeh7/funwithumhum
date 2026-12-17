import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C} from './brand';
import {Character, ArtStyle} from './cast';
import type {Expression, Pose} from './cast/types';
import {loadBrandFonts} from './lib/fonts';

loadBrandFonts();

/** Humhum family: the subject is usually a CHARACTER (Humhum's expression) + the problem object (sticker).
 *  lang 'en' → Fredoka heavy word · lang 'ar' → Lalezar (no Latin glyphs; use font: "Fredoka" in texts for Latin/digits).
 *  Original notes — "One giant word" thumbnail style (learned from top Arabic essay channels):
 *  ONE concept word, huge heavy Arabic letters stretched with tatweel (ـ) so a single high-contrast black-and-white
 *  subject can stand IN the middle of the word, a hard drop shadow, plain background, nothing else.
 *  Brand version: Lalezar, Orange word (or Paper on dark), host/object cut-out in B&W. */
export type ThumbnailWordProps = {
  lines: string[];            // 1–2 lines, use tatweel ـ to open a gap for the subject, e.g. ["الهـــــويّة"]
  subject?: string;           // staticFile path of a transparent PNG (object…)
  character?: {who?: string; expression?: Expression; pose?: Pose; art?: ArtStyle; height?: number; x?: number; y?: number; flip?: boolean; behind?: boolean};
  lang?: 'en' | 'ar';
  bg?: 'paper' | 'night';
  color?: string;             // word color
  subjectHeight?: number;     // px
  subjectX?: number;          // horizontal offset from centre, px
  size?: number;              // font size px
  badge?: string[];           // optional small logos (staticFile paths) bottom-left
  subjectRaw?: boolean;       // subject already prepared (e.g. B&W with one colour kept) → no CSS filter
  subjectY?: number;          // bottom offset px
  wordY?: number;             // move the word up (−) / down (+), px
  wordX?: number;             // move the word left (−) / right (+), px
  texts?: {text: string; x: number; y: number; size: number; color?: string; shadow?: string; rotate?: number; font?: string}[];  // extra words placed by centre (px), in front
  lineGap?: number;           // px between lines (negative = tighter)
  stickers?: {src: string; x: number; y: number; size: number; rotate?: number; behind?: boolean}[];  // logos/objects placed by centre (px), in front (behind: true → under the words)
  host?: {src: string; height?: number; side?: 'left' | 'right'; flip?: boolean};  // the channel host as a second figure
};

export const ThumbnailWord: React.FC<ThumbnailWordProps> = ({lines, subject, character, lang = 'en', bg = 'paper', color, subjectHeight = 640, subjectX = 0, size = 300, badge = [], subjectRaw = false, subjectY = -10, host, wordY = 0, wordX = 0, stickers = [], texts = [], lineGap = -10}) => {
  const word = color ?? C.orange;
  const shadow = C.ink;
  const wordFont = lang === 'ar' ? {fontFamily: 'Lalezar', direction: 'rtl' as const} : {fontFamily: 'Fredoka', fontWeight: 700, direction: 'ltr' as const, letterSpacing: -4};
  const ch = character && (
    <div style={{position: 'absolute', left: `calc(50% + ${character.x ?? 0}px)`, bottom: character.y ?? -20, transform: 'translateX(-50%)', filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.4))'}}>
      <Character who={character.who ?? 'humhum'} expression={character.expression ?? 'panic'} pose={character.pose ?? 'handsUp'} art={character.art} flip={character.flip}
        height={character.height ?? 680} alive={false} />
    </div>
  );
  return (
    <AbsoluteFill style={{background: bg === 'paper' ? C.paper : C.night, overflow: 'hidden'}}>
      {/* paper grain / vignette */}
      <AbsoluteFill style={{background: bg === 'paper'
        ? 'radial-gradient(circle at 50% 45%, rgba(255,255,255,.55), rgba(0,0,0,.10) 85%)'
        : `radial-gradient(circle at 50% 40%, ${C.navy}, ${C.night} 75%)`}} />
      {stickers.filter((st) => st.behind).map((st) => (
        <Img key={st.src + st.x} src={staticFile(st.src)} style={{position: 'absolute', left: st.x - st.size / 2, top: st.y - st.size / 2, width: st.size,
          transform: `rotate(${st.rotate ?? 0}deg)`, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.45))'}} />
      ))}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 0, transform: `translate(${wordX}px, ${wordY}px)`}}>
        {lines.map((l, i) => (
          <div key={i} style={{...wordFont, fontSize: size, lineHeight: lines.length > 1 ? 0.95 : 1.1, color: word,
            whiteSpace: 'nowrap', textShadow: `14px 14px 0 ${shadow}`, marginTop: lines.length > 1 && i ? lineGap : 0}}>{l}</div>
        ))}
      </AbsoluteFill>
      {character?.behind && ch}
      {subject && <Img src={staticFile(subject)} style={{position: 'absolute', left: `calc(50% + ${subjectX}px)`, bottom: subjectY, height: subjectHeight,
        transform: 'translateX(-50%)', filter: `${subjectRaw ? '' : `grayscale(1) contrast(1.55) brightness(${bg === 'paper' ? 1.02 : 1.15}) `}drop-shadow(0 14px 24px rgba(0,0,0,.45))`}} />}
      {!character?.behind && ch}
      {host && (
        <Img src={staticFile(host.src)} style={{position: 'absolute', [host.side ?? 'right']: -20, bottom: -14, height: host.height ?? 360,
          transform: host.flip ? 'scaleX(-1)' : undefined,
          filter: `grayscale(1) contrast(1.5) drop-shadow(0 0 3px ${bg === 'paper' ? '#fff' : '#000'}) drop-shadow(0 12px 20px rgba(0,0,0,.5))`}} />
      )}
      {texts.map((t) => (
        <div key={t.text + t.x} style={{position: 'absolute', left: t.x, top: t.y, transform: `translate(-50%, -50%) rotate(${t.rotate ?? 0}deg)`, direction: t.font || lang === 'en' ? 'ltr' : 'rtl', fontFamily: t.font ?? (lang === 'en' ? 'Fredoka' : 'Lalezar'), fontWeight: t.font || lang === 'en' ? 700 : undefined,
          fontSize: t.size, lineHeight: 1.1, whiteSpace: 'nowrap', color: t.color ?? word, textShadow: `${Math.round(t.size / 22)}px ${Math.round(t.size / 22)}px 0 ${t.shadow ?? shadow}`}}>{t.text}</div>
      ))}
      {stickers.filter((st) => !st.behind).map((st) => (
        <Img key={st.src + st.x} src={staticFile(st.src)} style={{position: 'absolute', left: st.x - st.size / 2, top: st.y - st.size / 2, width: st.size,
          transform: `rotate(${st.rotate ?? 0}deg)`, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.45))'}} />
      ))}
      {badge.length > 0 && (
        <div style={{position: 'absolute', left: 30, bottom: 26, display: 'flex', gap: 14}}>
          {badge.map((b) => <Img key={b} src={staticFile(b)} style={{height: 86, borderRadius: 18, boxShadow: '0 6px 16px rgba(0,0,0,.35)'}} />)}
        </div>
      )}
    </AbsoluteFill>
  );
};

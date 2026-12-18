// Vertical "Part N" clip (YouTube Shorts / Instagram Reels) cut from a rendered story episode.
// The 16:9 episode sits in the middle over a blurred copy of itself; "Part 1 / الجزء الأول" on top;
// burned captions in the clip's language under the picture; a "next part" card at the end. Bottom 340 px kept clear.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Lang, textStyle} from '../brand';
import {Subtitles} from '../components/Subtitles';
import type {Manifest} from '../lib/manifest';
import {storyTimeline, Timing} from '../lib/storyTimeline';
export {planParts} from '../lib/storyTimeline';
import ep1 from '../../episodes/episode-001-hourkeeper/manifest.json';
import ep1t from '../../episodes/episode-001-hourkeeper/timing.json';

export const STORIES: Record<string, {manifest: Manifest; timing: Timing; title: {en: string; ar: string}}> = {
  'episode-001-hourkeeper': {manifest: ep1 as unknown as Manifest, timing: ep1t as Timing, title: {en: 'The Hourkeeper', ar: 'حارس الساعات'}},
};
export const END_CARD = 75;
const AR_ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
export const partLabel = (n: number, lang: Lang) => (lang === 'ar' ? `الجزء ${AR_ORD[n] ?? n}` : `Part ${n}`);

export type PartProps = {episode: string; part: number; parts: number; from: number; to: number; lang: Lang};

export const PartClip: React.FC<PartProps> = ({episode, part, parts, from, to, lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = STORIES[episode];
  const len = to - from;
  const {lines} = storyTimeline(st.manifest, st.timing, fps);
  const fr = (ms: number) => Math.round((ms / 1000) * fps);
  const video = staticFile(`renders/${episode}.mp4`);
  const pop = spring({frame: f, fps, config: {damping: 12}});
  const end = f >= len;
  const endIn = spring({frame: f - len, fps, config: {damping: 12}});
  const last = part === parts;
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      {/* blurred fill */}
      <AbsoluteFill style={{transform: 'scale(3.6)', filter: 'blur(28px) brightness(.45)', transformOrigin: '50% 50%'}}>
        <OffthreadVideo src={video} trimBefore={from} muted style={{width: 1080, height: 608, position: 'absolute', top: 656}} />
      </AbsoluteFill>
      {/* the episode, 16:9 in the middle */}
      <div style={{position: 'absolute', left: 0, top: 560, width: 1080, height: 608, boxShadow: '0 20px 60px rgba(0,0,0,.6)', borderTop: `6px solid ${C.orange}`, borderBottom: `6px solid ${C.orange}`}}>
        <OffthreadVideo src={video} trimBefore={from} muted={lang !== 'en'} style={{width: 1080, height: 608}} />
      </div>
      {lang !== 'en' && <Audio src={staticFile(`renders/${episode}.${lang}.m4a`)} trimBefore={from} />}
      {/* Part label + title */}
      <div style={{position: 'absolute', top: 170, width: '100%', textAlign: 'center', ...textStyle(lang)}}>
        <div style={{display: 'inline-block', background: C.orange, color: C.paper, fontWeight: 700, fontSize: 78, padding: '0 40px 10px', borderRadius: 20,
          border: `6px solid ${C.ink}`, transform: `scale(${pop}) rotate(-2deg)`}}>{partLabel(part, lang)}</div>
        <div style={{marginTop: 26, fontWeight: 700, fontSize: 66, color: C.paper, textShadow: `0 5px 0 ${C.ink}`}}>{st.title[lang]}</div>
      </div>
      {/* captions under the picture */}
      {lines.map((l) => {
        const s = fr(l.startMs) - from;
        const words = lang === 'ar' ? l.line.ar?.words : l.words;
        if (!words || s + fr(l.dur) < 0 || s > len) return null;
        return (
          <Sequence key={l.line.id} from={s} durationInFrames={Math.max(1, Math.min(fr(l.dur) + 8, len - s))} layout="none">
            <div style={{position: 'absolute', top: 1190, left: 40, width: 1000, height: 330}}>
              <Subtitles words={words} vertical lang={lang} />
            </div>
          </Sequence>
        );
      })}
      {/* end card */}
      {end && (
        <AbsoluteFill style={{background: 'rgba(8,24,34,.88)', alignItems: 'center', justifyContent: 'center', ...textStyle(lang)}}>
          <div style={{transform: `scale(${endIn})`, textAlign: 'center'}}>
            <div style={{fontWeight: 700, fontSize: 96, color: C.cobalt}}>
              {last ? (lang === 'ar' ? 'النهاية' : 'The end') : lang === 'ar' ? `تابع ${partLabel(part + 1, 'ar')}` : `Watch Part ${part + 1}`}
            </div>
            <div style={{marginTop: 24, fontWeight: 600, fontSize: 52, color: C.paper}}>
              {last ? (lang === 'ar' ? 'القصة كاملة على القناة' : 'Full episode on the channel') : '⬇️'}
            </div>
            <div style={{marginTop: 50, fontFamily: F.en, fontWeight: 700, fontSize: 58, color: C.orange}}>Humhum family</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

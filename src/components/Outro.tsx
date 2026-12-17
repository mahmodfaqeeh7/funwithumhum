import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Lang, textStyle} from '../brand';
import {Toon} from '../cast/Toon';
import {Blocky} from '../cast/Blocky';
import {Backdrop} from './Backdrop';

export type OutroProps = {nextTitle?: string; lang?: Lang; art?: 'toon' | 'blocky'};

const T = {
  en: {q: 'What would YOU do?', c: 'Tell me in the comments', sub: 'Subscribe', subbed: '✓ Subscribed', next: 'Next story… soon'},
  ar: {q: 'وإنت؟ شو كنت رح تعمل؟', c: 'احكيلي بالتعليقات', sub: 'اشترك', subbed: '✓ مشترك', next: 'القصة الجاية… قريباً'},
};

/** 8 s end screen. Left half stays clear for YouTube end-screen elements (video + subscribe). */
export const Outro: React.FC<OutroProps> = ({nextTitle, lang = 'en', art = 'toon'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = T[lang];
  const pose = spring({frame: f - 4, fps, config: {damping: 12}});
  const l1 = spring({frame: f - 14, fps, config: {damping: 16}});
  const btn = spring({frame: f - 30, fps, config: {damping: 10}});
  const pressed = f > 60 && f < 70;
  const subscribed = f >= 66;
  const l3 = spring({frame: f - 76, fps, config: {damping: 16}});
  const Ch = art === 'blocky' ? Blocky : Toon;
  return (
    <AbsoluteFill>
      <Backdrop mode="day" glow={0.3} />
      <div style={{position: 'absolute', right: 60, bottom: 10, transform: `translateY(${(1 - pose) * 400}px)`}}>
        <Ch who="humhum" expression={subscribed ? 'laughing' : 'happy'} pose={subscribed ? 'cheer' : 'wave'} height={760} />
      </div>
      <div style={{position: 'absolute', left: 1000, top: 250, width: 520, ...textStyle(lang), display: 'flex', flexDirection: 'column', alignItems: lang === 'ar' ? 'flex-end' : 'flex-start', gap: 24}}>
        <div style={{fontWeight: 700, fontSize: 78, lineHeight: 1.1, color: C.night, opacity: l1, transform: `translateY(${(1 - l1) * 30}px)`}}>{t.q}</div>
        <div style={{fontWeight: 600, fontSize: 38, color: '#7a6a58', opacity: l1}}>{t.c}</div>
        <div style={{marginTop: 6, transform: `scale(${btn * (pressed ? 0.92 : 1)})`, fontWeight: 700, fontSize: 48, padding: '4px 44px 12px', borderRadius: 18,
          background: subscribed ? C.paper : C.orange, color: subscribed ? C.ink : C.paper, border: `5px solid ${C.ink}`,
          boxShadow: subscribed ? 'none' : `0 8px 0 ${C.ink}`}}>
          {subscribed ? t.subbed : t.sub}
        </div>
        <div style={{marginTop: 18, opacity: l3, fontWeight: 600, fontSize: 34, color: C.night, transform: `translateY(${interpolate(l3, [0, 1], [12, 0])}px)`}}>
          {nextTitle ?? t.next}
        </div>
      </div>
    </AbsoluteFill>
  );
};

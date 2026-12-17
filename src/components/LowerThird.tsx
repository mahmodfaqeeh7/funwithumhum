import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Lang, textStyle} from '../brand';
import {Character} from '../cast';
import type {Expression} from '../cast/types';

export type LowerThirdProps = {title: string; badge?: string; who?: string; expression?: Expression; withCharacter?: boolean; lang?: Lang};

/** Transparent overlay: name plate (+ optional character) slides in, out at the end. */
export const LowerThird: React.FC<LowerThirdProps> = ({title, badge, who = 'humhum', expression = 'happy', withCharacter = true, lang = 'en'}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const inn = spring({frame: f, fps, config: {damping: 16}});
  const outp = spring({frame: f - (durationInFrames - 15), fps, config: {damping: 20}});
  const x = ((1 - inn) * 700 + outp * 700) * (lang === 'ar' ? 1 : -1);
  const sub = spring({frame: f - 8, fps, config: {damping: 16}});
  const side = lang === 'ar' ? 'right' : 'left';
  return (
    <AbsoluteFill>
      {withCharacter && (
        <div style={{position: 'absolute', [side]: 30, bottom: 0, transform: `translateX(${x}px)`}}>
          <Character who={who} expression={expression} pose="wave" height={480} />
        </div>
      )}
      <div style={{position: 'absolute', [side]: withCharacter ? 420 : 80, bottom: 110, ...textStyle(lang),
        display: 'flex', flexDirection: 'column', alignItems: lang === 'ar' ? 'flex-end' : 'flex-start', transform: `translateX(${x}px)`}}>
        <div style={{background: C.paper, border: `5px solid ${C.ink}`, padding: '0 30px 6px', borderRadius: 18, boxShadow: `0 8px 0 ${C.ink}`,
          fontFamily: 'Fredoka', fontWeight: 700, fontSize: 70, color: C.orange, direction: 'ltr'}}>
          Humhum <span style={{color: C.night, fontSize: 48}}>family</span>
        </div>
        <div style={{marginTop: 12, background: C.night, color: C.paper, fontWeight: 600, fontSize: 36, padding: '4px 26px 8px', borderRadius: 14, opacity: sub}}>
          {title}
        </div>
        {badge && (
          <div style={{background: C.cobalt, color: C.ink, fontWeight: 700, fontSize: 30, padding: '2px 22px 6px', marginTop: 10, borderRadius: 10, opacity: sub}}>{badge}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Lang, textStyle} from '../brand';

/** Small chapter label that slides in at the top when a new chapter starts (left for EN, right for AR). */
export const ChapterTag: React.FC<{text: string; lang?: Lang}> = ({text, lang = 'en'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inn = spring({frame: f - 6, fps, config: {damping: 18}});
  const out = interpolate(f, [100, 115], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ar = lang === 'ar';
  return (
    <div style={{position: 'absolute', top: 56, [ar ? 'right' : 'left']: 64, ...textStyle(lang), opacity: Math.min(inn, out),
      transform: `translateX(${(1 - inn) * (ar ? 60 : -60)}px)`, display: 'flex', alignItems: 'center',
      background: C.paper, padding: '6px 24px 8px', borderRadius: 14, [ar ? 'borderRight' : 'borderLeft']: `8px solid ${C.orange}`,
      boxShadow: '0 6px 0 rgba(43,29,26,.25)'}}>
      <span style={{fontWeight: 700, fontSize: 32, color: C.ink}}>{text}</span>
    </div>
  );
};

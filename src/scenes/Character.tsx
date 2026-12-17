import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Lang, t2, Text2, textStyle} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {Character as Cast, ArtStyle} from '../cast';
import type {Expression, Pose} from '../cast/types';

export type CharacterSceneProps = {
  who?: string; expression?: Expression; pose?: Pose; art?: ArtStyle;
  caption?: Text2; side?: 'left' | 'right'; mode?: 'day' | 'night'; lang?: Lang;
};

/** One family member on screen with a speech panel. Breathing + blinking come from the character itself. */
export const Character: React.FC<CharacterSceneProps> = ({who = 'humhum', expression = 'neutral', pose = 'idle', art = 'toon', caption, side = 'right', mode = 'day', lang = 'en'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 13}});
  const cap = spring({frame: f - 12, fps, config: {damping: 13}});
  const onRight = side === 'right';
  return (
    <AbsoluteFill>
      <Backdrop mode={mode} />
      <div style={{position: 'absolute', bottom: 0, [onRight ? 'right' : 'left']: 140, transform: `translateY(${(1 - enter) * 500}px)`}}>
        <Cast who={who} expression={expression} pose={pose} art={art} flip={!onRight} height={900} />
      </div>
      {caption && (
        <div style={{position: 'absolute', top: 250, [onRight ? 'left' : 'right']: 160, maxWidth: 900, ...textStyle(lang),
          background: C.paper, border: `6px solid ${C.ink}`, borderRadius: 34, padding: '20px 48px 30px', boxShadow: `0 10px 0 ${C.ink}`,
          fontWeight: 700, fontSize: 88, color: C.ink, lineHeight: 1.2,
          transform: `scale(${cap})`, transformOrigin: onRight ? 'right center' : 'left center'}}>
          {t2(caption, lang)}
        </div>
      )}
    </AbsoluteFill>
  );
};

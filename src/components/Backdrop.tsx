import React, {createContext, useContext} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C} from '../brand';

/** On the endless board the board draws the background, so scenes skip theirs. */
export const BackdropOff = createContext(false);

/** Warm sunset backdrop. `day` = cream paper with soft sun; `night` = deep teal with a mustard glow. */
export const Backdrop: React.FC<{glow?: number; mode?: 'day' | 'night'}> = ({glow = 0.4, mode = 'night'}) => {
  const f = useCurrentFrame();
  const off = useContext(BackdropOff);
  if (off) return null;
  const x = 50 + Math.sin(f / 90) * 6;
  const y = 45 + Math.cos(f / 110) * 5;
  const day = mode === 'day';
  return (
    <AbsoluteFill style={{background: day ? `linear-gradient(180deg, #FFF8EC, ${C.paper})` : `linear-gradient(180deg, #164852, ${C.night})`}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 45% 40% at ${x}% ${y}%, rgba(242,179,61,${day ? glow * 0.6 : glow}), transparent 70%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${day ? 'rgba(43,29,26,.10)' : 'rgba(242,179,61,.16)'} 2px, transparent 2.4px)`,
          backgroundSize: '26px 26px',
          backgroundPosition: `${interpolate(f, [0, 900], [0, 26])}px 0`,
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, transparent 45%, #000 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

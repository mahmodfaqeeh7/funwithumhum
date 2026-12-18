// Channel profile picture (YouTube / Instagram / TikTok). 1024×1024, safe inside the circle crop.
// Hum is the brand: his face + hoodie, big and readable at 40 px.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../brand';
import {Toon} from '../cast/Toon';
import type {Expression} from '../cast/types';

export type AvatarProps = {variant: 'sunburst' | 'night' | 'cream'; expression?: Expression};

export const Avatar: React.FC<AvatarProps> = ({variant, expression = 'happy'}) => {
  const bg = variant === 'night'
    ? `radial-gradient(circle at 50% 40%, #1D5661 0%, ${C.night} 70%)`
    : variant === 'cream' ? `radial-gradient(circle at 50% 40%, #FFFFFF 0%, ${C.paper} 65%)`
      : `radial-gradient(circle at 50% 45%, #FFC75A 0%, ${C.cobalt} 45%, #E9952B 100%)`;
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {variant === 'sunburst' && (
        <svg width={1024} height={1024} style={{position: 'absolute'}}>
          {Array.from({length: 16}).map((_, i) => (
            <path key={i} d="M 512 470 L 492 -300 L 532 -300 Z" fill="#FFF4E2" opacity={0.18} transform={`rotate(${i * 22.5} 512 470)`} />
          ))}
        </svg>
      )}
      {variant === 'night' && (
        <svg width={1024} height={1024} style={{position: 'absolute'}}>
          {Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 263) % 1024} cy={(i * 151) % 520} r={2 + (i % 3)} fill="#FFF4E2" opacity={0.5} />)}
          <circle cx={800} cy={190} r={60} fill="#FFF4E2" opacity={0.9} />
        </svg>
      )}
      {/* Hum, cropped to head + shoulders, centred for the circle */}
      <div style={{position: 'absolute', left: 512 - (1500 * 400) / 520 / 2, top: -80}}>
        <Toon who="hum" expression={expression} pose="idle" height={1500} alive={false} extras={false} turn={0.15}
          light={{x: -0.5, strength: 0.8, rim: variant === 'night' ? '#FFD27A' : undefined}} />
      </div>
    </AbsoluteFill>
  );
};

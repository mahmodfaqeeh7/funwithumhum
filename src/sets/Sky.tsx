import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rng, SKY, TOD} from './light';

/** Sky for a time of day: gradient, sun / moon, stars, slow clouds. `camX` scrolls clouds a little (far parallax). */
export const Sky: React.FC<{tod: TOD; camX?: number}> = ({tod, camX = 0}) => {
  const f = useCurrentFrame();
  const k = SKY[tod];
  const r = rng(7);
  const stars = Array.from({length: 90}, () => [r() * 1920, r() * 620, r() * 2 + 1, r()]);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${k.top} 0%, ${k.mid} 55%, ${k.bottom} 100%)`}}>
      {tod === 'night' && (
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          {stars.map(([x, y, s, t], i) => <circle key={i} cx={x} cy={y} r={s} fill="#FFF4E2" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 20 + t * 9))} />)}
          <circle cx={330 - camX * 0.03} cy={150} r={62} fill="#FFF4E2" />
          <circle cx={308 - camX * 0.03} cy={136} r={62} fill={k.top} opacity={0.0} />
          <circle cx={330 - camX * 0.03} cy={150} r={140} fill="#FFF4E2" opacity={0.08} />
        </svg>
      )}
      {tod !== 'night' && (
        <div style={{position: 'absolute', left: (tod === 'day' ? 1480 : 1250) - camX * 0.03, top: tod === 'day' ? 90 : 430, width: 220, height: 220, borderRadius: '50%',
          background: tod === 'day' ? '#FFF6D8' : '#FFD27A', boxShadow: `0 0 120px 60px ${tod === 'day' ? 'rgba(255,246,216,.6)' : 'rgba(255,170,90,.55)'}`}} />
      )}
      {/* soft clouds */}
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: tod === 'night' ? 0.12 : 0.55}}>
        {[[200, 160, 1.2], [900, 110, 0.9], [1650, 230, 1.1], [2400, 140, 1]].map(([x, y, s], i) => {
          const cx = ((x - camX * 0.08 + f * 0.25) % 2600) - 300;
          return (
            <g key={i} transform={`translate(${cx} ${y}) scale(${s})`} fill={tod === 'sunset' ? '#F8C3A0' : '#FFFFFF'}>
              <ellipse cx={0} cy={0} rx={120} ry={34} /><ellipse cx={-50} cy={-18} rx={60} ry={40} /><ellipse cx={40} cy={-26} rx={70} ry={46} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

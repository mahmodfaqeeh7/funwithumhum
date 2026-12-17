import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import brand from '../../config/brand.json';
import {C, F, Lang, textStyle} from '../brand';
import {Toon} from '../cast/Toon';
import {Blocky} from '../cast/Blocky';
import {Backdrop} from './Backdrop';

/** 5 s channel intro: sun rises, Humhum hops in, "Humhum" bounces letter by letter, "family" tag slaps on, tagline. */
export const Intro: React.FC<{lang?: Lang; art?: 'toon' | 'blocky'}> = ({lang = 'en', art = 'toon'}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const sun = interpolate(f, [0, 40], [260, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const hop = spring({frame: f - 10, fps, config: {damping: 9, stiffness: 140}});
  const tag = spring({frame: f - 62, fps, config: {damping: 10}});
  const line = interpolate(f, [80, 96], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const out = interpolate(f, [durationInFrames - 14, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const word = 'Humhum';
  const Ch = art === 'blocky' ? Blocky : Toon;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <Backdrop mode="day" />
      {/* sun + rays */}
      <div style={{position: 'absolute', left: 1180, top: 120 + sun, width: 520, height: 520, borderRadius: '50%',
        background: `radial-gradient(circle, ${C.cobalt} 0 46%, rgba(242,179,61,.25) 47% 62%, transparent 63%)`, transform: `rotate(${f}deg)`}} />
      {/* town skyline strip */}
      <svg viewBox="0 0 1920 260" style={{position: 'absolute', bottom: 0, width: 1920}}>
        <path d="M0 140 h120 v-60 h90 v40 h70 v-90 h110 v70 h80 v-40 h140 v90 h60 v-120 h120 v100 h90 v-50 h150 v70 h100 v-80 h120 v60 h90 v-30 h140 v80 h80 v-60 h140 V260 H0 Z" fill={C.navy} />
        <rect y={200} width={1920} height={60} fill={C.night} />
        {Array.from({length: 22}, (_, i) => <rect key={i} x={140 + i * 82} y={150 + (i % 3) * 14} width={18} height={22} rx={3} fill={C.cobalt} opacity={(i + Math.floor(f / 8)) % 4 ? 0.85 : 0.25} />)}
      </svg>
      <div style={{position: 'absolute', left: 170, bottom: 40, transform: `translateY(${(1 - hop) * 700}px) rotate(${(1 - hop) * -12}deg)`}}>
        <Ch who="humhum" expression={f > 70 ? 'proud' : 'happy'} pose={f > 70 ? 'hips' : 'wave'} height={760} />
      </div>
      <div style={{position: 'absolute', left: 760, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        <div style={{display: 'flex', fontFamily: F.en, fontWeight: 700, fontSize: 210, lineHeight: 1, color: C.orange, direction: 'ltr',
          textShadow: `10px 10px 0 ${C.ink}`, WebkitTextStroke: `6px ${C.ink}`, paintOrder: 'stroke fill'}}>
          {[...word].map((ch, i) => {
            const s = spring({frame: f - 26 - i * 4, fps, config: {damping: 8, stiffness: 180}});
            return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - s) * -160}px) scale(${0.6 + s * 0.4})`, opacity: Math.min(1, s * 2)}}>{ch}</span>;
          })}
        </div>
        <div style={{marginTop: -6, marginLeft: 360, fontFamily: F.en, fontWeight: 700, fontSize: 74, color: C.ink, background: C.cobalt, padding: '0 28px 6px',
          borderRadius: 16, border: `5px solid ${C.ink}`, transform: `scale(${tag}) rotate(${-6 + (1 - tag) * 20}deg)`, boxShadow: `0 8px 0 ${C.ink}`}}>
          family
        </div>
        <div style={{marginTop: 40, ...textStyle(lang), fontWeight: 600, fontSize: 46, color: C.night, opacity: line, transform: `translateY(${(1 - line) * 16}px)`, maxWidth: 1000}}>
          {lang === 'ar' ? brand.taglineAr : brand.tagline}
        </div>
      </div>
    </AbsoluteFill>
  );
};

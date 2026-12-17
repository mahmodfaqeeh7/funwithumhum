import React from 'react';
import {useCurrentFrame} from 'remotion';
import {castOf} from './cast';
import {Face} from './Face';
import type {Build, CharacterProps, CharacterSpec, Pose} from './types';

// Style A — cartoon. One spec → one character; expressions + poses shared by the whole family.
// viewBox 400×520, feet on y=505. `relative` keeps family sizes true to each other (for group shots).

const INK = '#2B1D1A';
const OUT = 5; // outline width

type Geo = {headR: number; headCy: number; top: number; bottom: number; tw: number; bw: number; bulge: number; legW: number; gap: number; armL: number; armW: number};
const GEO: Record<Build, Geo> = {
  round: {headR: 112, headCy: 168, top: 250, bottom: 432, tw: 172, bw: 236, bulge: 34, legW: 46, gap: 40, armL: 118, armW: 36},
  tall:  {headR: 90, headCy: 118, top: 188, bottom: 392, tw: 146, bw: 166, bulge: 6, legW: 36, gap: 30, armL: 150, armW: 28},
  pear:  {headR: 94, headCy: 122, top: 192, bottom: 420, tw: 160, bw: 252, bulge: 26, legW: 46, gap: 46, armL: 138, armW: 34},
  small: {headR: 108, headCy: 180, top: 262, bottom: 442, tw: 150, bw: 196, bulge: 16, legW: 38, gap: 32, armL: 112, armW: 30},
};
const GROUND = 505;

type V = [number, number];
/** Right-arm targets in arm-length units (x = outward, y = down). Left arm is mirrored. */
const ARMS: Record<Pose, {l: [V, V]; r: [V, V] | 'chin'}> = {
  idle:    {l: [[0.18, 0.5], [0.22, 0.95]], r: [[0.18, 0.5], [0.22, 0.95]]},
  wave:    {l: [[0.18, 0.5], [0.22, 0.95]], r: [[0.55, -0.1], [0.62, -0.8]]},
  point:   {l: [[0.18, 0.5], [0.22, 0.95]], r: [[0.55, 0.08], [1.08, -0.06]]},
  handsUp: {l: [[0.5, -0.35], [0.58, -1.0]], r: [[0.5, -0.35], [0.58, -1.0]]},
  cheer:   {l: [[0.42, -0.5], [0.3, -1.05]], r: [[0.42, -0.5], [0.3, -1.05]]},
  shrug:   {l: [[0.45, 0.4], [0.88, 0.08]], r: [[0.45, 0.4], [0.88, 0.08]]},
  hips:    {l: [[0.62, 0.36], [0.16, 0.72]], r: [[0.62, 0.36], [0.16, 0.72]]},
  chin:    {l: [[0.1, 0.52], [-0.5, 0.62]], r: 'chin'},
};

const bodyPath = (g: Geo) => {
  const {top, bottom, tw, bw, bulge} = g;
  const mid = (top + bottom) / 2 + 20;
  const R1 = 200 + tw / 2, R2 = 200 + bw / 2, L1 = 200 - tw / 2, L2 = 200 - bw / 2;
  return `M 200 ${top} C ${R1} ${top}, ${R2 + bulge} ${mid}, ${R2} ${bottom - 18} Q ${R2} ${bottom} ${R2 - 26} ${bottom}
    L ${L2 + 26} ${bottom} Q ${L2} ${bottom} ${L2} ${bottom - 18} C ${L2 - bulge} ${mid}, ${L1} ${top}, 200 ${top} Z`;
};

const Extras: React.FC<{expr: string; hx: number; hy: number; r: number; f: number}> = ({expr, hx, hy, r, f}) => {
  const bob = Math.sin(f / 6) * 4;
  switch (expr) {
    case 'aha': return (
      <g transform={`translate(${hx + r * 0.9} ${hy - r * 1.15 + bob})`}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1={0} y1={-44} x2={0} y2={-58} stroke="#F2B33D" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
        ))}
        <circle r={30} fill="#F2B33D" stroke={INK} strokeWidth={4} />
        <rect x={-13} y={26} width={26} height={16} rx={4} fill="#C9B79C" stroke={INK} strokeWidth={4} />
        <path d="M -9 6 L -3 -6 L 3 6 L 9 -6" stroke={INK} strokeWidth={3} fill="none" />
      </g>
    );
    case 'worried': case 'scared': case 'panic': return (
      <g>
        {(expr === 'panic' ? [0, 1, 2] : expr === 'scared' ? [0, 1] : [0]).map((i) => (
          <path key={i} transform={`translate(${hx + r * (0.95 + i * 0.12)} ${hy - r * (0.45 - i * 0.35) + ((f / 2 + i * 7) % 14)})`}
            d="M 0 -18 Q 13 2 0 10 Q -13 2 0 -18 Z" fill="#8FD3EA" stroke={INK} strokeWidth={3} />
        ))}
        {expr === 'panic' && [-1, 1].map((s) => (
          <g key={s} transform={`translate(${hx + s * r * 1.25} ${hy - r * 0.6})`}>
            {[-20, 0, 20].map((a) => <line key={a} x1={0} y1={0} x2={s * 26} y2={-6} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} />)}
          </g>
        ))}
      </g>
    );
    case 'angry': return (
      <g transform={`translate(${hx + r * 0.75} ${hy - r * 0.8}) scale(${1 + Math.sin(f / 4) * 0.08})`}>
        {[0, 90, 180, 270].map((a) => <path key={a} d="M 4 -4 Q 14 -6 16 -16" stroke="#E8503A" strokeWidth={7} fill="none" strokeLinecap="round" transform={`rotate(${a})`} />)}
      </g>
    );
    case 'sleepy': return (
      <g fontFamily="Fredoka, sans-serif" fontWeight={700} fill="#1D5661">
        <text x={hx + r * 0.8} y={hy - r * 0.7 + bob} fontSize={34}>z</text>
        <text x={hx + r * 1.05} y={hy - r * 1.05 + bob} fontSize={48}>Z</text>
      </g>
    );
    case 'surprised': return (
      <g transform={`translate(${hx} ${hy - r * 1.25})`}>
        {[-30, 0, 30].map((a) => <line key={a} x1={0} y1={-6} x2={0} y2={-34} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a} 0 40)`} />)}
      </g>
    );
    case 'thinking': return (
      <g fill="#FFF4E2" stroke={INK} strokeWidth={3.5}>
        <circle cx={hx + r * 0.95} cy={hy - r * 0.55} r={8} />
        <circle cx={hx + r * 1.12} cy={hy - r * 0.85} r={12} />
        <ellipse cx={hx + r * 1.35} cy={hy - r * 1.25 + bob * 0.5} rx={34} ry={24} />
        <text x={hx + r * 1.35} y={hy - r * 1.25 + 9 + bob * 0.5} textAnchor="middle" fontSize={34} fontFamily="Fredoka, sans-serif" fontWeight={700} fill={INK} stroke="none">?</text>
      </g>
    );
    case 'proud': return (
      <path transform={`translate(${hx - r * 1.05} ${hy - r * 0.9}) scale(${0.85 + Math.abs(Math.sin(f / 9)) * 0.3})`}
        d="M 0 -22 Q 4 -4 22 0 Q 4 4 0 22 Q -4 4 -22 0 Q -4 -4 0 -22 Z" fill="#F2B33D" stroke={INK} strokeWidth={3} />
    );
    case 'laughing': return (
      <g fontFamily="Fredoka, sans-serif" fontWeight={700} fill="#E8503A" fontSize={40}>
        <text x={hx + r * 0.95} y={hy - r * 0.7 + bob}>ha</text>
        <text x={hx - r * 1.45} y={hy - r * 0.4 - bob}>ha</text>
      </g>
    );
    default: return null;
  }
};

const Hair: React.FC<{s: CharacterSpec; g: Geo; layer: 'back' | 'front'}> = ({s, g, layer}) => {
  const r = g.headR, cy = g.headCy, hc = s.hairColor;
  const clip = `head-${s.id}`;
  if (layer === 'back') {
    switch (s.hair) {
      case 'ponytail': return (
        <g>
          <ellipse cx={200 + r * 0.92} cy={cy + r * 0.25} rx={r * 0.34} ry={r * 0.78} fill={hc} stroke={INK} strokeWidth={OUT} transform={`rotate(-18 ${200 + r * 0.92} ${cy + r * 0.25})`} />
          <circle cx={200 + r * 0.82} cy={cy - r * 0.42} r={r * 0.13} fill={s.accent ?? '#FFF4E2'} stroke={INK} strokeWidth={4} />
        </g>
      );
      case 'scarf': return (
        <g>
          <path d={`M ${200 - r * 1.15} ${cy} C ${200 - r * 1.25} ${cy - r * 1.4}, ${200 + r * 1.25} ${cy - r * 1.4}, ${200 + r * 1.15} ${cy}
            C ${200 + r * 1.2} ${cy + r * 0.9}, ${200 + r * 1.05} ${g.top + 40}, ${200 + g.tw * 0.55} ${g.top + 62}
            L ${200 - g.tw * 0.55} ${g.top + 62} C ${200 - r * 1.05} ${g.top + 40}, ${200 - r * 1.2} ${cy + r * 0.9}, ${200 - r * 1.15} ${cy} Z`}
            fill={hc} stroke={INK} strokeWidth={OUT} />
        </g>
      );
      case 'bun': return <circle cx={200} cy={cy - r * 1.0} r={r * 0.36} fill={hc} stroke={INK} strokeWidth={OUT} />;
      case 'spiky': return (
        <path d={`M ${200 - r * 0.8} ${cy - r * 0.45} L ${200 - r * 0.62} ${cy - r * 1.18} L ${200 - r * 0.3} ${cy - r * 0.8} L ${200 - r * 0.05} ${cy - r * 1.32}
          L ${200 + r * 0.22} ${cy - r * 0.82} L ${200 + r * 0.55} ${cy - r * 1.2} L ${200 + r * 0.82} ${cy - r * 0.45} Z`} fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
      );
      default: return null;
    }
  }
  // front: hair caps clipped to the head shape
  const cap = (h: number, extra?: React.ReactNode) => (
    <g>
      <clipPath id={clip}><ellipse cx={200} cy={cy} rx={r} ry={r * 0.96} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={200} cy={cy - r * (1.0 - h)} rx={r * 1.15} ry={r * 0.62} fill={hc} />
        {extra}
      </g>
      <ellipse cx={200} cy={cy} rx={r} ry={r * 0.96} fill="none" stroke={INK} strokeWidth={OUT} />
    </g>
  );
  switch (s.hair) {
    case 'tuft': return cap(0.18, <path d={`M ${200 - r * 0.2} ${cy - r * 0.42} q ${r * 0.18} ${r * 0.2} ${r * 0.34} 0`} stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />);
    case 'ponytail': return cap(0.34, <path d={`M ${200 - r * 0.9} ${cy - r * 0.25} Q ${200 - r * 0.35} ${cy - r * 0.05} ${200 - r * 0.05} ${cy - r * 0.55} Z`} fill={hc} />);
    case 'spiky': return cap(0.22);
    case 'bun': return cap(0.25);
    case 'baldSides': return (
      <g>
        {[-1, 1].map((k) => <ellipse key={k} cx={200 + k * r * 0.93} cy={cy - r * 0.08} rx={r * 0.2} ry={r * 0.38} fill={hc} stroke={INK} strokeWidth={4} />)}
        <ellipse cx={200 - r * 0.3} cy={cy - r * 0.68} rx={r * 0.22} ry={r * 0.1} fill="#FFFFFF" opacity={0.45} />
      </g>
    );
    default: return null;
  }
};

export const Toon: React.FC<CharacterProps & {relative?: boolean}> = ({
  who, expression = 'neutral', pose = 'idle', look, talk = 0, alive = true, extras = true, flip, height = 520, style, relative,
}) => {
  const s = castOf(who);
  const g = GEO[s.build];
  const f = useCurrentFrame();
  const seed = s.id.length * 37;
  const breath = alive ? Math.sin((f + seed) / 14) * 0.012 : 0;
  const bt = (f + seed) % 110;
  const blink = alive && bt < 5 ? 1 : 0;
  const k = relative ? s.scale / 1.3 : 1;

  const r = g.headR, hx = 200, hy = g.headCy;
  const shoulderY = g.top + 30;
  const arm = (side: -1 | 1) => {
    const p = ARMS[pose];
    const sx = 200 + side * g.tw * 0.42;
    const L = g.armL;
    let elbow: V, hand: V;
    const spec = side === 1 ? p.r : p.l;
    if (spec === 'chin') {
      hand = [hx + r * 0.3, hy + r * 0.98];
      elbow = [sx + L * 0.22, shoulderY + L * 0.62];
    } else {
      elbow = [sx + side * spec[0][0] * L, shoulderY + spec[0][1] * L];
      hand = [sx + side * spec[1][0] * L, shoulderY + spec[1][1] * L];
    }
    if (pose === 'wave' && side === 1) hand = [hand[0] + Math.sin(f / 4) * L * 0.14, hand[1]];
    const d = `M ${sx} ${shoulderY} Q ${elbow[0]} ${elbow[1]} ${hand[0]} ${hand[1]}`;
    const dir = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
    const hr = g.armW * 0.62;
    return (
      <g key={side}>
        <path d={d} stroke={INK} strokeWidth={g.armW + OUT * 2} fill="none" strokeLinecap="round" />
        <path d={d} stroke={s.top} strokeWidth={g.armW} fill="none" strokeLinecap="round" />
        {pose === 'point' && side === 1 && (
          <rect x={hand[0]} y={hand[1] - hr * 0.28} width={hr * 1.9} height={hr * 0.56} rx={hr * 0.28} fill={s.skin} stroke={INK} strokeWidth={4}
            transform={`rotate(${(dir * 180) / Math.PI} ${hand[0]} ${hand[1]})`} />
        )}
        <circle cx={hand[0]} cy={hand[1]} r={hr} fill={s.skin} stroke={INK} strokeWidth={OUT - 1} />
        {s.accessories.includes('cane') && side === 1 && (pose === 'idle' || pose === 'hips') && (
          <path d={`M ${hand[0]} ${hand[1] - 10} L ${hand[0] + 6} ${GROUND} M ${hand[0]} ${hand[1] - 10} q -2 -30 -26 -24`} stroke={s.accent ?? '#8C5A2B'} strokeWidth={10} fill="none" strokeLinecap="round" />
        )}
      </g>
    );
  };

  return (
    <svg viewBox="0 0 400 520" height={height} style={{overflow: 'visible', ...style}}>
      <g transform={`${flip ? 'translate(400 0) scale(-1 1) ' : ''}translate(200 ${GROUND}) scale(${k} ${k * (1 + breath)}) translate(-200 ${-GROUND})`}>
        {/* ground shadow */}
        <ellipse cx={200} cy={GROUND + 4} rx={g.bw * 0.55} ry={12} fill="#2B1D1A" opacity={0.18} />
        {/* legs + shoes */}
        {[-1, 1].map((k2) => (
          <g key={k2}>
            <rect x={200 + k2 * g.gap - g.legW / 2} y={g.bottom - 20} width={g.legW} height={GROUND - g.bottom + 6} rx={g.legW / 2.4} fill={s.bottom} stroke={INK} strokeWidth={OUT} />
            <ellipse cx={200 + k2 * (g.gap + 10)} cy={GROUND - 8} rx={g.legW * 0.78} ry={17} fill={s.shoes} stroke={INK} strokeWidth={OUT} />
          </g>
        ))}
        {/* hood behind head (Humhum) */}
        {s.accessories.includes('hood') && (
          <ellipse cx={200} cy={hy + r * 0.62} rx={r * 0.95} ry={r * 0.55} fill={s.topTrim} stroke={INK} strokeWidth={OUT} />
        )}
        {/* body */}
        <path d={bodyPath(g)} fill={s.top} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        {s.accessories.includes('vest') && (
          <g>
            <clipPath id={`vest-${s.id}`}><path d={bodyPath(g)} /></clipPath>
            <g clipPath={`url(#vest-${s.id})`}>
              <path d={`M 0 ${g.top} L ${200 - 22} ${g.top} L ${200 - 22} ${g.top + 70} L ${200 - 4} ${g.bottom} L 0 ${g.bottom} Z`} fill={s.accent} />
              <path d={`M 400 ${g.top} L ${200 + 22} ${g.top} L ${200 + 22} ${g.top + 70} L ${200 + 4} ${g.bottom} L 400 ${g.bottom} Z`} fill={s.accent} />
            </g>
            {[0, 1, 2].map((i) => <circle key={i} cx={200 - 14} cy={g.top + 100 + i * 34} r={5} fill={s.topTrim} />)}
          </g>
        )}
        {s.accessories.includes('pen') && <rect x={200 + 44} y={g.top + 52} width={7} height={34} rx={3} fill="#E8503A" stroke={INK} strokeWidth={3} />}
        {s.accessories.includes('hood') && (
          <g>
            <rect x={200 - g.bw * 0.27} y={g.bottom - 92} width={g.bw * 0.54} height={56} rx={22} fill={s.topTrim} stroke={INK} strokeWidth={4} />
            {[-1, 1].map((k2) => <path key={k2} d={`M ${200 + k2 * 22} ${g.top + 8} q ${k2 * 4} 30 ${k2 * -2} 56`} stroke="#FFF4E2" strokeWidth={6} fill="none" strokeLinecap="round" />)}
          </g>
        )}
        {s.accessories.includes('headphones') && (
          <g>
            <path d={`M ${200 - 62} ${g.top + 12} Q 200 ${g.top + 70} ${200 + 62} ${g.top + 12}`} stroke={INK} strokeWidth={10} fill="none" />
            {[-1, 1].map((k2) => <ellipse key={k2} cx={200 + k2 * 62} cy={g.top + 14} rx={20} ry={26} fill={s.accent} stroke={INK} strokeWidth={4} />)}
          </g>
        )}
        {/* back hair, ears, head */}
        <Hair s={s} g={g} layer="back" />
        {s.hair !== 'scarf' && [-1, 1].map((k2) => <circle key={k2} cx={hx + k2 * r * 0.97} cy={hy + r * 0.1} r={r * 0.19} fill={s.skin} stroke={INK} strokeWidth={OUT - 1} />)}
        {s.hair === 'scarf'
          ? <ellipse cx={hx} cy={hy + r * 0.04} rx={r * 0.86} ry={r * 0.9} fill={s.skin} stroke={INK} strokeWidth={OUT - 1} />
          : <ellipse cx={hx} cy={hy} rx={r} ry={r * 0.96} fill={s.skin} stroke={INK} strokeWidth={OUT} />}
        <Hair s={s} g={g} layer="front" />
        {s.accessories.includes('bow') && (
          <g transform={`translate(${hx + r * 0.62} ${hy - r * 0.75}) rotate(20)`}>
            <path d="M 0 0 L -30 -18 L -30 18 Z M 0 0 L 30 -18 L 30 18 Z" fill={s.accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <circle r={8} fill={s.accent} stroke={INK} strokeWidth={4} />
          </g>
        )}
        {s.accessories.includes('cap') && (
          <g transform={`rotate(-12 ${hx + r * 0.1} ${hy - r * 0.86})`}>
            <path d={`M ${hx - r * 0.42} ${hy - r * 0.78} Q ${hx + r * 0.05} ${hy - r * 1.38} ${hx + r * 0.52} ${hy - r * 0.78} Z`} fill={s.accent} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d={`M ${hx + r * 0.3} ${hy - r * 0.8} Q ${hx + r * 0.8} ${hy - r * 0.86} ${hx + r * 0.88} ${hy - r * 0.74} L ${hx + r * 0.32} ${hy - r * 0.72} Z`} fill={s.accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={hx + r * 0.05} cy={hy - r * 1.1} r={7} fill="#E8503A" stroke={INK} strokeWidth={3} />
          </g>
        )}
        <g transform={`translate(${hx} ${hy})`}>
          <Face r={r} expression={expression} look={look} blink={blink} talk={talk} skin={s.skin}
            glasses={s.accessories.includes('glasses')} mustache={s.accessories.includes('mustache') ? s.hairColor : undefined} />
        </g>
        {arm(-1)}
        {arm(1)}
        {extras && <Extras expr={expression} hx={hx} hy={hy} r={r} f={f} />}
      </g>
    </svg>
  );
};

import React from 'react';
import type {Expression} from './types';

const INK = '#2B1D1A';

type Eye = 'open' | 'wide' | 'tiny' | 'closedHappy' | 'half' | 'sleepy' | 'squint';
type Mouth = 'smile' | 'grin' | 'open' | 'laugh' | 'o' | 'wavy' | 'frown' | 'flat' | 'smirk' | 'scream';
type Brow = {tilt: number; lift: number}; // tilt: + = inner end down (angry), - = inner end up (sad/worried)

/** Each expression = eyes + brows + mouth + blush. Tuned at thumbnail size first. */
export const FACE: Record<Expression, {eye: Eye; brow: Brow; mouth: Mouth; blush: number; pupil?: number; look?: [number, number]}> = {
  neutral:   {eye: 'open', brow: {tilt: 0, lift: 0}, mouth: 'smile', blush: 0.35},
  happy:     {eye: 'open', brow: {tilt: -4, lift: 3}, mouth: 'grin', blush: 0.55},
  laughing:  {eye: 'closedHappy', brow: {tilt: -8, lift: 6}, mouth: 'laugh', blush: 0.8},
  proud:     {eye: 'squint', brow: {tilt: 6, lift: 2}, mouth: 'smirk', blush: 0.6},
  aha:       {eye: 'wide', brow: {tilt: -6, lift: 12}, mouth: 'open', blush: 0.5, pupil: 0.62, look: [0.3, -0.6]},
  thinking:  {eye: 'half', brow: {tilt: 10, lift: 4}, mouth: 'flat', blush: 0.3, look: [0.7, -0.7]},
  sly:       {eye: 'half', brow: {tilt: 12, lift: -2}, mouth: 'smirk', blush: 0.4, look: [0.8, 0]},
  worried:   {eye: 'open', brow: {tilt: -16, lift: 6}, mouth: 'wavy', blush: 0.3, pupil: 0.48},
  scared:    {eye: 'wide', brow: {tilt: -20, lift: 12}, mouth: 'wavy', blush: 0.1, pupil: 0.32},
  panic:     {eye: 'wide', brow: {tilt: -22, lift: 16}, mouth: 'scream', blush: 0.15, pupil: 0.26},
  surprised: {eye: 'wide', brow: {tilt: -4, lift: 18}, mouth: 'o', blush: 0.35, pupil: 0.45},
  sad:       {eye: 'open', brow: {tilt: -18, lift: 2}, mouth: 'frown', blush: 0.25, look: [0, 0.5]},
  angry:     {eye: 'squint', brow: {tilt: 22, lift: -4}, mouth: 'frown', blush: 0.7},
  sleepy:    {eye: 'sleepy', brow: {tilt: -2, lift: -2}, mouth: 'o', blush: 0.3},
};

/** Cartoon face drawn around (0,0) for a head of radius r. */
export const Face: React.FC<{r: number; expression: Expression; look?: {x: number; y: number}; blink?: number; talk?: number; glasses?: boolean; mustache?: string; skin: string; turn?: number}> = ({
  r, expression, look, blink = 0, talk = 0, glasses, mustache, skin, turn = 0,
}) => {
  const f = FACE[expression];
  const ex = r * 0.38, ey = r * 0.04, es = r * 0.17;
  const lx = (look?.x ?? f.look?.[0] ?? 0) * es * 0.35;
  const ly = (look?.y ?? f.look?.[1] ?? 0) * es * 0.35;
  const pr = es * (f.pupil ?? 0.58);
  const sw = r * 0.055; // ink stroke width

  // 2.5D: the eye on the side we turn towards gets narrower and moves in (it is further away)
  const far = (side: -1 | 1) => Math.max(0, side * turn);
  const eye = (side: -1 | 1) => {
    const cx = side * ex * (1 - far(side) * 0.28), cy = ey;
    const sxk = 1 - far(side) * 0.38;
    return <g key={side} transform={`translate(${cx} 0) scale(${sxk} 1) translate(${-cx} 0)`}>{eyeInner(side, cx, cy)}</g>;
  };
  const eyeInner = (side: -1 | 1, cx: number, cy: number) => {
    const kind: Eye = blink > 0.6 ? 'closedHappy' : f.eye;
    if (kind === 'closedHappy') {
      // ^ ^ (or a flat blink line)
      const d = blink > 0.6 && f.eye !== 'closedHappy'
        ? `M ${cx - es} ${cy} Q ${cx} ${cy + es * 0.35} ${cx + es} ${cy}`
        : `M ${cx - es} ${cy + es * 0.35} Q ${cx} ${cy - es * 0.9} ${cx + es} ${cy + es * 0.35}`;
      return <path key={side} d={d} stroke={INK} strokeWidth={sw * 1.1} fill="none" strokeLinecap="round" />;
    }
    const rx = kind === 'wide' ? es * 1.18 : kind === 'tiny' ? es * 0.7 : es;
    const ry = kind === 'wide' ? es * 1.38 : es * 1.18;
    const lid = kind === 'half' ? 0.45 : kind === 'sleepy' ? 0.62 : kind === 'squint' ? 0.32 : 0;
    const clip = `eye-${side}-${Math.round(r)}`;
    return (
      <g key={side}>
        <clipPath id={clip}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={sw * 0.7} />
        <g clipPath={`url(#${clip})`}>
          <circle cx={cx + lx} cy={cy + ly + (lid ? ry * 0.12 : 0)} r={pr} fill={INK} />
          <circle cx={cx + lx + pr * 0.35} cy={cy + ly - pr * 0.4} r={pr * 0.32} fill="#FFFFFF" />
          {lid > 0 && (
            <rect x={cx - rx - 2} y={cy - ry - 2} width={rx * 2 + 4} height={ry * 2 * lid + 2} fill={skin}
              transform={kind === 'squint' || kind === 'half' ? `rotate(${side * (f.brow.tilt > 0 ? 8 : -4)} ${cx} ${cy})` : undefined} />
          )}
        </g>
        {lid > 0 && (
          <line x1={cx - rx} x2={cx + rx} y1={cy - ry + ry * 2 * lid} y2={cy - ry + ry * 2 * lid} stroke={INK} strokeWidth={sw * 0.8} strokeLinecap="round"
            transform={kind === 'squint' || kind === 'half' ? `rotate(${side * (f.brow.tilt > 0 ? 8 : -4)} ${cx} ${cy})` : undefined} />
        )}
      </g>
    );
  };

  const brow = (side: -1 | 1) => {
    const cx = side * ex * (1 - far(side) * 0.28), cy = ey - es * 1.55 - f.brow.lift * r * 0.006;
    const len = es * 1.05 * (1 - far(side) * 0.35);
    // inner end is toward the nose (x→0)
    const a = (f.brow.tilt * Math.PI) / 180;
    // tilt>0 → inner end lower (angry); tilt<0 → inner end higher (worried)
    const iy = cy + Math.sin(a) * len, oy = cy - Math.sin(a) * len;
    return <line key={`b${side}`} x1={cx - side * len} y1={iy} x2={cx + side * len} y2={oy} stroke={INK} strokeWidth={sw * 1.25} strokeLinecap="round" />;
  };

  const my = r * 0.5, mw = r * 0.3;
  const mouthKind: Mouth = talk > 0.05 ? 'open' : f.mouth;
  const open = talk > 0.05 ? 0.35 + talk * 0.65 : 1;
  const mouth = () => {
    switch (mouthKind) {
      case 'smile': return <path d={`M ${-mw * 0.7} ${my - 4} Q 0 ${my + mw * 0.55} ${mw * 0.7} ${my - 4}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
      case 'grin': return (
        <g>
          <path d={`M ${-mw} ${my - 6} Q 0 ${my + mw * 1.2} ${mw} ${my - 6} Z`} fill={INK} />
          <path d={`M ${-mw * 0.55} ${my + mw * 0.45} Q 0 ${my + mw * 0.2} ${mw * 0.55} ${my + mw * 0.45} Q 0 ${my + mw * 0.75} ${-mw * 0.55} ${my + mw * 0.45}`} fill="#E8503A" />
        </g>
      );
      case 'laugh': return (
        <g>
          <path d={`M ${-mw * 1.15} ${my - 10} Q 0 ${my + mw * 1.7} ${mw * 1.15} ${my - 10} Z`} fill={INK} />
          <rect x={-mw * 0.8} y={my - 9} width={mw * 1.6} height={mw * 0.28} rx={4} fill="#FFFFFF" />
          <ellipse cx={0} cy={my + mw * 0.75} rx={mw * 0.55} ry={mw * 0.3} fill="#E8503A" />
        </g>
      );
      case 'open': return (
        <g>
          <ellipse cx={0} cy={my + mw * 0.15} rx={mw * 0.55} ry={mw * 0.5 * open} fill={INK} />
          <ellipse cx={0} cy={my + mw * 0.15 + mw * 0.28 * open} rx={mw * 0.35} ry={mw * 0.18 * open} fill="#E8503A" />
        </g>
      );
      case 'o': return <ellipse cx={0} cy={my + mw * 0.1} rx={mw * 0.3} ry={mw * 0.38} fill={INK} />;
      case 'scream': return (
        <g>
          <path d={`M ${-mw * 0.8} ${my - 2} Q 0 ${my - mw * 0.4} ${mw * 0.8} ${my - 2} Q ${mw * 0.95} ${my + mw * 1.4} 0 ${my + mw * 1.5} Q ${-mw * 0.95} ${my + mw * 1.4} ${-mw * 0.8} ${my - 2} Z`} fill={INK} />
          <rect x={-mw * 0.55} y={my - mw * 0.18} width={mw * 1.1} height={mw * 0.24} rx={4} fill="#FFFFFF" />
        </g>
      );
      case 'wavy': return <path d={`M ${-mw * 0.8} ${my + 4} q ${mw * 0.27} ${-mw * 0.3} ${mw * 0.53} 0 t ${mw * 0.53} 0 t ${mw * 0.53} 0`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
      case 'frown': return <path d={`M ${-mw * 0.6} ${my + mw * 0.35} Q 0 ${my - mw * 0.25} ${mw * 0.6} ${my + mw * 0.35}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
      case 'flat': return <path d={`M ${-mw * 0.35} ${my + 4} L ${mw * 0.45} ${my}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      case 'smirk': return <path d={`M ${-mw * 0.55} ${my + 4} Q ${mw * 0.15} ${my + mw * 0.45} ${mw * 0.8} ${my - mw * 0.25}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
    }
  };

  return (
    <g transform={`translate(${turn * r * 0.3} 0)`}>
      {f.blush > 0 && [-1, 1].map((s) => (
        <ellipse key={`c${s}`} cx={s * r * 0.58 * (1 - far(s as -1 | 1) * 0.3)} cy={r * 0.33} rx={r * 0.17} ry={r * 0.1} fill="#E8503A" opacity={f.blush * 0.45} />
      ))}
      {eye(-1)}{eye(1)}
      {brow(-1)}{brow(1)}
      {/* nose: a small soft bump */}
      <path d={`M ${-r * 0.06 + turn * r * 0.1} ${r * 0.27} Q ${turn * r * 0.16} ${r * 0.34} ${r * 0.06 + turn * r * 0.1} ${r * 0.27}`} stroke={INK} strokeWidth={sw * 0.7} fill="none" strokeLinecap="round" opacity={0.6} />
      {mustache && (
        <path d={`M 0 ${r * 0.36} C ${-r * 0.12} ${r * 0.3}, ${-r * 0.38} ${r * 0.3}, ${-r * 0.42} ${r * 0.5} C ${-r * 0.25} ${r * 0.43}, ${-r * 0.1} ${r * 0.47}, 0 ${r * 0.42}
          C ${r * 0.1} ${r * 0.47}, ${r * 0.25} ${r * 0.43}, ${r * 0.42} ${r * 0.5} C ${r * 0.38} ${r * 0.3}, ${r * 0.12} ${r * 0.3}, 0 ${r * 0.36} Z`} fill={mustache} />
      )}
      {mouth()}
      {glasses && [-1, 1].map((s) => (
        <ellipse key={`g${s}`} cx={s * ex * (1 - far(s as -1 | 1) * 0.28)} cy={ey} ry={es * 1.55} rx={es * 1.55 * (1 - far(s as -1 | 1) * 0.38)} fill="rgba(255,255,255,.12)" stroke={INK} strokeWidth={sw * 0.9} />
      ))}
      {glasses && <path d={`M ${-ex + es * 1.55} ${ey} Q 0 ${ey - es * 0.6} ${ex - es * 1.55} ${ey}`} stroke={INK} strokeWidth={sw * 0.9} fill="none" />}
    </g>
  );
};

import React from 'react';
import {useCurrentFrame} from 'remotion';
import {castOf} from './cast';
import {FACE} from './Face';
import type {Build, CharacterProps, CharacterSpec, Pose} from './types';

// Style B — blocky / voxel. Our own design: plain boxes with a light top face and a darker side face.
// No game logos, UI or avatars from any real game. Same spec + expressions + poses as style A.

const INK = '#2B1D1A';
const GROUND = 505;

type Geo = {headS: number; bodyW: number; bodyH: number; legH: number; legW: number; gap: number; armW: number; armL: number};
const GEO: Record<Build, Geo> = {
  round: {headS: 186, bodyW: 204, bodyH: 150, legH: 72, legW: 64, gap: 46, armW: 48, armL: 138},
  tall:  {headS: 146, bodyW: 150, bodyH: 186, legH: 112, legW: 52, gap: 37, armW: 38, armL: 172},
  pear:  {headS: 158, bodyW: 222, bodyH: 186, legH: 88, legW: 66, gap: 52, armW: 46, armL: 162},
  small: {headS: 176, bodyW: 168, bodyH: 128, legH: 66, legW: 54, gap: 40, armW: 40, armL: 118},
};

/** Arm angles (deg, clockwise from hanging down) for [viewer-left, viewer-right]. */
const ANG: Record<Pose, [number, number]> = {
  idle: [6, -6], wave: [6, -150], point: [6, -92], handsUp: [165, -165], cheer: [140, -140],
  shrug: [58, -58], hips: [28, -28], chin: [6, 162],
};

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt))));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

/** A box seen slightly from above-right: front face + top face + side face. */
const Box: React.FC<{x: number; y: number; w: number; h: number; color: string; d?: number; top?: string; side?: string; noTop?: boolean}> = ({x, y, w, h, color, d = 0.16, top, side, noTop}) => {
  const dx = w * d, dy = -w * d * 0.7;
  return (
    <g strokeLinejoin="round">
      {!noTop && <path d={`M ${x} ${y} L ${x + dx} ${y + dy} L ${x + w + dx} ${y + dy} L ${x + w} ${y} Z`} fill={top ?? shade(color, 0.22)} stroke={INK} strokeWidth={4} />}
      <path d={`M ${x + w} ${y} L ${x + w + dx} ${y + dy} L ${x + w + dx} ${y + h + dy} L ${x + w} ${y + h} Z`} fill={side ?? shade(color, -0.25)} stroke={INK} strokeWidth={4} />
      <rect x={x} y={y} width={w} height={h} fill={color} stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** Pixel-style face on a square of size S centred at (0,0). */
const BlockFace: React.FC<{S: number; expression: CharacterProps['expression']; look?: {x: number; y: number}; blink: number; talk: number; skin: string; glasses?: boolean; mustache?: string}> = ({
  S, expression = 'neutral', look, blink, talk, skin, glasses, mustache,
}) => {
  const f = FACE[expression];
  const es = S * 0.15, ex = S * 0.22, ey = -S * 0.02;
  const lx = (look?.x ?? f.look?.[0] ?? 0) * es * 0.3, ly = (look?.y ?? f.look?.[1] ?? 0) * es * 0.3;
  const sq = {strokeLinecap: 'square' as const, strokeLinejoin: 'miter' as const, fill: 'none', stroke: INK, strokeWidth: S * 0.045};
  const eye = (k: -1 | 1) => {
    const cx = k * ex;
    const kind = blink ? 'closed' : f.eye;
    if (kind === 'closedHappy' || kind === 'closed') {
      const d = kind === 'closed' ? `M ${cx - es} ${ey} L ${cx + es} ${ey}` : `M ${cx - es} ${ey + es * 0.4} L ${cx} ${ey - es * 0.45} L ${cx + es} ${ey + es * 0.4}`;
      return <path key={k} d={d} {...sq} />;
    }
    const w = kind === 'wide' ? es * 2.4 : es * 2, h = kind === 'wide' ? es * 2.6 : es * 2.1;
    const p = es * (f.pupil ?? 0.58) * 1.3;
    const lid = kind === 'half' ? 0.45 : kind === 'sleepy' ? 0.6 : kind === 'squint' ? 0.32 : 0;
    return (
      <g key={k}>
        <rect x={cx - w / 2} y={ey - h / 2} width={w} height={h} fill="#FFFFFF" stroke={INK} strokeWidth={S * 0.03} />
        <rect x={cx - p / 2 + lx} y={ey - p / 2 + ly + (lid ? h * 0.12 : 0)} width={p} height={p} fill={INK} />
        <rect x={cx + lx + p * 0.05} y={ey + ly - p * 0.45} width={p * 0.35} height={p * 0.35} fill="#FFFFFF" />
        {lid > 0 && <rect x={cx - w / 2 - 1} y={ey - h / 2 - 1} width={w + 2} height={h * lid + 1} fill={skin} stroke={INK} strokeWidth={S * 0.03} />}
      </g>
    );
  };
  const brow = (k: -1 | 1) => {
    const t = f.brow.tilt * 0.9;
    const y = ey - es * 1.7 - f.brow.lift * S * 0.005;
    return <rect key={`b${k}`} x={k * ex - es} y={y - S * 0.025} width={es * 2} height={S * 0.05} fill={INK} transform={`rotate(${-k * t} ${k * ex} ${y})`} />;
  };
  const my = S * 0.25, mw = S * 0.17;
  const kind = talk > 0.05 ? 'open' : f.mouth;
  const mouth = () => {
    switch (kind) {
      case 'smile': return <path d={`M ${-mw} ${my - mw * 0.25} L ${-mw * 0.6} ${my + mw * 0.1} L ${mw * 0.6} ${my + mw * 0.1} L ${mw} ${my - mw * 0.25}`} {...sq} />;
      case 'grin': case 'laugh': return (
        <g>
          <rect x={-mw} y={my - mw * 0.35} width={mw * 2} height={mw * (kind === 'laugh' ? 0.95 : 0.7)} fill={INK} />
          <rect x={-mw * 0.8} y={my - mw * 0.35} width={mw * 1.6} height={mw * 0.22} fill="#FFFFFF" />
          <rect x={-mw * 0.45} y={my + mw * (kind === 'laugh' ? 0.3 : 0.12)} width={mw * 0.9} height={mw * 0.22} fill="#E8503A" />
        </g>
      );
      case 'open': { const o = talk > 0.05 ? 0.35 + talk * 0.65 : 1; return <rect x={-mw * 0.5} y={my - mw * 0.3} width={mw} height={mw * 0.85 * o} fill={INK} />; }
      case 'o': return <rect x={-mw * 0.3} y={my - mw * 0.3} width={mw * 0.6} height={mw * 0.7} fill={INK} />;
      case 'scream': return <rect x={-mw * 0.7} y={my - mw * 0.4} width={mw * 1.4} height={mw * 1.3} fill={INK} />;
      case 'wavy': return <path d={`M ${-mw} ${my} L ${-mw * 0.5} ${my - mw * 0.25} L 0 ${my} L ${mw * 0.5} ${my - mw * 0.25} L ${mw} ${my}`} {...sq} />;
      case 'frown': return <path d={`M ${-mw} ${my + mw * 0.25} L ${-mw * 0.6} ${my - mw * 0.1} L ${mw * 0.6} ${my - mw * 0.1} L ${mw} ${my + mw * 0.25}`} {...sq} />;
      case 'flat': return <path d={`M ${-mw * 0.6} ${my} L ${mw * 0.6} ${my}`} {...sq} />;
      case 'smirk': return <path d={`M ${-mw * 0.7} ${my} L ${mw * 0.4} ${my} L ${mw * 0.8} ${my - mw * 0.35}`} {...sq} />;
    }
  };
  return (
    <g>
      {f.blush > 0 && [-1, 1].map((k) => <rect key={`c${k}`} x={k * S * 0.36 - S * 0.07} y={S * 0.13} width={S * 0.14} height={S * 0.07} fill="#E8503A" opacity={f.blush * 0.45} />)}
      {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}
      {mustache && <rect x={-S * 0.22} y={my - S * 0.13} width={S * 0.44} height={S * 0.1} fill={mustache} stroke={INK} strokeWidth={S * 0.015} />}
      {mouth()}
      {glasses && [-1, 1].map((k) => <rect key={`g${k}`} x={k * ex - es * 1.45} y={ey - es * 1.45} width={es * 2.9} height={es * 2.9} fill="rgba(255,255,255,.12)" stroke={INK} strokeWidth={S * 0.035} />)}
      {glasses && <line x1={-ex + es * 1.45} x2={ex - es * 1.45} y1={ey - es * 0.4} y2={ey - es * 0.4} stroke={INK} strokeWidth={S * 0.035} />}
    </g>
  );
};

const HairBlocks: React.FC<{s: CharacterSpec; x: number; y: number; S: number; layer: 'back' | 'front'}> = ({s, x, y, S, layer}) => {
  const hc = s.hairColor;
  if (layer === 'back') {
    if (s.hair === 'ponytail') return <Box x={x + S * 0.82} y={y + S * 0.18} w={S * 0.32} h={S * 0.75} color={hc} />;
    if (s.hair === 'bun') return <Box x={x + S * 0.33} y={y - S * 0.26} w={S * 0.34} h={S * 0.28} color={hc} />;
    if (s.hair === 'spiky') return <g>{[0.12, 0.42, 0.72].map((p) => <Box key={p} x={x + S * p} y={y - S * 0.17} w={S * 0.18} h={S * 0.2} color={hc} />)}</g>;
    if (s.hair === 'scarf') return <Box x={x - S * 0.1} y={y - S * 0.06} w={S * 1.2} h={S * 1.3} color={hc} />;
    return null;
  }
  switch (s.hair) {
    case 'tuft': return <rect x={x} y={y} width={S} height={S * 0.2} fill={hc} stroke={INK} strokeWidth={4} />;
    case 'spiky': return <rect x={x} y={y} width={S} height={S * 0.22} fill={hc} stroke={INK} strokeWidth={4} />;
    case 'bun': return <rect x={x} y={y} width={S} height={S * 0.2} fill={hc} stroke={INK} strokeWidth={4} />;
    case 'ponytail': return (
      <g fill={hc} stroke={INK} strokeWidth={4}>
        <rect x={x} y={y} width={S} height={S * 0.28} />
        <rect x={x} y={y} width={S * 0.12} height={S * 0.62} />
        <rect x={x + S * 0.88} y={y} width={S * 0.12} height={S * 0.62} />
      </g>
    );
    case 'baldSides': return (
      <g fill={hc} stroke={INK} strokeWidth={4}>
        <rect x={x - S * 0.05} y={y + S * 0.2} width={S * 0.14} height={S * 0.38} />
        <rect x={x + S * 0.91} y={y + S * 0.2} width={S * 0.14} height={S * 0.38} />
      </g>
    );
    case 'scarf': return (
      <path fillRule="evenodd" fill={hc} stroke={INK} strokeWidth={4}
        d={`M ${x - S * 0.1} ${y - S * 0.06} h ${S * 1.2} v ${S * 1.3} h ${-S * 1.2} Z M ${x + S * 0.12} ${y + S * 0.16} v ${S * 0.8} h ${S * 0.76} v ${-S * 0.8} Z`} />
    );
  }
};

export const Blocky: React.FC<CharacterProps & {relative?: boolean}> = ({
  who, expression = 'neutral', pose = 'idle', look, talk = 0, alive = true, extras = true, flip, height = 520, style, relative, turn = 0, walk, tilt = 0,
}) => {
  const s = castOf(who);
  const g = GEO[s.build];
  const tu = Math.max(-1, Math.min(1, turn));
  const ph = walk !== undefined ? walk * Math.PI * 2 : null;
  const f = useCurrentFrame();
  const seed = [...s.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 997;
  const bob = alive ? Math.round(Math.sin((f + seed) / 12) * 2) : 0; // stepped, voxel-ish
  const blink = alive && (f + seed) % 110 < 5 ? 1 : 0;
  const k = relative ? s.scale / 1.3 : 1;

  const legTop = GROUND - g.legH;
  const bodyTop = legTop - g.bodyH;
  const S = g.headS;
  const hx = 200 - S / 2, hy = bodyTop - S + 8 + bob;
  const [aL0, aR0] = ANG[pose];
  const swing = ph !== null && pose === 'idle' ? Math.sin(ph) * 22 : 0;
  const aL = aL0 + swing;
  const aR = pose === 'wave' ? aR0 + Math.sin(f / 4) * 18 : aR0 + swing;
  const arm = (side: -1 | 1, ang: number) => {
    const px = 200 + side * (g.bodyW / 2 + g.armW / 2) - (side === 1 ? 4 : -4);
    const py = bodyTop + 8;
    const handH = g.armW * 0.7;
    return (
      <g key={side} transform={`rotate(${ang} ${px} ${py})`}>
        <Box x={px - g.armW / 2} y={py} w={g.armW} h={g.armL - handH} color={s.top} noTop d={0.12} />
        <Box x={px - g.armW / 2} y={py + g.armL - handH} w={g.armW} h={handH} color={s.skin} noTop d={0.12} />
        {s.accessories.includes('cane') && side === 1 && (pose === 'idle' || pose === 'hips') && (
          <rect x={px - 7} y={py + g.armL - 10} width={14} height={GROUND - (py + g.armL) + 10} fill={s.accent} stroke={INK} strokeWidth={3} />
        )}
      </g>
    );
  };
  const ex = 200, ey = hy + S / 2;

  return (
    <svg viewBox="0 0 400 520" height={height} style={{overflow: 'visible', ...style}}>
      <g transform={`${flip ? 'translate(400 0) scale(-1 1) ' : ''}translate(200 ${GROUND}) scale(${k}) translate(-200 ${-GROUND})`}>
        <rect x={200 - g.bodyW * 0.6} y={GROUND - 4} width={g.bodyW * 1.3} height={14} fill={INK} opacity={0.16} />
        {[-1, 1].map((q) => (
          <g key={q} transform={ph !== null ? `rotate(${Math.sin(ph + (q === 1 ? Math.PI : 0)) * 20} ${200 + q * g.gap} ${legTop})` : undefined}>
            <Box x={200 + q * g.gap - g.legW / 2} y={legTop} w={g.legW} h={g.legH - 18} color={s.bottom} noTop />
            <Box x={200 + q * g.gap - g.legW / 2} y={GROUND - 20} w={g.legW} h={20} color={s.shoes} noTop />
          </g>
        ))}
        {pose !== 'chin' && arm(-1, aL)}
        {s.accessories.includes('hood') && <Box x={200 - S * 0.4} y={bodyTop - S * 0.18} w={S * 0.8} h={S * 0.3} color={s.topTrim} />}
        <Box x={200 - g.bodyW / 2} y={bodyTop} w={g.bodyW} h={g.bodyH} color={s.top} />
        {s.accessories.includes('vest') && (
          <g fill={s.accent} stroke={INK} strokeWidth={4}>
            <rect x={200 - g.bodyW / 2} y={bodyTop} width={g.bodyW / 2 - 18} height={g.bodyH} />
            <rect x={200 + 18} y={bodyTop} width={g.bodyW / 2 - 18} height={g.bodyH} />
          </g>
        )}
        {s.accessories.includes('hood') && (
          <g>
            <rect x={200 - g.bodyW * 0.28} y={bodyTop + g.bodyH * 0.55} width={g.bodyW * 0.56} height={g.bodyH * 0.3} fill={s.topTrim} stroke={INK} strokeWidth={4} />
            {[-1, 1].map((q) => <rect key={q} x={200 + q * 22 - 4} y={bodyTop + 4} width={8} height={44} fill="#FFF4E2" stroke={INK} strokeWidth={2} />)}
          </g>
        )}
        {s.accessories.includes('pen') && <rect x={200 + 40} y={bodyTop + 30} width={9} height={36} fill="#E8503A" stroke={INK} strokeWidth={3} />}
        {s.accessories.includes('headphones') && [-1, 1].map((q) => <Box key={q} x={200 + q * 60 - 18} y={bodyTop - 6} w={36} h={34} color={s.accent ?? '#FFF4E2'} />)}
        {pose !== 'chin' && arm(1, aR)}
        {/* head */}
        <HairBlocks s={s} x={hx} y={hy} S={S} layer="back" />
        <Box x={hx} y={hy} w={S} h={S} color={s.skin} top={s.hair === 'scarf' ? s.hairColor : s.hair === 'baldSides' ? undefined : s.hairColor} d={0.14} />
        <HairBlocks s={s} x={hx} y={hy} S={S} layer="front" />
        {s.accessories.includes('cap') && (
          <g>
            <Box x={hx + S * 0.02} y={hy - S * 0.12} w={S * 0.96} h={S * 0.14} color={s.accent ?? '#F2B33D'} d={0.14} />
            <Box x={hx + S * 0.62} y={hy + S * 0.0} w={S * 0.55} h={S * 0.07} color={s.accent ?? '#F2B33D'} d={0.1} />
            <rect x={hx + S * 0.44} y={hy - S * 0.2} width={S * 0.1} height={S * 0.07} fill="#E8503A" stroke={INK} strokeWidth={3} />
          </g>
        )}
        {s.accessories.includes('bow') && (
          <g fill={s.accent} stroke={INK} strokeWidth={4}>
            <rect x={hx + S * 0.7} y={hy - S * 0.1} width={S * 0.16} height={S * 0.16} />
            <rect x={hx + S * 0.9} y={hy - S * 0.1} width={S * 0.16} height={S * 0.16} />
            <rect x={hx + S * 0.84} y={hy - S * 0.06} width={S * 0.08} height={S * 0.08} />
          </g>
        )}
        <g transform={`translate(${ex + tu * S * 0.14} ${ey + (s.hair === 'scarf' ? S * 0.06 : 0)}) rotate(${tilt})`}>
          <BlockFace S={s.hair === 'scarf' ? S * 0.82 : S} expression={expression} look={look ?? {x: tu * 0.7, y: 0}} blink={blink} talk={talk} skin={s.skin}
            glasses={s.accessories.includes('glasses')} mustache={s.accessories.includes('mustache') ? s.hairColor : undefined} />
        </g>
        {pose === 'chin' && arm(-1, aL)}
        {pose === 'chin' && arm(1, aR)}
        {extras && expression === 'aha' && (
          <g transform={`translate(${hx + S * 1.05} ${hy - S * 0.25})`}>
            <Box x={-22} y={-26} w={44} h={44} color="#F2B33D" />
            <Box x={-12} y={18} w={24} h={14} color="#C9B79C" noTop />
          </g>
        )}
        {extras && (expression === 'worried' || expression === 'scared' || expression === 'panic') && (
          <g>{(expression === 'panic' ? [0, 1, 2] : [0]).map((i) => (
            <rect key={i} x={hx + S * 1.04 + i * 10} y={hy + S * (0.15 + i * 0.22) + ((f / 3 + i * 5) % 10)} width={18} height={24} fill="#8FD3EA" stroke={INK} strokeWidth={3} />
          ))}</g>
        )}
        {extras && expression === 'angry' && <rect x={hx + S * 0.95} y={hy - S * 0.15} width={30} height={30} fill="none" stroke="#E8503A" strokeWidth={8} strokeDasharray="10 10" />}
        {extras && expression === 'sleepy' && <text x={hx + S * 1.05} y={hy} fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={50} fill="#1D5661">Z</text>}
        {extras && expression === 'thinking' && (
          <g fill="#FFF4E2" stroke={INK} strokeWidth={4}>
            <rect x={hx + S * 1.0} y={hy + S * 0.1} width={14} height={14} />
            <rect x={hx + S * 1.08} y={hy - S * 0.15} width={60} height={46} />
            <text x={hx + S * 1.08 + 30} y={hy - S * 0.15 + 36} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={34} fill={INK} stroke="none">?</text>
          </g>
        )}
      </g>
    </svg>
  );
};

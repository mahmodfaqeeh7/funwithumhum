import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lit, mix, rng, SKY, TOD} from './light';
import {Sky} from './Sky';

// A real-feeling town street in 2.5D: three rows of buildings with parallax, every building is a box in one-point
// perspective (front face + a side face that turns as the camera moves), tall enough to tower over the family.
// World units = screen pixels at the front row. `camX` = world x at the centre of the screen.

const VP_Y = 520; // horizon
const INK = '#2B1D1A';
const FACADES = ['#E8DCC4', '#D9C7A6', '#C98F6B', '#E3B66E', '#8FA9A3', '#D7A58C', '#EFE6D2', '#B9846A'];

type B = {x: number; w: number; h: number; color: string; seed: number; shop: boolean; tanks: number; ac: boolean; awning: string};

const makeRow = (seed: number, from: number, to: number, hMin: number, hMax: number, gapMax: number): B[] => {
  const r = rng(seed);
  const out: B[] = [];
  let x = from;
  while (x < to) {
    const w = 300 + Math.round(r() * 260);
    out.push({x, w, h: hMin + r() * (hMax - hMin), color: FACADES[Math.floor(r() * FACADES.length)], seed: Math.floor(r() * 1e6),
      shop: r() > 0.25, tanks: Math.floor(r() * 3), ac: r() > 0.4, awning: r() > 0.5 ? '#E8503A' : '#1D5661'});
    x += w + 30 + Math.round(r() * gapMax);
  }
  return out;
};
const NEAR = makeRow(11, -2400, 9000, 640, 1060, 110);
const MID = makeRow(23, -4000, 12000, 700, 1150, 60);
const FAR = makeRow(37, -8000, 20000, 500, 1300, 20);

type Pt = [number, number];
const proj = (p: Pt, d: number, vpx: number): Pt => [p[0] + (vpx - p[0]) * d, p[1] + (VP_Y - p[1]) * d];
const quad = (a: Pt, b: Pt, c: Pt, dd: Pt) => `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]} L ${dd[0]} ${dd[1]} Z`;
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** One building: box in perspective, windows on the front AND the side face, shop floor, Amman-style roof tanks. */
type Special = {floor: number; col: number; level: number};
const Building: React.FC<{b: B; camX: number; p: number; base: number; tod: TOD; detail: number; f: number; special?: Special; litRatio?: number}> = ({b, camX, p, base, tod, detail, f, special, litRatio = 0.58}) => {
  const vpx = 960;
  const xl = vpx + (b.x - camX) * p, w = b.w * p, xr = xl + w;
  if (xr < -400 || xl > 2320) return null;
  const top = base - b.h * p;
  const d = 0.11;
  const r = rng(b.seed);
  const rs = rng(b.seed + 1);
  const night = tod === 'night';
  const sun = tod === 'day' ? -1 : tod === 'sunset' ? 1 : 0; // which side faces are lit (day: sun on the left, sunset: right)
  const front = lit(b.color, tod);
  const floorH = 92 * p, shopH = b.shop ? 130 * p : 0;
  const floors = Math.max(2, Math.floor((b.h * p - shopH - 40 * p) / floorH));
  const cols = Math.max(2, Math.round(w / (110 * p)));
  const winW = (w / cols) * 0.46, winH = floorH * 0.52;
  const glass = (on: boolean) => (night ? (on ? '#FFD27A' : '#14303C') : tod === 'sunset' ? (on ? '#FFC17A' : '#C97A5A') : '#9CC6D4');

  // side face toward the vanishing point
  const side = xr < vpx ? 'R' : xl > vpx ? 'L' : null;
  const edge = side === 'R' ? xr : xl;
  const A: Pt = [edge, top], D: Pt = [edge, base];
  const Bp = proj(A, d, vpx), Cp = proj(D, d, vpx);
  const sideLight = side === 'L' ? -sun : sun; // L face looks left
  const sideCol = lit(b.color, tod, sideLight > 0 ? 0.08 : -0.28);

  return (
    <g>
      {/* roof tanks + solar heaters (stick up above the roof line) */}
      {detail > 0.6 && Array.from({length: b.tanks}).map((_, i) => {
        const tx = xl + w * (0.2 + i * 0.32);
        return (
          <g key={i}>
            <rect x={tx} y={top - 46 * p} width={34 * p} height={46 * p} rx={6 * p} fill={lit('#D9D4CC', tod)} stroke={INK} strokeWidth={2.5 * p} />
            <path d={`M ${tx + 50 * p} ${top} l ${18 * p} ${-34 * p} l ${70 * p} 0 l ${-18 * p} ${34 * p} Z`} fill={lit('#2F4A5A', tod)} stroke={INK} strokeWidth={2.5 * p} />
          </g>
        );
      })}
      {side && <path d={quad(A, Bp, Cp, D)} fill={sideCol} stroke={INK} strokeWidth={3 * p} strokeLinejoin="round" />}
      {/* side-face windows (in perspective) */}
      {side && detail > 0.4 && Array.from({length: floors}).map((_, fl) =>
        [0.18, 0.58].map((u0) => {
          const v0 = (40 * p + fl * floorH) / (base - top), v1 = v0 + winH / (base - top);
          const P = (u: number, v: number) => lerp(lerp(A, Bp, u), lerp(D, Cp, u), v);
          const on = rs() > 0.45;
          return <path key={`${fl}-${u0}`} d={quad(P(u0, v0), P(u0 + 0.26, v0), P(u0 + 0.26, v1), P(u0, v1))} fill={mix(glass(on), sideCol, night && on ? 0.2 : 0.45)} stroke={INK} strokeWidth={1.5 * p} />;
        }),
      )}
      {/* front face */}
      <rect x={xl} y={top} width={w} height={base - top} fill={front} stroke={INK} strokeWidth={3 * p} />
      {/* cornice + floor bands */}
      <rect x={xl - 6 * p} y={top} width={w + 12 * p} height={16 * p} fill={lit(mix(b.color, '#2B1D1A', 0.2), tod)} stroke={INK} strokeWidth={2.5 * p} />
      {detail > 0.4 && Array.from({length: floors}).map((_, fl) => (
        <line key={fl} x1={xl} x2={xr} y1={top + 30 * p + fl * floorH} y2={top + 30 * p + fl * floorH} stroke={mix(front, INK, 0.18)} strokeWidth={2 * p} />
      ))}
      {/* windows */}
      {Array.from({length: floors}).map((_, fl) =>
        Array.from({length: cols}).map((__, c) => {
          const wx = xl + (w / cols) * (c + 0.27), wy = top + 40 * p + fl * floorH + floorH * 0.12;
          const on = r() > 1 - litRatio;
          const sp = special && special.floor === fl && special.col === c ? special.level : null;
          const g = sp === null ? glass(on) : sp <= 0.05 ? '#14303C' : mix('#3A3A2A', '#FFD27A', Math.min(1, sp));
          return (
            <g key={`${fl}-${c}`}>
              {sp !== null && sp > 1 && <circle cx={wx + winW / 2} cy={wy + winH / 2} r={winW * (1.2 + (sp - 1) * 2.5)} fill="#FFD27A" opacity={Math.min(0.55, (sp - 1) * 0.6)} />}
              <rect x={wx} y={wy} width={winW} height={winH} fill={g} stroke={sp !== null ? '#E8503A' : INK} strokeWidth={(sp !== null ? 4 : 2) * p} />
              {!night && <path d={`M ${wx + winW * 0.15} ${wy + winH} L ${wx + winW * 0.55} ${wy} L ${wx + winW * 0.75} ${wy} L ${wx + winW * 0.35} ${wy + winH} Z`} fill="#FFFFFF" opacity={0.25} />}
              {night && on && r() > 0.7 && <rect x={wx + winW * 0.15} y={wy + winH * 0.35} width={winW * 0.3} height={winH * 0.65} fill={INK} opacity={0.35} />}
              {detail > 0.6 && <rect x={wx - 4 * p} y={wy + winH} width={winW + 8 * p} height={6 * p} fill={lit('#EFE6D2', tod)} stroke={INK} strokeWidth={1.5 * p} />}
              {detail > 0.6 && b.ac && (fl + c) % 3 === 1 && (
                <rect x={wx + winW * 0.55} y={wy + winH + 8 * p} width={winW * 0.5} height={22 * p} fill={lit('#E9E6E0', tod)} stroke={INK} strokeWidth={1.5 * p} />
              )}
            </g>
          );
        }),
      )}
      {/* shop floor */}
      {b.shop && detail > 0.6 && (
        <g>
          <rect x={xl + w * 0.08} y={base - shopH + 34 * p} width={w * 0.56} height={shopH - 34 * p} fill={night ? '#FFE3A6' : tod === 'sunset' ? '#F3C28A' : '#B8D7DE'} stroke={INK} strokeWidth={2.5 * p} />
          <rect x={xl + w * 0.7} y={base - shopH + 26 * p} width={w * 0.2} height={shopH - 26 * p} fill={lit('#5A3A2A', tod)} stroke={INK} strokeWidth={2.5 * p} />
          <path d={`M ${xl + w * 0.04} ${base - shopH + 34 * p} L ${xl + w * 0.68} ${base - shopH + 34 * p} L ${xl + w * 0.72} ${base - shopH + 70 * p} L ${xl} ${base - shopH + 70 * p} Z`}
            fill={lit(b.awning, tod)} stroke={INK} strokeWidth={2.5 * p} />
          {Array.from({length: 6}).map((_, i) => (
            <path key={i} d={`M ${xl + w * (0.04 + i * 0.107)} ${base - shopH + 34 * p} l ${w * 0.053} 0 l ${w * 0.006} ${36 * p} l ${-w * 0.053} 0 Z`} fill={lit('#FFF4E2', tod)} opacity={0.85} />
          ))}
          {night && <ellipse cx={xl + w * 0.36} cy={base + 30} rx={w * 0.4} ry={40} fill="#FFD27A" opacity={0.18} />}
        </g>
      )}
      {/* ambient occlusion at the base */}
      <rect x={xl} y={base - 70 * p} width={w} height={70 * p} fill={`url(#ao)`} />
    </g>
  );
};

/** Street lamp standing at the front of the sidewalk; glows at night/sunset. */
const Lamp: React.FC<{x: number; tod: TOD}> = ({x, tod}) => {
  const on = tod !== 'day';
  return (
    <g>
      {on && <ellipse cx={x} cy={1010} rx={260} ry={50} fill="#FFD27A" opacity={tod === 'night' ? 0.28 : 0.12} />}
      {on && <path d={`M ${x + 60} 470 L ${x - 120} 1010 L ${x + 260} 1010 Z`} fill="url(#cone)" opacity={tod === 'night' ? 0.55 : 0.2} />}
      <rect x={x - 9} y={460} width={18} height={560} fill={lit('#2F4A5A', tod)} stroke={INK} strokeWidth={4} />
      <path d={`M ${x} 470 q 10 -40 70 -40`} stroke={lit('#2F4A5A', tod)} strokeWidth={14} fill="none" />
      <path d={`M ${x + 40} 440 h 70 l -12 26 h -46 Z`} fill={lit('#2F4A5A', tod)} stroke={INK} strokeWidth={4} />
      <ellipse cx={x + 75} cy={470} rx={24} ry={8} fill={on ? '#FFE9B0' : '#D8D2C6'} />
      {on && <circle cx={x + 75} cy={474} r={70} fill="#FFD27A" opacity={0.25} />}
      <rect x={x - 22} y={1004} width={44} height={20} rx={6} fill={lit('#2F4A5A', tod)} stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** The whole street: sky → far towers → mid row → near row → sidewalk → lamps. Characters go on top (stand at y≈1040). */
/** A story building placed in the near row (e.g. the family's building) with one special window. */
export type Hero = {x: number; w?: number; h?: number; floor: number; col: number; level: number; litRatio?: number};
const HERO_B = (h: Hero): B => ({x: h.x, w: h.w ?? 470, h: h.h ?? 1060, color: '#E8DCC4', seed: 4242, shop: true, tanks: 2, ac: true, awning: '#E8503A'});

export const CityStreet: React.FC<{tod: TOD; camX: number; hero?: Hero; children?: React.ReactNode}> = ({tod, camX, hero, children}) => {
  const f = useCurrentFrame();
  const k = SKY[tod];
  const pave = lit('#CFC2AA', tod);
  const tiles = Array.from({length: 80}, (_, i) => -3000 + i * 160);
  const lamps = [-600, 700, 2000, 3300, 4600, 5900];
  return (
    <AbsoluteFill>
      <Sky tod={tod} camX={camX} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="ao" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.28" /></linearGradient>
          <linearGradient id="cone" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE3A0" stopOpacity="0.5" /><stop offset="1" stopColor="#FFE3A0" stopOpacity="0" /></linearGradient>
          <filter id="farblur"><feGaussianBlur stdDeviation="1.6" /></filter>
        </defs>
        {/* far towers: hazy, simple, slow */}
        <g opacity={0.9}>
          {FAR.map((b) => {
            const p = 0.32, xl = 960 + (b.x - camX * 0.18) * p, w = b.w * p, top = 760 - b.h * p;
            if (xl > 2000 || xl + w < -100) return null;
            const col = mix(k.haze, tod === 'night' ? '#0B2230' : '#5E7C86', 0.35);
            const rr = rng(b.seed);
            return (
              <g key={b.x}>
                <rect x={xl} y={top} width={w} height={760 - top} fill={col} />
                {tod === 'night' && Array.from({length: 14}).map((_, i) => <rect key={i} x={xl + rr() * (w - 6)} y={top + rr() * (760 - top - 10)} width={5} height={7} fill="#FFD27A" opacity={0.7} />)}
              </g>
            );
          })}
        </g>
        <rect x={0} y={740} width={1920} height={200} fill={mix(k.haze, k.bottom, 0.4)} opacity={0.35} />
        {/* mid row */}
        <g opacity={0.97}>
          {MID.map((b) => <Building key={b.x} b={b} camX={camX * 0.55 / 0.62} p={0.62} base={880} tod={tod} detail={0.5} f={f} />)}
        </g>
        <rect x={0} y={600} width={1920} height={300} fill={k.haze} opacity={tod === 'night' ? 0.1 : 0.16} />
        {/* near row */}
        {(hero ? NEAR.filter((b) => b.x + b.w < hero.x - 40 || b.x > hero.x + (hero.w ?? 470) + 40) : NEAR).map((b) => <Building key={b.x} b={b} camX={camX} p={1} base={905} tod={tod} detail={1} f={f} />)}
        {hero && <Building b={HERO_B(hero)} camX={camX} p={1} base={905} tod={tod} detail={1} f={f} special={{floor: hero.floor, col: hero.col, level: hero.level}} litRatio={hero.litRatio ?? 0.3} />}
        {/* sidewalk in perspective */}
        <path d="M -200 905 L 2120 905 L 2300 1080 L -380 1080 Z" fill={pave} stroke={INK} strokeWidth={3} />
        {tiles.map((x) => {
          const xt = 960 + (x - camX), xb = 960 + (xt - 960) * 1.45;
          return xt > -300 && xt < 2300 ? <line key={x} x1={xt} y1={905} x2={xb} y2={1080} stroke={mix(pave, INK, 0.18)} strokeWidth={2} /> : null;
        })}
        {[948, 1006].map((y) => <line key={y} x1={0} x2={1920} y1={y} y2={y} stroke={mix(pave, INK, 0.12)} strokeWidth={2} />)}
        <rect x={0} y={1052} width={1920} height={28} fill={lit('#9C9383', tod)} stroke={INK} strokeWidth={3} />
        {lamps.map((x) => <Lamp key={x} x={960 + (x - camX)} tod={tod} />)}
      </svg>
      {children}
      {/* time-of-day grade over everything (characters included) */}
      <AbsoluteFill style={{background: k.ambient, opacity: k.ambientA * 0.35, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 45%, transparent 55%, rgba(0,0,0,.28))', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lit, mix} from '../../sets/light';
import {SleepGlass} from './props';

// Sets for «The Hourkeeper»: rooms in one-point perspective (same method as HomeRoom), the bakery, the door, the exam hall.
const INK = '#2B1D1A';
type Pt = [number, number];
const L = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const poly = (...p: Pt[]) => `M ${p.map((q) => `${q[0]} ${q[1]}`).join(' L ')} Z`;

/** Shared room shell. dark 0..1 = how much of the night swallows the room; light = a warm pool (x, y, r). */
export const Room: React.FC<{wall: string; floor: string; camX?: number; dark?: number; light?: {x: number; y: number; r: number; color?: string};
  back?: (g: {vpx: number; BL: Pt; BR: Pt}) => React.ReactNode; left?: (p: (u: number, h: number) => Pt) => React.ReactNode;
  right?: (p: (u: number, h: number) => Pt) => React.ReactNode; front?: React.ReactNode; children?: React.ReactNode}> = ({
  wall, floor, camX = 0, dark = 0.4, light, back, left, right, front, children,
}) => {
  const vpx = 960 - camX * 0.35;
  const BL: Pt = [vpx - 560, 150], BR: Pt = [vpx + 560, 150], BRb: Pt = [vpx + 560, 700], BLb: Pt = [vpx - 560, 700];
  const OL: Pt = [-320 - camX, -220], OR: Pt = [2240 - camX, -220], ORb: Pt = [2240 - camX, 1300], OLb: Pt = [-320 - camX, 1300];
  const wallL = (u: number, h: number) => L(L(OL, BL, u), L(OLb, BLb, u), h);
  const wallR = (u: number, h: number) => L(L(OR, BR, u), L(ORb, BRb, u), h);
  const n = 'night' as const;
  return (
    <AbsoluteFill style={{background: '#05101A', overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <path d={poly(OL, OR, BR, BL)} fill={lit(mix(wall, '#FFFFFF', 0.1), n, -0.05)} />
        <path d={poly(OL, BL, BLb, OLb)} fill={lit(wall, n, -0.08)} stroke={INK} strokeWidth={4} />
        <path d={poly(OR, BR, BRb, ORb)} fill={lit(wall, n, -0.03)} stroke={INK} strokeWidth={4} />
        <path d={poly(BLb, BRb, ORb, OLb)} fill={lit(floor, n)} stroke={INK} strokeWidth={4} />
        {Array.from({length: 19}).map((_, i) => {
          const bx = BL[0] + (1120 * i) / 18;
          return <line key={i} x1={bx} y1={700} x2={vpx + (bx - vpx) * 3.4} y2={1300} stroke={mix(lit(floor, n), INK, 0.25)} strokeWidth={2.5} />;
        })}
        <rect x={BL[0]} y={150} width={1120} height={550} fill={lit(wall, n)} stroke={INK} strokeWidth={4} />
        {back?.({vpx, BL, BR})}
        {left?.(wallL)}
        {right?.(wallR)}
      </svg>
      {light && <div style={{position: 'absolute', left: light.x - light.r, top: light.y - light.r, width: light.r * 2, height: light.r * 2,
        background: `radial-gradient(circle, ${light.color ?? 'rgba(255,213,138,.38)'}, rgba(255,213,138,0) 62%)`}} />}
      {front}
      {children}
      <AbsoluteFill style={{pointerEvents: 'none', background: light
        ? `radial-gradient(circle at ${light.x}px ${light.y}px, rgba(4,14,22,0) 0, rgba(4,14,22,${dark * 0.5}) ${light.r * 0.9}px, rgba(4,14,22,${dark}) ${light.r * 2.2}px)`
        : `rgba(4,14,22,${dark})`}} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 75% at 50% 45%, transparent 55%, rgba(0,0,0,.4))'}} />
    </AbsoluteFill>
  );
};

/** Night window on a back wall: city lights + moon. */
const NightWindow: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#0E2633" stroke={INK} strokeWidth={8} />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={x + 14 + ((i * 53) % (w - 30))} y={y + h * 0.45 + ((i * 37) % (h * 0.45))} width={10} height={14} fill="#FFD27A" opacity={(i % 3) ? 0.8 : 0.25} />)}
    <circle cx={x + w * 0.78} cy={y + h * 0.22} r={h * 0.1} fill="#FFF4E2" />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={INK} strokeWidth={6} />
  </g>
);

/** Hum's room: desk + lamp + books (left), bed with his sleep-glass (right), window (back). */
export const BedroomHum: React.FC<{camX?: number; lampOn?: boolean; glass: number; glassWarn?: boolean; glassGlow?: number; falling?: boolean; dark?: number; children?: React.ReactNode}> = ({
  camX = 0, lampOn = true, glass, glassWarn, glassGlow = 0, falling, dark = 0.45, children,
}) => (
  <Room wall="#E9D3B0" floor="#9C6B48" camX={camX} dark={dark} light={lampOn ? {x: 640 - camX * 0.6, y: 560, r: 540} : undefined}
    back={({vpx}) => (
      <g>
        <NightWindow x={vpx - 200} y={230} w={400} h={280} />
        <rect x={vpx + 300} y={240} width={150} height={210} fill={lit('#E8503A', 'night')} stroke={INK} strokeWidth={5} />
        <text x={vpx + 375} y={360} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={lit('#FFF4E2', 'night')}>A+</text>
      </g>
    )}
    left={(p) => (
      <g>
        <path d={poly(p(0.62, 0.55), p(0.95, 0.56), p(0.95, 0.62), p(0.62, 0.62))} fill={lit('#A8754E', 'night')} stroke={INK} strokeWidth={4} />
        <path d={poly(p(0.42, 0.25), p(0.6, 0.28), p(0.6, 1), p(0.42, 1))} fill={lit('#6E4329', 'night')} stroke={INK} strokeWidth={5} />
      </g>
    )}
    front={(
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {/* desk */}
        <path d={poly([170 - camX, 690], [760 - camX, 690], [800 - camX, 740], [130 - camX, 740])} fill={lit('#B07A50', 'night', 0.1)} stroke={INK} strokeWidth={5} />
        <rect x={150 - camX} y={740} width={630} height={40} fill={lit('#8C5A3A', 'night')} stroke={INK} strokeWidth={5} />
        {[0, 1].map((k) => <rect key={k} x={k ? 730 - camX : 170 - camX} y={780} width={30} height={240} fill={lit('#6E4329', 'night')} stroke={INK} strokeWidth={4} />)}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={230 - camX + i * 18} y={610 - i * 6} width={130} height={22} transform={`rotate(${-4 + i * 3} ${290 - camX} 640)`} fill={['#1D5661', '#E8503A', '#F2B33D', '#8FA9A3'][i]} stroke={INK} strokeWidth={3} />)}
        <rect x={420 - camX} y={660} width={200} height={30} fill="#FFF4E2" stroke={INK} strokeWidth={3} transform={`rotate(-3 ${520 - camX} 675)`} />
        {/* desk lamp */}
        <path d={`M ${700 - camX} 690 L ${700 - camX} 560 L ${640 - camX} 510`} stroke={INK} strokeWidth={10} fill="none" />
        <path d={`M ${600 - camX} 480 L ${690 - camX} 480 L ${670 - camX} 540 L ${620 - camX} 540 Z`} fill={lampOn ? '#FFE3A6' : '#2F4A5A'} stroke={INK} strokeWidth={5} transform={`rotate(-25 ${645 - camX} 510)`} />
        {/* bed */}
        <path d={poly([1180 - camX * 1.1, 760], [1900 - camX * 1.1, 760], [1960 - camX * 1.1, 860], [1120 - camX * 1.1, 860])} fill={lit('#1D5661', 'night', 0.08)} stroke={INK} strokeWidth={5} />
        <rect x={1120 - camX * 1.1} y={860} width={840} height={90} fill={lit('#1D5661', 'night')} stroke={INK} strokeWidth={5} />
        <rect x={1230 - camX * 1.1} y={720} width={200} height={70} rx={24} fill={lit('#FFF4E2', 'night')} stroke={INK} strokeWidth={4} />
        <rect x={1150 - camX * 1.1} y={600} width={40} height={360} fill={lit('#6E4329', 'night')} stroke={INK} strokeWidth={4} />
      </svg>
    )}
  >
    {/* the sleep-glass on its shelf above the bed */}
    <div style={{position: 'absolute', left: 1500 - camX * 1.05, top: 300}}>
      <SleepGlass level={glass} size={280} warn={glassWarn} glow={glassGlow} falling={falling} />
    </div>
    {children}
  </Room>
);

/** Sara's room: empty made bed, empty glass, desk with bakery apron + envelope. */
export const BedroomSara: React.FC<{camX?: number; envelope?: number; children?: React.ReactNode}> = ({camX = 0, envelope = 0, children}) => (
  <Room wall="#D7B9C3" floor="#8E6650" camX={camX} dark={0.5} light={{x: 1300, y: 300, r: 420, color: 'rgba(191,227,242,.28)'}}
    back={({vpx}) => <NightWindow x={vpx + 120} y={220} w={360} h={260} />}
    front={(
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <path d={poly([150 - camX, 760], [900 - camX, 760], [960 - camX, 860], [100 - camX, 860])} fill={lit('#E8DCC4', 'night')} stroke={INK} strokeWidth={5} />
        <rect x={100 - camX} y={860} width={860} height={90} fill={lit('#C98F6B', 'night')} stroke={INK} strokeWidth={5} />
        <rect x={180 - camX} y={725} width={210} height={60} rx={22} fill={lit('#FFF4E2', 'night')} stroke={INK} strokeWidth={4} />
        {/* desk */}
        <rect x={1180 - camX} y={720} width={600} height={36} fill={lit('#8C5A3A', 'night')} stroke={INK} strokeWidth={5} />
        <path d={`M ${1260 - camX} 720 q 40 -90 120 -60 q 50 30 10 60 Z`} fill={lit('#FFF4E2', 'night', 0.2)} stroke={INK} strokeWidth={4} />
        <g transform={`translate(${1460 - camX} ${700 - envelope * 60}) rotate(${-8 + envelope * 8}) scale(${1 + envelope * 0.6})`}>
          <rect x={-90} y={-50} width={180} height={100} fill="#F3E3C8" stroke={INK} strokeWidth={4} />
          <path d="M -90 -50 L 0 10 L 90 -50" fill="none" stroke={INK} strokeWidth={4} />
          {envelope > 0.5 && <text x={0} y={36} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={18} fill="#E8503A">PAID</text>}
        </g>
      </svg>
    )}
  >
    <div style={{position: 'absolute', left: 560 - camX, top: 320}}><SleepGlass level={0} size={240} warn hours="0 h" /></div>
    {children}
  </Room>
);

/** The wall of the six family glasses (hallway shelf). levels: 0..1 each. */
export const GlassWall: React.FC<{levels: number[]; labels: string[]; hoursText?: (string | undefined)[]; warn?: number; spill?: number; glow?: number; highlight?: number; dark?: number; children?: React.ReactNode}> = ({
  levels, labels, hoursText = [], warn = -1, spill = 0, glow = 0, highlight = -1, dark = 0.35, children,
}) => (
  <Room wall="#E3CDA9" floor="#8E6650" dark={dark} light={{x: 960, y: 420, r: 700, color: 'rgba(220,235,245,.22)'}}
    back={({BL}) => <rect x={BL[0] + 40} y={560} width={1040} height={22} fill={lit('#8C5A3A', 'night')} stroke={INK} strokeWidth={4} />}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', gap: 20}}>
      {levels.map((lv, i) => (
        <div key={i} style={{transform: `scale(${highlight === i ? 1.12 : 1})`, filter: highlight >= 0 && highlight !== i ? 'brightness(.6)' : undefined}}>
          <SleepGlass level={lv} size={250} label={labels[i]} hours={hoursText[i] ?? `${Math.round(lv * 12 * 10) / 10} h`} warn={warn === i} spill={warn === i ? spill : 0} glow={glow} />
        </div>
      ))}
    </div>
    {children}
  </Room>
);

/** The bakery: exterior (night street corner) or interior (warm, ovens, wall clock). */
export const Bakery: React.FC<{inside?: boolean; clock?: string; children?: React.ReactNode}> = ({inside, clock = '3:31', children}) => {
  const f = useCurrentFrame();
  if (!inside) {
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#081723,#12303F 60%,#1D4552)'}}>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <rect x={300} y={120} width={1320} height={800} fill={lit('#D9C7A6', 'night')} stroke={INK} strokeWidth={5} />
          <path d="M 260 320 L 1660 320 L 1700 410 L 220 410 Z" fill={lit('#E8503A', 'night')} stroke={INK} strokeWidth={5} />
          {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${260 + i * 100} 320 l 50 0 l 3 90 l -50 0 Z`} fill={lit('#FFF4E2', 'night')} opacity={0.85} />)}
          <rect x={380} y={440} width={820} height={400} fill="#FFD9A0" stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((r) => <rect key={r} x={400} y={500 + r * 110} width={780} height={12} fill="#8C5A3A" />)}
          {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={440 + (i % 6) * 125} cy={490 + Math.floor(i / 6) * 110} rx={46} ry={22} fill="#C98F4B" stroke={INK} strokeWidth={3} />)}
          <rect x={1280} y={460} width={240} height={460} fill={lit('#5A3A2A', 'night')} stroke={INK} strokeWidth={5} />
          <text x={960} y={230} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={84} fill="#FFD27A">BAKERY · مخبز</text>
          <rect x={0} y={920} width={1920} height={160} fill={lit('#CFC2AA', 'night')} stroke={INK} strokeWidth={4} />
          {/* bread carts in front */}
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(${1100 + k * 330} 0)`}>
              <rect x={0} y={760} width={300} height={190} fill={lit('#8C5A3A', 'night')} stroke={INK} strokeWidth={5} />
              {Array.from({length: 5}).map((_, i) => <ellipse key={i} cx={40 + i * 55} cy={758} rx={30} ry={16} fill="#C98F4B" stroke={INK} strokeWidth={3} />)}
              {[40, 260].map((x) => <circle key={x} cx={x} cy={965} r={24} fill="#2B1D1A" />)}
            </g>
          ))}
        </svg>
        <div style={{position: 'absolute', left: 380, top: 440, width: 820, height: 400, background: 'radial-gradient(ellipse, rgba(255,210,122,.35), transparent 70%)'}} />
        {children}
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 75% at 40% 55%, transparent 45%, rgba(0,0,0,.45))'}} />
      </AbsoluteFill>
    );
  }
  return (
    <Room wall="#F0D7A8" floor="#B7905E" dark={0.12} light={{x: 1500, y: 600, r: 700, color: 'rgba(255,150,70,.35)'}}
      back={({vpx}) => (
        <g>
          {[0, 1, 2].map((r) => <rect key={r} x={vpx - 520} y={260 + r * 120} width={620} height={14} fill="#8C5A3A" stroke={INK} strokeWidth={3} />)}
          {Array.from({length: 15}).map((_, i) => <ellipse key={i} cx={vpx - 470 + (i % 5) * 120} cy={248 + Math.floor(i / 5) * 120} rx={48} ry={22} fill="#C98F4B" stroke={INK} strokeWidth={3} />)}
          {/* oven */}
          <rect x={vpx + 180} y={300} width={360} height={400} rx={30} fill="#5E6B70" stroke={INK} strokeWidth={6} />
          <rect x={vpx + 230} y={420} width={260} height={150} rx={20} fill={`rgb(255,${130 + Math.sin(f / 6) * 20},60)`} stroke={INK} strokeWidth={6} />
          {/* wall clock */}
          <g transform={`translate(${vpx + 20} 230)`}>
            <circle r={70} fill="#FFF4E2" stroke={INK} strokeWidth={7} />
            <line x1={0} y1={0} x2={0} y2={-40} stroke={INK} strokeWidth={7} strokeLinecap="round" transform="rotate(15)" />
            <line x1={0} y1={0} x2={0} y2={-55} stroke="#E8503A" strokeWidth={4} strokeLinecap="round" transform={`rotate(${186 + (f / 30) * 6})`} />
            <text x={0} y={110} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK}>{clock}</text>
          </g>
        </g>
      )}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <rect x={120} y={760} width={1680} height={60} fill="#8C5A3A" stroke={INK} strokeWidth={5} />
        <rect x={120} y={820} width={1680} height={260} fill="#6E4329" stroke={INK} strokeWidth={5} />
        {Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={220 + i * 160} cy={752} rx={50} ry={20} fill="#D9A05B" stroke={INK} strokeWidth={3} />)}
      </svg>
      {children}
    </Room>
  );
};

/** Close-up of the flat door at night: light under it, the handle turning (0..1). */
export const DoorClose: React.FC<{handle: number; shadow?: number}> = ({handle, shadow = 0}) => (
  <AbsoluteFill style={{background: '#08131B'}}>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <rect x={560} y={-20} width={800} height={1040} fill="#3E2A1E" stroke={INK} strokeWidth={8} />
      {[0, 1].map((r) => <rect key={r} x={640} y={60 + r * 460} width={640} height={400} fill="none" stroke="#2A1C14" strokeWidth={10} />)}
      <rect x={560} y={1010} width={800} height={14} fill="#BFE3F2" opacity={0.75} />
      {shadow > 0 && [0, 1].map((k) => <rect key={k} x={830 + k * 180} y={1010} width={80} height={14} fill="#000" opacity={shadow} />)}
      <g transform={`rotate(${-handle * 40} 1210 560)`}>
        <circle cx={1210} cy={560} r={28} fill="#C9A860" stroke={INK} strokeWidth={5} />
        <rect x={1100} y={548} width={110} height={24} rx={12} fill="#C9A860" stroke={INK} strokeWidth={5} />
      </g>
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 50% 60% at 50% 60%, transparent 30%, rgba(0,0,0,.6))'}} />
  </AbsoluteFill>
);

/** The exam hall in the morning: board, rows of desks (front desk hides Hum's legs). */
export const ExamHall: React.FC<{board?: string; children?: React.ReactNode; front?: boolean}> = ({board = 'SCHOLARSHIP EXAM', children, front = true}) => (
  <AbsoluteFill style={{background: '#F3E3C8', overflow: 'hidden'}}>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <path d="M 0 0 L 1920 0 L 1480 160 L 440 160 Z" fill="#FBEFD9" />
      <path d="M 0 0 L 440 160 L 440 640 L 0 1080 Z" fill="#E9D3B0" stroke={INK} strokeWidth={4} />
      <path d="M 1920 0 L 1480 160 L 1480 640 L 1920 1080 Z" fill="#EDD9B8" stroke={INK} strokeWidth={4} />
      <path d="M 440 640 L 1480 640 L 1920 1080 L 0 1080 Z" fill="#C9A27A" stroke={INK} strokeWidth={4} />
      <rect x={440} y={160} width={1040} height={480} fill="#F3E3C8" stroke={INK} strokeWidth={4} />
      <rect x={600} y={210} width={720} height={250} fill="#1D4A44" stroke="#8C5A3A" strokeWidth={14} />
      <text x={960} y={350} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={56} fill="#FFF4E2">{board}</text>
      <text x={960} y={420} textAnchor="middle" fontFamily="Fredoka" fontWeight={500} fontSize={34} fill="#FFF4E2" opacity={0.8}>7:00 — 9:00</text>
      {/* window light patches */}
      <path d="M 1480 260 L 1700 200 L 1700 520 L 1480 520 Z" fill="#BFE3F2" stroke={INK} strokeWidth={4} />
      {/* back rows */}
      {[0, 1].map((r) => Array.from({length: 4}).map((_, c) => (
        <rect key={`${r}${c}`} x={560 + c * 220 - r * 60} y={600 + r * 70} width={160 + r * 30} height={26} fill="#B07A50" stroke={INK} strokeWidth={3} />
      )))}
    </svg>
    {children}
    {front && (
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <path d="M 560 860 L 1360 860 L 1420 920 L 500 920 Z" fill="#C48A5C" stroke={INK} strokeWidth={5} />
        <rect x={500} y={920} width={920} height={40} fill="#8C5A3A" stroke={INK} strokeWidth={5} />
        <rect x={820} y={835} width={260} height={30} fill="#FFF4E2" stroke={INK} strokeWidth={3} />
      </svg>
    )}
  </AbsoluteFill>
);

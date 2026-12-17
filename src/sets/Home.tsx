import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lit, mix, SKY, TOD} from './light';

// The family living room in one-point perspective. `camX` pans the camera: the vanishing point moves less than the
// near edges, so walls, floor and furniture re-shape like a real 3D room. Characters stand on the floor (front y≈1040).

const INK = '#2B1D1A';
type Pt = [number, number];
const L = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const poly = (...p: Pt[]) => `M ${p.map((q) => `${q[0]} ${q[1]}`).join(' L ')} Z`;

/** lampLevel: 0 = off · 1 = normal · up to 2 = extra bright (story moments). */
export const HomeRoom: React.FC<{tod: TOD; camX?: number; lamp?: boolean; lampLevel?: number; children?: React.ReactNode}> = ({tod, camX = 0, lamp, lampLevel, children}) => {
  const f = useCurrentFrame();
  const sky = SKY[tod];
  const lv = lampLevel ?? ((lamp ?? tod !== 'day') ? 1 : 0);
  const lampOn = lv > 0.05;
  const vpx = 960 - camX * 0.35;
  const BL: Pt = [vpx - 600, 130], BR: Pt = [vpx + 600, 130], BRb: Pt = [vpx + 600, 690], BLb: Pt = [vpx - 600, 690];
  const OL: Pt = [-320 - camX, -220], OR: Pt = [2240 - camX, -220], ORb: Pt = [2240 - camX, 1300], OLb: Pt = [-320 - camX, 1300];
  // a point on a side wall: u = 0 at the near edge … 1 at the back wall, h = 0 ceiling … 1 floor
  const wallL = (u: number, h: number) => L(L(OL, BL, u), L(OLb, BLb, u), h);
  const wallR = (u: number, h: number) => L(L(OR, BR, u), L(ORb, BRb, u), h);
  const wall = lit('#F3E3C8', tod), wallSide = lit('#E9D3B0', tod), wallSideR = lit('#EED9B8', tod, tod === 'day' ? 0.06 : 0);
  const floor = lit('#B97D52', tod), ceil = lit('#F7EBD6', tod, -0.06);
  const backW = BR[0] - BL[0];
  const night = tod === 'night';
  // sofa against the back wall
  const sx0 = vpx - 330, sx1 = vpx + 330;
  const clock = (f / 30) * 6;

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="lampglow"><stop offset="0" stopColor="#FFD58A" stopOpacity="0.75" /><stop offset="1" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
          <linearGradient id="winsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={sky.top} /><stop offset="1" stopColor={sky.bottom} /></linearGradient>
          <linearGradient id="floorfade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.28" /><stop offset="0.5" stopColor="#000" stopOpacity="0" /></linearGradient>
        </defs>
        {/* ceiling, walls, floor */}
        <path d={poly(OL, OR, BR, BL)} fill={ceil} />
        <path d={poly(OL, BL, BLb, OLb)} fill={wallSide} stroke={INK} strokeWidth={4} />
        <path d={poly(OR, BR, BRb, ORb)} fill={wallSideR} stroke={INK} strokeWidth={4} />
        <path d={poly(BLb, BRb, ORb, OLb)} fill={floor} stroke={INK} strokeWidth={4} />
        {/* floor planks converge to the vanishing point */}
        {Array.from({length: 23}).map((_, i) => {
          const bx = BL[0] + (backW * i) / 22;
          const fx = vpx + (bx - vpx) * 3.4;
          return <line key={i} x1={bx} y1={690} x2={fx} y2={1300} stroke={mix(floor, INK, 0.25)} strokeWidth={2.5} />;
        })}
        {[0.08, 0.2, 0.36, 0.58, 0.85].map((t, i) => {
          const y = 690 + (1300 - 690) * t;
          return <line key={i} x1={L(BLb, OLb, t)[0]} x2={L(BRb, ORb, t)[0]} y1={y} y2={y} stroke={mix(floor, INK, 0.12)} strokeWidth={2} strokeDasharray={`${160 + i * 60} ${90 + i * 30}`} />;
        })}
        <path d={poly(BLb, BRb, ORb, OLb)} fill="url(#floorfade)" />
        {/* back wall */}
        <rect x={BL[0]} y={130} width={backW} height={560} fill={wall} stroke={INK} strokeWidth={4} />
        <rect x={BL[0]} y={650} width={backW} height={40} fill={lit('#D6BE98', tod)} stroke={INK} strokeWidth={3} />
        {/* family photos + clock + shelf */}
        {[[-420, 230, 110, 140], [-260, 260, 150, 110], [300, 220, 120, 150]].map(([dx, y, w, h], i) => (
          <g key={i}>
            <rect x={vpx + dx} y={y} width={w} height={h} fill={lit('#FFF4E2', tod)} stroke={INK} strokeWidth={6} rx={4} />
            <rect x={vpx + dx + 12} y={y + 12} width={w - 24} height={h - 24} fill={lit(['#8FB7C4', '#E3B66E', '#C98F6B'][i], tod)} />
            {[0, 1, 2].slice(0, i + 1).map((j) => <circle key={j} cx={vpx + dx + 30 + j * 28} cy={y + h - 34} r={11} fill={lit('#E9B48C', tod)} stroke={INK} strokeWidth={2} />)}
          </g>
        ))}
        <g transform={`translate(${vpx + 40} 250)`}>
          <circle r={52} fill={lit('#FFF4E2', tod)} stroke={INK} strokeWidth={6} />
          <line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${clock * 0.083})`} />
          <line x1={0} y1={0} x2={0} y2={-42} stroke="#E8503A" strokeWidth={3} strokeLinecap="round" transform={`rotate(${clock})`} />
        </g>
        {/* sofa: a box in front of the back wall */}
        <path d={poly([sx0 - 20, 470], [sx1 + 20, 470], [sx1 + 20, 560], [sx0 - 20, 560])} fill={lit('#1D5661', tod)} stroke={INK} strokeWidth={4} />
        <path d={poly([sx0 - 40, 590], [sx1 + 40, 590], [sx1 + 70, 640], [sx0 - 70, 640])} fill={lit('#2A6B77', tod, 0.08)} stroke={INK} strokeWidth={4} />
        <rect x={sx0 - 70} y={640} width={sx1 - sx0 + 140} height={60} fill={lit('#1D5661', tod)} stroke={INK} strokeWidth={4} />
        {[-1, 1].map((k) => (
          <g key={k}>
            <rect x={k < 0 ? sx0 - 90 : sx1 + 20} y={540} width={70} height={160} rx={16} fill={lit('#1D5661', tod, -0.1)} stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {[0, 1, 2].map((i) => <rect key={i} x={sx0 + 10 + i * 210} y={555} width={190} height={60} rx={18} fill={lit('#2A6B77', tod, 0.12)} stroke={INK} strokeWidth={3} />)}
        <rect x={sx0 + 60} y={505} width={90} height={70} rx={14} fill={lit('#E8503A', tod)} stroke={INK} strokeWidth={4} transform={`rotate(-8 ${sx0 + 100} 540)`} />
        <rect x={sx0 - 70} y={700} width={sx1 - sx0 + 140} height={12} fill="#000" opacity={0.25} />
        {/* door on the left wall */}
        <path d={poly(wallL(0.34, 0.33), wallL(0.62, 0.36), wallL(0.62, 1), wallL(0.34, 1))} fill={lit('#8C5A3A', tod)} stroke={INK} strokeWidth={5} />
        <circle cx={wallL(0.58, 0.7)[0]} cy={wallL(0.58, 0.7)[1]} r={9} fill={lit('#F2B33D', tod)} stroke={INK} strokeWidth={3} />
        {/* bookshelf on the left wall */}
        <path d={poly(wallL(0.7, 0.3), wallL(0.9, 0.33), wallL(0.9, 0.62), wallL(0.7, 0.62))} fill={lit('#A8754E', tod)} stroke={INK} strokeWidth={4} />
        {/* window on the right wall: sky of the time of day + curtains */}
        <path d={poly(wallR(0.38, 0.28), wallR(0.72, 0.31), wallR(0.72, 0.6), wallR(0.38, 0.62))} fill="url(#winsky)" stroke={INK} strokeWidth={6} />
        {night && <circle cx={wallR(0.55, 0.38)[0]} cy={wallR(0.55, 0.38)[1]} r={18} fill="#FFF4E2" />}
        <line x1={wallR(0.55, 0.295)[0]} y1={wallR(0.55, 0.295)[1]} x2={wallR(0.55, 0.61)[0]} y2={wallR(0.55, 0.61)[1]} stroke={INK} strokeWidth={6} />
        <path d={poly(wallR(0.3, 0.24), wallR(0.42, 0.25), wallR(0.42, 0.7), wallR(0.3, 0.72))} fill={lit('#E8503A', tod, -0.05)} stroke={INK} strokeWidth={4} />
        <path d={poly(wallR(0.68, 0.27), wallR(0.78, 0.28), wallR(0.78, 0.68), wallR(0.68, 0.69))} fill={lit('#E8503A', tod, -0.05)} stroke={INK} strokeWidth={4} />
        {/* sunlight from the window onto the floor */}
        {!night && (
          <path d={poly([wallR(0.4, 1)[0] - 40, 760], [wallR(0.7, 1)[0] - 60, 740], [vpx + 260, 1080], [vpx - 300, 1080])}
            fill={tod === 'day' ? '#FFF6D8' : '#FFB070'} opacity={tod === 'day' ? 0.22 : 0.28} />
        )}
        {/* rug */}
        <ellipse cx={vpx} cy={900} rx={560} ry={110} fill={lit('#E3B66E', tod)} stroke={INK} strokeWidth={5} />
        <ellipse cx={vpx} cy={900} rx={470} ry={86} fill="none" stroke={lit('#C98F6B', tod)} strokeWidth={10} />
        {/* floor lamp (right back corner) */}
        <g transform={`translate(${vpx + 470} 0)`}>
          <rect x={-6} y={380} width={12} height={330} fill={lit('#2B1D1A', tod, 0.2)} />
          <ellipse cx={0} cy={712} rx={44} ry={12} fill={lit('#2B1D1A', tod, 0.2)} />
          <path d="M -60 380 L 60 380 L 40 300 L -40 300 Z" fill={lampOn ? mix('#C9A860', '#FFF1C8', Math.min(1, lv / 1.5)) : lit('#F2B33D', tod)} stroke={INK} strokeWidth={4} />
        </g>
      </svg>
      {lampOn && <div style={{position: 'absolute', left: vpx + 470 - 500 * lv, top: 340 - 500 * lv, width: 1000 * lv, height: 1000 * lv, background: `radial-gradient(circle, rgba(255,213,138,${Math.min(0.6, 0.32 * lv)}), rgba(255,213,138,0) 60%)`}} />}
      {children}
      {/* time-of-day grade: night dims everything except around the lamp */}
      {night && (
        <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(circle at ${vpx + 470}px 340px, rgba(8,24,34,0) 0, rgba(8,24,34,${Math.max(0, 0.6 - 0.45 * Math.min(lv, 1.3))}) ${420 * Math.max(0.6, lv)}px, rgba(8,24,34,${Math.max(0.12, 0.74 - 0.26 * lv)}) 1100px)`}} />
      )}
      {tod === 'sunset' && <AbsoluteFill style={{pointerEvents: 'none', background: 'linear-gradient(100deg, rgba(240,138,75,0) 40%, rgba(240,138,75,.12))'}} />}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 75% at 50% 45%, transparent 55%, rgba(0,0,0,.3))'}} />
    </AbsoluteFill>
  );
};

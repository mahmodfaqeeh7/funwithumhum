import React from 'react';
import {useCurrentFrame} from 'remotion';

const INK = '#2B1D1A';

/** The sleep-glass: an hourglass whose bottom fills with silver sand only while you sleep. level 0..1 = 0..12 h. */
export const SleepGlass: React.FC<{level: number; size?: number; label?: string; hours?: string; falling?: boolean; glow?: number; warn?: boolean; spill?: number}> = ({
  level, size = 220, label, hours, falling, glow = 0, warn, spill = 0,
}) => {
  const f = useCurrentFrame();
  const w = size * 0.62, h = size;
  const lv = Math.max(0, Math.min(1, level));
  const bulbH = h * 0.38, neckY = h * 0.5;
  const bottomTop = neckY + 8 + (1 - lv) * (bulbH - 10);
  const id = `g${Math.round(size)}${label ?? ''}`.replace(/\W/g, '');
  const sand = '#DCE3E6';
  return (
    <svg width={w + 60} height={h + 70} viewBox={`-30 -10 ${w + 60} ${h + 70}`} style={{overflow: 'visible'}}>
      <defs>
        <clipPath id={`${id}b`}><path d={`M ${w * 0.12} ${neckY + 6} Q ${w * 0.08} ${h * 0.86} ${w * 0.18} ${h * 0.89} L ${w * 0.82} ${h * 0.89} Q ${w * 0.92} ${h * 0.86} ${w * 0.88} ${neckY + 6} Q ${w * 0.6} ${neckY} ${w * 0.5} ${neckY} Q ${w * 0.4} ${neckY} ${w * 0.12} ${neckY + 6} Z`} /></clipPath>
        <radialGradient id={`${id}glow`}><stop offset="0" stopColor="#E8F4FF" stopOpacity="0.9" /><stop offset="1" stopColor="#E8F4FF" stopOpacity="0" /></radialGradient>
      </defs>
      {glow > 0 && <ellipse cx={w / 2} cy={h * 0.6} rx={w * (0.9 + glow * 0.4)} ry={h * (0.6 + glow * 0.2)} fill={`url(#${id}glow)`} opacity={Math.min(1, glow)} />}
      {/* glass */}
      <path d={`M ${w * 0.1} ${h * 0.11} Q ${w * 0.04} ${h * 0.4} ${w * 0.44} ${neckY} Q ${w * 0.04} ${h * 0.6} ${w * 0.1} ${h * 0.89} L ${w * 0.9} ${h * 0.89} Q ${w * 0.96} ${h * 0.6} ${w * 0.56} ${neckY} Q ${w * 0.96} ${h * 0.4} ${w * 0.9} ${h * 0.11} Z`}
        fill="rgba(200,230,240,.16)" stroke={warn ? '#E8503A' : '#9FB9C2'} strokeWidth={warn ? 6 : 4} />
      {/* sand in the bottom bulb */}
      <g clipPath={`url(#${id}b)`}>
        <path d={`M 0 ${h} L 0 ${bottomTop + 10} Q ${w / 2} ${bottomTop - 14} ${w} ${bottomTop + 10} L ${w} ${h} Z`} fill={sand} />
        {Array.from({length: 18}).map((_, i) => <circle key={i} cx={(i * 37) % w} cy={bottomTop + 14 + ((i * 13) % 30)} r={1.8} fill="#FFFFFF" opacity={0.7} />)}
      </g>
      {/* falling stream / grains */}
      {falling && lv < 1 && (
        <g>
          <rect x={w / 2 - 1.5} y={neckY} width={3} height={bottomTop - neckY} fill={sand} opacity={0.9} />
          {[0, 1, 2].map((i) => <circle key={i} cx={w / 2} cy={neckY + ((f * 9 + i * 40) % Math.max(10, bottomTop - neckY))} r={2.5} fill="#FFFFFF" />)}
        </g>
      )}
      {spill > 0 && <path d={`M ${w * 0.9} ${h * 0.9} q ${30 * spill} ${20 * spill} ${90 * spill} ${55 * spill}`} stroke={sand} strokeWidth={5} fill="none" strokeLinecap="round" />}
      {/* wooden caps + posts */}
      <rect x={-8} y={0} width={w + 16} height={h * 0.08} rx={8} fill="#8C5A3A" stroke={INK} strokeWidth={4} />
      <rect x={-8} y={h * 0.88} width={w + 16} height={h * 0.08} rx={8} fill="#8C5A3A" stroke={INK} strokeWidth={4} />
      {[0, w].map((x) => <rect key={x} x={x - 6} y={h * 0.07} width={12} height={h * 0.82} fill="#6E4329" stroke={INK} strokeWidth={3} />)}
      {label && <text x={w / 2} y={h + 34} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={size * 0.13} fill="#FFF4E2">{label}</text>}
      {hours && <text x={w / 2} y={-18} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={size * 0.15} fill={warn ? '#E8503A' : '#F2B33D'}>{hours}</text>}
    </svg>
  );
};

/** The Hourkeeper: impossibly tall, faceless under a wide hat, a pale clock-face glowing in his chest. */
export const Hourkeeper: React.FC<{height?: number; walk?: number; lantern?: boolean; lean?: number; counting?: boolean; style?: React.CSSProperties}> = ({
  height = 900, walk, lantern = true, lean = 0, counting, style,
}) => {
  const f = useCurrentFrame();
  const ph = walk !== undefined ? walk * Math.PI * 2 : 0;
  const sway = walk !== undefined ? Math.sin(ph) * 3 : Math.sin(f / 30) * 1;
  const bob = walk !== undefined ? -Math.abs(Math.sin(ph)) * 10 : 0;
  const coat = '#0B1A22', edge = '#1E3A46';
  const hand = Math.sin(f / 5) * (counting ? 6 : 0);
  return (
    <svg viewBox="0 0 300 1000" height={height} style={{overflow: 'visible', ...style}}>
      <g transform={`translate(0 ${bob}) rotate(${sway + lean} 150 980)`}>
        <ellipse cx={150} cy={990} rx={110} ry={14} fill="#000" opacity={0.35} />
        {/* legs */}
        {[-1, 1].map((k) => (
          <rect key={k} x={150 + k * 30 - 12} y={760} width={24} height={225} fill={coat}
            transform={walk !== undefined ? `rotate(${Math.sin(ph + (k > 0 ? Math.PI : 0)) * 14} ${150 + k * 30} 760)` : undefined} />
        ))}
        {/* long coat */}
        <path d="M 95 230 Q 70 520 60 800 L 240 800 Q 230 520 205 230 Z" fill={coat} stroke={edge} strokeWidth={4} />
        <path d="M 150 240 L 150 800" stroke={edge} strokeWidth={3} />
        {/* clock in the chest */}
        <circle cx={150} cy={360} r={38} fill="#CFE4EA" opacity={0.18} />
        <circle cx={150} cy={360} r={26} fill="#E8F4FF" opacity={0.85} stroke={edge} strokeWidth={3} />
        <line x1={150} y1={360} x2={150} y2={342} stroke="#0B1A22" strokeWidth={3} transform={`rotate(${f * 3} 150 360)`} />
        <line x1={150} y1={360} x2={163} y2={360} stroke="#0B1A22" strokeWidth={3} />
        {/* arms: very long */}
        <path d={`M 100 260 Q 60 480 ${70 + hand} 690`} stroke={coat} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M 200 260 Q 250 470 ${238} 640`} stroke={coat} strokeWidth={26} fill="none" strokeLinecap="round" />
        {/* fingers counting */}
        {[0, 1, 2].map((i) => <line key={i} x1={70 + hand} y1={690} x2={60 + i * 9 + hand} y2={725 + (counting && Math.floor(f / 8) % 3 === i ? -8 : 0)} stroke={coat} strokeWidth={7} strokeLinecap="round" />)}
        {/* lantern */}
        {lantern && (
          <g transform={`rotate(${Math.sin(f / 9) * 6} 238 640)`}>
            <line x1={238} y1={640} x2={238} y2={680} stroke={coat} strokeWidth={5} />
            <circle cx={238} cy={720} r={90} fill="#BFE3F2" opacity={0.12} />
            <rect x={218} y={680} width={40} height={60} rx={8} fill="#BFE3F2" opacity={0.85} stroke={coat} strokeWidth={5} />
          </g>
        )}
        {/* head: hat + shadow face, two pale points */}
        <ellipse cx={150} cy={200} rx={48} ry={56} fill={coat} />
        <ellipse cx={150} cy={150} rx={120} ry={18} fill={coat} stroke={edge} strokeWidth={3} />
        <path d="M 95 150 Q 100 60 150 55 Q 200 60 205 150 Z" fill={coat} stroke={edge} strokeWidth={3} />
        {[-1, 1].map((k) => <circle key={k} cx={150 + k * 16} cy={205} r={4} fill="#E8F4FF" opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 23))} />)}
      </g>
    </svg>
  );
};

/** Big thriller time card: "3:52" with a ticking second hand. */
export const ClockCard: React.FC<{time: string; sub?: string; dir?: 'ltr' | 'rtl'}> = ({time, sub, dir = 'ltr'}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 70, top: 60, display: 'flex', alignItems: 'center', gap: 22, direction: dir}}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        <circle cx={60} cy={60} r={52} fill="#0B1A22" stroke="#E8503A" strokeWidth={6} />
        <line x1={60} y1={60} x2={60} y2={22} stroke="#FFF4E2" strokeWidth={5} strokeLinecap="round" transform={`rotate(${Math.floor(f / 30) * 6} 60 60)`} />
        <line x1={60} y1={60} x2={84} y2={60} stroke="#FFF4E2" strokeWidth={6} strokeLinecap="round" />
      </svg>
      <div>
        <div style={{fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 96, lineHeight: 1, color: '#FFF4E2', textShadow: '0 6px 0 #000'}}>{time}</div>
        {sub && <div style={{fontFamily: 'Fredoka, "Baloo Bhaijaan 2", sans-serif', fontWeight: 600, fontSize: 36, color: '#F2B33D'}}>{sub}</div>}
      </div>
    </div>
  );
};

import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {Blocky} from './Blocky';
import {CAST, HUMHUM} from './cast';
import {Toon} from './Toon';
import {EXPRESSIONS, POSES} from './types';

const Label: React.FC<{children: React.ReactNode; sub?: string}> = ({children, sub}) => (
  <div style={{textAlign: 'center', marginTop: 4}}>
    <div style={{fontFamily: F.en, fontWeight: 700, fontSize: 30, color: C.ink}}>{children}</div>
    {sub && <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 20, color: '#7a6a58'}}>{sub}</div>}
  </div>
);

const Sheet: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <AbsoluteFill style={{background: C.paper, padding: '36px 50px'}}>
    <div style={{fontFamily: F.en, fontWeight: 700, fontSize: 52, color: C.night}}>
      {title} <span style={{color: C.orange}}>·</span> <span style={{fontSize: 30, color: '#7a6a58'}}>Humhum family</span>
    </div>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 20, alignItems: 'flex-end'}}>{children}</div>
  </AbsoluteFill>
);

export type SheetProps = {style: 'toon' | 'blocky'};
const Char = (st: SheetProps['style']) => (st === 'blocky' ? Blocky : Toon);

/** The whole family side by side, true relative sizes. */
export const FamilySheet: React.FC<SheetProps> = ({style}) => {
  const Ch = Char(style);
  return (
    <Sheet title={`The family — ${style === 'blocky' ? 'style B (blocky)' : 'style A (cartoon)'}`}>
      {Object.values(CAST).map((c) => (
        <div key={c.id} style={{width: 292}}>
          <Ch who={c} relative height={720} expression={c.id === 'humhum' ? 'happy' : c.id === 'lulu' ? 'sly' : c.id === 'dad' ? 'proud' : c.id === 'tutu' ? 'laughing' : 'neutral'}
            pose={c.id === 'humhum' ? 'wave' : c.id === 'dad' ? 'point' : c.id === 'mom' ? 'hips' : c.id === 'lulu' ? 'shrug' : c.id === 'tutu' ? 'cheer' : 'idle'} />
          <Label sub={c.role}>{c.name.en}</Label>
        </div>
      ))}
    </Sheet>
  );
};

/** Every expression for one character (Humhum by default). */
export const ExpressionSheet: React.FC<SheetProps & {who?: string}> = ({style, who = 'humhum'}) => {
  const Ch = Char(style);
  return (
    <Sheet title={`${CAST[who]?.name.en ?? HUMHUM.name.en} — expressions`}>
      {EXPRESSIONS.map((e) => (
        <div key={e} style={{width: 254}}>
          <Ch who={who} expression={e} height={330} alive={false} style={{display: 'block', margin: '0 auto'}} />
          <Label>{e}</Label>
        </div>
      ))}
    </Sheet>
  );
};

/** Every pose for one character. */
export const PoseSheet: React.FC<SheetProps & {who?: string}> = ({style, who = 'humhum'}) => {
  const Ch = Char(style);
  return (
    <Sheet title={`${CAST[who]?.name.en ?? HUMHUM.name.en} — poses`}>
      {POSES.map((p, i) => (
        <div key={p} style={{width: 445}}>
          <Ch who={who} pose={p} expression={(['neutral', 'happy', 'sly', 'panic', 'thinking', 'laughing', 'worried', 'proud'] as const)[i]} height={420} alive={false} style={{display: 'block', margin: '0 auto'}} />
          <Label>{p}</Label>
        </div>
      ))}
    </Sheet>
  );
};

// Episode 001 — «In this town… the Hourkeeper comes at 4 a.m.» (skills: humhum-board, humhum-script)
// One shot per script line. Timing = English voice (or a 72 ms/char estimate before voicing); `lang` picks the audio track.
// `captions` burns speaker + words (used for the silent preview; the voiced episode ships .srt instead).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Lang, textStyle} from '../../brand';
import {Toon} from '../../cast/Toon';
import type {Expression, Pose} from '../../cast/types';
import {Bubble} from '../../board/bubble';
import {Stamp, Write} from '../../board/kit';
import {Intro} from '../../components/Intro';
import {Subtitles} from '../../components/Subtitles';
import type {Manifest} from '../../lib/manifest';
import {CityStreet} from '../../sets/City';
import {HomeRoom} from '../../sets/Home';
import type {TOD} from '../../sets/light';
import {at, kf, talkFrom} from '../story';
import {ClockCard, Hourkeeper} from './props';
import {Bakery, BedroomHum, BedroomSara, DoorClose, ExamHall, GlassWall} from './sets';
import manifestJson from '../../../episodes/episode-001-hourkeeper/manifest.json';

export const EP001 = manifestJson as unknown as Manifest;
const FPS = 30;
const LEAD = 300, GAP = 300;
/** extra silence after a line (ms) — the thriller breathes */
const PAUSE: Record<string, number> = {'c0-5': 600, 'c0-7': 900, 'c1-12': 700, 'c2-9': 800, 'c3-7': 700, 'c3-13': 800, 'c4-11': 600, 'c4-14': 500, 'c4-15': 1400, 'c5-6': 900, 'c5-7': 900, 'c5-8': 800, 'c6-6': 500};
const INTRO_MIN_MS = 5200;

export const hourkeeperTimeline = (m: Manifest) => {
  let t = LEAD;
  const lines = m.scenes.flatMap((s) => s.lines).map((l) => {
    let dur = l.audio?.durationMs ?? Math.round([...l.text].length * 72);
    if (l.id === 'c0-8') dur = Math.max(dur, INTRO_MIN_MS);
    const words = l.words ?? (() => {
      const ws = l.text.split(/\s+/); const per = dur / ws.length;
      return ws.map((w, i) => ({text: w, startMs: Math.round(i * per), endMs: Math.round((i + 0.9) * per)}));
    })();
    const o = {line: l, startMs: t, dur, words};
    t += dur + GAP + (PAUSE[l.id] ?? 0);
    return o;
  });
  return {lines, totalFrames: Math.ceil(((t + 1500) / 1000) * FPS)};
};

const Actor: React.FC<{who: string; x: number; y: number; size: number; expression?: Expression; pose?: Pose; turn?: number; talk?: number; sleep?: boolean;
  look?: {x: number; y: number}; tilt?: number; walk?: number; flip?: boolean; extras?: boolean; light?: {x?: number; strength?: number; rim?: string}; style?: React.CSSProperties}> = ({x, y, size, style, ...p}) => (
  <div style={{position: 'absolute', left: x - (size * 400) / 520 / 2, top: y - (size * 505) / 520, ...style}}>
    <Toon {...p} relative height={size} />
  </div>
);

/** camera push inside a shot: zoom from z0 to z1 around (ox, oy) */
const Push: React.FC<{z0?: number; z1?: number; ox?: number; oy?: number; children: React.ReactNode}> = ({z0 = 1, z1 = 1.06, ox = 960, oy = 540, children}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const z = kf(f, [[0, z0], [durationInFrames, z1]]);
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</AbsoluteFill>;
};
const Sfx: React.FC<{src: string; at?: number; vol?: number; every?: number; times?: number}> = ({src, at: a = 0, vol = 0.6, every, times = 1}) => (
  <>{Array.from({length: every ? times : 1}).map((_, i) => (
    <Sequence key={i} from={a + i * (every ?? 0)} layout="none"><Audio src={staticFile(`sfx/${src}.mp3`)} volume={vol} /></Sequence>
  ))}</>
);
const CartsOverlay: React.FC = () => (
  <svg width={1920} height={1080} style={{position: 'absolute'}}>
    {[0, 1].map((k) => (
      <g key={k} transform={`translate(${1100 + k * 330} 0)`}>
        <rect x={0} y={760} width={300} height={190} fill="#4A3426" stroke="#2B1D1A" strokeWidth={5} />
        {Array.from({length: 5}).map((_, i) => <ellipse key={i} cx={40 + i * 55} cy={758} rx={30} ry={16} fill="#8C6A44" stroke="#2B1D1A" strokeWidth={3} />)}
        {[40, 260].map((x) => <circle key={x} cx={x} cy={965} r={24} fill="#2B1D1A" />)}
      </g>
    ))}
  </svg>
);

/** Hum lying in his bed (rotated character + blanket). */
const LyingHum: React.FC<{expression: Expression; alive?: boolean}> = ({expression, alive = true}) => (
  <>
    <div style={{position: 'absolute', left: 1300, top: 500, transform: 'rotate(-90deg)', transformOrigin: '200px 260px'}}>
      <Toon who="hum" expression={expression} sleep height={520} alive={alive} />
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <path d="M 1480 700 Q 1660 660 1860 705 L 1890 860 L 1470 860 Z" fill="#2A6B77" stroke="#2B1D1A" strokeWidth={5} />
      <path d="M 1510 725 Q 1680 700 1840 735" stroke="#FFF4E2" strokeWidth={6} fill="none" opacity={0.6} />
    </svg>
  </>
);
const NAMES = ['Maya', 'Dad', 'Mom', 'Teta', 'Sara', 'Hum'];
const FULL = [1, 0.75, 0.667, 0.583, 0, 0]; // 12 · 9 · 8 · 7 · 0 · 0 hours
const SIX = 0.5;
const night = {x: 0.6, strength: 0.8, rim: '#BFE3F2'};
const warm = {x: 0.7, strength: 1, rim: '#FFD27A'};

type ShotCtx = {lf: number; d: number; T: (who: string) => number; lang: Lang};
type Shot = (c: ShotCtx) => React.ReactNode;

const homeFamily = (c: ShotCtx, o: {focus?: string; expr?: Partial<Record<string, Expression>>; pose?: Partial<Record<string, Pose>>} = {}) => {
  const X: Record<string, number> = {teta: 330, dad: 610, mom: 860, maya: 1080, sara: 1300, hum: 1560};
  const look = (w: string) => (o.focus && o.focus !== w ? Math.max(-0.8, Math.min(0.8, (X[o.focus] - X[w]) / 300)) : w === 'hum' ? -0.3 : 0.2);
  const A = (w: string, y: number, size: number) => (
    <Actor key={w} who={w} x={X[w]} y={y} size={size} turn={look(w)} talk={c.T(w)} expression={o.expr?.[w] ?? 'neutral'} pose={o.pose?.[w] ?? 'idle'} light={warm} extras={w === 'hum'} />
  );
  return (
    <HomeRoom tod="sunset" lampLevel={1}>
      {A('teta', 880, 560)}{A('mom', 880, 600)}{A('maya', 900, 560)}
      {A('dad', 1010, 650)}{A('sara', 1010, 640)}{A('hum', 1030, 640)}
    </HomeRoom>
  );
};
const X_HOME: Record<string, number> = {teta: 330, dad: 610, mom: 860, maya: 1080, sara: 1300, hum: 1560};

const SHOTS: Record<string, Shot> = {
  // ---------- cold open ----------
  'c0-1': (c) => (
    <>
      <Push z1={1.08} ox={500} oy={600}>
        <BedroomHum glass={0} glassWarn dark={0.5}>
          <Actor who="hum" x={470} y={1010} size={700} turn={0.6} look={{x: 0.9, y: -0.3}} expression="worried" light={warm} />
        </BedroomHum>
      </Push>
      <ClockCard time="3:52" sub={c.lang === 'ar' ? 'الفجر' : 'a.m.'} />
      <Sfx src="drone" vol={0.5} /><Sfx src="tick" every={30} times={Math.ceil(c.d / 30)} vol={0.35} />
    </>
  ),
  'c0-2': (c) => (
    <>
      <CityStreet tod="night" camX={1200 + c.lf * 1.5}>
        <div style={{position: 'absolute', left: 1500 - c.lf * 1.2, top: 330}}><Hourkeeper height={720} walk={c.lf / 34} /></div>
      </CityStreet>
      <Sfx src="step" every={17} times={Math.ceil(c.d / 17)} vol={0.5} />
    </>
  ),
  'c0-3': (c) => (
    <>
      <Push z0={1.15} z1={1.3} ox={960} oy={900}>
        <CityStreet tod="night" camX={2600}>
          <div style={{position: 'absolute', left: 700 + c.lf * 0.6, top: -120}}><Hourkeeper height={1250} walk={c.lf / 34} /></div>
        </CityStreet>
      </Push>
      <Sfx src="step" every={17} times={Math.ceil(c.d / 17)} vol={0.7} />
    </>
  ),
  'c0-4': () => <Push z1={1.1} ox={500} oy={800}><BedroomSara /></Push>,
  'c0-5': () => <><Push z0={1.4} z1={1.75} ox={1640} oy={480}><BedroomHum glass={0} glassWarn dark={0.45} /></Push><Sfx src="heartbeat" vol={0.6} /></>,
  'c0-6': (c) => (
    <>
      <Push z0={1.5} z1={1.6} ox={470} oy={430}>
        <BedroomHum glass={0} glassWarn dark={0.45}>
          <Actor who="hum" x={470} y={1010} size={700} turn={0.2} talk={c.T('hum')} expression="worried" pose="handsUp" light={warm} />
        </BedroomHum>
      </Push>
      <Sfx src="heartbeat" vol={0.7} /><Sfx src="heartbeat" at={27} vol={0.7} />
    </>
  ),
  'c0-7': (c) => (
    <>
      <BedroomHum glass={0} glassWarn dark={0.62} lampOn={c.lf < 20}>
        <Actor who="hum" x={470} y={1010} size={700} turn={-0.8} expression="scared" light={night} />
      </BedroomHum>
      <Sfx src="step" every={22} times={Math.ceil(c.d / 22) + 2} vol={0.8} /><Sfx src="click" at={20} vol={0.8} />
    </>
  ),
  'c0-8': (c) => <Intro lang={c.lang} />,
  // ---------- chapter 1 ----------
  'c1-1': (c) => <Push z1={1.04}>{homeFamily(c, {expr: {hum: 'thinking', maya: 'happy', dad: 'happy'}})}</Push>,
  'c1-2': (c) => (
    <GlassWall levels={FULL.map((v) => v * Math.min(1, 0.3 + c.lf / c.d))} labels={NAMES} dark={0.15}>
      <Sfx src="sand" vol={0.35} />
    </GlassWall>
  ),
  'c1-3': (c) => <Push z0={1.2} z1={1.3} ox={610} oy={600}>{homeFamily(c, {focus: 'dad', expr: {dad: 'neutral', maya: 'surprised', hum: 'thinking'}})}</Push>,
  'c1-4': (c) => <Push z0={1.3} z1={1.45} ox={610} oy={560}>{homeFamily(c, {focus: 'dad', expr: {dad: 'worried', maya: 'scared', teta: 'sad'}})}</Push>,
  'c1-5': (c) => <Push z0={1.2} z1={1.25} ox={1300} oy={600}>{homeFamily(c, {focus: 'sara', expr: {sara: 'sly', dad: 'sly'}, pose: {sara: 'shrug'}})}</Push>,
  'c1-6': (c) => <Push z0={1.25} z1={1.3} ox={610} oy={600}>{homeFamily(c, {focus: 'dad', expr: {dad: 'proud', sara: 'sly'}, pose: {dad: 'hips'}})}</Push>,
  'c1-7': (c) => <Push z0={1.3} z1={1.45} ox={1560} oy={560}>{homeFamily(c, {focus: 'dad', expr: {hum: 'thinking'}, pose: {hum: 'chin'}})}</Push>,
  'c1-8': (c) => (
    <ExamHall front={false}>
      <Stamp at={Math.round(c.d * 0.55)} x={1500} y={760} text={c.lang === 'ar' ? '−٢ علامة' : '−2 POINTS'} size={90} />
    </ExamHall>
  ),
  'c1-9': (c) => <Push z0={1.25} z1={1.3} ox={1500} oy={600}>{homeFamily(c, {focus: 'hum', expr: {hum: 'thinking', sara: 'sly'}, pose: {hum: 'chin'}})}</Push>,
  'c1-10': (c) => <Push z0={1.3} z1={1.35} ox={1500} oy={600}>{homeFamily(c, {focus: 'hum', expr: {hum: 'proud', sara: 'sly'}, pose: {hum: 'point'}})}</Push>,
  'c1-11': (c) => <Push z0={1.25} z1={1.3} ox={1400} oy={600}>{homeFamily(c, {focus: 'sara', expr: {sara: 'sly', hum: 'angry'}})}</Push>,
  'c1-12': (c) => <Push z0={1.5} z1={1.9} ox={1300} oy={470}>{homeFamily(c, {focus: 'hum', expr: {sara: 'sleepy', hum: 'happy'}})}</Push>,
  // ---------- chapter 2 ----------
  'c2-1': (c) => (
    <>
      <Push z1={1.06} ox={470} oy={600}>
        <BedroomHum glass={0} dark={0.55}>
          <Actor who="hum" x={470} y={1010} size={700} turn={0.5} expression="worried" look={{x: 0.6, y: 0.4}} light={warm} />
        </BedroomHum>
      </Push>
      <ClockCard time="11:40" sub="p.m." />
      <Sfx src="tick" every={15} times={Math.ceil(c.d / 15)} vol={0.55} />
    </>
  ),
  'c2-2': (c) => (
    <Push z0={1.4} z1={1.45} ox={470} oy={480}>
      <BedroomHum glass={0} dark={0.55}>
        <Actor who="hum" x={470} y={1010} size={700} turn={0.4} talk={c.T('hum')} expression="sleepy" look={{x: 0.5, y: 0.6}} light={warm} />
      </BedroomHum>
    </Push>
  ),
  'c2-3': (c) => {
    const mins = Math.round(kf(c.lf, [[0, 23 * 60 + 40], [c.d, 24 * 60 + 2 * 60 + 15]]));
    const hh = Math.floor(mins / 60) % 24, mm = mins % 60;
    return (
      <>
        <BedroomHum glass={0} dark={0.55}>
          <Actor who="hum" x={470} y={1010} size={700} turn={0.4 + Math.sin(c.lf / 5) * 0.2} expression={c.lf % 40 < 20 ? 'sleepy' : 'worried'} light={warm} />
        </BedroomHum>
        <ClockCard time={`${hh === 0 ? 12 : hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')}`} sub={hh >= 12 ? 'p.m.' : 'a.m.'} />
        <Sfx src="tick" every={6} times={Math.ceil(c.d / 6)} vol={0.4} />
      </>
    );
  },
  'c2-4': (c) => (
    <>
      <BedroomHum glass={0} dark={0.6} lampOn={false}>
        <Actor who="hum" x={kf(c.lf, [[0, 1400], [c.d, 200]])} y={1010} size={700} turn={-0.75} walk={c.lf / 18} expression="sleepy" light={night} />
      </BedroomHum>
      <ClockCard time="2:15" sub="a.m." />
    </>
  ),
  'c2-5': (c) => (
    <BedroomSara>
      <Actor who="hum" x={kf(c.lf, [[0, -100], [40, 250]])} y={1030} size={700} walk={c.lf < 40 ? c.lf / 18 : undefined} turn={0.7} expression={c.lf > 50 ? 'scared' : 'worried'} light={night} />
    </BedroomSara>
  ),
  'c2-6': (c) => (
    <Push z0={1.3} z1={1.35} ox={300} oy={500}>
      <BedroomSara><Actor who="hum" x={250} y={1030} size={700} turn={0.5} talk={c.T('hum')} expression="scared" pose="handsUp" light={night} /></BedroomSara>
    </Push>
  ),
  'c2-7': (c) => (
    <Push z0={1.4} z1={1.7} ox={1460} oy={700}>
      <BedroomSara envelope={kf(c.lf, [[c.d * 0.35, 0], [c.d * 0.6, 1]])} />
    </Push>
  ),
  'c2-8': (c) => (
    <Push z0={1.5} z1={1.6} ox={300} oy={460}>
      <BedroomSara envelope={1}><Actor who="hum" x={250} y={1030} size={700} turn={0.6} talk={c.T('hum')} expression="sad" look={{x: 0.8, y: 0.5}} light={night} /></BedroomSara>
    </Push>
  ),
  'c2-9': (c) => (
    <>
      <Push z0={1.5} z1={1.8} ox={680} oy={440}><BedroomSara envelope={1} /></Push>
      <ClockCard time="2:19" sub={c.lang === 'ar' ? 'تلات ليالي · ٠ ساعات' : '3 nights · 0 hours'} />
      <Sfx src="drone" vol={0.4} />
    </>
  ),
  'c2-10': (c) => (
    <>
      <BedroomHum glass={0} dark={0.4}>
        <Actor who="hum" x={900} y={1030} size={760} turn={0} talk={0} expression="angry" pose="hips" light={warm} />
      </BedroomHum>
      <Bubble at={Math.round(c.d * 0.35)} x={1450} y={420} w={420} sfx="bubble">
        <div style={{background: C.orange, color: C.paper, border: `6px solid ${C.ink}`, borderRadius: 22, fontFamily: F.en, fontWeight: 700, fontSize: 64, textAlign: 'center', padding: '6px 0 12px', ...textStyle(c.lang)}}>
          {c.lang === 'ar' ? 'اشترك' : 'Subscribe'}
        </div>
      </Bubble>
    </>
  ),
  // ---------- chapter 3 ----------
  'c3-1': (c) => <><CityStreet tod="night" camX={300 + c.lf * 2} /><Sfx src="drone" vol={0.45} /></>,
  'c3-2': (c) => (
    <CityStreet tod="night" camX={600 + c.lf * 9}>
      <Actor who="hum" x={kf(c.lf, [[0, 700], [c.d, 1000]])} y={1050} size={640} turn={0.8} walk={c.lf / 9} expression="worried" light={night} />
    </CityStreet>
  ),
  'c3-3': (c) => (
    <>
      <CityStreet tod="night" camX={600 + c.d * 9}>
        <Actor who="hum" x={1100} y={1050} size={640} turn={kf(c.lf, [[0, 0.8], [20, -0.8]])} expression="scared" light={night} />
        <div style={{position: 'absolute', left: kf(c.lf, [[0, -300], [c.d, -80]]), top: 360, opacity: 0.85}}><Hourkeeper height={680} walk={c.lf / 34} /></div>
      </CityStreet>
      <Sfx src="step" every={18} times={Math.ceil(c.d / 18)} vol={0.6} />
    </>
  ),
  'c3-4': (c) => (
    <>
      <Push z0={1.55} z1={1.6} ox={1100} oy={600}>
        <CityStreet tod="night" camX={600 + 9 * 200}>
          <Actor who="hum" x={1100} y={1050} size={640} turn={-0.6} talk={c.T('hum')} expression="scared" light={night} />
        </CityStreet>
      </Push>
      <Sfx src="heartbeat" vol={0.8} /><Sfx src="heartbeat" at={27} vol={0.8} />
    </>
  ),
  'c3-5': (c) => (
    <>
      <Push z0={1} z1={1.12} ox={900} oy={500}>
        <CityStreet tod="night" camX={4000}>
          <div style={{position: 'absolute', left: 620, top: kf(c.lf, [[0, 40], [c.d, 0]])}}><Hourkeeper height={1050} walk={c.lf / 34} /></div>
        </CityStreet>
      </Push>
      <Sfx src="step" every={17} times={Math.ceil(c.d / 17)} vol={0.8} />
    </>
  ),
  'c3-6': (c) => (
    <>
      <Bakery>
        <div style={{position: 'absolute', left: kf(c.lf, [[0, -200], [c.d * 0.7, 520]]), top: -320}}><Hourkeeper height={1400} walk={c.lf < c.d * 0.7 ? c.lf / 34 : undefined} /></div>
        <Actor who="hum" x={1400} y={1000} size={520} turn={-0.7} expression="scared" look={{x: -0.8, y: -0.6}} light={night} />
        <CartsOverlay />
      </Bakery>
      <Sfx src="step" every={17} times={Math.ceil((c.d * 0.7) / 17)} vol={0.9} />
    </>
  ),
  'c3-7': (c) => (
    <>
      <Bakery>
        <div style={{position: 'absolute', left: kf(c.lf, [[0, 520], [c.d * 0.55, 520], [c.d, 2100]]), top: -320}}>
          <Hourkeeper height={1400} counting={c.lf < c.d * 0.55} walk={c.lf > c.d * 0.55 ? c.lf / 34 : undefined} />
        </div>
        <Actor who="hum" x={1400} y={1000} size={520} turn={-0.7} expression="scared" look={{x: -0.6, y: -1}} light={night} />
        <CartsOverlay />
      </Bakery>
      <Sfx src="heartbeat" vol={0.6} /><Sfx src="step" at={Math.round(c.d * 0.55)} every={17} times={6} vol={0.7} />
    </>
  ),
  'c3-8': (c) => (
    <Bakery inside>
      <Actor who="sara" x={1200} y={1000} size={640} turn={-0.6} talk={c.T('sara')} expression="surprised" pose="handsUp" light={warm} />
      <Actor who="hum" x={kf(c.lf, [[0, -100], [25, 640]])} y={1020} size={640} walk={c.lf < 25 ? c.lf / 10 : undefined} turn={0.6} expression="angry" light={warm} />
    </Bakery>
  ),
  'c3-9': (c) => <Push z0={1.2} z1={1.3} ox={700} oy={560}><Bakery inside>
    <Actor who="sara" x={1200} y={1000} size={640} turn={-0.6} expression="sad" light={warm} />
    <Actor who="hum" x={640} y={1020} size={640} turn={0.7} talk={c.T('hum')} expression="angry" pose="point" light={warm} /></Bakery></Push>,
  'c3-10': (c) => <Push z0={1.25} z1={1.35} ox={1200} oy={540}><Bakery inside>
    <Actor who="sara" x={1200} y={1000} size={640} turn={-0.5} talk={c.T('sara')} expression={c.lf > c.d * 0.7 ? 'angry' : 'sad'} pose="shrug" light={warm} />
    <Actor who="hum" x={640} y={1020} size={640} turn={0.7} expression="sad" light={warm} /></Bakery></Push>,
  'c3-11': (c) => <><Push z0={1.3} z1={1.5} ox={700} oy={520}><Bakery inside>
    <Actor who="sara" x={1200} y={1000} size={640} turn={-0.6} expression="scared" light={warm} />
    <Actor who="hum" x={640} y={1020} size={640} turn={0.7} talk={c.T('hum')} expression="worried" light={warm} /></Bakery></Push><Sfx src="drone" vol={0.35} /></>,
  'c3-12': (c) => <><Push z0={2.0} z1={2.3} ox={980} oy={280}><Bakery inside clock="3:31" /></Push><Sfx src="tick" every={30} times={Math.ceil(c.d / 30)} vol={0.7} /></>,
  'c3-13': (c) => <Push z0={1.4} z1={1.5} ox={1200} oy={500}><Bakery inside>
    <Actor who="sara" x={1200} y={1000} size={640} turn={-0.4} talk={c.T('sara')} expression="angry" light={warm} />
    <Actor who="hum" x={640} y={1020} size={640} turn={0.7} expression="worried" light={warm} /></Bakery></Push>,
  // ---------- chapter 4 ----------
  'c4-1': (c) => (
    <>
      <GlassWall levels={FULL} labels={NAMES} warn={4}>
        <Actor who="sara" x={780} y={1080} size={560} turn={0.3} expression="sleepy" light={night} />
        <Actor who="hum" x={1180} y={1080} size={560} turn={-0.2} expression="worried" look={{x: 0, y: -1}} light={night} />
      </GlassWall>
      <ClockCard time="3:46" sub="a.m." />
      <Sfx src="tick" every={30} times={Math.ceil(c.d / 30)} vol={0.5} />
    </>
  ),
  'c4-2': (c) => (
    <Push z0={1.3} z1={1.5} ox={1180} oy={620}>
      <GlassWall levels={FULL} labels={NAMES}>
        <Actor who="sara" x={780} y={1080} size={560} turn={0.5} expression="sleepy" light={night} />
        <Actor who="hum" x={1180} y={1080} size={560} turn={-0.1} expression={c.lf > c.d * 0.65 ? 'aha' : 'thinking'} look={{x: 0, y: -1}} light={night} />
      </GlassWall>
    </Push>
  ),
  'c4-3': (c) => <Push z0={1.25} z1={1.3} ox={1000} oy={620}><GlassWall levels={FULL} labels={NAMES}>
    <Actor who="sara" x={780} y={1080} size={560} turn={0.5} expression="surprised" light={night} />
    <Actor who="hum" x={1180} y={1080} size={560} turn={-0.6} talk={c.T('hum')} expression="aha" pose="point" light={night} /></GlassWall></Push>,
  'c4-4': (c) => <Push z0={1.25} z1={1.3} ox={900} oy={620}><GlassWall levels={FULL} labels={NAMES}>
    <Actor who="sara" x={780} y={1080} size={560} turn={0.6} talk={c.T('sara')} expression="sly" pose="shrug" light={night} />
    <Actor who="hum" x={1180} y={1080} size={560} turn={-0.6} expression="happy" light={night} /></GlassWall></Push>,
  'c4-5': (c) => <Push z0={1.25} z1={1.35} ox={1100} oy={620}><GlassWall levels={FULL} labels={NAMES}>
    <Actor who="sara" x={780} y={1080} size={560} turn={0.6} expression="surprised" light={night} />
    <Actor who="hum" x={1180} y={1080} size={560} turn={-0.4} talk={c.T('hum')} expression="proud" pose="hips" light={night} /></GlassWall></Push>,
  'c4-6': (c) => <GlassWall levels={FULL} labels={NAMES} highlight={Math.min(3, Math.floor((c.lf / c.d) * 4.2))} dark={0.3} />,
  'c4-7': (c) => (
    <GlassWall levels={FULL} labels={NAMES} dark={0.5}>
      <Write at={8} x={960} y={690} text="12 + 9 + 8 + 7 = 36" size={110} color={C.paper} />
      <Write at={Math.round(c.d * 0.45)} x={960} y={830} text="36 ÷ 6 = 6" size={120} color={C.cobalt} />
    </GlassWall>
  ),
  'c4-8': (c) => <Push z0={1.4} z1={1.5} ox={780} oy={600}><GlassWall levels={FULL} labels={NAMES}>
    <Actor who="sara" x={780} y={1080} size={560} turn={0.6} talk={c.T('sara')} expression="worried" light={night} />
    <Actor who="hum" x={1180} y={1080} size={560} turn={-0.5} expression="worried" pose="handsUp" light={night} /></GlassWall></Push>,
  'c4-9': (c) => {
    const p = Math.min(1, c.lf / c.d);
    const lv = FULL.map((v, i) => (i < 4 ? v + (SIX - v) * p : i === 4 ? SIX * p : SIX * p * 0.85));
    return <><GlassWall levels={lv} labels={NAMES} dark={0.4}>
      <Actor who="hum" x={960} y={1080} size={560} turn={0} expression="worried" look={{x: 0, y: -1}} light={night} />
    </GlassWall><Sfx src="sand" vol={0.5} /><Sfx src="sand" at={60} vol={0.5} /></>;
  },
  'c4-10': (c) => <><GlassWall levels={[SIX, SIX, SIX, SIX, SIX, SIX * 0.88]} labels={NAMES} highlight={4} glow={0.4} /><ClockCard time="3:57" sub="a.m." /></>,
  'c4-11': (c) => (
    <>
      <CityStreet tod="night" camX={935} hero={{x: 700, h: 700, floor: 0, col: 1, level: 1}}>
        <div style={{position: 'absolute', left: kf(c.lf, [[0, 1300], [c.d, 980]]), top: 300}}><Hourkeeper height={760} walk={c.lf / 34} /></div>
      </CityStreet>
      <Sfx src="step" every={17} times={Math.ceil(c.d / 17)} vol={0.9} />
    </>
  ),
  'c4-12': (c) => {
    const sp = kf(c.lf, [[c.d * 0.3, 0], [c.d * 0.6, 1]]);
    return <><GlassWall levels={[SIX, SIX, SIX, SIX, SIX, SIX * (0.88 + 0.11 * (1 - sp)) + 0.0 * sp]} hoursText={[undefined, undefined, undefined, undefined, undefined, sp > 0.5 ? '5:59' : undefined]} labels={NAMES} warn={5} spill={sp}>
      <Actor who="hum" x={1300} y={1080} size={560} turn={0.5} expression={sp > 0.4 ? 'panic' : 'worried'} pose={sp > 0.4 ? 'handsUp' : 'idle'} light={night} />
    </GlassWall><Sfx src="sand" at={Math.round(c.d * 0.3)} vol={0.6} /></>;
  },
  'c4-13': (c) => <><Push z0={1.6} z1={1.7} ox={1300} oy={560}><GlassWall levels={[SIX, SIX, SIX, SIX, SIX, 0.4986]} hoursText={['', '', '', '', '', '5:59']} labels={NAMES} warn={5} spill={1}>
    <Actor who="hum" x={1300} y={1080} size={560} turn={0.3} talk={c.T('hum')} expression="panic" pose="handsUp" light={night} /></GlassWall></Push><Sfx src="heartbeat" vol={0.8} /><Sfx src="heartbeat" at={25} vol={0.8} /></>,
  'c4-14': () => <Push z0={1.6} z1={2.1} ox={1540} oy={420}><GlassWall levels={[SIX, SIX, SIX, SIX, SIX, 0.4986]} hoursText={['', '', '', '', '', '5:59']} labels={NAMES} warn={5} spill={1} dark={0.55} /></Push>,
  'c4-15': (c) => <><DoorClose handle={kf(c.lf, [[c.d * 0.2, 0], [c.d, 1]])} shadow={0.8} /><Sfx src="creak" at={Math.round(c.d * 0.2)} vol={0.8} /><Sfx src="heartbeat" every={22} times={Math.ceil(c.d / 22) + 2} vol={0.8} /></>,
  // ---------- chapter 5 ----------
  'c5-1': (c) => (
    <>
      <BedroomHum glass={0.4986} glassWarn dark={0.68} lampOn={false}>
        <div style={{position: 'absolute', left: kf(c.lf, [[0, -100], [c.d, 150]]), top: -220}}><Hourkeeper height={1350} walk={c.lf / 40} /></div>
      </BedroomHum>
      <Sfx src="drone" vol={0.6} /><Sfx src="step" every={26} times={Math.ceil(c.d / 26)} vol={0.8} />
    </>
  ),
  'c5-2': (c) => (
    <GlassWall levels={[SIX, SIX, SIX, SIX, SIX, 0.4986]} hoursText={['6 h', '6 h', '6 h', '6 h', '6 h', '5:59']} labels={NAMES} highlight={Math.min(4, Math.floor((c.lf / c.d) * 5))} dark={0.6}>
      <div style={{position: 'absolute', left: -140, top: -260, opacity: 0.9}}><Hourkeeper height={1400} counting /></div>
      <Sfx src="tick" every={Math.max(8, Math.round(c.d / 5))} times={5} vol={0.8} />
    </GlassWall>
  ),
  'c5-3': (c) => (
    <>
      <BedroomHum glass={0.4986} glassWarn dark={0.68} lampOn={false}>
        <LyingHum expression="worried" alive={false} />
        <div style={{position: 'absolute', left: kf(c.lf, [[0, 700], [c.d, 980]]), top: -260}}><Hourkeeper height={1400} lean={6} /></div>
      </BedroomHum>
      <Sfx src="step" every={26} times={2} vol={0.8} />
    </>
  ),
  'c5-4': () => <Push z0={2.0} z1={2.15} ox={1360} oy={720}><BedroomHum glass={0.4986} glassWarn dark={0.6} lampOn={false}>
    <LyingHum expression="worried" /></BedroomHum></Push>,
  'c5-5': () => <Push z0={2.15} z1={2.3} ox={1360} oy={720}><BedroomHum glass={0.4986} glassWarn dark={0.62} lampOn={false}>
    <LyingHum expression="sad" /></BedroomHum></Push>,
  'c5-6': () => <Push z0={2.3} z1={2.0} ox={1360} oy={720}><BedroomHum glass={0.4986} dark={0.55} lampOn={false}>
    <LyingHum expression="sleepy" /></BedroomHum></Push>,
  'c5-7': (c) => <><Push z0={1.6} z1={1.9} ox={1640} oy={480}><BedroomHum glass={kf(c.lf, [[c.d * 0.4, 0.4986], [c.d * 0.55, 0.5]])} glassGlow={kf(c.lf, [[c.d * 0.5, 0], [c.d * 0.7, 1.2]])} falling={c.lf > c.d * 0.3 && c.lf < c.d * 0.6} dark={0.5} lampOn={false} /></Push>
    <Sfx src="pop_hi" at={Math.round(c.d * 0.55)} vol={0.6} /></>,
  'c5-8': (c) => (
    <>
      <CityStreet tod="sunset" camX={935 + c.lf * 1.5}>
        <div style={{position: 'absolute', left: kf(c.lf, [[0, 1000], [c.d, 1700]]), top: 330, transform: `scale(${kf(c.lf, [[0, 1], [c.d, 0.8]])})`, transformOrigin: '50% 100%'}}><Hourkeeper height={720} walk={c.lf / 34} /></div>
      </CityStreet>
      <Sfx src="step" every={20} times={Math.ceil(c.d / 20)} vol={0.4} />
    </>
  ),
  // ---------- chapter 6 ----------
  'c6-1': (c) => <ExamHall><Actor who="hum" x={960} y={1000} size={720} turn={0} expression="sleepy" light={{x: 0.7, strength: 1}} /></ExamHall>,
  'c6-2': (c) => (
    <ExamHall board={c.lf > c.d * 0.5 ? '?' : 'x² + 2x − 8 = 0'}>
      <Actor who="hum" x={960} y={1000} size={720} turn={0.1} expression="thinking" look={{x: 0.3, y: -0.8}} light={{x: 0.7, strength: 1}} />
    </ExamHall>
  ),
  'c6-3': (c) => (
    <ExamHall>
      <Actor who="hum" x={960} y={1000} size={720} turn={0} expression={c.lf > c.d * 0.5 ? 'laughing' : 'surprised'} light={{x: 0.7, strength: 1}} />
      <Stamp at={Math.round(c.d * 0.35)} x={1450} y={640} text={c.lang === 'ar' ? 'نجح +١' : 'PASSED +1'} size={96} />
    </ExamHall>
  ),
  'c6-4': (c) => <CityStreet tod="day" camX={1500 + c.lf * 4}><Actor who="sara" x={1150} y={1046} size={680} walk={c.lf / 16} turn={-0.5} talk={c.T('sara')} expression="sly" />
    <Actor who="hum" x={850} y={1050} size={640} walk={c.lf / 15} turn={0.5} expression="happy" /></CityStreet>,
  'c6-5': (c) => <CityStreet tod="day" camX={1500 + (c.lf + 200) * 4}><Actor who="sara" x={1150} y={1046} size={680} walk={c.lf / 16} turn={-0.5} expression="surprised" />
    <Actor who="hum" x={850} y={1050} size={640} walk={c.lf / 15} turn={0.6} talk={c.T('hum')} expression="sly" /></CityStreet>,
  'c6-6': (c) => <Push z0={1.2} z1={1.3} ox={1000} oy={600}><CityStreet tod="day" camX={2400}><Actor who="sara" x={1150} y={1046} size={680} turn={-0.6} talk={c.T('sara')} expression="laughing" />
    <Actor who="hum" x={850} y={1050} size={640} turn={0.6} expression="laughing" /></CityStreet></Push>,
  'c6-7': (c) => <GlassWall levels={[0.83, 0.75, 0.7, 0.62, 0.75, 0.75].map((v) => v * Math.min(1, 0.5 + c.lf / c.d))} labels={NAMES} glow={0.6} dark={0.45} />,
  'c6-8': (c) => (
    <AbsoluteFill style={{background: C.night}}>
      <Write at={6} x={960} y={360} text={c.lang === 'ar' ? 'المراهقين بحتاجوا' : 'Teenagers need'} size={84} color={C.paper} rtl={c.lang === 'ar'} />
      <Write at={22} x={960} y={540} text={c.lang === 'ar' ? '٨–١٠ ساعات' : '8–10 hours'} hi={c.lang === 'ar' ? '٨–١٠' : '8–10'} size={190} color={C.cobalt} rtl={c.lang === 'ar'} />
      <Write at={60} x={960} y={720} text={c.lang === 'ar' ? 'من النوم كل ليلة' : 'of sleep every night'} size={70} color={C.paper} rtl={c.lang === 'ar'} />
      <div style={{position: 'absolute', bottom: 60, width: '100%', textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 28, color: C.mist}}>American Academy of Sleep Medicine · CDC</div>
    </AbsoluteFill>
  ),
  'c6-9': (c) => (
    <Push z0={1.0} z1={1.08} ox={960} oy={500}>
      <BedroomHum glass={0.7} glassGlow={0.4} dark={0.3}>
        <Actor who="hum" x={960} y={1060} size={860} turn={0} talk={c.T('hum')} expression={c.lf > c.d * 0.6 ? 'sly' : 'happy'} pose={c.lf > c.d * 0.6 ? 'point' : 'idle'} light={warm} />
      </BedroomHum>
    </Push>
  ),
  'c6-10': (c) => (
    <>
      <CityStreet tod="night" camX={3000}>
        <div style={{position: 'absolute', left: 700, top: kf(c.lf, [[0, 300], [c.d, 120]]), transform: `scale(${kf(c.lf, [[0, 0.8], [c.d, 1.15]])})`, transformOrigin: '50% 100%'}}><Hourkeeper height={900} walk={c.lf / 34} /></div>
      </CityStreet>
      <Bubble at={Math.round(c.d * 0.1)} x={1450} y={300} w={440} sfx="bubble">
        <div style={{background: C.orange, color: C.paper, border: `6px solid ${C.ink}`, borderRadius: 22, fontFamily: F.en, fontWeight: 700, fontSize: 64, textAlign: 'center', padding: '6px 0 12px', ...textStyle(c.lang)}}>
          {c.lang === 'ar' ? 'اشترك' : 'Subscribe'}
        </div>
      </Bubble>
      <Sfx src="step" every={17} times={Math.ceil(c.d / 17)} vol={0.6} />
    </>
  ),
};

const NAME: Record<string, {en: string; ar: string; color: string}> = {
  hum: {en: 'Hum', ar: 'حم', color: '#FF8A1F'}, sara: {en: 'Sara', ar: 'سارة', color: '#8FD3EA'},
  dad: {en: 'Dad', ar: 'بابا', color: '#F2B33D'}, mom: {en: 'Mom', ar: 'ماما', color: '#E89A8C'},
};

export const HourkeeperEpisode: React.FC<{manifest?: Manifest; lang?: Lang; captions?: boolean}> = ({manifest = EP001, lang = 'en', captions}) => {
  const {lines, totalFrames} = hourkeeperTimeline(manifest);
  const fr = (ms: number) => Math.round((ms / 1000) * FPS);
  const voiced = lines.every((l) => l.line.audio);
  const showCaps = captions ?? !voiced;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {lines.map((l, i) => {
        const from = i === 0 ? 0 : fr(l.startMs);
        const next = i < lines.length - 1 ? fr(lines[i + 1].startMs) : totalFrames;
        const d = next - from;
        const lineStartInShot = fr(l.startMs) - from;
        const track = lang === 'ar' ? l.line.ar : l.line;
        const words = lang === 'ar' ? l.line.ar?.words ?? null : l.words;
        const speaker = l.line.speaker ?? 'narrator';
        const shot = SHOTS[l.line.id];
        return (
          <Sequence key={l.line.id} from={from} durationInFrames={d}>
            <ShotFrame shot={shot} d={d} speaker={speaker} words={words} lineStart={lineStartInShot} lang={lang} />
            {track?.audio && <Sequence from={lineStartInShot} layout="none"><Audio src={staticFile(track.audio.file)} /></Sequence>}
            {showCaps && words && (
              <Sequence from={lineStartInShot} layout="none">
                <AbsoluteFill>
                  {NAME[speaker] && <div style={{position: 'absolute', bottom: 150, width: '100%', textAlign: 'center', fontFamily: F.en, fontWeight: 700, fontSize: 34, color: NAME[speaker].color, ...textStyle(lang)}}>
                    {lang === 'ar' ? NAME[speaker].ar : NAME[speaker].en}</div>}
                  <Subtitles words={words} lang={lang} />
                </AbsoluteFill>
              </Sequence>
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const ShotFrame: React.FC<{shot?: Shot; d: number; speaker: string; words: {text: string; startMs: number; endMs: number}[] | null; lineStart: number; lang: Lang}> = ({shot, d, speaker, words, lineStart, lang}) => {
  const lf = useCurrentFrame();
  const ms = ((lf - lineStart) / FPS) * 1000;
  const T = (who: string) => (who === speaker ? talkFrom(words, ms, lf) : 0);
  return <AbsoluteFill>{shot ? shot({lf, d, T, lang}) : <AbsoluteFill style={{background: C.night}} />}</AbsoluteFill>;
};

export const hourkeeperFrames = (m: Manifest = EP001) => hourkeeperTimeline(m).totalFrames;
// keep tree-shakers honest
export const _unused = {at, homeFamily, X_HOME};
export type {TOD};

import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {C, F} from './brand';
import {Toon} from './cast/Toon';
import type {Expression, Pose} from './cast/types';
import {CityStreet} from './sets/City';
import {HomeRoom} from './sets/Home';
import type {TOD} from './sets/light';

// Test: Hum talking with his family at home, then walking the street with Dad — walk cycles, head turns (2.5D),
// talking mouths, laughs, looking around, a camera that pans/pushes with parallax, and time-of-day light.
// No voice yet: mouths are driven by "speaking" windows; in episodes `talk` comes from the line's word timings.

export const LIFE_SCENE = 300;
export const LIFE_TEST_FRAMES = LIFE_SCENE * 2;

const ease = Easing.bezier(0.45, 0, 0.25, 1);
/** keyframes: [[frame, value], …] → eased value */
const kf = (f: number, keys: [number, number][]) =>
  interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** step through states: [[frame, state], …] */
const at = <T,>(f: number, keys: [number, T][]): T => keys.reduce((v, k) => (f >= k[0] ? k[1] : v), keys[0][1]);
/** mouth openness while speaking in [a, b] */
const speak = (f: number, a: number, b: number) =>
  f >= a && f <= b ? Math.abs(Math.sin(f * 0.62)) * (0.55 + 0.45 * Math.sin(f * 0.21 + 1.3)) : 0;

/** A character standing with its feet at (x, y) on screen; `size` = svg height (true family sizes). */
const Actor: React.FC<{who: string; x: number; y: number; size: number; expression?: Expression; pose?: Pose; turn?: number; tilt?: number;
  walk?: number; talk?: number; look?: {x: number; y: number}; light?: {x?: number; strength?: number; rim?: string}; night?: boolean}> = ({x, y, size, night, ...p}) => (
  <div style={{position: 'absolute', left: x - (size * 400) / 520 / 2, top: y - (size * 505) / 520, filter: night ? 'brightness(.8) saturate(.9)' : undefined}}>
    <Toon {...p} relative height={size} />
  </div>
);

const Caption: React.FC<{who: string; text: string}> = ({who, text}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 46, display: 'flex', justifyContent: 'center'}}>
    <div style={{background: 'rgba(18,60,68,.86)', borderRadius: 16, padding: '6px 26px 10px', fontFamily: F.en, fontWeight: 600, fontSize: 40, color: C.paper}}>
      <span style={{color: C.cobalt}}>{who}: </span>{text}
    </div>
  </div>
);
const Lines: React.FC<{f: number; lines: [number, number, string, string][]}> = ({f, lines}) => {
  const l = lines.find(([a, b]) => f >= a && f <= b + 10);
  return l ? <Caption who={l[2]} text={l[3]} /> : null;
};

/** Camera: zoom around a focus point (screen coords). */
const Cam: React.FC<{zoom: number; fx: number; fy: number; children: React.ReactNode}> = ({zoom, fx, fy, children}) => (
  <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${fx}px ${fy}px`}}>{children}</AbsoluteFill>
);

export const HomeTest: React.FC<{tod?: TOD}> = ({tod = 'sunset'}) => {
  const f = useCurrentFrame();
  const camX = kf(f, [[0, -90], [120, 0], [300, 60]]);
  const zoom = kf(f, [[0, 1], [240, 1.04], [262, 1.42], [300, 1.48]]);
  const humX = kf(f, [[0, -260], [78, 900]]);
  const walking = f < 78;
  const humTurn = at(f, [[0, 0.75], [78, 0], [138, -0.8], [196, 0.8], [252, 0.15]]);
  const humTurnS = kf(f, [[76, 0.75], [86, 0], [136, 0], [146, -0.8], [194, -0.8], [204, 0.8], [250, 0.8], [262, 0.15]]);
  const humExpr = at<Expression>(f, [[0, 'happy'], [80, 'proud'], [150, 'surprised'], [175, 'worried'], [200, 'angry'], [228, 'laughing'], [262, 'happy']]);
  const humPose = at<Pose>(f, [[0, 'idle'], [82, 'hips'], [140, 'idle'], [228, 'idle']]);
  const lightHome = {x: -0.55, strength: 1};
  return (
    <HomeRoom tod={tod} camX={camX}>
      <Cam zoom={zoom} fx={900 - camX} fy={560}>
        {/* back of the room: Mom by the sofa (moves less with the camera = depth) */}
        <Actor who="mom" x={1240 - camX * 0.75} y={800} size={520} light={lightHome}
          turn={f < 90 ? kf(f, [[0, -0.2], [60, -0.6]]) : f < 196 ? -0.3 : 0.1} tilt={f > 196 && f < 250 ? -4 : 0}
          expression={at<Expression>(f, [[0, 'neutral'], [100, 'happy'], [200, 'sly'], [230, 'laughing'], [262, 'happy']])} />
        <Actor who="sara" x={560 - camX} y={1000} size={690} light={lightHome}
          turn={kf(f, [[0, 0], [40, 0.7]])} pose={at<Pose>(f, [[0, 'idle'], [140, 'shrug'], [196, 'idle']])}
          expression={at<Expression>(f, [[0, 'neutral'], [86, 'sly'], [196, 'laughing'], [262, 'sly']])} talk={speak(f, 142, 192)} />
        <Actor who="dad" x={1520 - camX} y={1040} size={760} light={lightHome}
          turn={kf(f, [[0, 0], [50, -0.7]])} pose={at<Pose>(f, [[0, 'idle'], [200, 'idle']])}
          expression={at<Expression>(f, [[0, 'neutral'], [90, 'happy'], [198, 'laughing'], [262, 'happy']])} talk={speak(f, 202, 226) * 0.6} />
        <Actor who="hum" x={humX - camX} y={1050} size={700} light={lightHome}
          walk={walking ? f / 16 : undefined} turn={walking ? humTurn : humTurnS} pose={humPose} expression={humExpr}
          talk={speak(f, 88, 134) + speak(f, 264, 296)} />
      </Cam>
      <Lines f={f} lines={[[88, 134, 'Hum', 'Guess who’s the new class captain!'], [142, 192, 'Sara', 'Who voted for you? Your cap?'], [202, 226, 'Dad', 'Ha! She got you.'], [264, 296, 'Hum', '…Okay. That was good.']]} />
    </HomeRoom>
  );
};

export const StreetTest: React.FC<{tod?: TOD}> = ({tod = 'night'}) => {
  const f = useCurrentFrame();
  const humX = kf(f, [[0, 0], [170, 1250]]);
  const walking = f < 170;
  const camX = humX + 260 + kf(f, [[170, 0], [300, 40]]);
  const zoom = kf(f, [[0, 1], [170, 1], [300, 1.12]]);
  const night = tod === 'night';
  const lamp = {x: 0.7, strength: night ? 0.8 : 1, rim: night ? '#FFD27A' : tod === 'sunset' ? '#FFB070' : undefined};
  return (
    <CityStreet tod={tod} camX={camX}>
      <Cam zoom={zoom} fx={960} fy={700}>
        <Actor who="dad" x={humX + 330 - camX + 960} y={1046} size={780} night={night} light={lamp}
          walk={walking ? f / 18 + 0.3 : undefined} turn={walking ? 0.75 : kf(f, [[170, 0.75], [182, -0.5]])}
          pose={at<Pose>(f, [[0, 'idle'], [238, 'point']])}
          expression={at<Expression>(f, [[0, 'happy'], [238, 'proud']])} talk={speak(f, 30, 92) + speak(f, 242, 296)} />
        <Actor who="hum" x={humX - camX + 960} y={1050} size={700} night={night} light={lamp}
          walk={walking ? f / 15 : undefined}
          turn={walking ? kf(f, [[0, 0.75], [100, 0.75], [112, 0.3]]) : kf(f, [[170, 0.3], [182, 0.85]])}
          look={f > 100 && f < 175 ? {x: 0.3, y: -1} : f > 240 ? {x: 0.6, y: -0.9} : undefined}
          tilt={f > 100 && f < 175 ? -9 : 0}
          expression={at<Expression>(f, [[0, 'happy'], [104, 'surprised'], [178, 'thinking'], [250, 'aha']])}
          talk={speak(f, 184, 232)} />
      </Cam>
      <Lines f={f} lines={[[30, 92, 'Dad', 'Every building here has a story.'], [184, 232, 'Hum', 'So which one is ours?'], [242, 296, 'Dad', 'The one with the lights still on.']]} />
    </CityStreet>
  );
};

/** Both scenes back to back: home at sunset, then the street at night. */
export const LifeTest: React.FC<{home?: TOD; street?: TOD}> = ({home = 'sunset', street = 'night'}) => (
  <AbsoluteFill>
    <Sequence durationInFrames={LIFE_SCENE}><HomeTest tod={home} /></Sequence>
    <Sequence from={LIFE_SCENE} durationInFrames={LIFE_SCENE}><StreetTest tod={street} /></Sequence>
  </AbsoluteFill>
);

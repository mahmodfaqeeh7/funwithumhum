import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C, F} from './brand';
import {Bubble} from './board/bubble';
import {BoardSurface, camAt, Pop, Stamp, Write, Arrow} from './board/kit';
import {Intro} from './components/Intro';
import {Toon} from './cast/Toon';
import {Blocky} from './cast/Blocky';
import {INTRO_FRAMES} from './lib/manifest';

export const BUILD_TEST_FRAMES = 300;

/** 10-s smoke test of the whole engine: intro → an endless-board beat with Humhum (A), a Bubble reveal, a stamp, then style B. */
const BoardBeat: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, [{at: 0, x: 0, y: 0}, {at: 60, x: -700, y: 0}, {at: 110, x: -560, y: 40, s: 0.62}]);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam.s}) translate(${cam.x}px, ${cam.y}px)`, transformOrigin: '50% 50%'}}>
        <BoardSurface />
        <Pop at={0} x={520} y={600}><Toon who="humhum" expression={f < 40 ? 'neutral' : 'worried'} pose={f < 40 ? 'idle' : 'chin'} height={760} /></Pop>
        <Write at={8} x={1300} y={300} text="In this town… nobody laughs." hi="laughs." size={86} />
        <Bubble at={40} x={1350} y={640} w={420}>
          <div style={{background: C.paper, border: `8px solid ${C.ink}`, borderRadius: 26, padding: '18px 10px', textAlign: 'center', fontFamily: F.en, fontWeight: 700, fontSize: 64, color: C.orange, lineHeight: 1}}>
            NO<br />LAUGHING
          </div>
        </Bubble>
        <Arrow at={70} from={[1600, 520]} to={[2050, 700]} color={C.cobalt} />
        <Pop at={66} x={2300} y={640}><Blocky who="humhum" expression="panic" pose="handsUp" height={700} /></Pop>
        <Stamp at={96} x={2300} y={180} text="RULE #1" />
        <Write at={116} x={2300} y={1180} text="style A → style B" size={70} color={C.cobalt} />
      </div>
      <div style={{position: 'absolute', right: 40, bottom: 30, fontFamily: F.body, fontWeight: 800, fontSize: 26, color: C.mist}}>build test · Humhum family</div>
    </AbsoluteFill>
  );
};

export const BuildTest: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <Sequence durationInFrames={INTRO_FRAMES}><Intro /></Sequence>
    <Sequence from={INTRO_FRAMES}><BoardBeat /></Sequence>
  </AbsoluteFill>
);

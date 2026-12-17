// Short 001 — «In this town… lies turn the lights off» (skills: humhum-short, humhum-board, humhum-script)
// Vertical 1080×1920 window onto the 1920×1080 sets (CityStreet, HomeRoom). Timing comes from the English voice;
// the Arabic render plays the Arabic clips at the same moments. Mouths follow the word timings of the line.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, F, Lang, textStyle} from '../brand';
import {Toon} from '../cast/Toon';
import type {Expression, Pose} from '../cast/types';
import {Subtitles} from '../components/Subtitles';
import {fr, soloTimeline} from '../board/solo';
import type {Manifest} from '../lib/manifest';
import {CityStreet} from '../sets/City';
import {HomeRoom} from '../sets/Home';
import {at, flicker, kf, lookTurn, talkFrom} from './story';
import manifestJson from '../../episodes/solo-001-lights/manifest.json';

export const SOLO001 = manifestJson as unknown as Manifest;
const S0 = 1920 / 1080; // zoom that fills the vertical frame
type Cam = [number, number, number, number]; // frame, fx, fy, zoom

/** Smooth camera through keys; clamps so the edges of the 1920×1080 world never show. */
const camAt = (f: number, keys: Cam[]) => {
  const z = Math.max(S0, kf(f, keys.map((k) => [k[0], k[3]])));
  const fx = Math.min(1920 - 540 / z, Math.max(540 / z, kf(f, keys.map((k) => [k[0], k[1]]))));
  const fy = Math.min(1080 - 960 / z, Math.max(960 / z, kf(f, keys.map((k) => [k[0], k[2]]))));
  return {fx, fy, z};
};

const Actor: React.FC<{who: string; x: number; y: number; size: number; expression?: Expression; pose?: Pose; turn?: number; talk?: number;
  look?: {x: number; y: number}; tilt?: number; light?: {x?: number; strength?: number; rim?: string}}> = ({x, y, size, ...p}) => (
  <div style={{position: 'absolute', left: x - (size * 400) / 520 / 2, top: y - (size * 505) / 520}}>
    <Toon {...p} extras={p.who === 'hum'} relative height={size} />
  </div>
);

const NAME: Record<string, {en: string; ar: string; color: string}> = {
  hum: {en: 'Hum', ar: 'حم', color: '#FF8A1F'}, sara: {en: 'Sara', ar: 'سارة', color: '#8FD3EA'},
  dad: {en: 'Dad', ar: 'بابا', color: '#F2B33D'}, mom: {en: 'Mom', ar: 'ماما', color: '#E89A8C'},
};
// where everyone stands in the living room (world x), lamp at x≈1430
const POS = {mom: 640, dad: 880, hum: 1160, sara: 1420} as const;
type Who = keyof typeof POS;
const LAMP_X = 1430;

export const LightsShort: React.FC<{manifest?: Manifest; lang?: Lang}> = ({manifest = SOLO001, lang = 'en'}) => {
  const f = useCurrentFrame();
  const {lines, totalFrames: END} = soloTimeline(manifest);
  const st = lines.map((l) => fr(l.startMs));
  const du = lines.map((l) => fr(l.dur));
  const K = (i: number, frac = 0) => st[i] + Math.round(du[i] * frac);
  const cur = Math.max(0, st.reduce((c, s, i) => (f >= s ? i : c), 0));
  const line = lines[cur];
  const msIn = ((f - st[cur]) / 30) * 1000;
  const words = lang === 'en' ? line.words : line.line.ar?.words ?? null;
  const speaker = line.line.speaker ?? 'narrator';
  const talk = (w: string) => (w === speaker ? talkFrom(words, msIn, f) : 0);

  const street = f < st[2] || f >= st[12];

  // ---------- light levels ----------
  const lamp = (() => {
    if (f < K(3, 0.15)) return 1;
    if (f < K(6, 0.05)) {
      const hard = f >= st[5] ? 1 : f >= st[4] ? 0.6 : 0.4; // the lies make it worse
      return 1 - hard * (1 - flicker(f, 3)) * 0.95;
    }
    if (f < K(9, 0.35)) return 0;
    if (f < K(10, 0.45)) return kf(f, [[K(9, 0.35), 0.2], [K(9, 0.35) + 6, 1.2]]);
    if (f < K(11, 0.55)) return kf(f, [[K(10, 0.45), 1.2], [K(10, 0.45) + 6, 1.45]]);
    return kf(f, [[K(11, 0.55), 1.45], [K(11, 0.55) + 6, 1.9]]);
  })();
  const windowLevel = f < st[2]
    ? 0.25 + 0.75 * flicker(f, 7)
    : kf(f, [[st[12], 1.9], [END - 14, 1.9], [END - 2, 0.25 + 0.75 * flicker(0, 7)]]);

  // ---------- cameras ----------
  const streetCam: Cam[] = [[0, 960, 540, S0], [st[1], 960, 540, S0], [K(1, 0.75), 901, 290, 3.4], [st[2], 901, 290, 3.6],
    [st[12], 901, 290, 3.6], [K(12, 0.85), 960, 540, S0], [END, 960, 540, S0]];
  const homeCam: Cam[] = [
    [st[2], 1020, 600, S0], [st[3], 1040, 600, S0], [st[4], 1040, 600, S0], [st[4] + 14, 1290, 600, S0],
    [st[5], 1290, 600, S0], [st[5] + 10, 1220, 560, 2.05], [st[6], 1220, 560, 2.05], [st[6] + 8, 1100, 560, S0],
    [st[7], 1100, 560, S0], [st[7] + 14, 720, 560, S0], [st[8], 720, 560, S0], [st[8] + 14, 1170, 470, 2.15],
    [st[9], 1170, 470, 2.15], [st[9] + 12, 1280, 560, S0], [st[10], 1280, 560, S0], [st[10] + 8, 1340, 560, 1.9],
    [st[11], 1340, 560, 1.9], [st[11] + 14, 1020, 560, S0], [st[12], 1020, 560, S0]];
  const cam = camAt(f, street ? streetCam : homeCam);

  // ---------- who looks at whom ----------
  const addressee: Record<number, Who | 'lamp' | 'front'> = {2: 'hum', 3: 'dad', 4: 'hum', 5: 'dad', 6: 'lamp', 7: 'hum', 8: 'hum', 9: 'front', 10: 'hum', 11: 'hum'};
  const targetX = (who: Who, i: number) => {
    const sp = (lines[i]?.line.speaker ?? 'narrator') as Who | 'narrator';
    const ad = addressee[i];
    const xOf = (k: Who | 'lamp' | 'front') => (k === 'lamp' ? LAMP_X : k === 'front' ? POS[who] : POS[k]);
    if (sp === who) return xOf(ad ?? 'front');
    if (sp === 'narrator') return ad === 'hum' && who === 'hum' ? POS.hum : xOf(ad ?? 'hum');
    return POS[sp as Who];
  };
  const turnOf = (who: Who) => kf(f, lines.slice(2, 12).map((_, j) => [st[j + 2] + 6, lookTurn(POS[who], targetX(who, j + 2))] as [number, number]));

  const E = (who: Who): Expression => {
    const t: Record<Who, [number, Expression][]> = {
      hum: [[0, 'neutral'], [K(2, 0.6), 'worried'], [st[3], 'proud'], [st[4], 'worried'], [st[5], 'panic'], [st[6], 'scared'], [st[7], 'sad'],
        [st[8], 'thinking'], [K(8, 0.45), 'aha'], [st[9], 'happy'], [K(9, 0.55), 'sly'], [st[10], 'angry'], [K(10, 0.8), 'laughing'], [st[11], 'surprised'], [K(11, 0.6), 'laughing']],
      sara: [[0, 'neutral'], [st[3], 'sly'], [st[5], 'laughing'], [st[6], 'scared'], [st[8], 'worried'], [K(9, 0.7), 'laughing'], [st[10], 'sly'], [K(10, 0.6), 'happy'], [K(11, 0.6), 'laughing']],
      dad: [[0, 'neutral'], [st[3], 'thinking'], [st[5], 'sly'], [st[6], 'surprised'], [st[8], 'worried'], [K(9, 0.7), 'laughing'], [st[11], 'happy'], [K(11, 0.6), 'laughing']],
      mom: [[0, 'neutral'], [st[3], 'sly'], [st[6], 'surprised'], [st[7], 'worried'], [st[8], 'neutral'], [K(9, 0.7), 'laughing'], [st[10], 'happy'], [K(11, 0.6), 'laughing']],
    };
    return at(f, t[who]);
  };
  const P = (who: Who): Pose => {
    const t: Record<Who, [number, Pose][]> = {
      hum: [[0, 'idle'], [st[3], 'hips'], [st[4], 'idle'], [st[5], 'handsUp'], [st[6], 'idle'], [st[8], 'chin'], [K(8, 0.45), 'point'], [st[9], 'cheer'], [K(9, 0.4), 'shrug'], [st[10], 'idle']],
      sara: [[0, 'idle'], [st[4], 'point'], [st[5], 'idle'], [st[10], 'shrug'], [st[11], 'idle']],
      dad: [[0, 'idle'], [st[2], 'hips'], [st[3], 'idle'], [st[11], 'shrug'], [K(11, 0.6), 'idle']],
      mom: [[0, 'idle'], [st[3], 'hips'], [st[6], 'idle']],
    };
    return at(f, t[who]);
  };
  const lampLight = {x: 0.8, strength: 0.7 + Math.min(lamp, 1.5) * 0.3, rim: lamp > 0.3 ? '#FFD27A' : undefined};

  // ---------- render ----------
  const world = street ? (
    <CityStreet tod="night" camX={935} hero={{x: 700, h: 700, floor: 0, col: 1, level: windowLevel, litRatio: 0.32}}>
      <Actor who="hum" x={960} y={1010} size={560} turn={0.1} look={{x: 0.1, y: -1}} tilt={-8}
        expression={f < st[2] ? 'worried' : 'proud'} pose={f < st[2] ? 'idle' : 'hips'} light={{x: 0.6, strength: 0.8, rim: '#FFD27A'}} />
    </CityStreet>
  ) : (
    <HomeRoom tod="night" camX={(cam.fx - 960) * 0.3} lampLevel={lamp}>
      <Actor who="mom" x={POS.mom} y={870} size={540} turn={turnOf('mom')} expression={E('mom')} pose={P('mom')} talk={talk('mom')} light={lampLight} />
      <Actor who="dad" x={POS.dad} y={905} size={580} turn={turnOf('dad')} expression={E('dad')} pose={P('dad')} talk={talk('dad')} light={lampLight} />
      <Actor who="sara" x={POS.sara} y={905} size={580} turn={turnOf('sara')} expression={E('sara')} pose={P('sara')} talk={talk('sara')} light={lampLight} />
      <Actor who="hum" x={POS.hum} y={915} size={580} turn={turnOf('hum')} expression={E('hum')} pose={P('hum')} talk={talk('hum')} light={lampLight}
        look={E('hum') === 'aha' ? {x: 0.4, y: -0.8} : undefined} />
    </HomeRoom>
  );

  const label = NAME[speaker];
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0',
        transform: `translate(${540 - cam.fx * cam.z}px, ${960 - cam.fy * cam.z}px) scale(${cam.z})`}}>
        {world}
      </div>
      {/* caption band (top, clear of the YouTube UI at the bottom) */}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'linear-gradient(to bottom, rgba(10,30,38,.78) 0, rgba(10,30,38,.55) 470px, transparent 640px)'}} />
      {label && msIn < line.dur && (
        <div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', ...textStyle(lang), fontWeight: 700, fontSize: 44, color: label.color}}>
          {lang === 'ar' ? label.ar : label.en}
        </div>
      )}
      {/* voice + captions per line */}
      {lines.map((l) => {
        const track = lang === 'ar' ? l.line.ar : l.line;
        const w = lang === 'ar' ? l.line.ar?.words ?? null : l.words;
        return (
          <Sequence key={l.line.id} from={fr(l.startMs)} durationInFrames={fr(l.dur) + 8} layout="none">
            {track?.audio && <Audio src={staticFile(track.audio.file)} />}
            {w && (
              <div style={{position: 'absolute', top: 270, left: 40, width: 1000, height: 300}}>
                <Subtitles words={w} vertical lang={lang} />
              </div>
            )}
          </Sequence>
        );
      })}
      {/* SFX: the click into darkness, a pop for each truth */}
      <Sequence from={K(6, 0.02)} layout="none"><Audio src={staticFile('sfx/click.mp3')} volume={0.9} /></Sequence>
      {[K(9, 0.35), K(10, 0.45), K(11, 0.55)].map((t, i) => (
        <Sequence key={i} from={t} layout="none"><Audio src={staticFile(i === 2 ? 'sfx/bubble.mp3' : 'sfx/pop_hi.mp3')} volume={0.55} /></Sequence>
      ))}
      {/* frame 0 / loop hook */}
      {(f < 18 || f > END - 18) && (
        <div style={{position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', fontFamily: F.en, fontWeight: 700, fontSize: 64, color: C.paper,
          opacity: f < 18 ? 1 - f / 18 : (f - (END - 18)) / 18, textShadow: `0 5px 0 ${C.ink}`, ...textStyle(lang)}}>
          {lang === 'ar' ? 'الكذب بطفّي الضو 💡' : 'Lies turn the lights off 💡'}
        </div>
      )}
    </AbsoluteFill>
  );
};

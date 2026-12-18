// Standalone vertical Shorts (skills: humhum-short, humhum-board). Pattern from the first studio's Solo001/002:
// line start = previous end + 250 ms (72 ms/char estimate without audio) · camera on an endless board · captions at top 1300
// with a dark band 1150→1300 · nothing important in the bottom 340 px / right 160 px · loop: last frame = first frame.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Lang} from '../brand';
import {Subtitles} from '../components/Subtitles';
import type {Manifest} from '../lib/manifest';
import {BoardSurface, camAt, Stop} from './kit';

const FPS = 30;
const GAP_MS = 250, LEAD_MS = 150, TAIL_MS = 700;
export const SAFE = {bottom: 340, right: 160, captionsTop: 1300, bandFrom: 1150} as const;

type W = {text: string; startMs: number; endMs: number};
/** Line timeline from the English voice (or an estimate when there is no audio yet, for previews). */
export const soloTimeline = (m: Manifest) => {
  let t = LEAD_MS;
  const lines = m.scenes.flatMap((s) => s.lines).map((l) => {
    const dur = Math.max(l.audio?.durationMs ?? Math.round([...l.text].length * 72), l.ar?.audio?.durationMs ?? 0); // longer of EN/AR
    const words: W[] = l.words ?? (() => {
      const ws = l.text.split(/\s+/); const per = dur / ws.length;
      return ws.map((w, i) => ({text: w, startMs: Math.round(i * per), endMs: Math.round((i + 0.9) * per)}));
    })();
    const o = {line: l, startMs: t, dur, words};
    t += dur + GAP_MS;
    return o;
  });
  return {lines, totalFrames: Math.ceil(((t - GAP_MS + TAIL_MS) / 1000) * FPS)};
};
export const fr = (ms: number) => Math.round((ms / 1000) * FPS);

/** Frame for a standalone Short: camera over the board children + caption band + voice/captions for `lang`. */
export const SoloFrame: React.FC<{manifest: Manifest; stops: Stop[]; lang?: Lang; music?: string; anchor?: [number, number]; children: React.ReactNode}> = ({
  manifest, stops, lang = 'en', music, anchor = [470, 690], children,
}) => {
  const f = useCurrentFrame();
  const {lines, totalFrames: END} = soloTimeline(manifest);
  const cam = camAt(f, stops);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0',
        transform: `translate(${anchor[0]}px, ${anchor[1]}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
        <BoardSurface />
        {children}
      </div>
      <AbsoluteFill style={{pointerEvents: 'none', background: `linear-gradient(to bottom, transparent 0, transparent ${SAFE.bandFrom}px, ${C.night} ${SAFE.captionsTop}px, ${C.night} 100%)`}} />
      {lines.map((l) => {
        const track = lang === 'ar' ? l.line.ar : l.line;
        const words = lang === 'ar' ? track?.words ?? null : l.words;
        return (
          <Sequence key={l.line.id} from={fr(l.startMs)} durationInFrames={fr(l.dur) + 8} layout="none">
            {track?.audio && <Audio src={staticFile(track.audio.file)} />}
            {words && (
              <div style={{position: 'absolute', top: SAFE.captionsTop, left: 40, width: 1080 - 40 - SAFE.right, height: 260}}>
                <Subtitles words={words} vertical lang={lang} />
              </div>
            )}
          </Sequence>
        );
      })}
      {music && <Audio src={staticFile(`music/${music}.mp3`)} volume={(x) => interpolate(x, [0, 15, END - 20, END], [0, 0.1, 0.1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />}
    </AbsoluteFill>
  );
};

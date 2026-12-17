import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Lang, t2, Text2, textStyle} from '../brand';
import {Toon} from '../cast/Toon';
import {Backdrop} from '../components/Backdrop';
import {MusicBed} from '../components/MusicBed';
import {Subtitles} from '../components/Subtitles';
import {SceneVisual} from '../Episode';
import {lineOffsets, Manifest, Scene, sceneFrames, TRANSITION_FRAMES} from '../lib/manifest';
import type {ShortDef, ShortsFile} from './types';

export const CTA_FRAMES = 75;

/** Build a mini-manifest for a Short: each line becomes its own beat with its original visual. */
export const shortManifest = (m: Manifest, def: ShortDef): Manifest => {
  const lineIndex = new Map(m.scenes.flatMap((s) => s.lines.map((l) => [l.id, s] as const)));
  const scenes: Scene[] = def.lines.map((sl, i) => {
    if ('hook' in sl) {
      const words = sl.words ?? null;
      return {
        id: `S${def.n}-${i}`, version: 1, status: 'short', chapter: def.title,
        lines: [{id: sl.hook, text: sl.text, audio: sl.audio ?? null, words, ar: sl.ar ? {text: sl.ar.text, audio: sl.ar.audio ?? null, words: sl.ar.words ?? null} : undefined}],
        estSeconds: Math.max(3, sl.text.split(' ').length / 2.3),
        visual: {type: 'remotion', component: sl.visual?.component ?? 'MoodScene', props: sl.visual?.props ?? {text: t2(def.hookTitle)}},
        transition: 'fade', history: [],
      };
    }
    const src = lineIndex.get(sl.id);
    if (!src) throw new Error(`Short ${def.n}: unknown line ${sl.id}`);
    const line = src.lines.find((l) => l.id === sl.id)!;
    let audio = line.audio, words = line.words, trimStartMs = 0;
    if (sl.fromWord && words?.[sl.fromWord] && audio) {
      trimStartMs = Math.max(0, words[sl.fromWord].startMs - 60);
      words = words.slice(sl.fromWord).map((w) => ({...w, startMs: w.startMs - trimStartMs, endMs: w.endMs - trimStartMs}));
      audio = {...audio, durationMs: audio.durationMs - trimStartMs};
    }
    return {...src, id: `S${def.n}-${i}`, lines: [{...line, audio, words, trimStartMs}], estSeconds: src.estSeconds / src.lines.length, transition: 'fade'};
  });
  return {...m, scenes, introAfter: undefined, noIntro: true, chapterLess: true} as Manifest;
};

export const shortFrames = (m: Manifest, def: ShortDef) => {
  const sm = shortManifest(m, def);
  const body = sm.scenes.reduce((a, s) => a + sceneFrames(s, sm.fps), 0) - TRANSITION_FRAMES * (sm.scenes.length - 1);
  return body + CTA_FRAMES;
};

const W = 1080, H = 1920;
const VIS_W = 1080, VIS_TOP = 380, ZOOM = 1.22;
const VIS_H = Math.round((VIS_W * 1080) / 1920 * ZOOM);

const Header: React.FC<{def: ShortDef; lang: Lang}> = ({def, lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f - 2, fps, config: {damping: 14}});
  const b = spring({frame: f - 10, fps, config: {damping: 10}});
  return (
    <div style={{position: 'absolute', top: 70, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, ...textStyle(lang)}}>
      <div style={{fontWeight: 700, fontSize: 78, lineHeight: 1.2, color: C.paper, opacity: a, transform: `translateY(${(1 - a) * -30}px)`,
        textShadow: `0 6px 0 ${C.ink}`}}>{t2(def.hookTitle, lang)}</div>
      {def.hookHighlight && (
        <div style={{fontWeight: 700, fontSize: 80, lineHeight: 1.25, color: C.paper, background: C.orange, padding: '0 34px 10px',
          borderRadius: 18, boxShadow: `0 10px 0 ${C.ink}`, transform: `scale(${b}) rotate(${(1 - b) * -5}deg)`}}>{t2(def.hookHighlight, lang)}</div>
      )}
    </div>
  );
};

const VerticalBeat: React.FC<{scene: Scene; episodeId: string; lang: Lang}> = ({scene, episodeId, lang}) => {
  const {fps} = useVideoConfig();
  const offs = lineOffsets(scene);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: VIS_TOP, left: 0, width: VIS_W, height: VIS_H, overflow: 'hidden', borderTop: `8px solid ${C.ink}`, borderBottom: `8px solid ${C.ink}`}}>
        <div style={{position: 'absolute', width: 1920, height: 1080, left: (VIS_W - 1920 * (VIS_H / 1080)) / 2, top: 0,
          transform: `scale(${VIS_H / 1080})`, transformOrigin: 'top left'}}>
          <SceneVisual scene={scene} episodeId={episodeId} />
        </div>
      </div>
      {scene.lines.map((l, i) => {
        const track = lang === 'ar' ? l.ar : l;
        if (!l.audio || !track?.audio) return null;
        return (
          <Sequence key={l.id} from={TRANSITION_FRAMES + Math.round((offs[i] / 1000) * fps)} durationInFrames={Math.ceil((l.audio.durationMs / 1000) * fps) + 6} layout="none">
            <Audio src={staticFile(track.audio.file)} trimBefore={lang === 'en' ? Math.round(((l.trimStartMs ?? 0) / 1000) * fps) : 0} />
            {track.words && (
              <div style={{position: 'absolute', top: VIS_TOP + VIS_H + 40, left: 0, width: W, height: 520}}>
                <Subtitles words={track.words} vertical lang={lang} />
              </div>
            )}
          </Sequence>
        );
      }
      )}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{cta: Text2; lang: Lang}> = ({cta, lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 30, ...textStyle(lang)}}>
      <div style={{transform: `scale(${a})`}}><Toon who="humhum" expression="happy" pose="wave" height={720} /></div>
      <div style={{fontWeight: 700, fontSize: 76, color: C.paper, opacity: a, textAlign: 'center', textShadow: `0 6px 0 ${C.ink}`}}>{t2(cta, lang)}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 60, color: C.cobalt, direction: 'ltr', opacity: a}}>Humhum family</div>
    </AbsoluteFill>
  );
};

export type ShortProps = {manifest: Manifest; shorts: ShortsFile; n: number; lang?: Lang};

export const ShortVideo: React.FC<ShortProps> = ({manifest, shorts, n, lang = 'en'}) => {
  const def = shorts.shorts.find((s) => s.n === n) ?? shorts.shorts[0];
  const sm = shortManifest(manifest, def);
  const timing = linearTiming({durationInFrames: TRANSITION_FRAMES});
  const chapters = Object.fromEntries(sm.scenes.map((s) => [s.lines[0].id.split('-')[0], def.music]));
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Backdrop glow={0.35} />
      <TransitionSeries>
        {sm.scenes.flatMap((s, i) => [
          ...(i > 0 ? [<TransitionSeries.Transition key={`${s.id}-t`} presentation={fade()} timing={timing} />] : []),
          <TransitionSeries.Sequence key={s.id} durationInFrames={sceneFrames(s, sm.fps)}>
            <VerticalBeat scene={s} episodeId={manifest.id} lang={lang} />
          </TransitionSeries.Sequence>,
        ])}
        <TransitionSeries.Transition presentation={fade()} timing={timing} />
        <TransitionSeries.Sequence durationInFrames={CTA_FRAMES + TRANSITION_FRAMES}>
          <EndCard cta={shorts.cta} lang={lang} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Sequence durationInFrames={shortFrames(manifest, def) - CTA_FRAMES} layout="none">
        <Header def={def} lang={lang} />
      </Sequence>
      <MusicBed manifest={sm} plan={{chapters: {...chapters, s2: def.music, s3: def.music}, volume: {underVoice: 0.2, inPauses: 0.45}}} outro={false} />
    </AbsoluteFill>
  );
};

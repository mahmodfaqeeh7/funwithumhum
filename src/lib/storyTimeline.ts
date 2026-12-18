// Shared timing for story episodes/Shorts (used by Remotion AND scripts/exports-story.mjs logic).
// A line's slot = the LONGER of its English and Arabic clips, so both audio tracks fit the same picture
// (Arabic is still sped up ≤1.15× when voiced; anything left over simply extends the slot).
import type {Manifest} from './manifest';

export type Timing = {leadMs: number; gapMs: number; introMinMs?: number; pauses?: Record<string, number>};
type W = {text: string; startMs: number; endMs: number};

export const storyTimeline = (m: Manifest, t: Timing, fps = 30) => {
  let ms = t.leadMs;
  const lines = m.scenes.flatMap((s) => s.lines).map((l) => {
    const est = Math.round([...l.text].length * 72);
    let dur = Math.max(l.audio?.durationMs ?? est, l.ar?.audio?.durationMs ?? 0);
    if (l.id === 'c0-8' && t.introMinMs) dur = Math.max(dur, t.introMinMs);
    const enDur = l.audio?.durationMs ?? est;
    const words: W[] = l.words ?? (() => {
      const ws = l.text.split(/\s+/); const per = enDur / ws.length;
      return ws.map((w, i) => ({text: w, startMs: Math.round(i * per), endMs: Math.round((i + 0.9) * per)}));
    })();
    const o = {line: l, startMs: ms, dur, words};
    ms += dur + t.gapMs + (t.pauses?.[l.id] ?? 0);
    return o;
  });
  return {lines, totalFrames: Math.ceil(((ms + 1500) / 1000) * fps)};
};

/** Split a story into vertical parts at chapter starts: merge chapters until a part is ≥ minS, never over maxS; a tiny last part joins the previous one. */
export const planParts = (m: Manifest, t: Timing, fps = 30, minS = 60, maxS = 170) => {
  const {lines, totalFrames} = storyTimeline(m, t, fps);
  const chapterOf = Object.fromEntries(m.scenes.flatMap((s) => s.lines.map((l) => [l.id, s.chapter])));
  const starts: number[] = [];
  let lastCh: string | undefined;
  for (const l of lines) {
    const c = chapterOf[l.line.id];
    if (c !== lastCh) { starts.push(starts.length ? Math.round((l.startMs / 1000) * fps) - 6 : 0); lastCh = c; }
  }
  starts.push(totalFrames);
  const parts: {from: number; to: number}[] = [];
  let a = 0;
  for (let i = 1; i < starts.length; i++) {
    const b = starts[i], next = starts[i + 1];
    if ((b - a) / fps >= minS || i === starts.length - 1 || (next !== undefined && (next - a) / fps > maxS)) { parts.push({from: a, to: b}); a = b; }
  }
  if (parts.length > 1 && (parts[parts.length - 1].to - parts[parts.length - 1].from) / fps < 35) { const x = parts.pop()!; parts[parts.length - 1].to = x.to; }
  return parts;
};

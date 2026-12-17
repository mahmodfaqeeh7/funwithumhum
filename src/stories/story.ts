// Helpers for story scenes: keyframes, state steps, lip-sync from word timings, "look at the speaker".
import {Easing, interpolate} from 'remotion';

const ease = Easing.bezier(0.45, 0, 0.25, 1);
/** keyframes [[frame, value], …] → eased value */
export const kf = (f: number, keys: [number, number][]) =>
  keys.length === 1 ? keys[0][1] : interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** step states [[frame, state], …] */
export const at = <T,>(f: number, keys: [number, T][]): T => keys.reduce((v, k) => (f >= k[0] ? k[1] : v), keys[0][1]);

type W = {text: string; startMs: number; endMs: number};
/** Mouth openness from the line's word timings (real lip-sync once voiced; estimated words before). */
export const talkFrom = (words: W[] | null | undefined, msInLine: number, f: number) => {
  if (!words || msInLine < 0) return 0;
  const w = words.find((x) => msInLine >= x.startMs && msInLine <= x.endMs);
  if (!w) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(f * 0.9 + w.startMs));
};
/** turn value (-1..1) for someone at x looking at a target at tx */
export const lookTurn = (x: number, tx: number, max = 0.8) => Math.max(-max, Math.min(max, (tx - x) / 260));
/** deterministic flicker 0..1 */
export const flicker = (f: number, seed = 1) => {
  const n = Math.sin(f * 1.7 + seed) * Math.sin(f * 0.53 + seed * 3) + Math.sin(f * 3.1);
  return n > 0.6 ? 0.15 : n > 0.1 ? 0.7 : 1;
};

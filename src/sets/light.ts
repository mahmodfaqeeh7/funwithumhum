// Time of day → colours for sky, ambient light, windows. Every set reads from here so a scene changes mood with one prop.
export type TOD = 'day' | 'sunset' | 'night';

export const SKY: Record<TOD, {top: string; mid: string; bottom: string; haze: string; ambient: string; ambientA: number}> = {
  day:    {top: '#7EC4E0', mid: '#B9E0EC', bottom: '#FFF1D6', haze: '#CFE6EC', ambient: '#FFF4E2', ambientA: 0},
  sunset: {top: '#35507A', mid: '#E9875A', bottom: '#F7C98A', haze: '#E8A57C', ambient: '#F08A4B', ambientA: 0.12},
  night:  {top: '#081723', mid: '#12303F', bottom: '#1D4552', haze: '#1E3E4C', ambient: '#0A2433', ambientA: 0.38},
};

/** mix two #rrggbb colours (t = 0 → a, 1 → b) */
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return `#${((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1)}`;
};
/** how a surface colour looks at this time of day (night = darker + blue, sunset = warmer) */
export const lit = (color: string, tod: TOD, side = 0) => {
  let c = color;
  if (tod === 'night') c = mix(c, '#0E2A38', 0.58);
  if (tod === 'sunset') c = mix(c, '#E07A4A', 0.16);
  if (side) c = mix(c, side > 0 ? '#FFFFFF' : '#1A1210', Math.abs(side));
  return c;
};

/** deterministic random for set dressing */
export const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

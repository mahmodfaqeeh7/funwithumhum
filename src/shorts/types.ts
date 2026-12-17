import type {Word} from '../components/Subtitles';
import type {Text2} from '../brand';

/** One line in a Short: either an existing episode line (id) or a new hook line (text, voiced by voice-shorts). */
export type ShortLine =
  | {id: string; fromWord?: number}
  | {hook: string; text: string; audio?: {file: string; durationMs: number} | null; words?: Word[] | null; visual?: {component: string; props?: Record<string, unknown>};
     ar?: {text: string; audio?: {file: string; durationMs: number} | null; words?: Word[] | null}};

export type ShortDef = {
  n: number;
  title: string;
  /** big on-screen hook at the top */
  hookTitle: Text2;
  hookHighlight?: Text2;
  music: string;
  lines: ShortLine[];
  youtube?: {title: string; description: string};
};

export type ShortsFile = {episode: string; cta: Text2; shorts: ShortDef[]};

// Registry of episodes Remotion can render. `npm run new-episode` adds entries between the markers.
import type {MusicPlan} from './components/MusicBed';
import type {Manifest} from './lib/manifest';
import type {ShortsFile} from './shorts/types';
// <episodes-imports>
// </episodes-imports>

export type EpisodeEntry = {id: string; comp: string; manifest: Manifest; music: MusicPlan; shorts?: ShortsFile};

export const EPISODES: EpisodeEntry[] = [
  // <episodes-list>
  // </episodes-list>
];

/** Composition ids for an episode. */
export const compIds = (comp: string) => ({main: comp, cold: `${comp}-ColdOpen`, beat: `${comp}-Beat`, short: (n: number) => `${comp}-Short${n}`});

// Registry of episodes Remotion can render. `npm run new-episode` adds entries between the markers.
import type {MusicPlan} from './components/MusicBed';
import type {Manifest} from './lib/manifest';
import type {ShortsFile} from './shorts/types';
// <episodes-imports>
import ep001 from '../episodes/episode-001-hourkeeper/manifest.json';
import ep001Music from '../episodes/episode-001-hourkeeper/music.json';
import ep001Shorts from '../episodes/episode-001-hourkeeper/shorts.json';
// </episodes-imports>

export type EpisodeEntry = {id: string; comp: string; manifest: Manifest; music: MusicPlan; shorts?: ShortsFile};

export const EPISODES: EpisodeEntry[] = [
  // <episodes-list>
  {id: 'episode-001-hourkeeper', comp: 'E001', manifest: ep001 as unknown as Manifest, music: ep001Music as MusicPlan, shorts: ep001Shorts as ShortsFile},
  // </episodes-list>
];

/** Composition ids for an episode. */
export const compIds = (comp: string) => ({main: comp, cold: `${comp}-ColdOpen`, beat: `${comp}-Beat`, short: (n: number) => `${comp}-Short${n}`});

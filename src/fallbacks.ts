import type {MoodSceneProps} from './scenes/MoodScene';

/**
 * Used when a beat's image hasn't been made yet, so an episode never has gaps.
 * New episodes: put `fallback: {text, sub}` on the beat's visual in the manifest instead.
 */
export const FALLBACKS: Record<string, Record<string, MoodSceneProps>> = {};

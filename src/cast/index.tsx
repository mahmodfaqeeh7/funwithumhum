import React from 'react';
import {Blocky} from './Blocky';
import {Toon} from './Toon';
import type {CharacterProps} from './types';

export * from './types';
export {CAST, castOf, HUMHUM} from './cast';
export {Toon} from './Toon';
export {Blocky} from './Blocky';

export type ArtStyle = 'toon' | 'blocky';
/** Style A (toon) or B (blocky) — each episode picks one in its manifest (`style`). */
export const Character: React.FC<CharacterProps & {art?: ArtStyle; relative?: boolean}> = ({art = 'toon', ...p}) =>
  art === 'blocky' ? <Blocky {...p} /> : <Toon {...p} />;

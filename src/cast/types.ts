// Shared vocabulary for every character in both styles (A = cartoon, B = blocky).

export const EXPRESSIONS = [
  'neutral', 'happy', 'laughing', 'proud', 'aha', 'thinking', 'sly',
  'worried', 'scared', 'panic', 'surprised', 'sad', 'angry', 'sleepy',
] as const;
export type Expression = (typeof EXPRESSIONS)[number];

export const POSES = ['idle', 'wave', 'point', 'handsUp', 'chin', 'cheer', 'shrug', 'hips'] as const;
export type Pose = (typeof POSES)[number];

export type Hair = 'tuft' | 'ponytail' | 'baldSides' | 'scarf' | 'bun' | 'spiky';
export type Build = 'round' | 'tall' | 'pear' | 'small';

/** One character = one spec; the same spec drives the cartoon and the blocky version. */
export type CharacterSpec = {
  id: string;
  name: {en: string; ar: string};
  role: string;
  personality: string;
  build: Build;
  /** overall size relative to Humhum = 1 (kids smaller, adults taller) */
  scale: number;
  skin: string;
  hair: Hair;
  hairColor: string;
  top: string;      // shirt / hoodie / dress colour
  topTrim: string;  // pocket, collar, cuffs
  bottom: string;   // trousers / skirt
  shoes: string;
  accessories: ('cap' | 'hood' | 'glasses' | 'mustache' | 'headphones' | 'cane' | 'bow' | 'vest' | 'pen')[];
  accent?: string;  // accessory colour (cap, headphones, bow…)
};

export type CharacterProps = {
  who: CharacterSpec | string;
  expression?: Expression;
  pose?: Pose;
  /** pupils: -1..1 each axis */
  look?: {x: number; y: number};
  /** 0..1 mouth openness while speaking (overrides the expression's mouth when > 0.05) */
  talk?: number;
  /** breathing + blinking driven by the frame */
  alive?: boolean;
  /** show emotion extras (sweat, lightbulb, zzz…) */
  extras?: boolean;
  /** mirror horizontally (face the other way) */
  flip?: boolean;
  height?: number;
  style?: React.CSSProperties;
  /** 2.5D head/body turn: -1 (looking to the viewer's left, 3/4 view) … 0 (front) … 1 (right) */
  turn?: number;
  /** head tilt in degrees (+ = clockwise) */
  tilt?: number;
  /** walk cycle phase in cycles (e.g. frame / 18); undefined = standing */
  walk?: number;
  /** eyes closed, really asleep (mouth relaxed, breathing slower) */
  sleep?: boolean;
  /** key light: x -1 (from the left) … 1 (from the right); strength 0..1; rim = colour of a rim light (street lamp, sunset) */
  light?: {x?: number; strength?: number; rim?: string};
};

import type {CharacterSpec} from './types';

// The family. Names chosen to be the same in English and Arabic (Hum = حم).
export const HUM: CharacterSpec = {
  id: 'hum',
  name: {en: 'Hum', ar: 'حم'},
  role: 'Main character (teen, ~14)',
  personality: 'A little chubby, funny, lovable and smart. Causes the problem, then solves it with a clever idea.',
  build: 'round',
  scale: 1,
  skin: '#E9B48C',
  hair: 'tuft',
  hairColor: '#3A2418',
  top: '#FF8A1F',      // THE orange hoodie — only Humhum wears it
  topTrim: '#E06F0A',
  bottom: '#1D5661',
  shoes: '#FFF4E2',
  accessories: ['hood', 'cap'],
  accent: '#F2B33D',   // tiny mustard cap
};

export const SARA: CharacterSpec = {
  id: 'sara',
  name: {en: 'Sara', ar: 'سارة'},
  role: 'Older sister (~17)',
  personality: 'Sarcastic, sharp, rolls her eyes at his plans — and quietly saves him at the end.',
  build: 'tall',
  scale: 1.12,
  skin: '#E2A97F',
  hair: 'ponytail',
  hairColor: '#24140E',
  top: '#1D5661',
  topTrim: '#F2B33D',
  bottom: '#2B1D1A',
  shoes: '#E8503A',
  accessories: ['headphones'],
  accent: '#FFF4E2',
};

export const DAD: CharacterSpec = {
  id: 'dad',
  name: {en: 'Dad (Omar)', ar: 'بابا (عمر)'},
  role: 'Dad',
  personality: 'Gadget lover, buys every new thing, explains it wrong with total confidence.',
  build: 'pear',
  scale: 1.3,
  skin: '#D9A07A',
  hair: 'baldSides',
  hairColor: '#2E2420',
  top: '#C9B79C',
  topTrim: '#1D5661',
  bottom: '#3B4A52',
  shoes: '#2B1D1A',
  accessories: ['glasses', 'mustache', 'vest', 'pen'],
  accent: '#1D5661',
};

export const MOM: CharacterSpec = {
  id: 'mom',
  name: {en: 'Mom (Lina)', ar: 'ماما (لينا)'},
  role: 'Mom',
  personality: 'Calm, sharp, sees through everything with one raised eyebrow.',
  build: 'tall',
  scale: 1.22,
  skin: '#E4AE87',
  hair: 'scarf',
  hairColor: '#D9837A', // scarf colour (dusty rose)
  top: '#F2B33D',
  topTrim: '#D99A22',
  bottom: '#1D5661',
  shoes: '#2B1D1A',
  accessories: [],
};

export const TETA: CharacterSpec = {
  id: 'teta',
  name: {en: 'Teta Maryam', ar: 'تيتا مريم'},
  role: 'Grandma',
  personality: 'Knows the town\'s old stories and its strange rules; tiny, unstoppable.',
  build: 'small',
  scale: 0.95,
  skin: '#DDA585',
  hair: 'bun',
  hairColor: '#F3EEE6',
  top: '#7B4B6A',
  topTrim: '#5E3550',
  bottom: '#7B4B6A',
  shoes: '#2B1D1A',
  accessories: ['glasses', 'cane'],
  accent: '#8C5A2B',
};

export const MAYA: CharacterSpec = {
  id: 'maya',
  name: {en: 'Maya', ar: 'مايا'},
  role: 'Little cousin (~8)',
  personality: 'Copies Humhum\'s worst ideas at the worst moment. Comic chaos.',
  build: 'small',
  scale: 0.72,
  skin: '#EDBB93',
  hair: 'spiky',
  hairColor: '#4A2C1A',
  top: '#E8503A',
  topTrim: '#C23A26',
  bottom: '#F2B33D',
  shoes: '#1D5661',
  accessories: ['bow'],
  accent: '#1D5661',
};

export const CAST: Record<string, CharacterSpec> = {hum: HUM, sara: SARA, dad: DAD, mom: MOM, teta: TETA, maya: MAYA};
export const castOf = (who: CharacterSpec | string) => (typeof who === 'string' ? CAST[who] ?? HUM : who);

import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const AR = 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200F';
const faces: {family: string; file: string; weight: string; range?: string}[] = [
  {family: 'Fredoka', file: 'fredoka-latin-700-normal.woff2', weight: '700'},
  {family: 'Fredoka', file: 'fredoka-latin-600-normal.woff2', weight: '600'},
  {family: 'Fredoka', file: 'fredoka-latin-500-normal.woff2', weight: '500'},
  {family: 'Nunito', file: 'nunito-latin-800-normal.woff2', weight: '800'},
  {family: 'Nunito', file: 'nunito-latin-600-normal.woff2', weight: '600'},
  {family: 'Baloo Bhaijaan 2', file: 'baloo-bhaijaan-2-arabic-800-normal.woff2', weight: '800', range: AR},
  {family: 'Baloo Bhaijaan 2', file: 'baloo-bhaijaan-2-arabic-600-normal.woff2', weight: '600', range: AR},
  {family: 'Lalezar', file: 'lalezar-arabic-400-normal.woff2', weight: '400'}, // Arabic thumbnails only (OFL)
  {family: 'Inter', file: 'inter-latin-800-normal.woff2', weight: '800'},
  {family: 'Inter', file: 'inter-latin-500-normal.woff2', weight: '500'},
];

let loaded = false;
export const loadBrandFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const f of faces) {
    loadFont({family: f.family, url: staticFile(`fonts/${f.file}`), weight: f.weight, ...(f.range ? {unicodeRange: f.range} : {})});
  }
};

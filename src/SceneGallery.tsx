import {AbsoluteFill, Series} from 'remotion';
import {Character} from './scenes/Character';
import {StatCounter} from './scenes/StatCounter';
import {TitleCard} from './scenes/TitleCard';
import {Subtitles} from './components/Subtitles';
import {LowerThird} from './components/LowerThird';

const demoWords = 'The real question is not why he broke the rule… it is why nobody asked.'.split(' ').map((t, i) => ({
  text: t, startMs: 300 + i * 330, endMs: 300 + i * 330 + 300,
}));

/** Scene types back to back, for reviewing the look. */
export const SceneGallery: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={120}><TitleCard kicker="Episode 1" line="In this town…" highlight="nobody laughs" /></Series.Sequence>
    <Series.Sequence durationInFrames={120}><StatCounter value={47} label="days without a single laugh" /></Series.Sequence>
    <Series.Sequence durationInFrames={150}>
      <AbsoluteFill><Character who="sara" expression="sly" pose="shrug" caption="Told you." /><Subtitles words={demoWords} /></AbsoluteFill>
    </Series.Sequence>
    <Series.Sequence durationInFrames={150}>
      <AbsoluteFill><Character who="dad" expression="proud" pose="point" side="left" mode="night" /><LowerThird title="In this town… nobody laughs" badge="Episode 1" withCharacter={false} /></AbsoluteFill>
    </Series.Sequence>
  </Series>
);

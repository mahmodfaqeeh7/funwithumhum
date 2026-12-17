import {AIChat} from './AIChat';
import {MythStamp} from './MythStamp';
import {PhoneFeed} from './PhoneFeed';
import {Stopwatch} from './Stopwatch';
import {PriceChart} from './PriceChart';
import {VoxScene, LogoScene} from './VoxScene';
import {WarningLabel} from './WarningLabel';
import {Character} from './Character';
import {Checklist} from './Checklist';
import {CycleDiagram} from './CycleDiagram';
import {DocumentCard} from './DocumentCard';
import {FactCard} from './FactCard';
import {Headline} from './Headline';
import {ImageScene} from './ImageScene';
import {MoodScene} from './MoodScene';
import {NameMorph} from './NameMorph';
import {NameWall} from './NameWall';
import {SplitVerdict} from './SplitVerdict';
import {StatCounter} from './StatCounter';
import {Timeline} from './Timeline';
import {TitleCard} from './TitleCard';
import {VerdictBoard} from './VerdictBoard';
import {Viewfinder} from './Viewfinder';
import {Intro} from '../components/Intro';

// Components the manifest can name in `visual.component`.
export const SCENES: Record<string, React.FC<any>> = {
  Intro, PriceChart, VoxScene, LogoScene, TitleCard, StatCounter, Timeline, Character, ImageScene, Viewfinder, Checklist, CycleDiagram, SplitVerdict,
  NameMorph, FactCard, NameWall, DocumentCard, Headline, VerdictBoard, MoodScene,
  AIChat,
  MythStamp, PhoneFeed, WarningLabel, Stopwatch,
};

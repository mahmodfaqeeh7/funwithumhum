import {Composition, Folder} from 'remotion';
import {BeatPreview, Episode, EpisodeProps} from './Episode';
import {Intro} from './components/Intro';
import {LowerThird, LowerThirdProps} from './components/LowerThird';
import {Outro} from './components/Outro';
import {compIds, EPISODES} from './episodes';
import {episodeFrames, INTRO_FRAMES, Manifest, OUTRO_FRAMES, sceneFrames, sliceManifest} from './lib/manifest';
import {loadBrandFonts} from './lib/fonts';
import {SceneGallery} from './SceneGallery';
import {ThumbnailWord, ThumbnailWordProps} from './ThumbnailWord';
import {shortFrames, ShortVideo} from './shorts/ShortVideo';
import {BoardDemo, BOARD_DEMO_FRAMES} from './board/BoardDemo';
import {VoxDemo, VOX_DEMO_FRAMES} from './board/VoxDemo';
import {BubbleDemo, BUBBLE_DEMO_FRAMES} from './board/BubbleDemo';
import {RevealsDemo, REVEALS_DEMO_FRAMES} from './board/RevealsDemo';
import {ExpressionSheet, FamilySheet, PoseSheet} from './cast/CastSheet';
import {BuildTest, BUILD_TEST_FRAMES} from './BuildTest';
import {LightsShort, SOLO001} from './stories/LightsShort';
import {soloTimeline} from './board/solo';
import {Avatar} from './brand/Avatar';
import {END_CARD, PartClip, PartProps} from './stories/PartClip';
import {EP001, HourkeeperEpisode, hourkeeperFrames} from './stories/hourkeeper/HourkeeperEpisode';
import {HomeTest, LIFE_SCENE, LIFE_TEST_FRAMES, LifeTest, StreetTest} from './LifeTest';

loadBrandFonts();

const meta = (m: Manifest, to?: string, outro = true) => ({
  durationInFrames: Math.max(1, episodeFrames(sliceManifest(m, to), outro)),
  fps: m.fps,
  width: m.width,
  height: m.height,
});

export const Root: React.FC = () => (
  <>
    <Folder name="Cast">
      {(['toon', 'blocky'] as const).map((st) => (
        <Folder key={st} name={st === 'toon' ? 'A-cartoon' : 'B-blocky'}>
          <Composition id={`Family-${st}`} component={FamilySheet} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={{style: st}} />
          <Composition id={`Expressions-${st}`} component={ExpressionSheet} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{style: st, who: 'hum'}} />
          <Composition id={`Poses-${st}`} component={PoseSheet} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={{style: st, who: 'hum'}} />
        </Folder>
      ))}
    </Folder>
    <Folder name="Parts">
      <Composition id="Part" component={PartClip} fps={30} width={1080} height={1920} durationInFrames={300}
        defaultProps={{episode: 'episode-001-hourkeeper', part: 1, parts: 4, from: 0, to: 600, lang: 'en'} satisfies PartProps}
        calculateMetadata={({props}) => ({durationInFrames: props.to - props.from + END_CARD})} />
    </Folder>
    <Folder name="Solo">
      <Composition id="Solo001" component={LightsShort} fps={30} width={1080} height={1920} durationInFrames={300}
        defaultProps={{manifest: SOLO001, lang: 'en' as const}}
        calculateMetadata={({props}) => ({durationInFrames: soloTimeline((props.manifest as Manifest | undefined) ?? SOLO001).totalFrames})} />
    </Folder>
    <Folder name="Life">
      <Composition id="LifeTest" component={LifeTest} durationInFrames={LIFE_TEST_FRAMES} fps={30} width={1920} height={1080} defaultProps={{home: 'sunset' as const, street: 'night' as const}} />
      <Composition id="HomeTest" component={HomeTest} durationInFrames={LIFE_SCENE} fps={30} width={1920} height={1080} defaultProps={{tod: 'sunset' as const}} />
      <Composition id="StreetTest" component={StreetTest} durationInFrames={LIFE_SCENE} fps={30} width={1920} height={1080} defaultProps={{tod: 'night' as const}} />
    </Folder>
    <Folder name="Brand">
      {(['sunburst', 'night', 'cream'] as const).map((v) => (
        <Composition key={v} id={`Avatar-${v}`} component={Avatar} durationInFrames={1} fps={30} width={1024} height={1024} defaultProps={{variant: v}} />
      ))}
      <Composition id="Intro" component={Intro} durationInFrames={INTRO_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'en' as const, art: 'toon' as const}} />
      <Composition id="Outro" component={Outro} durationInFrames={OUTRO_FRAMES} fps={30} width={1920} height={1080} defaultProps={{lang: 'en' as const, art: 'toon' as const}} />
      <Composition id="LowerThird" component={LowerThird} durationInFrames={150} fps={30} width={1920} height={1080}
        defaultProps={{title: 'In this town… nobody is allowed to laugh', badge: 'Episode 1'} satisfies LowerThirdProps} />
      <Composition id="BuildTest" component={BuildTest} durationInFrames={BUILD_TEST_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="ThumbnailWord" component={ThumbnailWord} durationInFrames={1} fps={30} width={1280} height={720}
        defaultProps={{lines: ['NO LAUGHING'], size: 190, wordY: -170, character: {who: 'hum', expression: 'panic', pose: 'handsUp', height: 560, x: -250}} satisfies ThumbnailWordProps} />
    </Folder>
    <Folder name="Kit">
      <Composition id="RevealsDemo" component={RevealsDemo} durationInFrames={REVEALS_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="BubbleDemo" component={BubbleDemo} durationInFrames={BUBBLE_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="VoxDemo" component={VoxDemo} durationInFrames={VOX_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="BoardDemo" component={BoardDemo} durationInFrames={BOARD_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="SceneGallery" component={SceneGallery} durationInFrames={720} fps={30} width={1920} height={1080} />
    </Folder>
    <Folder name="E001-Hourkeeper">
      <Composition id="E001" component={HourkeeperEpisode} fps={30} width={1920} height={1080} durationInFrames={300}
        defaultProps={{manifest: EP001, lang: 'en' as const}}
        calculateMetadata={({props}) => ({durationInFrames: hourkeeperFrames((props.manifest as Manifest | undefined) ?? EP001)})} />
    </Folder>
    {EPISODES.filter((ep) => ep.comp !== 'E001').map((ep) => {
      const ids = compIds(ep.comp);
      return (
        <Folder key={ep.id} name={ep.comp}>
          <Composition id={ids.main} component={Episode} fps={30} width={1920} height={1080} durationInFrames={300}
            defaultProps={{manifest: ep.manifest, music: ep.music, lang: 'en'} satisfies EpisodeProps}
            calculateMetadata={({props}) => meta(props.manifest, props.to, props.outro ?? true)} />
          <Composition id={ids.cold} component={Episode} fps={30} width={1920} height={1080} durationInFrames={300}
            defaultProps={{manifest: ep.manifest, to: ep.manifest.introAfter, outro: false, music: ep.music, lang: 'en'} satisfies EpisodeProps}
            calculateMetadata={({props}) => meta(props.manifest, props.to, false)} />
          <Composition id={ids.beat} component={BeatPreview} fps={30} width={1920} height={1080} durationInFrames={180}
            defaultProps={{manifest: ep.manifest, beat: ep.manifest.scenes[0]?.id ?? ''}}
            calculateMetadata={({props}) => {
              const s = props.manifest.scenes.find((x) => x.id === props.beat) ?? props.manifest.scenes[0];
              return {durationInFrames: s ? sceneFrames(s, props.manifest.fps) : 30};
            }} />
          {ep.shorts?.shorts.map((sd) => (
            <Composition key={sd.n} id={ids.short(sd.n)} component={ShortVideo} fps={30} width={1080} height={1920} durationInFrames={300}
              defaultProps={{manifest: ep.manifest, shorts: ep.shorts!, n: sd.n, lang: 'en' as const}}
              calculateMetadata={({props}) => ({durationInFrames: shortFrames(props.manifest, props.shorts.shorts.find((x) => x.n === props.n)!)})} />
          ))}
        </Folder>
      );
    })}
  </>
);

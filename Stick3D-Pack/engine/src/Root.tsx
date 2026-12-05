import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/900.css";
import { Main } from "./Main";
import { NvidiaV4 } from "./videos/NvidiaV4";
import { Wheeler } from "./videos/Wheeler";
import { Celeste } from "./videos/Celeste";
import { SunDemo } from "./videos/SunDemo";
import { WaterDemo } from "./videos/WaterDemo";
import { LookDemo } from "./videos/LookDemo";
import { Ramesses } from "./videos/Ramesses";
import { Thumb } from "./videos/Thumb";
import { Yamaguchi } from "./videos/Yamaguchi";
import { ThumbY } from "./videos/ThumbY";
import { Constantinople, PuppetMehmed, PuppetGuard } from "./videos/Constantinople";
import { Piramida, PiramidaThumb, PiramidaThumb2 } from "./videos/Piramida";
import { Stonehenge169, HENGE_DUR, HengeCast, HengeThumb } from "./videos/Stonehenge";
import { WW1Still } from "./videos/WW1";
import { WW1Ep1, WW1_DUR } from "./videos/WW1Ep1";
import { WW1Thumb } from "./videos/WW1Thumb";
import { PigWar, PigPoseTest } from "./videos/PigWar";
import { ThumbA, PuppetBig } from "./videos/ThumbA";
import { WalkSheet } from "./videos/WalkSheet";
import { TownDemo } from "./videos/TownDemo";
import { RoofDemo } from "./videos/RoofDemo";
import { CloudDemo } from "./videos/CloudDemo";
import { PuppetSheet } from "./videos/PuppetSheet";
// DURATION: set durationInFrames = ceil(voiceover_seconds * 30). Use --props or edit per video.
export const Root: React.FC = () => <>
  <Composition id="Main" component={Main} width={720} height={1280} fps={30} durationInFrames={60} />
  <Composition id="NvidiaV4" component={NvidiaV4} width={720} height={1280} fps={30} durationInFrames={661} />
  <Composition id="Wheeler" component={Wheeler} width={720} height={1280} fps={30} durationInFrames={1509} />
  <Composition id="Celeste" component={Celeste} width={720} height={1280} fps={30} durationInFrames={1629} />
  <Composition id="SunDemo" component={SunDemo} width={720} height={1280} fps={30} durationInFrames={30} />
  <Composition id="WaterDemo" component={WaterDemo} width={720} height={1280} fps={30} durationInFrames={60} />
  <Composition id="LookDemo" component={LookDemo} width={720} height={1280} fps={30} durationInFrames={30} />
  <Composition id="Ramesses" component={Ramesses} width={720} height={1280} fps={30} durationInFrames={1623} />
  <Composition id="RamessesCover" component={Ramesses} width={720} height={1280} fps={30} durationInFrames={1623} defaultProps={{ noCaptions: true }} />
  <Composition id="Thumb" component={Thumb} width={720} height={1280} fps={30} durationInFrames={20} />
  <Composition id="PuppetSheet" component={PuppetSheet} width={1440} height={1140} fps={30} durationInFrames={2} />
  <Composition id="Yamaguchi" component={Yamaguchi} width={720} height={1280} fps={30} durationInFrames={1634} />
  <Composition id="ThumbY" component={ThumbY} width={720} height={1280} fps={30} durationInFrames={5} />
  <Composition id="WalkSheet" component={WalkSheet} width={1440} height={360} fps={30} durationInFrames={2} />
  <Composition id="TownDemo" component={TownDemo} width={720} height={1280} fps={30} durationInFrames={30} />
  <Composition id="RoofDemo" component={RoofDemo} width={720} height={1280} fps={30} durationInFrames={40} />
  <Composition id="CloudDemo" component={CloudDemo} width={720} height={1280} fps={30} durationInFrames={40} />
  <Composition id="Yamaguchi60" component={Yamaguchi} width={720} height={1280} fps={60} durationInFrames={3267} />
  <Composition id="ThumbA" component={ThumbA} width={720} height={1280} fps={30} durationInFrames={20} />
  <Composition id="PuppetBig" component={PuppetBig} width={1024} height={1536} fps={30} durationInFrames={2} />
  <Composition id="Constantinople" component={Constantinople} width={720} height={1280} fps={30} durationInFrames={1489} />
  <Composition id="Piramida" component={Piramida} width={1280} height={720} fps={30} durationInFrames={7352} />
  <Composition id="PiramidaThumb" component={PiramidaThumb} width={1920} height={1080} fps={30} durationInFrames={1} />
  <Composition id="PiramidaThumb2" component={PiramidaThumb2} width={1920} height={1080} fps={30} durationInFrames={1} />
  <Composition id="Stonehenge" component={Stonehenge169} width={1280} height={720} fps={30} durationInFrames={Math.ceil(HENGE_DUR * 30)} />
  <Composition id="HengeCast" component={HengeCast} width={1280} height={720} fps={30} durationInFrames={1} />
  <Composition id="HengeThumb" component={HengeThumb} width={1920} height={1080} fps={30} durationInFrames={1} />
  <Composition id="WW1Ep1" component={WW1Ep1} width={1280} height={720} fps={30} durationInFrames={Math.ceil(WW1_DUR * 30)} defaultProps={{}} />
  <Composition id="WW1Thumb" component={WW1Thumb} width={1280} height={720} fps={30} durationInFrames={1} />
  <Composition id="WW1Still" component={WW1Still} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ s: 1, label: true }} />
  <Composition id="Constantinople169" component={Constantinople} width={1280} height={720} fps={30} durationInFrames={1489} />
  <Composition id="PuppetMehmed" component={PuppetMehmed} width={1400} height={1536} fps={30} durationInFrames={2} />
  <Composition id="PuppetGuard" component={PuppetGuard} width={1400} height={1536} fps={30} durationInFrames={2} />
  <Composition id="PigPoseTest" component={PigPoseTest} width={1400} height={1600} fps={30} durationInFrames={2} />
  <Composition id="PigWar" component={PigWar} width={720} height={1280} fps={30} durationInFrames={1485} defaultProps={{ noCaptions: true }} />
  <Composition id="ConstantinopleHD" component={Constantinople} width={720} height={1280} fps={60} durationInFrames={2977} />
</>;

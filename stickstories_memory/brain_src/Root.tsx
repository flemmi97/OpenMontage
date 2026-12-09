import React from "react";
import { Composition } from "remotion";
import { BrainShort, BrainCover, TOTAL, ShowerShort, ShowerCover, SHOWER_T, ExamShort, ExamCover, EXAM_T, ClothesPreview, BrainFull, ShowerFull, ExamFull, OUT, MotiShort, MotiFull, MotiCover, MOTI_T } from "./Brain";
export const Root: React.FC = () => (<>
  <Composition id="Brain" component={BrainShort} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="BrainCover" component={BrainCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Shower" component={ShowerShort} durationInFrames={SHOWER_T} fps={30} width={1080} height={1920} />
  <Composition id="ShowerCover" component={ShowerCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Exam" component={ExamShort} durationInFrames={EXAM_T} fps={30} width={1080} height={1920} />
  <Composition id="ExamCover" component={ExamCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ClothesPreview" component={ClothesPreview} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="BrainF" component={BrainFull} durationInFrames={TOTAL + OUT} fps={30} width={1080} height={1920} />
  <Composition id="ShowerF" component={ShowerFull} durationInFrames={SHOWER_T + OUT} fps={30} width={1080} height={1920} />
  <Composition id="ExamF" component={ExamFull} durationInFrames={EXAM_T + OUT} fps={30} width={1080} height={1920} />
  <Composition id="Moti" component={MotiShort} durationInFrames={MOTI_T} fps={30} width={1080} height={1920} />
  <Composition id="MotiF" component={MotiFull} durationInFrames={MOTI_T + OUT} fps={30} width={1080} height={1920} />
  <Composition id="MotiCover" component={MotiCover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

import React from "react";
import { Composition } from "remotion";
import { BrainShort, BrainCover, TOTAL, ShowerShort, ShowerCover, SHOWER_T, ExamShort, ExamCover, EXAM_T, ClothesPreview, BrainFull, ShowerFull, ExamFull, OUT, MotiShort, MotiFull, MotiCover, MOTI_T, ShowerStory, STORY_T, WalkShort, WalkCover, WALK_T, ExamStory, EXSTORY_T, JobP1, JobP1Full, JobP1Cover, JOB1_T, JobP2, JobP2Full, JobP2Cover, JOB2_T } from "./Brain";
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
  <Composition id="ShowerStory" component={ShowerStory} durationInFrames={STORY_T} fps={30} width={1080} height={1920} />
  <Composition id="Walk" component={WalkShort} durationInFrames={WALK_T} fps={30} width={1080} height={1920} />
  <Composition id="WalkCover" component={WalkCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ExamStory" component={ExamStory} durationInFrames={EXSTORY_T} fps={30} width={1080} height={1920} />
  <Composition id="Job1" component={JobP1} durationInFrames={JOB1_T} fps={30} width={1080} height={1920} />
  <Composition id="Job1F" component={JobP1Full} durationInFrames={JOB1_T + OUT} fps={30} width={1080} height={1920} />
  <Composition id="Job1Cover" component={JobP1Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Job2" component={JobP2} durationInFrames={JOB2_T} fps={30} width={1080} height={1920} />
  <Composition id="Job2F" component={JobP2Full} durationInFrames={JOB2_T + OUT} fps={30} width={1080} height={1920} />
  <Composition id="Job2Cover" component={JobP2Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

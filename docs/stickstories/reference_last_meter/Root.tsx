import React from "react";
import { Composition } from "remotion";
import { OneShort, OneCover, TOTAL } from "./One";
export const Root: React.FC = () => (<>
  <Composition id="One" component={OneShort} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="OneCover" component={OneCover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

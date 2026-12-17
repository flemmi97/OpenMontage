import React from "react";
import { Composition } from "remotion";
import { DigDay1, DigDay1Cover, DIG1_T } from "./Dig";
export const Root: React.FC = () => (<>
  <Composition id="Dig1" component={DigDay1} durationInFrames={DIG1_T} fps={30} width={1080} height={1920} />
  <Composition id="Dig1Cover" component={DigDay1Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

import React from "react";
import { Composition } from "remotion";
import { PhoneEp1, PhoneEp1Cover, PH1_T } from "./Phone";
export const Root: React.FC = () => (<>
  <Composition id="Phone1" component={PhoneEp1} durationInFrames={PH1_T} fps={30} width={1080} height={1920} />
  <Composition id="Phone1Cover" component={PhoneEp1Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

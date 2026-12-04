import React from "react";
import { Composition } from "remotion";
import { MountShort, MountCover, TOTAL } from "./Mountain";
export const Root: React.FC = () => (<>
  <Composition id="Mount" component={MountShort} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="MountCover" component={MountCover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

import React from "react";
import { Composition } from "remotion";
import { GlubSheet } from "./Aero";
import { Poke, POKE_T } from "./Poke";
export const Root: React.FC = () => (<>
  <Composition id="GlubSheet" component={GlubSheet} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="Poke" component={Poke} durationInFrames={POKE_T} fps={30} width={1080} height={1920} />
  <Composition id="PokeCover" component={Poke} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ still: 200, audio: false }} />
</>);

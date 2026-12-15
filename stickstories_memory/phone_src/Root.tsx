import React from "react";
import { Composition } from "remotion";
import { PhoneEp1, PhoneEp1Cover, PH1_T } from "./Phone";
import { MdoShort, MdoCover, MDO_T } from "./Mdo";
import { Battle3D, BATTLE_T } from "./Battle";
import { Map3D, MAP_T } from "./Map3D";
import { Thermo, ThermoCover, THERMO_T } from "./Thermo";
export const Root: React.FC = () => (<>
  <Composition id="Phone1" component={PhoneEp1} durationInFrames={PH1_T} fps={30} width={1080} height={1920} />
  <Composition id="Phone1Cover" component={PhoneEp1Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Mdo" component={MdoShort} durationInFrames={MDO_T} fps={30} width={1080} height={1920} />
  <Composition id="MdoCover" component={MdoCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Battle3D" component={Battle3D} durationInFrames={BATTLE_T} fps={30} width={1080} height={1920} />
  <Composition id="Map3D" component={Map3D} durationInFrames={MAP_T} fps={30} width={1080} height={1920} />
  <Composition id="Thermo" component={Thermo} durationInFrames={THERMO_T} fps={30} width={1080} height={1920} />
  <Composition id="ThermoCover" component={ThermoCover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

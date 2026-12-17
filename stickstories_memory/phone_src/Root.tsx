import React from "react";
import { Composition } from "remotion";
import { PhoneEp1, PhoneEp1Cover, PH1_T } from "./Phone";
import { MdoShort, MdoCover, MDO_T } from "./Mdo";
import { Battle3D, BATTLE_T } from "./Battle";
import { Map3D, MAP_T } from "./Map3D";
import { Thermo, ThermoCover, THERMO_T } from "./Thermo";
import { TownEp1, TownEp1Cover, EP1_T } from "./TownEp1";
import { TownFull, TownFullCover, TownAvatar, FULL_T } from "./TownFull";
import { Super, SuperCover, SUPER_T } from "./Super";
import { Monster, MonsterCover, MONSTER_T } from "./Monster";
import { TownTest, TownCover, TOWN_T } from "./Town";
import { DontScroll, DontScrollCover, DS_T } from "./DontScroll";
import { PhoneEp3TT, PhoneEp3YT, PhoneEp3CoverTT, PhoneEp3CoverYT, PH3_T } from "./Phone3";
import { PhoneEp2TT, PhoneEp2YT, PhoneEp2CoverTT, PhoneEp2CoverYT, PH2_T } from "./Phone2";
export const Root: React.FC = () => (<>
  <Composition id="Phone1" component={PhoneEp1} durationInFrames={PH1_T} fps={30} width={1080} height={1920} />
  <Composition id="Phone1Cover" component={PhoneEp1Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Mdo" component={MdoShort} durationInFrames={MDO_T} fps={30} width={1080} height={1920} />
  <Composition id="MdoCover" component={MdoCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Battle3D" component={Battle3D} durationInFrames={BATTLE_T} fps={30} width={1080} height={1920} />
  <Composition id="Map3D" component={Map3D} durationInFrames={MAP_T} fps={30} width={1080} height={1920} />
  <Composition id="Thermo" component={Thermo} durationInFrames={THERMO_T} fps={30} width={1080} height={1920} />
  <Composition id="ThermoCover" component={ThermoCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Phone2TT" component={PhoneEp2TT} durationInFrames={PH2_T} fps={30} width={1080} height={1920} />
  <Composition id="Phone2YT" component={PhoneEp2YT} durationInFrames={PH2_T} fps={30} width={1080} height={1920} />
  <Composition id="DontScroll" component={DontScroll} durationInFrames={DS_T} fps={30} width={1080} height={1920} />
  <Composition id="DontScrollCover" component={DontScrollCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Phone3TT" component={PhoneEp3TT} durationInFrames={PH3_T} fps={30} width={1080} height={1920} />
  <Composition id="Phone3YT" component={PhoneEp3YT} durationInFrames={PH3_T} fps={30} width={1080} height={1920} />
  <Composition id="Phone3CoverTT" component={PhoneEp3CoverTT} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Phone3CoverYT" component={PhoneEp3CoverYT} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Phone2CoverTT" component={PhoneEp2CoverTT} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Phone2CoverYT" component={PhoneEp2CoverYT} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="TownTest" component={TownTest} durationInFrames={TOWN_T} fps={30} width={1080} height={1920} />
  <Composition id="TownCover" component={TownCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="TownEp1" component={TownEp1} durationInFrames={EP1_T} fps={30} width={1080} height={1920} />
  <Composition id="TownEp1Cover" component={TownEp1Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="TownFull" component={TownFull} durationInFrames={FULL_T} fps={30} width={1080} height={1920} />
  <Composition id="TownAvatar" component={TownAvatar} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Super" component={Super} durationInFrames={SUPER_T} fps={30} width={1080} height={1920} />
  <Composition id="Monster" component={Monster} durationInFrames={MONSTER_T} fps={30} width={1080} height={1920} />
  <Composition id="MonsterCover" component={MonsterCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SuperCover" component={SuperCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="TownFullCover" component={TownFullCover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

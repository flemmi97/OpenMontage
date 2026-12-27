import { MI, MICover, MI_T } from "./MI";
import { HI, HICover, HI_T } from "./HI";
import { HS, HSCover, HS_T } from "./HS";
import { KN, KNCover, KN_T } from "./KN";
import { PD, PDCover, PD_T } from "./PD";
import { BK, BKCover, BK_T } from "./BK";
import { SG, SGCover, SG_T } from "./SG";
import { TK, TKCover, TK_T } from "./TK";
import { LT as LTO, LTCover as LTOCover, LT_T as LTO_T } from "./LT";
import { RA, RACover, RA_T } from "./RA";
import { SD, SDCover, SD_T } from "./SD";
import { FT, FTCover, FT_T, FX, FX_T } from "./FT";
import { FK, FKCover, FK_T } from "./FK";
import { WG, WGCover, WG_T } from "./WG";
import { BY, BYCover, BY_T } from "./BY";
import { V4Test, V4_T } from "./V4Test";
import { DR, DRCover, DR_T } from "./DR";
import React from "react";
import { Composition } from "remotion";
import { Battle3D, BATTLE_T } from "./Battle";
import { Map3D, MAP_T } from "./Map3D";
import { Thermo, ThermoCover, THERMO_T } from "./Thermo";
import { TownEp1, TownEp1Cover, EP1_T } from "./TownEp1";
import { TownFull, TownFullCover, TownAvatar, FULL_T } from "./TownFull";
import { Super, SuperCover, SUPER_T } from "./Super";
import { PriceTag, PriceTagCover, PRICE_T } from "./PriceTag";
import { DogEp, DogCover, DOG_T } from "./Dog";
import { LiesEp, LiesCover, LIES_T } from "./Lies";
import { MBEp, MBCover, MB_T } from "./MB";
import { L2Ep, L2Cover, L2_T } from "./L2";
import { L3Ep, L3Cover, L3_T } from "./L3";
import { LookTest, LT_T } from "./LookTest";
import { Monster, MonsterCover, MONSTER_T } from "./Monster";
import { V3Test, V3TestV2, V3_T } from "./V3Test";
import { L4, L4Cover, L4_T } from "./L4";
import { LY, LYCover, LY_T } from "./LY";
import { TownTest, TownCover, TOWN_T } from "./Town";
export const Root: React.FC = () => (<>
  <Composition id="Battle3D" component={Battle3D} durationInFrames={BATTLE_T} fps={30} width={1080} height={1920} />
  <Composition id="Map3D" component={Map3D} durationInFrames={MAP_T} fps={30} width={1080} height={1920} />
  <Composition id="Thermo" component={Thermo} durationInFrames={THERMO_T} fps={30} width={1080} height={1920} />
  <Composition id="ThermoCover" component={ThermoCover} durationInFrames={1} fps={30} width={1080} height={1920} />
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
  <Composition id="PriceTag" component={PriceTag} durationInFrames={PRICE_T} fps={30} width={1080} height={1920} />
  <Composition id="PriceTagCover" component={PriceTagCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Lies" component={LiesEp} durationInFrames={LIES_T} fps={30} width={1080} height={1920} />
  <Composition id="LiesCover" component={LiesCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MB" component={MBEp} durationInFrames={MB_T} fps={30} width={1080} height={1920} />
  <Composition id="MBCover" component={MBCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="L2" component={L2Ep} durationInFrames={L2_T} fps={30} width={1080} height={1920} />
  <Composition id="L3" component={L3Ep} durationInFrames={L3_T} fps={30} width={1080} height={1920} />
      <Composition id="L3Cover" component={L3Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="L2Cover" component={L2Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="LookTest" component={LookTest} durationInFrames={LT_T} fps={30} width={1080} height={1920} />
  <Composition id="Dog" component={DogEp} durationInFrames={DOG_T} fps={30} width={1080} height={1920} />
  <Composition id="DogCover" component={DogCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="V3Look" component={V3Test} durationInFrames={V3_T} fps={30} width={1080} height={1920} />
  <Composition id="V2Look" component={V3TestV2} durationInFrames={V3_T} fps={30} width={1080} height={1920} />
  <Composition id="L4" component={L4} durationInFrames={L4_T} fps={30} width={1080} height={1920} />
  <Composition id="L4Cover" component={L4Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="LYCover" component={LYCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="LY" component={LY} durationInFrames={LY_T} fps={30} width={1080} height={1920} />
  <Composition id="BY" component={BY} durationInFrames={BY_T} fps={30} width={1080} height={1920} />
  <Composition id="BYCover" component={BYCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="V4" component={V4Test} durationInFrames={V4_T} fps={30} width={1080} height={1920} />
  <Composition id="DR" component={DR} durationInFrames={DR_T} fps={30} width={1080} height={1920} />
  <Composition id="DRCover" component={DRCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="WG" component={WG} durationInFrames={WG_T} fps={30} width={1080} height={1920} />
  <Composition id="WGCover" component={WGCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="HS" component={HS} durationInFrames={HS_T} fps={30} width={1080} height={1920} />
  <Composition id="LTO" component={LTO} durationInFrames={LTO_T} fps={30} width={1080} height={1920} />
  <Composition id="LTOCover" component={LTOCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="TK" component={TK} durationInFrames={TK_T} fps={30} width={1080} height={1920} />
  <Composition id="TKCover" component={TKCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SG" component={SG} durationInFrames={SG_T} fps={30} width={1080} height={1920} />
  <Composition id="SGCover" component={SGCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="BK" component={BK} durationInFrames={BK_T} fps={30} width={1080} height={1920} />
  <Composition id="BKCover" component={BKCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PD" component={PD} durationInFrames={PD_T} fps={30} width={1080} height={1920} />
  <Composition id="PDCover" component={PDCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="KN" component={KN} durationInFrames={KN_T} fps={30} width={1080} height={1920} />
  <Composition id="KNCover" component={KNCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="HSCover" component={HSCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="HI" component={HI} durationInFrames={HI_T} fps={30} width={1080} height={1920} />
  <Composition id="HICover" component={HICover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MI" component={MI} durationInFrames={MI_T} fps={30} width={1080} height={1920} />
  <Composition id="MICover" component={MICover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SD" component={SD} durationInFrames={SD_T} fps={30} width={1080} height={1920} />
  <Composition id="SDCover" component={SDCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FT" component={FT} durationInFrames={FT_T} fps={30} width={1080} height={1920} />
  <Composition id="FX" component={FX} durationInFrames={FX_T} fps={30} width={1080} height={1920} />
  <Composition id="FTCover" component={FTCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="RA" component={RA} durationInFrames={RA_T} fps={30} width={1080} height={1920} />
  <Composition id="RACover" component={RACover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FK" component={FK} durationInFrames={FK_T} fps={30} width={1080} height={1920} />
  <Composition id="FKCover" component={FKCover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

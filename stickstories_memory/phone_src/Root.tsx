import { MapLong, MapCover, MapTeaser, TEAS_T, MapTeaser2, TEAS2_T, MapPill } from "./MapEp"; import { MAP_T as MAPL_T } from "./MapWords";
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
import { LikesEp, LikesCover, LIKES_T } from "./Likes";
import { HussEp, HussCover, HUSS_T } from "./Huss";
import { DragonEp, DragonCover, DRAGON_T } from "./Dragon";
import { LavaEp, LavaCover, LAVA_T } from "./Lava";
import { HouseTest } from "./House";
import { MoonTest } from "./MoonTest";
import { MoonEp, MoonCover, MOON_T } from "./MoonEp";
import { V3Test, V3TestV2, V3_T } from "./V3Test";
import { DinoPrev } from "./DinoPrev";
import { DinoEp, DinoCover, DINO_T } from "./DinoEp";
import { HouseEp, HouseCover, HOUSE_T } from "./HouseEp";
import { Monster, MonsterCover, MONSTER_T } from "./Monster";
import { TownTest, TownCover, TOWN_T } from "./Town";
import { SirenEp, SirenCover, SIREN_T } from "./SirenEp";
import { HideEp, HideCover, HIDE_T } from "./HideEp";
import { LU, LUCover, LU_T } from "./LUEp";
import { WL, WLCover, WL_T } from "./WallEp";
import { SA, SACover, SA_T } from "./SantaEp";
import { CHR0, CHCover, CH_T } from "./ChairEp";
import { BRR0, BRCover, BR_T } from "./BackEp";
import { NI0, NICover, NI_T } from "./NightEp";
import { Steps, StepsCover, ST_T } from "./StepEp";
import { Fridge, FridgeCover, FR_T } from "./FridgeEp";
import { Tv0, TvCover, TV_T } from "./TvEp";
import { B3R0, B3Cover, B3_T } from "./Back3Ep";
import { PLR0, PLCover, PL_T } from "./PlugEp";
import { SP, SPCover, SP_T } from "./ShipEp";
import { V4Test, V4_T } from "./V4Test";
import { KnockEp, KnockCover, KNOCK_T } from "./KnockEp";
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
  <Composition id="Dog" component={DogEp} durationInFrames={DOG_T} fps={30} width={1080} height={1920} />
  <Composition id="DogCover" component={DogCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Likes" component={LikesEp} durationInFrames={LIKES_T} fps={30} width={1080} height={1920} />
  <Composition id="LikesCover" component={LikesCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Huss" component={HussEp} durationInFrames={HUSS_T} fps={30} width={1080} height={1920} />
  <Composition id="Dragon" component={DragonEp} durationInFrames={DRAGON_T} fps={30} width={1080} height={1920} />
  <Composition id="DragonCover" component={DragonCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Lava" component={LavaEp} durationInFrames={LAVA_T} fps={30} width={1080} height={1920} />
  <Composition id="LavaCover" component={LavaCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="HouseTest" component={HouseTest} durationInFrames={3} fps={30} width={1080} height={1920} />
  <Composition id="MoonTest" component={MoonTest} durationInFrames={3} fps={30} width={1080} height={1920} />
  <Composition id="Moon" component={MoonEp} durationInFrames={MOON_T} fps={30} width={1080} height={1920} />
  <Composition id="V3Look" component={V3Test} durationInFrames={V3_T} fps={30} width={1080} height={1920} />
  <Composition id="V2Look" component={V3TestV2} durationInFrames={V3_T} fps={30} width={1080} height={1920} />
  <Composition id="DinoPrev" component={DinoPrev} durationInFrames={4} fps={30} width={1080} height={1920} />
  <Composition id="Siren" component={SirenEp} durationInFrames={SIREN_T} fps={30} width={1080} height={1920} />
  <Composition id="SirenCover" component={SirenCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="WL" component={WL} durationInFrames={WL_T} fps={30} width={1080} height={1920} />
  <Composition id="WLCover" component={WLCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="BR" component={BRR0} durationInFrames={BR_T} fps={30} width={1080} height={1920} />
  <Composition id="BRCover" component={BRCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="B3" component={B3R0} durationInFrames={B3_T} fps={30} width={1080} height={1920} />
  <Composition id="B3Cover" component={B3Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="NI" component={NI0} durationInFrames={NI_T} fps={30} width={1080} height={1920} />
  <Composition id="NICover" component={NICover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PL" component={PLR0} durationInFrames={PL_T} fps={30} width={1080} height={1920} />
  <Composition id="PLCover" component={PLCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="CH" component={CHR0} durationInFrames={CH_T} fps={30} width={1080} height={1920} />
  <Composition id="CHCover" component={CHCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SP" component={SP} durationInFrames={SP_T} fps={30} width={1080} height={1920} />
  <Composition id="SPCover" component={SPCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SA" component={SA} durationInFrames={SA_T} fps={30} width={1080} height={1920} />
  <Composition id="SACover" component={SACover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="LU" component={LU} durationInFrames={LU_T} fps={30} width={1080} height={1920} />
  <Composition id="LUCover" component={LUCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Hide" component={HideEp} durationInFrames={HIDE_T} fps={30} width={1080} height={1920} />
  <Composition id="V4" component={V4Test} durationInFrames={V4_T} fps={30} width={1080} height={1920} />
  <Composition id="HideCover" component={HideCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Knock" component={KnockEp} durationInFrames={KNOCK_T} fps={30} width={1080} height={1920} />
  <Composition id="KnockCover" component={KnockCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="DinoEp" component={DinoEp} durationInFrames={DINO_T} fps={30} width={1080} height={1920} />
  <Composition id="DinoCover" component={DinoCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MoonCover" component={MoonCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="House" component={HouseEp} durationInFrames={HOUSE_T} fps={30} width={1080} height={1920} />
  <Composition id="HouseCover" component={HouseCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="HussCover" component={HussCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Fridge" component={Fridge} durationInFrames={FR_T} fps={30} width={1080} height={1920} />
  <Composition id="FridgeCover" component={FridgeCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Tv0" component={Tv0} durationInFrames={TV_T} fps={30} width={1080} height={1920} />
  <Composition id="TvCover" component={TvCover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Steps" component={Steps} durationInFrames={ST_T} fps={30} width={1080} height={1920} />
  <Composition id="MapLong" component={MapLong} durationInFrames={MAPL_T} fps={30} width={1920} height={1080} />
  <Composition id="MapTeaser" component={MapTeaser} durationInFrames={TEAS_T} fps={30} width={1080} height={1920} />
  <Composition id="MapTeaser2" component={MapTeaser2} durationInFrames={TEAS2_T} fps={30} width={1080} height={1920} />
  <Composition id="MapPill" component={MapPill} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MapCover" component={MapCover} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="StepsCover" component={StepsCover} durationInFrames={1} fps={30} width={1080} height={1920} />
</>);

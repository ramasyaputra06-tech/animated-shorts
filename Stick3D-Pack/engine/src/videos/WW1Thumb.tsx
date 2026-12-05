// WW1 ep1 YouTube thumbnail (1280x720): the Balkan powder keg with the lit fuse + big title
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene } from "../style/anim";
import { Cam } from "../style/extra";
import { Glow } from "../style/props";
import { S10Keg } from "./WW1";
const st: React.CSSProperties = { position: "absolute", fontFamily: "Inter, Arial", fontWeight: 900, lineHeight: 0.95, WebkitTextStroke: "16px #0b0d1a", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,.45)", letterSpacing: "0.01em" };
export const WW1Thumb: React.FC = () => {
  const f = useCurrentFrame() + 40;
  return (<AbsoluteFill>
    <Scene first start={0} end={1} bg="#f0a060">{() => <>
      <S10Keg f={f} cam={<Cam t={0} keys={[{ t: 0, pos: [-3.6, 5.2, 16.5], look: [-3.4, 4.0, 0], fov: 50 }, { t: 9, pos: [-3.6, 5.2, 16.5], look: [-3.4, 4.0, 0], fov: 50 }]} />} />
      <Glow p={[2.05, 5.45, 0.8]} r={4.5} color="rgba(255,150,50,1)" o={0.55} />
    </>}</Scene>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(10,6,4,.55) 0%, rgba(10,6,4,0) 52%)" }} />
    <div style={{ ...st, left: 34, top: 40, fontSize: 92, color: "#fff" }}>HOW</div>
    <div style={{ ...st, left: 34, top: 130, fontSize: 132, color: "#ffd24a" }}>ONE</div>
    <div style={{ ...st, left: 34, top: 250, fontSize: 112, color: "#ffd24a" }}>WRONG</div>
    <div style={{ ...st, left: 34, top: 356, fontSize: 112, color: "#ffd24a" }}>TURN</div>
    <div style={{ ...st, left: 34, top: 480, fontSize: 104, color: "#ff4a3a" }}>STARTED</div>
    <div style={{ ...st, left: 34, top: 590, fontSize: 104, color: "#ff4a3a" }}>WW1</div>
  </AbsoluteFill>);
};

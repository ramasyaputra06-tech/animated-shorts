import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawPuppet, Look } from "../style/puppet";
const yama: Look = { skin: "#f1d0b0", body: "#6b7a8a", outfit: "suit", tie: "#2b3350", shirt: "#f4f4f4", hair: "short", hairColor: "#141414", shoe: "#1b1b2a" };
export const WalkSheet: React.FC = () => { const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current!.getContext("2d")!; c.fillStyle = "#eef1f7"; c.fillRect(0, 0, 1440, 360); c.fillStyle = "#1b1b2a"; c.font = "800 26px Inter, Arial"; c.fillText("Siklus jalan baru (8 fase): tumit mendarat → kaki menapak → dorong jari → kaki terangkat & mengayun", 16, 32);
    const off = document.createElement("canvas"); off.width = 512; off.height = 768; const o = off.getContext("2d")!;
    for (let i = 0; i < 8; i++) { const w = Math.PI + (i / 8) * Math.PI * 2; drawPuppet(o, 512, 768, yama, { t: 10, walk: w, speed: 1, mood: "smile", holdL: { kind: "case" } });
      c.drawImage(off, 0, 0, 512, 768, 20 + i * 176, 48, 180, 270); c.fillStyle = "#333"; c.font = "700 18px Inter, Arial"; c.textAlign = "center"; c.fillText(`fase ${i + 1}`, 110 + i * 176, 350); c.textAlign = "left"; }
    c.strokeStyle = "#8a8070"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 312); c.lineTo(1440, 312); c.stroke(); }, []);
  return <AbsoluteFill style={{ background: "#fff" }}><canvas ref={r} width={1440} height={360} /></AbsoluteFill>; };

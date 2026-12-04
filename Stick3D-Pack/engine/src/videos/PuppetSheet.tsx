import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawPuppet, Look, Pose } from "../style/puppet";
const hero: Look = { skin: "#fbe3c8", body: "#3f7bff", outfit: "shirt", hair: "short", hairColor: "#2a1a12", shoe: "#1b1b2a" };
const ramses: Look = { skin: "#c98a5a", body: "#f2ead8", outfit: "shirt", hair: "none", headdress: "nemes", collar: "#e8b830", shoe: "#c9a24a" };
const assassin: Look = { skin: "#9a6a45", body: "#2a2230", outfit: "hoodie", hair: "none", headdress: "veil", headColor: "#2a2230", shoe: "#111" };
const youth: Look = { skin: "#c48552", body: "#c0392b", outfit: "shirt", hair: "short", hairColor: "#111", collar: "#e8b830", shoe: "#5a3a22" };
const tiye: Look = { skin: "#c98e62", body: "#2fa37a", outfit: "shirt", hair: "bob", hairColor: "#0e0e14", collar: "#e8b830", shoe: "#c9a24a" };
type Cell = { look: Look; pose: Omit<Pose, "t">; label: string; crop?: "head" };
const ease = (k: number) => k * k * (3 - 2 * k);
const Row: React.FC<{ cells: Cell[]; y: number; h: number; title: string }> = ({ cells, y, h, title }) => {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current!.getContext("2d")!; c.fillStyle = "#eef1f7"; c.fillRect(0, 0, 1440, h); c.fillStyle = "#1b1b2a"; c.font = "800 26px Inter, Arial"; c.fillText(title, 16, 32);
    const off = document.createElement("canvas"); off.width = 512; off.height = 768; const o = off.getContext("2d")!, cw = 1440 / cells.length;
    cells.forEach((cl, i) => { drawPuppet(o, 512, 768, cl.look, { t: 40, ...cl.pose } as Pose);
      if (cl.crop === "head") c.drawImage(off, 86, 110, 340, 340, i * cw + (cw - 175) / 2, 42, 175, 175); else c.drawImage(off, 0, 0, 512, 768, i * cw + (cw - 170) / 2, 36, 170, 255);
      c.fillStyle = "#333"; c.font = "700 18px Inter, Arial"; c.textAlign = "center"; c.fillText(cl.label, i * cw + cw / 2, h - 10); c.textAlign = "left"; }); }, []);
  return <canvas ref={r} width={1440} height={h} style={{ position: "absolute", left: 0, top: y }} />;
};
const moods = ["smile", "grin", "laugh", "shock", "worry", "gulp", "angry", "deadpan"] as const;
const trans: Cell[] = [...[0, 0.33, 0.66, 1].map((k): Cell => ({ look: ramses, pose: { mood: "smile", mood2: "shock", moodK: k, nerv: k * 0.3 }, label: `senyum→kaget ${Math.round(k * 100)}%`, crop: "head" })),
  ...[0.33, 0.66, 1].map((k): Cell => ({ look: ramses, pose: { mood: "shock", mood2: "worry", moodK: k, sweat: k }, label: `kaget→cemas ${Math.round(k * 100)}%`, crop: "head" }))];
// action: reach down, grip, lift the dagger, raise it (6 eased steps)
const seq: Cell[] = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u, i): Cell => {
  const k = ease(u), hand: [number, number] = u < 0.4 ? [0.18 + 0.1 * (u / 0.4), 0.42 - 0.2 * ease(u / 0.4)] : [0.28 - 0.18 * ease((u - 0.4) / 0.6), 0.22 + 0.62 * ease((u - 0.4) / 0.6)];
  return { look: youth, pose: { mood: u < 0.4 ? "deadpan" : "angry", mood2: "angry", moodK: k, armR: hand, armRK: 1, front: "R", gripR: u < 0.3 ? 0 : 1, holdR: u >= 0.4 ? { kind: "dagger", angle: -0.2 + u * 0.2 } : undefined, lean: u < 0.4 ? 0.16 * ease(u / 0.4) : 0.16 - 0.26 * ease((u - 0.4) / 0.6), headTilt: u < 0.4 ? 0.1 : -0.06, hunch: u < 0.4 ? 0.5 * ease(u / 0.4) : 0.5 * (1 - ease((u - 0.4) / 0.6)) },
    label: ["1 diam", "2 membungkuk", "3 meraih", "4 genggam", "5 angkat", "6 siap"][i] };
});
const holds: Cell[] = [
  { look: assassin, pose: { mood: "angry", front: "R", armR: [0.2, 0.55], armRK: 1, holdR: { kind: "dagger", angle: 0.3 }, lean: -0.05 }, label: "pisau (digenggam)" },
  { look: hero, pose: { mood: "worry", front: "R", armR: [0.22, 0.5], armRK: 1, holdR: { kind: "lantern" }, lookX: 0.5 }, label: "lentera (tergantung)" },
  { look: ramses, pose: { mood: "smile", front: "R", armR: [0.2, 0.52], armRK: 1, holdR: { kind: "cup" }, headTilt: 0.06 }, label: "cawan" },
  { look: hero, pose: { mood: "grin", front: "R", armR: [0.24, 0.5], armRK: 1, holdR: { kind: "torch", t: 3 }, lean: 0.05 }, label: "obor" },
  { look: tiye, pose: { mood: "smile", front: "both", armR: [0.12, 0.44], armL: [-0.12, 0.44], armRK: 1, armLK: 1, item: { kind: "book", color: "#7a3b22", w: 0.44, h: 0.2 } }, label: "buku (dua tangan)" },
  { look: hero, pose: { mood: "laugh", arms: "up", armK: 1, gripR: 0, gripL: 0, lean: 0.06, headTilt: -0.12, walk: 1.2, speed: 0.6 }, label: "lompat senang" },
];
export const PuppetSheet: React.FC = () => (<AbsoluteFill style={{ background: "#fff" }}>
  <Row y={0} h={250} title="1. Ekspresi: kelopak, alis tebal, hidung, mulut + gigi/lidah" cells={moods.map((m): Cell => ({ look: hero, pose: { mood: m }, label: m, crop: "head" }))} />
  <Row y={250} h={250} title="2. Transisi halus antar ekspresi (berubah bertahap tiap frame, tidak lompat)" cells={trans} />
  <Row y={500} h={320} title="3. Urutan aksi halus: membungkuk → meraih → menggenggam → mengangkat (siku & lutut menekuk)" cells={seq} />
  <Row y={820} h={320} title="4. Memegang benda: jari menggenggam gagang, benda menempel di tangan (tidak melayang/menembus)" cells={holds} />
</AbsoluteFill>);

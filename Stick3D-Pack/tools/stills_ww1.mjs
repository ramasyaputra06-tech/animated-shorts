// usage (copy into engine/ first, node needs engine/node_modules): node _stills_ww1.mjs <outdir> <all|0,5,9> [frac]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const root = "/home/user/animated-shorts/Stick3D-Pack/engine";
const out = process.argv[2]; const only = process.argv[3] && process.argv[3] !== "all" ? process.argv[3].split(",").map(Number) : null; const frac = Number(process.argv[4] ?? 0.6);
fs.mkdirSync(out, { recursive: true });
const W = JSON.parse(fs.readFileSync(root + "/public/ww1-words.json"));
const src = fs.readFileSync(root + "/src/videos/WW1Ep1.tsx", "utf8");
const CI = [...src.matchAll(/^  \{ i: (\d+),/gm)].map((m) => +m[1]);
const D = W[W.length - 1].end + 0.9; const C = [...CI.map((i, n) => n === 0 ? 0 : W[i].start - 0.08), D];
const gl = fs.readFileSync("/home/user/animated-shorts/Stick3D-Pack/.gl-flag", "utf8").trim().replace("--gl=", "");
const serve = await bundle({ entryPoint: root + "/src/index.ts", publicDir: root + "/public" });
const comp = await selectComposition({ serveUrl: serve, id: "WW1Ep1", chromiumOptions: { gl } });
for (let n = 0; n < CI.length; n++) { if (only && !only.includes(n)) continue;
  const t = C[n] + (C[n + 1] - C[n]) * frac; const frame = Math.round(t * 30);
  try { await renderStill({ serveUrl: serve, composition: comp, frame, output: path.join(out, `s${String(n).padStart(2, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 80, scale: 0.5, timeoutInMilliseconds: 120000, chromiumOptions: { gl } });
  console.log("scene", n, "t", t.toFixed(2)); } catch (e) { console.log("FAIL", n, String(e).slice(0, 300)); }
}

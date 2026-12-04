import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const root = "/home/user/animated-shorts/Stick3D-Pack/engine";
const out = process.argv[2]; const only = process.argv[3] ? process.argv[3].split(",").map(Number) : null; const frac = Number(process.argv[4] ?? 0.6);
fs.mkdirSync(out, { recursive: true });
const W = JSON.parse(fs.readFileSync(root + "/public/words.json"));
const CI = [0, 7, 12, 16, 20, 28, 42, 55, 68, 84, 92, 109, 120, 129, 149, 159, 179, 195, 213, 226, 238, 249, 270, 287, 302, 319, 356, 384, 399, 425, 457, 475, 488, 493, 505, 515, 526, 541, 567, 580, 611, 634, 649, 664, 678, 700, 721, 741, 790, 801, 822, 833, 867];
const D = W[W.length - 1].end + 0.35; const C = [...CI.map((i, n) => n === 0 ? 0 : W[i].start - 0.08), D];
const gl = fs.readFileSync("/home/user/animated-shorts/Stick3D-Pack/.gl-flag", "utf8").trim().replace("--gl=", "");
const serve = await bundle({ entryPoint: root + "/src/index.ts", publicDir: root + "/public" });
const comp = await selectComposition({ serveUrl: serve, id: "Stonehenge", chromiumOptions: { gl } });
for (let n = 0; n < 53; n++) { if (only && !only.includes(n + 1)) continue;
  const t = C[n] + (C[n + 1] - C[n]) * frac; const frame = Math.round(t * 30);
  await renderStill({ serveUrl: serve, composition: comp, frame, output: path.join(out, `s${String(n + 1).padStart(2, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 85, chromiumOptions: { gl } });
  console.log("scene", n + 1, "t", t.toFixed(2));
}

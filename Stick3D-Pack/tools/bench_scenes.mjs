import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "fs";
const root = "/home/user/animated-shorts/Stick3D-Pack/engine";
const only = process.argv[2].split(",").map(Number);
const W = JSON.parse(fs.readFileSync(root + "/public/words.json"));
const CI = [0, 7, 12, 16, 20, 28, 42, 55, 68, 84, 92, 109, 120, 129, 149, 159, 179, 195, 213, 226, 238, 249, 270, 287, 302, 319, 356, 384, 399, 425, 457, 475, 488, 493, 505, 515, 526, 541, 567, 580, 611, 634, 649, 664, 678, 700, 721, 741, 790, 801, 822, 833, 867];
const D = W[W.length - 1].end + 0.35; const C = [...CI.map((i, n) => n === 0 ? 0 : W[i].start - 0.08), D];
const gl = fs.readFileSync("/home/user/animated-shorts/Stick3D-Pack/.gl-flag", "utf8").trim().replace("--gl=", "");
const serve = await bundle({ entryPoint: root + "/src/index.ts", publicDir: root + "/public" });
const browser = await openBrowser("chrome", { chromiumOptions: { gl } });
const comp = await selectComposition({ serveUrl: serve, id: "Stonehenge", chromiumOptions: { gl }, puppeteerInstance: browser });
for (const s of only) { const f0 = Math.round((C[s-1] + (C[s]-C[s-1])*0.5) * 30); let t2 = 0, tN = 0;
  await renderMedia({ serveUrl: serve, composition: comp, codec: "h264", outputLocation: "/tmp/claude-0/s/990084819706/scratchpad/b.mp4", frameRange: [f0, f0+9], concurrency: 1, scale: Number(process.argv[3] ?? 1), muted: true, chromiumOptions: { gl }, puppeteerInstance: browser,
    onProgress: (p) => { if (p.renderedFrames === 2 && !t2) t2 = Date.now(); if (p.renderedFrames === 10) tN = Date.now(); } });
  console.log("S" + s, ((tN - t2) / 8000).toFixed(2), "s/frame");
}
await browser.close({ silent: true });

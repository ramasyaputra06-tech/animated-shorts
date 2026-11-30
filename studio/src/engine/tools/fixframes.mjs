// ENGINE tool: repair frames that came out tiled (a crop of the top-left corner repeated in a grid).
// Cause: Chromium with --gl=angle on a CPU-only machine sometimes hands back a wrong-size WebGL buffer
// when several frames render at once (concurrency > 1). One tab at a time never does it.
// usage: node fixframes.mjs <bundle dir> <part.mp4> <first frame of the part> [--check]
//   bundle dir: VIDEO=... REMOTION_LOOK=... npx remotion bundle src/index.ts --out-dir out/bundle
// Finds the bad frames, re-renders each one as a still (one tab), checks it, and rewrites the part in place.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const [bundle, part, offArg, flag] = process.argv.slice(2);
const off = Number(offArg);
const W = 90, H = 160;
const CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';

// a tiled frame repeats itself vertically: compare the image with itself shifted by one tile
function tiled(d) {
  let best = 1e9;
  for (const s of [16, 20, 24, 27, 32, 40, 48, 53, 64, 80]) {
    let sum = 0, n = 0;
    for (let i = 0; i < H - s; i += 2) for (let j = 0; j < W; j += 3) { sum += Math.abs(d[i * W + j] - d[(i + s) * W + j]); n++; }
    best = Math.min(best, sum / n);
  }
  return best < 12;   // tiled frames score 0-6 (detailed textures blur the seams), real frames 25+
}
function grayFrames(file) {
  const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], {maxBuffer: 1 << 30});
  const out = [];
  for (let k = 0; k * W * H < buf.length; k++) out.push(buf.subarray(k * W * H, (k + 1) * W * H));
  return out;
}
const frames = grayFrames(part);
const bad = frames.map((d, k) => (tiled(d) ? k : -1)).filter((k) => k >= 0);
console.log(`${part}: ${frames.length} frames, ${bad.length} bad`, bad.map((k) => k + off).join(','));
if (flag === '--check' || !bad.length) process.exit(0);

const tmp = path.join(path.dirname(part), 'fix_' + path.basename(part, '.mp4'));   // kept until the part is rebuilt, so a rerun skips finished stills
fs.mkdirSync(tmp, {recursive: true});
const browser = await openBrowser('chrome', {browserExecutable: CHROME, chromiumOptions: {gl: 'angle'}});
const comp = await selectComposition({serveUrl: bundle, id: 'Video', puppeteerInstance: browser, browserExecutable: CHROME, chromiumOptions: {gl: 'angle'}});
const fixed = {};
for (const k of bad) {
  const f = path.join(tmp, `s_${k}.png`);
  if (fs.existsSync(f) && !tiled(execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']))) { fixed[k] = f; continue; }
  for (let tries = 0; tries < 4; tries++) {
    await renderStill({serveUrl: bundle, composition: comp, frame: k + off, output: f, puppeteerInstance: browser, timeoutInMilliseconds: 240000, overwrite: true});
    const g = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']);
    if (!tiled(g)) { fixed[k] = f; break; }
    console.log(`frame ${k + off}: still tiled, retry`);
  }
  if (!fixed[k]) console.log(`frame ${k + off}: could not fix, keeping neighbour`);
}
await browser.close({silent: true});

// rebuild: decode all frames, swap in the fixes (or the previous good frame), encode again
const seq = path.join(tmp, 'seq');
fs.rmSync(seq, {recursive: true, force: true});
fs.mkdirSync(seq);
execFileSync('ffmpeg', ['-v', 'error', '-i', part, path.join(seq, 'f_%05d.png')]);
const badSet = new Set(bad);
for (const k of bad) {
  const dst = path.join(seq, `f_${String(k + 1).padStart(5, '0')}.png`);
  if (fixed[k]) fs.copyFileSync(fixed[k], dst);
  else {
    let j = k - 1; while (j >= 0 && badSet.has(j) && !fixed[j]) j--;
    if (j >= 0) fs.copyFileSync(path.join(seq, `f_${String(j + 1).padStart(5, '0')}.png`), dst);
  }
}
const fps = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', part]).toString().trim().replace(/,+$/, '');
const outTmp = part.replace(/\.mp4$/, '.fixed.mp4');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', fps, '-i', path.join(seq, 'f_%05d.png'), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-preset', 'medium', outTmp]);
fs.renameSync(outTmp, part);
fs.rmSync(tmp, {recursive: true, force: true});
const left = grayFrames(part).filter(tiled).length;
console.log(`fixed ${Object.keys(fixed).length}/${bad.length}; tiled frames left: ${left}`);

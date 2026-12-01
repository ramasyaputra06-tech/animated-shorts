// ENGINE tool: render single frames (one browser, one tab) at half size.  usage: [EXP=noink+...] node stills.mjs <bundle dir> <out dir> <frame> ...
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
const [bundle, outdir, ...fr] = process.argv.slice(2);
const CH = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', inputProps = process.env.EXP ? {exp: process.env.EXP} : {};
const b = await openBrowser('chrome', {browserExecutable: CH, chromiumOptions: {gl: 'angle'}});
const c = await selectComposition({serveUrl: bundle, id: 'Video', puppeteerInstance: b, inputProps});
for (const f of fr) await renderStill({serveUrl: bundle, composition: c, frame: +f, output: `${outdir}/st_${String(f).padStart(5, '0')}.png`, puppeteerInstance: b, timeoutInMilliseconds: 240000, overwrite: true, scale: 0.5, inputProps});
await b.close({silent: true});

import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
const [bundle, outdir, ...fr] = process.argv.slice(2);
const CH = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const b = await openBrowser('chrome', {browserExecutable: CH, chromiumOptions: {gl: 'angle'}});
const c = await selectComposition({serveUrl: bundle, id: 'Video', puppeteerInstance: b});
for (const f of fr) await renderStill({serveUrl: bundle, composition: c, frame: +f, output: `${outdir}/st_${f}.png`, puppeteerInstance: b, timeoutInMilliseconds: 240000, overwrite: true, scale: 0.5});
await b.close({silent: true});

import { openPage } from "./stills.mjs";
const ts = process.argv.slice(2).map(Number);
const { srv, browser, page } = await openPage("");
const o = await page.evaluate((ts) => ts.map((t) => { const sh = window.STORY.shots.find((s) => t >= s.start && t < s.end); const c = window.camAt(sh, t);
  return `${t} ${sh.id} pos=${c.pos.map((x) => x.toFixed(2))} look=${c.look.map((x) => x.toFixed(2))} raw=${sh.path[0]}`; }), ts);
console.log(o.join("\n")); await browser.close(); srv.close();

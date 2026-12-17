import { openPage } from "./stills.mjs";
const [a, b, who] = [+process.argv[2], +process.argv[3], process.argv[4]];
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(([a, b, who]) => { const out = []; for (let n = a; n <= b; n++) { const r = window.scanFrame(n); out.push(`${(n / 60).toFixed(3)} ${JSON.stringify(r[who])}`); } return out; }, [a, b, who]);
console.log(o.join("\n")); await browser.close(); srv.close();

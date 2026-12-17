import { openPage } from "./stills.mjs";
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(() => window.SOLIDS_DBG.filter((S) => S.min[0] < 1.5 && S.max[0] > 0 && S.min[2] < -3.5 && S.max[2] > -5.5 || (S.min[2] < -7 && S.max[2] > -8 && S.min[0] < 1 && S.max[0] > -0.5) || (S.min[0]<1.6&&S.max[0]>1.2&&S.min[2]<-5.7&&S.max[2]>-6.2)).map((S) => `${S.tag} ${S.min.map((x) => x.toFixed(2))} ${S.max.map((x) => x.toFixed(2))}`));
console.log(o.join("\n")); await browser.close(); srv.close();

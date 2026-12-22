const { chromium } = require('playwright');
(async()=>{const [,, file, w, h, n, out, scale='1.5'] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale });
for (let i = 0; i < +n; i++) {
  await p.goto(`file://${process.cwd()}/${file}?f=${i}&n=${n}`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  await p.screenshot({ path: `${out}/f${String(i).padStart(2,'0')}.png`, clip: { x: 0, y: 0, width: +w, height: +h } });
}
await b.close();
})();

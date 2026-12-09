import { chromium, devices } from '/home/claude/build/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ ...devices['iPhone 13'] });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
const U = 'http://localhost:8765/';
const log = (...a) => console.log(...a);
// 1) bank 1.9 helyes válaszokkal
await p.goto(U + '#/gyak/bank?ids=1.9'); await p.waitForTimeout(400);
const inp = p.locator('input.num'); await inp.nth(0).fill('18,688'); await inp.nth(1).fill('2.311'); await p.click('.segb >> nth=0'); await p.click('.item-actions .btn');
log('1.9:', await p.locator('.verdict').innerText(), '|', (await p.locator('.part-fb').allInnerTexts()).join(' / '));
// 2) drill mind: helytelen válasz → hibanapló
for (const k of ['pred','t','ci','fnest','anova','white','reset','fe','logitP','mh','lnl','lr']) {
  await p.goto(U + '#/gyak/drill/' + k); await p.waitForTimeout(250);
  const n = await p.locator('input.num').count(); for (let i = 0; i < n; i++) await p.locator('input.num').nth(i).fill('1');
  await p.click('.item-actions .btn'); await p.waitForTimeout(100);
  const v = await p.locator('.verdict').innerText(); if (!v) log('drill hiba', k);
}
// 3) hipotézis ismétlés: 3 kártya
await p.goto(U + '#/hip/ismetles'); await p.waitForTimeout(300);
for (let i = 0; i < 3; i++) { await p.click('text=Megfordítom'); await p.click(i === 0 ? 'text=Nem tudtam' : 'text=Tudtam'); }
await p.goto(U + '#/hip/kviz'); await p.waitForTimeout(300); await p.click('.opt >> nth=0'); log('kvíz:', await p.locator('.verdict').innerText());
// 4) próba-ZH 1: néhány válasz, beadás
await p.goto(U + '#/zh'); await p.waitForTimeout(300); await p.click('text=Indítás (20 perc)'); await p.waitForTimeout(500);
log('timer:', await p.locator('#bar-timer').innerText());
await p.click('.item >> nth=0 >> .opt >> nth=3');   // Z1.1 helyes: d
await p.click('.item >> nth=1 >> .opt >> nth=0');   // Z1.2 rossz
// reload közben: megmarad?
await p.reload(); await p.waitForTimeout(600);
log('reload után kijelölt:', await p.locator('.item >> nth=0 >> .opt.sel').count());
await p.click('text=Beadás'); await p.click('text=/feladat üres/'); await p.waitForTimeout(600);
log('eredmény:', (await p.locator('.result').innerText()).split('\n').slice(0, 3).join(' | '));
await p.screenshot({ path: '/home/claude/shots/zh-result.png' });
// szöveges önértékelés ZH2-ben nincs itt; hibanapló
await p.goto(U + '#/hibak'); await p.waitForTimeout(400);
log('hibanapló bejegyzések:', await p.locator('.err').count());
await p.screenshot({ path: '/home/claude/shots/hibak.png' });
await p.goto(U + '#/'); await p.waitForTimeout(400); await p.screenshot({ path: '/home/claude/shots/home2.png' });
// 5) minden lecke minden kártyája hiba nélkül renderel
for (const L of ['T','L0','L1','L2','L3','L4','L5','L6','L7','L8']) { await p.goto(U + '#/lecke/' + L + '/0'); await p.waitForTimeout(150);
  const total = Number((await p.locator('.pager-n').innerText()).split('/')[1]);
  for (let i = 1; i < total; i++) { await p.goto(U + '#/lecke/' + L + '/' + i); await p.waitForTimeout(60); } }
// 6) ZH2 indítás és szöveges + beadás
await p.goto(U + '#/zh'); await p.click('text=Indítás (25 perc)'); await p.waitForTimeout(400);
await p.locator('textarea.ta').first().fill('H0: OLS konzisztens...'); await p.click('text=Beadás'); await p.click('text=/feladat üres/'); await p.waitForTimeout(600);
await p.locator('.cl input').first().check(); await p.waitForTimeout(200);
log('ZH2:', (await p.locator('.result .big').innerText()));
// 7) offline: service worker
await p.goto(U); await p.waitForTimeout(1500);
const sw = await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.controller ? 'aktív' : 'nincs vezérlő');
await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(800);
log('SW:', sw, '| offline cím:', await p.locator('#bar-title').innerText());
console.log('JS HIBÁK:', JSON.stringify(errs));
await b.close();

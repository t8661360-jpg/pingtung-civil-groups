// 換說法題組實測：小屏對「民眾說法」給的答案標題，是否和對「題庫標準問句」給的相同。
// 只用固定測試題（verify/semantic-paraphrase-*.json），不含民眾提問。
// 用法：BASE_URL=http://localhost:8765/ SET=verify/semantic-paraphrase-90.json [QS=sem=0] [OUT=result.json] node scripts/semantic-eval.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = (process.env.BASE_URL || 'http://localhost:8765/').replace(/\/?$/, '/');
const SET = JSON.parse(fs.readFileSync(process.env.SET || 'verify/semantic-paraphrase-90.json', 'utf8')).items;
const QS = process.env.QS ? '&' + process.env.QS : '';
const SETTLE_MS = Number(process.env.SETTLE_MS) || 3500;
const MENU = /您是不是要問以下相關的問題|難倒小屏/;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.goto(BASE + '?eval=' + Date.now() + QS, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(4000);
// 網頁內建語意模型：先等它載好，避免第一題因為模型還在下載而不算
const ready = await page.evaluate(() => window.BrowserSemantic ? window.BrowserSemantic.load().then(() => 'ready', e => 'fail:' + e) : 'none');
console.log('BrowserSemantic:', ready);
async function ask(q) {
  await page.fill('#q', q); await page.click('#askform button[type=submit]');
  await page.waitForTimeout(950);
  let last = '', since = Date.now();
  for (const t0 = Date.now(); Date.now() - t0 < 15000;) {
    const [b, cur] = await page.evaluate(() => [typeof busy !== 'undefined' && busy, (document.querySelector('#board') || {}).innerHTML || '']);
    if (cur !== last) { last = cur; since = Date.now(); }
    else if (!b && Date.now() - since >= SETTLE_MS) break; // 語意層是非同步的，多等一下確定畫面不再變（雲端第一次查詢約1–1.5秒）
    await page.waitForTimeout(120);
  }
  const title = (await page.$eval('#board .atitle', e => e.innerText).catch(() => '')) || '';
  const note = (await page.$eval('#board .local-understand', e => e.innerText).catch(() => '')) || '';
  return { title: title.trim(), note };
}
const rows = [];
for (const [q, canon] of SET) rows.push({ q, canon, want: (await ask(canon)).title });
for (const r of rows) { const a = await ask(r.q); r.got = a.title; r.note = a.note; }
let ok = 0, invalid = 0;
for (const r of rows) {
  r.valid = !!r.want && !MENU.test(r.want);
  if (!r.valid) { invalid++; continue; }
  r.ok = r.got === r.want; if (r.ok) ok++;
}
const valid = rows.length - invalid;
console.log(`答對 ${ok} / ${valid}（題組 ${rows.length} 題，標準問句本身答不出來而不計 ${invalid} 題）`);
for (const r of rows) if (r.valid && !r.ok) console.log(`✗ ${r.q}｜得到「${r.got}」｜應為「${r.want}」`);
if (errs.length) console.log('頁面錯誤：', errs.slice(0, 5));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ ok, valid, total: rows.length, rows }, null, 1));
await browser.close();

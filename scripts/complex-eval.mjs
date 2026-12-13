// 複雜情境與新法令題組實測：逐題問小屏，看答案有沒有涵蓋每個要點的關鍵字。
// 只用固定測試題（verify/complex-mixed-newlaw-66.json），不含民眾提問。
// 關鍵字只是粗篩，答案對不對仍要人工讀過（OUT 會存每題答案全文前 2500 字）。
// 用法：BASE_URL=https://.../ SET=verify/complex-mixed-newlaw-66.json [QS=sem=0&bsem=0] [OUT=result.json] node scripts/complex-eval.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = (process.env.BASE_URL || 'http://localhost:8765/').replace(/\/?$/, '/');
const SET = JSON.parse(fs.readFileSync(process.env.SET || 'verify/complex-mixed-newlaw-66.json', 'utf8')).items;
const QS = process.env.QS ? '&' + process.env.QS : '';
const SETTLE_MS = Number(process.env.SETTLE_MS) || 3500;
const MENU = /您是不是要問以下相關的問題|難倒小屏/;
const REFER = /小屏(目前)?(沒有|無法|還沒|不確定)|超出|不在.{0,6}範圍|請(您)?(洽|向|詢問)|建議(您)?(洽|向|詢問|聯絡)|主管機關/;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.goto(BASE + '?eval=' + Date.now() + QS, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(4000);
const ready = await page.evaluate(() => window.BrowserSemantic ? window.BrowserSemantic.load().then(() => 'ready', e => 'fail:' + e) : 'none');
console.log('BrowserSemantic:', ready);
async function ask(q) {
  await page.fill('#q', q); await page.click('#askform button[type=submit]');
  await page.waitForTimeout(950);
  let last = '', since = Date.now();
  for (const t0 = Date.now(); Date.now() - t0 < 15000;) {
    const [b, cur] = await page.evaluate(() => [typeof busy !== 'undefined' && busy, (document.querySelector('#board') || {}).innerHTML || '']);
    if (cur !== last) { last = cur; since = Date.now(); }
    else if (!b && Date.now() - since >= SETTLE_MS) break;
    await page.waitForTimeout(120);
  }
  const title = ((await page.$eval('#board .atitle', e => e.innerText).catch(() => '')) || '').trim();
  const note = (await page.$eval('#board .local-understand', e => e.innerText).catch(() => '')) || '';
  const text = (await page.$eval('#board', e => e.innerText).catch(() => '')) || '';
  return { title, note, text };
}
const rows = [];
for (const it of SET) {
  const a = await ask(it.q);
  const hits = it.must.map(m => new RegExp(m).test(a.text));
  const n = hits.filter(Boolean).length;
  const verdict = MENU.test(a.title) ? 'menu' : n === hits.length ? 'full' : n ? 'part' : (it.k === 'N' && REFER.test(a.text)) ? 'refer' : 'miss';
  rows.push({ k: it.k, q: it.q, verdict, hits, title: a.title, note: a.note, text: a.text.slice(0, 2500) });
  console.log(`[${it.k}] ${verdict.padEnd(5)} ${it.q}｜${a.title}${a.note ? '（改判）' : ''}`);
}
const sum = {};
for (const r of rows) { const s = sum[r.k] ||= {}; s[r.verdict] = (s[r.verdict] || 0) + 1; }
console.log('小計：', JSON.stringify(sum));
if (errs.length) console.log('頁面錯誤：', errs.slice(0, 5));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ sum, rows }, null, 1));
await browser.close();

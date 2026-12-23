'use strict';
/* 2026-12-23：答案下面的按鈕，按了一定要開得到頁面。
   起因：查到 39 則答案的按鈕寫著舊的頁面代號（task、flow、ask、dir），按了只會停在原地；另有 7 則「下載範本」開錯分類。
   這裡把所有程式檔裡的 view／sub 一個一個比對真的存在的頁面、段落和書表分類。 */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), html = read('index.html'), prep = read('prepare.js');
const VIEWS = JSON.parse(html.match(/const VIEWS=(\[[^\]]*\])/)[1]), ALIAS = JSON.parse(html.match(/const GO_ALIAS=(\{[^\n]*\});/)[1]);
const FOLD = JSON.parse(read('data/forms-catalog.json')).folders.map(f => f.id).filter(x => x !== '範本').concat('合作社'); // 合作社書表由 counter-upgrade.js 另外列
const js = fs.readdirSync(__dirname).filter(f => /\.js$/.test(f)), all = js.map(read).join('\n') + html;
const PREP = new Set([...prep.matchAll(/['"]?([a-z]-[a-z]+)['"]?\s*:\s*\{/g)].map(m => m[1])), BIZ = ['social', 'pro', 'community', 'coop'];
assert.ok(PREP.has('m-elect') && PREP.has('s-dissolve'), '送件準備的項目：' + [...PREP].join());
function check(view, sub) {
  const a = ALIAS[view + '|' + sub]; if (a) { [view, sub] = a; if (view === 'ask') return sub ? '' : '要問的問題是空的'; }
  if (view === 'ask') return sub ? '' : '要問的問題是空的';
  if (!VIEWS.includes(view)) return '沒有這個頁面';
  if (!sub) return '';
  if (view === 'forms') return FOLD.includes(sub) || (/^找:/.test(sub) && /找:/.test(read('forms-find.js'))) ? '' : '沒有這個書表分類'; // 「找:會議紀錄」：到書表頁直接搜尋（forms-find.js）
  if (view === 'biz') return BIZ.includes(sub) ? '' : '沒有這種團體';
  if (view === 'meet') return new RegExp('id\\s*[=:]\\s*\\\\?["\'`]' + sub + '|["\']' + sub + '["\']\\s*\\)').test(all) ? '' : '沒有這個段落';
  if (view === 'apply') return PREP.has(sub) ? '' : '送件準備沒有這一項';
  return '';
}
const bad = []; let n = 0;
for (const f of js.concat('index.html')) for (const m of (f === 'index.html' ? html : read(f)).matchAll(/view\s*:\s*(['"])([\w-]+)\1\s*,\s*sub\s*:\s*(['"])((?:\\.|(?!\3).)*)\3/g)) {
  let sub = m[4]; if (/\\u/.test(sub)) sub = JSON.parse('"' + sub + '"'); if (/^\{/.test(sub)) continue; n++;
  const why = check(m[2], sub); if (why) bad.push(f + '：' + m[2] + '／' + sub + '（' + why + '）');
}
assert.ok(n > 1000, '有抓到按鈕：' + n);
assert.deepEqual([...new Set(bad)], []);
for (const [k, v] of Object.entries(ALIAS)) assert.equal(check(...k.split('|')), '', k + ' → ' + v);
/* 有寫 view 卻沒寫 sub 的，頁面也要存在 */
for (const f of js) for (const m of read(f).matchAll(/label\s*:\s*['"][^'"]+['"]\s*,\s*view\s*:\s*['"]([\w-]+)['"]\s*\}/g)) assert.ok(VIEWS.includes(m[1]) || ALIAS[m[1] + '|'], f + '：' + m[0]);
console.log('buttons:', n, 'answer buttons open a page that exists');

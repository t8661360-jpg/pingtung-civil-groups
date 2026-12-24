'use strict';
/* 2026-12-25：會務辦理、業務辦理改成「先選一件事，再看這件事的步驟」（page-guide.js）；相關法令重新分類（law-browse.js）；
   櫃檯七位服務人員輪流值班（cast.js、stage.js）。
   這裡檢查接線：程式有載入、順序對；別的程式要帶民眾去的位置（期限試算、人數試算、各頁面）都還開得到；
   法規分類裡的每一部法規都在原文庫裡、都有一句說明，沒有重複放在兩類。 */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), zlib = require('node:zlib');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++; };
const html = read('index.html'), pg = read('page-guide.js'), stage = read('stage.js'), law = read('law-browse.js'), roam = read('clerk-roam.js');

/* 1. 載入與順序：page-guide.js 要等會務、業務的內容都畫好之後才整理版面 */
const at = f => html.indexOf('<script src="' + f + '?v=');
ok(at('page-guide.js') > 0, 'index.html 沒有載入 page-guide.js');
for (const f of ['counter-upgrade.js', 'site-tools.js', 'deadline-calc.js', 'count-calc.js', 'service-touch.js']) ok(at(f) > 0 && at(f) < at('page-guide.js'), `page-guide.js 要排在 ${f} 後面`);
for (const f of ['page-guide.js', 'law-browse.js', 'stage.js', 'cast.js', 'stage-art.js', 'festive.js', 'clerk-roam.js']) { new vm.Script(read(f), { filename: f }); n++; }

/* 2. 會務頁的兩個小工具：期限試算（#m-dates）、人數試算（#m-count）預設收起來，按了才打開；別的程式用 goTo('meet','m-dates') 也要開得到 */
for (const id of ['m-dates', 'm-count']) ok(pg.includes(`'${id}'`) || pg.includes(`"${id}"`), 'page-guide.js 沒有處理 ' + id);
ok(/p\.id = 'm-dates'/.test(read('site-tools.js')) && /p\.id = 'm-count'/.test(read('count-calc.js')), '期限試算或人數試算的位置代號改了');
ok(/data-pg-tool/.test(pg) && /data-pg-back/.test(pg), '少了小工具按鈕或返回按鈕');
ok(/window\.goTo\s*=/.test(pg), 'page-guide.js 要接手 goTo，答案下面的按鈕才開得到單一項目');
ok(/popstate/.test(pg) && /pushState/.test(pg), '手機的返回鍵要能回到項目清單');
ok(/@media print/.test(pg), '列印時要把收起來的內容印出來');

/* 3. 櫃檯人員說的每一句「帶您去」都開得到：頁面存在；會務頁的位置是 page-guide.js 認得的 */
const VIEWS = JSON.parse(html.match(/const VIEWS=(\[[^\]]*\])/)[1]);
const gos = [...stage.matchAll(/go: \['([a-z]+)', '([^']*)', '([^']+)'\]/g)];
ok(gos.length >= 8, '櫃檯人員的帶路按鈕太少：' + gos.length);
for (const [, view, sub, label] of gos) { ok(VIEWS.includes(view), `「${label}」要去的頁面 ${view} 不存在`); if (sub) ok(view === 'meet' && pg.includes(`'${sub}'`), `「${label}」要去的位置 ${view}/${sub} 開不到`); }
/* 每位人員都有三句話、三個招呼動作、閒著的動作 */
const C = require('./cast.js');
const grab = name => { const a = stage.indexOf('const ' + name + ' = {'), b = stage.indexOf('};', a); return vm.runInNewContext('(' + stage.slice(a + ('const ' + name + ' = ').length, b + 1) + ')'); };
const LINES = grab('LINES'), MOVE = grab('MATE_MOVE'), IDLE = grab('IDLE');
for (const k of C.STAFF) { ok(LINES[k] && LINES[k].length >= 3, k + ' 少了台詞'); ok(MOVE[k] && MOVE[k].length === 3, k + ' 少了招呼動作'); ok(IDLE[k] && IDLE[k].length >= 3, k + ' 少了閒著的動作'); }
for (const k of C.STAFF) for (const [text, o] of LINES[k]) { ok(text.length <= 34, `${C.WHO[k].name}的台詞太長：${text}`); ok(!o.q || o.q.length >= 4, '台詞帶的問題太短'); }
/* 走動的人＝今天值班的人；手機上不在頁面標題上面跳說明框 */
ok(/const lead = \(\) =>/.test(roam) && !/setWho\('ping'\)/.test(roam), '走動的人應該跟著今天值班的人');
ok(/innerWidth > 700/.test(roam), '手機上逛到別頁時不應該跳出會蓋住標題的說明框');

/* 4. 法規分類：五類；每一部都在原文庫、都有說明；同一部法規只放在一類（工商團體共用的兩部辦法在同一類裡出現兩次，不算） */
const a = law.indexOf('const DESC={'), b = law.indexOf('/* 團體類型：只用來篩選');
ok(a > 0 && b > a, '找不到法規分類表');
const box = {}; vm.runInNewContext(law.slice(a, b) + ';this.CATS=CATS;this.DESC=DESC;this.MED=MED;this.OTHERPRO=OTHERPRO;', box);
/* 專門職業法律的說明是另外補上的 */
box.MED.concat(box.OTHERPRO).forEach(k => { box.DESC[k + '法'] = 1; box.DESC[k + '法施行細則'] = 1; }); box.DESC['植物診療師執業登記及繼續教育辦法'] = 1;
const names = new Set(Object.values(JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'data/statutes.json.gz')))).laws).map(l => l.name || l.title));
ok(box.CATS.length === 5, '法規應該分成五類，現在是 ' + box.CATS.length);
const seen = new Map();
for (const c of box.CATS) {
  ok(c.name && c.sub && c.icon && c.types.length, c.id + ' 缺名稱或說明');
  const mine = new Set(c.sets.flatMap(s => s.laws)); ok(mine.size > 0, c.name + ' 沒有法規');
  for (const l of mine) { ok(names.has(l), `「${l}」不在法規原文庫`); ok(box.DESC[l], `「${l}」沒有一句說明`); ok(!seen.has(l), `「${l}」同時放在「${seen.get(l)}」和「${c.name}」`); seen.set(l, c.name); }
  for (const t of c.types) ok(['social', 'community', 'coop', 'pro'].includes(t), c.id + ' 的團體類型代號不對：' + t);
}
ok(seen.size >= 70, '分類裡的法規只有 ' + seen.size + ' 部');
ok(!/共通事項/.test(law.slice(b)), '「共通事項」不再當成一種團體類型');
for (const k of ['data-law-kind', 'data-law-scope', 'law-count', 'law-results', 'lb-words']) ok(law.includes(k), '相關法令頁少了 ' + k);
console.log(`test-20261225-page-guide: ${n} 項通過`);

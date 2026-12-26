/* 2026-12-23 櫃檯小舞台：人物、服裝、四季與節日佈景
   - 改了 cast.js 裡小屏的造型後，首頁一開始就畫出來的那張小屏要一起更新：
     node -e "const f=require('fs'),C=require('./cast.js');let h=f.readFileSync('index.html','utf8');const a=h.indexOf('<svg id=\"clerk\"'),b=h.indexOf('</svg>',a)+6;f.writeFileSync('index.html',h.slice(0,a)+C.svg('ping',{elId:'clerk',cls:'clerk',label:'櫃檯服務員小屏'})+h.slice(b))" */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const C = require('./cast.js'), A = require('./stage-art.js');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++; };

/* 佈景程式放進最小的假瀏覽器，只取用判斷日期和配色的部分 */
const el = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } }, setAttribute() {}, appendChild() {}, append() {}, prepend() {}, addEventListener() {} });
const box = { document: { documentElement: el(), head: el(), body: el(), readyState: 'loading', addEventListener() {}, createElement: el, getElementById: () => null, querySelector: () => null }, navigator: { webdriver: true }, location: { search: '' }, Intl, Date, Math, console, URLSearchParams, setTimeout, clearTimeout };
box.localStorage = box.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} }; box.window = box; box.PTCast = C;
vm.runInNewContext(read('festive.js'), box); const F = box.PTFestive;

/* 1. 六個人物 × 每一套衣服都畫得出來，沒有壞掉的數值 */
for (const who of ['ping', ...C.MATES]) for (const fit of Object.keys(C.FIT)) {
  const s = C.svg(who, { fit }); ok(!/undefined|NaN|\[object/.test(s), `${who} ${fit} 畫面有壞掉的數值`);
  ok((s.match(/<g\b/g) || []).length === (s.match(/<\/g>/g) || []).length, `${who} ${fit} 標籤沒有成對`);
  for (const k of ['armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'head', 'eyes', 'hit']) ok(s.includes(k), `${who} ${fit} 少了 ${k}`);
}
/* 2. 每個佈景、季節、節日都有舞台場景、吊飾、服裝，用到的圖都存在 */
for (const [set, isFit] of [[F.THEMES, false], [F.SEASON, true], [F.FEST, true]]) for (const k of Object.keys(set)) {
  ok(A.SCENE[k], `${k} 沒有舞台場景`); ok(F.DECOR[k], `${k} 沒有吊飾`); if (isFit) ok(C.FIT[k], `${k} 沒有服裝`);
  const s = A.SCENE[k].ref ? A.SCENE[A.SCENE[k].ref] : A.SCENE[k];
  s.tiles.forEach(t => ok(A.TILE[t[0]], `${k} 缺地景 ${t[0]}`)); s.props.forEach(p => ok(A.PROP[p[0]] || A.MOVER[p[0]], `${k} 缺圖 ${p[0]}`)); s.movers.forEach(m => ok(A.MOVER[m[0]], `${k} 缺圖 ${m[0]}`));
  [...(s.fall || []), ...(s.up || [])].forEach(x => ok(A.FALL[x], `${k} 缺飄落物 ${x}`)); ok(A.TREAT[s.treat] || C.HOLD[s.treat], `${k} 桌上的小驚喜 ${s.treat} 沒有圖`);
}
for (const set of [A.TILE, A.PROP, A.MOVER, A.TREAT]) for (const [k, fn] of Object.entries(set)) { const v = fn(), s = Array.isArray(v) ? v[2] : v; ok(!/undefined|NaN/.test(s), `${k} 畫面有壞掉的數值`); }
/* 3. 節日日期：正月用核對過的曆書（瀏覽器換算在 2027、2030 年會差一天） */
const on = d => F.festivalOn(new Date(d + 'T04:00:00Z')), DAY = {
  '2026-12-24': 'christmas', '2026-12-26': null, '2026-12-31': 'newyear', '2027-01-02': 'newyear', '2027-01-03': null, '2027-02-04': null, '2027-02-05': 'lunarny', '2027-02-06': 'lunarny', '2027-02-10': 'lunarny', '2027-02-11': null,
  '2027-02-14': 'valentine', '2027-02-18': 'lantern', '2027-02-20': 'lantern', '2027-02-21': null, '2027-03-08': 'women', '2027-04-04': 'children', '2027-05-09': 'mother', '2027-05-10': null, '2027-06-09': 'dragonboat', '2027-06-10': null, '2027-08-06': 'father', '2027-08-08': 'qixi',
  '2027-09-15': 'midautumn', '2027-09-28': 'teacher', '2027-10-10': 'doubleten', '2027-10-31': 'halloween', '2028-01-25': 'lunarny', '2030-02-02': 'lunarny', '2030-02-01': null, '2030-02-17': 'lantern', '2040-02-12': 'lunarny',
  /* 2026-12-25 新增：社工日、國際合作社節（七月第一個星期六和前一天）、重陽、國際志工日、冬至 */
  '2027-04-01': 'children', '2027-04-02': 'socialwork', '2027-04-03': 'children', '2027-07-02': 'coopday', '2027-07-03': 'coopday', '2027-07-04': null, '2027-07-10': null, '2028-06-30': 'coopday', '2028-07-01': 'coopday', '2028-07-07': null, '2029-07-06': 'coopday', '2029-07-07': 'coopday',
  '2027-10-07': 'chongyang', '2027-10-08': 'chongyang', '2027-10-09': 'doubleten', '2035-10-09': 'chongyang', '2035-10-10': 'doubleten', '2033-10-01': 'chongyang', '2027-12-04': 'volunteer', '2027-12-05': 'volunteer', '2027-12-06': null,
  '2027-12-21': 'dongzhi', '2027-12-22': 'dongzhi', '2027-12-23': 'christmas', '2028-12-20': 'dongzhi', '2028-12-21': 'dongzhi', '2028-12-22': 'christmas', '2026-12-25': 'christmas' };
for (const [d, k] of Object.entries(DAY)) { assert.strictEqual(on(d), k, `${d} 應該是 ${k}，現在是 ${on(d)}`); n++; }
[[1, 'winter'], [2, 'winter'], [3, 'spring'], [5, 'spring'], [6, 'summer'], [8, 'summer'], [9, 'autumn'], [11, 'autumn'], [12, 'winter']].forEach(([m, k]) => { assert.strictEqual(F.seasonOf(m), k); n++; });
/* 4. 首頁一開始就畫出來的小屏，和 cast.js 現在的造型一樣 */
const html = read('index.html'), a = html.indexOf('<svg id="clerk"'), first = html.slice(a, html.indexOf('</svg>', a) + 6), plain = s => s.replace(/(?:id="|url\(#)([a-z])c\d+/g, '$1');
assert.strictEqual(plain(first), plain(C.svg('ping', { elId: 'clerk', cls: 'clerk', label: '櫃檯服務員小屏' })), '首頁的小屏和 cast.js 不一致，請照檔頭的說明更新'); n++;
/* 5. 首頁需要的位置都在；程式載入順序：人物 → 圖 → 走動版 → 舞台 → 佈景 */
['id="stage"', 'id="stview"', 'id="stdesk"', 'id="stmate"', 'id="tbname"', 'id="mood"', 'id="nudge"', 'id="clerkprompt"', 'id="clerkwrap"', 'id="qno"'].forEach(k => ok(html.includes(k), '首頁少了 ' + k));
const pos = ['cast.js', 'stage-art.js', 'clerk-roam.js', 'stage.js', 'festive.js'].map(f => html.indexOf('<script src="' + f + '?v=')); ok(pos.every((v, i) => v > 0 && (!i || v > pos[i - 1])), '人物與舞台的程式順序不對');
/* 5b. 2026-12-25：櫃檯人物全部是人，佈景裡也不放動物；每一位都有名字和專長，節日面板排得到每個節日（2026-12-26 增加到十二位） */
ok(C.STAFF.length === 12 && C.STAFF.every(k => C.WHO[k] && C.WHO[k].name && C.WHO[k].tag), '櫃檯服務人員應該是十二位');
for (const k of C.STAFF) ok(!/shell|antler|beak|wing|tail/.test(C.svg(k, { fit: 'uniform' }).match(/class="[^"]*"/g).join(' ')), k + ' 不應該有動物的部位');
for (const set of [A.PROP, A.MOVER]) for (const k of Object.keys(set)) ok(!/^(?:hawks?|gulls?|bats?|butterfly|rabbit|turtle|magpies|deer|bird)$/.test(k), '佈景不應該有動物：' + k);
ok(!/rabbit:|\bbat:/.test(read('festive.js')), '吊飾不應該有動物');
for (const k of Object.keys(F.FEST)) { ok(F.FEST[k].greet && F.FEST[k].vars, k + ' 缺問候語或配色'); ok(new RegExp("['\"]?" + k + "['\"]?:'").test(read('festive.js').split('const ICON=')[1].split('\n')[0]), k + ' 沒有圖示'); }
/* 6. 沒有把音樂、音效加回來 */
for (const f of ['cast.js', 'stage-art.js', 'stage.js', 'festive.js']) ok(!/AudioContext|new Audio\(|\.mp3|\.ogg/.test(read(f)), f + ' 不應該有聲音');
/* 7. 小驚喜的短句：數字都要出現在同一則會務提醒裡（不多寫） */
const tools = read('site-tools.js'), m = tools.match(/const BOOK = [\s\S]*?12: \[PLAN, MEETING\] \};/); ok(m, '找不到每月會務提醒');
const MONTHS = vm.runInNewContext('(function(){' + m[0] + ' return MONTHS})()'); ok(Object.keys(MONTHS).length === 12, '每月會務提醒不足 12 個月');
for (const list of Object.values(MONTHS)) for (const x of list) { ok(x[4] && x[2], '小提醒缺短句或問題：' + x[0]); (x[4].match(/\d+/g) || []).forEach(d => ok((x[0] + x[1]).includes(d), `「${x[4]}」的數字 ${d} 不在原本的提醒裡`)); }
console.log(`test-20261223-stage: ${n} 項通過`);

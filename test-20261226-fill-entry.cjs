'use strict';
/* 2026-12-26：線上填報併入數位櫃檯。
   1. 櫃檯主選單有「線上填報」，點了先看到可以辦哪些事、怎麼填，再進去填（fill-entry.js）。
   2. 入口的清單和填報網頁自己的清單（forms/src/catalog.js）一致，連過去的代號都存在。
   3. 填報網頁最上面有一列可以回櫃檯；右上角的「清除記憶」還在；下載前會先講還缺哪些必填資料，並可以直接回去補填。
   4. forms/index.html 是由 forms/src 組出來的，沒有人直接改成品。 */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), { execFileSync } = require('node:child_process');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const FE = require('./fill-entry.js');
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++; }, eq = (a, b, m) => { assert.equal(a, b, m); n++; };

/* ── 1. 清單和填報網頁一致 ── */
const cat = read('forms/src/catalog.js'), core = read('forms/src/core.js');
const order = JSON.parse(/const SCEN_ORDER = (\[[^\]]+\]);/.exec(cat)[1].replace(/'/g, '"'));
eq(Object.keys(FE.SCEN).sort().join(), order.slice().sort().join(), '入口列出的事項要和填報網頁的 SCEN_ORDER 一樣');
for (const k of order) {
  const m = new RegExp('\\n  ' + k + ": \\{ title: '([^']+)', sub: '([^']+)'").exec(cat); ok(m, `catalog.js 找不到 ${k}`);
  eq(FE.SCEN[k][0], m[1], `${k} 的名稱和填報網頁不同`); eq(FE.SCEN[k][1], m[2], `${k} 的說明和填報網頁不同`);
}
const hg = /const HOME_GROUPS = (\[\[.+?\]\]\]);/.exec(cat); ok(hg, 'catalog.js 找不到 HOME_GROUPS');
eq(JSON.stringify(FE.GROUPS.map(g => [g[0], g[1]])), JSON.stringify(JSON.parse(hg[1].replace(/'/g, '"'))), '分組要和填報網頁首頁一樣');
for (const [, ks, flow] of FE.GROUPS) if (flow) { eq(ks.length, 2); ok(new RegExp('\\n  ' + ks[1] + ": \\{[^\\n]*prev: '" + ks[0] + "'").test(cat), `${ks[0]} → ${ks[1]} 在填報網頁也是依序辦理`); }
eq(FE.LS_KEY, /const LS_KEY = '([^']+)'/.exec(core)[1], '讀上次進度用的名稱要和填報網頁存檔的名稱相同');
ok(/Object\.prototype\.hasOwnProperty\.call\(SCEN, k\)/.test(read('forms/src/main.js')) && /function openFromHash/.test(read('forms/src/main.js')), '填報網頁要認得 forms/#代號');

/* ── 2. 入口的內容 ── */
{
  const h = FE.html(null);
  for (const k of order) ok(h.includes(`href="forms/#${k}"`), `入口少了 ${k} 的連結`);
  ok(!/target=/.test(h), '入口用同一個分頁打開（手機上另開分頁很難回來）');
  ok(/怎麼填：三步/.test(h) && FE.STEPS.length === 3 && FE.STEPS.every(s => h.includes(s[0])), '要先講清楚怎麼填');
  ok(/清除記憶/.test(h) && /只存在您這台裝置/.test(h), '要提醒資料存在哪裡、公用電腦要清除');
  ok(/href="#forms"/.test(h), '只要空白表格的人，指到書表下載');
  ok(!/接著上次/.test(h), '沒有填過就不顯示接續');
  const r = FE.html({ name: '屏東縣<b>○○</b>協會', scen: 'renew' });
  ok(/接著上次的填寫/.test(r) && r.includes('href="forms/#renew"') && r.includes('&lt;b&gt;') && !r.includes('<b>○○</b>'), '接續上次：團體名稱要跳脫');
}
/* 上次進度：只讀團體名稱和正在辦的事；壞掉的資料不能讓頁面出錯 */
{
  const st = v => ({ getItem: k => (k === FE.LS_KEY ? v : null) });
  eq(FE.saved(st(null)), null); eq(FE.saved(st('')), null); eq(FE.saved(st('{壞掉')), null); eq(FE.saved(st('null')), null); eq(FE.saved(st('[]')), null);
  eq(FE.saved(st(JSON.stringify({ org: { name: '' }, ui: { view: 'home', scen: 'renew' } }))), null, '只是看過首頁、沒填東西：不算');
  eq(JSON.stringify(FE.saved(st(JSON.stringify({ org: { name: ' 屏東縣好鄰居協會 ' }, ui: { view: 'scen', scen: 'annual' } })))), JSON.stringify({ name: '屏東縣好鄰居協會', scen: 'annual' }));
  eq(FE.saved(st(JSON.stringify({ org: { name: 'x' }, ui: { scen: '不存在' } }))).scen, '', '代號不存在就只回首頁');
  eq(FE.saved(st(JSON.stringify({ org: { name: 5 }, ui: { view: 'scen', scen: 'board' } }))).scen, 'board');
  eq(FE.saved({ getItem() { throw new Error('不能讀'); } }), null, '瀏覽器不給讀也不能出錯');
  ok(FE.saved(st(JSON.stringify({ org: { name: '很'.repeat(80) }, ui: {} }))).name.length <= 30);
}

/* ── 3. 接線 ── */
{
  const html = read('index.html');
  ok(/<a href="#fill">線上填報<\/a>/.test(html), '主選單要有線上填報');
  ok(/const VIEWS=\[[^\]]*"fill"[^\]]*\]/.test(html) && /<section class="view" id="v-fill">/.test(html), '要有這一頁');
  ok(/if\(v==="fill"&&window\.FillEntry\)window\.FillEntry\.render\(\)/.test(html), '切到這一頁時要畫出內容');
  ok(/<script src="fill-entry\.js\?v=/.test(html), '要載入 fill-entry.js');
  ok(/<a class="task" href="#fill">.*線上填寫文件/.test(html), '首頁「線上填寫文件」先到櫃檯裡的入口');
  ok(/grid-template-columns:repeat\(5,1fr\)/.test(html), '手機主選單一排五個，九個項目兩排放完');
  const navN = (/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/.exec(html)[1].match(/<a href="#(?!admin)/g) || []).length; eq(navN, 9, '主選單九個項目');
}

/* ── 4. 填報網頁 ── */
{
  const shell = read('forms/src/shell.html'), css = read('forms/src/style.css'), built = read('forms/index.html');
  ok(/<div class="sitebar"><a href="\.\.\/index\.html#fill"/.test(shell) && /屏東縣人民團體數位櫃檯/.test(shell), '最上面要有回櫃檯的那一列');
  ok(shell.indexOf('class="sitebar"') < shell.indexOf('<header class="bar">'), '那一列在標題列上面');
  ok(/<header class="bar">[\s\S]*id="wipeBtn"[\s\S]*<\/header>/.test(shell) && /清除記憶/.test(shell), '右上角的「清除記憶」要留著');
  ok(/--pri:#B84A14/.test(css) && /--bg:#FFF6EE/.test(css), '顏色換成和櫃檯同一個色系');
  ok(!/#0f766e|rgba\(15,118,110/i.test(css), '舊的青綠色不應該還留著');
  /* 白底上的主色文字、主色底上的白字：對比要夠（4.5 以上） */
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  ok(ratio('#B84A14', '#FFFFFF') >= 4.5, '主色和白色的對比不夠：' + ratio('#B84A14', '#FFFFFF').toFixed(2));
  ok(ratio('#3A281D', '#FFF6EE') >= 7 && ratio('#7B6355', '#FFFFFF') >= 4.5 && ratio('#FFE9D6', '#3A281D') >= 7, '文字對比');
  ok(/html:not\(\.desk\) #tipBtn,html:not\(\.desk\) #fontBtn\{display:none\}/.test(css), '手機標題列留位置給標題');
  ok(/data-cmd="font"/.test(read('forms/src/main.js')) && /font\(\) \{/.test(read('forms/src/main.js')), '手機上放大字體改放在「更多」裡');
  const ck = read('forms/src/checks.js');
  ok(/ckall need/.test(ck) && /項必填資料沒填/.test(ck) && /data-cmd="toMissing"/.test(ck), '下載前要先講還缺哪些必填資料');
  ok(/已經填的部分：沒有發現格式或計算錯誤/.test(ck), '還有沒填的時候，綠色那一則要講清楚只檢查了已經填的部分');
  ok(/toMissing\(t\) \{/.test(read('forms/src/main.js')), '「回去補填」要有對應的動作');
  ok(/class="miss" data-cmd="toMissing" data-doc=/.test(read('forms/src/ui-views.js')), '每一份文件的「尚缺」可以直接按');
  /* 成品要和原始檔組出來的一樣 */
  const tmp = path.join(os.tmpdir(), 'forms-build-' + process.pid + '.html');
  try { execFileSync('python3', [path.join(__dirname, 'forms/src/build.py'), tmp], { stdio: 'pipe' }); eq(fs.readFileSync(tmp, 'utf8'), built, 'forms/index.html 要用 python3 forms/src/build.py 重新產生'); } finally { try { fs.unlinkSync(tmp); } catch (e) {} }
  const js = /<script>\n([\s\S]*)<\/script>\n<\/body>/.exec(built)[1]; new (require('node:vm').Script)(js); n++;
}
console.log('test-20261226-fill-entry ok：' + n + ' 項');

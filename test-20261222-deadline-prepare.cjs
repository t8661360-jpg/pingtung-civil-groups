/* 期限試算（deadline-calc.js）與送件準備（prepare.js）：
   1. 每一個期限引用的條文都真的存在，而且條文裡寫的天數和計算用的一致。
   2. 日期計算（含月底、跨年）正確，和 fact-calc.js 的算法一致。
   3. 送件準備每一份文件對到的範本檔名都存在，全站不再承諾線上送件或案件編號。 */
const assert = require('node:assert/strict'), fs = require('fs'), zlib = require('zlib');
const D = require('./deadline-calc.js');
const laws = JSON.parse(zlib.gunzipSync(fs.readFileSync(__dirname + '/data/statutes.json.gz'))).laws;
const art = (name, no) => { const v = Object.values(laws).find(x => x.name === name); assert(v, '找不到法規 ' + name); return v.articles[no]; };
const get = (k, d, on) => D.calc(k, d, on), at = (rows, w) => rows.find(r => r.what.includes(w));
for (const k of Object.keys(D.KINDS)) for (const on of [false, true]) for (const r of get(k, '2027-06-20', on)) {
  assert(r.what && r.how && r.law.length && (r.when || r.text), k);
  for (const l of r.law) assert(art(l.name.replace(/第\d+條$/, ''), l.no), l.name + ' 條文不存在');
}
const NEED = [['人民團體法', '26', '十五日前'], ['人民團體會務輔導辦法', '10', '十五日前'], ['人民團體會務輔導辦法', '11', '七日前'], ['人民團體會務輔導辦法', '12', '三十日'], ['人民團體會務輔導辦法', '18', '十五日'], ['人民團體選舉罷免辦法', '5', '十五日前'], ['人民團體選舉罷免辦法', '21', '一個月內'], ['人民團體選舉罷免辦法', '21', '三個月'], ['人民團體選舉罷免辦法', '17', '一個月內'], ['人民團體法', '54', '三十日內'], ['人民團體法', '55', '六個月'], ['人民團體法', '55', '三個月'], ['人民團體法', '10', '三十日內'], ['合作社法', '46', '七日前'], ['合作社法', '36', '十日前'], ['合作社法', '36', '一個月內']];
for (const [n, no, w] of NEED) assert(art(n, no).replace(/\s/g, '').includes(w), n + '第' + no + '條沒有「' + w + '」：' + art(n, no).slice(0, 120));
const day = r => D.iso(r.when);
{ const a = get('assembly', '2027-06-20', true);
  assert.equal(day(at(a, '審定會員名冊')), '2027-06-05'); assert.equal(day(at(a, '寄出開會通知')), '2027-06-05');
  const b = at(a, '第一次理事會'); assert.deepEqual([D.iso(b.from), day(b)], ['2027-06-27', '2027-07-04']);
  assert.equal(day(at(a, '紀錄報縣府')), '2027-07-20'); assert.equal(day(at(a, '名單報縣府')), '2027-07-20');
  assert(!get('assembly', '2027-06-20', false).some(r => /第一次理事會|移交/.test(r.what)), '沒有改選就不列選後的事'); }
assert.equal(day(at(get('board', '2027-01-03'), '開會通知')), '2026-12-27');
{ const t = get('term', '2027-02-28'), w = at(t, '辦理改選'); assert.deepEqual([D.iso(w.from), day(w)], ['2027-02-01', '2027-02-28']); assert.equal(day(at(t, '延長改選')), '2027-05-28'); }
assert.equal(day(at(get('vacancy', '2027-01-31'), '補選')), '2027-02-27'); assert.equal(day(at(get('vacancy', '2027-03-10'), '補選')), '2027-04-09');
assert.equal(day(at(get('permit', '2026-08-31'), '成立大會')), '2027-02-28'); assert.equal(day(at(get('coop', '2027-06-20'), '書面通知')), '2027-06-13');
assert.equal(D.calc('board', '2027-02-30'), null); assert.equal(D.calc('board', ''), null);
{ const x = D.ics(get('assembly', '2027-06-20', true), '開會員大會'); assert(/BEGIN:VCALENDAR\r\n/.test(x) && (x.match(/BEGIN:VEVENT/g) || []).length === 6 && /DTSTART;VALUE=DATE:20270605/.test(x) && !/undefined|Invalid/.test(x)); }
// 範本對照表
const src = fs.readFileSync(__dirname + '/prepare.js', 'utf8'), files = JSON.parse(fs.readFileSync(__dirname + '/data/forms-catalog.json', 'utf8')).files.map(f => f.f + '/' + f.name);
const used = [...src.matchAll(/one\('([^']+)', '([^']+)'\)/g)].map(m => m[1] + '/' + m[2]).concat([...src.matchAll(/\['[^']+', '([^']+)', '([^']+\.(?:docx|xlsx))'\]/g)].map(m => m[1] + '/' + m[2]));
assert(used.length > 35, '範本對照表太少：' + used.length); for (const u of used) assert(files.includes(u), '範本不存在：' + u);
for (const n of [1, 2, 4]) assert(fs.existsSync(__dirname + '/data/coop/forms-' + n + '.zip'));
// 每一份文件名稱都要對得上網站的應備文件（避免改名後對不到）
const page = fs.readFileSync(__dirname + '/index.html', 'utf8'), tpl = src.slice(src.indexOf('const TPL = {'), src.indexOf('const COOP'));
for (const m of tpl.matchAll(/^\s+'([a-z]-[a-z]+)': \{(.*)\},?$/gm)) { const at0 = page.indexOf('id:"' + m[1] + '"'), item = page.slice(at0, page.indexOf('\n', at0)); assert(at0 > 0, m[1]); for (const k of m[2].matchAll(/(?:^|, |\{ )'?([^\s':,{}[\]()]+)'?: (?=one|FIN|MIN|APPLY|INFORM|\[\[)/g)) assert(item.includes('"' + k[1] + '"'), m[1] + ' 沒有這份文件：' + k[1]); }
// 不再承諾線上送件
for (const f of ['index.html', 'round-fixes.js', 'clerk-roam.js']) { const t = fs.readFileSync(__dirname + '/' + f, 'utf8'); assert(!/前往線上申辦|送出後(取得|會有)案件編號|可以查辦理進度/.test(t), f + ' 還有線上送件的說法'); }
// 線上填報工具的直達連結都有對應的選單
const cat = fs.readFileSync(__dirname + '/forms/src/catalog.js', 'utf8'); for (const m of page.match(/const FORM_FLOW=\{([^}]+)\}/)[1].matchAll(/:'(\w+)'/g)) assert(new RegExp('\\n  ' + m[1] + ': \\{ title').test(cat), '填報工具沒有 ' + m[1]);
assert(/openFromHash\(\);/.test(fs.readFileSync(__dirname + '/forms/index.html', 'utf8')), '填報工具要重新建置');
console.log('deadline-prepare ok');

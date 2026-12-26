'use strict';
/* 2026-12-26 使用者指正：協會名稱要不要冠「屏東縣」，縣級和鄉鎮市級要同一套說法，不能把寫稿提醒講給民眾聽。 */
const assert=require('node:assert/strict'),fs=require('fs');
const r=require('./round-fixes.js'),A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const COUNTY=['屏東縣級協會名稱一定要加屏東縣嗎？','協會取名一定要冠屏東縣嗎','協會名稱前面要加縣名嗎','協會名稱不加屏東縣會被退件嗎','協會名稱可以用屏東開頭嗎'];
const TOWN=['潮州的協會名稱要不要加潮州鎮','協會名稱可以用屏東市嗎','協會名稱要加屏東縣潮州鎮嗎'];
for(const q of COUNTY)assert.equal((A(q)||{}).title,'屏東縣的協會，名稱請加上「屏東縣」',q);
for(const q of TOWN)assert.equal((A(q)||{}).title,'鄉鎮市的協會，名稱請加上「屏東縣」和鄉鎮市名',q);
for(const q of ['協會名稱要怎麼取','社團取名要注意什麼'])assert.match((A(q)||{}).title||'',/^協會名稱怎麼取/,q);
const LAW=/人民團體法|法律|法規|強制|硬性/;
for(const t of [true,false]){const x=r.regionNameAnswer(t);assert.match(x.summary,/^申請時，請在名稱最前面加上/);assert.match(x.summary,/內政部函釋說明/);assert.doesNotMatch(x.summary,LAW);assert.deepEqual(x.statutes.map(s=>s.title),['內政部台內社字第8906177號函']);}
/* 「怎麼取」問的是取名限制，保留第7條，但不說「沒有強制規定」 */
{const x=A('協會名稱要怎麼取');assert.match(x.summary,/人民團體法第7條/);assert.doesNotMatch(x.summary,/強制|硬性/);}
for(const q of ['公會名稱要加縣名嗎','社區發展協會名稱要加屏東縣嗎','協會要換名字怎麼辦','協會名稱可以用英文嗎','協會名稱可以用公司名字嗎'])assert.doesNotMatch((A(q)||{}).title||'',/名稱請加上|名稱怎麼取：前面/,q);
/* 正式網站會把縣級那一題換成題庫的函釋原題，原題也要給同一則答案，不能再顯示另一套說法 */
const O=require('./own-entry.js'),K=JSON.parse(fs.readFileSync(__dirname+'/data/knowledge.json','utf8')).rows,CANON='協會的名稱一定要加上「屏東縣」這類行政區域嗎？';
const kr=K.find(x=>x.title===CANON);assert.ok(kr);assert.doesNotMatch(kr.text,LAW);assert.deepEqual(JSON.parse(require('zlib').gunzipSync(fs.readFileSync(__dirname+'/data/knowledge.json.gz'))).rows.find(x=>x.title===CANON),kr);assert.equal(O.find(CANON,K),null);assert.equal((A(CANON)||{}).title,'屏東縣的協會，名稱請加上「屏東縣」');
/* 內部寫稿提醒不能出現在答案裡 */
for(const f of ['round-fixes.js','counter-upgrade.js','backlog-answers.js','gap-answers.js','gap-answers-2.js'])assert.doesNotMatch(fs.readFileSync(__dirname+'/'+f,'utf8'),/不應寫成法律|不應寫成法定/,f);
console.log('test-20261226-region-name OK');

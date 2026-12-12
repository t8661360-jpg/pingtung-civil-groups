'use strict';
// 2026-12-12 人民團體法112.02.08修正條文：知識庫三則函釋條目補充現行依據
const assert=require('assert');
const fs=require('fs');
const zlib=require('zlib');
const rows=JSON.parse(fs.readFileSync('data/knowledge.json','utf8')).rows;
const gz=JSON.parse(zlib.gunzipSync(fs.readFileSync('data/knowledge.json.gz')).toString()).rows;
const get=(list,t)=>{const r=list.find(x=>x.title===t);assert.ok(r,t);return r.text;};
for(const list of [rows,gz]){
  const notice=get(list,'開會通知可以用 LINE、電子郵件或傳真嗎？理監事可以用視訊參加會議並表決嗎？');
  assert.ok(notice.includes('不過這是修法前的說明'));
  assert.ok(notice.includes('人民團體法第29條第3項規定，理事會、監事會要用視訊開會，須先在章程訂明'));
  assert.ok(notice.includes('人民團體選舉罷免辦法第3條'));
  const charter=get(list,'章程要怎麼寫，理事會、監事會才能用視訊開會？');
  assert.ok(charter.includes('第25條第3項（會員大會）和第29條第3項（理事會、監事會）'));
  const english=get(list,'協會可以取英文名稱嗎？英文名稱會不會跟別的團體撞名？');
  assert.ok(english.includes('政府機關（構）、政府捐助的財團法人或營利團體'));
  assert.ok(!english.includes('不得讓人誤認與政府機關或營利團體有關'));
}
console.log('ok test-kb-statute-20261212');

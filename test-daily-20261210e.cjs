'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const ask=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
// 特休和年終一起問，年終那一半不能漏掉
for(const q of ['勞動契約特休年終怎麼算','員工的特休跟年終怎麼算']){
  const a=ask(q)||{};
  assert.match(a.summary||'',/年終獎金/,q);
  assert.ok((a.statutes||[]).some(x=>x.title==='勞動基準法第29條'),q);
}
// 只問特休的不加年終段落
const b=ask('協會員工特休幾天')||{};
assert.match(b.title||'',/特別休假/);
assert.doesNotMatch(b.summary||'',/年終獎金/);
console.log('ok test-daily-20261210e');

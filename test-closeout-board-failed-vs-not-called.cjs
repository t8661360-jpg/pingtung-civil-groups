const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {stalledOrdinaryDirectors:answer}=require('./meeting-convening-distinction');
test('distinguish non-convening from duly called but no-quorum association board meetings',()=>{
 const verify=(q,want)=>{
  const a=answer(q); assert.ok(a,q); assert.match(a.summary,want,q);
  const all=a.steps.flat().join(' '); assert.match(all,/無正當理由.*超過二個會次.*出席沒過半數.*三次以上.*指定一名理事/);
  assert.match(all,/過半數正式連署.*雙掛號.*15日內/);
  assert.ok(a.refs.some(x=>x.title.includes('1020287241')));
 };
 verify('協會理事會一直沒照章程開，理事長根本沒通知開會，會員可以怎麼做？',/每六個月至少一次/);
 verify('理事會不依規定召開怎麼辦',/若是一般協會/);
 verify('一般協會的理事會不依規定召開怎麼辦？',/會次、日期、通知/);
 verify('協會理事會連續兩次依法通知但出席不夠，理事長會自動解職嗎？',/不能單憑兩次流會/);
 verify('協會連續兩次理事會出席不足而流會，就一定要撤換理事長嗎？',/不能單憑兩次流會/);
 verify('協會理事會連續三次依規定開都流會，縣府可以派理事來召集嗎？',/三次以上.*得指定一名理事/);
 verify('協會理事會沒有過半數出席，和理事長根本不召集，是同一回事嗎？',/不是同一回事/);
 for(const q of ['合作社的理事會連續三次流會，理事長會自動解職嗎？','商業同業公會理事會一直沒照章程開，會員可以怎麼做？','協會會員大會跟理事會都開不成，怎麼辦？','協會理事會沒有過半數出席，做的決議有效嗎，事後補簽可以嗎','協會理事會通知要提前幾天？','協會理事會沒有流會，理事長會被解職嗎？','協會理事會連續兩次流會，理事要不要解任'])assert.equal(answer(q),null,q);
 assert.match(fs.readFileSync('index.html','utf8'),/verifiedStalledOrdinaryDirectors\?\.\(originalAsk\)/);
});

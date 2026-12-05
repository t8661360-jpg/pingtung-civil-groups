'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),f=require('./chair-candid-questions.js').commercialProxyMeetingDelivery;
test('同業公會代簽代舉手與會員大會代理數分開',()=>{
 let a=f('商業同業公會開理事會，有位理事今天沒空，叫同會的一位理事幫他代簽、代舉手，可不可以？');
 assert.match(a.summary,/不能代理.*代簽.*代舉手/);
 const b=f('同一個商業同業公會早上理事會想託另一位理事代去，下午會員代表大會則有親自到24位，13份書面委託且每個受託代表只代理一位。兩場能代理嗎，下午最多算幾份？');
 assert.match(b.summary,/不得代理.*最多 12 份.*先後/);
 const c=f('更正，不是理事會，是商業同業公會會員代表大會，親到26、書面委託13份，每個受託代表都只代一位且資格有效。可以都算嗎？');
 assert.match(c.summary,/最多 13 份.*在總量上限內/);
 const d=f('屏東縣商業同業公會共60代表，親自到39，另外收到21份委託，假設都是不出席的代表且每位受託人只收一份。總代理上限要多少、誰的委託能優先算、如果改成公會理事會可以通用嗎？');
 assert.match(d.summary,/不得代理.*最多 19 份/);
 assert.match(f('會議想請人代去，我沒有講是商業同業公會理事會還是會員代表大會。每人一份委託是否就都可以？').summary,/先確認是哪一種會議/);
 for(const q of ['一般協會會員大會可委託誰？不是商業同業公會。','商業同業公會理事因病辭職，候補如何遞補？','商業同業公會會員大會修章，親到26、代理13，26票過嗎？'])assert.equal(f(q),null);
});

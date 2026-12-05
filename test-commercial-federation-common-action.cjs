'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const f=require('./chair-candid-questions.js').commercialFederationCommonAction;
test('商業團體法第46條：聯合會、單一公會、縣商業會與核准的邊界',()=>{
 const direct='商業團體法第46條，全國商業同業公會聯合會可以要求所屬團體會員採取一致行為嗎？會員代表大會通過後還要誰核准？';
 for (const q of [direct,'各地公會組成的商業同業公會聯合會要讓下面公會一起採取做法，代表大會拍板後要機關核准嗎？'])assert.match(f(q).summary,/會員代表大會通過.*目的事業主管機關核准/);
 const neg='更正，不是縣商業會，也不是單一商業同業公會，而是全國商業同業公會聯合會。會員代表大會沒有通過，但目的事業機關口頭說沒意見，可以先辦嗎？';
 assert.match(f(neg).summary,/不能先辦/);assert.equal(f(neg).steps.length,1);
 const c='改問只有單一屏東縣商業同業公會，不是商業同業公會聯合會。會員代表大會通過，能否直接套商業團體法第46條一致行為？';
 assert.match(f(c).summary,/不能直接套用/);
 assert.match(f('縣商業會的直接入會公司可以派幾人、是負責人或經理人嗎？這家公司常年會費上限怎麼定？另問商業同業公會聯合會採取一致行為，報誰核准？').steps.flat().join(' '),/負責人或經理人.*最低額/);
 for (const q of ['一般協會財產處分，不是商業會，會員大會要怎麼表決？','縣商業會的公司會員如何派代表？','工業同業公會聯合會採取一致行為要誰核准？','商業同業公會聯合會可把售價統一調高嗎？會員代表大會通過了。','商業團體法第48條，聯合會會員代表大會統一做法要誰核准？'])assert.equal(f(q),null);
});

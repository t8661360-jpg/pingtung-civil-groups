const test=require('node:test'); const assert=require('node:assert/strict');
const f=require('./finance-separation').receiptDeposit;
test('association registration receipts cannot be netted against rent, formal and oral',()=>{
 for(const q of ['一般協會收了活動報名費新臺幣一萬元，能用其中三千元直接付場地費，只把七千存進協會戶嗎？','協會活動收一萬、場租付三千，出納可不可以直接從收到的錢扣，剩七千才進戶頭？','不是要問現金制或權責制，我們一般協會想收費一萬扣完支出，只拿七千去存，算不算收支坐抵？']){
 const r=f(q);assert.match(r.summary,/^不可以/);assert.match(r.steps.join(' '),/收據.*存根/);assert.match(r.refs[0].title,/第5、16、17條/);}
});
test('private pass-through not allowed, bookkeeping separate',()=>{
 const r=f('我們一般協會收費1萬、場租3千，能把全額先存總幹事私人帳戶，再付場租，只轉7千回協會？要不要開收據留存根、收入支出如何各記？');assert.match(r.summary,/不能用個人帳戶/);assert.match(r.steps.join(' '),/收入一萬元、支出三千元/);
});
test('full timely deposit to a permitted entity is allowed',()=>{
 for(const a of ['農會信用部','信用合作社','郵局'])assert.match(f('一般協會不扣場租，會費收入全額隨收隨存到協會名義的'+a+'帳戶，場租另行依法付款記帳，可以嗎？').summary,/^可以/);
});
test('other organizations, restricted grants, and withdrawal not intercepted',()=>{
 for(const q of ['商業公會活動收款扣完支出只把差額存入戶頭，這樣可以嗎？','我們信用合作社不是協會，活動收款扣完支出只把差額存入戶頭可以嗎？','一般協會補助收入直接扣完支出只存進差額行嗎？','一般協會收會費要開收據跟留存根嗎？提用存款要誰蓋章？'])assert.equal(f(q),null);
});

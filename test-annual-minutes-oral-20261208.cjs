const {test}=require('node:test');
const assert=require('node:assert/strict');
const {colloquialAnnualMinutes:f}=require('./association-ordinary-annual-accounts.js');
test('held assembly and rejected accounts respond to both filing and re-submission',()=>{
 for(const s of ['我們一般協會，大會都散會了但帳沒過，那份開會紀錄多久要送出去？','不是大會沒開，是我們一般協會會員大會開了也散會了，只是去年的帳當天沒過，紀錄要等下一次嗎？','不是理事會，也不是沒開，是我們一般協會開完會員大會，決算被打回；大會紀錄可以拖到再開那次嗎？']){
  const res=f(s);assert.ok(res,s);assert.match(res.summary,/實際閉會後 30 日/);assert.match(res.summary,/不能寫成已通過/);
 }
});
test('exclude real no meeting, co-op and unresolved terms',()=>{
 for(const s of ['一般協會年度會員大會根本沒開，決算沒過，紀錄多久送？','一般協會，會員大會開完，決算沒過，但後來大會已經正式通過，紀錄多久送？','一般協會不知道是否有開大會，決算被打回，紀錄多久送？','普通合作社大會開完，決算沒通過，紀錄多久送？'])assert.equal(f(s),null,s);
});

test('true correction of the same meeting clears the old closed status',()=>{
 const prev=f('我們一般協會，大會都散會了但帳沒過，那份開會紀錄多久要送出去？');
 const q='更正，原訂的年度會員大會根本沒有開，決算也沒表決，會議紀錄可以從原訂日期起算嗎？';
 assert.match(f(q,prev.annualAccountsContext).summary,/不能從原定或原訂日期/);
 assert.equal(f(q),null);
});

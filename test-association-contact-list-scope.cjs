const test=require('node:test'),assert=require('node:assert/strict');
const {distinguishAssociationContact:f}=require('./own-data-request.js');
test('third party list, negation, and safe follow-up',()=>{
 for(const q of ['我也是協會的人，想問能不能叫會務把整本連絡名單傳給我，裡面連大家的住家跟電話都有。','更正，不是我自己的電話，是協會其他會員的全本名冊和住址；我是普通會員，可以直接拿檔嗎？']){
  const a=f(q);assert.match(a.summary,/不能.*會員身分/);
  assert.match(f('那可以請協會先把住址遮住再給我嗎？',a.subjectAccessContext).summary,/不等於/);
 }
 assert.match(f('一般協會會員想看會員大會紀錄外，也想複製完整會員名冊電話、住址，再貼公開群，可以怎麼分開？').summary,/大會紀錄.*另外判斷/);
});
test('self rights separated; reporting and another organization remain on original routes',()=>{
 for(const q of ['換題，如果我只要查我的會員資料裡本人的聯絡號碼，不是查別人的，可以找協會申請嗎？','另問，我想查協會記在會員資料裡我的聯絡電話，不是要拿整份會員名冊。'])assert.match(f(q).summary,/核對身分.*本人/);
 for(const q of ['換題，我是普通合作社監事，要查銀行匯款水單，不能對公網貼。','一般協會已誤傳整份會員名冊電話，現在怎麼處理？','一般協會詢問選舉人名冊是否要公開電話','一般協會的會員我想更正我的電話'])assert.equal(f(q),null);
});

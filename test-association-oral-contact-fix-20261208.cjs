const test=require('node:test'),assert=require('node:assert/strict');
const {explicitPrivateContactSplit:r}=require('./association-own-contact-priority.js');
test('read denial and oral wrong number are corrections, not 15-day reads',()=>{
 for(const q of ['不是問查整本會員冊，我是要把我自己的聯絡電話改正；協會多久要處理？','我們會裡留我的手機寫錯了，我只想改自己的，那邊多久要回我這件事？']){
   const a=r(q);assert.match(a.summary,/30 日/);assert(!JSON.stringify(a).includes('15 日'));
 }
});
test('third party correction with no authority is not correction of own details',()=>{
 const a=r('更正，不是我的手機，是別位會員的；我沒有他的授權，還能替他要求改嗎？',{own:true,fix:true});
 assert.match(a.summary,/不能以自己/);assert.equal(a.subjectAccessContext,null);
});
test('own correction and bulk contact repost are separate requests',()=>{
 const a=r('一般協會會員想改自己的手機，又想另拿全體會員手機張貼群組；請分開說能不能做、自己資料決定的期限。');
 assert.match(a.summary,/30 日.*不能因此取得/);assert(a.refs.some(x=>x.source.endsWith('flno=20')));
});
test('narrow scope does not catch a lookup, a leak or a different holder',()=>{
 for(const q of ['協會會員可以查我自己的電話嗎？多久？','不是問查整本會員冊，我是要把我自己的聯絡電話改正；是縣府持有，多久要處理？','一般協會會員想改自己的手機，我的舊手機號碼已經外洩了怎麼通報？']){
  assert(!r(q)?.questionState?.focus?.startsWith('personal-data'));
 }
});

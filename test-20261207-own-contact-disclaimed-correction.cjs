const {test}=require('node:test'),a=require('node:assert/strict'),{route,explicitPrivateContactSplit:wide}=require('./association-own-contact-priority.js');
test('本人查閱：否定更正與全體名冊，口語瞧一下均不得改用30日',()=>{
 for(const f of [route,wide]){
  for(const q of [
   '咱們協會存的電話我想瞧一下到底記成啥，不是改電話，只問我自己那筆。找誰、幾天有答覆？',
   '不是要全體名冊，也不是要改資料；一般協會現在保管我的地址，我只想瞧一下本人欄位。這樣准駁應多久？']){
    const r=f(q);a.match(r?.summary??'',/15 日內/);a.doesNotMatch(JSON.stringify(r),/30 日內/);
    a.match(JSON.stringify(r.steps),/不要在小屏/);
  }
  a.doesNotMatch(f('一般協會的會員電話寫錯，我要更正自己的電話，受理後多久？')?.summary??'',/15 日內/);
  a.notEqual(f('一般協會我只想看本人電話，但也想看全體會員名冊，多久會答覆？')?.title,'只看本人聯絡資料：向持有資料的協會申請');
  a.notEqual(f('我要查閱我本人的電話，縣府與協會都有紀錄，多久？')?.title,'只看本人聯絡資料：向持有資料的協會申請');
 }
});

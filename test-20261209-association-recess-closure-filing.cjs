const test=require('node:test'),a=require('node:assert/strict');
const r=require('./association-ordinary-annual-accounts').meetingMinutesClockWithLateSignature;
test('same assembly recess does not start the minutes deadline under either word order',()=>{
 for(const q of ['一般協會會員大會實際還沒閉會，只宣布休會，隔天繼續同一場。會議紀錄要從第一次休會算三十天嗎？','我們協會昨天大會只停一下，隔天接著原本那一場，還沒有散會。紀錄是不是昨天就起算？','不是散會，是暫停同一場會員大會，後來還會接著開。我們一般協會，先問報備紀錄那個三十天有開始算嗎？'])
  a.match(r(q)?.summary??'',/尚未開始/);
});
test('use actual closure, keep rejected accounts on a closure-only correction and clear on new topic',()=>{
 const x=r('普通協會12月18日會員大會只宣布休會，12月20日接續同一場並實際閉會，當天決算沒有通過。紀錄、決算、監事意見要不要一起報？');
 a.match(x?.summary??'',/12月20日.*30日.*決算沒通過/);
 const y=r('更正只改一件：12月20日也沒有閉會，是同一場再休會，其他已表決的結果不變。紀錄三十天起算了嗎？',x.annualAccountsContext);
 a.match(y?.summary??'',/尚未開始.*決算沒通過/);
 const z=r('換題，普通協會12月18日會員大會當天已正式閉會，沒有再接續，會議紀錄的三十天從哪天算？',y.annualAccountsContext);
 a.match(z?.summary??'',/12月18日.*30日/);a.doesNotMatch(z.summary,/決算/);
 a.equal(r('換題，公會大會12月18日正式閉會，會議紀錄三十天從哪天算？',y.annualAccountsContext),null);
 a.equal(r('一般協會現在在問會員休會及保留會籍，可不可以？',y.annualAccountsContext),null);
 a.equal(r('一般協會大會不知道是否真的閉會，紀錄何時起算？',y.annualAccountsContext),null);
});
test('reject negative and conflicting dated closure facts',()=>{
 const q='一般協會會員大會不是12月18日正式閉會，只是休會會繼續開。會議紀錄三十天起算了嗎？';
 a.doesNotMatch(r(q)?.summary??'',/以你說的 12月18日/);
 const y='一般協會會員大會不是12月18日正式閉會，12月20日才正式閉會。會議紀錄三十天從哪天算？';
 a.match(r(y)?.summary??'',/12月20日/);
 a.equal(r('一般協會會員大會12月18日正式閉會，12月20日也正式閉會，會議紀錄三十天從哪天算？'),null);
});

const {test}=require('node:test'),a=require('node:assert/strict'),{meetingMinutesClockWithLateSignature:r}=require('./association-ordinary-annual-accounts');
test('same assembly during lunch or a pause has not started the filing clock',()=>{
 for(const q of ['一般協會會員大會中午休會沒閉會、下午原班人馬續開，紀錄期限現在起算嗎？','一般協會會員大會暫停，休息後繼續原場議程，現在可以算閉會後30日了嗎？','不是改期，也不是閉會。普通協會會員大會先停一下，會議紀錄報送期限開始了嗎？'])a.match(r(q).summary,/尚未開始/);
});
test('unvoted financial result and formal close stay separate',()=>{
 const prior=r('普通協會會員大會午間暫停，決算案還沒投；紀錄什麼時候報，決算可以先當通過送嗎？');
 a.match(prior.summary,/尚未開始.*決算沒表決/);
 const closed=r('更正，今天下午主席正式宣布普通協會大會閉會；其他都沒變，會議紀錄起算點是什麼？',prior.annualAccountsContext);
 a.match(closed.summary,/實際正式閉會.*閉會後30日/);a.doesNotMatch(closed.summary,/尚未開始/);
});
test('uncertain close asks only for closing status and respects change of topic',()=>{
 const uncertain=r('我們協會會員大會中午先停，我不知道主席有無正式閉會，也沒說是否同一場續開，能定何天起算嗎？');
 a.match(uncertain.summary,/還不能定起算日/);
 const ongoing=r('普通協會會員大會中場休會，主席還沒宣布正式閉會，稍後續開。紀錄現在開始算嗎？');
 a.match(ongoing.summary,/尚未開始/);
 a.equal(r('另外改問戶籍謄本申請費用',uncertain.annualAccountsContext),null);
 a.equal(r('商業同業公會大會中午還只是休會，紀錄開始算了嗎？'),null);
});
test('reporting without a vote does not block filing minutes after actual close',()=>{
 for(const q of ['我們是一般協會，會員大會中午只是休息，下午才正式閉會。決算只有報告沒有表決，大會紀錄是不是要等決算通過才送？','一般協會會員大會中午歇一下，下午才正式散會。去年帳只念一下沒舉手，紀錄可以等下回表決再送嗎？','決算先說沒投，一般協會會員大會下午才正式散會，中午不是散會，紀錄從哪算？']){
  const x=r(q);a.match(x.summary,/閉會後30日/);a.match(x.summary,/沒表決/);a.match(x.summary,/不必等決算/);
 }
 const missing=r('一般協會那場會員大會，午餐是歇一下下午繼續開。去年帳只念一下沒舉手，紀錄可以等下回表決再送嗎？'); a.match(missing.summary,/決算沒表決.*若這場已正式閉會.*請確認/);
 const first=r('一般協會會員大會下午才正式閉會，決算只報告沒投票，紀錄要等決算嗎？');
 const correction=r('更正，只改正式閉會，是隔天才正式宣布，原本決算沒投票不變。會議紀錄和決算各要怎麼處理？',first.annualAccountsContext);
 a.match(correction.summary,/閉會後30日.*不必等決算/);
 a.equal(r('商業同業公會大會下午才閉會，決算只報告沒投票，紀錄要等嗎？'),null);
});

const {test}=require('node:test'), a=require('node:assert/strict'), {route:r}=require('./association-mail-election-calendar.js');
test('exact date source and numbers give explicit outcomes',()=>{
 for(const q of ['一般協會章程允許通訊選理監事。理事會在開票前45天審定資格、名冊供會員看，紙本選票在30天前寄出，通訊辦法由理事會通過後報備，這幾項都符合嗎？','我們協會章程有寫可以郵寄選理事監事，四十五天前先把誰能投看完讓會員核對，三十天前寄紙票。是開票日往回算吧、辦法要誰過、縣府要不要報？']){
  const f=r(q);a.match(f.summary,/45 日審定資格，符合.*30 日寄紙票，符合/);a.match(f.steps[1][1],/主管機關備查/);
 }
 const f=r('一般協會章程有寫可以通訊改選，紙本選票只說在會員大會日前30天寄出，開票日沒說，可以嗎？');a.doesNotMatch(f.summary,/30 日寄紙票，符合/);a.match(f.summary,/只需確認實際開票日/);
 const cited=r('協會章程有寫可通訊改選，開票前45日審名冊、紙本選票開票日20日前才寄，能符合人民團體選舉罷免辦法第23條嗎？');a.match(cited.summary,/20 日寄紙票，不足/);
});
test('chapter absent, 20 days and LINE are checked separately, including a correction',()=>{
 const bad=r('一般協會章程已寫可以通訊改選，會員資格清查是開票前45天，但紙本票想改成開票前20天才寄，想用LINE取代紙票。辦法已理事會通過，還需什麼？');
 a.match(bad.summary,/20 日寄紙票，不足.*不能取代/);a.match(bad.steps[1][1],/仍要報/);
 const ok=r('補充，那紙票照三十天前寄，LINE只提醒會員，不做投票，是否可以？',bad.associationMailCalendarContext);
 a.match(ok.summary,/45 日.*30 日寄紙票，符合.*額外提醒/);a.doesNotMatch(ok.summary,/20 日/);
 const no=r('不是一般大會現場投票，是協會通訊改選。章程沒寫但理事會已經通過，開票前45天已審名冊、提前30天寄票。這樣還可以用通訊選嗎？');a.match(no.summary,/不能採通訊.*章程未訂/);
});
test('wrong subject, plain statute request and new topic do not inherit context',()=>{
 const f=r('協會章程允許理事通訊選舉，開票前45天名冊，30天前寄紙本選票，這樣可嗎？');
 for(const v of ['一般合作社社員代表通訊投票，紙本30日前寄嗎？','新題：協會的理事選舉現場名冊15日前審查嗎？','請查人民團體選舉罷免辦法第23條','一般協會可不可以把通訊選舉的全體會員名冊拍照轉傳？'])a.equal(r(v,f.associationMailCalendarContext),null);
});

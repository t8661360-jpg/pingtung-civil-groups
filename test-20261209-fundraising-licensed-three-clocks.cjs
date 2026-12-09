const test=require('node:test'),a=require('node:assert/strict'),{verifiedStageCorrection:r}=require('./charitable-fundraising-closeout');
test('既有許可、期滿但使用未完，先報一份；正好一萬元不可現金',()=>{
 const x=r('一般協會依法取得公益勸募許可，勸募活動期間已屆滿，使用計畫仍在執行尚未完竣。現在要辦哪個30日公告及報備，成果報告要同時交嗎？');
 a.match(x.summary,/翌日起30日/);a.match(JSON.stringify(x.steps),/成果期限還沒開始/);
 const y=r('一般協會已獲許可的公益勸募期滿但還沒用完，現在要公告？如果支出一筆正好一萬元，能不能手交現金？');
 a.match(JSON.stringify(y.steps),/不能用現金.*支票.*金融機構匯款/);
});
test('真正完竣及賸餘不可把發現餘額當新用途；同一案件更正保留時點',()=>{
 const x=r('一般社會團體拿公益勸募許可，募款已期滿，使用計畫也已完竣。第一個30日哪裡起算，成果要再報備嗎？賸餘想用到別案。');
 a.match(JSON.stringify(x.steps),/翌日起30日.*完竣後30日.*3個月內擬具同類目的/);
 const y=r('更正，前面說的賸餘不是想改不相干的用途，是原公益同類目的。完竣後才第二個月，還沒主管機關同意，這筆剩的錢現在能不能花？',x.fundCloseoutContext);
 a.match(y.summary,/同意前不能先花.*3個月.*3年/);
 a.equal(r('換題。一般協會只是收會費，不是公益勸募。',x.fundCloseoutContext),null);
});
test('計畫申請或尚未有許可，不搶原本的來源分流',()=>{
 for(const q of ['協會想取得公益勸募許可，想先問活動期滿、使用計畫還沒完竣時怎麼報備？','協會沒取得公益勸募許可，募款期滿、使用計畫還沒完竣時要報備嗎？'])a.equal(r(q),null,q);
});

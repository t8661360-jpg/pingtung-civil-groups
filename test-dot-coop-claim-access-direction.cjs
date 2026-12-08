const test=require('node:test'),assert=require('node:assert/strict'),{route}=require('./record-access-role-guard.js');
test('only cooperative debtor and no membership never grants section 37 access',()=>{
 for(const q of ['普通合作社，只有我欠合作社錢，我不是社員也不是合作社的債權人。能依合作社法第35條查閱帳簿嗎？','我不是社員，錢是我欠社裡的，不是社裡欠我。這樣能要求合作社讓我翻帳嗎？','想向普通合作社翻帳。我不是有錢等他還的人，也沒入社，是我向合作社借了錢。可以查他整本帳嗎？'])assert.match(route(q)?.summary??'',/不能依合作社法第37條/);
});
test('same borrower is an association member; keep the two bodies separate',()=>{
 const r=route('我欠普通合作社錢而且沒入社，要查合作社帳簿；但我另是一般協會的會員，要看協會的會員大會紀錄。兩邊各可不可以？');
 assert.match(r?.summary??'',/不能依合作社法第37條.*向該協會查閱會員大會會議紀錄/);
});
test('standalone creditor and oral correction after actual debtor answer',()=>{
 const r=route('更正，不是我欠普通合作社，是合作社欠我貨款，我仍不是社員。我要查帳簿，可以嗎？');assert.match(r?.summary??'',/債權人.*也可依第37條/);
 const corrected=route('更正，是合作社欠我貨款。',r.recordAccessRoleContext);assert.match(corrected?.summary??'',/也可依第37條/);
 assert.equal(route('換題：一般協會會員想查大會會議紀錄。',r.recordAccessRoleContext),null);
});
test('credit cooperative and unspecified direction retain baseline, do not guess',()=>{
 for(const q of ['信用合作社欠我貨款，我不是社員，想查帳簿。','普通合作社有借貸往來、我不是社員，要查帳簿，可嗎？','我是社員而且欠合作社錢，要查帳簿可以嗎？','我不是社員，合作社沒有欠我，我要查帳簿。','我不是社員，我欠合作社錢、合作社也欠我貨款，能查帳簿嗎？'])assert.equal(route(q),null);
});

test('explicit article remains an applied question; mark only when facts are decisive',()=>{
 const r=route('普通合作社，只有我欠合作社錢，我不是社員也不是合作社的債權人。能依合作社法第35條查閱帳簿嗎？');
 assert.equal(r?.questionState.focus,'cross-explicit-answer-gate');assert.match(r?.summary??'',/不能依合作社法第37條/);
 assert.equal(route('請告訴我合作社法第35條的條文原文。'),null);
});
test('borrower who says 會員 rather than 社員 is not granted access',()=>{
 const r=route('我不是會員也不是債權人，是欠款給合作社的人，能依合作社法查整本帳嗎？');
 assert.match(r?.summary??'',/不能依合作社法第37條/);
 assert.equal(route('我不是協會會員，合作社欠我貨款，想查合作社的帳簿。'),null);
});

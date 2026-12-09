const test=require('node:test');const assert=require('node:assert/strict');
const f=require('./association-ordinary-annual-accounts.js').completedAssemblyMinutesAndAccounts;
test('mentions approved annual accounts as context but asks when to send actual closed minutes',()=>{
 for(const q of ['一般社會團體已開完會員大會並通過去年決算，會議紀錄要從何時起多久報主管機關？','我們就是一般協會啦，去年帳會員都點頭了，大會散了，會議紀錄幾天內送縣府？','一般協會，會議紀錄幾天內報備？去年帳會員都點頭了，大會昨天閉會。'])assert.match(f(q)?.summary??'',/實際閉會後30日/);
});
test('already held but unvoted: record separately; do not file as approved',()=>{
 let x=f('一般協會大會昨天散會，財報還沒表決。紀錄幾天內送？財報可不可以說大會通過一起送？');assert.match(x?.summary??'',/30日/);assert.match(JSON.stringify(x.steps),/不能把未表決或未通過/);
});
test('leave other bodies, recess, and other topics to existing routes',()=>{
 for(const q of ['合作社社員大會已閉會、決算已通過，紀錄幾天內送？','一般協會理事會開完，決算已通過，紀錄幾天內送？','一般協會大會休會，決算未通過，紀錄幾天內報備？','一般協會已開完大會通過年度決算，決算幾天內送？','我們這個團體大會散了，決算已通過，紀錄幾天內報備？'])assert.equal(f(q),null);
});
require('node:test')('late signature stays distinct from actual closure and explicit recess',()=>{
 const a=require('node:assert/strict');
 const r=require('./association-ordinary-annual-accounts').meetingMinutesClockWithLateSignature;
 const x=r('一般協會會員大會12月10日已正式閉會，主席12月20日才簽名，會議紀錄的三十日從哪天開始算？');
 a.match(x.summary,/12月10日/);a.doesNotMatch(x.summary,/12月20日/);
 a.match(r('我們普通協會十號會員大會散會了，會議那份二十號才讓主席簽，送縣府要從散會算還是簽好了才算？').summary,/十號/);
 a.match(r('主席是20號簽，不是20號才散會，12月10日一般協會會員大會就結束，縣府多久內要收到紀錄？').summary,/12月10日/);
 a.match(r('更正，12月10日那天不是閉會，主席有宣布休會，會議下次要繼續；我沒說已經發了正式決議，30天開始算了嗎？',x.annualAccountsContext).summary,/尚未開始算/);
 a.equal(r('換問合作社社員大會12月10日閉會，主席20日才簽紀錄，從哪天算？',x.annualAccountsContext),null);
});

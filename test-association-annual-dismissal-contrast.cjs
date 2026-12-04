const {test}=require('node:test');
const assert=require('node:assert/strict');
const route=require('./association-ordinary-annual-accounts.js');
const ban=x=>{assert.equal(x?.annualAccountsContext?.stage,'rejected');assert.match(x.summary,/不能用理監事聯席決議/);assert.match(x.summary,/實際閉會後30日/);};
test('rejected accounts survive oral, negative and reordered phrases',()=>{
 for(const q of [
 '一般協會啦，大會開完了，去年那本帳被打回，理監事自己開會說好，這樣能不能送縣府當通過？',
 '我們是一般社團、還沒向法院登記。年終決算大會已經開了，但表決沒過，不是開不成，能先讓理監事聯席通過、再寄縣府嗎？',
 '理監事聯席會議可以先報備嗎？我們是一般協會，大會已開，去年決算被否決。',
 ])ban(route(q));
});
test('explicit real delay and short corrections keep the correct stage',()=>{
 const late=route('我們是一般協會，不是合作社。年度會員大會遇天災真的開不了，年度決算可先給誰審、之後要給誰追認、什麼時候報主管機關？');
 assert.match(late.summary,/追認後再報備/);assert.equal(late.annualAccountsContext.stage,'unheld');
 const fixed=route('更正，是我們實際開過大會但被否決。還能先報備嗎？',late.annualAccountsContext);ban(fixed);
 const reverse=route('更正，上一題其實大會因颱風沒開成，不是表決否決，現在能先由聯席通過再報嗎？',fixed.annualAccountsContext);
 assert.equal(reverse.annualAccountsContext.stage,'unheld');
});
test('a counterfactual and missing status do not turn into real facts',()=>{
 const both=route('一般協會，大會已開但決算被否決；如果大會因天災沒開成能先聯席嗎？');
 assert.equal(both.annualAccountsContext.stage,'rejected');assert.match(both.title,/兩種情況分開/);
 const unknown=route('一般協會年度決算要送縣府，但我不知道會員大會有沒有開、是否通過，怎麼處理？');
 assert.ok(!unknown?.annualAccountsContext?.annualVoteStatus);
 assert.ok(!route('一般合作社社員大會已開但決算被否決，能用聯席嗎？'));
 assert.ok(!route('商業同業公會的大會已開但決算被否決，能用聯席嗎？'));
});

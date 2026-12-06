const assert=require('node:assert/strict'),test=require('node:test');
const run=require('./requested-extraordinary-meeting').explicitAssociationPetitionClock;
const whole=x=>[x.summary,...x.steps.flat()].join();
const prefix='只有縣府立案的一般協會全體一百名會員';
const short=prefix+'，十九名會員連署請求開臨時會員大會，理事長已收件逾三十天沒開，能自己召集嗎？';
test('會員改成大會，不把前面的否定理事會拿來套十五天',()=>{
 const v=run('我們一般協會一百個會員有二十位連署，理事長已收但拖了三十一天；不是理事會，是會員大會。我們能自己召集嗎、寄書面該怎麼留憑據、多久算超過？');
 assert.match(whole(v),/20 人達人數門檻/);assert.match(whole(v),/30日內應把臨時會員大會開完/);
 assert.match(whole(v),/法院聲請許可/);assert.match(whole(v),/雙掛號/);assert.match(whole(v),/前一日送達/);
});
test('門檻十九不足、同題更正二十後重新計算',()=>{
 const v=run(short); assert.match(v.summary,/19 人不足/);assert.match(v.summary,/不啟動30日/);
 const w=run('更正，書面連署是二十位，理事長已簽收，但超過三十日還沒開完。',v.requestedMeetingContext);
 assert.match(w.summary,/20 人達人數門檻/);assert.match(w.summary,/指定一位理事/);assert.doesNotMatch(whole(w),/法院聲請/);
});
test('沒有實收日就不判逾期，另類或否定大會不接管',()=>{
 const v=run(prefix+'，二十位連署開臨時會員大會，找不到理事長簽收回執，從交寄日起算嗎？');
 assert.match(v.summary,/不從投郵日起算/);assert.match(v.summary,/不能判定是否超過期限/);
 assert.equal(run('合作社社員一百名二十五位連署開社員大會，十天有沒有寄通知？'),null);
 const b=run('換題：一般協會監事共四人有三位書面連署請開臨時監事會，監事會召集人已簽收。多久要開完？');
 assert.match(b.summary,/監事會召集人.*15日/);
});

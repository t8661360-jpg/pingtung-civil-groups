const assert=require('node:assert/strict'), m=require('./association-rescheduled-notice.js');
const examples=[
 '一般協會的定期會員大會延期，原定9月8日、改9月29日，原先委託書只寫9月8日，該重辦嗎？',
 '我們協會大會從九月八號挪成九月二十九號，那張說可以代我去的紙只寫八號，還能直接拿去用嗎？',
 '不是九月八日那場，改九月二十九；普通協會會員大會的委託只寫舊日期，能用嗎？',
 '普通協會大會從9月8日改到9月29日，舊委託書只寫9月8日，另外新通知和會後紀錄要各在什麼時點辦？'
];
for(const q of examples){
 const r=m.assemblyVenueOrDate(q);
 assert.match(r.summary,/只寫舊會期的委託書不要直接沿用/);
 assert.match(r.steps[0][1],/9月29日 為準，建議 9月14日/);
 assert.doesNotMatch(r.steps[0][1],/8月24日/);
 assert.match(r.steps[2][1],/實際閉會後30日/);
}
for(const q of [
 '一般合作社社員大會從9月8日改9月29日，原先委託書只寫9月8日，要重辦嗎？',
 '一般協會會員大會9月8日不改期，兩人同一日期寫委託書給一人，都能用嗎？',
 '商業同業公會會員大會原訂9月8日，各有一張代理書，改到9月29日還能用嗎？'
])assert.equal(m.assemblyVenueOrDate(q),null);
console.log('7 dated meeting and authorization cases passed');

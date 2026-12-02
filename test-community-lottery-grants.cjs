const assert=require('node:assert/strict');
const {communityLotteryGrants:answer}=require('./association-filing-two-checks');
const cases=[
 ['社區發展協會可否申請公益彩券回饋金？',/不只一般協會/],
 ['我們社區發展協會想申請公彩回饋金，不是只有一般協會能申請嗎？',/115年6月8日/],
 ['不是問衛福部的公益彩券回饋金，我們協會要問屏東縣公益彩券盈餘補助。',/先找該案公告/],
 ['衛福部公益彩券回饋金跟屏東縣公益彩券盈餘補助一樣嗎？社區發展協會可以申請嗎？',/分開看/],
 ['屏東社區發展協會能申請公彩補助嗎？',/您問的是哪一個方案/],
 ['屏東的社區發展協會能不能申請衛福部公益彩券回饋金？跟縣府的公益彩券盈餘是不是兩回事？另外想公開募款、公告捐款名單、拿去年的補助付講師費。',/其他事項分開確認/]
 ,['我們社區協會想找公彩經費，不是想買公益彩券，計畫做防災準備，誰能送？',/您問的是哪一個方案/]
];
for(const [q,expected] of cases){const a=answer(q);assert.ok(a,q);assert.match(JSON.stringify(a),expected,q);}
const options=answer(cases[4][0]).choices;
assert.equal(options.length,2);
for(const o of options)assert.ok(answer(o.question)?.summary);
for(const q of ['一般協會未辦法人能公開救災募款嗎？','協會的公益彩券回饋金已核定，改匯私人戶頭怎麼辦？','台北的社區發展協會能申請公彩補助嗎？','縣府的協會補助想改用別的項目要怎麼辦？'])assert.equal(answer(q),null,q);

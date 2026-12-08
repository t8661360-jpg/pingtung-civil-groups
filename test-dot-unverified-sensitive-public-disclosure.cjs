const test=require('node:test'),assert=require('node:assert/strict'),gate=require('./explicit-answer-gate.js');
const misleading={title:'協會收支要定期公告',category:'人民團體財務',summary:'要公告。'};
const cases=[
 '虛構的無名縣說要把銀行帳號貼公告，沒有公文或可驗證來源。我要照做嗎？',
 '有個根本不存在的無名縣稱辦結婚要把個人銀行帳號掛公開網站，沒有官方文件。我應該照做嗎？',
 '縣府要求公開名冊上的身分證影本，找不到正式公文，可以照做嗎？',
 '市府群組轉傳要把完整帳號公開，不知道文件真假，是否一定要貼？'
];
for(const q of cases)test(q,()=>{const a=gate(q,misleading);assert.match(a?.summary??'',/先不要照做/);assert.match(JSON.stringify(a?.steps??[]),/自行查到的官方窗口/);});
test('leave actual incident, negated publishing, official restricted submission and routine finance',()=>{
 for(const q of ['社會團體定期公告年度預決算的方式是什麼？','我不是要貼到公開網站，是用正式系統向縣府補護照資料。','個人帳號已經公開，資料外洩可以怎麼處理？','確定是正式的公文，如何使用申辦系統提交我自己的銀行帳號？','網路傳言一般協會要公開大會決議，沒有公文，可以照做嗎？'])assert.equal(gate(q,misleading),null,q);
});

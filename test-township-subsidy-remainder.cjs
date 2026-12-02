const assert=require('node:assert/strict');
const {townshipSubsidyRemainder:answer}=require('./association-filing-two-checks');
const q='社區發展協會辦活動向公所申請補助，結餘款可以留在協會嗎？';
const r=answer(q);assert.equal(r.choices.length,2);
assert.match(answer(r.choices[0].question).summary,/應繳回/);
assert.match(answer(r.choices[1].question).summary,/照該公所公告/);
assert.match(JSON.stringify(answer('社區協會委託鄉公所送縣府補助、核定函是縣府發，活動做完剩八千能留下一場？另外若是公所自己核，去找誰？')),/公所自行核定的另一筆/);
assert.match(answer('更正，另一筆是公所自己的案子，場租已付、有兩張發票、今年計畫結束、挪明年、要先補書面嗎？').summary,/不先假定可以跨年/);
assert.match(JSON.stringify(answer('我有縣府核定的公所轉送補助，還沒撥款，活動辦完沒用完，要繳回？')),/不等於手上已經有款要退/);
for(const q of ['協會想向公所問補助申請資格，理事長應用個人名義嗎？','普發現金在公所領不到怎麼辦？','協會公所租場地招標得標後還有結餘款','社區協會問衛福部公益彩券回饋金的補助剩餘、公所代收資料嗎？'])assert.equal(answer(q),null);
const both=[
 '同一個活動縣府核定未撥，公所核定已撥，協會想把結餘抵下一場，如何處理？',
 '縣府和公所各核一筆，我們做短期活動、只換地方、錢還沒都到、結餘能補下一場的印刷費嗎？',
 '這次公所自己發補助，另有縣府撥一筆、拍照片已報成果、需要補發票、想讓兩案餘額互抵，行嗎？',
 '同活動縣府未撥、公所已撥、收到主動捐贈、另想公開募款、要付講師、換場地、報餘款，請各說第一步。'
];
for(const q of both)assert.match(answer(q)?.title,/不要自行互抵/,q);
const inverted=answer('公所收件、縣府發核定函。協會結案剩五千，是退回縣府還是公所？');
assert.match(inverted.summary,/縣府核定、公所轉送/);assert.equal(inverted.choices,undefined);

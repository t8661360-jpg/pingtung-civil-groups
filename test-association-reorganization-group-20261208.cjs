const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./association-permit-status.js').organizationGroup;
test('ordered group needs five, files in time, and cannot use proxy',()=>{
 const r=f('協會限期整理小組只有四人，要補到多少、成員可以委託別人來開小組會、組成好幾天內報縣府？');
 a.match(r.summary,/少於五人/); a.match(r.summary,/30日/); a.match(JSON.stringify(r.steps),/不能替小組成員算出席/);
});
test('reorganization quorum and normal change are separate',()=>{
 const r=f('更正，只改成五位小組成員有三個人是本人到，另一位給委託書還是不要算，單問出席可不可以開，其它不變。',true);
 a.match(r.summary,/3 人已達/);
 a.equal(f('換一題，沒有縣府限期整理，是一般協會正常整屆改選，選出但還沒就任，交接哪天起算？',true),null);
 a.equal(f('我們協會一般內部分組可以指定組長嗎？'),null);
});
test('two people plus an invalid mandate do not make three',()=>{
 const r=f('縣府限期整理，小組五位。只有兩位本人、另一位託人持委託書，能成會嗎？可以代嗎？一個成員連兩次缺席怎麼辦，換人多久報，三個月做不完能展延嗎？');
 a.match(JSON.stringify(r.steps),/2 人不足額/);
 a.match(JSON.stringify(r.steps),/遞補後30日/);
});

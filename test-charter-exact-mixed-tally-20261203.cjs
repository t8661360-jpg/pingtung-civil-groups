const {explicitCharterMultiTally}=require('./association-charter-counted-consent');
const test=require('node:test'),a=require('node:assert/strict');
const examples=[
 '法院登記的協會會員大會要修章，會員總數84，現場43人，贊成32票，票夠嗎、若不足能不能傳LINE補票、要送縣府還是法院？',
 '法院法人協會改章程，有資格的84位，開會來了43個、32個同意，現在要不要重開、書面同意能不能補進這次票數、變更怎麼報？',
 '有法院法人證書的社團，會員八十四人，到場四十三位，三十二票說好改章程，這樣票夠嗎，事後補票能救嗎？'
];
test('three clear court-registered exact mixed tally queries',()=>{
 for(const q of examples){
  const v=explicitCharterMultiTally(q);
  a.equal(v?.charterVoteContext?.status,'member',q);
  a.match(v.summary,/沒有達標.*至少 33 人.*32 人.*LINE/s);
  a.match(JSON.stringify(v.steps),/至少需 56 份.*30日內.*法院/s);
 }
});
test('explicit correction becomes filed-only and unrelated facts are not guessed',()=>{
 const ctx=explicitCharterMultiTally(examples[0])?.charterVoteContext;
 const answer=explicitCharterMultiTally('更正，我們只是縣府立案沒法院登記，還是84人43到場32票；修章合格嗎、紀錄與新章程要不要分開送？',ctx);
 a.equal(answer?.charterVoteContext?.status,'filed');
 a.match(answer.summary,/達門檻.*至少 29 人/);
 a.match(JSON.stringify(answer.steps),/不另外做法院法人變更登記/);
 for(const q of [examples[0].replace('法院登記的協會','普通合作社'),examples[0]+' 包含同一人代投兩張委託。',examples[0].replace('現場43人','現場大概43人'),examples[0].replace('法院登記的協會','不確定法院登記的一般協會')])a.equal(explicitCharterMultiTally(q),null,q);
 a.ok(ctx);
});

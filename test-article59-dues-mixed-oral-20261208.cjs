const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./local-commercial-guild-enrolment.js').countyCommerceDues;
test('negative actor protects one quarter as group fee',()=>{
 a.match(f('是縣商會向公會本身收，不是向公司收，說要抽公會每年會費的四分之一，這比例可以嗎？').summary,/不能收 25%/);
});
test('paired member fees answered separately when minimum cannot be guessed',()=>{
 for(const q of ['屏東縣商業會想收團體會員公會常年會費的兩成半，也想收直接公司會員一筆；兩種上限是否一樣，比例是看誰的會費？','屏東縣商業會有一個本縣商業同業公會團體會員及無對應同業公會的直接會員公司。前者按常年會費25%，後者固定收四千。請分兩種會員資格、前者上限、後者可否未看標準就說合法、由誰決定章程標準。']){
  const r=f(q);a.match(r.summary,/不能收 25%/);a.match(JSON.stringify(r.steps),/最低額.*不能猜金額/);
 }
});
test('municipal contrast shares the statute, not the chapter or provincial ratios',()=>{
 a.match(f('換題，這是高雄市商業會的團體會員常年會費，也套屏東縣商業會同一條嗎？').summary,/第59條第1款.*10%到20%/);
 a.equal(f('高雄市商業會會員要罰欠費，也適用同一條嗎？'),null);
});

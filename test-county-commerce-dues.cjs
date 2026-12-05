const test=require('node:test'),assert=require('node:assert/strict'),{countyCommerce,countyCommerceDues}=require('./local-commercial-guild-enrolment.js');
test('commercial guild versus commerce association have different dues and representative tiers',()=>{
 for(const q of ['商業同業公會和縣商業會一起問：同業公會會員公司常年會費分級看什麼？縣商業會團體會員的常年會費怎麼算？','縣商業會說每個公會都要繳一筆，輪到公司繳它自己行業公會會費。公會繳商業會跟公司繳公會能用同一個級距嗎？']){
  const a=countyCommerceDues(q);
  assert.match(a.steps[0][1],/十分之一至十分之二.*最低金額.*每家派一位.*負責人或經理人/);
  assert.match(a.steps[1][1],/資本額並參照營業額.*一至七人/);
 }
 const r=countyCommerce('商業團體法下，縣商業會一個團體會員負擔經費比例影響代表人數。商業同業公會的公司會員也是這樣嗎、正式公司代表可以派幾位、往哪份章程查？');
 assert.match(r.steps[1][1],/一至七人.*會費等級.*公會章程/);
});
test('preserve only the clearly unchanged second organization arithmetic across corrections',()=>{
 const a=countyCommerceDues('甲縣商業會請團體會員繳常年會費及派代表；乙同業公會董事說要收新常年會費、60代表只到35、24票通過章程變更。請分開算甲經費與代表、乙誰應議決、成會及同意門檻、能不能先收、兩份章程和名冊能不能共用。');
 assert.match(a.steps[2][1],/40 位出席.*至少 24 票.*35 位、24 票.*沒有通過.*不能|40 位出席.*至少 24 票.*35 位、24 票.*沒有通過.*不得/);
 const b=countyCommerceDues('更正，甲是縣商業會具直接會員資格的公司，不是團體會員；乙商業同業公會的收費議案不變。甲會費的上限怎麼看、可以派幾位誰當代表，乙是否仍不能先收？',a.localGuildContext);
 assert.match(b.steps[0][1],/已更正甲是具直接會員資格的公司.*最低金額.*每家派一位/);
 assert.match(b.steps[2][1],/40 位出席.*35 位、24 票.*沒有通過/);
 assert.equal(countyCommerceDues('更正，乙改成只到41人，其他不變。可以收新常年會費嗎？',a.localGuildContext),null);
 assert.equal(countyCommerceDues('換一題，普通合作社社員大會改會費？',b.localGuildContext),null);
});

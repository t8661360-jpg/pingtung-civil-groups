const {test}=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./commercial-chamber-actor-seats');
test('confirmed city-company first asks actual capacity not proxy',()=>{
 for(const q of [
 '依商業團體法，沒有相應同業公會而已直接加入直轄市商業會的公司，可以派幾位會員代表？',
 '我們公司在直轄市，因為沒那一行的公會已直接進商業會，老闆跟經理能兩個都當代表投票嗎？',
 '我是問直轄市商業會，不是縣商業會，已直接入會的公司能派七個人嗎？']){
  const a=route(q);assert.match(a.summary,/直轄市商業會公司直接會員.*最多一位.*負責人或經理人/);
  assert.ok(a.refs.some(x=>x.source.endsWith('flno=57')));assert.ok(!a.refs.some(x=>x.source.endsWith('flno=55')));
 }
});
test('city company and county indirect separate; changing one preserves the other',()=>{
 const a=route('甲已直接加入直轄市商業會，乙已加入同業公會也想去縣商業會投票。兩家公司可各派幾人，乙可否只憑同業公會會員在縣商業會投票？');
 assert.match(a.summary,/甲｜直轄市商業會.*乙｜縣（市）商業會的投票資格：不可以只憑加入/);
 const b=route('只更正甲，不是直轄市商業會，是已直接入會的縣商業會公司會員，其他條件一樣：最多可派幾人？',a.commercialChamberActorContext);
 assert.match(b.summary,/甲｜縣（市）商業會.*最多一位.*乙｜縣（市）商業會的投票資格/);
 assert.equal(b.steps[1][1],a.steps[1][1]);
 const c=route('換題：公司是商業同業公會的會員，不是商業會的直接會員，問公司要派幾名代表參加該商業同業公會會員大會？',b.commercialChamberActorContext);
 assert.match(c.summary,/一至七位.*會費等級.*章程/);
 assert.doesNotMatch(c.summary,/甲｜|乙｜/);
});
test('bodies and seats are distinct; no fixed corporate seats for nonprofit members',()=>{
 const a=route('請分五件：直轄市商業會團體會員誰、公司直接會員條件、直接會員派幾位、團體會員代表名額依什麼、同業公會內公司代表是否可直接在縣商業會投票。');
 for(const x of [/依該團體規定直接入會/,/分攤經費比例按商業會章程/,/每家最多一位/,/不可以只憑加入/])assert.match(a.summary,x);
 for(const q of ['普通合作社每位法人社員能派幾位代表？','商業同業公會甲公司正式改派代表，原人的理事席次怎麼辦？','我還沒入會，尚未確認業別，直轄市商業會的公司可派幾位？'])assert.equal(route(q),null,q);
});

test('unknown body asks a minimal choice and stale button does not carry context',()=>{
 const a=route('同業公會和商業會還分不清，公司要派人投票，該問哪一種？');
 assert.equal(a.choices.length,3);
 for(const [i,x] of a.choices.entries()){
  assert.equal(route(x.question),null);
  assert.match(route(x.question,a.commercialChamberActorContext).summary,i===0?/一至七位/:/最多一位/);
 }
});

const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./vehicle-gift-and-registry');
test('frozen #230 does not confuse an association mark, a license plate, and title',()=>{
 for(const q of ['理事長的車可以掛協會的牌子嗎','理事長自己那台車能掛我們協會的牌子嗎']){
  const a=route(q); assert.match(a.summary,/不能掛他車/);assert.equal(a.choices.length,3);
  const x=a.choices.map(c=>route(c.question,a.vehicleRegistryContext).summary);
  assert.match(x[0],/不可以把協會另一輛車/); assert.match(x[1],/先取得協會授權/); assert.match(x[2],/辦理過戶/);
  assert.match(route('不是正式車牌，我是說只貼標誌。',a.vehicleRegistryContext).summary,/不會變更車主/);
  assert.match(route('更正，是想把車過戶給協會',a.vehicleRegistryContext).summary,/辦理過戶/);
 }
 assert.match(route('協會另一輛車的正式車牌能借掛到理事長的車上嗎').summary,/不可以/);
 assert.equal(route('我要辦協會牌子上的門牌變更'),null);
 assert.equal(route('我們協會的車牌號碼可以貼到群組嗎'),null);
 assert.equal(route('協會要不要補助買機車'),null);
});

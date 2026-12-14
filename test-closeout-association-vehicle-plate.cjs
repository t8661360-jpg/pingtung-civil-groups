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

test('an association name used for registration is not a visual mark',()=>{
 for(const q of ['協會不是社團法人，能不能用協會名義買車子登記','我們只有縣府立案，能用協會名義登記汽車嗎','沒有辦法人登記，協會名義可以登記機車嗎']){
  const a=route(q); const detail=a.steps.flat().join(' ');
  assert.match(detail,/請洽監理站/);
  assert.match(detail,/團體正式證明文件及財稅機關編配的統一編號/);
  assert.match(detail,/不能說一律不准或保證可登記/);
  assert.ok(a.refs.some(ref=>ref.title.includes('人民團體法第11條')));
  assert.doesNotMatch(a.title,/貼紙|標誌|車牌/);
  assert.match(detail,/新車領牌，已領牌中古車辦過戶/);
  assert.doesNotMatch(detail,/受贈|捐物/);
 }
 assert.match(route('私人車只貼協會名稱，這樣車主會變嗎').summary,/不會變更車主/);
});

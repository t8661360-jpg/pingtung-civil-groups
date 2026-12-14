const assert=require('node:assert/strict'),{test}=require('node:test');
const {priorityAnswer:answer}=require('./closeout-priority-answers.js');
test('尾牙與春酒分清可否用會費和是否需要另決議',()=>{
 for(const q of ['協會要辦尾牙用會費可以嗎，要不要理事會通過','一般協會的春酒用自籌款，要先經理事會決議嗎？']){
  const r=answer(q);assert.match(r?.category,/尾牙或春酒/);
  assert.match(r.summary,/正式會員活動.*計畫及預算.*私人聚餐/);
  assert.match(r.steps[0][1],/不是每筆都得另開理事會.*必要時回會員大會/);
  assert.match(r.steps[1][1],/補助.*核定計畫.*第17條/);
 }
});
test('補助簽送權限與機關指定附件各自核對',()=>{
 for(const q of ['協會申請補助的計畫書要理事會通過嗎，還是理事長簽就好','社會團體申請縣府補助，申請書是不是要先經理事會決議？']){
  const r=answer(q);assert.match(r?.category,/補助申請/);
  assert.match(r.summary,/不是理事長簽一下就一定能送/);
  assert.match(r.steps[0][1],/超出授權.*有權機關/);
  assert.match(r.steps[1][1],/第6點.*實施計畫.*經費概算.*該案公告要求附決議/);
 }
});
test('不把合作社、真正的混題、補助核銷及收費重導進這兩條',()=>{
 for(const q of ['合作社用會費辦尾牙要理事會通過嗎','協會申請補助的計畫書要理事會通過嗎？另外問合作社怎麼成立。','協會政府補助款能不能核銷尾牙，能不能不開理事會？','協會尾牙要向會員收報名費，理事會要先通過嗎？']){
  assert.doesNotMatch(answer(q)?.category||'',/尾牙或春酒|補助申請與內部授權/,q);
 }
});

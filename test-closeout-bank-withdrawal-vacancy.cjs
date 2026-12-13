const {test}=require('node:test');
const assert=require('node:assert/strict');
const {priorityAnswer}=require('./closeout-priority-answers.js');
const three=/團體負責人、秘書長或總幹事及財務人員共同在領款憑證蓋章/;
test('出缺不靠舊印鑑，合法替代負責人仍須共同簽章',()=>{
 for(const q of ['理事長辭職、新理事長還沒選出來前，協會的錢可以先用原印鑑領嗎','協會理事長請辭、補選還沒完成，能拿原印鑑去銀行提領嗎？']){
  const a=priorityAnswer(q);
  assert.match(a.summary,three);
  assert.match(a.summary,/理事會決議准辭/);
  assert.match(a.steps[0][1],/一個月內補選.*不足六個月.*代理/);
  assert.ok(a.refs.some(r=>r.source.includes('D0050097')&&r.source.endsWith('flno=17')));
 }
});
test('拒絕用印、跨團體、單純請假不可誤作理事長出缺',()=>{
 const a=priorityAnswer('理事長不肯蓋章，協會存款領不出來怎麼辦');
 assert.match(a.summary,three);
 assert.match(a.summary,/並不因此出缺/);
 for(const q of ['合作社理事長辭職，還沒選，能拿原印鑑提款嗎','協會理事長臨時請假，能拿原印鑑提款嗎']){
  assert.notEqual(priorityAnswer(q)?.title,'理事長出缺不能只拿原印鑑提款',q);
 }
});

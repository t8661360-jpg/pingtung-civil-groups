const {test}=require('node:test'),a=require('node:assert/strict');
const {priorityAnswer}=require('./closeout-priority-answers.js');
test('連任與改選欠報均回答',()=>{
 for(const q of ['我們協會理事長做兩屆了，章程沒寫限制，還有上次改選沒報備，現在可以再選他嗎','一般協會理事長連任兩屆，上次改選未報備，還能再當理事長嗎？']){
  const r=priorityAnswer(q);a.match(r?.summary,/連任一次.*連續兩屆正式當選.*不能直接再選/);a.match(r.summary,/沒報備.*不能.*當作沒發生/);
  a.match(r.steps[0][1],/不倒填日期.*有效或無效/);
 }
});
test('對照清算與財產限制',()=>{
 const r=priorityAnswer('合作社跟協會解散後剩餘財產的處理一樣嗎');
 a.match(r?.summary,/不一樣.*先清償/);
 a.match(r.steps[0][1],/第61條.*不是.*平均分.*不是第62條/);
 a.match(r.steps[1][1],/第44條.*不得.*自然人.*未辦法院法人登記.*第27條/);
});
test('社員兼任與股金會費分開',()=>{
 const r=priorityAnswer('合作社的社員可以同時是協會理事嗎，股金跟會費是不是分開算');
 a.match(r?.summary,/協會會員或會員代表.*帳務分開.*不互相抵繳/);
 a.match(r.steps[0][1],/合作社法第40條.*競爭關係/);
});
test('信用合作社、公會、單獨清算與普通改選問法不搶答',()=>{
 for(const q of ['信用合作社跟協會解散後剩餘財產的處理一樣嗎','商業同業公會理事長做兩屆沒報備還能再選？','協會解散後剩餘財產怎麼辦','協會改選沒報備怎麼補正？','合作社理事長可以連任幾屆？']){
  a.doesNotMatch(priorityAnswer(q)?.category||'',/連任與改選補報|解散剩餘財產|兼任與繳款/,q);
 }
});
test('已立案尚未法人登記，申請扣繳統編',()=>{
 const r=priorityAnswer('我們協會剛成立三個月，還沒有辦法人登記，可以申請統一編號嗎');
 a.match(r?.summary,/已由主管機關核准立案.*不必把法院法人登記當前置/);
 a.match(r.steps[1][1],/不代表已取得法人資格/);
});
test('印鑑要分現任與接任',()=>{
 const r=priorityAnswer('理事長的任期只剩兩個月，可以先換銀行印鑑嗎');
 a.match(r?.summary,/不表示.*一律不能.*尚未就任/);
 a.match(r.steps[1][1],/共同蓋章/);
});
test('尾牙費採同義用語',()=>{
 const r=priorityAnswer('協會想辦尾牙，經費可以用會費嗎，要不要經過理事會');
 a.match(r?.category,/尾牙或春酒/);
 a.match(r.steps[0][1],/不是每筆都得另開理事會/);
});

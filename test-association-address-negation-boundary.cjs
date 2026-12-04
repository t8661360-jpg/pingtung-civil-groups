const assert=require('node:assert/strict'),f=require('./association-address-steps.js');
for(const literal of ['還沒有辦法院法人登記','沒有在法院辦理法人登記','尚未辦理法院法人登記']){
 const a=f('一般協會會址搬了，地址寫在章程裡，'+literal+'。要不要修章、要多少人同意、何時報縣府？');
 assert.match(a.summary,/尚無法院法人登記/);
 assert.match(a.steps.flat().join(' '),/過半數出席，出席者三分之二以上同意/);
 assert.doesNotMatch(a.steps.flat().join(' '),/法院法人登記是另一本資料/);
}
const mail=f('一般協會只改通訊地址，不更動章程和登記會址，可以不要改正式會址嗎？');
assert.match(mail.title,/只改收信地址/);assert.doesNotMatch(mail.summary,/先經理事會決議/);
assert.equal(f('商業同業公會只改通訊地址，不更動章程和登記會址'),null);
const corp=f('已辦法院法人登記的協會正式搬會址，要找法院嗎？');
assert.match(corp.summary,/法院變更是兩件事/);
console.log('6 masked legal status and contact-only cases passed');

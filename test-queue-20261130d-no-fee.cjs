const assert=require('node:assert/strict');
const r=require('./round-fixes.js');
const ask=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
/* #184 協會可以不收會費嗎 → 既有已核對答案（人民團體法§33第2項、財務處理辦法§14），標成 queue-1130c 優先顯示 */
for(const q of ['協會可以不收會費嗎，章程沒寫怎麼辦','協會可以不收會費嗎','我們協會能不能免收會費','協會今年可以不收會費嗎','協會可不可以免收會費','社區發展協會可以不收常年會費嗎','協會入會費可以不收嗎']){
 const a=ask(q);assert.match(a?.title??'',/會費可以減免或打折嗎/,q);assert.equal(a.questionState.focus,'queue-1130c',q);assert.match(a.summary,/第33條/,q);assert.match(a.summary,/第14條/,q);
}
for(const q of ['會員不繳會費怎麼辦','常年會費可以不繳嗎','合作社可以不收股金嗎','會費收據可以手寫嗎'])assert.notEqual(ask(q)?.questionState?.focus,'queue-1130c',q);
console.log('queue-20261130d no-fee ok');
{const a=ask('協會可以不收會費嗎，章程沒寫怎麼辦');assert.match(a.summary,/第27條第1款/);assert.match(a.summary,/第54條/);assert.equal(a.guarded,true);
 assert.doesNotMatch(ask('協會可以不收會費嗎').summary,/第27條第1款/);console.log('queue-20261130d no-charter ok');}

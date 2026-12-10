const {test}=require('node:test'),assert=require('node:assert/strict'),route=require('./association-proxy-arrival');
const f=route.assistedElectionMark;
test('assisted mark actual presence and voter choice in oral and formal forms',()=>{
 for(const q of ['一般協會會員大會選監事，我有親自簽到，但手部身心障礙不能圈寫。能由現場指定的選務人員依我的選擇協助嗎？','我人有去一般協會選監事，手沒辦法在票上畫圈，想跟主持人說請被指定的工作人員幫我照意思畫一下，這樣可以嗎？']){
  assert.match(f(q)?.summary??'',/本人在場.*依|本人在場.*按你的意思代圈/);
 }
 assert.match(f('一般協會選監事，我本人有到也能自己圈、只嫌麻煩，可以要求選務員幫我圈嗎？').summary,/不適用第8條/);
});
test('two different proxy pathways in a mixed case; correction clears physical presence',()=>{
 const a=f('普通協會改選，甲本人有到因不識字不能圈，指定誰可以幫我圈？乙電話委託另一人，之後又本人來自己簽到，可以保持委託嗎？');
 assert.match(a.steps.flat().join(' '),/電話或語音不是書面.*先書面終止委託/);
 const b=route('更正同一場：我其實不是本人有到而需要協助，我是完全沒到現場，要請一個不是會員的家人幫我代投。那還能用指定選務人員代圈的方式嗎？',a.associationProxyArrival);
 assert.match(b.summary,/沒有出席，不適用第8條.*非會員家人不能/);
 assert.equal(route('換題，普通合作社我沒到，外人如何代圈？',b.associationProxyArrival),null);
});
test('do not transfer this rule to outside elections or ordinary legibility disputes',()=>{
 for(const q of ['普通合作社現場選舉我本人不識字，想請選務人員代圈？','一般協會改選，現場有一格寫得模糊，選務員如何判斷效力？','一般協會只開理事會，我要請主管機關指派人員幫我圈？']) assert.equal(f(q),null,q);
});

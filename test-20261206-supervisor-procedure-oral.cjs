const test=require('node:test'),assert=require('node:assert/strict');
const {proceduralResignation:r}=require('./association-supervisor-resignation-vote');
test('association monitor submits resignation; chair receipt and board do not replace supervisor resolution',()=>{
 for(const q of ['一般協會監事自願提出書面辭職，理事長收到並簽收後，是否還必須由監事會決議才能解任？','協會那個監事自己不做了，有交辭呈給會長。會長簽收就算他辭掉了嗎？','不是要罷免理事長，我們一般協會的監事自己寫辭呈。收到以後是理事會准、理事長准、還是監事會准？']){
  const a=r(q);assert.match(a.summary,/簽收辭呈不等於解任.*監事會決議/);assert.match(a.steps[0][1],/會員（代表）大會報告/);assert.ok(a.refs.some(x=>x.title==='人民團體選舉罷免辦法第27條'));
 }
});
test('voluntary and absence situations separate; alternates and roster updates each have their timing',()=>{
 const a=r('一般協會監事甲自願遞書面辭呈，監事乙則連著兩次無故沒到。兩人的程序各是什麼，未正式遞補的候補可否先投票，變更名冊還要不要向主管機關報？');
 assert.match(a.summary,/兩件事/);assert.match(a.steps[1][1],/連續兩次無故缺席.*監事會/);assert.match(a.steps[2][1],/尚未正式遞補.*30日內/);
 assert.match(r('一般協會監事連續兩次沒出席，其中一次請假有正當理由，他也沒有自請辭職。可以依法當成視同辭職嗎？').summary,/不能算無故缺席/);
});
test('wholly different institutions and numeric quorums keep their existing pathways',()=>{
 for(const q of ['商業同業公會監事向理事長交辭呈算辭職嗎？','一般協會四位在任監事，兩位出席，監事書面辭職可以通過嗎？','一般協會所有監事總辭，可以改選嗎？'])assert.equal(r(q),null);
});

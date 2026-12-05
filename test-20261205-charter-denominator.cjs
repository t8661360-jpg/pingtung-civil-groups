const test=require('node:test'),assert=require('node:assert/strict');
const {associationDirectorSeats:r}=require('./board-vacancy-seats');
test('compare both confirmed replacement counts and keep charter denominator on a follow-up',()=>{
 const q='另起新題：一般協會章程有9位理事，三人會員資格確定失效，還有一人只是說不想來、沒辭也沒退。候補補完剩6和剩5是否都要補選、出席不足等不等於出缺？';
 const a=r(q);assert.match(a.summary,/6／9.*已達三分之二.*5／9.*須補選 4/);assert.match(a.steps[0][1],/第23條即解任/);
 const b=r('承上，先不談全體補選。章程9席，候補照順序補完之後確認只有5位在任；這個人數是依章程9席的三分之二，還是依今天實際到場的人數？',a.boardSeatContext);
 assert.match(b.summary,/5／9.*須補選 4.*章程名額/);
});
test('ordinary numeric answer and three exclusions',()=>{
 assert.match(r('我們一般協會章程九位理事，任期內確實出缺，候補補完後只剩五位理事，要補選嗎？').summary,/5／9.*須補選 4/);
 for(const q of ['一般協會章程9位理事，只是理事會5個到場，沒有人辭職，該補選嗎？','一般合作社章程9位理事，候補補完只剩5位理事，要補選嗎？','一般協會章程9位理事，候補尚未補完，會上僅5位出席，現在要補選嗎？']){
  assert.notEqual(r(q)?.boardSeatContext?.directorStage,'verified-replacement');
 }
});

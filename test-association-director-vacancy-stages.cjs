const {test}=require('node:test');
const assert=require('node:assert/strict');
const {associationDirectorSeats:f}=require('./board-vacancy-seats.js');
test('opening vote shortage is not an in-term vacancy',()=>{
 for(const q of ['一般協會換屆，章程九個，開完票只選到六個就三分之二，缺的可以不要選嗎？不是上任後有人走。',
 '普通協會這次任期到了，改選按章程九位理事，現在當場開票只有六個；能不能用任內剩三分之二就不用補選，能不能直接報名冊？']){
  const r=f(q);assert.equal(r.boardSeatContext.directorStage,'initial');assert.match(r.summary,/不能用三分之二/);
 }
});
test('confirmed vacancy: fill four to nine, not one to the threshold',()=>{
 const r=f('一般協會啦，原本九個都正式上任了，當到一半有人走，備取全用掉現在剩五個，是再選一個就夠還是要補回九個？');
 assert.match(r.summary,/補選 4 席回到 9 席/);assert.match(r.summary,/大會依法補選/);
 const b=f('更正，已遞補完了，確認在任共六位，不是五位。一定要補選嗎？',r.boardSeatContext);
 assert.match(b.summary,/6\/9/);assert.match(b.summary,/已達三分之二.*剛好達到門檻/);
});
test('missing count and attendance are not a seat vacancy',()=>{
 const r=f('一般協會章程共九位理事，任期中已依法出缺但候補遞補後不確定剩幾人；要補選嗎？');
 assert.match(r.title,/核對/);assert.doesNotMatch(r.summary,/遞補後 0\//);
 const absent=f('一般協會的理事會沒有過半數到場，沒有任何人辭職，是否屬職位出缺要補選？');
 assert.match(absent.title,/出席不足/);
 assert.equal(f('普通合作社章程九名，候補依序遞補後剩五人，應補選嗎？'),null);
});

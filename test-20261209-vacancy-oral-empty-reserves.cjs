const test=require('node:test'),assert=require('node:assert/strict'),f=require('./board-vacancy-seats.js').associationDirectorSeats;
test('候補口語及否定出席保留職位；仍在任補四席，恰好到門檻不強制',()=>{
 const b=f('我們一般協會九個理事的位子，備的也都用完，現在只剩五個在做，是再選四個嗎？');
 assert.match(b?.summary??'',/補選 4 席/);
 const c=f('不是只來五個開會，是一般協會九個位置實際只剩五個在任，候補沒有了，該補幾個？',b.boardSeatContext);
 assert.match(c?.summary??'',/補選 4 席.*原任期/);
 const d=f('一般協會九席，候補都補完仍只有五位，還要問只補缺額還是改選整屆，以及下次可否請假找別人代開理事會？');
 assert.match(d?.summary??'',/補選 4 席/);assert.match(d.steps.flat().join(' '),/不得委託他人代理/);
 const e=f('更正，是六個在任，不是五個。一般協會章程理事九席，候補全用完，現在還一定要補選嗎？',d.boardSeatContext);
 assert.match(e?.summary??'',/仍在任 6 席.*不強制補選/);
});
test('真正到場問題與其他團體不強行套用協會補選',()=>{
 assert.doesNotMatch(f('一般協會章程九席，理事這次只來五位，其他都還在任，候補先不要動，是否需要補選？')?.summary??'',/補選 4 席/);
 assert.equal(f('普通合作社九個理事的位子，備的都用完，只剩五個在做，再選四個嗎？'),null);
 assert.equal(f('普通協會有五位理事出席，沒說章程總席數，候補全無，還要補選嗎？')?.boardSeatContext?.ordinaryOralReplacement,undefined);
});

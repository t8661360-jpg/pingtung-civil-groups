const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./commercial-assembly-separated-tallies.js');
test('same ordinary proposal yields the same arithmetic in three forms',()=>{
 for(const q of ['縣商業會代表大會是普通議案，不是修章。依法應到40，實到26，20票同意；這案過了嗎？','我們縣商業會大會一般案，應到四十，來了二十六，二十票說好，這樣有過嗎？','20票贊成，26位代表到，40位應到。這是縣商業會會員代表大會的普通提案，數字這樣有沒有過？']) {
  const a=route(q); assert.match(a.summary,/至少 21 位/);assert.match(a.summary,/同意至少 14 票，20 票也達標/);
 }
});
test('missing attendance stays undecided; records are distinct from the vote',()=>{
 const a=route('更正是同一場縣商業會代表大會普通案，依法應到40位，同意20票，但實際出席幾位我不知道。可以先告訴成會至少需要幾位嗎？');
 assert.match(a.summary,/至少需要 21 位/); assert.match(a.summary,/不能判斷/);
 const b=route('縣商業會先問大會普通案應到40、實到26、贊成20能過嗎；還想問散會後的會議紀錄送誰、最晚幾天寄？');
 assert.match(b.steps[1][1],/15 日.*各會員.*目的事業主管機關/);
 assert.equal(route('換一題，不是商業會，是一般協會，會員四十，出席二十，贊成二十，普通提案可以通過嗎？'),null);
});

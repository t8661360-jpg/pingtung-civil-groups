const test=require('node:test'), assert=require('node:assert/strict');
const {route}=require('./commercial-closure-oral');
test('colloquial temporary stop does not automatically lose membership or remove an officer',()=>{
 const a=route('我們商業同業公會那家店歇了一整年，查了還沒重新做生意，也不是永久停業。會員是不是直接沒了，還是理事會要先過再送？');
 assert.match(a.summary,/不會自動失去會籍/);assert.match(a.summary,/理事會通過才?後?才註銷/);assert.match(a.summary,/報團體主管機關備查，並分送原發證機關/);
});
test('multi-company separates one year, formal closure and shorter suspension',()=>{
 const a=route('這是商業同業公會：甲會員暫時停止營業滿一年沒復業，乙已正式廢業，丙只有暫停八個月還沒復業。三家都用停業一年後理事會註銷嗎？甲的資料送哪裡？');
 assert.match(a.steps[0][1],/不會自動失去/);assert.match(a.steps[1][1],/第14條應退會/);assert.match(a.steps[2][1],/還未滿一年/);
});
test('cross bodies and explicit isolated correction do not change the other company',()=>{
 const a=route('請把公會跟縣商業會案件分開。第一邊商業同業公會：甲暫停營業一年未復業、理事會還未決議；乙已正式廢業；丙停業已一年但上週復業。甲能否馬上刪、應由誰查明與決定、之後送哪兩個機關、乙應否退會、丙能否依停一年註銷？第二邊縣商業會：公司的直接會員丁停了十個月仍未復業、戊停業一年經查證且理事會通過；丁可否依停一年註銷、戊要怎麼報、戊原派代表擔任理事是否依法解任。戊決議是否完成報備我不確定，哪些事已能先說、還缺哪個證據？');
 assert.equal(a.steps.length,5);assert.match(a.steps[4][1],/當時尚未復業/);assert.match(a.steps[4][1],/第25條解任/);
 const b=route('只更正上一題縣商業會的戊：現在確認其實早已復業，這個事實只有戊變，其他公司不變。那原先用停業滿一年仍未復業處理戊，還看同一個法定前提嗎？',a.commercialClosureOralContext);
 assert.equal(b.steps.length,1);assert.equal(b.commercialClosureOralContext['甲'],'pending');assert.equal(b.commercialClosureOralContext['戊'],'resumed');assert.match(b.summary,/核對復業日、決議及實際註銷日/);
});
test('non-expansion for unrelated facility stop, cooperative and accounting',()=>{
 for(const q of ['商業同業公會要停辦公會自己辦的事業，會員大會需要決議嗎？','換題，不是商業同業公會，是一般協會會員大會紀錄幾天報送？','商業同業公會的公司停業了，入會費及常年費可退還嗎？','商業同業公會會員停業滿一年仍未復業，請算這次代理出席和投票門檻？'])assert.equal(route(q),null);
});

const test=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-regional-preassembly.js');
test('trade guild colloquial 301 and lower 299 use the correct law',()=>{
 for(const q of ['商業同業公會會員代表301人，能分區開預備會議？','我們是同業公會，不是縣商業會，代表有三百零一個，能先按區開小會選人嗎？']){
 const a=route(q);assert.match(a.summary,/301 名.*可以/);assert.match(a.steps[0][1],/理事會通過.*備查/);
 }
 const b=route('只換甲的人數：商業同業公會是299人而不是301人，還可依商業團體法第三十條分區開嗎？');
 assert.match(b.summary,/299 名.*不能/);
});
test('two commercial bodies use separate denominators and correct followup scope',()=>{
 const a=route('甲商業同業公會會員代表301人；乙屏東縣商業會直屬公司行號代表301人，另有團體會員代表20人。能不能都分區開預備會議？團體會員也一起嗎？');
 assert.equal(a.steps.length,2);assert.match(a.steps[1][1],/301 名.*可以.*團體會員代表不併入.*再與團體會員原派代表合開/);
 const q='更正剛才乙案：並不是直屬公司行號派301位，是直屬公司行號299位，團體會員派22位，共321位；甲仍301位。現在兩邊各能不能依分區預備會方式辦？';
 assert.equal(route(q),null);
 const b=route(q,a.regionalPreassemblyContext);assert.match(b.steps[0][1],/301 名.*可以/);assert.match(b.steps[1][1],/299 名.*不能/);
});
test('total alone, unrelated organization, and separately asked proxy are not guessed or swallowed',()=>{
 const a=route('屏東縣商業會共有321位會員代表，能分區辦預備會議嗎？');assert.match(a.summary,/需要核對直接加入/);
 const b=route('商業同業公會會員代表恰有300名，分區開預備會議嗎？');assert.match(b.summary,/先以名冊和章程請主管機關確認/);
 assert.equal(route('一般協會會員代表301人，可以分區開預備會議嗎？'),null);
 assert.equal(route('商業同業公會會員大會代表代理出席的上限是多少？'),null);
});

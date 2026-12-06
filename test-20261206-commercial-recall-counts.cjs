const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./commercial-recall-counts');
const two='請把兩個團體拆開：縣商業會40位有效代表、4人提罷免理事、27出席、18票同意，判斷提案、出席、同意能不能過；同業公會另外一場也是罷免，有40位、4人提，沒說實到、但知道20票同意，判斷提案、至少要幾人到、要問什麼才可算通過；兩邊都已散會，分別說兩場會議紀錄要在何時、給哪類會員和機關；最後說目的事業主管機關能否直接依第67條撤免理事，以及縣府撤免需不需要報上級。';
test('numeric and spoken equivalent: petition met, absent quorum cannot be fixed by consent',()=>{
 for(const q of ['商業同業公會會員大會要罷免一位涉嫌違反商業團體法的理事，合法代表40人，會員代表4人提出，出席26人，20人同意，表決能成立嗎？','我們商業同業公會想撤掉一位違法的理事，四十位代表裡四個提，二十六個到，二十個點頭，這樣有過嗎？','先講結果：二十票贊成，二十六位到場，四位代表提出，全體有效代表四十。不是改選，是商業同業公會對涉嫌營私舞弊的理事罷免，是否達法定門檻？']){const a=route(q);assert.deepEqual(a.commercialRecallCountsContext.guild,[40,4,26,20]);assert.match(a.summary,/4 位達標.*26 位不足.*不能通過/);}
});
test('three requirements and minutes plus supervisor authority independent',()=>{
 const a=route(two);assert.deepEqual(a.commercialRecallCountsContext,{commerce:[40,4,27,18],guild:[40,4,null,20]});assert.match(a.steps[0][1],/已達三道人數門檻/);assert.match(a.steps[1][1],/只需補數字|還缺有效出席人數/);assert.match(a.steps[2][1],/15 日.*未到者/);assert.match(a.steps[3][1],/上級.*第1到3款.*不能因此自行撤免/);
});
test('correction for one body only preserves the other, not a different meeting',()=>{
 const a=route('更正上一題，只更新商業同業公會：剛確認實到26位，不是縣商業會。商業同業公會的四人提出、二十票贊成都沒改；現在可以成立嗎？',route(two).commercialRecallCountsContext);assert.deepEqual(a.commercialRecallCountsContext,{commerce:[40,4,27,18],guild:[40,4,26,20]});assert.match(a.summary,/26 位不足.*不能通過/);assert.doesNotMatch(a.summary,/縣市商業會/);
 assert.equal(route('更正，商業同業公會另開一場，實到26人，前一次數字能當這場罷免嗎？',a.commercialRecallCountsContext),null);
});
test('only officer recalls, no cross organization or guessed receipt',()=>{
 const a=route('商業同業公會涉嫌營私舞弊的理事要罷免：40位有效代表、只有3位提出，27位到、19票贊成；想知道能不能通過、還要不要做會議紀錄？');assert.match(a.summary,/3 位不足.*不能通過/);assert.match(a.steps[1][1],/15 日/);
 for(const q of ['換成一般協會，並不是在問罷免。理事長收到過半數理事聯署召開臨時理事會，請問要幾天內開完？','商業同業公會罷免理事長的理事長一職，40位有效代表、4位提出、27位到場、20票同意，可以嗎？','商業同業公會罷免理事，40位有效代表、四人提、出席26，其中代理資格沒確認，20票贊成，可以嗎？','商業同業公會會員代表應到40、出席27、18票同意，普通案及修章能過嗎？'])assert.equal(route(q),null,q);
});

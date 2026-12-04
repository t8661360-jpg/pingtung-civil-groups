const assert=require('node:assert/strict');
const f=require('./association-assembly-recount.js').routeInitial;
let answer;
for (const q of [
 '一般協會有100名有投票權會員，開會員大會時剛好50人出席，這樣能開會表決嗎？',
 '我們協會可以投票的有一百個，來了剛好一半，這樣大會算有開成嗎？',
 '就是一般協會，大會一百個人算分母，真的只有五十個到，不是五十一個，這樣可不可以做決定？'
]){
 answer=f(q);assert(answer);assert.match(answer.summary,/至少51人.*現在50人.*不是過半/);
}
const newCount=f('更正，前面實到寫錯了：這一場只有51人到，沒有委託；可以開會，普通案要幾票才會過？',answer.initialAssemblyContext);
assert.match(newCount.summary,/51人均依法計入，出席門檻已達/);
assert.match(newCount.steps.at(-1)[1],/如果本案採出席過半同意.*26票.*較多數/);
assert.equal(newCount.initialAssemblyContext.withProxy,false);
for(const q of [
 '商業同業公會會員大會應到100人，只有50個到，能開會表決嗎？',
 '一般合作社社員大會應到100人，只有50個到，能開會表決嗎？',
 '我們協會有100名有投票權會員，請問每個會員能投幾票？',
 '一般協會有100名有投票權會員，預定開會員大會，能開會表決嗎？',
 '換個問題：一般協會的普通案要幾票？'
]) assert.equal(f(q,answer.initialAssemblyContext),null,q);
console.log('9 ordinary assembly quorum cases passed');

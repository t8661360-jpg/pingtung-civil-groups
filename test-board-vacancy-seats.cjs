const assert=require('node:assert/strict');
const {route:r,facts}=require('./board-vacancy-seats');
const a=r('我們是一般協會不是公會，章程明定三個理事名額要留給某群。現在其中一席出缺，同類候補排第二，第一票比較多但不屬於同類。要讓誰補？');
assert.match(a.summary,/非同類的候補票較多，也不能補/);
const b=r('另外九個理事補完剩六個，三個監事只剩一個也沒有候補。可以把兩邊合起來算三分之二，這次都不補選嗎？',a.boardSeatContext);
assert.match(b.steps[0][0],/理事 6\/9：已達/);
assert.match(b.steps[1][0],/監事 1\/3：未達/);
assert.match(b.steps[1][1],/補選足額/);
assert.deepEqual(facts('一般協會補了候補後，章程監事3位、現在只剩1位；理事法定9位、剩6位','理事'),{tot:9,cur:6});
const c=r('補一下，我們那席不是章程保障名額，只有發起時說希望多些女性。那同類候補還是一定要優先嗎？',b.boardSeatContext);
assert.match(c.summary,/口頭希望.*不會改變候補名次/);
const d=r('換個題目，現在是合作社，不是協會：理事剩六個，出缺先照誰排的順序，協會的三分之二也適用嗎？',c.boardSeatContext);
assert.match(d.title,/一半，不是三分之二/);
assert.match(d.steps[0][0],/還要確認/);
const e=r('我們那個人離開了，應該要換誰？',d.boardSeatContext);
assert.deepEqual(e.choices.map(x=>x.label),['理事','監事','理事會主席或監事會主席']);
assert.match(r(e.choices[0].question).summary,/候補理事/);
assert.match(r(e.choices[1].question).summary,/候補監事/);
assert.match(r(e.choices[2].question).summary,/未滿六個月/);
const f=r('一般協會補了候補後，章程監事3位、現在只剩1位；理事法定9位、剩6位，能當成同一個分母計算嗎？');
assert.match(f.steps[0][0],/理事 6\/9：已達/);
assert.match(f.steps[1][0],/監事 1\/3：未達/);
const g=r('合作社理事章程共12人，候補補完現任只剩6人。要補選嗎，跟一般協會是否同一門檻？');
assert.match(g.steps[0][0],/理事 6\/12：已達/);
assert.equal(r('換個題目，林邊鄉有哪些文化類團體？',g.boardSeatContext),null);
assert.equal(r('我們是信用合作社，理事只剩四人，不到半數要補選嗎？'),null);
assert.equal(r('協會理事會9人出席4人可以開會嗎？'),null);
assert.equal(r('協會理事長出缺還剩四個月要補選嗎？'),null);
console.log('Reserved seats, role-specific separate thresholds, typed follow-up and counterexamples');

assert.deepEqual(facts('合作社現任六個理事，想問怎麼遞補','理事'),{tot:null,cur:6});

const extra=r('一般協會依法修章生效，現在本屆理事從9席增為12席，現任9席都在，只有一位有資格的候補。新增3席是直接一次補選，還是候補先上？最後要補選幾個？');
assert.match(extra.summary,/新增 3 席.+先由 1 名.+剩下 2 席再辦補選/);
assert.match(extra.refs[0].source,/flno=14$/);
const spokenExtra=r('同一件，不是有人離職，是理事椅子從9加到12。能先挑兩位，再讓候補補剩的嗎？十個人在任已超過三分之二就能不補嗎、要補幾位？',extra.boardSeatContext);
assert.match(spokenExtra.summary,/剩下 2 席再辦補選/);
const vacancyAgain=r('更正，前面說錯了，章程沒有增加席位，是原本12席有3位辭職生效，只剩9位在任，有1位具資格候補。先怎麼遞補、遞補後是幾人、是否必定低於三分之二要補選、能不能用增加員額的規則？',spokenExtra.boardSeatContext);
assert.match(vacancyAgain.summary,/遞補後為 10 席.+不因此強制補選/);
assert.match(vacancyAgain.refs[0].source,/flno=17$/);
for(const q of ['換題：公司理事從9席增為12席，候補要不要先遞補？','普通合作社修章，理事從9席增為12席，候補要不要先遞補？','一般協會增席從9席增為12席的草案尚未生效，候補要不要先遞補？']){
 assert.ok(!r(q,extra.boardSeatContext)?.refs?.some(x=>/flno=14$/.test(x.source)),q);
}

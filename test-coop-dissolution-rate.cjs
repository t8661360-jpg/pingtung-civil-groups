
const {route}=require('./dissolution-numeric-tally');
const a=require('node:assert/strict');
const r=(q,p)=>route(q,p?.dissolutionTallyContext);
const first=r('重問，普通合作社不做了，社員大會只來七成，通過的人只有六成，這樣可以解散嗎？去年決算還要交嗎？');
a.match(first.summary,/不能/);
a.match(first.steps.flat().join(' '),/同意的成數要說明分母/);
a.match(first.steps.flat().join(' '),/承認後一個月內/);
const fix=r('更正，這次是80%有效出席，出席的人裡有70%同意。這樣呢？',first);
a.match(fix.summary,/達到/);a.equal(fix.dissolutionTallyContext.rateVotes.annual,true);
for(const q of [
 '我們是合作社，解散案70%出席，60%同意，可以嗎？',
 '普通合作社社員大會解散75%出席，出席社員裡66.6%同意，有過嗎？',
 '合作社社員大會解散，出席七成四，出席社員中九成同意，可以嗎？',
])a.match(r(q).summary,/不能/,q);
for(const q of [
 '我們是一般合作社，社員到了八成，出席社員中70%同意解散，這樣過嗎？',
 '普通合作社社員大會出席75%，出席的人之中有三分之二贊成解散，可以嗎？',
 '合作社解散，80%出席，全體社員中60%同意；有過嗎？',
])a.match(r(q).summary,/達到/,q);
a.match(r('普通合作社解散實到85%，去年決算何時交？').summary,/不能確認/);
a.match(r('合作社解散大概八成出席，出席社員中約七成同意，能送登記嗎？').summary,/約數/);
a.match(r('合作社解散，80%出席，全體社員90%同意；有過嗎？').summary,/對不起來/);
a.equal(r('普通合作社不是要解散，只問年度決算何時送監事？'),null);
a.equal(r('不是合作社，是商業同業公會，七成出席有六成同意解散？',first),null);
a.equal(r('不是普通合作社，是只有立案的協會，一共40人，26人出席、20人贊成解散，通過了嗎？',first).dissolutionTallyContext.kind,'filed');
console.log('Cooperative dissolution spoken and percent ratios, denominators, and annual filing pass');


const test=require('node:test');
const a=require('node:assert/strict'),{plainAssemblyQuorum:r}=require('./association-special-resolution-tally.js');
const first=r('我是一般協會，有92個會員，44個親自到，另有兩張有效書面委託但都同一人拿。會員大會足夠開始嗎，決算是不是可以寫通過？');
a.match(first.summary,/沒有過半.*47人.*最多出席45人/);
const change=r('如果把剛才一張改成另一個到場的會員代理，44親到加2張有效委託，總共92個人有權開會，這樣有沒有過半？',first.associationSpecialTallyContext);
a.match(change.summary,/沒有過半.*47人.*有效出席46人/);
a.match(r('一般協會有96個有權會員，47人親到、另一張有效書面代理，年度決算能先通過嗎、是否需要實際開完、未通過多久補報？').summary,/沒有過半.*49人.*有效出席48人/);
a.match(r('普通協會大會有71個有權會員、35人到，1個有效代理可以算嗎？年底決算提案18票會不會過？').summary,/36人.*已達出席.*19票.*18票不足/);
a.equal(r('換題，普通合作社有96個社員、47人親到，一張有效書面委託，可以開嗎？',first.associationSpecialTallyContext),null);
a.equal(r('一般協會100會員，50人親到、1張有效委託，修章要幾票？'),null);

const maybe=r('我們協會96個具有投票權的會員，47位親自到場，兩份書面委託還沒核對；有人說先開始開大會，萬一兩張都是同一人，會怎樣？');
a.match(maybe.summary,/若兩份都由同一位.*最多出席48人.*若是分由不同/);

test('missing proxy acknowledgment does not let exactly half an assembly vote',()=>{
 const x=r('一般協會開大會前發現應到一百名、五十個本人，委託書還沒拿到，可以照原議程先表決人事嗎？');
 a.match(x.summary,/不能成會.*應到100人，至少要51人.*有效出席50人/);
 const y=r('更正不是五十，是五十一人親到都核過，我說的是臨時要修章，33票，能不能先過後補議程？',x.associationSpecialTallyContext);
 a.match(y.summary,/51位核實親到.*34票.*33票還差1票.*不能事後補議程/);
 a.equal(r('合作社社員大會應到一百名、五十個本人，委託書還沒拿到，可以先表決？'),null);
});

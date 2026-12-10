const assert=require('node:assert/strict');
const {coopDeclinedElection:r}=require('./election-ballot-sequence.js');
for (const q of ['一般合作社理事當選，我收到當選通知後第六天書面回覆不接受，候補是不是照次序補上？','不是公告後第六天，我是收到當選通知後第六天才書面拒絕，一般合作社理事候補會遞補嗎？']){
 const a=r(q);assert.match(a.summary,/第6天.*候補人依次遞補/);assert.match(a.steps.flat().join(' '),/公告後七日內.*接到通知之日起七日內/);
}
const late=r('一般合作社理事當選，收到通知第八天才第一次書面拒絕，在此之前沒回覆，這還算不接受嗎？候補可以直接接嗎？');
assert.match(late.summary,/已視為接受.*不能.*遞補/);
const unknown=r('一般合作社理事選上不接受，收到通知但是想不起過幾天，也沒查書面，候補怎麼辦？');
assert.match(unknown.summary,/兩個不同的起算點/);
for(const q of ['信用合作社理事當選收到通知第六天書面不接受','一般協會理事當選收到通知第六天書面拒絕候補可以嗎','一般合作社理事已就任，書面辭職誰處理？','一般合作社理事選舉候補同票要再投票嗎？'])assert.equal(r(q),null,q);

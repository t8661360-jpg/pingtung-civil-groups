const test=require('node:test'), assert=require('node:assert/strict');
const {signatureWithdrawal:f,planned}=require('./association-recall-address-agenda');
const a='一般協會理事就任七個月，原選舉人63人，書面罷免連署21人有一人在提出後第二天合法撤回。剩下20位，還達門檻嗎？';
test('withdrawal boundary and separate received-original return deadline',()=>{
 const x=f(a); assert.match(x.summary,/21 人.*20 人.*不足/); assert.match(x.steps.flat().join(' '),/收到原罷免書起五日內.*副知主管機關/); assert.doesNotMatch(x.steps.flat().join(' '),/仍達標才送達/);
 const y=f('更正，原本是22人簽。',x.plannedRecallContext); assert.match(y.summary,/現有 21 人，達到/); assert.match(y.steps.flat().join(' '),/收件起十五日內.*收到影本起十五日內.*截止後十五日內/);
});
test('oral reordered negative, threshold and scope controls',()=>{
 const b='不是理事自己辭，是一般協會要罷免理事；他任職滿七個月，六十三位選舉人，二十一人簽，可是有人在送出後第二天抽掉一份，還能往下辦嗎？';
 assert.match(f(b).summary,/63 人.*20 人.*不足/);
 assert.match(f(a.replace('七個月','五個月')).summary,/未滿六個月，不得提出/);
 assert.match(f(a.replace('七個月','六個月')).summary,/有效撤回後/);
 assert.match(f(a.replace('第二天合法撤回。剩下20位','第四天撤回')).summary,/逾三日.*現有 21 人/);
 assert.equal(f(a.replace('一般協會','商業同業公會')),null);
 assert.equal(f('更正，改問章程。',f(a).plannedRecallContext),null);
 assert.ok(planned('一般協會要罷免理事，請問書面連署怎麼提出？'));
});
test('missing signer total or conflicting active numbers is not a verdict',()=>{
 assert.match(f(a.replace('原選舉人63人，','')).summary,/先確認原選舉人總數/);
 assert.match(f(a.replace('剩下20位','剩下22位')).summary,/先確認/);
 assert.match(f('一般協會理事任職七個月，63位原選舉人、21位簽，提出後第二日一人有效撤回。剩下20還夠嗎、協會收到原件起多久退還、要通知誰？').summary,/20 人，不足/);
});

test('a non-signer cannot retract, and known facts never manufacture fewer signatures',()=>{
 const n='一般協會罷免理事，原選舉人63人，原有21人連署，提出後第二天不是原簽署人撤回，其他人都沒有撤回，還能往下辦嗎？';
 assert.match(f(n).summary,/不是原簽署人.*現有 21 人/);
 assert.match(f(n.replace('還能往下辦','卻有人說剩20位，還能往下辦')).summary,/先確認/);
});

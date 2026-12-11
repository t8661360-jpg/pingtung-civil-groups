const test=require('node:test'),a=require('node:assert/strict'),route=require('./board-vacancy-seats').route;
const cases=[
'一般社會團體章程定理事9席，全數在任，3人請病假、2人請事假，理事會現場只有4位本人。一般議案能表決嗎？',
'一般協會理事會本來就九個、都還有在做，只是三個病假兩個有事，真的來的就四個。沒來的扣掉以後可以開會嗎？',
'不是只有四個在任，也沒有出缺。一般協會章程明訂九位理事，四個人親到，另五個都請假。明明有人請假，這樣分母可以扣掉嗎？',
'普通協會理事會，章程九個全在任，五個人依法請假，四個本人出席，請假的其中一個另交書面委託。今天能作決議嗎？紀錄應該列幾個出席還是請假？',
'一般社會團體章程定理事9席，全數在任，3人請病假、1人請事假，理事會有5位本人出席。一般議案3票贊成，已經達出席及票數門檻嗎？',
'另一個條件：一般協會章程9席，因為兩席確定出缺尚無候補，所以七位實際在任，四位本人來理事會。是用九人還是七人當分母，能直接過嗎？'];
test('the same charter quorum applies to formal, conversational, negated and proxy variants',()=>{
 for(const q of cases.slice(0,4)) a.match(route(q)?.summary??'',/章程定 9.*至少須有 5.*確認有 4.*未達.*請假不是出缺/);
 const r=route(cases[3]);a.match(JSON.stringify(r.steps),/委託書不算本人出席.*已請假者/);
 a.match(route(cases[4])?.summary??'',/確認有 5.*3 票達到/);
});
test('true vacancies do not establish approval under a lower denominator',()=>{
 const r=route(cases[5]);a.match(r?.summary??'',/章程定 9.*未達.*先請主管機關核對/);
 const x=route('一般協會理事會四位本人出席，另有一張委託書，章程有9席但不確定有效在任有幾位。現在能不能做決議、紀錄要怎麼寫？');
 a.match(x?.summary??'',/章程定 9.*確認有 4.*未達/);
 const y=route('補充：確定只有七位仍在任，其他條件照舊。',x.boardSeatContext);
 a.match(y?.summary??'',/章程定 9.*確認有 4.*未達/);
 a.equal(route('換題，普通合作社理事會9位，5位出席，3位同意，可以通過嗎？',x.boardSeatContext),null);
});

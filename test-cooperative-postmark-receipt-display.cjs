const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-election-postmark');
const start='普通合作社在社員大會現場選理監事，我是選舉人但沒出席，';
test('不把範例的收件日寫成當事人的實際收件日',()=>{
 for(const recv of ['、第四天主管機關收到書面異議','、第五天主管機關收到書面異議','、第六天主管機關收到書面異議','']){
  const answer=route(start+'會後第三天郵戳'+recv+'，算逾期嗎？');
  a.match(answer.summary,/第 3 日，在 3 日內/);
  a.doesNotMatch(JSON.stringify(answer),/第 [456] 日才送到/);
 }
 a.match(route(start+'會後第四天郵戳、第五天主管機關收到書面異議，算逾期嗎？').summary,/第 4 日.*已逾期/);
});
test('選實際郵戳時保留同場已知的普通決議，不把三日套成撤銷期限',()=>{
 const resp=route('普通合作社理監事現場改選我沒去，書面異議第三天掛號寄給主管機關第五天收到；同一場還表決買新設備，我也覺得決議的表決方法違反章程。兩件事期限一樣嗎？');
 a.match(resp.summary,/實際郵戳前，不能判/);a.match(resp.steps[1][1],/決議後一個月內書面/);
 const next=route(resp.choices[0].question,resp.cooperativeElectionPostmarkContext);
 a.match(next.summary,/3 日內/);a.match(next.steps[1][1],/決議後一個月內書面/);
 a.match(route('更正：郵戳是第四天。',next.cooperativeElectionPostmarkContext).summary,/第 4 日.*一個月/);
 for(const q of ['普通合作社開會買設備表決方法違反章程，我未出席，能撤銷嗎？','一般協會在大會現場選理監事，我沒出席，郵戳第三天可否提異議？','換新題：普通合作社開會要不要先通知？'])a.equal(route(q,next.cooperativeElectionPostmarkContext),null);
});

const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-election-postmark');
const start='普通合作社社員現場大會選理監事，我本人有選舉權但沒有出席。';
const ending='，還在期限內嗎？';
test('mailing postmark, not later arrival, and clearly absent speaker',()=>{
 const older=route(start+'會後第四天才把結果異議書掛號，郵戳也是第四天'+ending);
 a.match(older.summary,/第 4 日.*已逾期/);
 const plain=route('我們一般合作社那天現場選理事，我是有選權的社員，人沒去。不服結果的信第四天掛號，郵局章也是第四天，會不會太晚？');
 a.match(plain.summary,/第 4 日.*逾期/);
 const right=route('更正只改普通合作社的選舉異議：不是會後第四天寄，是會後第三天郵戳、第四天才送到主管機關。我仍未到場，其餘條件不變。這一件是否逾期？',older.cooperativeElectionPostmarkContext);
 a.match(right.summary,/第 3 日，在 3 日內.*不因收件較晚而逾期/);
});
test('distinct withdrawal clock retains the known ordinary act in a correction',()=>{
 const r=route('同一個普通合作社社員大會，我人都沒到場。現場選舉結果異議是會後第四天才郵寄，郵戳第四天；另有大會一般議案召集程序違章，我在決議後第二十天已書面交主管機關。這兩件分別還在期限內嗎？');
 a.match(r.steps[0][1],/第 4 日.*逾期/);a.match(r.steps[1][1],/第 20 日已書面提出，尚在一個月內/);
 const ch=route('更正：郵戳是第三天，不是原先的第四天。',r.cooperativeElectionPostmarkContext);
 a.match(ch.steps[0][1],/第 3 日，在 3 日內/);a.match(ch.steps[1][1],/第 20 日/);
});
test('missing postmark, attendance and other organizations do not get guessed',()=>{
 const r=route(start+'郵寄選舉結果異議，主管機關第四天收到，郵戳還不清楚，有逾期嗎？');
 a.match(r.summary,/不能判有沒有逾期/);a.equal(r.choices.length,2);
 a.match(route(r.choices[0].question,r.cooperativeElectionPostmarkContext).summary,/屬於 3 日內/);
 a.match(route(r.choices[1].question,r.cooperativeElectionPostmarkContext).summary,/已超過 3 日/);
 for(const q of ['信用合作社現場選理事，我沒出席，郵戳第四天可否異議？','一般協會現場選理事，我沒出席，郵戳第四天可否異議？','普通合作社現場選理事，我有到場，別的社員未出席。我對選舉異議第四天郵戳還有效嗎？', '更正：我有出席，郵戳第四天。','換新題：合作社會員辦決算何時報備？'])a.equal(route(q,r.cooperativeElectionPostmarkContext),null,q);
});

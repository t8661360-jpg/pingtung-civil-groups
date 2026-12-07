const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-election-postmark');
const lead='普通合作社在實體社員大會現場改選理監事，我有選舉資格但沒到場。';
const run=(s,c)=>route(lead+s+'，異議算逾期嗎？',c);
test('不靠標點區分郵戳和機關收件，保留雙向句序',()=>{
 for(const s of ['會後第三日郵戳第五日收到','第三天郵戳第五天才到主管機關','會後第三天郵戳第五天主管機關收到','第五日才收件郵戳是第三日','會後第三天郵戳、第五天主管機關收到','會後郵局章是第三日第五日機關才收到','開完會第三天蓋郵局章第五天縣府才拿到'])a.match(run(s).summary,/第 3 日，在 3 日內/,s);
 a.match(run('會後第四日郵戳第五日收到').summary,/第 4 日，超過 3 日/);
});
test('不明或互相矛盾時找郵戳而不猜；保留同場普通決議',()=>{
 for(const s of ['郵戳第五日收到但我沒看郵戳是哪天','郵戳第三日，另有郵戳第四日','機關第五日收到，但郵戳不清楚'])a.equal(run(s).choices?.length,2,s);
 const r=run('會後第三日郵戳第五日收到。同一場另有一般決議表決程序違章');
 a.match(r.summary,/第 3 日.*決議後一個月/);
 const k=route('更正：第四日郵戳第六日才到縣府。',r.cooperativeElectionPostmarkContext);
 a.match(k.summary,/第 4 日.*決議後一個月/);
 a.equal(route('信用合作社現場改選我有資格但沒去，第三天郵戳第五天收到，異議逾期嗎'),null);
 a.equal(route('普通合作社現場改選我有到場，第三天郵戳第五天收到，異議逾期嗎'),null);
});

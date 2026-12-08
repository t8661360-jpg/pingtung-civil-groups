const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./cooperative-election-postmark');
test('更正普通合作社同一場選舉實際缺席，不沿用到場異議',()=>{
 const q='更正上一題，普通合作社的那場選舉，我本人實際沒出席，仍對程序異議。結果宣布後第2天以書面寄出，要寄給誰、郵戳有算嗎？';
 const r=route(q);
 a.match(r.summary,/未出席.*會議後 3 日內.*主管機關.*郵戳/);
 a.match(r.summary,/未確認實際郵戳/);
 const next=route('更正上一題：確定是普通合作社，我沒有出席那場選舉，選務異議已寄出；會後第二天寄出的郵戳清楚。',r.cooperativeElectionPostmarkContext);
 a.match(next.summary,/第 2 日.*3 日內/);
});
test('未確認團體、否定缺席、另題及非集會方式不改走這一分流',()=>{
 for(const q of ['更正普通合作社那場選舉不是缺席，我實際到場；郵戳期限是什麼？','更正信用合作社那場選舉我沒去；郵寄異議？','更正合作社種類未知、那場選舉我沒去；郵戳？','更正普通合作社那場選舉是非會議方式，我沒出席，郵寄異議？','更正，另問：普通合作社那場選舉我沒出席，郵寄異議？','更正普通合作社那場選舉我沒有說沒出席，郵寄異議要看郵戳嗎？']) a.equal(route(q),null,q);
});

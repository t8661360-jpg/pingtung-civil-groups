const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./disciplinary-membership.js');
const start='一般合作社，不是信用合作社。社務會依法開成，理事、監事合計8人出席，5人同意除名。能刪名、不讓他投票嗎？';
test('five of eight is not enough and cannot be used to exclude a voter',()=>{
 const r=route(start);
 a.match(r.summary,/8 人計.*6 票.*5 票不足.*未通過.*不能.*刪名.*投票/);
 a.equal(r.refs.length,2);
});
test('oral phrasing and a vote correction keep the ordinary cooperative and correct denominator',()=>{
 const r=route('我們這不是信用合作社。章程有寫，社務會那天有八個理監事，人數合法，勾同意請那個社員離開的只有五個。能把他踢出去了嗎？');
 a.match(r.summary,/8 人計.*5 票不足/);
 const p=route('更正，同一個普通合作社，還是八名理監事出席，但贊成是六票，不是五票。用群組通知就好，還是得書面通知本人並報大會？',r.disciplinaryMembershipContext);
 a.match(p.summary,/6 票已達.*章程.*書面通知.*報告社員大會/);
});
test('unknown or impossible attendance is never inferred',()=>{
 const r=route('我們普通合作社，社務會成立了、五人贊成社員除名，章程有理由，但我不確定理事監事到底來幾人。能先不讓他投票嗎？');
 a.match(r.summary,/不能判定.*有效出席.*幾人.*不要/);
 const bad=route('普通合作社，社務會實際出席8人，9人同意除名。算通過嗎？');
 a.match(bad.summary,/不能判定.*核對點票/);
});
test('ceiling and organization reset are scoped to applicable context',()=>{
 const p=route('普通合作社，社務會實際出席6人，4票同意除名。可直接刪名嗎？');
 a.match(p.summary,/6 人計.*5 票.*4 票不足/);
 const r=route('換個問題，一般協會不是合作社，有會員違反章程，理事想除名。可以嗎？',p.disciplinaryMembershipContext);
 a.match(r.summary,/會員大會/);a.doesNotMatch(r.summary,/社務會/);
 a.equal(route('信用合作社，社務會實際出席8人，5人同意除名。',p.disciplinaryMembershipContext),null);
 a.equal(route('普通合作社，社務會實際出席8人，5人同意修電腦。',p.disciplinaryMembershipContext),null);
});

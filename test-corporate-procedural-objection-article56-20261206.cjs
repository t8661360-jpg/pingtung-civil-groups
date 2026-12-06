const {test}=require('node:test'),a=require('node:assert/strict');
const {corporateRemedy:f}=require('./meeting-objection-path');
const identity='已向法院登記的社團法人協會，';
const fail='不能依民法第56條第1項請求撤銷';
test('known oral attendance and no timely objection prevents procedural rescission',()=>{
 for(const q of [
 identity+'會員總會召集程序違規，我有出席但沒當場提出異議，決議後才兩個月，能按民法第56條向法院撤銷嗎？',
 '我們協會有法院的法人登記。兩個月前開總會，開會手續有問題，我人有去，當天都沒吭聲回家隔天才寄信，還能告請法院撤掉那個決議嗎？',
 identity+'總會召集程序不對，我坐在會場，現場沒說不行，現在才兩個月，能請法院撤銷嗎？',
 identity+'大會召集程序違反章程，我有到沒有當場異議，程序能請法院撤銷嗎？另外決議內容違反章程，是否一樣？'
 ]){const r=f(q);a.ok(r,q);a.ok(r.summary.includes(fail),q);a.equal(r.questionState.domain,'assembly-procedure-remedy');a.match(JSON.stringify(r.steps),/內容違反法令或章程者無效/);}
});
test('actual on-site procedural objection not negated by denying a late letter',()=>{
 const q='更正：我是法院登記協會的會員，當場有對總會召集程序表示異議，不是回家才寫信；距離決議兩個月，距縣府收到備查才一週。可否依民法第56條請法院撤銷，期限從何時開始？另外若是決議內容本身違反法律或章程，是一樣的效力嗎？';
 const r=f(q);a.match(r.summary,/可在決議日起三個月內向法院請求撤銷。.*不從縣府收件/);
 const late=f('更正，前面不是有當場反對，我只在會後寫電子郵件；這個會後抗議算當場異議嗎？',r.meetingObjectionContext);
 a.ok(late.summary.includes(fail));a.match(JSON.stringify(late.steps),/散會後才反對不取代/);
 const absent=f('更正，其實我沒有出席，可以向法院請求撤銷嗎？',late.meetingObjectionContext);
 a.match(JSON.stringify(absent.steps),/您未出席，不受在場異議的限制/);
});
test('unknown attendance, opposition to substance, stand-alone law and other entity remain distinct',()=>{
 const q=identity+'總會召集程序違章，我當場只有投反對票，能請法院撤銷嗎？';
 a.doesNotMatch(f(q).summary,/且您有在現場針對程序表示異議/);
 for(const q of ['民法第56條原文是什麼？','普通合作社社員大會程序違法，能申請撤銷嗎？','沒有在法院登記的普通協會總會程序違法，向法院撤銷嗎？',identity+'會員大會選舉程序違法、有當場異議，可以撤銷嗎？'])a.equal(f(q),null,q);
});

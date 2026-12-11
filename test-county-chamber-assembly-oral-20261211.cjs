const {test}=require('node:test'),a=require('node:assert/strict'),{countyOral:r}=require('./commercial-assembly-request.js');
const q='屏東縣商業會有緊急事故召集臨時會員代表大會，理事會已經決議，開會當日上午通知送達而且代表能適時到會。一定要跟一般協會一樣前1日嗎？';
test('express urgency, timely service and board approval use commercial notice',()=>{
 a.match(r(q).summary,/符合第28條.*沒有一律須前1日/);
 for(const v of [q.replace('有緊急事故','沒有緊急事故'),q.replace('通知送達','通知尚未送達'),q.replace('代表能適時','代表不能適時'),q.replace('屏東縣商業會','合作社')])a.equal(r(v),null,v);
});
test('one-fifth is inclusive, and authority may designate a director',()=>{
 const v='縣商業會有60位代表、正好12位請求開臨時會員代表大會，能請嗎？如果無法依法召集，是會員自己選人，還是主管機關指定誰？';
 a.match(r(v).summary,/至少 12 人；12 人已達/);
 a.match(JSON.stringify(r(v).steps),/主管機關得指定理事一人/);
 a.match(r(v.replace('12位','11位')).summary,/11 人未達/);
});

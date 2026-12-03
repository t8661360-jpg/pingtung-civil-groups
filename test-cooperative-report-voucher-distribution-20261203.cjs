const test=require('node:test'),a=require('node:assert/strict');
const {coopFinanceAccess,coopClosing}=require('./annual-finance-filing');
const cases=[
 '換個問題，普通合作社年度決算已被社員大會承認，準備送主管機關，也想把每張有社員帳戶的原始憑證整理給所有社員直接下載，可以嗎？',
 '我們一般合作社準備辦理決算備查，原始憑證有社員簽名，能不能寄給全體社員？',
 '普通合作社年度財報經社員大會承認後要報備，會計憑證能分享給大家嗎？'
];
test('answer both the statutory filing and independent bulk-sharing request',()=>{
 for(const q of cases){const r=coopFinanceAccess(q);
  a.match(r?.summary??'',/不要開放.*原始憑證.*一個月內/,q);
  a.match(r.steps[0][1],/第37條.*查閱法定書類.*不能據此/,q);
  a.ok(r.refs.some(x=>x.source.endsWith('flno=20')),q);
 }
});
test('do not turn official submission or limited inspection into an alleged bulk disclosure',()=>{
 a.equal(coopFinanceAccess('一般合作社決算已正式經社員大會承認，原始憑證要不要送主管機關備查？'),null);
 a.ok(coopClosing('一般合作社社員大會已承認決算，多久向主管機關報備？'));
 const r=coopFinanceAccess('普通合作社年度決算已經報備，社員想查閱法定財務報表');
 a.doesNotMatch(r.summary,/不要開放所有社員下載/);
 a.equal(coopFinanceAccess(cases[0].replace('普通合作社','信用合作社')),null);
});
test('group-chat translations and public links preserve both answers',()=>{
 for(const q of [
  '一般合作社的社員大會已通過去年決算，什麼時候書面送主管機關、社員要查看法定報表要不要先等回函、可不可以把有銀行帳號的原始憑證都發到社員群組？',
  '我們普通合作社的大會讓決算過了，啥時送政府，收據跟原始憑證有社員簽名，可以丟到社員群嗎？',
  '普通合作社年度決算等著書面備查，可以把全部憑證共用連結開給整群社員嗎？'
 ])a.match(coopFinanceAccess(q)?.summary??'',/群組.*一個月內/,q);
});
test('correction to not-yet approved and a misdelivery remain distinct',()=>{
 const q='更正，監事先簽了，但社員大會還沒通過決算；報送的一個月已起算嗎，員工把有帳戶的收據發給所有社員可不可以？';
 a.match(coopFinanceAccess(q,{scope:'annual-reading'})?.summary??'',/尚未承認.*還沒起算/s);
 const accident='一般合作社決算送主管機關，含帳戶原始憑證昨天寄錯人，現在要報個資外洩嗎？';
 a.equal(coopFinanceAccess(accident),null);
});

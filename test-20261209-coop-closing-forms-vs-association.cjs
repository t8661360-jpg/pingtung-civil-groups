const {test}=require('node:test'),a=require('node:assert/strict'),{coopClosingFormContrast:f,socialClosingForms:s}=require('./annual-finance-filing');
test('plain and formal cooperative questions explicitly reject social-association attachments',()=>{
 for(const q of ['普通合作社到底要不要套社會團體財務處理辦法的會計附件一？','我們合作社要交去年的帳，是拿協會那個附件一嗎？','合作社年度收支餘絀表要比照一般協會附件嗎？','不是一般協會，是普通合作社；還能照抄協會的年度財務附件一或附件二嗎？']){
  const r=f(q);a.match(r.summary,/不用套用.*附件一或附件二/);
  a.match(JSON.stringify(r.steps),/收支餘絀表.*至少在開會十日前.*臨時社員大會不受前述十日限制.*承認後一個月內/);
 }
});
test('unapproved formal filing preserves chapter access separately',()=>{
 const r=f('普通合作社年度帳用哪一式？社員大會尚未承認，何時送；社員能不能查章程？');
 a.match(JSON.stringify(r.steps),/尚未承認.*期限還未起算.*可向社查閱/);
});
test('explicit switch back to ordinary association neither inherits cooperative nor rounds',()=>{
 const q='更正，現在只問一般協會，不是合作社；按權責調整的年度決算總收入是三百萬整，可以用附件二嗎？';
 a.equal(f(q),null);a.match(s(q).summary,/剛好 300 萬/);
});
test('no takeover of credit union, joint framing, or unrelated meeting',()=>{
 for(const q of ['信用合作社年度決算採社會團體附件一嗎？','一般協會和普通合作社決算要各用哪個表、附件一嗎？','一般協會臨時理事會能不能請其他理事代理出席？'])a.equal(f(q),null,q);
});

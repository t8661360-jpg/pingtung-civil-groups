const test=require('node:test'),assert=require('node:assert/strict');
const {financeAuditAccess:f}=require('./association-record-disclosure.js');
const focus=a=>a?.questionState?.focus;
test('member audit wording preserves privacy and leaves membership context',()=>{
 const cases=[
 '換個問題：我們一般協會的會員打算查帳，可以叫我把有他人私人電話和帳號的原始資料全部貼在公開群嗎？只想了解步驟，不提供任何真實資料。',
 '我是一般協會的會員，想翻去年的帳，我能把有別人電話的憑證丟到大家都看得到的群組嗎？',
 '不是監事，我是一般協會會員要查帳，想看去年大會紀錄，能請協會把有其他會員銀行帳號的原始資料上網嗎？'
 ];
 for(const q of cases){
  const a=f(q);assert.equal(focus(a),'association-audit-public-privacy');assert.match(a.summary,/不要把/);assert.equal(a.associationDisclosureRecordContext.auditPublicScope,true);assert(!a.choices);
 }
 const next=f('那不公開了，我只想看去年的會員大會紀錄，會方說沒有送縣府不能看，該怎麼辦？',f(cases[0]).associationDisclosureRecordContext);
 assert.match(next.summary,/向協會查閱/);
});
test('past disclosure, unrelated topic, different group, and authorized private audit stay distinct',()=>{
 for(const q of ['一般合作社社員想查帳，可以把含他人電話的憑證貼公開群嗎？',
 '一般協會正式會員想查帳，不會貼公開群，只要給監事看憑證和帳號。',
 '一般協會正式會員查帳，已把有他人電話的憑證貼到公開群組，能怎麼處置？',
 '換一題：一般協會開理事會，理事不能到可以委託其他人嗎？'])
 assert.notEqual(focus(f(q,{auditPublicScope:true})),'association-audit-public-privacy');
});

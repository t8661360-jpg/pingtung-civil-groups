const test=require('node:test'), a=require('node:assert/strict');
const {corporateRemedy:f,route}=require('./meeting-objection-path');
const basic='另問，假如是已辦法院登記的協會，以前是年度會員大會決議，不是改選，我到場有當場說反對、原通知沒有議案。是否能請撤銷、期限從何時起、誰能受理？';
const mix='換成已在法院登記的一般協會。我到場對通知沒提到的會費提案當場表示反對，另外該費率疑似違章。能撤銷嗎、期限怎麼算、內容違章和程序怎麼分、提給誰、縣府能不能代替、要留什麼、原始紀錄是否可查、簽到表能否整份公開、電話能否上網、目前能不能先依新的費率收？';
test('known corporate registration, no election, procedure and substance',()=>{
 const r=f(basic);a.match(r.summary,/決議日起三個月/);a.match(JSON.stringify(r.steps),/當場針對召集程序或決議方法提出異議.*單純投反對票/);
 a.match(JSON.stringify(r.steps),/違反法令或章程者無效/);
 a.doesNotMatch(r.summary,/租約|15日|一個月/);
});
test('retains separate supplemental records and privacy when they do not replace the money decision',()=>{
 const r=f(mix),s=JSON.stringify(r.steps);a.match(r.summary,/向縣府反映不能代替/);
 a.match(s,/不要公開整份簽到表、電話或簽名/);a.match(s,/先查生效依據/);
});
test('ordinary cooperative, elections, negative or unclear registration remain separate',()=>{
 const direct='我是普通合作社的社員，社員大會臨時新增一般決議而且我當場反對，可否撤銷？';
 a.equal(f(direct),null);a.match(route(direct).summary,/決議後 1 個月內/);
 for(const ask of ['一般協會沒在法院登記，原本會員大會決議的程序不對，可以撤銷嗎？','我們不確定有沒有法院法人登記，會員大會的通知有問題想撤銷決議。','在法院登記的一般協會，會員大會選舉程序有問題，需要撤銷嗎？','已在法院登記的一般協會，會員大會只討論租約，投票程序有問題能撤銷嗎？']){
  a.equal(f(ask),null,ask);
 }
});
test('spoken "the notice did not show this" still keeps the remedy and legal clock',()=>{
 const r=f('我們協會有法院法人登記，不是公會也不是選舉。會議通知沒有這項，我在會場有反對程序。那我要找縣府還是法院、多久？');
 a.match(r.summary,/決議日起三個月/);a.match(r.summary,/向縣府反映不能代替/);
});

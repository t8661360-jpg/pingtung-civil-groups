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

test('否定改選，口語法院那邊登記和撤那案仍屬第 56 條',()=>{
 const q='不是想改選，協會法院那邊有法人登記。我去會員大會，有講通知亂寄，帳案還是被表決，現場有反對程序。要找法院還是縣府撤那案、時間從哪刻算？';
 const r=f(q);a.match(r.summary,/決議日起三個月/);a.match(r.summary,/向縣府反映不能代替/);
 a.equal(r.questionState.focus,'cross-verified-corporate-resolution-remedy');
 const changed=f('更正，我人其實到了，但散會後才寄信說程序不對，這樣也能請求撤銷嗎？',r.meetingObjectionContext);
 a.match(changed.summary,/已?出席卻未當場/);
 const nextDay=f('更正，上一題我有到場，但我沒在當下對程序提出異議，隔天才寄信反對。還能用同一條請法院撤銷嗎？不是問決議內容違法。',r.meetingObjectionContext);
 a.match(nextDay.summary,/已?出席卻未當場/);
 a.match(f('不是要改選啦，協會在法院有登記成法人，大會通知漏了這個案，我可以找法院撤這案嗎，多久？').summary,/決議日起三個月/);
 a.match(f('一般協會已到法院辦法人登記，會員大會通知漏列了收費議案，請問從何時向法院請求撤銷？').summary,/決議日起三個月/);
 for(const ask of ['法院那邊有法人登記的協會，會員大會改選理事，有程序異議要找法院撤那案嗎？','協會不知道法院那邊有沒有法人登記，會員大會通知違反章程，我可以找法院撤那案嗎？','普通合作社，不是要改選，社員大會程序違章，可以撤那案嗎？']){
  a.equal(f(ask),null,ask);
 }
});

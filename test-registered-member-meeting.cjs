const test=require('node:test'),a=require('node:assert/strict'),f=require('./requested-extraordinary-meeting').registeredMemberMeeting;
test('affirmative registration and minor petition numbers do not route to incorporation',()=>{
 for(const q of ['已向法院登記的社團法人協會有117名有效社員，12人依法表明會議目的與召集理由，書面向董事請求召開臨時總會。收件超過一個月仍未召集，誰可以做什麼？','我們協會去法院辦好法人登記了，會員117個，有12個人把開會要談什麼、為什麼要開都寫好交了，理事那邊收到一個月還沒召集。原本簽的能直接叫大家開嗎？','都沒召集，已超過一個月。不是只在縣府立案，我們是法院登記社團法人，共117位社員，有12位書面提出目的理由。要找縣府指定還是先請法院准？']){
  a.match(f(q).summary,/117.*至少 12 人。12 人達到/);
  if(/收件|收到/.test(q))a.match(f(q).summary,/原請求人向法院聲請許可/);
  else a.match(f(q).summary,/仍須核對有效收件/);
 }
});
test('one changed number falls short and notifications retain 30 day rule',()=>{
 const q='更正，這個已法院登記的協會117名社員，只有11名合法請求，不是12人。其他條件都不變，能按這次請求請法院准我們自己召集嗎？';
 a.match(f(q).summary,/11 人未達門檻/);
 const n='法院登記的社團法人協會，117名社員中12名正式請求開臨時總會，已超過一個月不召集。能自己開嗎？順便問如果法院准了，可不可以前一天才通知一般的總會？';
 a.match(JSON.stringify(f(n)),/30日前通知.*章程/);
});
test('do not assume registration or confuse legal corporate claim with board',()=>{
 a.equal(f('我們只是一般協會，117名會員，12人書面請求臨時會員大會。'),null);
 a.equal(f('已向法院登記的社團法人協會能不能召集臨時理事會？117人11位書面請求。'),null);
 a.equal(f('法院登記的社團法人協會能不能召集臨時總會，117名社員有12人想開會但還沒請求，怎麼辦？'),null);
});

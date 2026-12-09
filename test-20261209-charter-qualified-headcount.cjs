const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./association-charter-tally-order');
test('express court registration and eligibility count are respected across colloquial forms',()=>{
 for(const q of [
  '社團法人（已法院登記）會員大會有資格60人、合法出席43人，修章33票，是否達門檻？',
  '法院有登記那種啦，總共六十、進來四十三、三十三個贊成，改章程行不行？',
  '不是縣府只立案，我們是完成法院法人登記。改章程投了三十三張贊成票，有四十三個到、全部六十。是不是剛好？'
 ]){const x=r(q);a.equal(x?.associationCharterTallyContext?.state,'member',q);a.match(x.summary,/全體 60 人.*實到 43 人.*33 票達/);
 const c=r('只更正贊成票改32，不改法人身分、出席或總人數，現在是過還沒過？',x.associationCharterTallyContext);a.match(c?.summary??'',/33 票.*32 票未達/);}
});
test('oral filing-only, representative and unrelated intents are not treated as full-member court vote',()=>{
 const p=r('協會合計60人、43人到，33票贊成修章，縣府已立案但法院只收件。');
 a.equal(p?.associationCharterTallyContext?.state,'filed');
 a.equal(r('新問題：高鐵訂票要先註冊嗎？',p.associationCharterTallyContext),null);
 a.equal(r('法院有登記那種啦，總共六十、進來四十三、三十三個贊成，改章程行不行，另問解散？'),null);
});

const t=require('node:test'),a=require('node:assert/strict'),{knownAssemblySplit:f}=require('./meeting-separate-quorum');
t('paired counts in oral Taiwanese, reversed fractions and clear variants compute the same actual shortfall',()=>{
 for(const q of [
 '一般協會合法召集理監事聯席會議，理事9人來5人、監事3人只到1人。聯席能成會嗎？',
 '協會這場兩邊一起開，理事總共九個到了五個，監事本來三個只來一個，人加一加過半可以開嗎？',
 '不是會員大會。協會的監事才1/3本人到，理事5/9本人到，召集人是同意理監事聯席，能不能表決？']){
  const r=f(q);a.ok(r,q);a.match(r.summary,/理事 9 名到 5 名/);a.match(r.summary,/監事 3 名到 1 名.*不能成會/);
 }
});
t('different attendance changes the result; separate meetings stay separate; corrections carry explicit unchanged counts',()=>{
 const separate=f('不是兩邊聯席喔，是兩場各自開，一般協會理事9個有5位到，監事3個來1位。能合計過半就一起表決嗎？');
 a.match(separate.summary,/理事會已達門檻，監事會未達門檻/);
 const c=f('更正，兩邊召集人已有同意改成理監事聯席。理事和監事到場人數一樣，還能不能開？',separate.meetingSeparateQuorumContext);
 a.match(c.summary,/聯席不能成會/);
 const q='仍是依法召集的一般協會理監事聯席，理事5/9、監事2/3本人到，這次可以成會嗎？同意票是兩邊合計嗎？';
 const r=f(q);a.match(r.summary,/兩邊都已過半/);a.match(JSON.stringify(r.steps),/分別同意.*共同主持.*7日前.*不能委託/);
});
t('no guessing incomplete facts or mixing other group types',()=>{
 for(const q of [
 '一般協會同一天開理事會和監事會，不成立聯席會，兩邊的各自成會人數可以合計嗎？',
 '一般合作社理事9人來5人、監事3人只到1人，可以開社務會嗎？',
 '一般協會理監事聯席只有5個人到了，能不能表決？',
 '一般協會會員大會有5人出席3人缺席，能成會嗎？'
 ])a.equal(f(q),null,q);
});
t('rejected separation is not the actual meeting type; direct fractional and numeral forms',()=>{
 for(const q of [
 '不是兩場分開，是協會兩邊一起開；理事十一個來了六個，監事三個只來一個，人湊一湊就過半嗎？',
 '換一種講法：現在一般協會監事才1/3、理事本人6/11，召集人同意聯席，不是會員大會。可以投嗎？',
 '不是分兩場，是一般協會理監事都到同一場聯席。11位理事出席6位、5位監事出席2位。能不能開、數字怎麼算、還要誰同意、通知多久、主持怎麼分、代簽或代理能不能補？'
 ]){
   const r=f(q);a.ok(r,q);a.equal(r.meetingSeparateQuorumContext.mode,'joint');
   a.match(r.summary,/理事 11 名到 6 名.*聯席不能成會/);
   a.match(JSON.stringify(r.steps),/不能委託/);
 }
 const r=f('不是聯席而是一般協會各開一場理事會和監事會，理事11人來6人、監事5人來2人，能成會嗎？');
 a.equal(r.meetingSeparateQuorumContext.mode,'separate');
 a.match(r.summary,/理事會已達門檻，監事會未達門檻/);
});
t('explicit roster labels and revised fractions preserve each denominator',()=>{
 const a1=f('一般協會章程定理事11、監事3，理事出席6、監事出席1。已依法召集理監事聯席，能成會嗎？');
 a.match(a1.summary,/理事 11 名到 6 名.*監事 3 名到 1 名.*聯席不能成會/);
 const a2=f('一般協會同一場合法聯席，理事變成7/11本人出席、監事2/3也本人出席，這次能成會，票數合在一起算嗎？');
 a.match(a2.summary,/理事 11 名到 7 名.*監事 3 名到 2 名.*兩邊都已過半/);
});
t('oral correction about combining minutes retains attendance, not organization merger',()=>{
 const q='一般協會理監事聯席，理事9人來6人、監事5人來2人，能不能成會？';
 const prior=f(q).meetingSeparateQuorumContext;
 for(const [ask,ctx] of [
  ['更正，我們不是聯席了，是一般協會理事跟監事各自開，出席人數不變。請問哪個會能開、能不能合併紀錄、監事缺席能不能代理、各要由誰召集？',prior],
  ['一般協會不開聯席，分兩場開，監事5個來2個、理事9個來6個。可否合併會議記錄？',null],
  ['更正為一般協會兩邊各自開，理事9人來6人、監事5人來2人，哪個會能開、能不能合併會議紀錄，誰分別召集？',null]]){
   const r=f(ask,ctx);a.ok(r,ask);a.match(r.summary,/理事會已達門檻，監事會未達門檻/);
   a.match(JSON.stringify(r.steps),/理事長和監事會召集人召集.*不合併議程、出席、表決或紀錄.*不能委託.*未成會/);
 }
 for(const ask of ['新題：我們想把兩個協會合併，要什麼決議？','一般協會理監事分開辦，理事9人來6人、監事5人來2人，要表決通過協會的合併案嗎？','一般協會理事跟監事各自開，可以合併會議紀錄嗎？','普通合作社分開開，理事9人來6人、監事5人來2人，可以合併會議紀錄嗎？'])
  a.equal(f(ask),null,ask);
});

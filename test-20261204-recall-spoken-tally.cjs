const {test}=require('node:test'),a=require('node:assert/strict'),{associationSpokenTally:r}=require('./association-recall-address-agenda');
const cases=['一般協會八十個有資格、四十二個有到，理事罷免同意二十七票，過了嗎？','我們協會八十個會員，來四十二個，有二十七個人說要把理事罷掉，不是理事自己不做，這樣成不成立？','一般協會，80人有權42人出席、27同意，投票議案是罷免理事，不是修改章程，可以馬上公告結果嗎？','我們是一般協會，法院還沒登記，80位有權、42位出席，27人贊成把理事罷掉，不是辭職。過了嗎？可以在群組補一票、把所有會員的電話一起貼出嗎？'];
test('ordinary-association equivalents calculate quorum separately from assent',()=>{
 for(const q of cases){
  const x=r(q);a.match(x?.summary||'',/至少 41 人出席.*至少 28 票同意.*27 票.*還差 1 票/);
  a.match(JSON.stringify(x.steps),/不用群組補投/);
 }
 const x=r(cases.at(-1));a.match(JSON.stringify(x.steps),/不要把會員電話/);
});
test('corrected actual votes preserve the roster but do not validate procedure',()=>{
 const prev=r(cases[0]).spokenRecallContext;
 const x=r('更正，剛剛算少一張，是實際28張有效贊成票，不是事後補票，有過票數嗎？如果是臨時追加的罷免提案也算嗎？',prev);
 a.match(x.summary,/實際 28 票.*只代表達到.*核對程序/);
 a.match(JSON.stringify(x.steps),/不能據此公告為通過/);
 const y=r('補充，群組可以補投成28票嗎？',prev);a.match(y.summary,/實際 27 票/);a.match(JSON.stringify(y.steps),/不用群組補投/);
});
test('correction to another decision or organization does not leak the recall tally',()=>{
 const prev=r(cases[0]).spokenRecallContext;
 for(const q of ['更正，是法院登記社團法人修章，不是罷免，80人有權42人到28票同意','更正，商業同業公會有80人有權、42人出席、28票同意罷免理事','換題，28票可以過嗎？','一般協會80人有權42人出席27票同意，不是罷免理事，是一般提案','一般協會80人有權42人出席、27票要罷免理事長'])a.equal(r(q,prev),null);
});
{
 const a=r;
 for(const q of ['一般協會要選罷免理事，應出席90人，實到60人，同意40人，票數是否達門檻？','我們一般協會要罷掉一位理事。該來90個，當天到60個，40個贊成，這樣夠了嗎？']){
  const answer=a(q);
  require('node:assert/strict').match(answer.summary,/實到 60 人，至少 40 票同意/);
 }
 const corrected=a('不是挑新理事，是一般協會會員大會罷免現任理事。應到90人，實際出席61人，但還是40票，這樣有過嗎？順便說出席算不算過半。');
 require('node:assert/strict').match(corrected.summary,/實到 61 人，至少 41 票同意/);
 require('node:assert/strict').equal(a('一般協會罷免理事，應出席90人，同意40人，這樣有過嗎？'),null);
}

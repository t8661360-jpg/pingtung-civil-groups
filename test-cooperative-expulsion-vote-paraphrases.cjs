const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./disciplinary-membership.js').route;
const pattern=/8 人計.*6 票同意.*5 票不足/;
test('read reversed votes, native spoken attendance and vote counts',()=>{
 for(const q of [
  '普通合作社，社務會已合法召開，實到8名理事與監事，議案是社員除名，投下5張同意票。票數夠嗎？',
  '我們不是信用合作社，是普通合作社。社務會沒流會，八個理監事都真的有到，想把一個社員踢掉，贊成就只有五個。',
  '五張贊成票不能當過了嗎？普通合作社要除名社員，不是社員自己退社；依法開成社務會，實際來了八位理監事。',
  '普通合作社社務會八個理監事當天有到、五個點頭把社員除名。這次能不能刪名？'
 ]) a.match(r(q).summary,pattern,q);
});
test('corrected affirmative count is not also counted as a negated prior vote',()=>{
 a.match(r('同一個普通合作社，社務會還是八個理監事出席；更正，不是五票贊成，是六票同意除名。我們章程的除名事由確認適用，票數過了嗎？').summary,/8 人計.*6 票已達/);
});
test('non-expulsion social council or credit cooperative does not enter this path',()=>{
 a.equal(r('普通合作社、社務會八個理監事都真的有到，想買一台電腦，贊成就只有五個。'),null);
 a.equal(r('普通合作社社務會投票除名，八位理監事到，另有一個技術員代投。'),null);
 a.doesNotMatch(r('普通合作社社務會實到八位理事、另有監事未說幾位，五票同意除名。').summary,/8 人計/);
 a.equal(r('信用合作社，社務會八位理監事出席，五票同意除名。'),null);
});

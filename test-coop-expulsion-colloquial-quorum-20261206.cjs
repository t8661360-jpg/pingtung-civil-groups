const t=require('node:test'),a=require('node:assert/strict'),r=require('./cooperative-expulsion-sequence');
const first='普通合作社要除名社員，社務會有9理事3監事，合格8人出席，5人投贊成。這樣除名案過了嗎？';
t('passes the precise oral expulsion motion ahead of generic quorum rules',()=>{
 const x=r.numericPriority(first);a.match(x.summary,/至少要6票.*5票不足/);
 a.match(r.numericPriority('我們是一般合作社喔，理事九個監事三個一起開社務會，只有八個真正有權的到，五個說把那社員除名，這算過嗎？').summary,/6票.*5票不足/);
 a.match(r.numericPriority('更正一下，不是普通議案，是普通合作社社務會要除名。現任理監事合計12，合法到8人，同意5位。可以當通過嗎？').summary,/6票.*5票不足/);
 const near=r.numericPriority('普通合作社全體理監事12位，社務會合法出席8人，有5票同意除名。過不過？如果改成正常議案不是除名，5票是否足？若除名最後合法通過，要書面告知誰、要向社員大會報告嗎？');
 a.match(near.steps.flat().join(' '),/至少要5票，5票達門檻/);
 a.match(near.steps.flat().join(' '),/書面通知被除名的社員.*社員大會報告/);
 const quorum=r.numericPriority('另問：普通合作社同案12位理監事，只7位實際出席且全數贊成除名，可不可以用全票抵掉成會人數不足？');
 a.match(quorum.summary,/至少須8位.*只有7位.*未達成會門檻/);
 const included=r.numericPriority('普通合作社9理事3監事，社務會到了5理事3監事，共8位，章程已列出除名事由，當天6票同意。如何判斷成會與通過？通過後要以什麼方式通知、要向社員大會報告嗎？');
 a.match(included.summary,/至少要6票.*6票達/);
 a.match(r.correctedCount({original:first,data:x.coopExpulsionNumbers},'更正，同一普通合作社全體12位理監事，只有7位出席且全票贊成除名。').summary,/未達成會/);
 a.equal(r.numericPriority('普通合作社12位理監事、社務會8位到，5票通過普通案，不是除名。'),null);
 a.equal(r.numericPriority('甲普通合作社社務會除名，乙一般協會會員大會除名；甲12位理監事，8位出席、5票同意。'),null);
});

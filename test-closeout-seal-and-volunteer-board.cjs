const {test}=require('node:test'),a=require('node:assert/strict');
const {limitedBankSeal:b}=require('./association-account-seal.js');
const {volunteerBoardPosition:v}=require('./volunteer-team-governance.js');
test('frozen #162: bank specimen is not withdrawal authorization',()=>{
 const q='銀行的印鑑可以只留理事長一個人的章嗎？';
 const x=b(q);
 a.match(x.summary,/^如果是一般協會.*不能只憑理事長一人的印章.*三|^如果是一般協會.*共同蓋章/);
 a.match(x.summary,/印鑑卡.*未規定統一格式/);a.match(x.summary,/若不是一般協會/);
 const y=b('商業同業公會銀行印鑑只有理事長的章就好嗎？');
 a.match(y.summary,/工商團體財務處理辦法第26條/);a.doesNotMatch(y.summary,/社會團體財務處理辦法/);
 for(const q of ['信用合作社銀行印鑑只留理事長一個人的章好嗎？','一般協會新任理事長要更換銀行印鑑，能只用新的一顆章嗎？','我們協會的團體圖記可以只蓋理事長一個人的章嗎？','協會銀行印鑑可不可以由理事長保管，誰保管？'])a.equal(b(q),null,q);
});
test('frozen #167: no automatic attendance, speaking or vote for nonmember volunteer leader',()=>{
 const a1=v('志工隊長不是會員，可以列席理事會發言嗎');
 a.match(a1?.summary??'',/不會因為隊長身分.*就有權.*列席說明.*不能表決/);
 a.match(a1?.steps?.[0]?.[1]??'',/通知候補理事、候補監事列席/);
 for(const q of ['志工隊長是會員，可以出席會員大會嗎？','合作社志工隊長不是社員，可以列席理事會發言嗎？','志工隊長不是會員，可以加入志工隊嗎？'])a.equal(v(q),null,q);
});
test('frozen #156: employee prohibition depends on actual role, not job title',()=>{
 a.match(v('監事可以兼任協會志工隊的隊長嗎').summary,/受聘僱.*不能由選任監事兼任.*未一律禁止/);
 a.match(v('一般協會監事可以兼任領薪受僱的志工隊長嗎？').summary,/^若是由協會聘僱.*不能/);
 a.match(v('一般協會監事可以兼任無薪的志工隊長嗎？').summary,/^若確實只是志願服務.*未一律禁止/);
 a.equal(v('協會可以聘請志工隊長當總幹事嗎？'),null);
});

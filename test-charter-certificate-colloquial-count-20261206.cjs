const t=require('node:test'),a=require('node:assert/strict');
const r=require('./association-charter-counted-consent').spokenCharterMeetingCount;
t('recognizes a denied court certificate and parses colloquial counts, not the founded legal person',()=>{
 const first=r('我們是那種只有在縣府立案的普通協會，沒有法院的法人證書，一百個會員來六十個、四十一個說同意，這樣能改章程嗎？');
 a.equal(first?.identityPriority,true);a.equal(first?.charterVoteContext?.status,'filed');
 a.match(first.summary,/40票.*41票達/);a.match(first.steps.flat().join(' '),/全體100人至少51人/);a.ok(!first.choices);
 const exact=r('我們是普通協會，沒拿過法院的法人證書，只有縣府的立案證書。120名會員，70位合法出席，46位同意改章程。出席夠嗎、同意門檻到底是46還是47票、能不能過？');
 a.equal(exact.charterVoteContext.status,'filed');a.match(exact.summary,/47票.*46票未達/);
 const fixed=r('更正一下，同一協會的法院法人登記沒有辦，是只有縣府立案。票數不是40，是同意41，應計100、到60。修章單看票數可否通過？',first.charterVoteContext);
 a.equal(fixed.charterVoteContext.status,'filed');a.match(fixed.summary,/40票.*41票達/);
 const changed=r('只更正甲：仍是120、70到、47同意開會修章，但甲已經到法院辦好了社團法人登記，乙沒變。甲票數最低改成多少，有通過嗎？',exact.charterVoteContext);
 a.equal(changed.charterVoteContext.status,'member');a.match(changed.summary,/53票.*47票未達/);
 const unknown=r('一般協會全體社員120名，70位合法出席，47人同意修章。我不確定是否有法院法人登記。票數兩種情況差多少？');
 a.equal(unknown.charterVoteContext.status,'');a.ok(unknown.choices.length>1);
 for(const [status,n] of [['filed',47],['member',53]]){const x=r('櫃檯確認口語修章:'+status,unknown.charterVoteContext);a.match(x.summary,new RegExp('至少需'+n+'票'));a.equal(x.charterVoteContext.yes,47);}
 const missingProof=r('一般協會目前手邊沒有法院的法人證書，會員120人、70位出席、47人同意修章。');
 a.equal(missingProof.charterVoteContext.status,'');
 a.equal(r('商業同業公會有100名會員代表、60位合法到場、41位同意改章程。'),null);
});

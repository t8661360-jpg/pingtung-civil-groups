const {test}=require('node:test'),a=require('node:assert/strict'),{associationSpokenTally:r}=require('./association-recall-address-agenda.js');
const q='六十個會員、二十個簽，三十六個來，贊成只有二十三票。一般協會要換掉大會選的那個理事，有過嗎？';
test('oral recall and a same-case vote-only correction',()=>{
 const v=r(q);a.match(v?.summary||'',/60 人.*31 人.*36 人.*24 票.*23 票/);
 const k=r('同案更正，贊成票其實是24，其餘不變。票夠嗎、結果要怎麼記，應向誰報？',v.spokenRecallContext);
 a.match(k?.summary||'',/24 票.*達到出席及票數門檻/);
 a.match(k.steps.at(-1)[1],/30日.*原主管機關/);
});
test('separate recall from removing chair office',()=>{
 a.match(r('普通協會，不是把理事長職務拿掉，是罷免原由會員大會選出的理事。60人有20人有效簽名、36人依法出席、23票贊成。可以嗎？')?.summary||'',/36 人.*24 票.*23 票/);
});
test('all yes cannot cover the short quorum',()=>{
 a.match(r('另問，普通協會同一種罷免，會員60，20人提案，但這次只來30人，現場都贊成。全數贊成能彌補出席不足嗎？',r(q).spokenRecallContext)?.summary||'',/31 人.*30 人.*沒有到出席門檻/);
});
test('no background bleed into a new question or a different office',()=>{
 const state=r(q).spokenRecallContext;
 a.equal(r('另問，贊成票其實是24，結果要怎麼記？',state),null);
 a.equal(r('同案更正，這次要罷免理事長，贊成票其實是24。',state),null);
});
test('explicit director-not-chair clarification can carry ordinary association context',()=>{
 const q2='不是把理事長職務拿掉，是罷免原由會員大會選出的理事。60人有20人有效簽名、36人依法出席、23票贊成。可以嗎？';
 a.equal(r(q2),null);
 a.match(r(q2,r(q).spokenRecallContext)?.summary||'',/36 人.*24 票.*23 票/);
});

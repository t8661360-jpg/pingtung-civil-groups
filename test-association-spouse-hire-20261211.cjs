const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./staff-relative-conflicts.js').spouseHire;
test('口語親屬與新聘',()=>a.match(r('我們是普通協會，會長的另一半，現在才想找來做有薪的幹事，就算理事都點頭也不行嗎？').summary,/不可以新聘/));
test('混問三支',()=>{const x=r('屏東一般協會，現在要新聘理事長配偶當幹事，另外想讓在任監事兼有薪會計，若改聘無親屬也非選任職員的人由哪個會議通過？');a.match(x.summary,/不得新聘/);a.equal(x.steps.length,2);});
test('只在時間不明時釐清，追問帶回類型',()=>{const x=r('一般協會理事長的配偶當幹事可以嗎？');a.equal(x.questionState.focus,'clarify');a.match(r('更正，她在接任前就已合法受聘當幹事。',x.staffRelativeContext).summary,/不必僅因/);});
test('其他團體與薪核另走',()=>{a.equal(r('我們不是一般協會，是合作社，理事長配偶能聘為幹事嗎？'),null);a.equal(r('一般協會理事長配偶續聘當幹事要注意補助嗎？'),null);});

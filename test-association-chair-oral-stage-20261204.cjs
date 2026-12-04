const {test}=require('node:test'),a=require('node:assert/strict'),{preciseChairStatus:r}=require('./association-resignation-term');
const cases=['一般協會會長說不做了，但理事會還沒表決，他現在還是理事長嗎？','我們協會的理事長在群組說不幹了，還沒開過理事會，這樣是位子已經空了嗎？','這個人說要辭的是一般協會理事長，不是辭理事，理事會還沒決議，能先辦補選嗎？'];
test('口頭、否定與未決議，尚未出缺；更正已出缺則從出缺日起算',()=>{
 for(const q of cases){const x=r(q);a.match(x.summary,/不能.*出缺.*不先辦補選/);a.equal(x.questionState.domain,'association-chair-status');}
 const ctx=r(cases[0]).resignationTermContext;
 a.match(r('更正，不是群組口頭說說，我們一般協會理事長辭職已經過理事會決議、職位確實出缺，還有七個月任期，多久要補選？',ctx).summary,/出缺日起一個月.*七個月.*不適用/);
 const ack=r('換題，一般協會他辭的是理事，不是理事長，理事會已通過請辭。有候補第一名，還要開會員大會補選嗎？',ctx);
 a.match(ack.summary,/先依序遞補/);a.match(ack.steps.flat().join(''),/不足章程理事席次三分之二/);
});
test('不碰合作社、總辭、辦理交接及無明確階段',()=>{
 for(const x of ['不是一般協會，理事長只口頭說不做了，理事會還沒表決，現在能補選嗎？','合作社理事長口頭說不做了，理事會還沒決定能補選嗎？','一般協會理監事總辭，何時整屆補選？','一般協會新任理事長出缺後準備圖記交接，原任請辭還沒辦好？','一般協會理事長傳了辭呈，多久補選？'])a.equal(r(x),null);
});

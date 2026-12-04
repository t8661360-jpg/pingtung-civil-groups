const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-formation-stage').courtPrerequisite;
t('cannot bypass local association registration',()=>{
 const cases=['我們一般協會只有縣府准予籌組，還沒開成立大會，也沒核准立案。可以先到屏東地方法院登記社團法人嗎？','我們還在揪人準備那個成立大會，縣府只給可以籌備的公文。可不可以先跑法院把協會登記成法人？','更正，不是法院已經登記，是縣府立案都還沒有，現在只是要先拿社團法人身分。這樣能不能先申請？','一般協會已辦成立大會，但尚未縣府核准。要知道法院能不能先給社團法人登記、成立大會後幾天送縣府、當地主管機關是哪一個。'];
 for(const q of cases){const x=f(q);a.match(x.summary,/^不行/);a.match(JSON.stringify(x.steps),/成立大會後30日內.*法院完成登記後30日內/);}
});
t('missing paper is not proved to be a negative approval; true completed approval and distinct organizations are not intercepted',()=>{
 const x=f('我們一般協會還沒收到縣府立案證書，可以先申請法院法人登記嗎？');a.match(x.summary,/不一定等於縣府還沒核准/);
 for(const q of ['一般協會已經縣府核准立案，還沒收到縣府立案證書，可以先向法院申請法人登記嗎？','一般協會縣府已有立案證書，法院也完成登記，要多久送證書影本？','合作社還沒向縣府立案，能不能先找法院登記？','我們一般協會不知道那張叫准籌函或是成立大會文件，想了解法院法人登記全程。'])a.equal(f(q),null);
});

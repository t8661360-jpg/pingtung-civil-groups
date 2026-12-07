const {test}=require('node:test'),a=require('node:assert/strict'),{route,courtPrerequisite:c}=require('./association-formation-stage');
test('正問是否已立案不當肯定，准籌未開會要先開發起人會',()=>{
 const r=route('我們想成立一般協會，縣府給的是准予籌組公文，還沒開成立大會。現在算已經立案嗎，下一步先做哪個會？');
 a.equal(r.formationStageContext.stage,'prep');a.equal(route('更正是只拿准籌公文，成立大會還沒開，還沒去法院。這算已經立案嗎？',r.formationStageContext).formationStageContext.stage,'prep');a.match(r.steps.flat().join(' '),/發起人會議.*籌備委員/);
});
test('完成法院登記才起算影本期限，補件不是已完成',()=>{
 const done=c('普通協會縣府已核准立案，後來才完成法院法人登記。目前只有第十天；須不須重開成立大會、證書影本送哪個機關、時限哪天起、立案證書跟法院法人證書是不是一樣？');
 a.match(done.summary,/已完成法院社團法人登記.*30日.*原立案主管機關/);
 const pending=c('只改前提，法院的登記案其實還在補件，不是已完成，縣府立案已完成不變。此時可否表示已是社團法人、30日影本期限起算沒有、要去哪個法院、若法院要求補有效章程決議該補什麼、不知道縣府要不要重開會時下一步怎麼核對？');
 a.match(c('我這個一般協會已有縣府立案證書，不是已完成法院法人登記。證書影本多久要送？').summary,/法院尚未完成登記/);
 a.match(pending.summary,/法院尚未完成登記.*補件不等於.*才起算30日/);
 for(const other of ['合作社法院已完成法人登記，證書影本多久送？','協會已經解散，如何申請法院清算人？','一般協會普通補件，法院駁回時何時訴願？'])a.equal(c(other),null);
});

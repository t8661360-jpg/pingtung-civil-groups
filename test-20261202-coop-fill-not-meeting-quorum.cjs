const assert=require('node:assert/strict');
const {directCoopFill:q}=require('./board-vacancy-seats');
for(const question of [
'一般合作社理事有人辭職，候補遞補後理事仍不足章程名額一半，是理事會還是社員大會補人？',
'普通合作社監事辭了，候補補完還不夠一半，哪個會要補選？',
'普通合作社不是一般協會，理事遞補後不到法定名額半數，理事會可以補選嗎？'
]){
 const r=q(question);
 assert.match(r.summary,/由社員大會或社員代表大會補選.*不是由理事會/);
 assert.match(JSON.stringify(r.steps),/剛好達半數.*不是社員大會臨時出席不足/);
}
for(const question of [
'信用合作社理事候補遞補後仍不足半數，補選？',
'一般合作社理事會主席辭職，剩不足半數任期，候補能補選嗎？',
'普通合作社社員大會出席不到半數，可否改期？',
'一般協會理事候補若低於一半，要補人嗎？',
'普通合作社理事候補遞補後剛好半數，社員大會需要補人嗎？'
])assert.equal(q(question),null,question);

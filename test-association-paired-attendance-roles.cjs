const assert=require('node:assert/strict');
const {routeInitial,routePairedCharter}=require('./association-assembly-recount');
const q='一般協會沒有法院法人登記，原本只說要報告會務，後來公開動議要改章程。有100名應出席51名確實出席，34票贊成，議案沒有在通知上。要先查什麼、票夠不夠、報主管機關期限是哪天起算？';
for(const s of [q,q.replace('100名應出席51名確實出席','一百人應到、五十一人有效出席'),q.replace('公開動議','臨時動議').replace('應出席51','應出席，其中51')]){
 const a=routeInitial(s);
 assert.match(a.summary,/應到100人，至少51人/,s);
 assert.equal(a.initialAssemblyContext.actual,51);
 assert.equal(routePairedCharter(s).initialAssemblyContext.total,100);
 assert.match(a.steps.flat().join(' '),/至少須34票同意/);
 assert.doesNotMatch(a.summary,/至少26/);
}
const short=routeInitial(q.replace('51名','50名'));
assert.match(short.summary,/應到100人，至少51人.*不能先表決/);
const coop=q.replace('一般協會沒有法院法人登記','普通合作社').replace(/章程/g,'合作社章程');
assert.equal(routeInitial(coop),null);
console.log('paired counts respect separate noun labels, no invented total');

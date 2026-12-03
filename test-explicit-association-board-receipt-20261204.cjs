const assert=require('node:assert/strict');
const {explicitAssociationPetitionClock:answer}=require('./requested-extraordinary-meeting');
const q='一般協會，不是會員大會，要的是理事會，10位有6個理事寫信給理事長，三天前簽收。幾天內要開完，還有三次出席不夠找誰？';
const cases=[q,'協會十席理事六人聯名要加開理事會，理事長收到後幾天內要開完？','普通協會現在10席理事，6票書面連署想召開臨時理事會，理事長剛簽收，何時開完？'];
for(const q of cases){
 const r=answer(q);
 assert.match(r.summary,/15日內.*開完/);
 assert.match(r.steps.flat().join(' '),/第14條/);
 assert(r.refs.some(x=>x.source.endsWith('flno=13')));
}
assert.match(answer(cases[1]).summary,/至少 6 人，6 人達/);
const low=answer('普通協會目前10席理事，5人書面連署請理事長開臨時理事會，已簽收，幾天內要開完？');
assert.match(low.summary,/5 人不足.*不從這份連署起算/);
for(const o of ['一般協會要開臨時會員大會，有六位理事書面連署，昨天收到，幾天內開完？','普通合作社十席理事、六人連署要開理事會，主席已收到，幾天開完？','一般協會：十位理事有六位書面連署，理事長收到，還沒說會議種類；幾天開完？'])assert.notEqual(answer(o)?.title,'理事會：實收有效連署後十五日內開完');

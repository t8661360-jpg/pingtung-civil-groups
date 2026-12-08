const {test}=require('node:test'); const a=require('node:assert/strict');
const {route}=require('./commercial-chamber-join.js');
test('select the affirmative guild applicant after a negated shop clause',()=>{
 for(const q of ['不是公會裡的店家要加入，我是在問屏東這個同業公會自己，要加入縣商業會嗎？','更正：不是旗下商號要入會，我是在問商業同業公會本身要不要加入屏東縣商業會？','不是公會內的公司要加入，我是問整個商業同業公會是否加縣商業會']){
  const r=route(q); a.match(r.summary,/第55條第1款/); a.match(r.summary,/團體會員/); a.doesNotMatch(r.summary,/開業後/);
 }
 a.match(route('不是公會裡的店家要加入，我是在問屏東這個同業公會自己，要加入縣商業會嗎？').summary,/如果是本縣依法成立/);
});
test('do not swallow an affirmative second question or another kind of group',()=>{
 for(const q of ['不是旗下公司要入會，我是問商業同業公會本身應該加入縣商業會嗎？另外這個公司幾天要加對口公會？','不是旗下店家要加入，我是問工業同業公會本身要加入縣商業會嗎？','不是商業同業公會要加入，我是問這間公司要加入相符的同業公會嗎？','不是公會裡的店家要加入，我是在問屏東這個同業公會自己，要加入青年商會嗎？'])
  a.notEqual(route(q)?.category,'商業團體｜公會本身的入會義務',q);
});

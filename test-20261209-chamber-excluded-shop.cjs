const {test}=require('node:test'),a=require('node:assert/strict');
const api=require('./commercial-chamber-join.js');
const route=typeof api==='function'?api:api.route||api.commercialChamberJoin;
const variants=[
 '縣商業會那頭，我們這個同業公會自己也要進去嗎？不是問底下公司。',
 '我們是屏東縣商業同業公會，底下店家是否入會先不用答，我只問我們公會自己要不要加入屏東縣商業會，加入後算哪一種會員？',
 '我們屏東商業同業公會自己要進屏東縣商業會嗎？不是在講下面店家。'
];
test('county guild applicant stays the guild despite an explicitly excluded shop clause',()=>{
 for(const [i,q] of variants.entries()){
  const r=route(q);a.match(r?.summary||'',/公會本身.*第55條第1款應加入所在地縣（市）商業會，成為團體會員/);
  a.match(r.summary,i? /^要。/:/^如果是本縣依法成立/);
  a.doesNotMatch(r.summary,/開業後|1,500|罰鍰/);
  a.ok(r.refs.some(x=>x.source.includes('flno=55')));
 }
});
test('negative or parallel applicants are not mistaken for an exclusive guild question',()=>{
 for(const q of ['我們是工業同業公會，旗下店家是否入會先不用答，公會自己要進縣商業會嗎？','我們不是公會。不是問旗下店家。縣商業會那頭，公會自己要進去嗎？','不是問店家。屏東商業同業公會自己要進縣商業會嗎？另外店家要加哪裡？']){
  const r=route(q);a.notEqual(r?.title,'商業同業公會本身應加入縣商業會');
 }
});

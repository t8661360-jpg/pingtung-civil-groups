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
test('plain 不問 and 不談 do not turn the excluded company into the applicant',()=>{
 for(const q of ['屏東有個商業同業公會自己要不要加縣商業會？我不問底下行號。','我們這個屏東商業同業公會本身應加入縣商業會嗎？先不談旗下的公司。']){
  a.match(route(q)?.summary||'',/^要。.*第55條第1款/);
 }
 const mix='屏東縣有新開業的行號，要加哪裡？另外我們屏東商業同業公會自己也要加入縣商業會嗎？';
 a.doesNotMatch(route(mix)?.title||'',/^商業同業公會本身應加入縣商業會$/);
 const non='屏東工業同業公會自己要加入縣商業會嗎？先不問下面行號。';
 a.equal(route(non),null);
});
test('a named county guild may ask its destination without naming the chamber',()=>{
 for(const q of ['屏東縣商業同業公會本身依法該加入哪個商業團體？','我們是屏東商業同業公會自己到底要加哪裡？','屏東縣商業同業公會自己想進縣商業會，底下的店家入會不用回答。這是公會自己要辦嗎？']){
  a.match(route(q)?.summary||'',/^要。.*第55條第1款應加入所在地縣/);
 }
 const multi='屏東商業同業公會本身要加入哪個團體？另問公司該入哪裡？';
 a.doesNotMatch(route(multi)?.title||'',/^商業同業公會本身應加入縣商業會$/);
 a.equal(route('屏東工業同業公會本身該加入哪個商業團體？'),null);
});

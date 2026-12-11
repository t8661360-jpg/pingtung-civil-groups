const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-chamber-join.js');
const title='商業同業公會本身加入縣商業會';
test('否定公司且保留明確縣級公會主體',()=>{
 for(const q of [
  '我講的是屏東縣內這個同業商業公會本身，要進縣商會嗎？不是我們公司入公會。',
  '不是公司行號去入同業公會喔，我問的是屏東商業同業公會這個團體要不要進縣商業會。',
  '本縣商業同業公會本身要不要加入本縣商業會？不是問底下店家。'
 ]) {
  const r=route(q);
  a.match(r?.summary||'',/第55條第1款.*團體會員/,q);
  a.ok(r.refs.some(ref=>ref.source.includes('flno=55')));
 }
});
test('真正的多件事與他種團體不被單一公會答案搶答',()=>{
 for(const q of [
  '不是問店家，我問屏東職業工會自己要進縣商會嗎？',
  '不是問店家，屏東同業公會自己要進縣商會嗎？',
  '不是問店家，屏東商業同業公會自己要進日本商會嗎？',
  '不是問店家，屏東商業同業公會自己要進縣商會嗎？另有一家公司要加哪裡？',
  '不是問店家，屏東商業同業公會本身會不會退出縣商會？',
 ]) a.notEqual(route(q)?.title,title,q);
});
test('只缺立案類型時，給條件與單一下一步，不一律要求入會',()=>{
 const r=route('換題，說的只是本縣某個公會，不知道是不是商業同業公會，請問一定要加入縣商會嗎？');
 a.match(r?.summary||'',/^不一定。.*請先核對公會立案證書上的正式類型/);
 a.notEqual(route('換題，說的只是本縣某個公會，不知道是不是商業同業公會，請問一定要加入日本商會嗎？')?.title,r.title);
});

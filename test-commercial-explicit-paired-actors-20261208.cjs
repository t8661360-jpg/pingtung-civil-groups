const test=require('node:test'),assert=require('node:assert/strict'),{route}=require('./commercial-chamber-join.js');
test('negated shops do not become the party to the county notice',()=>{
 const a=route('不是問店家。我們這個公會不加縣商會，是哪一邊報、誰通知？');
 assert.match(a.summary,/商業會先報.*主管機關才是發/);assert(a.refs.some(x=>x.source.endsWith('flno=63')));
});
test('甲 is a guild, 乙 has already joined, do not ask for facts already given',()=>{
 const a=route('甲是屏東縣的商業同業公會，乙是已開業的公司，已經加入當地同業公會。甲要不要加縣商業會？乙要不要也直接加縣商會？甲沒加入由誰通知？');
 assert.match(a.summary,/甲是縣內商業同業公會/);assert.match(a.summary,/不用再直接加入/);assert.match(JSON.stringify(a.steps),/第63條第2項/);
});
test('no matching guild in the county uses its direct-member route',()=>{
 const a=route('如果這家公司在屏東已開業，但屏東沒有相符的商業同業公會，那家公司能不能參加縣商業會？');
 assert.match(a.summary,/依法登記.*直接會員/);assert.match(a.summary,/第55條第2款/);
});
test('do not turn fee, registration or foreign chamber queries into bounded admission',()=>{
 for(const q of ['外國商會的地址是哪裡？','我們甲是縣內的商業同業公會，乙是公司，問的是代表不是入會。','不是問店家。我們這個公會不加總商會，是哪一邊報、誰通知？']){
  assert.equal(route(q),null);
 }
});

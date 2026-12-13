const {test}=require('node:test');
const A=require('node:assert/strict');
const {guildReportQuestion,route}=require('./commercial-chamber-join.js');
const header='〔答錯回報〕', split='｜小屏答：';
test('附舊答的原始回報仍按公會本身入會處理',()=>{
 const question='商業同業公會一定要加入商業會會員嗎';
 const answer='公司、商號原則上要加入商業同業公會：開業後一個月內入會，不加入可能被罰';
 const result=guildReportQuestion(header+question+split+answer);
 A.deepEqual(result,{question,answer:route(question)});
 A.match(result.answer.summary,/第55條第1款/);
 A.match(result.answer.summary,/第63條第2項/);
 A.ok(result.answer.refs.some(x=>x.source.endsWith('flno=67')));
});
test('只辨識完整回報格式內的單一縣市公會入會題',()=>{
 const match=guildReportQuestion(header+'屏東縣商業同業公會自己要不要加入縣商業會？'+split+'原則自願入會');
 A.ok(match);
 for(const q of [
  '商業同業公會一定要加入商業會會員嗎',
  header+'公司或行號要加入商業同業公會嗎'+split+'不用',
  header+'商業同業公會要加縣商業會嗎？公司要另外加嗎？'+split+'不用',
  header+'商業同業公會要加入縣商業會嗎',
  header+'工業同業公會要加入工業會嗎'+split+'不用',
  header+'商業同業公會要加入縣商業會嗎'+split+'不用｜另問：店家何時要入會',
  header+'商業同業公會要加入縣商業會嗎'+split+'   '
 ])A.equal(guildReportQuestion(q),null,q);
});

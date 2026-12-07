const a=require('node:assert/strict');
const {test}=require('node:test');
const {route}=require('./commercial-chamber-join.js');
test('懂領照卻未開業及更正同案，公會本身仍依團體程序',()=>{
 const samples=[
 '我們在屏東開店的證已經拿到了，可是門都還沒開、沒做生意，當地有同行公會。入會一個月是從領證這天先算嗎？',
 '甲是屏東商業同業公會，乙是屏東已登記的公司但還沒實際營業，縣內有相符公會。甲要入誰、乙需不需要現在入、乙一個月何時起算？',
 '更正乙沒有開張，只有公司登記，八個月是拿到登記起至今，甲仍是尚未入會的公會。甲乙請分答，乙是否逾入會的開業後一個月、甲仍須加入跟走哪套程序？'];
 for(const q of samples)a.match(route(q).summary,/尚未實際開業.*還沒有開始算.*不是從登記/);
 for(const q of samples.slice(1)){
  const x=route(q);
  a.match(x.summary,/第|甲若是題述縣內商業同業公會/);
  a.match(x.steps[0][1],/第63條第2項.*不能直接套/);
 }
});
test('只有開業且確有相符公會的通知情境，不可免催告直接裁罰',()=>{
 const q='另問同公司同業、有合法相符公會，已完成登記又確實對外營業兩個月。若從未收到入會通知，現在就可以不經通知直接開罰嗎？';
 const x=route(q);
 a.match(x.summary,/不能不經通知直接罰.*一個月內/);
 a.match(x.steps[0][1],/至少三個月/);a.match(x.steps[1][1],/另通知三個月.*不是自動按月/);
 for(const c of [
 '聯絡不到店家，不確定有沒有開業，公司登記後到現在入會一個月算嗎？',
 '我們商號之前已開業，現在沒做生意，停業後還要加入同業公會嗎？',
 '換我是普通協會，還沒辦活動，章程登記領到才一個月，需要加入縣商業會嗎？'])
 a.notEqual(route(c)?.category,'商業團體｜入會起算與通知',c);
});

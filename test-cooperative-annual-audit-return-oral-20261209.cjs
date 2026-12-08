const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./cooperative-annual-audit-deadlines');
test('return date is not signing or initial submission and two days misses the deadline',()=>{
 for(const q of [
 '普通合作社的年度決算資料，監事會在社員大會前兩天才把報告和原案送回理事會，有達規定嗎？',
 '是合作社。社員大會星期五，監事會到星期三才把都簽好的審查報告送回，倒數只有兩天，來得及嗎？',
 '不是監事簽名太晚，是合作社監事在社員大會前二日才把報告及原案還給理事會。先說這一步可不可以。']){
  assert.match(route(q)?.summary??'',/2日送還.*未達至少3日/,q);
 }
});
test('retain notice and no acceptance on a correction to return only',()=>{
 const a=route('普通合作社例行年度社員大會，開會前10天給監事會，監事全員簽報告但剛好2日前送回，6日前通知社員且信上漏列去年決算，正式大會只開會沒有表決。送審、報備和通知各怎麼辦？');
 assert.match(JSON.stringify(a),/未達至少3日.*達至少10日前.*未達7日前.*未載決算.*不得記成通過/);
 const b=route('更正，只改一點：監事報告是提前4天全員簽後送回，其餘還是六天通知、漏列、沒有表決。現在能報正式備查嗎？',a.auditLeadContext);
 assert.match(JSON.stringify(b),/4日送還.*符合至少3日前.*未達7日前.*不得記成通過/);
});
test('never extend these rules by guessing other organizations or other events',()=>{
 for(const q of ['另問，信用合作社的社員大會前兩天才送回報告。','另問，一般協會的監事在會員大會前二日才給回審核報告。','普通合作社只有計畫等兩天前送還報告，還沒送還，要怎麼報？']){
  assert.notEqual(route(q)?.auditLeadContext?.kind,'coop-audit-return-oral',q);
 }
});

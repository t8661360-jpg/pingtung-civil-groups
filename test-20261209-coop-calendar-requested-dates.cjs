const test=require('node:test');
const assert=require('node:assert/strict');
const route=require('./cooperative-assembly-calendar.js');
test('regular cooperative: reordered oral question resolves three separate deadlines',()=>{
 const r=route('去年那份帳，先說不是臨時加開，是一般合作社的例行社員大會，115年12月27日。監事那邊最慢哪天要收到？');
 assert.equal(r.cooperativeAssemblyCalendarContext.type,'regular');
 for(const d of [17,20,24])assert.match(JSON.stringify(r.steps),new RegExp('12月'+d+'日'));
});
test('regular explicit request for lead time does not need actual submission day',()=>{
 const r=route('一般合作社115年12月27日召開例行社員大會，年度決算書類最遲應於開會幾日前送監事會審核？');
 assert.match(r.summary,/會前10日/);
});
test('a true extraordinary assembly has the exception and no regular calendar dates',()=>{
 const p=route('普通合作社12月27日開例行社員大會看決算，理事哪天給監事、監事做完要哪天交回、社員哪天前收到書面開會通知？');
 const r=route('更正，不是例行年度大會，是依法另召集的臨時社員大會，12月27日不變，還一定要提前十天送監事嗎？',p.cooperativeAssemblyCalendarContext);
 assert.match(r.summary,/例外/);
 assert.doesNotMatch(JSON.stringify(r.steps),/12月17日/);
});
test('credit cooperative and mixed association never use this ordinary timeline',()=>{
 assert.equal(route('信用合作社12月27日開例行社員大會看決算，哪天送監事？'),null);
 assert.equal(route('一般合作社跟一般協會都在12月27日開大會，決算哪天送監事？'),null);
});

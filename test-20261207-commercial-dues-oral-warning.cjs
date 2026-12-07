const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-dues-warning-stage.js');
test('年費拖欠與否定停業，不假定已警告或已停權',()=>{
 for(const q of ['屏東商業同業公會這家會員的年費拖九個月啦，有勸它繳，還沒警告過。可以馬上停掉它的權利嗎？','不是問停業或退會，是屏東商業同業公會欠費。從未發警告、欠九個月了，也曾勸繳；這樣已經符合停權要件嗎？']){
  const r=route(q);a.match(r?.summary??'',/欠費滿9個月.*尚未警告.*不能依第64條直接停權/);a.doesNotMatch(JSON.stringify(r),/第65條/);
 }
 a.match(route('屏東商業同業公會公司欠費九個月，沒說做過哪些程序。可以立刻停權嗎？')?.summary??'',/確認是否曾依法警告/);
 a.equal(route('屏東商業同業公會的公司不是欠費，是已停業滿一年尚未復業，應不應註銷會籍？'),null);
 a.equal(route('普通協會會員年費拖九個月，還沒警告過，可以停權嗎？'),null);
});

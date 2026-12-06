'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const f=require('./association-dual-meeting-requests.js');
const one='一般協會，甲是過半理事書面連署請開臨時理事會，理事長收到；乙是監事會正式發函請開臨時會員大會，理事長也收到。各須在幾天內開完、只發通知行不行、超時找誰？';
const reverse='不是監事會自己召集大會。一般協會，監事會書面正式函請會員臨時大會且理事長已收到，理事會另由過半董事書面要求臨時理事會也已收到，兩邊分別怎麼算？';
test('separate 15/30 days, finish meetings, authority designates, both orderings',()=>{
 for(const q of [one,reverse]){
  const r=f(q);a.ok(r);a.deepEqual(r.dualMeetingRequestsContext.dates,[true,true]);
  a.match(r.steps[0][1],/15 日內開會完畢/);a.match(r.steps[1][1],/30 日內開會完畢/);
  a.match(r.steps[2][1],/不得|不能只/);a.match(r.steps[2][1],/主管機關得指定理事/);
 }
});
test('unknown B preserves known A; clarify, yes/no chip, fresh topic, do not resurrect state',()=>{
 const r=f(one.replace('理事長也收到','不知道理事長有沒有收到'));
 a.deepEqual(r.dualMeetingRequestsContext.dates,[true,null]);a.match(r.choiceHeading,/只確認/);
 a.deepEqual(f(r.choices[0].question,r.dualMeetingRequestsContext).dualMeetingRequestsContext.dates,[true,true]);
 a.deepEqual(f(r.choices[1].question,r.dualMeetingRequestsContext).dualMeetingRequestsContext.dates,[true,null]);
 const changed=f('只更正上一題的會員大會請求，還不確定理事長收到正式函沒有，臨時理事會的書面連署已收不變。哪一件能起算？',f(one).dualMeetingRequestsContext);
 a.deepEqual(changed.dualMeetingRequestsContext.dates,[true,null]);
 a.equal(f('換新題：普通合作社由理事會召集社員大會，要提前幾日書面通知？',changed.dualMeetingRequestsContext),null);
 a.equal(f(r.choices[0].question),null);
});
test('exclude special organizations, other topics, single question, no formal board action',()=>{
 for(const q of [one.replace('一般協會','商業同業公會'),one.replace('一般協會','法院登記社團法人'),one.replace('監事會正式發函','監事個人寫信'),one+'並問修章幾票？','一般協會，逾半理事書面連署要求開臨時理事會，理事長已收到。怎麼辦？']) a.equal(f(q),null);
});
test('single expressly compares against 30 without implying a second request',()=>{
 const r=f('一般協會，逾半數理事依法書面連署要求開臨時理事會，理事長已收，跟會員大會要三十天一樣嗎？如果只寄通知沒開完怎麼辦？');
 a.ok(r);a.match(r.summary,/15 日內開完/);a.equal(r.dualMeetingRequestsContext,undefined);
});

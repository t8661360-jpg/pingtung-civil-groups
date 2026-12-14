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
const check=(q,dates,prior)=>a.deepEqual(f(q,prior)?.dualMeetingRequestsContext?.dates,dates,q);
test('口語、已收、簽收均作明確事實，不重問',()=>{
 check('一般協會，過半數理事書面要求召開臨時理事會，理事長已收；監事會正式發函請求召開臨時會員大會，也已由理事長簽收。兩件要幾天開完？',[true,true]);
 check('一般協會這邊，理事超過一半的人聯名要開臨時理事會，理事長收到了；另外監事會也發函說要開臨時會員大會，理事長也收到了。是不是要各算各的？',[true,true]);
});
test('仍未簽收、只寄出、將來簽收、詢問簽收不得被猜成已收',()=>{
 for(const person of ['理事長還沒有簽收','還不知道理事長有沒有簽收','預計理事長明天才簽收','理事長是否簽收','那封只寄出','如果理事長有簽收，之後怎麼辦']){
  check(one.replace('理事長也收到',person),[true,null]);
 }
});
test('回執已簽確認 A，保留 B；兩封互不污染',()=>{
 const q='一般協會，監事會的正式函要開臨時會員大會，已由理事長簽收；另外過半理事已書面連署要求臨時理事會，但那封只寄出，沒收到。要分別多久開完，只缺哪一件收件？';
 const held=f(q)?.dualMeetingRequestsContext;
 a.deepEqual(held?.dates,[null,true]);check('只更正，理事長已在回執上簽收了理事的連署，其他不變。',[true,true],held);
});
test('明示收件日是已收件；保留另一份缺項，支援單獨更正',()=>{
 const r=f('一般協會過半理事書面請求臨時理事會，理事長 12 月 1 日收到；監事會另有正式書面請求臨時會員大會，寄出了但不知道收件日。兩件事各多久開完、怎麼起算？');
 a.deepEqual(r?.dualMeetingRequestsContext?.dates,[true,null]);
 check('更正，只是監事會那封信理事長在12月5日收到，理事連署那封仍是12月1日，兩個分別怎麼算？',[true,true],r.dualMeetingRequestsContext);
});

test('監事會請臨時會員大會：收到後起算、主管機關得指定，不是監事自召',()=>{
 const r=f('協會監事會書面請理事長開臨時會員大會，超過三十天了，可以請縣府指定召集人嗎？');
 a.match(r.summary,/實際哪天收到.*不能從寄信日代算/);
 a.match(r.steps[0][1],/收到後三十日內仍未開完.*主管機關得指定一名理事召集.*不是由監事自行召集/);
});

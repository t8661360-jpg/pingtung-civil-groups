'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./association-monitor-assembly-request.js');
const known='我們是一般立案社會團體，監事會發正式函叫理事長開臨時會員大會，他有簽收了，多久要真正開完，光發通知就過關嗎？';
const unknown='一般協會監事會正式發函請求臨時會員大會，理事長還不確定有沒有收到，現在用寄出日先算嗎？';
test('監事會函請不是自己開；收後30、會前原則15，沒有實收不從寄件日算',()=>{
 const r=f(known);a.equal(r.monitorAssemblyRequestContext.received,true);a.match(r.summary,/30 日內/);a.match(r.summary,/光發開會通知不算/);a.match(r.steps[1][1],/15 日/);a.match(r.steps[2][1],/指定理事/);
 const u=f(unknown);a.equal(u.monitorAssemblyRequestContext.received,null);a.match(u.summary,/不要先用投郵日算/);
});
test('保留更正、按鈕只可用於正確前情；不沿用下一題',()=>{
 const initial=f(known).monitorAssemblyRequestContext;
 const changed=f('只更正：監事會發函請開的臨時會員大會，理事長還不確定有沒有收到，現在用寄出的那日先算嗎？',initial);
 a.equal(changed.monitorAssemblyRequestContext.received,null);
 a.equal(f(changed.choices[0].question,changed.monitorAssemblyRequestContext).monitorAssemblyRequestContext.received,true);
 a.equal(f(changed.choices[0].question),null);
 a.equal(f('換新題：普通合作社由理事會召集社員大會，要提前幾日書面通知？',initial),null);
});
test('否定描述不錯當監事會會議；排除非案、其他團體及多事件',()=>{
 a.ok(f('一般協會，不是要開監事會，是監事會已經發函要理事長開臨時會員大會，他簽收了，可以只寄開會通知嗎？'));
 for(const q of [known.replace('一般立案社會團體','商業同業公會'),known.replace('監事會發正式函','監事個人發正式函'),known+'另外加問臨時理事會多久',known+'順便問財報送件','一般協會要開監事會，會前要通知多少天？',known.replace('監事會發正式函','監事會沒有發正式函')])a.equal(f(q),null,q);
});

test('更正監事會那封、已知理事連署不變，沿用兩份的不同實收狀態',()=>{
 const two=require('./association-dual-meeting-requests.js');
 const q='一般協會，過半理事書面請臨時理事會，理事長簽收；監事會正式發函請開臨時會員大會，那封只寄出沒收到。分別幾天開完，只要再確認哪一封？';
 const prior=two(q).dualMeetingRequestsContext;
 a.deepEqual(prior.dates,[true,null]);
 const r=two('更正，監事會那封正式函理事長確實簽收了，理事的書面連署不變。兩件怎麼算？',prior);
 a.deepEqual(r.dualMeetingRequestsContext.dates,[true,true]);
});

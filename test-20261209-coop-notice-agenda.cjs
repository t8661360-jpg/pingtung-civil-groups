const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-annual-audit-deadlines.js');
test('seven days and a missing agenda are independent',()=>{
 const x=route('普通合作社年度決算的大會書面通知，七天前有給社員，但沒有載明決算議案。這樣通知內容是否合規？');
 a.match(x?.summary||'',/已達會前7日.*內容不完整/);
 const y=route('另問，我們合作社那張開會單七天前就寄到了，但上面沒寫要審去年的帳，這樣算有通知好嗎？');
 a.match(y?.summary||'',/已達會前7日.*內容不完整/);
 const z=route('更正，不是提前時間不夠，七天沒問題，是那張紙根本沒列決算要討論。這關算過嗎？',x.auditLeadContext);
 a.match(z?.summary||'',/已達會前7日.*內容不完整/);
});
test('control: agenda present does not imply sufficient time or another group',()=>{
 a.match(route('普通合作社年度社員大會，書面通知提前七天送達，清楚列明召集事由和決算提議事項。日數及內容符合嗎？')?.summary||'',/已達會前7日.*內容符合/);
 a.match(route('合作社年度社員大會書面通知提早六天送達，清楚列明召集事由和決算提議事項，是否合規？')?.summary||'',/不足會前7日.*內容符合/);
 a.equal(route('一般協會年度社員大會，書面通知提前七天送達，清楚列明召集事由和決算提議事項，是否合法？'),null);
});

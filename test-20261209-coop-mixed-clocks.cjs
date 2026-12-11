const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-annual-audit-deadlines.js');
const first='普通合作社一年一次社員大會，監事只在開會前九天收到年度五種書表，原件和簽名的監查報告在四天前交還理事會，先問各自夠不夠；決算還沒表決，報備的一個月開始了沒？';
test('independent statutory times plus unapproved filing',()=>{const r=route(first);a.match(r?.summary||'',/9日.*未達至少10日.*4日.*已達至少3日.*還未起算/);});
test('a correction changes the actual dates and identifies a missing agenda',()=>{const r=route('更正一下，監事不是九天前收到，是十天前；還給理事會也不是四天前，是兩天前。通知七天前收到但忘了寫決算案。會後沒有表決，理事長已簽紀錄。五項各自怎麼辦？',route(first)?.auditLeadContext);a.match(r?.summary||'',/10日.*已達至少10日.*2日.*未達至少3日.*已達7日.*內容仍不完整.*不能代替承認/);});
test('partial info or another organization never borrows the pair context',()=>{a.equal(route('更正一下，改問信用合作社',route(first)?.auditLeadContext),null);a.notEqual(route(first.replace('四天前','預計四天前'))?.auditLeadContext?.kind,'coop-annual-clock-pair');a.notEqual(route(first.replace('一年一次社員大會','依法臨時社員大會'))?.auditLeadContext?.kind,'coop-annual-clock-pair');});

test('reordered actual actions keep two distinct dates and missing input does not get guessed',()=>{const reset='另問，普通合作社年度社員大會，原書類及報告三日前送還理事會，監事在會前十天已收到年度書類。兩段都來得及嗎？';a.match(route(reset)?.summary||'',/10日.*已達至少10日.*3日.*已達至少3日/);const unsure=reset.replace('三日前','不確定哪天');a.notEqual(route(unsure)?.auditLeadContext?.kind,'coop-annual-clock-pair');});

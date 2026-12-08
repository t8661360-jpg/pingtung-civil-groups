const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./meeting-proxy-by-organization.js').coopSecondMandate;
test('formal, oral and negated prefaces do not permit the second mandate',()=>{
 for(const q of ['普通合作社社員大會，同一個合格社員已接受一份書面委託，能再接受第二份嗎？','合作社要開社員大會，我朋友也是社員，他手上有別人的一張了，能不能多拿我的那一張？','不是問能不能書面委託，是問一般合作社社員大會一人可以拿兩張委託書、代理兩個社員嗎？']) a.match(f(q).summary,/^不能/);
});
test('answers the known mixed election facts and follows explicit correction',()=>{
 const r=f('普通合作社社員大會本人不能出席，已找同社社員書面委託但對方已接一份；現在能不能再接我、能不能找非社員親友、會後若我未出席想對宣布的選舉結果寫異議要幾天寄給誰？');
 a.match(JSON.stringify(r.steps),/三日內書面向主管機關/);
 a.match(f('更正，對方原本那一份並未受託成功，現在只接我一個，而且我們兩個是同社在籍社員。先只問能不能書面委託？',r.meetingProxyByOrgContext).summary,/^可以/);
});
test('not credit coop, ordinary association or an unqualified correction',()=>{
 for(const q of ['信用合作社社員代表大會可以一人接受兩份書面委託嗎？','換題，屏東商業同業公會會員代表大會每位代表能接兩份嗎？','更正，對方那份不成立，我們是社員，能否書面委託？'])a.equal(f(q),null);
});
test('second proxy in oral timing and unclear meeting type are not counted',()=>{
 const r=f('合作社社員大會，我已經幫一個社員到場，另一個也寫紙說給我代，可以替兩個人嗎？');
 a.match(r.summary,/^不能/);
 a.match(f('更正，第一份已正式撤回且不列出席，只剩一名社員書面委託，也沒有其他委託。這樣可以嗎？',r.meetingProxyByOrgContext).summary,/合法撤回/);
 const h=f('合作社的開會通知沒寫清楚是社員大會還是理事會，一位社員只打電話請別人代，能先算出席嗎？');
 a.match(h.summary,/電話委託不夠/);
 a.equal(f('信用合作社的通知沒寫清楚是社員大會還是理事會，電話代理能先算出席嗎？'),null);
});

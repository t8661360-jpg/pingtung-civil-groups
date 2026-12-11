const {test}=require('node:test'),a=require('node:assert/strict');
const {route:f}=require('./cooperative-annual-audit-deadlines.js');
const q='普通合作社監事會於社員大會前兩天送還審核報告和原書類給理事會，是否及時？';
test('actual supervisor return is tested against three days and includes original packet',()=>{
 const r=f(q);
 a.match(r.summary,/會前2日.*未達至少3日前/);
 a.match(JSON.stringify(r.steps),/全體監事連署.*原送的年度書類.*一併送還理事會/);
 a.match(f('更正會前四天已還理事會。還太晚嗎？',r.auditLeadContext).summary,/會前4日.*符合/);
 a.match(f('普通合作社監事看完那本帳，年會前兩天才把原表還理事，趕得上嗎？').summary,/會前2日.*未達/);
});
test('no unexplained carry, no other organization and no planned return stated as delivered',()=>{
 a.equal(f('更正會前四天已還理事會。還太晚嗎？'),null);
 a.equal(f(q.replace('普通合作社','信用合作社')),null);
 a.notEqual(f(q.replace('兩天送還','兩天打算送還'))?.auditLeadContext?.kind,'coop-annual-audit-return');
 a.notEqual(f('新題：一般協會監事給理事報告，會前兩天送。',f(q).auditLeadContext)?.auditLeadContext?.kind,'coop-annual-audit-return');
});

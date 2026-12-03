const test=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./requested-extraordinary-meeting');
const init='我們只有縣府立案、沒辦法院法人登記。協會有40名會員，10人已書面請求召開臨時會員大會，理事長不肯開，收到後可以找誰？';
const exact='更正，不是會員大會，是理事會，已超過半數理事連署，理事長收到之後幾天要開，還是不開怎麼辦？';
const base=route(init);
test('ordinary association assembly to board correction replaces the deadline and convener',()=>{
 a.match(base.summary,/30日/);
 for(const q of [exact,'理事超過半數有寫連署。不是問會員大會，是要開理事會，理事長收到後幾天要開？','一般協會理事已經過半書面連署要開理事會，理事長簽收後有幾天能開完？']){
  const r=route(q,base.requestedMeetingContext);a.equal(r.requestedMeetingContext.group,'board');
  a.match(r.summary,/臨時理事會由理事長.*15日內開完/);
  a.match(JSON.stringify(r.steps),/雙掛號.*回執.*報主管機關備查/);
  a.ok(r.refs.some(x=>x.source.endsWith('flno=14')));
 }
});
test('retains board jurisdiction in a follow-up and distinguishes supervisory correction',()=>{
 const correction=route(exact,base.requestedMeetingContext);
 const next=route('那理事長收到雙掛號後還是沒開會，要找誰召集？',correction.requestedMeetingContext);
 a.equal(next.requestedMeetingContext.group,'board');
 a.match(JSON.stringify(next.steps),/主管機關依人民團體法第32條/);
 const supervisor=route('更正，不是會員大會，是監事會，過半監事書面連署，召集人收到多久要開會？',base.requestedMeetingContext);
 a.match(supervisor.summary,/臨時監事會由監事會召集人.*15日/);
});
test('does not change ordinary cooperative procedure or infer organization in a standalone correction',()=>{
 const coop=route('普通合作社社員四分之一提出書面請求開臨時社員大會，理事會12天還沒通知，誰能召集？');
 a.match(coop.summary,/10日/);
 const fix=route('更正，不是社員大會，是監事會，監事過半連署，收到後何時開會？',coop.requestedMeetingContext);
 a.equal(fix.requestedMeetingContext.group,'coopboard');
 a.match(fix.summary,/共同署名/);
 a.notEqual(route(exact)?.requestedMeetingContext?.group,'board');
});

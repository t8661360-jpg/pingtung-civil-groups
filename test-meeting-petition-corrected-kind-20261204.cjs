const a=require('node:assert/strict'),test=require('node:test');const {route:f}=require('./requested-extraordinary-meeting.js');
const formal='一般協會有監事過半數連署要開臨時監事會，不是理事會。常務監事不理，書面怎麼寄、從哪日起算、多久內真的要開完？';
const oral='一樣一般協會，講白話一點，監事一半多的人合寫要臨時開個監事會，召集人收到了還是不開，掛號要留什麼，幾天，過期可以請誰處理？';
test('explicit and conversational supervisor petitions identify the same board',()=>{
 for(const q of [formal,oral]){const r=f(q);a.match(r.summary,/臨時監事會.*收到過半數書面連署後15日內開完/);a.match(r.steps.flat().join(' '),/指定監事一人召集/);}
});
test('explicit correction replaces the meeting kind and retains statutory exceptions',()=>{
 const p=f(formal).requestedMeetingContext;
 const q='更正：不是臨時監事會，是一般協會的臨時會員大會，五分之一會員連署，收到了多久開，還是15天嗎？';
 const r=f(q,p);a.match(r.summary,/臨時會員大會.*立案.*理事長實際收到後30日內要開完/);
 a.match(r.steps.flat().join(' '),/法院法人登記.*民法第51條/);
 a.equal(r.requestedMeetingContext.group,'assembly');
 a.equal(f('換題：其實我們是商業同業公會，不是一般協會。監事會函請臨時會員大會，理事長拒開？',p),null);
});

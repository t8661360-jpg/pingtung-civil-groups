const test=require('node:test'),a=require('node:assert/strict'),route=require('./board-vacancy-seats').route;
test('late arrivals do not retroactively create a quorum',()=>{
 for(const s of [
  '一般協會理事會9名理事都在任。表決當下僅4名理事本人在場，第5位理事在表決後才到，這一案的表決能成立嗎？',
  '我們一般協會9個理事都還在任，舉手時就4個在場啦，第5個投完才進門，這案算過嗎？',
  '不是會員大會，是一般協會理事會。第5個理事不是表決前就到，是投完才到。9個都在任，當時只有4個在場。能算這一案通過嗎？'
 ]) a.match(route(s)?.summary??'',/應出席 9.*本次 4.*未達成會.*不能回算/);
});
test('exclude proxy, record the time, and ask only for a missing vote-time attendance',()=>{
 const x=route('一般協會理事會9個理事都在任，舉手時只有4位本人在場，另有一張委託書，第5個本人投完才進門，這案算過嗎？會議紀錄上的出席跟表決要怎麼寫？');
 a.match(x?.summary??'',/本次 4.*未達成會/);
 a.match(JSON.stringify(x?.steps),/晚到時間與這案表決當時的人數分開記/);
 const voters=route('一般協會理事會9個理事都在任，4個在舉手，另有一張委託書，第5個本人投完才進門，這案算過嗎？會議紀錄上的出席跟表決要怎麼寫？');
 a.match(voters?.summary??'',/有幾位在任理事本人在場/);
 a.match(JSON.stringify(voters?.steps),/舉手人數或委託票/);
 const y=route('一般協會理事會9位都在任，第5位理事在表決後才到，這案能通過嗎？');
 a.match(y?.summary??'',/至少 5.*有幾位在任理事本人在場/);
 const z=route('補充，表決當時只有4位本人在場。',y.boardSeatContext);
 a.match(z?.summary??'',/本次 4.*未達成會/);
 const ok=route('一般協會理事會9個理事都在任，第5個本人在開始審議前已進門，表決時確實5人在場，3票贊成，這案可以通過嗎？');
 a.match(ok?.summary??'',/本次 5.*3 票達到/);
 a.equal(route('換題，合作社理事會9位，5位出席，3位同意，可以通過嗎？',x.boardSeatContext),null);
});

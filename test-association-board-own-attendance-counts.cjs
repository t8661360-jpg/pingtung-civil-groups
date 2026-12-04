const test=require('node:test'),a=require('node:assert/strict');
const run=require('./representative-proxy-cap.js').socialBoardCounts;
const base='一般協會，理事原定9位，開理事會當天只有4人親自出席，第5位交書面請別的理事代理，可以湊5人開會嗎？如果照開，會議紀錄要當會員大會30天內送縣府嗎？';
test('actual four plus one proxy is not quorate and cannot create a passed record',()=>{
 const r=run(base);a.match(r.summary,/至少要5人本人出席，只有4人/);a.match(r.steps.flat().join(' '),/不能記普通案已通過.*不是會員.*三十日備查/);
 const oral=run('一般協會九席理事都在任，四個本人到，第五個說授權別人替他開會也替他投票。這樣會成立嗎、代理的票要算嗎、紀錄該不該寫成已通過？');
 a.match(oral.summary,/未達成會.*只有4人/);
});
test('correction turns quorum at five, and ordinary roll-call votes also need majority',()=>{
 const p=run(base).boardAttendanceContext;
 const q='更正，同一個一般協會不是四位，是五位理事本人親到，九席都在。普通議案三人同意，沒有代理也沒有迴避。會議開得成嗎、三票夠嗎、紀錄留什麼、要照會員大會那樣一律30日送件嗎？';
 const r=run(q,p);a.match(r.summary,/5人本人出席已達.*至少3票.*3票達門檻/);
 const loser=run('補充，普通案2票同意，這場算過嗎？',r.boardAttendanceContext);
 a.match(loser.summary,/2票不足/);
});
test('does not apply board rules to a fresh or corrected assembly, social-joint meetings or co-op',()=>{
 const p=run(base).boardAttendanceContext;
 for(const q of ['換個問題，一般協會的會員大會，不是剛才的理事會。會員有100個，40人親到，另11個有效書面代理。能開嗎？','更正，是一般協會的會員大會，不是理事會，有不同會員代理。能開嗎？','普通合作社理事會，九席四人親到，一人委託。能開嗎？','一般協會理監事聯席會，9席理事親自到4人、1人代理，可以成會嗎？'])a.equal(run(q,p),null);
});
test('monitor meeting stays separate and asks only for missing group count',()=>{
 const q='一般協會應出席3席監事，監事會1位監事親自出席，另一位給委託書。能開會嗎？';
 a.match(run(q).summary,/3席監事至少要2人.*只有1人/);
 a.match(run('一般協會監事會2位監事本人出席，還有1位委託，要怎麼算是否成會？').summary,/已知2位.*只需核對應出席監事總數/);
});

const test=require('node:test'),a=require('node:assert/strict'),{explicitAssociationPetitionClock:f}=require('./requested-extraordinary-meeting.js');
const first='我們是只立案沒登記法人的一般協會，90個會員裡18個聯名寄正式書面給理事長、他已簽收。我想知道30天內是發通知還是得開完臨時會員大會、要提前幾天通知、完全不理之後可請誰處理？';
const correction='補充一下，總數不是90，是91人，還是18個共同具名。這樣五分之一到了嗎、原本30天還從簽收算嗎？18張連署單可直接當出席票嗎？如果補一個人簽，什麼時候才開始算？來不及準備能只寄通知嗎？';
test('recognizes ordinary association colloquial petition and correctly scopes the threshold',()=>{
 const out=f(first);a.match(out?.summary??'',/30日內.*開完.*90 人.*18 人達/);
 a.match(JSON.stringify(out.steps),/會前15日.*指定理事/s);
 a.doesNotMatch(JSON.stringify(out.steps),/法院許可/);
 const next=f('同樣這件事，18個會員有達五分之一沒錯吧？理事長收到請求後一個月都沒開會，不是問例行大會那種，臨時會到底會要開完才算，還是把信寄出去就好？',out.requestedMeetingContext);
 a.match(next?.summary??'',/30日內.*開完.*90 人.*18 人達/);
});
test('update denominator without resetting scope and do not count petition as presence or votes',()=>{
 const next=f(correction,f(first).requestedMeetingContext);
 a.match(next?.summary??'',/91 人.*19 人.*18 人不足.*不從這份連署/);
 const steps=JSON.stringify(next.steps);a.match(steps,/連署不是出席、委託書或表決票/);
 a.match(steps,/不能從原本不足額的收件日推定期限/);
 a.equal(f(correction,null),null);
});
test('explicit change to board overrides previous meeting',()=>{
 const q='更正，我不是問會員大會，是理事會。一般協會七個理事有四個書面具名給理事長並簽收，幾日內要開完、理事何時收通知、一直不開怎麼處理？';
 const out=f(q,f(first).requestedMeetingContext);a.match(out?.summary??'',/15日內.*開完.*7 人.*4 人達/);
 a.match(JSON.stringify(out.steps),/會前7日/);
});
test('new topic or independent advice does not inherit petition facts',()=>{
 for(const q of ['換題，普通合作社今年大會從哪天起算？','更正，是監事會不是會員大會，收件後15日是開完嗎？','補充，法院已完成法人登記，30天要開完嗎？','更正，總數改成82位，有沒有連署？','一般協會會員大會散會後30天要發什麼通知？'])
  a.equal(f(q,f(first).requestedMeetingContext),null,q);
});
test('the count of signers alone must not become the whole membership',()=>{
 const out=f('我們一般協會只有立案，18個會員聯名寄正式書面給理事長，30天要把臨時會員大會開完還是先寄通知？');
 a.match(out?.summary??'',/先核對具資格人數/);a.doesNotMatch(out.summary,/18 人達/);
});

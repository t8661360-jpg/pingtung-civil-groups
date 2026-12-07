const {test}=require('node:test'),a=require('node:assert/strict');
const {earlyMemberPetitionClock:route}=require('./requested-extraordinary-meeting.js');
test('臨時會員大會人數明示時直算，維持未明法人狀態的條件分流',()=>{
 for(const q of [
  '一般立案協會最近一次理事會審定名冊有91位會員，18位以書面連署請理事長開臨時會員大會，達到五分之一嗎？',
  '我們一般協會名單上九十一人，十八個有簽，想叫會長開臨時的大會，不是理事會，這樣人夠嗎？',
  '不是開臨時理事會，是普通協會臨時會員大會。連署18個，最近一次理事會的正式名冊91人，可以要求理事長開嗎？'
 ]){
  const r=route(q);a.ok(r,q);a.match(r.summary,/至少要 19 人.*18 人不足/);a.match(r.steps.at(-1)[1],/至少 10 人/);
 }
 const r=route('一般協會只有縣府立案，最近審定名冊91人、18人書面連署臨時會員大會，夠不夠？');
 a.ok(r);a.match(r.summary,/18 人不足/);
 const f=route('更正只改連署人數為19人，其他不變。現在已達門檻嗎？',r.requestedMeetingContext);
 a.match(f.summary,/19 人達人數門檻/);a.doesNotMatch(f.summary,/已經(?:逾期|收到)/);
 a.equal(route('普通協會全體91人，18位書面連署要臨時會員大會，監事會也正式發函，兩件夠不夠？')?.requestedMeetingContext?.numericMemberPetition,undefined);
 a.equal(route('合作社社員大會91人18位聯名的問題，想改問理事會。')?.requestedMeetingContext?.group,undefined);
});

const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./meeting-objection-path.js');
test('effective mailing day is not a negated day or a later receipt',()=>{
 for(const question of [
 '普通合作社的社員大會選理監事，我是沒出席的社員，會後第3天把書面異議掛號寄給主管機關，第5天才收到，這樣仍算期限內嗎？',
 '我們合作社剛改選，我當天沒去，書面異議在會後第三天郵戳，接件是第五天。要看郵戳還是要看收件日？',
 '不是一般協會，是普通合作社，開大會選理監事那天我沒參加。我不是第五天才寄，是第三天照郵局郵戳寄，主管機關第五天才收；這樣有逾期嗎？']){
  const r=route(question); a.match(r.summary,/第3日.*通常仍在3日內/); a.doesNotMatch(r.summary,/第5日/);
  const s=route('更正第三天是寫好日期，我是第四天才到郵局掛號，還是普通合作社沒有出席的社員。這樣期限就不一樣了嗎？',r.meetingObjectionContext);
  a.match(s.summary,/第4日.*通常已超過3日/);
 }
});
test('an attendee cannot claim the three-day absent route, and then a new association switches rules',()=>{
 const r=route('普通合作社選舉我有全程出席，主席宣布結果後我沒當場提出異議，後來第2天才寄書面給縣府。還能走三日的程序嗎？');
 a.match(r.summary,/不能改用未出席者/);
 const s=route('換新題：一般協會選舉，我是出席的會員，結果宣布後第10天要提出書面異議，是找團體還是縣府、仍在期限嗎？',r.meetingObjectionContext);
 a.match(s.summary,/15 日內，以書面向協會/);
});

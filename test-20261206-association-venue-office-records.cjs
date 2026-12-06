const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-venue-office-records');
const a='一般協會下次大會只換會場、沒有另改已立案的會址；之前通知已寄。新會場資訊要不要重發、原會址還要報嗎、前場大會已閉會紀錄幾日內報？';
test('a different venue is not an office move or a change to the earlier filing clock',()=>{
 const out=route(a);
 for(const v of [/重新發出更正通知/,/會前 15 日/,/不用辦正式會址異動/,/實際閉會日起算，30 日內/])assert.match(out.summary,v);
});
test('the real address correction leaves the earlier record and does not invent dates',()=>{
 const b=route('更正，這次不只是會場，立案會址也會移到新地點，前次大會條件不變。哪個會議先做決議，向誰備查，前次紀錄多久？',route(a).associationVenueOfficeContext);
 assert.match(b.summary,/理事會決議通過，再報團體立案主管機關備查/);assert.match(b.summary,/30 日內/);assert.doesNotMatch(b.summary,/不用辦正式會址異動/);
});
test('ordinary notice near the meeting should not automatically treat it invalid',()=>{
 const b=route('不是搬正式會址，普通協會的會員大會換一個地方開，離開會只剩10天，是否可以按原日子開？');
 assert.match(b.summary,/不足 15 日.*宜改期.*不直接宣告原會無效/);
 const c=route('一般協會大會換會場，正式會址沒變，離會期剛好還剩15天，通知怎麼辦？');
 assert.equal(c.associationVenueOfficeContext.tooShort,false);
});
test('partial scope asks only about office after answering notice, and choice preserves minutes',()=>{
 const a=route('一般協會的下一場會員大會改場地，仍不知道正式會址有沒有改。原會議通知怎麼更新？上一次大會已閉會，紀錄多久內報？');
 assert.match(a.summary,/重新發出更正通知.*30 日內/);
 assert.equal(a.choices.length,2);
 const c=route(a.choices[0].question,a.associationVenueOfficeContext);
 assert.match(c.summary,/不用辦正式會址異動.*30 日內/);
 assert.equal(route(a.choices[0].question,null),null);
});
test('no takeover of other legal scopes',()=>{
 for(const q of ['一般協會大會原委託改場地，代理人要重簽嗎？','商業同業公會大會場地改了。','一般協會跨縣市變更主管機關，大會也要換場地？','一般協會選舉改期又改會場，選票要重作嗎？'])assert.equal(route(q),null);
});

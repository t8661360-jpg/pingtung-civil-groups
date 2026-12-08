const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-venue-office-records');
test('meeting floor corrections, negation and split of minutes versus registered office',()=>{
 for(const q of [
 '一般協會的理事會本來開會日期沒變，只是會議室從同一棟樓的二樓換三樓，已發的通知要怎麼處理？',
 '我們協會理事還是同一天到同個地址，樓上換一間開會，通知都寄了，還要跟理事說嗎？',
 '不是會址搬家，是協會理事會那天從三樓改二樓，開會日期不動，舊通知怎麼辦？',
 '協會理事會日期不改、同一地址換樓層，通知已寄，怎麼更正？如果大家已知道，要不要把換樓這件事另外報成會址異動、紀錄要寫哪一樓？'
 ]){let x=route(q);a.ok(x,q);a.match(x.summary,/不用報成會址異動/);a.match(x.steps[1][1],/實際開會的樓層/);}
});
test('real registered address movement handled separately, ambiguity or other bodies left alone',()=>{
 const real='更正，不是理事會臨時換樓層，是協會登記會址確實從二樓改到三樓，這次開會照常。會址需要報嗎？';
 a.match(route(real).summary,/先經理事會決議，再報/);
 for(const q of ['普通合作社理事會同一地址換樓層，通知怎麼改？','一般協會會員大會同一地址換樓層，通知怎麼改？','理事會換樓層，通知怎麼改？','協會理事會的通知幾天前寄？'])
  a.equal(route(q),null,q);
});

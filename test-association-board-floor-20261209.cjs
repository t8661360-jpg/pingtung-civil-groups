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
test('fixed time, same building and only a meeting room are not office relocation',()=>{
 for(const q of [
 '一般協會的理事會115年12月29日晚上7點照開，只臨時把同一棟樓二樓會議室改為五樓，登記會址沒改，要做會址變更嗎？',
 '不是辦公室搬家，沒有換登記地址，12月29日一般協會理事會照舊時間、同一棟改一個樓層，算會址異動嗎？',
 '一般協會非緊急理事會12月29日時間不變，只把會議臨時從二樓換到同棟五樓。理事要不要一個個通知，紀錄寫哪樓，縣府地址要不要換？'
 ]){const x=route(q);a.match(x.summary,/不用報成會址異動/,q);a.match(x.steps[1][1],/實際開會/);}
 a.match(route('更正，不是只換會議室，協會登記會址真的改到新門牌，以後辦公都在那；還能只改理事會通知嗎？').summary,/不能只改通知/);
 a.equal(route('一般協會理事會時間還沒訂，同棟從二樓換到五樓，通知和會址要怎麼處理？'),null);
});

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-member-business-stages');
test('已復業先回仍未復業條件不合，不能刪名',()=>{
 for(const q of [
  '屏東縣商業同業公會會籍，會員公司先辦了暫時停業，理事會還沒查核就已復業。可以用先前停業滿一年將它除名嗎？',
  '屏東同業公會的店停做整整一年，不過理事還沒決定它就又開了，還能把它名字劃掉嗎？',
  '同一間商業同業公會的會員停業滿一年，但在理事會處理之前已經復業。可以按一年自動把他從會籍刪掉、能不能投票、要不要通知原發證機關、跟永久停業是一樣嗎？'
 ]){const v=route(q);assert.match(v?.summary??'',/^不能。.*尚未復業/);assert.match(JSON.stringify(v.steps),/沒有依第65條註銷.*不按這條報送/);}
});
test('尚未復業、事業停止及跨組織不會冒進為已復業',()=>{
 for(const q of ['商業同業公會會員公司停業滿一年尚未復業，理事會尚未決議，會籍怎麼辦？','商業同業公會會員公司停業滿一年已復業，理事會已決議辦註銷會籍，投票行不行？','不確定是商業同業公會還是一般協會，會員公司停業一年，理事會還沒處理就復業，能除名嗎？'])assert.notEqual(route(q)?.category,'商業同業公會｜停業與復業');
});

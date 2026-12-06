const {test}=require('node:test'),a=require('node:assert/strict');
const {explicitActivityPause:f}=require('./plain-spoken-winding-up.js');
const flatten=x=>[x.title,x.summary,...x.steps.flat()].join('\n');
test('the qualified negation does not become a permit revocation',()=>{
 const x=f('一般協會今年只是暫停辦原定活動，會員大會沒有決議解散、主管機關也沒有撤銷或廢止立案，要辦清算嗎？');
 a.match(flatten(x),/只是活動先停[\s\S]*不必因此開始清算[\s\S]*原會員資格不因一項活動暫停/);
});
test('spoken and reversed variants correctly keep current association records and property',()=>{
 for(const q of [
  '我們一般協會這陣子不辦活動了，先停一下而已，沒有要收掉協會，也沒被縣府廢止。現在要把會裡剩下的錢分掉嗎？',
  '不是解散整個一般協會，是今年活動先不辦，大會從沒議決解散。原本的會籍和會產要一併清掉嗎？',
  '一般協會只有一個常態活動暫停，立案還在、會員大會沒有決議解散。會的財產現在可以分會員嗎、會員會籍或應辦的會務要不要照常處理？'
 ])a.match(flatten(f(q)),/財產不是會員可自行分掉/);
});
test('do not suppress a formal dissolution, order or distinct organization',()=>{
 for(const q of [
  '一般協會原本只是暫停活動，大會原本沒決議解散，但後來已通過解散，現在要清算嗎？',
  '一般協會活動一直暫停，大會沒有決議解散，但主管機關已廢止許可，會產怎麼清算？',
  '一般協會只是暫停活動，大會沒有決議解散，但收到停止業務處分書，會務如何處理？',
  '普通合作社只是暫停活動，沒有決議解散，要處理財產嗎？'
 ])a.equal(f(q),null,q);
});

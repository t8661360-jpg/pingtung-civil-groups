const test=require('node:test'),a=require('node:assert/strict');
const {commercialPropertyMortgage:route}=require('./property-security-triage');
test('commercial purchase tracks prior authorization, later ratification and report, including ordinary language',()=>{
 for(const q of [
  '商業同業公會買會館，會員代表大會先授權理監事聯席會，買完還要追認嗎？',
  '同業公會要買會館，代表先點頭讓理事監事一起辦，辦完還要送回大會嗎？',
  '不是要賣喔，是同業公會買新會館，先經代表大會授權聯席會，事後要不要再過一次？',
  '如果是縣商業會買會館，先拿到代表大會授權再由聯席會通過，買完還用報備嗎？'
 ]){
  const x=route(q);a.ok(x,q);a.match(x.summary,/特殊需要.*大會.*授權.*聯席.*追認.*備查/);
  a.ok(x.refs.some(r=>r.source.includes('D0050106')));
 }
});
test('changed or missing critical facts prevent a false permission',()=>{
 a.match(route('商業同業公會要買會館，大會之前沒授權，理監事聯席會能不能先買再追認？').summary,/未取得.*不能.*先買再追認/);
 a.match(route('商業同業公會不是要買，是把會館抵押，聯席透過事前授權通過，能在大會事後追認嗎？').summary,/不能先抵押再追認/);
 a.equal(route('公會要買會館可以先簽再追認嗎？'),null);
 a.equal(route('一般協會要買會館，先讓聯席會過再追認可以嗎？'),null);
 a.equal(route('公司自己要買會館，去問商業同業公會會費和入會嗎？'),null);
});
test('do not consume the paired actors and minutes as one purchase',()=>{
 a.equal(route('縣商業會跟同業公會同日各開代表大會。公會要賣會館，縣商業會要買會館但大會沒先授權，聯席會能先買嗎？兩邊的大會紀錄幾天送？'),null);
});

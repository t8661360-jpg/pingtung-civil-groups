'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{countyCommerceDues:route}=require('./local-commercial-guild-enrolment');
test('團體比例與直接會員相等的上限分開判斷，不要求虛構的金額',()=>{
 for(const q of [
  '屏東縣商業會的公會團體會員按自身常年會費收22%，直接加入的公司會員年費和最低的團體會員會費完全一樣。兩種會費是否符合金額上限？',
  '縣商業會收公會22趴；自己直接加入的行號，會費跟所有公會裡最低那一家收得一樣。這兩筆有超收嗎？',
  '某縣商業會一個團體會員占它自己常年會費的22%，直接公司會員年費跟最便宜的團體會員相同，兩個金額各合規嗎？'
 ]){
  const x=route(q); a.match(x?.summary??'',/不能收 22%.*沒有超過法定金額上限；仍須依縣商業會章程/,q);
  a.doesNotMatch(x.steps.flat().join(' '),/不能猜金額/);
 }
});
test('更正只改各自已知的條件，不把團體比率當成公司上限',()=>{
 const x=route('更正縣商業會的團體會員是收20%，不是22%；直接公司會員的常年會費比所有團體會員的最低額高。兩邊分別有沒有超過？');
 a.match(x?.summary??'',/20% 在 10% 到 20% 之內.*高於團體會員最低額，超過法定金額上限/);
});
test('仍確認未知最低額，不猜比較，也不處理入會或同業公會費級',()=>{
 const unknown=route('屏東縣商業會的團體會員收20%，直接公司會員年費9千元，不知道團體會員最低額。兩邊有沒有超出？');
 a.doesNotMatch(unknown?.summary??'',/沒有超過法定金額上限|高於團體會員最低額/);
 a.match(unknown.steps.flat().join(' '),/不能猜金額/);
 a.equal(route('屏東縣商業同業公會本身尚未加入縣商業會，是否應加入？'),null);
 a.equal(route('加入商業同業公會，不是縣商業會。公會以資本額並參考營業額排常年會費等級，可以嗎？'),null);
});
test('不確定是否相等不是已知相等',()=>{
 const z=route('屏東縣商業會對公會團體會員收20%，它不確定直接公司會員的年費是不是跟最低的團體會員會費相同，兩類可以判斷嗎？');
 a.match(z?.summary??'',/20% 在 10% 到 20% 之內/);
 a.doesNotMatch(z.summary,/沒有超過法定金額上限|依題述與團體會員最低額相同/);
 a.match(z.steps.flat().join(' '),/不能猜金額/);
});

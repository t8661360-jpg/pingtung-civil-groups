const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./association-election-result-objection.js');
test('reject an absent-history reference when an attending member explicitly says they were there',()=>{
for(const q of [
'另問，不是問縣府報備，也不是問我沒去。一般協會選舉我當天在場，結果宣布至今第八天，能以書面向協會提異議嗎？',
'另問，我不是沒去，是有親自出席一般協會的大會投票。選舉結果宣布第8天，還能書面向團體提出嗎？',
'另問，我們一般協會換理監事，我人有到，結果唸完現在第八天，寫不服選票處理要交哪裡，還來得及嗎？']){
 const v=r(q);a.equal(v?.context.attendance,'present',q);a.equal(v.context.day,8,q);a.match(v.summary,/向辦理選舉的協會提出，不是送縣府/);
}
});
test('the organization receipt clock differs from the results announcement clock',()=>{
 const v=r('另問，一般協會會員有到場，結果宣布第8天交書面異議。交哪裡、兩個15日各從哪時算、團體應怎麼回，仍有爭議的下一步？');
 a.match(v?.summary||'',/第 8 天.*宣布日起 15 日內/);
 a.match(v.steps.flat().join(' '),/收到.*異議書後 15 日內.*書面回覆.*向法院起訴/);
 for(const q of ['同一案更正，宣布到今天是第18天，不是第8天，當場沒有提。還可走十五日程序嗎，有沒有其他可做的下一步？','承接上題更正，不是第八日，已經超過宣布後十八日，當場沒有提出過。還能走同一個十五日的書面異議程序嗎？']){
  const w=r(q,v.context);a.equal(w?.context.day,18);a.match(w.summary,/通常已超過/);
 }
});
test('actual absence and non-association inputs remain excluded',()=>{
 const absent=r('一般協會我本人當天沒有出席理監事選舉。結果宣布第8天要書面異議，可以嗎？');
 a.equal(absent?.context.attendance,'absent');a.match(absent.summary,/不能直接套用/);
 a.equal(r('普通合作社，我有出席，選舉結果宣布第8天要書面異議。'),null);
 a.equal(r('商業同業公會，我有出席，選舉結果宣布第8天要書面異議。'),null);
});

test('a withdrawn date or an upper bound is not a new known day',()=>{
 const p=r('一般協會我本人出席理監事改選，結果宣布後第八天，可否依第25條向協會提書面異議？').context;
 for(const q of ['同一案更正，不是第八天，日期還沒弄清楚。還能提異議嗎？','同一案更正，宣布結果還沒滿18天，仍可以提出異議嗎？']){
   const a1=r(q,p);a.equal(a1?.context.day,null,q);a.match(a1.summary,/確認實際宣布結果的日期/);
 }
});

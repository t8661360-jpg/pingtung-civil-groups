'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-county-board-seat-caps');
test('a ratio like 代表一半 is never a headcount: copy explicit shared 40 to both groups',()=>{
 const r=route('一樣40位代表，屏東縣商業會和屏東縣的商業同業公會可各選21位理事嗎？上限是否都先受全體代表一半限制？');
 a.equal(r.steps.length,2);for(const [,s] of r.steps)a.match(s,/有效會員代表40人.*理事最多20席.*21席，超過/);
});
test('spoken 40 versus a proposed 21 is not a formation question',()=>{
 for(const q of ['屏東縣商業同業公會全體會員代表只有40位，章程可定21位理事嗎？','縣內這個商業同業公會，能投票的會員代表只有四十個。理事寫二十一席是超過了嗎？']){
  a.match(route(q).summary,/理事最多20席.*21席，超過/);
 }
});
test('judge both caps and the source-of-office quotas, then preserve the unchanged guild',()=>{
 const q='同時問兩個：屏東縣商業會60位有效代表，擬27理事與9監事，直接會員公司代表想占十名理事及四名監事，各合法嗎？另一個屏東縣商業同業公會有60代表，理事可以設到其中27嗎？請把五個判斷分開。';
 const r=route(q);a.match(r.steps[0][1],/監事最多9席.*所問10席超過.*所問4席超過/);
 a.match(r.steps[1][1],/理事最多21席.*27席，超過/);
 const x=route('更正只把縣商業會的會員代表從60改到50，原訂27理事、9監事還可以嗎？公司代表占10名理事不能沿用吧？',r.commercialCountyBoardCapsContext);
 a.match(x.steps[0][1],/50人.*理事最多25席.*27席，超過.*先依法調整/);
 a.match(x.steps[1][1],/60人/);
});

const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./commercial-district-premeetings.js');
test('regional inference uses effective delegates, not companies and not equal seats',()=>{
 for(const q of ['屏東縣商業同業公會有四百名有效會員代表，想先按地區開會再選代表。是各區平均給名額嗎？','同業公會有四百個代表，不是四百家廠商。分區開預備會是按人數比例選嗎？']){
  const f=r(q);a.match(f.summary,/400 名.*人數比例.*合開代表大會/);a.match(f.steps[0][1],/不逕自平均/);
 }
});
test('mixed regional and chamber seats, arithmetic and independent correction',()=>{
 const f=r('甲是有400位會員代表的屏東縣商業同業公會，甲的兩區原代表300和100，共選40名分區代表。乙是屏東縣商業會，一家直接會員公司想派兩個人，另一個團體會員則問看其負擔經費比例？');
 a.match(f.summary,/30 席和 10 席.*合開/);a.match(f.summary,/每家限一位.*團體會員.*經費比例/);
 const v=r('更正只改甲，會員代表282位，不是400。以商業團體法第30條的分區預備會來說，甲還能直接照前面做嗎？乙的直接會員代表上限照舊。',f.commercialDistrictContext);
 a.match(v.summary,/282 名.*不符合.*每家限一位/);a.doesNotMatch(v.summary,/30 席/);
});
test('missing head count is queried; explicit association reset points to its own statute',()=>{
 a.match(r('屏東縣商業同業公會想按地區先開會再選代表，會員代表人數不清楚。').summary,/只需補這個人數/);
 a.match(r('重開一題，我說的是一般協會，不是商業同業公會，能直接引用商業團體法第30條嗎？').summary,/人民團體法第28條.*核備/);
 a.equal(r('工業同業公會有四百個會員代表，可以分區選代表嗎？'),null);
});

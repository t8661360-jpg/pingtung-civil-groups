const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./commercial-district-premeetings.js');
test('analytical, colloquial and equality: guild counts all member delegates',()=>{
 for(const x of ['屏東縣商業同業公會有301名會員代表，可以分區先選代表再開大會嗎？','我們縣內同業公會代表超過三百了，想分區先開小會再派人去大會，行不行？']){
  const f=r(x);a.match(f.summary,/同業公會.*超過 300.*人數比例/);a.match(f.steps[1][1],/理事會通過.*縣政府/);
 }
 const v=r('縣商業同業公會剛好300名會員代表，能依商業團體法第30條走分區預備會嗎？');
 a.match(v.summary,/300 名.*未超過 300/);
});
test('chamber unknown denominator coexists with a definite guild count',()=>{
 const f=r('不是普通協會，是縣商業會有301名會員代表。可以分區先開預備會再合開嗎？另一個縣同業公會剛好300名會員代表，能照做嗎？');
 a.match(f.summary,/同業公會：300 名.*不符合/);a.match(f.summary,/只需確認.*公司、行號直接會員/);
 const v=r('更正，另一個縣同業公會也有301名會員代表，不是300人。分區代表要怎麼產生？',f.commercialDistrictContext);
 a.match(v.summary,/301 名.*得按地域/);a.doesNotMatch(v.summary,/縣商業會/);
});
test('only direct delegates are a chamber denominator or enter a premeeting',()=>{
 const no=r('縣商業會的公司、行號直接會員代表只有290人，另有30名團體會員代表，合計320。可以分區改選嗎？');
 a.match(no.summary,/290 名.*未超過 300.*不能把團體會員代表加進/);
 const yes=r('屏東縣商業會有301名公司、行號直接會員代表，另有30名公會團體會員代表。可以按區預備會選出哪一批？');
 a.match(yes.summary,/301 名.*僅由他們.*原本的代表合開/);a.ok(yes.refs.some(x=>x.source.endsWith('flno=40')));
});
test('do not reuse across questions or different authority',()=>{
 const f=r('屏東縣商業同業公會有301名會員代表，可以分區先選代表再開大會嗎？');
 for(const q of ['新問題：普通協會會員301人要分區選代表嗎？','工業同業公會301人能分區選代表嗎？','縣商業會各區的代表名冊可公開嗎？','縣商業會公司怎麼加入同業公會？'])a.equal(r(q,f.commercialDistrictContext),null);
});

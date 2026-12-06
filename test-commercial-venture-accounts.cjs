const a=require('node:assert/strict'), test=require('node:test'), f=require('./guild-grant-and-budget').commercialVentureAccounts;
const full=q=>JSON.stringify(f(q));
test('accounts and permission to operate are separate in formal and oral queries',()=>{
 for(const q of ['屏東商業同業公會自己經營固定販售業務，帳可以和常年會費放同一套嗎？','我們是屏東同業公會，自己固定賣東西，那本帳可以跟會員每年繳的會費一起記嗎？']){
  const r=full(q);a.match(r,/不能和常年會費混在同一套.*第38條.*目的事業主管機關.*第68條/);
 }
});
test('both and changed-only facts',()=>{
 a.match(full('屏東縣商業會跟屏東商業同業公會各自有一項自己經營的固定業務。兩邊都要另外分帳？年底各是誰先審？'),/第38條.*縣商業會.*第62條.*會員代表大會/);
 const r=f('更正：縣商業會有經營販售；同業公會沒經營販售，只有會員繳常年會費。哪一邊還需要另立這個事業會計？');
 a.match(r.summary,/同業公會只收會費.*縣商業會若屬依法興辦事業/);
 a.match(full('換個新題，上面有經營販售的改成一般社會團體協會，不是商業會。能直接套商業團體法第三十八條的規定嗎？'),/不能直接套用/);
});
test('do not redirect regular dues or other entity',()=>{
 a.equal(f('屏東商業同業公會常年會費怎麼算？'),null);
 a.equal(f('普通合作社自己經營販售業務，是否另立會計？'),null);
 a.equal(f('同業公會經營販售的補助核銷和會費是否分帳？'),null);
});

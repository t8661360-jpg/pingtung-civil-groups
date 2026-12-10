const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./organization-reserve-fund');
test('ordinary association amount exact, including one dollar over and correction',()=>{
 const x=route('一般社會團體這年收入總額100萬元，準備基金想提20萬元可以嗎？這筆基金和利息要不要另開專戶？');
 a.match(x.summary,/200,000元剛好達上限/);
 a.match(route('更正，不是準備基金剛好20萬，是上述一般協會年收入100萬要提20萬零1元，還在上限內嗎？',x.reserveFundContext).summary,/200,001元超出上限1元/);
 const z=route('補充，準備基金改成20萬零1元。',x.reserveFundContext);
 a.match(z.summary,/200,001元超出上限1元/);
});
test('oral, known benefit gate, and unknown revenue',()=>{
 a.match(route('一般協會一年總收入一百萬，想留二十萬當準備基金，連銀行孳息都放在原本日常帳戶就好嗎？').summary,/200,000元剛好達上限.*專戶/);
 a.match(route('一般協會收入總額100萬，準備基金想提20萬，存在專戶。理事長單獨同意可花利息嗎，要誰通過？不是問合作社公積金。').summary,/200,000元剛好達上限.*須理事會通過/);
 a.match(route('一般協會準備基金不知道年度總收入，只知道想提5萬。專戶利息能否動支？').summary,/250,000元.*請補年度收入總額.*理事會通過/);
});
test('do not apply association ratio to funded balances or other organizations',()=>{
 a.equal(route('普通合作社準備基金想提20萬，帳戶要專用嗎？'),null);
 a.doesNotMatch(route('商業同業公會總收入100萬，準備基金想提20萬，能動支嗎？').summary,/200,000|上限20%/);
 a.match(route('一般協會準備基金想提列20萬，將政府補助餘款併成一筆可不可以？').summary,/不能把縣府補助餘款併入/);
});

test('decimal or ambiguous abbreviated currency is not misread as a smaller sum',()=>{
 a.match(route('一般協會年收入1,000,000元，準備基金想提20萬。').summary,/200,000元剛好達上限/);
 a.doesNotMatch(route('一般協會年收入100萬，準備基金想提20萬五。').summary,/200,005/);
});

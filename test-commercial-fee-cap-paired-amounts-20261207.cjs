const {test}=require('node:test'),a=require('node:assert/strict'),{countyCommerceDues:r}=require('./local-commercial-guild-enrolment');
const initial='縣商業會對兩種會員怎麼算：公會團體會員的常年會費收他自己常年會費的百分之二十一；沒有對應公會的直接公司會員，則收九千，最低團體會員八千。兩筆各有沒有超？';
test('團體會員百分比與直接公司會員金額，各自判斷；不知道最低額就不借用過時數字',()=>{
 const x=r(initial);
 a.match(x.summary,/不能收 21%.*9000 元高於 8000 元，不可以/);
 a.match(r('回到屏東縣商業會兩筆，只更正比例：對公會團體會員改收常年會費的百分之二十，直接公司會員仍收九千、最低團體會員仍然八千。哪一筆還超過？',x.localGuildContext).summary,/20% 在 10% 到 20%.*9000 元高於 8000 元，不可以/);
 a.match(r(initial.replace('則收九千','則收八千')).summary,/8000 元未超過 8000 元/);
 const pending=r('更正，團體會員改收20%常年會費，直接公司會員仍收九千，最低團體會員的實繳額我不知道。',x.localGuildContext);
 a.match(pending.summary,/20% 在 10% 到 20%/);
 a.doesNotMatch(pending.summary,/9000 元高於 8000/);
 a.equal(r('商業同業公會一定要加入商業會會員嗎'),null);
 a.equal(r('商業同業公會向會員公司依資本額和營業額訂常年會費，可以嗎？'),null);
});

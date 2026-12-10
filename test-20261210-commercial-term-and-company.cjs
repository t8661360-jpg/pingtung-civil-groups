const t=require('node:test'),a=require('node:assert/strict'),r=require('./commercial-county-board-seat-caps').route;
t('commercial guild oral retention case and chair terms are independent',()=>{
const x=r('商業同業公會換屆，理事一共十五席，八個舊理事又選上，同一理事長已經連續當兩屆可以連第三屆嗎？');
a.match(x?.summary??'',/最多 7 席.*8 席超過上限/);a.match(x.summary,/不能連任第三屆/);
});
t('different businesses preserve their distinct maximum retention seats',()=>{
const x=r('甲商業同業公會理事15席，要續任8位；乙縣商業會理事27席，要續任14位。兩邊都是連任，縣商業會是不是有別的例外？');
a.match(x?.summary??'',/7 席.*8 席超過/);a.match(x.summary,/13 席.*14 席超過/);
});
t('chamber directly joined companies use full board and have an independent correction',()=>{
const x=r('甲商業同業公會理事15席續任7位；乙縣商業會理事27席續任13位，公司的直接會員合計想拿10個理事名額。');
a.match(x?.summary??'',/13 席未超過/);a.match(x.summary,/最多 9 席；10 席超過/);
const y=r('只更正乙：直接會員公司合計選出的理事從10改為9，續任情形不變。甲不用重答。',x.commercialCountyBoardCapsContext);
a.match(y?.summary??'',/9 席未超過/);a.doesNotMatch(y.summary,/公會：/);
a.equal(r('換成普通合作社了，不是商業公會，理事任期最長幾年？',x.commercialCountyBoardCapsContext),null);
});

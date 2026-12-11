'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {socialClosingForms:r}=require('./annual-finance-filing');
const qs=[
'一般社會團體年度預算收入300萬零1元，年度決算實際收入300萬元。需要總分類帳及明細分類帳嗎？決算表用附件一還是二？',
'我們協會年初估三百萬再多一塊，到了年底剛剛好三百萬，明細分類帳要做嗎？決算想用簡表行不行？',
'決算不是超過三百萬，是剛好三百萬；預算才是3000001元。兩種分類帳和決算簡表怎麼選？',
'一般協會預算3000001元、實際總收入3000000元，帳簿和決算表要哪種？12月9日會員大會實際閉會，最晚多久送會議紀錄？'
];
for(let i=0;i<qs.length;i++)test('reverse labeled amounts '+i,()=>{const x=r(qs[i],i===2?r(qs[0]).annualFinanceContext:undefined);a.equal(x.annualFinanceContext.budget,3000001);a.equal(x.annualFinanceContext.income,3000000);a.match(x.summary,/可以用附件二/);a.match(JSON.stringify(x.steps),/另須備兩種帳簿/);if(i===3)a.match(JSON.stringify(x.steps),/真正閉會後 30 日/);});
test('correction affects only the named amount',()=>{const x=r('更正，預算是3000000元整，決算收入也正好3000000元，只改預算。分類帳和決算附件怎麼選？',r(qs[0]).annualFinanceContext);a.equal(x.annualFinanceContext.budget,3000000);a.match(x.summary,/可以用附件二/);a.match(JSON.stringify(x.steps),/本案預算未超過門檻/);});
test('missing final revenue never borrows from budget',()=>{const x=r('一般協會年度預算收入300萬零1元，還不知道決算總收入是多少，總分類帳和決算簡表怎麼判斷？');a.equal(x.annualFinanceContext.income,null);a.equal(x.annualFinanceContext.budget,3000001);a.match(JSON.stringify(x.steps),/本案預算超過門檻/);});
test('different association types never use this parser',()=>a.equal(r('商業同業公會年度預算收入300萬零1元，年度決算實際收入300萬元，分類帳與決算簡表？'),null));
test('an unspecified organization and a mere bank balance do not establish the filing form',()=>{
 a.equal(r(qs[2]),null);
 const x=r('我們協會年初估三百萬再多一塊，到了年底銀行存摺餘額剛好三百萬，明細分類帳要做嗎？決算想用簡表行不行？');
 a.doesNotMatch(x?.summary??'',/可以用附件二/);
});

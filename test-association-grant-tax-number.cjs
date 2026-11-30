'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {route}=require('./association-grant-tax-number');
const cases=[
 ['協會沒有統一編號可以申請補助嗎','application',/不等於一律不能送件.+不能保證可以先送/],
 ['我是屏東的立案協會，不是財團法人，沒有扣繳單位統一編號，活動還沒辦，想先申請縣府補助；立案證書能先頂替嗎？','application',/不能自行代填/],
 ['補充，活動沒有改，是已經收到核定公文，現在要核銷，表單要求填統編，這次能改填立案字號或理事長個人資料嗎？','claim',/二十日內辦理/],
 ['換個問題，協會還沒立案，先辦社區活動，能不能只拿新申請的統編就申請屏東縣政府的補助？','eligible',/通案列立案未滿一年不予補助/],
 ['我們的協會已經立案兩年，補助送件剩兩天，扣繳編號還沒拿到，能先交立案證明、之後補嗎？','application',/不保證補件一定可行/],
 ['更正，不是送申請，是已收到核定函，領據上的統編可用立案文號嗎？','claim',/不能自行改填立案字號/],
 ['換題，協會還沒成立時有統編就能申請縣府補助嗎？','eligible',/不能只憑新申請的統編/]
];
let prior=null;
for(const [q,stage,prose] of cases){
 const a=route(q,prior);
 assert.equal(a?.grantTaxNumberContext?.stage,stage,q);
 assert.match(a.summary+a.steps.flat().join(''),prose,q);
 assert.ok(a.refs.every(x=>/gov.tw|edu.tw/.test(x.source)));
 prior=a.grantTaxNumberContext;
}
for(const q of ['換個問題，協會要到哪裡辦統一編號？','屏東協會用理事長名義申請補助，款能不能撥進他的戶頭？','合作社申請補助需要統編嗎？','協會沒有統編怎麼向文化部申請補助？','沒有統編能不能申請租屋補助？','我是高雄市政府立案協會，可以先申請高雄市政府補助再辦統編嗎？','換題，今天的外地補助能補件嗎？']){
 assert.equal(route(q,prior),null,q);
}
const html=fs.readFileSync(__dirname+'/index.html','utf8');
assert.match(html,/verifiedAssociationGrantTaxNumber\?\.\(q,heldGrantTaxNumber\)/);
assert.match(html,/association-grant-tax-number\.js\?v=20261201-grant-tax-number/);
console.log('協會申請補助統編：受理、核銷及資格分流通過');

'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {branchApproval}=require('./association-branch-formation');
const mixed='一般社會團體一次問三件：同一行政區想立下級團體，要上級出什麼文件、下級向哪裡辦；另設分支機構需哪份簡則、誰決議、何時可開；原總會會址不搬。這兩種程序可以當成同一個嗎？';
test('both organizational routes are answered distinctly',()=>{
 const x=branchApproval(mixed);assert.match(JSON.stringify(x.steps),/同意文件.*組織簡則.*大會通過.*核准後才實施/);
});
test('oral site and official receipt not equivalent to approval',()=>{
 const x=branchApproval('我們協會總部沒搬，只是要在另一個鄉弄一個有組織的點。章程有授權，理事們同意、縣府卻還沒准。能先開嗎，誰要先表決？');
 assert.match(x.summary,/還不能開始/);
 const last=branchApproval(mixed).branchFormationContext;
 const z=branchApproval('我只改第二項，分支機構已有組織簡則、會員大會通過，但只收到縣府收件回執，沒拿到核准，現在能開始嗎？',last);
 assert.match(z.summary,/不能開始.*收件/);
});
test('do not route a moved head office or a cooperative to branch approval',()=>{
 assert.equal(branchApproval('一般協會不是要開新分支；更正為只把原本會址搬到另一地址'),null);
 assert.equal(branchApproval(mixed.replace('一般社會團體','合作社')),null);
 assert.equal(branchApproval('協會有一個長照據點，主管機關還沒准，可以開嗎？'),null);
});

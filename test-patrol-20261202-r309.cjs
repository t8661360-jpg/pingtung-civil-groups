/* 第309輪（解散與清算）：
   1. preNormalizeR292：異體字「觧散」、「協會散掉了／散了／散夥了」＝協會解散；「協會快散了」＝協會不想辦了可以解散嗎（原本難倒小屏）。
   2. normalizeQuestionR237：「解散用通訊投票可以嗎」「解散案用郵寄投票行嗎」「解散採通訊表決」詞序不同也補「決議」，交既有「會議表決」答案（原本落到不相關選單）。
   3. 解散登報／公告整併：round-fixes 舊答案「查不到明文」與頁面模組 liquidation-creditor-notice.js（民法第41條準用公司法第327條）口徑不一，統一為後者；模組沒寫「協會」也接。
   4. association-expense-meals.js：「會費可以拿來聚餐嗎」「剩餘的錢可以拿去聚餐花掉嗎」沒寫協會也答聚餐支出；有解散、清算的讓出給剩餘財產答案。 */
const r=require('./round-fixes.js');
const N=r.normalizeQuestion, A=q=>r.verifiedRoundAnswer(N(q),{});
let bad=0;
const has=(q,k,got)=>{if(!String(got||'').includes(k)){bad++;console.log('✗',q,'=>',got||'(無)','期望',k)}};
const not=(q,k,got)=>{if(String(got||'').includes(k)){bad++;console.log('✗反',q,'=>',got)}};
for(const q of ['協會散掉了要做什麼','協會散了要辦什麼手續','我們協會散掉了怎麼辦','協會散夥了要怎麼辦','協會觧散要怎麼辦','協會已經散了要辦什麼','社團散掉了怎麼辦'])has(q,'解散',N(q));
for(const q of ['會議散了可以再開嗎','大會散會後可以再表決嗎','理事會散了還能補簽嗎'])not(q,'解散',N(q));
has('協會快散了怎麼辦','協會不想辦了可以解散',A('協會快散了怎麼辦')&&A('協會快散了怎麼辦').title);
for(const q of ['解散用通訊投票可以嗎','解散案用郵寄投票行嗎','解散採通訊表決可以嗎','解散可以用通訊投票嗎','解散大會可以用通訊投票嗎','解散可以用書面表決嗎','解散改用通訊投票行不行']){const a=A(q);has(q,'會議表決',a&&a.title)}
for(const q of ['解散大會可以用視訊開嗎']){const a=A(q);has(q,'解散大會可以用視訊開',a&&a.title)}
for(const q of ['協會解散要不要登報','解散要公告嗎','解散公告要登報幾天','解散要不要公告']){const a=A(q);has(q,'先分辨解散消息和清算的債權人公告',a&&a.title);has(q,'公司法第327條',a&&a.summary)}
const m=require('./liquidation-creditor-notice.js');
for(const q of ['解散要不要公告','解散公告要登報幾天','解散公告要貼在哪','清算要不要登報','協會解散要登報嗎'])has(q,'先分辨解散消息和清算的債權人公告',m.creditorNotice(q)&&m.creditorNotice(q).title);
for(const q of ['公司解散要公告嗎','信用合作社清算要登報嗎','工會解散要登報嗎'])not(q,'先分辨解散消息',m.creditorNotice(q)&&m.creditorNotice(q).title);
const meal={route:require("./association-expense-meals.js")};
for(const q of ['會費可以拿來聚餐嗎','剩餘的錢可以拿去聚餐花掉嗎','剩下的錢可以拿去吃飯嗎','結餘可以拿去聚餐嗎','協會的錢可以拿去聚餐嗎'])has(q,'協會聚餐與會務支出',meal.route(q)&&meal.route(q).title);
for(const q of ['解散後剩下的錢可以聚餐用掉嗎','清算剩的錢可以拿去吃飯嗎'])not(q,'協會聚餐',meal.route(q)&&meal.route(q).title);
has('解散後剩下的錢可以聚餐用掉嗎','剩餘財產',A('解散後剩下的錢可以聚餐用掉嗎')&&A('解散後剩下的錢可以聚餐用掉嗎').title);
if(bad){console.log('失敗',bad);throw new Error('r309 fail '+bad)}else console.log('r309 ok');

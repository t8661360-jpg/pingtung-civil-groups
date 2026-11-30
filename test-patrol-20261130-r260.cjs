/* 第260輪：解散與清算——只問門檻不反問、只問帳戶不反問、債權人申報標題、撤銷立案 vs 自行解散比較 */
const r=require('./round-fixes.js');const c=require('./liquidation-creditor-notice.js');
const lp=require('./association-liquidation-path.js').route;const ps=require('./association-permit-status.js').route;
let bad=0;
const chk=(qs,m,fn)=>{for(const q of qs){const a=fn(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含）',m)}}};
// 1 帳戶：模組要放手，交給 round-fixes 的帳戶答案
for(const q of ['協會解散銀行帳戶怎麼處理','解散後協會的戶頭要怎麼辦','解散後銀行帳戶要關掉嗎','協會解散了銀行帳戶要不要銷戶']){
 if(lp(q)){bad++;console.log('✗ 帳戶題不該反問',q,lp(q).title)}
 const a=r.verifiedRoundAnswer(r.normalizeQuestion(q),{});if(!a||!/帳戶/.test(a.title)&&!/剩餘財產/.test(a.title)){bad++;console.log('✗ 帳戶題無答案',q,a&&a.title)}}
// 2 門檻：直接答案要提到民法第57條（整併）；模組的二選一答案要同時寫出兩種門檻
const a=r.verifiedRoundAnswer(r.normalizeQuestion('解散要多少人同意才算數'),{});
if(!a||!/民法第57條/.test(a.summary)||!/第27條/.test(a.summary)){bad++;console.log('✗ 門檻答案缺民法57')}
for(const q of ['協會解散要開什麼會、要多少人同意','協會解散要多少會員同意','協會解散要幾個人同意']){const s=lp(q);
 if(!s||!/第27條/.test(s.summary)||!/第57條/.test(s.summary)||!s.choices||s.choices.length!==2){bad++;console.log('✗ 門檻',q,s&&s.title)}}
// 3 債權人申報
chk(['解散後債權人要怎麼申報','債權人要在哪裡申報債權','債權人怎麼報明債權','解散後債權人要去哪裡報債權'],'債權人怎麼申報債權',q=>c.creditorNotice(q));
// 4 比較題：許可模組不攔
for(const q of ['協會被撤銷立案跟自己解散有什麼不同','協會被廢止許可跟自己解散差在哪','被廢止許可和自己決議解散差在哪','撤銷立案與自願解散有何差別','廢止許可跟自行解散有什麼差異']){
 if(ps(q)){bad++;console.log('✗ 比較題被許可模組攔走',q)}
 const x=r.verifiedRoundAnswer(r.normalizeQuestion(q),{});if(!x||!/廢止許可/.test(x.title)||!/解散/.test(x.title)){bad++;console.log('✗ 比較題',q,x&&x.title)}}
// 反例：真的收到廢止公文仍走許可模組
if(!ps('協會被縣府廢止許可了，帳戶裡的錢怎麼辦')){bad++;console.log('✗ 反例：廢止公文應仍由許可模組處理')}
if(bad){console.log('失敗',bad);throw new Error('r260')}console.log('r260 OK');

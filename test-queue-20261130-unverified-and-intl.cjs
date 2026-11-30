const assert=require('node:assert/strict');
const r=require('./round-fixes.js');
const ask=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
/* 佇列 #145：沒有統編能不能申請補助 → 查無口徑，固定用語 */
for(const q of ['協會沒有統編可以申請補助嗎，要去哪裡辦統編','申請補助一定要有統一編號嗎','我們協會還沒辦統編，能申請縣府補助嗎','社團沒有統一編號可不可以申請經費補助','沒有統編可以申請補助嗎']){
 const a=ask(q);assert.match(a?.title??'',/難倒小屏/,q);assert.match(a.summary,/國稅局/,q);assert.match(a.summary,/08-7320415/,q);}
/* 佇列 #146：換理事長後未結案補助 → 固定用語＋第18條移交 */
const grant=require('./pingtung-grant-applicant-and-stages.js');
for(const q of ['協會換理事長了，原本的補助案還沒結案，要改申請人嗎','理事長改選後，還沒核銷的補助案要變更嗎','新任理事長上任，舊的補助案要改成他的名字嗎','負責人換人了，執行中的補助要不要報縣府變更','協會改選換了會長，補助案還沒結案怎麼辦']){
 const a=ask(q);assert.match(a?.title??'',/難倒小屏/,q);assert.match(a.summary,/第18條/,q);
 for(const k of Object.keys(grant||{}))if(typeof grant[k]==='function'&&/route|answer|applicant/i.test(k)){let x=null;try{x=grant[k](q)}catch(e){}assert.equal(x,null,k+' '+q);}
}
/* 佇列 #147：政黨捐款給協會 → 固定用語；舊答案「第33條禁止政治獻金」停用 */
for(const q of ['社區發展協會可以接受政黨捐款嗎，要開收據嗎','協會可以收政黨的捐款嗎','民進黨要贊助協會活動可以拿嗎','國民黨黨部捐錢給社區協會可以收嗎','社團可以接受政黨贊助嗎']){
 const a=ask(q);assert.match(a?.title??'',/難倒小屏/,q);assert.match(a.summary,/正式收據/,q);assert.doesNotMatch(a.summary,/第33條禁止/,q);}
assert.doesNotMatch(ask('協會可以接受政治獻金嗎')?.summary??'',/人民團體法第33條禁止/);
assert.doesNotMatch(ask('協會可以捐錢給政黨嗎')?.title??'',/難倒小屏/);
/* 佇列 #148：國際性社團每年報送；會計年度但書 */
for(const q of ['國際扶輪社地區分會要不要每年報縣府年度報告','扶輪社每年要報什麼給縣府','獅子會一年要送哪些報表給縣政府','同濟會每年要不要報預算決算','國際性社團年度報告要報縣府嗎']){
 const a=ask(q);assert.match(a?.title??'',/每年也要報工作報告/,q);assert.match(a.summary,/第11條/,q);}
for(const q of ['扶輪社會計年度可以從7月開始嗎','獅子會的會計年度可以跟總會一樣嗎','國際性社團會計年度可以不是1月到12月嗎','同濟會的會計年度可以跟國際總會一樣嗎','扶輪社可以用七月到六月當會計年度嗎']){
 const a=ask(q);assert.match(a?.title??'',/可以不用曆年/,q);assert.match(a.summary,/第10條/,q);}
assert.match(ask('扶輪社可以改名嗎')?.title??'',/改名/);
/* 佇列 #149：離職不交帳冊不是勞動契約終止 */
const exit=require('./association-employment-exit.js');const route=exit.route||exit;
for(const q of ['會計離職把帳本帶走不還，協會可以怎麼做','出納離職把憑證帶回家不還','協會員工離職不移交帳冊怎麼處理','會計辭職了不交存摺怎麼辦','協會會計離職把帳簿扣著不給']){
 assert.equal(typeof route==='function'?route(q):null,null,q);}
assert.ok(typeof route!=='function'||route('協會員工要離職，協會要做什麼'));
console.log('queue-20261130 unverified + intl ok');

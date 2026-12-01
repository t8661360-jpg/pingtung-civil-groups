'use strict';
const assert=require('node:assert/strict');
const route=require('./cooperative-registry-and-accounts');
const summary=a=>JSON.stringify(a);
const q='一般合作社變更地址跟社員大會承認年度書類同時做，兩件事開始算一個月的日期相同嗎？';
for(const t of [q,
 '我們一般合作社辦公地方已換、社員大會上週也點頭收下年度帳冊，兩件事要報哪裡、都從上週起算嗎、可以只送一套嗎？',
 '不是一般協會，是合作社，不是改章只改社址，年度決算報備可以一起送件嗎？']){
 const a=route(t);
 assert.match(a.title,/社址變更與年度書類分開算/);
 assert.match(summary(a),/社址.{0,35}變更生效後，一個月內/);
 assert.match(summary(a),/正式承認年度書類後，一個月內/);
 assert.match(summary(a),/如需修章，要經社員大會決議/);
 assert.match(summary(a),/不保證一套文件可以代替兩件/);
 assert.doesNotMatch(summary(a),/固定30天|撤銷決議/);
 assert(a.refs.some(x=>x.source.endsWith('flno=9-1')));
}
const pending=route('年度書類社員大會昨天已經過了，不是改章，是通常合作社換社址但還沒搬。主管機關收到可以一起送嗎、哪一件開始算一個月、還沒搬那件怎麼辦？');
assert.equal(pending.cooperativeRegistryAccountsContext.pendingMove,true);
assert.match(summary(pending),/單純規劃不會開始算，搬家日也不一定就是生效日/);
const unapproved=route('一般合作社搬去新址後一個禮拜才開社員大會，年度帳冊那場只討論還沒通過，搬家和報表從哪一天各自要開始算一個月？');
assert.equal(unapproved.cooperativeRegistryAccountsContext.pendingApproval,true);
assert.match(summary(unapproved),/還沒正式承認，這一個月還沒開始/);
const corrected=route('那社員大會後來正式承認年度書類了，報表怎麼算？',unapproved.cooperativeRegistryAccountsContext);
assert.equal(corrected.cooperativeRegistryAccountsContext.pendingApproval,false);
assert(!route('那社員大會後來正式承認年度書類了，報表怎麼算？'));
assert(!route('換一題，報表怎麼算？', corrected.cooperativeRegistryAccountsContext));
const inspection=route('如果想看帳，社員這兩件事在縣府報之前能不能先查閱？',corrected.cooperativeRegistryAccountsContext);
assert.match(summary(inspection),/查閱不等於備查/);
assert(inspection.refs.some(x=>x.source.endsWith('flno=37')));
for(const t of [
 '信用合作社變更地址跟社員大會承認年度書類同時做，一個月怎麼算？',
 '商業同業公會，不是合作社，換會址和大會決算怎麼報備？',
 '合作社聯合社換社址跟決算同時送要怎麼報？',
 '一般合作社大會提前，財報監事十天，會員通知怎麼算？',
 '一般合作社可以用自己的房子當社址嗎？',
 '合作社社員的住址異動跟年底決算是同一個申報嗎？',
 '普通合作社社員大會召集有瑕疵，要在多久內請求撤銷決議？'
])assert.equal(route(t, corrected.cooperativeRegistryAccountsContext),null,t);
const fs=require('node:fs'), html=fs.readFileSync(__dirname+'/index.html','utf8');
assert(html.includes('cooperative-registry-and-accounts.js?v=20261202-cooperative-dual-deadlines'));
assert(html.indexOf('window.verifiedCooperativeRegistryAccounts?.')<html.indexOf('window.verifiedCooperativeAssemblyCalendar?.'));
console.log('cooperative registration and annual reports: separate duties, correction, follow-up and scoped exclusions');

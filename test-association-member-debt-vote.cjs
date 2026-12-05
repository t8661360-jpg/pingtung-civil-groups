'use strict';
const t=require('node:test'),assert=require('node:assert/strict'),f=require('./association-resolution-conflict.js').corporateMemberDebtVote;
const formal='已法院登記的社團法人協會，會員大會只表決免除某位會員自己欠協會的款，且會損害協會利益。那位欠款會員可以表決嗎？';
t('本人免債且有害團體：不可自行表決或受託代投',()=>{
 for(const q of [formal,'我們是法院登記過的社團法人。會員欠協會的錢，大會討論要不要讓他免還，是他自己的利益、會讓協會少收錢；他能自己舉手贊成嗎？','同一個法院登記社團法人，會員的大會要免掉該社員自己的債，恐害到協會。本人可以投嗎，別的社員能書面拜託他代理投這一案嗎？']){
  const r=f(q);assert.match(r.summary,/不能自己投票.*不能受託替別人投票/);assert.match(r.steps.flat().join(' '),/不等於禁止整場出席/);
 }
});
t('沒有明示會議類型或損害時，只給條件答案',()=>{
 assert.match(f('我問的不是他自己有沒有出席權，我問的是免掉他自己的欠款這一案，法院登記的社團法人能否算他的贊成票，對協會有損害之虞。').summary,/如果你指的是社團法人會員大會/);
 assert.match(f(formal.replace('且會損害協會利益','至於會不會損害，還沒資料')).summary,/若有損害社團利益之虞/);
 assert.match(f(formal.replace('且會損害協會利益','如果會損害協會利益')).summary,/若有損害社團利益之虞/);
 assert.match(f(formal.replace('且會損害協會利益','而且不會損害協會利益')).summary,/若有損害社團利益之虞/);
 const general=f('另問法院登記的社團法人，今天排的是所有社員同一標準的來年會費，不是只免某一社員個人欠款，也沒有其他已知個人利害衝突，是否要整場都禁止某會員投票？');
 assert.match(general.summary,/不能只因此禁止/);
});
t('不攔截別種團體、董事會或一般訴訟與租約',()=>{
 assert.equal(f(formal.replace('已法院登記的社團法人協會','只有縣府立案的一般協會')),null);
 assert.equal(f(formal.replace('社團法人協會','合作社')),null);
 assert.equal(f(formal.replace('會員大會','理事會')),null);
 assert.equal(f('法院登記的社團法人要向會員收欠款，誰能擔任訴訟代理人？'),null);
 assert.equal(f('法院登記的社團法人會員大會向理事長租場地，可以自行投票嗎？'),null);
});

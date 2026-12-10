const {test}=require('node:test'), assert=require('node:assert/strict');
const {ordinaryCoopAssemblyTally:f}=require('./cooperative-assembly-calendar');
const a='一般有限責任合作社的社員大會，全體有表決權社員40人，現場實到20人，沒有任何委託代理。能開會嗎？';
test('actual attendance is not the denominator, including native phrasings',()=>{
 for(const q of [a,'我們是普通合作社，要開社員大會，四十個正式社員剛好只來一半，沒有人代別人來。這樣能開嗎？','社員大會不是四十個人到了，是全部四十位裡只有二十個真的來，代理是零。一般合作社這樣能開嗎？','新題，普通合作社社員大會應到40，現場20位且沒有代理，已達成會嗎？'])assert.match(f(q)?.summary??'',/全體 40 人至少要 21 人.*實到 20 人.*未成會/,q);
});
test('change to 21 makes quorum; 10 votes fail and 11 meet threshold',()=>{
 assert.match(f(a.replace('實到20','實到21')).summary,/已達成會門檻.*至少要 11 票/);
 const q='一般合作社社員大會全體40名，實到21名且無代理，普通例行議案10人贊成，開會與通過分別有沒有達標？';
 assert.match(f(q).summary,/已成會.*至少 11 票.*10 票，沒通過/);
 assert.match(f(q.replace('10人','11人')).summary,/票數也達標.*至少需 11 票/);
});
test('special motions and other meeting types are not ordinary no-proxy cases',()=>{
 for(const q of [a.replace('社員大會','社員代表大會'),a.replace('能開會嗎','無限責任新社員入社能通過嗎'),a.replace('能開會嗎','要不要修改章程'),a.replace('沒有任何委託代理','代理張數還不知道'),a.replace('一般有限責任合作社','信用合作社')])assert.doesNotMatch(f(q)?.summary??'',/無代理，實到 20 人/,q);
});

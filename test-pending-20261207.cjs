/* 待確認事項處理 2026-12-07：V-43 合作社社員大會可否由理事會代替；V-42 年度預算沒開大會送縣府（模組讓出） */
const r=require('./round-fixes.js'); const assert=require('assert');
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const must=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(x&&(x.title+x.summary).includes(kw),'應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
const not=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(!(x&&(x.title+x.summary).includes(kw)),'不應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
must(['合作社的社員大會可以由理事會代替嗎','合作社社員大會可以讓理事會代替開嗎','合作社的理事會可以代替社員大會做決定嗎','社員大會能不能由理事會取代','合作社可以不開社員大會，由理事會代行嗎','社員大會可以用理事會代替嗎，合作社'],'沒有規定理事會可以代替社員大會');
{const x=ans('合作社的社員大會可以由理事會代替嗎');assert(['45','46','47','48','50','51','53'].every(n=>x.statutes.some(s=>s.title==='合作社法第'+n+'條')));assert(x.direct===true);}
not(['合作社社員不能出席社員大會可以請人代理嗎','合作社社員大會誰召集','合作社社員大會多久要開一次'],'沒有規定理事會可以代替社員大會');
/* V-42 規則層本來就答追認，模組不再搶答 */
const mod=require('./association-meeting-record-audit.js');
for(const q of ['協會沒有開會員大會就把年度預算送縣府，可以嗎','協會沒開大會，決算直接送縣府可以嗎','協會沒有開會員大會，預算先報縣府行嗎','年度預算沒經過大會就送縣府，可以嗎','沒開大會就把決算報給縣府可以嗎'])assert(!mod(q,null),'模組應讓出：'+q);
assert(mod('協會沒有開會員大會，會議紀錄被縣府抽查怎麼辦',null),'沒開會被抽查紀錄仍由模組回答');
console.log('test-pending-20261207 ok');

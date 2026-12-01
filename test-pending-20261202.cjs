/* 待確認事項處理 2026-12-02：
   V-1 員工退休金怎麼請領：原被「協會要請人上班」聘僱規則接走（「請領」的「請」＋「怎麼」），改由既有「員工要退休」答案回答（勞動基準法第53、54條、勞工退休金條例第24條）
   V-3 解散財務報表：「缺一不可」無法規依據，改寫為依縣府解散書表 */
const r=require('./round-fixes.js'); const assert=require('assert');
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const must=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(x&&(x.title+x.summary).includes(kw),'應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
const not=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(!(x&&(x.title+x.summary).includes(kw)),'不應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
must(['協會的員工退休金怎麼請領','協會員工的退休金要怎麼領','總幹事退休金去哪領','工作人員要怎麼請領退休金','協會的幹事退休金如何領取','員工退休後怎麼領退休金'],'勞工退休金條例第24條');
{const x=ans('協會的員工退休金怎麼請領');assert(x.statutes.some(s=>s.title==='勞動基準法第53條')&&x.statutes.some(s=>s.title==='勞工退休金條例第24條'));}
not(['協會的員工退休金怎麼請領','總幹事退休金去哪領'],'先由理事會訂資格條件');
must(['協會要怎麼請行政人員','協會想請總幹事要怎麼請'],'先由理事會訂資格條件');
not(['協會的員工勞退要提繳多少'],'員工要退休');
{const x=ans('協會解散要送哪些報表');assert(x&&!/缺一不可/.test(x.summary)&&/縣府的解散書表/.test(x.summary),'解散報表：'+(x&&x.title));}
/* V-2 就業保險法補入法規庫 */
{const D=JSON.parse(require('zlib').gunzipSync(require('fs').readFileSync('./data/statutes.json.gz')));const L=D.laws.N0050021;assert(L&&L.name==='就業保險法'&&/受僱於二個以上雇主者，得擇一參加本保險/.test(L.articles['5'])&&/勞工到職之當日/.test(L.articles['6']));}
console.log('pending-20261202 ok');

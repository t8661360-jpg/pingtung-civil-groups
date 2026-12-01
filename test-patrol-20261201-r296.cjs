/* 第296輪（入會退會）：出會是什麼意思（人民團體法第15條、第12條第7款）；申請入會沒人理＝入會審查要多久；
   會員不繳錢＝不繳會費，不繳／沒繳會費怎麼辦整併到同一則直答；會員要滿幾年才能選理事長＝入會等待期；
   總幹事、秘書長、工作人員收保證金／押金（就業服務法第5條第2項第3款），不再被場地押金模組攔截；
   退會的人還要補繳會費（民法第55條第2項）；會員過世繼承會籍預設一般協會直答；線上入會 */
const r=require('./round-fixes.js'); const assert=require('assert');
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const must=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(x&&(x.title+x.summary).includes(kw),'應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
const not=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(!(x&&(x.title+x.summary).includes(kw)),'不應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
must(['出會是什麼意思','什麼叫出會','出會跟退會一樣嗎','怎麼樣算出會','出會有哪幾種','出會有哪些','出會的意思是什麼','退會和出會一樣嗎'],'會員出會有三種情形');
const o=ans('出會是什麼意思');assert(/第12條第7款/.test(o.summary)&&o.statutes.some(s=>s.title==='人民團體法第12條'));
assert(/理事、監事失去會員資格/.test(ans('理事出會怎麼辦').title));
must(['出會要寫什麼'],'退會要不要寫申請書');
must(['申請入會沒人理我怎麼辦','入會申請都沒消息怎麼辦','加入協會好幾個月都沒下文','申請入會都沒回應'],'入會審查要多久');
must(['會員都不繳錢要怎麼處理','會員不交錢怎麼辦','會員沒繳會費怎麼辦','會員不繳會費怎麼處理','會費一直沒繳怎麼辦','會員欠繳會費怎麼辦','會員拒繳會費怎麼辦'],'會員不繳會費：法規沒有規定後果');
not(['會員欠錢不還怎麼辦','會員活動費不繳錢怎麼辦'],'會員不繳會費：法規沒有規定後果');
must(['會費要怎麼訂','會費多少'],'會費怎麼訂、何時繳');
must(['會員要滿幾年才能選理事長','會員滿多久才可以當理事','會員要滿一年才能當監事嗎'],'法律沒有訂等待期');
must(['總幹事要繳保證金嗎','秘書長要繳保證金嗎','工作人員要繳押金嗎','協會請工作人員可以收押金嗎','出納要繳保證金嗎','協會請總幹事可以收押金嗎'],'不得扣留求職人或員工的財物或收取保證金');
not(['協會向銀行借款要保證人嗎','借活動中心要繳押金嗎'],'收取保證金');
must(['退會的人還要繳今年會費嗎','退會可以退會費嗎'],'民法第55條第2項');
must(['退會的人還要補繳會費嗎','被除名的人要補繳欠的會費嗎','退會了協會還追繳會費可以嗎'],'退會或除名前欠的會費還要不要繳');
must(['退會要先繳清會費嗎'],'退會要不要先繳清會費');
must(['可以線上入會嗎','能不能網路入會'],'入會可不可以線上申請');
/* 模組層 */
const v=require('./association-venue-use-and-grants.js');
const venue=v.route||v.answer||Object.values(v).find(f=>typeof f==='function');
if(venue){assert(!venue('協會請工作人員可以收押金嗎'),'場地模組不應攔截工作人員押金');}
const d=require('./association-dues-voting-status.js');
const dues=d.route||d.answer||Object.values(d).find(f=>typeof f==='function');
if(dues){assert(!dues('退會的人還要補繳會費嗎'),'欠費停權模組不應攔截退會的人補繳');}
const m=require('./member-death-kind-clarification.js');
for(const q of ['會員過世子女可以繼承會籍嗎','爸爸過世兒子可以接會員嗎'])assert(/一般協會個人會員死亡為出會/.test(m.memberLoss(q).title),'會員過世預設一般協會：'+q);
assert(/繼承合作社社股/.test(m.memberLoss('合作社社員過世可以繼承股金嗎').title));
assert(/先分清/.test(m.memberLoss('會員過世家人可以繼承嗎，不確定是公會還是協會').title));
console.log('r296 ok');
/* Gemini 初審（Claude 核對民法第54條原文）：協會不讓退會補民法第54條；拒絕入會說明理由法規無明文 */
{const x=ans('協會可以不讓我退會嗎');assert(/民法第54條規定社員得隨時退社/.test(x.summary)&&x.statutes.some(s=>s.title==='民法第54條'));}
{const x=ans('理事會不讓我入會可以嗎');assert(/法規也沒有規定協會拒絕入會一定要說明理由/.test(x.summary));}
/* 關鍵字選單點選：會員資格什麼時候喪失＝出會三種情形；沒提公會的欠費停權交給協會直答 */
must(['會員資格什麼時候喪失','會員資格在什麼情形會喪失'],'會員出會有三種情形');
if(dues){for(const q of ['會費沒繳可以停權嗎','會員沒繳會費可以停權嗎'])assert(!dues(q),'模組不應反問：'+q);
 assert(dues('會員欠會費可以不寄大會通知嗎'),'欠費＋通知仍由模組回答');
 assert(/先分清團體/.test(dues('公會會員欠繳會費可以停權嗎，協會也可以這樣做嗎')?.title||'先分清團體'));}
must(['會費沒繳可以停權嗎','會員沒繳會費可以停權嗎'],'人民團體法沒有「停權」的明文');
console.log('r296 gemini ok');

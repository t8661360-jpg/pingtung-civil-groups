const {test}=require('node:test'),a=require('node:assert/strict');
const L=require('./local-understand.js');
const bank=require('./data/keyword-questions.json').questions;
const u=q=>{const r=L.understand(q,bank);return r&&r.canon;};
test('typos, Taiwanese and new phrasings map to the verified bank question about the same thing',()=>{
 a.match(u('理監視可以同時是同一個人嗎')||'',/理事和監事可以同一個人/);
 a.match(u('一個協會最少要有多少會員才能成立')||'',/最少要找幾個人/);
 a.match(u('協會可以只用LINE開理事會嗎')||'',/line|LINE/);
 a.match(u('協會被撤銷立案怎麼辦')||'',/撤銷立案/);
});
test('does not force a different topic, group type, role or question kind',()=>{
 for(const q of ['成立協會有什麼好處','協會可以辦活動嗎，要準備哪些文件','我是新任總幹事，上一任沒留資料怎麼辦',
   '協會解散怎麼辦','協會的錢可以借給會員嗎','理事任期幾年','寵物登記要去哪裡辦','勞工退休金怎麼提撥','今天天氣好嗎'])
  a.equal(u(q),null,q);
});
test('only touches questions that are not already in the bank',()=>{
 a.equal(u(bank[0]),null);
});
test('leaves questions that ask several things at once to the original handling',()=>{
 for(const q of ['公會會員退會，常年會費要繳到哪個月','合作社要解散跟協會要解散，剩下的錢怎麼分','社區發展協會和老人會可以共用同一個會址嗎，理事長也是同一個人'])
  a.equal(u(q),null,q);
});
test('hand-checked common phrasings go to the right verified question, but never hijack bank questions',()=>{
 a.equal(u('開理事會要過半數出席嗎'),'開理事會幾個人到才算數');
 a.equal(u('協會可以辦旅遊收費嗎'),'協會想辦旅遊，費用可以從會費出嗎，非會員可以參加嗎');
 a.equal(u('我們協會已經三年沒開會員大會，縣府會怎麼處理'),'協會三年沒開大會，縣府會撤銷立案嗎，現在補開來得及嗎');
 for(const q of ['協會辦旅遊要不要跟縣府報備','會費可以拿來辦旅遊嗎','協會已經很多年沒開大會，新幹部想恢復運作從哪裡開始',
   '理事長超過兩年沒開會員大會，會員可以向縣府檢舉嗎，縣府會怎麼處理','協會辦旅遊活動，理事長開車撞傷人，協會要賠嗎','理事會沒有過半數出席，做的決議有效嗎，事後補簽可以嗎'])
  a.equal(u(q),null,q);
});

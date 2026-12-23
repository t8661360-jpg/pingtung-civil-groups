// 產生 data/keyword-questions.json：關鍵字選單用的候選問題。
// 來源只用已驗證會答對的固定測試題（site-smoke CHECKS）與知識庫條目標題（自然問句）。
import fs from 'node:fs';
import zlib from 'node:zlib';
const src = fs.readFileSync('scripts/site-smoke.mjs', 'utf8');
const start = src.indexOf('const CHECKS = [');
const block = src.slice(start, src.indexOf('\n];', start) + 3);
const CHECKS = Function(block.replace('const CHECKS =', 'return'))();
const isQ = s => /[?？嗎呢]|怎|如何|可以|能不能|幾|什麼|哪|誰|是否|要不要|多久|多少|為何|為什麼|一定要/.test(s);
/* 第255輪：同時問兩件事（兩個問號以上）的複合題不當選單候選，選單一次只列一件事 */
const singleQ = s => (String(s).match(/[?？]/g) || []).length < 2;
const set = new Set();
/* 檢查項目本身就是預期「出選單／難倒小屏」的題目（把關測試題），不能再拿來當選單候選題 */
const guardOnly = want => (Array.isArray(want) ? want : [want]).some(w => /您是不是要問|難倒小屏|您一次問了不只一件事|不是這個櫃檯|哪一件事|哪一份文件|哪一種資料/.test(String(w)));
for (const [q, want] of CHECKS) if (!guardOnly(want) && singleQ(q) && q.length >= 6 && q.length <= 30 && isQ(q) && !/第\s*\d+\s*條|^\d/.test(q)) set.add(q.trim());
let kb = [];
try { const d = JSON.parse(zlib.gunzipSync(fs.readFileSync('data/knowledge.json.gz')).toString()); kb = Array.isArray(d) ? d : (Object.values(d).find(Array.isArray) || []); } catch (e) {}
for (const it of kb) { const t = String(it.title || it.q || '').trim(); if (t.length >= 6 && t.length <= 30 && isQ(t) && singleQ(t) && !/函|字第|號/.test(t)) set.add(t); }
/* 以題目原文直接問時答不到重點的候選題（第193輪點選檢查），先排除 */
const EXCLUDE = ['阮協會的會員過身了，伊的會籍會使予後生接嗎','理事長、理監事是無給職，需要用員工的身分幫他們投保嗎？','入會費和常年會費的比例，有沒有規定？可以比照工商團體嗎？','理事會依章程把會員停權3年，可以嗎？','義買跟勸募一樣嗎','收據和帳簿要保存多久？收入可以直接拿去抵支出嗎？','勞動合作社的社員同時是員工時，營業稅怎麼算？','發票和帳冊不見了，可以寫一張切結書全部補過去嗎？','前任幹部不交出印章和帳冊，可以直接取消他的會員權利嗎？','已經有一個協會了，可以直接改名變成合作社嗎？','解散大會要討論哪些事？通知和紀錄要注意什麼？','佳冬的房屋稅、地價稅要找哪裡？東港財稅分局的電話地址？','協會的房屋免了房屋稅之後，出租出去還能繼續全部免稅嗎？','總幹事年資會合併嗎','夫妻合併列舉，捐款原始收據寫我太太，須改開我嗎？','公會的會費沒繳，專業證照會直接被廢止嗎？','幹部的專業證照被廢止，他在公會的職位會怎麼樣？'];
/* 理解把關1202-45：「理事長當選證書誰發」類短題會讓「理監事當選證書可以自己印嗎」湊滿選單、列出不相干的題目，不當候選 */
EXCLUDE.push('理事長當選證書誰發', '理事長證書怎麼申請');
for (const q of EXCLUDE) set.delete(q);
/* 2026-12-23：故意寫錯字、注音、簡體字的檢查題不當候選（不能列給民眾選；錯字進了題庫，也會被當成正常的詞，反而改不回正確的字） */
const TYPO = /[\u3105-\u3129]|理是長|監視|立按|章成|張程|合銷|[会监帐协涨费吗这们]/;
for (const q of [...set]) if (TYPO.test(q)) set.delete(q);
/* 2026-12-23：一次問好幾件事、要分開回答的檢查題（預期「您問了兩件事…」）也不當候選：選單一次只列一件事；題庫裡有一字不差的句子時會照原本的流程答，反而不拆開。
   保留的那一題是 local-understand.js 人工核對過的對應題 */
const KEEP = new Set(['協會想辦旅遊，費用可以從會費出嗎，非會員可以參加嗎']);
for (const [q, want] of CHECKS) if (!KEEP.has(q) && (Array.isArray(want) ? want : [want]).some(w => /^您問了[兩三四]件事/.test(String(w)))) set.delete(q.trim());
const list = [...set].sort((a, b) => a.length - b.length);
/* 題目沒變就保留原本的日期，避免每天重跑都產生沒有內容的變更（雲端與網頁語意索引用日期＋題數判斷要不要重建） */
let old = null; try { old = JSON.parse(fs.readFileSync('data/keyword-questions.json', 'utf8')); } catch (e) {}
const same = old && JSON.stringify(old.questions) === JSON.stringify(list);
fs.writeFileSync('data/keyword-questions.json', JSON.stringify({ updatedAt: same ? old.updatedAt : new Date().toISOString().slice(0, 16), questions: list }));
console.log('候選問題', list.length);

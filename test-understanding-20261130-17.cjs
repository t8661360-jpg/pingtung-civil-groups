/* 理解把關 2026-11-30 第17輪：
   1.「名冊好幾年沒整理，很多人都找不到」＝會員失聯，不是問名冊誰負責
   2.「監事會／理事會都沒在開，會怎樣」走沒開會的答案，不配「理監事違法可被罷免」，也不配常務監事出缺
   3. 台語／口語「錢攏理事長咧管，按呢敢會使」「協會的錢都是理事長在管可以嗎」＝理事長可以自己一個人管錢嗎（原本難倒小屏）
   4. 比較題點名具體項目（理事人數、會員代表怎麼產生）時，不用「兩種團體的差別」總覽回答
   5.「連續兩次沒來，但是有請假」走無故缺席怎麼認定那一則
   6.「當選證書裱框掛在會址」不是改會址
   7. guard25：要小屏推薦哪一家比較便宜 → 固定用語；致詞稿、新聞稿、幫我寫開會通知 → 說明不代寫 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g25=win.__understandingGuard25;
if(typeof g25!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard25');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary,cat)=>({direct:true,category:cat||'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]});

/* 1 名冊很久沒整理、很多人找不到 */
for(const q of ['會員名冊好幾年沒整理了，很多人都找不到，怎麼辦','名冊好久沒更新，好多會員都聯絡不上了','會員名冊很舊了，大部分的人都找不到怎麼辦','我們會很多會員都搬走了找不到人','名冊上一堆人都聯絡不到，要怎麼處理','會員很多都找不到，可以直接從名冊刪掉嗎'])
 titleHas(q,'會員失聯怎麼辦');
for(const q of ['會員名冊誰負責保管','名冊的保管人是誰','會員資料由誰管理'])titleHas(q,'會員名冊誰負責');
titleNot('名冊很多人找不到，開大會出席人數怎麼算','會員失聯怎麼辦');
titleNot('會員失聯可以除名嗎','會員名冊誰負責');

/* 2 監事會、理事會沒在開 */
for(const q of ['監事會都沒在開，會怎樣','監事會沒有在開會怎樣','監事會都沒有開，有什麼後果','常務監事都沒在開監事會怎麼辦','監事會很久沒開了怎麼辦','監事會都不開會怎麼辦'])
 titleHas(q,'監事會一直不開');
for(const q of ['理事會都沒在開，會怎樣','理事會很久沒在開了怎麼辦','理事會一直沒有在開會怎麼樣','理監事會都沒在開有什麼後果','理事會都沒再開了怎麼辦'])
 titleHas(q,'理事會沒按時開');
titleHas('常務監事出缺怎麼辦','出缺');
titleHas('理事違法會怎樣','違反法令、章程或大會決議');

/* 3 錢都是理事長在管 */
for(const q of ['阮會的錢攏理事長咧管，按呢敢會使','協會的錢都是理事長在管可以嗎','我們會的錢都理事長在管，這樣可以嗎','會的錢全部理事長一個人在管，這樣對嗎','協會存摺跟印章都是會長自己保管可以嗎','經費都由理事長一手包辦合法嗎','我們協會的錢一直都是理事長在保管，這樣可以嗎','錢攏理事長咧管敢會使'])
 titleHas(q,'理事長不能一個人管錢');
for(const q of ['理事長把協會的錢拿去借人可以嗎','前任理事長管的錢不交出來怎麼辦','合作社的錢都是理事主席在管可以嗎','理事長過世了協會的錢都是他在管怎麼辦'])
 titleNot(q,'理事長不能一個人管錢');
if(/都/.test(N('靠攏')))fail('靠攏','攏不該被改寫');

/* 4 比較題點名具體項目 */
for(const q of ['社區發展協會跟一般協會的理事人數上限一樣嗎','社區發展協會跟一般協會的監事名額一樣嗎','社區發展協會和一般協會理事最多幾人，一樣嗎','社區發展協會和一般協會的會員代表怎麼選有差嗎','社區協會跟一般協會理事名額上限有不同嗎'])
 titleNot(q,'社區發展協會和一般協會的差別');
for(const q of ['公會的會員代表跟協會的會員代表產生方式有不同嗎','公會和協會的理事名額有不同嗎','協會跟公會的會員代表怎麼選，有什麼不同','公會跟協會理事人數上限差在哪','協會和合作社的監事人數有什麼差別'])
 titleNot(q,'協會、公會、合作社的差別');
for(const q of ['合作社跟協會的理事人數上限一樣嗎','協會跟合作社的監事人數一樣嗎','協會和合作社的理事名額一樣嗎','合作社和協會理事最多幾人一樣嗎','協會跟合作社的理事任期一樣嗎'])
 titleNot(q,'協會不會自動變成合作社');
titleHas('社區發展協會和一般協會有什麼不同','社區發展協會和一般協會的差別');
titleHas('協會和公會差在哪','協會、公會、合作社的差別');
titleHas('協會和合作社一樣嗎','協會和合作社是不同的組織');

/* 5 缺席但有請假 */
for(const q of ['如果理事連續兩次沒來開會，但是有請假，會被解任嗎','理事有請假但連續兩次沒到會被換掉嗎','理事都有事先請假，連續缺席兩次要解任嗎','監事請了假還是連續兩次缺席，會被拿掉嗎','理事已經請假了，連續兩次沒來開會可以把他換掉嗎'])
 {titleNot(q,'不能用其他理由直接撤換');titleHas(q,'連續兩次無故缺席');}
for(const q of ['理事一直沒來開會可以換掉嗎','理事連續兩次沒請假缺席要解任嗎'])titleHas(q,'理事一直沒來開會');

/* 6 當選證書、把證書掛在會址 */
for(const q of ['理事長當選證書可以裱框掛在會址嗎','當選證書可以掛在會址嗎','理事長的當選證書要掛在會址嗎','立案證書可以裱框掛在會址嗎','立案證書要不要掛在辦公室','當選證書可以貼在辦公室嗎'])
 titleNot(q,'改會址：先經理監事會決議報縣府');
titleHas('會址搬家了立案證書要換嗎','會址|地址');

/* 7 guard25 */
{const vol=stub('協會運用志工：應為志工辦理意外事故保險','志願服務運用單位應為志工辦理意外事故保險。','志願服務');
 for(const q of ['志工保險哪家比較便宜','遊覽車哪家比較便宜','推薦哪家會計師','協會保險哪一家比較划算','哪家印刷廠印大會手冊比較便宜','有沒有便宜的記帳士可以介紹']){const g=g25(q,vol);if(!g||!/難倒小屏/.test(g.title))fail(q,'guard25 A 應改固定用語');}
 for(const q of ['志工要保什麼保險','志工保險誰出錢','志工保險要保多少','協會開戶要去哪一家銀行','補助要找哪一個單位申請'])if(g25(q,vol))fail(q,'guard25 A 不該擋');
 const mt=stub('會員大會怎麼開','會員大會分定期會和臨時會。','會務辦理');
 for(const q of ['幫我寫一份會員大會致詞稿','會員大會致詞稿怎麼寫','理事長致詞稿範本','幫我寫一篇成立大會的新聞稿','理事長講稿要寫什麼','幫我寫開會通知','幫我擬一份公文']){const g=g25(q,mt);if(!g||!/沒辦法代寫/.test(g.title))fail(q,'guard25 B 應說明不代寫');}
 for(const q of ['會員大會怎麼開','理事長要在大會致詞嗎','開會通知要寫什麼','會議紀錄怎麼寫','幫我查一下會員大會怎麼開'])if(g25(q,mt))fail(q,'guard25 B 不該擋');
 if(g25('幫我寫開會通知',stub('開會通知的範本在書表下載頁','書表下載頁有開會通知範本。')))fail('幫我寫開會通知','答案已談到範本就不擋');
 if(g25('志工保險哪家比較便宜',Object.assign({},vol,{category:'業務分流'})))fail('業務分流','已是業務分流的不該再擋');}
if(bad)throw new Error('test-understanding-20261130-17 失敗 '+bad+' 筆');
console.log('test-understanding-20261130-17 全部通過');

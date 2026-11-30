/* 理解把關 2026-11-30 第11輪：
   1.「組一個愛狗的社團／組個登山的社團／組社團」＝成立協會（中間夾形容詞也算），不被當成查名冊
   2.「理事長都不要開會／不肯開會／（攏）無欲開會」＝理事長都不開會
   3. 理事長過世後「印章跟帳戶怎麼處理」不配圖記怎麼刻、圖記誰頒發、怎麼開戶（guard19 X）
   4. 兩場會能不能同一天開、通知能不能寫在同一張／合併寄，不配通知日期推算（guard19 W）
   5.「章程要改名稱和會址」不配只講搬會址的那一則；改章程、改名要不要先開理事會，不配「開大會前要先開理事會審定名冊」（guard19 Y）
   6.「公會欠會費可以停權嗎，協會也可以嗎」不配只講一般協會的那一則
   7.「成立協會要去哪裡申請」沒提法人，不配「怎麼登記成社團法人」（guard19 V） */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const mn=require('./meeting-notice-calendar.js');
const so=require('./association-shared-office.js');
const dv=require('./association-dues-voting-status.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g19=win.__understandingGuard19;
if(typeof g19!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard19');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary)=>({direct:true,category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]});
const routeOf=m=>m.route||m;

/* 1 */
for(const q of ['想跟幾個朋友組一個愛狗的社團，要去哪裡辦，要幾個人','想跟朋友組一個愛狗的社團要怎麼辦','想組個登山的社團要幾個人','組社團要幾個人','我們幾個同好想組一個釣魚的社團要怎麼辦','打算組一個賞鳥的協會','要組一個愛媽的團體要準備什麼'])
 if(!/成立協會|成立團體/.test(N(q)))fail(q,'沒有轉成「成立協會」：'+N(q));
for(const q of ['重組協會','改組理事會','協會已經成立三年想改組理事會'])if(N(q)!==q&&/成立(協會|團體)/.test(N(q)))fail(q,'不該被改寫：'+N(q));
{const html=fs.readFileSync('./index.html','utf8');const m=html.match(/const PROCESS_RE=(\/.*?\/);/);if(!m)fail('PROCESS_RE','index.html 找不到 PROCESS_RE');
 else{const PR=eval(m[1]);for(const q of ['想跟幾個朋友組一個愛狗的社團，要去哪裡辦','幾個朋友想組社團要去哪裡辦','愛狗的社團要去哪裡辦','我們幾個同好想成立協會','幾個鄰居想組一個協會要到哪裡申請'])if(!PR.test(q))fail(q,'應視為辦事問題，不查名冊');
  for(const q of ['屏東有幾個協會','潮州鎮有哪些協會','東港有幾個社區發展協會'])if(PR.test(q))fail(q,'查名冊的問法不該被排除');}}

/* 2 */
for(const q of ['阮理事長攏無欲開會，會員欲按怎','我們理事長都不要開會，會員要怎麼辦','理事長一直不要開會怎麼辦','會長就是不要開會，會員可以怎麼做','理事長根本沒有要開會','理事長不打算開會，理事可以怎麼辦']){
 if(!/不肯開會/.test(N(q)))fail(q,'沒有轉成「不肯開會」：'+N(q));titleHas(q,'理事長(一直)?不開會|先確認是哪一種會議');}
for(const q of ['理事長不想開會怎麼辦','會長不肯開會怎麼辦','理事長拖著不開會怎麼辦'])titleHas(q,'理事長不開會');
for(const q of ['理事長不肯召集大會怎麼辦','理事長不要開會議紀錄可以嗎','理事長說不要開會通知單可以嗎','合作社理事主席不要開會'])if(N(q)!==q&&/不肯開會/.test(N(q))&&!/不肯/.test(q))fail(q,'不該被改寫：'+N(q));

/* 3 */
for(const q of ['我們是同業公會，上個月理事長過世了，印章跟帳戶現在要怎麼處理','同業公會理事長過世了，印章跟帳戶怎麼處理','公會理事長往生了印章和存摺怎麼辦','理事長過世了協會的印章跟存摺怎麼辦','理事長辭職了印章跟帳戶要怎麼處理','公會理事長死亡後印信和銀行帳戶怎麼辦'])
 titleNot(q,'圖記：成立後|圖記自己刻');
for(const q of ['公會的圖記誰發','公會印章是縣府發的嗎'])titleHas(q,'公會的圖記');
titleHas('協會的圖記怎麼刻','圖記自己刻');
{const st=stub('協會怎麼開銀行帳戶','用協會名義開戶，先申請統一編號。');const st2=stub('理事長出缺（辭職、過世等）要補選：自出缺之日起一個月內辦理','理事長出缺要在一個月內補選。');
 for(const q of ['我們是同業公會，上個月理事長過世了，印章跟帳戶現在要怎麼處理','公會理事長過世了帳戶怎麼辦','理事長往生了，協會的存摺跟印章怎麼辦','理事長死掉了戶頭的錢怎麼領','會長過世了大小章跟存摺在家屬那邊']){if(!g19(q,st))fail(q,'guard19 X 應擋下（開戶答案）');if(!g19(q,st2))fail(q,'guard19 X 應擋下（只談補選）');}
 const ok=stub('先分戶名是協會或個人，再確認理事長狀態及銀行程序','理事長過世後，協會帳戶的印鑑變更要向銀行辦理。');
 for(const q of ['協會理事長過世了，印章跟帳戶怎麼處理','理事長過世了協會的帳戶怎麼辦'])if(g19(q,ok))fail(q,'答案有談過世和帳戶，不該擋');
 if(g19('我們是去年剛成立的協會，理事長上個月過世了，現在協會的印章要換嗎',stub('改選後新任理事長要不要換圖記：法規沒有要求，圖記是協會的，隨理事長交接','圖記是協會的。')))fail('理事長過世印章要換嗎','只問印章要不要換，不該擋');
 for(const q of ['協會怎麼開銀行帳戶','理事長過世了要補選嗎','理事長出缺怎麼辦']){if(g19(q,st))fail(q,'guard19 X 不該擋');if(g19(q,st2))fail(q,'guard19 X 不該擋');}}

/* 4 */
for(const q of ['會員大會可以跟理事會同一天開嗎，通知可以寫在同一張嗎','大會和理事會的通知可以合併寄嗎','理事會跟會員大會同一天開，開會通知可以一起發嗎','會員大會和理監事會的開會通知可以寫在一起嗎','理事會和大會同一天舉行通知要分開寄嗎還是同一封']){
 const a=routeOf(mn)(q);if(a)fail(q,'通知日期推算模組不該回答：'+a.title);}
for(const q of ['會員大會3月20日開，理事會3月5日開，通知各要幾天前寄']){const a=routeOf(mn)(q);if(!a)fail(q,'通知日期題應維持由通知日期模組回答');}
{const st=stub('會員大會：原則上十五日前通知','會員大會要在十五日前通知。');
 for(const q of ['開會通知可以寫在同一張嗎','大會和理事會的通知可以合併寄嗎','理事會跟監事會的開會通知可以一起發嗎','兩場會議的通知單可以合在一起嗎','會員大會跟理事會的通知可以同一封寄嗎'])if(!g19(q,st))fail(q,'guard19 W 應擋下');
 for(const q of ['開會通知幾天前要寄','會員大會通知可以用LINE嗎','開會通知要寄給誰'])if(g19(q,st))fail(q,'guard19 W 不該擋');}

/* 5 */
for(const q of ['章程要改名稱和會址，要先開理事會還是直接開大會，改完多久內要報','協會要改名又要搬家要怎麼辦','我們協會想改名稱順便把會址搬到新地方','協會更名加上會址變更要怎麼辦','章程的名稱跟會址都要改，要開什麼會']){
 for(const f of [so.route,so.moveDetails]){const a=f(q);if(a&&/搬正式會址|會址/.test(a.title))fail(q,'只講搬會址的模組不該回答：'+a.title);}}
for(const q of ['協會會址要搬到隔壁村要怎麼辦']){if(!so.route(q)&&!so.moveDetails(q))fail(q,'單純搬會址應維持原答案');}
for(const q of ['章程要改名稱，要先開理事會還是直接開大會','改章程要先開理事會還是直接開大會','協會要改名，要先開理事會還是直接開會員大會','修章要先開理事會嗎還是直接開大會','開大會改章程之前要先開理事會嗎','協會更名開大會前要不要先開理事會'])titleNot(q,'開會員大會前要不要先開理事會');
for(const q of ['開大會前要先開理事會嗎','開會員大會之前要不要先開理監事會'])titleHas(q,'開會員大會前要不要先開理事會');
{const st=stub('開會員大會前要不要先開理事會：要，理事會至少要在大會15日前先審定出席名冊','理事會要審定會員名冊。');
 for(const q of ['章程要改名稱，要先開理事會還是直接開大會','協會改名要先開理事會還是直接開大會','修改章程是理事會還是大會決定，要不要開大會'])if(!g19(q,st))fail(q,'guard19 Y 應擋下');
 if(g19('開大會前要先開理事會嗎',st))fail('開大會前要先開理事會嗎','guard19 Y 不該擋');}

/* 6 */
for(const q of ['公會會員欠繳會費可以停權嗎，協會也可以這樣做嗎','公會欠會費可以停權，協會也一樣嗎','欠繳會費停權，公會跟協會的規定有什麼不同','會員欠會費可以停權嗎，公會和協會一樣嗎','公會欠費會停權，協會呢，欠會費也可以停權嗎']){
 const a=routeOf(dv)(q);if(a&&/協會不能只看欠幾期/.test(a.title))fail(q,'只講一般協會的那一則不該回答');}
for(const q of ['協會會員欠會費兩年可以停權嗎','會員欠繳會費可以不讓他投票嗎']){const a=routeOf(dv)(q);if(!a)fail(q,'一般協會欠費停權應維持原答案');}

/* 7 */
{const st=stub('協會要怎麼登記成社團法人？要去哪裡申請？','立案後向法院聲請法人登記。');
 for(const q of ['成立協會要去哪裡申請','愛狗的社團要去哪裡辦','想組社團要到哪裡申請','成立協會要找誰辦','籌組協會要向哪個單位申請'])if(!g19(q,st))fail(q,'guard19 V 應擋下');
 for(const q of ['協會要怎麼登記成社團法人','社團法人要去哪裡申請','法人登記要去哪裡辦','協會成立後要去法院登記嗎'])if(g19(q,st))fail(q,'guard19 V 不該擋');}

if(bad)throw new Error('test-understanding-20261130-11 失敗 '+bad+' 項');
console.log('test-understanding-20261130-11 OK');

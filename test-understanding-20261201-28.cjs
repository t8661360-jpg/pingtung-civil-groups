/* 理解把關 2026-12-01 第28輪：
   1.「我想查某個協會有沒有立案」「查詢協會立案資料」「朋友叫我加入一個協會，我想確認它是不是合法立案」是查名冊，
     不配「協會一定要立案」「成立大會後30日內報立案」「有沒有入會成功」
   2.「協會跟合作社的理事任期一樣嗎」＝協會理事任期幾年、合作社呢（原本只配到合作社任期，被擋成選單）
   3. 新成立的協會第一次問預決算何時送、送哪些，不配「大會沒如期開，先通過、再追認」
   4.「理事長當選後要請客嗎」不是選舉異議、不是交際費、不是年終獎金；「理事長當選後要做什麼」＝新任理事長要辦的事
   5.「理事長的車可以掛協會的牌子嗎」不配「會址要不要掛牌」
   6. guard36：內建流程型答案配到「會員大會的紀念品要怎麼選」、問座位便當茶水怎麼安排而答案沒提到、
      已成立的協會問今年要報什麼卻配到「怎麼成立社會團體」→ 選單或固定用語 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const KBT=['會員大會怎麼開','改選一步一步怎麼辦','怎麼成立社會團體'];
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:KBT.map(title=>({title}))};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g36=win.__understandingGuard36;
if(typeof g36!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard36');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'會務辦理',title,summary:summary||'',steps:[],notes:[]},extra||{});
const BLOCK=x=>x&&/您是不是要問|難倒小屏/.test(x.title||'');

/* 1 查別的協會有沒有立案 */
for(const q of ['我想查某個協會有沒有立案','想知道某某協會有沒有登記','查詢協會立案資料','我要查協會名冊','怎麼知道那個協會有沒有立案','朋友叫我加入一個協會，我想確認它是不是合法立案','有人找我加入協會，要怎麼知道那個協會有沒有立案','這個協會有沒有立案','怎麼查一個協會有沒有立案'])titleHas(q,'直接輸入團體名稱就能查');
for(const q of ['協會一定要立案嗎','沒立案的協會會怎樣','協會沒有立案可以嗎'])titleHas(q,'協會一定要依法申請許可');
titleHas('立案要附什麼資料','成立大會後 30 日內要報縣府核准立案');
for(const q of ['我想確認我有沒有入會成功','我是不是會員要怎麼查'])titleHas(q,'有沒有入會成功');

/* 2 協會和合作社理事任期一不一樣 */
{const Q=require('./question-understanding.js');
 for(const q of ['協會跟合作社的理事任期一樣嗎','協會和合作社理事的任期有差嗎','合作社理事任期跟協會理事一樣嗎','協會監事跟合作社監事任期有什麼不同','協會理監事任期和合作社有什麼差別','協會理事任期幾年，合作社呢']){const a=Q.resolve(q,{});if(!a||!/協會與合作社要分別適用規定/.test(a.title)||!/四年/.test(a.summary)||!/三年/.test(a.summary))fail(q,'應由「協會與合作社要分別適用規定」回答（兩邊任期都有），實際「'+(a&&a.title)+'」')}
 for(const q of ['合作社的理事主席跟協會的理事長任期一樣嗎','協會跟合作社的理事長連任規定一樣嗎','協會跟合作社改選期限一樣嗎']){const s=Q.understand(q);if(s.focus==='term-length')fail(q,'不該被當成理事任期長短（focus='+s.focus+'）')}
 {const a=Q.resolve('協會理事任期幾年',{});if(!a||!/最長四年/.test(a.title))fail('協會理事任期幾年','應為最長四年，實際「'+(a&&a.title)+'」')}
 {const a=Q.resolve('合作社理事任期幾年',{});if(!a||!/最長三年/.test(a.title))fail('合作社理事任期幾年','應為最長三年，實際「'+(a&&a.title)+'」')}}

/* 3 第一次報預決算 */
{const m=require('./annual-finance-filing.js');
 for(const q of ['我們是去年才成立的協會，今年第一次要報預算決算，請問什麼時候要送、要送哪些','協會剛成立，第一次報決算什麼時候要送','新成立的協會頭一次報去年的決算要送哪些','協會才成立第一年，去年的決算要報什麼文件、何時送','協會第一次送決算，去年的帳要送哪些','我們協會首次報決算，去年的報告什麼時候送備查'])if(m.route(q))fail(q,'不該配「大會沒如期開」那一則，實際「'+m.route(q).title+'」');
 for(const q of ['協會去年的決算大會還沒開，最慢什麼時候送','協會第一次報決算，大會延到六月，可以先送嗎','協會去年的決算最慢什麼時候送備查']){const a=m.route(q);if(!a||!/大會沒如期開/.test(a.title))fail(q,'應維持「大會沒如期開」那一則，實際「'+(a&&a.title)+'」')}}
titleHas('我們是去年才成立的協會，今年第一次要報預算決算，請問什麼時候要送、要送哪些','年度終了後三個月內編造決算');

/* 4 當選後請客 */
{const e=require('./election-objection-preservation.js');const f=e.route||e;
 for(const q of ['理事長當選後要請客嗎','當選理事要請吃飯嗎','選上理事長要辦桌嗎','當選理事長一定要宴客嗎','協會理事長當選後需要請會員吃飯嗎','當選監事要不要謝票'])if(f(q))fail(q,'不是選舉異議，實際「'+f(q).title+'」');
 for(const q of ['協會改選有人請客買票，選舉無效嗎','當選後有人說選舉無效怎麼辦','當選的人選前有請客可以提異議嗎']){if(!f(q))fail(q,'選舉異議那一則應維持')}}
for(const q of ['理事長當選後要請客嗎','當選理事要請吃飯嗎','選上理事長要辦桌嗎','當選理事長一定要宴客嗎','當選後要發謝票紅包嗎','當選理事長要包紅包謝票嗎'])titleNot(q,'交際費|年終獎金|保留選舉資料');
titleHas('協會可以請客嗎','交際費');
titleHas('理事長可以領年終獎金嗎','不能領年終獎金');
for(const q of ['理事長當選後要做什麼','理事長選上之後要辦什麼','理事長當選之後要辦哪些事','理事長當選了要注意什麼','當選理事長之後要辦哪些手續','剛當選理事長要做什麼'])titleHas(q,'新任理事長要辦的事');

/* 5 車上掛牌 */
for(const q of ['理事長的車可以掛協會的牌子嗎','協會的車可以掛協會的牌子嗎','志工可以掛協會的名牌嗎','理事長的機車可以掛協會招牌嗎','遊覽車可以掛協會的牌子嗎','工作人員衣服上可以掛協會的牌子嗎'])titleNot(q,'會址要不要掛牌');
for(const q of ['協會會址要掛牌嗎','協會門口要掛招牌嗎','辦公室一定要掛協會的牌子嗎'])titleHas(q,'會址要不要掛牌');

/* 6 guard36 */
{const flow=stub('會員大會怎麼開','會員大會分定期會和臨時會。定期會每年開一次，都要在 15 天前通知會員。',{steps:['大會前理監事聯席會議：審議工作報告、議程','呈報大會前會議紀錄及大會手冊','寄發開會通知','召開大會：簽到、會議紀錄']});
 for(const q of ['會員大會的紀念品要怎麼選','會員大會的桌牌要怎麼擺','會員大會的布條要怎麼寫','會員大會的獎品要怎麼買','會員大會的停車位要怎麼安排','會員大會的攝影師要怎麼找'])if(!BLOCK(g36(q,flow)))fail(q,'內建流程答案沒提到那樣東西，應出選單或固定用語');
 for(const q of ['會員大會的通知要怎麼寄','會員大會的手冊要怎麼做','會員大會的議程要怎麼排','會員大會的紀錄要怎麼寫','會員大會的流程要怎麼走','會員大會怎麼開','會員大會要怎麼開'])if(g36(q,flow))fail(q,'不該擋');
 const prep=stub('開會員大會前的準備：15日前審定名冊、發通知和議程，並報請縣府派員列席','開大會前，法規要求的準備工作有這些：開理事會審定名冊、發開會通知。',{direct:true,category:'人民團體會務說明'});
 for(const q of ['會員大會的座位要怎麼排','大會的茶水要怎麼準備','理事會的便當要怎麼訂','會員大會的紀念品要怎麼挑','大會的桌牌怎麼擺','會員大會的點心如何準備'])if(!BLOCK(g36(q,prep)))fail(q,'答案沒提到那樣庶務，應出選單或固定用語');
 for(const q of ['會員大會的手冊要怎麼做','會員大會的議程要怎麼排','會員大會要準備什麼'])if(g36(q,prep))fail(q,'不該擋');
 if(g36('補助款可以買便當嗎',stub('補助款能不能買禮品、餐點或日常用品','清單裡沒有禮品、紀念品、餐點、便當。',{direct:true})))fail('補助款可以買便當嗎','答案有談便當時不該擋');
 const found=stub('怎麼成立社會團體','完整流程是這樣：先找 30 位以上年滿 18 歲的發起人。',{category:'業務辦理',steps:['發起','籌備','成立大會','立案']});
 for(const q of ['去年才成立的協會今年要報什麼','協會剛成立之後要做什麼','已經成立的協會每年要報什麼','我們協會上個月成立了接下來要辦哪些','今年成立的協會年底要交什麼'])if(!BLOCK(g36(q,found)))fail(q,'已成立的協會問要報什麼，不該配「怎麼成立」');
 for(const q of ['怎麼成立協會','我想成立協會要怎麼辦','成立協會要做什麼','要成立社會團體該辦什麼'])if(g36(q,found))fail(q,'不該擋');}
{const g=fs.readFileSync('./answer-guard.js','utf8');if(!/understandingGuard36\(q, a\); if \(u36\)/.test(g))fail('answer-guard.js','guard36 沒有接進把關鏈')}
if(bad)throw new Error('理解把關 1201 第28輪：'+bad+' 項未通過');
console.log('理解把關 1201 第28輪：全部通過');

/* 理解把關 2026-11-30 第18輪：
   1.「錢是誰在管／啥人咧管」＝協會的錢由誰保管（原本難倒小屏或被當成團體名稱）
   2.「決算還沒送，會不會怎樣」問的是後果（原本只答每年要報）
   3.「一直沒開過大會，現在想解散要怎麼做」後半才是問題（原本只答沒有依規定召開大會）
   4.「監事會召集人／常務監事可以由理事長兼任嗎」問兼任，不是問誰召集（原本答監事會議由誰召集、監事的職權）
   5.「合作社的盈餘怎麼分，協會有結餘可以分給會員嗎」兩種團體兩件事（原本只答合作社；「分給」被當成捐給）
   6.「理事可以委託出席理事會嗎，如果是視訊呢」兩件事（原本只答視訊）
   7.「理事長任期已經過了，還能申請補助嗎」＝屆滿未改選能不能申請補助（原本答成連任、任期）
   8.「改選可以找里長來監票嗎」問監票員由誰擔任（原本答成里長可以當理事長、公職選舉分流）
   9. guard26：「幫我算所得稅」這類代算稅額 → 固定用語（原本配到「協會可以申請免稅嗎」） */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'協會可以申請免稅嗎'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g26=win.__understandingGuard26;
if(typeof g26!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard26');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'業務辦理',title,summary:summary||'',steps:[],notes:[]},extra||{});

/* 1 誰在管錢 */
for(const q of ['咱會的錢是啥人咧管','協會的錢是誰在管','我們會的錢是誰在管','社團的公款是誰在管','協會的存摺是誰在保管','本會的經費誰來管','協會的錢由誰保管'])titleHas(q,'協會的錢怎麼管');
titleNot('合作社的錢是誰在管','協會的錢怎麼管');

/* 2 決算沒送的後果 */
for(const q of ['去年的決算到現在還沒送，會不會怎樣','決算沒送會怎樣','決算忘了報會被罰嗎','財務報表還沒送會有事嗎','工作報告未報會怎麼樣','決算逾期沒報會被罰嗎'])titleHas(q,'預算、決算沒依規定辦');
titleNot('決算什麼時候要送','沒依規定辦');

/* 3 沒開過大會想解散 */
for(const q of ['我們協會成立五年了一直沒開過大會，現在想解散要怎麼做','協會從來沒開過大會，想解散怎麼辦','社團好幾年沒開大會了，打算解散，手續怎麼辦','一直沒開會員大會，乾脆解散，流程是什麼','協會都沒開大會要收掉怎麼做','很久沒開會的協會想解散要準備什麼'])titleHas(q,'協會很久沒運作');
titleHas('協會一直沒開大會怎麼辦','沒有依規定召開會員大會');
if(/很久沒運作/.test(N('合作社一直沒開過社員大會，想解散要怎麼做')))fail('合作社','合作社不改寫');

/* 4 監事會召集人由理事長兼任 */
for(const q of ['監事會召集人可以由理事長兼任嗎','常務監事可以由理事長兼任嗎','理事長可以兼監事會召集人嗎','理事長可以兼任常務監事嗎','監事會召集人可以兼理事嗎'])titleHas(q,'理事與監事不能一人兼任');
titleHas('監事會可以由誰召集','監事會議由監事會召集人召集');
if(/監事會召集人/.test(N('常務監事怎麼選')))fail('常務監事怎麼選','沒有問兼任就不改寫');

/* 5 合作社盈餘＋協會結餘：兩條合作社規則都不該整句搶答 */
for(const q of ['合作社的盈餘怎麼分，協會有結餘可以分給會員嗎','合作社結餘可以分給社員，那協會的結餘可以分給會員嗎','合作社盈餘可以分給社員嗎，協會賺的錢可以分給會員嗎']){titleNot(q,'捐給協會');const a=A(q);if(a&&a.questionState&&/^cross-/.test(a.questionState.focus||'')&&/合作社的結餘可以分給社員/.test(a.title))fail(q,'合作社結餘規則不該整句搶答')}
for(const q of ['合作社的結餘可以捐給協會嗎','合作社盈餘可以給社區發展協會嗎','合作社的盈餘可以贊助協會辦活動嗎'])titleHas(q,'捐給協會');
titleHas('合作社盈餘分給社員要繳稅嗎','結餘可以分給社員');
titleHas('協會有結餘可以分給會員嗎','協會的結餘');

/* 6 委託出席＋視訊：視訊規則不搶委託題 */
for(const q of ['理事可以委託別人出席理事會嗎，如果是視訊呢','理事會用視訊開，理事可以委託別人上線嗎','理事可以委託別人出席理事會嗎','監事可以委託別人出席監事會嗎，如果改用線上呢','理事會可以找人代理出席嗎，那如果是視訊的話呢'])titleHas(q,'不能委託別人出席');

/* 7 任期過了還能申請補助嗎 */
for(const q of ['我們是社區發展協會想跟縣府申請活動補助，但是理事長任期已經過了，還能申請嗎','理事長任期過了還能申請補助嗎','社區發展協會理事長任期已經過了還能申請補助嗎','理監事任期屆滿了，補助還拿得到嗎','協會任期早就過了可以申請縣府補助嗎','任期屆滿沒改選還能申請補助嗎'])titleHas(q,'不予補助');
titleHas('社區發展協會理事長可以連任幾次','連任以一次為限');
titleHas('理事長任期屆滿還能繼續簽公文嗎','任期屆滿還沒改選');

/* 8 請里長來監票 */
for(const q of ['理監事改選可以找里長來監票嗎','可以請里長來當選舉的監票員嗎','改選想請議員來監票可以嗎','選舉可以拜託村長幫忙唱票嗎','可以找鄉民代表來監票嗎','理事長選舉可以找里長監票嗎'])titleHas(q,'選務人員要在選舉時確定');
titleHas('里長可以當協會理事長嗎','里長可以當協會的理事長');
titleHas('里長選舉什麼時候投票','公職人員選舉不是這個櫃檯');
titleHas('議員選舉監票員怎麼報名','公職人員選舉不是這個櫃檯');
{const qu=fs.readFileSync('./question-understanding.js','utf8');if(!/理解把關1130-18/.test(qu))fail('question-understanding.js','沒有請里長監票的排除')}

/* 9 guard26 代算稅額 */
const HARD=x=>x&&/難倒小屏/.test(x.title||'');
for(const q of ['幫我算一下今年的所得稅','幫我算所得稅','可以幫我試算協會要繳多少稅嗎','幫我計算房屋稅','幫忙算一下扣繳稅額','替我估算一下營業稅'])if(!HARD(g26(q,stub('協會可以申請免稅嗎','可以，但不是自動免稅。'))))fail(q,'應回固定用語');
for(const q of ['協會的所得稅怎麼報','協會要繳所得稅嗎','幫我算理事名額','協會可以申請免稅嗎','所得稅什麼時候申報'])if(g26(q,stub('協會可以申請免稅嗎','可以，但不是自動免稅。')))fail(q,'不該被 guard26 擋');

if(bad)throw new Error('test-understanding-20261130-18 失敗 '+bad+' 項');
console.log('test-understanding-20261130-18 ok');

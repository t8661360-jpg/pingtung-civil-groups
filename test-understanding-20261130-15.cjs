/* 理解把關 2026-11-30 第15輪：
   1. 台語／口語「組一个會，愛幾个人才會使」＝成立協會要幾個人（原本難倒小屏）
   2.「立案證書上的理事長名字還是舊的」問的是換理事長，不是協會改名，也不是證書遺失
   3.「我爸是理事長，我可以當總幹事嗎」問的是親屬受聘，不是總幹事代理理事長；「理事長可以兼農會總幹事嗎」也不是
   4.「理事長可以代表協會簽和解書嗎」不配對外發言
   5.「人數不夠，委託書加進來就夠」配委託出席算不算出席人數
   6.「監事可以兼會計嗎，理事長的太太可以當出納嗎」前半要答理監事不能兼工作人員
   7.「用會費買摸彩獎品＋中獎要扣稅嗎」明講稅的部分沒有把握
   8.「合作社跟協會解散後剩餘財產一樣嗎」不由只講合作社的模組回答
   9.「分會要另外立案嗎」不是另立獨立協會
   10.「理事長請假，總幹事可以代簽嗎」不是員工請假規定
   11. guard23：個人勞退、勞保怎麼請領；公司行號登記 → 固定用語 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g23=win.__understandingGuard23;
if(typeof g23!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard23');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary,cat)=>({direct:true,category:cat||'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]});

/* 1 組一個會 */
for(const q of ['阮欲組一个會，愛幾个人才會使','我想組一個會要幾個人','我們要組個會，至少要多少人','想組一個會，要幾位發起人','欲組一個會愛偌濟人','我要組一個會，要幾個人才可以'])
 if(!/成立協會/.test(N(q))||/个|愛幾|偌濟/.test(N(q)))fail(q,'應改寫成成立協會：'+N(q));
if(!/^想成立協會/.test(N('阮欲組一个會，愛幾个人才會使')))fail('阮欲組一个會','開頭應為「想成立協會」：'+N('阮欲組一个會，愛幾个人才會使'));
for(const q of ['組一個互助會要幾個人','合作社要組一個會要幾個人','改組一個會要幾個人','我愛狗所以想成立協會','組一個讀書會要幾個人'])
 if(/成立協會/.test(N(q))&&!/成立協會/.test(q))fail(q,'不該改寫成成立協會：'+N(q));
if(/要狗/.test(N('我愛狗')))fail('我愛狗','愛不該被改成要');

/* 2 證書上的理事長名字 */
for(const q of ['立案證書上面的理事長名字還是舊的，要換嗎','立案證書上的理事長姓名是前任的，要重新申請嗎','證書上負責人的名字不對要換嗎','立案證書理事長的名字沒改可以嗎','立案證書寫的還是上一任理事長的名字，要更新嗎','立案證書上面會長的名字是舊的要換嗎'])
 titleHas(q,'改選換了理事長，立案證書要不要換');
titleHas('協會改名後立案證書要換嗎','改名後立案證書要不要換發');
titleHas('立案證書不見了怎麼辦','立案證書遺失');
titleHas('立案證書遺失怎麼補發','立案證書遺失');

/* 3 親屬當總幹事、到別的組織當總幹事 */
for(const q of ['我爸是理事長，我可以當總幹事嗎','我媽是理事長，我可以去協會當會計嗎','理事長的兒子可以當總幹事嗎','我老公是理事長，我可以當出納嗎','他爸是會長，他可以來協會上班嗎','理事長的弟弟可以當總幹事嗎'])
 titleHas(q,'理事長的配偶、三親等以內親屬');
for(const q of ['理事長可以兼農會總幹事嗎','協會理事長可以當里長嗎，還可以兼農會總幹事嗎','理事長可以當公會總幹事嗎','理事長可以兼漁會總幹事嗎','會長可以去公司當秘書嗎'])
 titleNot(q,'總幹事不能代理理事長');
for(const q of ['總幹事可以代理理事長嗎','總幹事可以代理理事長開會嗎','理事長請假總幹事可以代簽嗎'])titleHas(q,'總幹事不能代理理事長');
titleHas('理事長和會計可以是三等親嗎','理事長和會計可以是三等親嗎');
if(/要祖/.test(N('媽祖廟的管理委員會')))fail('媽祖','不該改寫');

/* 4 簽和解書 */
for(const q of ['理事長可以代表協會簽和解書嗎','會長可以代表協會簽和解書嗎','理事長可以代表協會跟人和解嗎','理事長代表本會簽和解可以嗎','理事長可以代表協會簽和解契約嗎']){titleNot(q,'對外發言');titleHas(q,'代表協會簽約');}
for(const q of ['理事長可以代表協會對外發言嗎','理事長可以代表協會接受採訪嗎'])titleHas(q,'對外發言');

/* 5 委託書加進來 */
for(const q of ['如果會員大會出席人數不夠，但是有委託書加進來就夠，這樣算有效嗎','出席人數不夠，委託書加進來算不算','大會人數不到一半，加上委託書就過半，可以開嗎','委託書湊一湊人數就夠了，這樣大會有效嗎','如果親自出席的不夠，但是委託書加起來過半，這樣算數嗎','會員大會出席不足，把委託書算進去可以嗎'])
 titleHas(q,'委託出席算不算出席人數');
titleHas('會員大會不能去可以委託別人嗎','會員大會不能親自去');

/* 6 理監事兼會計＋理事長配偶 */
for(const q of ['監事可以兼會計嗎，理事長的太太可以當出納嗎','理事可以兼出納嗎，理事長老婆可以當會計嗎','監事可以當會計嗎，理事長的先生可以當出納嗎','理事可以當總幹事嗎，理事長的兒子可以當會計嗎','監事兼出納可以嗎，理事長的配偶可以當會計嗎']){
 const a=A(q);if(!a||!/理事、監事不能兼任工作人員；理事長的配偶也不能受聘/.test(a.title)||!/不得由選任之職員擔任/.test(a.summary)||!/三親等/.test(a.summary))fail(q,'應兩件事分開說明，實際「'+(a&&a.title)+'」');}
titleHas('理事長的太太可以當會計嗎，會計出納可以同一人嗎','會計、出納原則上要專任');

/* 7 摸彩＋扣稅 */
for(const q of ['協會想辦摸彩活動，獎品可以用會費買嗎，中獎要扣稅嗎','協會辦抽獎，獎品用協會的錢買可以嗎，得獎的人要繳稅嗎','尾牙摸彩獎品用會費買，中獎要扣繳嗎','用經費買摸彩品可以嗎，獎金要課稅嗎','摸彩獎品可以用會費買嗎，中獎的人要不要繳稅']){
 const a=A(q);if(!a||!/用會費買摸彩獎品/.test(a.title)||!/這一部分小屏沒有把握/.test(a.summary)||!/國稅局/.test(a.summary))fail(q,'應明講稅的部分沒有把握');}
{const a=A('協會辦摸彩可以用會費買獎品嗎');if(!a||/沒有把握/.test(a.summary))fail('協會辦摸彩可以用會費買獎品嗎','沒問稅，不該加沒有把握');}

/* 8 合作社跟協會解散比較 */
{const liq=require('./cooperative-liquidation-residue.js');const f=typeof liq==='function'?liq:(liq.route||liq.answer||Object.values(liq).find(v=>typeof v==='function'));
 if(typeof f==='function'){
  for(const q of ['合作社跟協會解散後剩餘財產的處理一樣嗎','合作社和協會解散後財產處理有什麼不同','協會跟合作社解散清算的程序一樣嗎','合作社與協會解散剩下的錢處理方式差在哪','協會和合作社解散後剩餘財產歸屬比較']){let a=null;try{a=f(q)}catch(e){}if(a&&a.title)fail(q,'合作社清算模組不該回答比較題：'+a.title);}
  let k=null;try{k=f('合作社解散後剩餘財產怎麼分')}catch(e){}if(!k||!k.title)fail('合作社解散後剩餘財產怎麼分','合作社清算模組應維持回答');
 }else fail('cooperative-liquidation-residue.js','找不到匯出的函式');}

/* 9 分會要另外立案嗎 */
{const br=require('./association-branch-formation.js');const f=typeof br==='function'?br:(br.route||br.answer||Object.values(br).find(v=>typeof v==='function'));
 if(typeof f==='function'){
  for(const q of ['協會可以設分會嗎，分會要另外立案嗎，分會的錢要併到總會的帳嗎','協會想設分會，分會要另外立案嗎','協會要成立分會，分會需要另外立案嗎','本會想設分會，分會要不要另外立案','協會設分會，分會是否要另行立案']){let a=null;try{a=f(q)}catch(e){}if(a&&/另立獨立協會/.test(a.title||''))fail(q,'不該是另立獨立協會');}
  let k=null;try{k=f('地方的人想另外立案成立自己的協會可以嗎')}catch(e){}if(!k||!/另立獨立協會/.test(k.title||''))fail('地方的人想另外立案成立自己的協會可以嗎','應維持另立獨立協會，實際「'+(k&&k.title)+'」');
 }else fail('association-branch-formation.js','找不到匯出的函式');}

/* 10 理事長請假，總幹事代簽 */
for(const q of ['理事長請假總幹事可以代簽嗎','理事長請假，總幹事可以代理嗎','會長請假總幹事可以代為簽名嗎','理事長請假期間總幹事可以代行職務嗎','理事長請假總幹事可以代開會嗎'])titleNot(q,'員工請假、考績');
titleHas('員工請假規定誰訂','員工請假、考績');

/* 11 guard23 */
{const kb=stub('6%的勞工退休金，可以從員工的薪水裡扣嗎？','不可以。雇主每個月要另外負擔。','聘僱勞健保志工');
 for(const q of ['勞工退休金怎麼請領','勞退怎麼領','勞保老年年金怎麼請領','退休金可以領多少','勞工退休金去哪裡領','勞保老年給付怎麼算']){const g=g23(q,kb);if(!g||!/難倒小屏/.test(g.title))fail(q,'guard23 A 應改固定用語');}
 for(const q of ['協會要幫員工提繳勞退嗎','6%的勞工退休金可以從員工薪水扣嗎','總幹事退休金怎麼算','協會員工的勞保怎麼申請'])if(g23(q,kb))fail(q,'guard23 A 不該擋');
 const ct=stub('人民團體業務承辦人','已立案團體的會務，由名冊指定的承辦人辦理','聯絡承辦');
 for(const q of ['公司變更登記要找誰','公司設立登記去哪辦','行號登記要找哪個單位','工廠登記找誰','開公司要怎麼登記','商號歇業登記找誰']){const g=g23(q,ct);if(!g||!/難倒小屏/.test(g.title))fail(q,'guard23 B 應改固定用語');}
 for(const q of ['變更登記要找誰','合作社變更登記要找誰','協會法人登記要找誰','公司可以加入協會當會員嗎','協會可以自己去登記開公司嗎','理事長變更登記要找誰','我是小工廠沒登記可以入工業會嗎','工廠沒有登記可以加入同業公會嗎'])if(g23(q,ct))fail(q,'guard23 B 不該擋');
 if(g23('公司變更登記要找誰',Object.assign({},ct,{category:'業務分流'})))fail('業務分流','已是業務分流的不該再擋');}

/* 12（合併上游後補）「來的不到一半」是出席沒過半，不是開到一半有人離席；社區發展協會收會費＋合作社也是嗎，不由只講社區發展協會的規則回答 */
for(const q of ['開大會人都叫不來，來的不到一半怎麼辦','會員大會來的人不到一半可以開嗎','大會出席的人不到一半怎麼辦','開會來的不到一半人數不足怎麼辦','理事會來的人不到一半，人數不足可以開嗎'])titleNot(q,'開會中途有人離席');
for(const q of ['大會開到一半很多人走了決議有效嗎','開會開到一半人不夠怎麼辦'])titleHas(q,'開會中途有人離席');
for(const q of ['社區發展協會可以收會費嗎，合作社也是嗎','社區發展協會可以收會費嗎，合作社也可以嗎','社區發展協會跟合作社都可以收會費嗎','社區協會可以收年費嗎，合作社社員也要繳嗎','社區發展協會可以收入會費嗎，合作社呢'])titleNot(q,'社區發展協會可以收會費：數額和方式');
titleHas('社區發展協會可以收會費嗎','社區發展協會可以收會費');
if(bad)throw new Error('test-understanding-20261130-15 失敗 '+bad+' 筆');
console.log('test-understanding-20261130-15 全部通過');

/* 理解把關 2026-11-30 第4輪：監事查理事長的帳≠理事與監事兼任（「理事長」不算「理事」）；
   借錢給理事長買車≠協會用名義買車；寵物等生活事務不配協會答案（把關L）；沒繳會費卻問投票不配一般繳費答案（把關M）；
   合作社改成協會不是團體名稱（index.html specificName） */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g12=win.__understandingGuard12;
if(typeof g12!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard12');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary,extra)=>Object.assign({direct:true,category:'人民團體會務說明',title,summary:summary||title,steps:[],notes:[]},extra||{});
const blocked=(q,a)=>{const x=g12(q,a);if(!x)fail(q,'沒有擋下：'+(a&&a.title))};
const passes=(q,a)=>{const x=g12(q,a);if(x)fail(q,'不該擋：'+(a&&a.title)+' → '+x.title)};

/* 1. 監事查理事長：不是兼任 */
for(const q of ['監事有沒有權利查理事長的帳','監事可以查理事長的帳嗎','監事能不能看理事長的收支'])titleNot(q,'不能一人兼任');
for(const q of ['理事長可以兼監事嗎','理事可以兼監事嗎','監事可以同時當理事嗎'])titleHas(q,'不能一人兼任');
/* 2. 借錢給理事長買車：不是協會買車 */
for(const q of ['社區發展協會的錢能不能借給理事長買車，但要寫借據','協會的錢可以借給理事長買車嗎'])titleNot(q,'用協會名義買車');
for(const q of ['用協會名義買車要登記嗎','協會名義買車登記在誰名下'])titleHas(q,'用協會名義買車');
/* 3. 把關L：寵物等生活事務不配協會答案 */
const kbLaw=stub('協會要怎麼登記成社團法人？要去哪裡申請？',null,{category:'一般協會法人登記'});
for(const q of ['寵物登記要去哪裡','民宿要怎麼登記','健保卡掉了怎麼補','我的勞保年資怎麼查'])blocked(q,kbLaw);
passes('協會要去哪裡登記',kbLaw);
passes('沒登記法人可以買房子嗎',stub('沒有法人登記可以買房子嗎：本站查不到明文，請洽地政事務所'));
passes('協會要怎麼登記成社團法人',kbLaw);
passes('寵物登記要去哪裡',stub('抱歉，這個問題難倒小屏了',null,{unanswered:true}));
/* 3b. 把關N：合作社理事長兼社區協會監事 不配「同一合作社雙重當選」 */
const sameCoop=stub('同一合作社理事、監事不能同時擔任');
for(const q of ['合作社理事長可以同時當社區發展協會的監事嗎，還是要分開','合作社的理事可以同時當協會的監事嗎'])blocked(q,sameCoop);
passes('同一合作社的理事可以同時當監事嗎',sameCoop);
/* 4. 把關M：沒繳會費卻問投票、停權 */
const duesAns=stub('公會可以向會員收會費：入會費一次繳納，常年會費依等級，數額寫在章程');
for(const q of ['商業公會會員可以不交會費嗎，但是想繼續投票','沒繳會費的人還能投票嗎','不繳會費會不會被停權'])blocked(q,duesAns);
passes('公會會費怎麼收',duesAns);
passes('商業公會會費要多少',duesAns);
passes('沒繳會費的人選舉那天可以投票嗎',stub('欠會費能不能停權，要先分清團體'));
if(bad){console.log('失敗',bad);throw new Error('理解把關 1130 第3輪失敗 '+bad)}
console.log('理解把關 1130 第3輪：全部通過');

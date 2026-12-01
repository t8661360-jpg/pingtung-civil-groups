/* 理解把關 2026-12-01 第29輪：
   1. 台語「搬厝／徙厝」＝搬家、句尾「愛…無」＝…嗎；搬家、地址換了要不要報縣府，不配名冊個資（election-roster-sharing.js）
   2. 理事長、會計、總幹事不給監事看帳 → 「監事查帳被拒絕」那一則，不配一般的「監事會須定期查核」（association-audit-borrowing.js）
   3.「協會去銀行開戶要準備什麼／啥」不配「協會要不要開帳戶」（答「要。」）
   4. 發票中獎、兌獎不配協會營業稅
   5. 社區路燈、水溝、道路壞了找誰，不配社區發展協會主管機關（index.html 另有 PUBLIC_WORKS_RE，不走承辦人窗口）
   6. 會員大會、開會的照片放臉書／網路＝協會活動照片可以放網路嗎
   7. guard37：問海報、名片、獎盃、寵物、喝酒、合照…而答案整篇沒提到 → 選單或固定用語 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const KBT=['會員大會怎麼開','改選一步一步怎麼辦','怎麼成立社會團體'];
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:KBT.map(title=>({title}))};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g37=win.__understandingGuard37;
if(typeof g37!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard37');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'會務辦理',title,summary:summary||'',steps:[],notes:[]},extra||{});
const BLOCK=x=>x&&/您是不是要問|難倒小屏/.test(x.title||'');

/* 1 搬厝 */
for(const q of ['阮協會欲搬厝','協會搬厝愛報縣府無','阮協會搬厝了地址愛改無','阮協會欲搬厝，地址換了愛報縣府無','協會欲徙厝愛報縣府無'])
 {if(!/搬家/.test(N(q)))fail(q,'應正規化為搬家，實際「'+N(q)+'」');titleHas(q,'會址|會所')}
for(const q of ['協會有無報縣府','理事長有無'])if(/嗎$/.test(N(q))&&!/嗎$/.test(q))fail(q,'「有無」不該被改成嗎：'+N(q));
{const e=require('./election-roster-sharing.js');
 for(const q of ['協會搬家地址換了要報縣府嗎','協會地址換了要報縣府嗎','協會會址搬遷新地址要報縣府嗎','我們協會換地址了要送縣府嗎','協會搬到新地址要報縣府嗎','協會遷址要報縣府嗎'])if(e.route(q))fail(q,'不是名冊個資，實際「'+e.route(q).title+'」');
 for(const q of ['協會改選的選舉名冊可以放到LINE群組讓大家看嗎','協會選舉名冊可以讓會員拍照嗎','協會選舉名冊要送縣府，會員身分證要附嗎','協會的會員名冊可以給候選人拉票嗎'])if(!e.route(q))fail(q,'名冊個資那一則應維持')}

/* 2 監事查帳被拒絕 */
{const m=require('./association-audit-borrowing.js');
 for(const q of ['監事要查帳理事長不給看','監事會要查帳，可是理事長不讓看','理事長不讓監事查帳','會計不給監事看帳本','監事要看帳簿總幹事不給','監事可以查帳嗎？理事長不給看怎麼辦'])if(m.route(q))fail(q,'應交給「監事查帳被拒絕」，實際「'+m.route(q).title+'」');
 for(const q of ['監事可以查帳嗎','監事會要怎麼查帳','監事會定期查帳要做什麼','監事可以臨時查帳嗎'])if(!m.route(q))fail(q,'「監事會須定期查核」應維持');
 for(const q of ['監事查帳理事會不給，可以找縣府來查嗎'])if(!m.route(q)||!/縣府/.test(m.route(q).title))fail(q,'向縣府反映那一則應維持')}
for(const q of ['監事要查帳理事長不給看','理事長不讓監事查帳','會計不給監事看帳本','監事要看帳簿總幹事不給','監事可以查帳嗎？理事長不給看怎麼辦','監事會可以查帳嗎，理事長不給看怎麼辦'])titleHas(q,'監事查帳被拒絕');

/* 3 開戶要準備什麼 */
for(const q of ['協會要去銀行開戶要準備啥','協會開戶要帶啥','協會去郵局開戶要準備哪些證件','協會開帳戶要什麼手續','協會去銀行開戶需要什麼','協會開戶要準備什麼資料'])titleNot(q,'所以協會要開帳戶');
for(const q of ['協會一定要開銀行帳戶嗎','協會需不需要有帳戶','協會要不要開戶頭'])titleHas(q,'所以協會要開帳戶');

/* 4 發票中獎 */
for(const q of ['發票中獎要怎麼領','統一發票怎麼兌獎','發票對獎去哪裡','雲端發票中獎怎麼領','統一發票中獎怎麼領','發票中了獎金怎麼領'])titleNot(q,'營業稅');
for(const q of ['協會要開統一發票嗎','協會賣東西要開發票嗎','協會要不要辦稅籍登記'])titleHas(q,'營業');

/* 5 社區公共設施 */
for(const q of ['社區的路燈壞了找誰','社區的水溝堵住了找誰','社區的路壞了要找誰','我們社區垃圾沒人收要找誰','社區淹水了要找誰','社區路面有坑洞找哪個單位'])titleNot(q,'社區發展協會先找所在地');
for(const q of ['社區發展協會要找誰','社區發展協會的主管機關是誰'])titleHas(q,'社區發展協會先找所在地');
{const src=fs.readFileSync('./index.html','utf8');const m=src.match(/const PUBLIC_WORKS_RE=(\{test:[^\n]+\});/);if(!m)throw new Error('index.html 沒有 PUBLIC_WORKS_RE');
 const PW=eval('('+m[1]+')');
 for(const q of ['社區的路燈壞了找誰','社區的水溝堵住了找誰','社區淹水了要找誰','路燈壞了要找誰','我們村的道路壞了找誰'])if(!PW.test(q))fail(q,'應符合 PUBLIC_WORKS_RE');
 for(const q of ['社區發展協會的承辦人是誰','合作社的業務找誰','社區發展協會申請路燈補助找誰','協會的承辦人是誰'])if(PW.test(q))fail(q,'不該符合 PUBLIC_WORKS_RE')}

/* 6 開會照片放網路 */
for(const q of ['會員大會的照片可以放臉書嗎','開會的照片可以貼到LINE群組嗎','理事會的相片可以上傳粉專嗎','大會照片可以放網站嗎','會員大會的照片可以po網路嗎'])titleHas(q,'協會活動拍照');
for(const q of ['選舉名冊可以拍照放LINE嗎','改選可以錄影放臉書嗎'])if(N(q)==='協會活動照片可以放網路嗎')fail(q,'不該改寫成活動照片');

/* 7 guard37 */
for(const [q,t] of [['改選的海報要貼在哪裡','改選完要報縣府：會員大會紀錄 30 日內報請備查'],['改選的海報要怎麼做','協會改選怎麼辦'],['改選的看板要放哪','協會改選怎麼辦'],['理事長的名片要印什麼職稱','理事長的職權'],['解散的時候協會的獎盃要怎麼處理','解散後財產怎麼處理'],['理事會開會可以帶寵物嗎','理事會怎麼開'],['會員大會可以喝酒嗎','會員大會怎麼開'],['改選後新的理監事要去哪裡拍合照','改選後要報縣府']]){
 const o=g37(q,stub(t,'依規定辦理。',{direct:true}));if(!BLOCK(o))fail(q,'guard37 應出選單或固定用語')}
for(const [q,t,s] of [['會員大會可以抽菸嗎','會議廳、會議室內全面禁菸','會議室內全面禁菸，不能抽菸。'],['協會可以做制服嗎','協會可以做制服','制服費用要編列預算。'],['改選的海報要貼在哪裡','改選公告','海報、公告貼在會址。']]){
 const o=g37(q,stub(t,s,{direct:true}));if(o)fail(q,'答案有提到，guard37 不該擋')}
for(const q of ['協會改選怎麼辦','會員大會怎麼開','理事長任期幾年'])if(g37(q,stub('協會改選怎麼辦','依規定辦理。',{direct:true})))fail(q,'沒有庶務詞，guard37 不該擋');

if(bad)throw new Error('第29輪理解測試失敗 '+bad+' 項');
console.log('test-understanding-20261201-29 通過');
/* 8 志工制服、背心用協會經費買：不配志工隊立案（volunteer-team-governance.js），交給 round-fixes 直接答案 */
{const v=require('./volunteer-team-governance.js');const route=v.route||v;
 for(const q of ['志工制服可以用協會經費買嗎','志工背心可以用協會經費買嗎','志工的帽子可以用協會的錢買嗎','協會可以出錢買志工衣服嗎','志工T恤可以用預算買嗎'])if(route(q))throw new Error('志工制服不該配志工隊：'+q+' => '+route(q).title);
 for(const q of ['志工制服可以用協會經費買嗎','志工背心可以用協會經費買嗎'])titleHas(q,'法規沒有明文');
 if(bad)throw new Error('第29輪理解測試失敗 '+bad+' 項');}

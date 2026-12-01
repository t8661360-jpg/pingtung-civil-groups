/* 理解把關 2026-12-01 第30輪：
   1. 台語「啥咪時陣」＝什麼時候、國字歲數「十六歲」＝16歲、句尾「可以…不」＝可以…嗎（normalizeQuestionU30）
   2.「理事／監事沒空（沒時間）去開會，會不會被解職」＝理事一直沒來開會（缺席視同辭職那一則）
   3.「合作社退社股金拿得回來嗎」不是「退社後再回來」（cooperative-charter-membership.js）
   4.「會員住外縣市，大會可以分兩個地方開／分成兩個會場」不配外縣市入會、開會地點、團體分立
   5.「我是協會會員也是合作社社員，兩邊都要選理事可以兼嗎」「我是合作社理事也是協會監事」＝協會理監事兼合作社理監事
   6.「理事長任期滿了要送什麼禮物」不配任期；「協會辦尾牙可以用會費嗎」不配會費由誰決定；「理事長可以帶小孩來開會」不配未成年入會
   7.「協會經費送禮品給居民」不配交際費
   8. guard38：問兼任／禮物／尾牙聚餐／帶家人小孩來開會，答案沒談到 → 選單或固定用語 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const KBT=['會員大會怎麼開','改選一步一步怎麼辦','怎麼成立社會團體'];
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:KBT.map(title=>({title}))};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g38=win.__understandingGuard38;
if(typeof g38!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard38');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]},extra||{});
const BLOCK=x=>x&&/您是不是要問|難倒小屏/.test(x.title||'');

/* 1 台語、國字歲數、句尾不 */
for(const [q,w] of [['常務理事啥咪時陣選','什麼時候'],['理事會啥物時陣開','什麼時候'],['十六歲的可以入會不','16歲'],['十五歲的學生能入會不','15歲'],['我兒子十四歲可以當會員嗎','14歲'],['十八歲可以選理事嗎','18歲']])
 if(!N(q).includes(w))fail(q,'應正規化出「'+w+'」，實際「'+N(q)+'」');
for(const q of ['協會成立二十歲了','協會一百一十六歲'])if(/1[0-9]歲/.test(N(q))&&!/1[0-9]歲/.test(q))fail(q,'「二十歲、一百一十六歲」不該被改：'+N(q));
for(const q of ['十六歲的可以入會不','十七歲可以加入協會嗎','十五歲的學生能入會不','我兒子十四歲可以當會員嗎','協會可以收十六歲的會員不'])titleHas(q,'未成年人可不可以入會');
if(/嗎$/.test(N('會員可以不')))fail('會員可以不','「可以不」不該被改成嗎');

/* 2 理事、監事沒空開會 */
for(const q of ['我是理事但是常常沒空去開會，會不會被解職','理事常常沒時間開會會被除名嗎','理事一直沒空出席理事會怎麼辦','監事都沒時間開會會被解任嗎','我抽不出時間開理事會會不會被撤掉','理事沒有空去開會可以嗎'])titleHas(q,'連續兩次無故缺席|連續二次無故缺席');
for(const q of ['公會會員沒空去開會','會員代表沒空去開會怎麼辦','理事長沒空開會怎麼辦'])titleNot(q,'連續兩次無故缺席|連續二次無故缺席');

/* 3 合作社退社股金 */
{const m=require('./cooperative-charter-membership.js');
 for(const q of ['合作社社員想退社股金拿得回來嗎','合作社退社的股金拿得回來嗎','退社了股金可以領回來嗎','合作社社員退社錢拿得回來嗎','合作社退社股款要得回來嗎'])if(m.route(q)&&/再入社/.test(m.route(q).title))fail(q,'不是退社後再回來，實際「'+m.route(q).title+'」');
 for(const q of ['合作社退社後想回來可以嗎','退社了想再回來合作社','合作社退社後可以重新入社嗎'])if(!m.route(q)||!/再入社/.test(m.route(q).title))fail(q,'退社後再回來那一則應維持');}
titleHas('合作社社員想退社股金拿得回來嗎','合作社社員可以退社');

/* 4 分兩個地方開 */
for(const q of ['會員大會要開，但會員很多都住外縣市，可以分兩個地方開嗎','會員大會可以分成兩個會場開嗎','大會可以同時在兩地舉行嗎','會員住外地，會員大會可以分區開嗎','會員大會可以分三個地點開嗎'])titleNot(q,'外縣市或外國籍|國外或外縣市開|合併或分立');
for(const [q,w] of [['外縣市的人可以加入協會嗎','外縣市或外國籍'],['住高雄可以當會員嗎','外縣市或外國籍'],['會員大會可以在外縣市開嗎','國外或外縣市開'],['協會要分成兩個協會可以嗎','合併或分立'],['兩個協會可以合併嗎','合併或分立']])titleHas(q,w);

/* 5 協會＋合作社兼理事 */
for(const q of ['我是協會會員也是合作社社員，兩邊都要選理事可以兼嗎','我是合作社理事也是協會監事可以嗎','協會理事可以兼合作社理事嗎','協會監事可以同時當合作社理事主席嗎','我是協會理事也擔任合作社監事可以嗎'])titleHas(q,'協會理監事兼合作社理監事');
{const raw='我是協會會員也是合作社社員，兩邊都要選理事可以兼嗎';const g=win.__understandingGuard7;
 if(typeof g==='function'){const x=g(raw,stub('協會理監事兼合作社理監事：人民團體法沒有禁止；合作社法只限制兼任同性質合作社或有競爭關係團體的職務','人民團體法沒有禁止'));if(BLOCK(x))fail(raw,'guard7 不該把兼任那一則擋成選單')}}

/* 6 送禮、尾牙、帶小孩 */
for(const q of ['理事長的任期滿了要送什麼禮物','理事長任期屆滿要送紀念牌嗎','理事長卸任要送什麼紀念品','理事長任期到了要辦歡送會嗎','理事長任期滿要送感謝狀嗎'])titleNot(q,'任期');
for(const q of ['協會想辦尾牙，經費可以用會費嗎，要不要經過理事會','協會辦春酒可以用會費嗎','會員聚餐的錢可以從會費出嗎','會費可以拿來辦活動嗎','會費能不能用來辦桌'])titleNot(q,'會費、入會費由誰決定');
for(const q of ['會費要不要經過會員大會通過','會費多少由誰決定','入會費誰決定'])titleHas(q,'會費、入會費由誰決定');
for(const q of ['理事長可以帶小孩來開會嗎','理事可以帶孩子來開理事會嗎','監事開會可以帶小朋友去嗎','理事長能不能帶自己的小孩來會場','會員大會理事長可以帶兒童進場嗎'])titleNot(q,'未成年人');
for(const q of ['小孩可以當理事嗎','未成年可以入會嗎','國中生可以入會嗎'])titleHas(q,'未成年人');

/* 7 送禮品給居民 */
for(const q of ['協會經費可以送禮品給居民嗎','協會可以送禮物給長輩嗎','協會發紅包給獨居老人可以嗎','協會買物資送弱勢家庭可以嗎','協會送禮品給社區民眾要注意什麼'])titleNot(q,'交際費');
for(const q of ['協會可以編交際費嗎','婚喪喜慶送禮可以用協會的錢嗎','理事長送花籃可以報公帳嗎'])titleHas(q,'交際費');

/* 8 guard38 */
const kb=stub('社區發展協會理事長的任期，是接著上一屆算，還是重新算？','從當屆第一次理事會起算，不接續前一屆。',{category:'知識庫'});
for(const q of ['社區發展協會的理事長可以同時當工會理事長嗎','協會理事長可以兼任另一個協會的總幹事嗎','理事可以同時當兩個協會的理事長嗎','社區發展協會總幹事可以兼職當公所職員嗎','協會的會計可以兼出納嗎'])
 {const x=g38(q,kb);if(!BLOCK(x))fail(q,'guard38 應擋兼任題配到任期答案')}
for(const q of ['監事可以同時當理事嗎','理事長可以兼總幹事嗎','理事可以兼會計嗎'])
 {const x=g38(q,stub('協會理事與監事不能一人兼任：同時當選須當場擇一','理事、監事不得兼任'));if(x)fail(q,'答案有談兼任，不該擋')}
for(const q of ['理事長退休要送禮物嗎','會員大會要準備伴手禮嗎','改選後要送理事紀念品嗎'])
 {const x=g38(q,stub('協會理事長的任期：跟著理事走','一屆最長四年'));if(!BLOCK(x))fail(q,'guard38 應擋送禮題')}
{const x=g38('協會經費可以送禮品給居民嗎',stub('協會經費可以送禮品或發慰問金給居民：要符合章程宗旨、列入預算並留存憑證','可以'));if(x)fail('協會經費可以送禮品給居民嗎','答案有談禮品，不該擋')}
for(const q of ['協會辦春酒可以用會費嗎','會員聚餐的錢可以從會費出嗎','協會尾牙要開理事會嗎','理監事餐敘費用誰出','協會辦桌請會員可以嗎'])
 {const x=g38(q,stub('會費怎麼收','依章程收取'));if(!BLOCK(x))fail(q,'guard38 應擋尾牙聚餐題')}
{const x=g38('協會可以請志工吃飯嗎聚餐費用怎麼報',stub('協會可以請志工吃飯嗎','志工的餐費可以補助'));if(x)fail('志工聚餐','答案有談餐費，不該擋')}
for(const q of ['理事長可以帶家人來開會嗎','理監事開會可以帶小朋友嗎','會員大會可以帶外勞來嗎','開理事會能帶太太去嗎','理事可以帶朋友參加理事會嗎'])
 {const x=g38(q,stub('監事的職權是什麼','監事可以列席理事會'));if(!BLOCK(x))fail(q,'guard38 應擋帶人進會場題')}
{const x=g38('會員大會可以帶非會員來旁聽嗎',stub('非會員可以參加會員大會嗎：出席大會以審定名冊上的會員為限；是否列席旁聽看協會安排','是否列席旁聽'));if(x)fail('帶非會員旁聽','答案有談旁聽，不該擋')}

if(bad)throw new Error('失敗 '+bad);
console.log('全部通過');

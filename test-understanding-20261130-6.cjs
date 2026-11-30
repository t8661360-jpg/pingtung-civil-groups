/* 理解把關 2026-11-30 第6輪：
   「開會人來不夠」＝出席人數不夠；理事長過世、會務沒人管≠協會停擺；請議員來大會致詞≠議員入會或當理事長；
   監事會召集人領出席費≠監事會由誰召集、≠監事會法定人數；改選當天風雨改期≠申請延長改選、≠天災暫緩改選；
   除名後再入會≠欠會費停權、≠調整會費；把關P：兩種團體並列（同鄉會、宗親會等）；把關Q：商業公會與工業會並列；把關R：來賓致詞 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g15=win.__understandingGuard15;
if(typeof g15!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard15');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary,extra)=>Object.assign({direct:true,category:'人民團體會務說明',title,summary:summary||title,steps:[],notes:[]},extra||{});
const blocked=(q,a)=>{const x=g15(q,a);if(!x)fail(q,'沒有擋下：'+(a&&a.title))};
const passes=(q,a)=>{const x=g15(q,a);if(x)fail(q,'不該擋：'+(a&&a.title)+' → '+x.title)};

/* 1. 開會人來不夠 */
for(const q of ['開會人來不夠怎麼辦啦','理事會來的人太少怎麼辦','會員大會人都沒來夠可以開嗎','開會到的人不夠怎麼辦','會員大會來的人不到一半怎麼辦','開會人數不夠怎麼辦'])titleHas(q,'出席人數沒有過半數就不能開會');
if(/出席人數不夠/.test(N('協會會員人數不夠怎麼辦')))fail('協會會員人數不夠怎麼辦','不該被改寫成出席人數');
/* 2. 理事長過世、沒人管：不是協會停擺 */
for(const q of ['理事長突然過世了，現在協會沒人管','我們理事長車禍死亡，會務沒人管','理事長上個月往生了，協會現在沒人管怎麼辦','會長病逝，協會沒人管','理事長身故後協會沒人管','理事長去世了協會都沒人管'])titleNot(q,'協會很久沒運作');
for(const q of ['我們協會已經三年沒開會了，現在想重新運作','協會好幾年沒人管理事長也過世了','協會停擺很久了怎麼辦'])titleHas(q,'協會很久沒運作');
/* 3. 請議員、里長來致詞：不是入會、不是當理事長 */
for(const q of ['會員大會可以請議員來致詞嗎','會員大會可以邀請鄉長當貴賓嗎','里長可以來我們協會的會員大會致詞嗎','會員大會請立委來剪綵可以嗎','成立大會可以邀請議員當貴賓致詞嗎','會員大會可以請里長上台講話嗎'])titleNot(q,'加入協會當會員|可以當.*理事長或理監事');
titleHas('議員可以加入協會當會員嗎','加入協會當會員');
titleHas('議員可以當協會理事長嗎','可以當協會的理事長或理監事');
titleHas('里長可以兼社區發展協會理事長嗎','可以當社區發展協會的理事長或理監事');
/* 4. 監事會召集人領錢：不是召集、不是法定人數 */
for(const q of ['監事會召集人可以領出席費嗎','常務監事召集監事會可以領車馬費嗎','監事會召集人召開會議有交通費嗎','監事會召集人開會可以領交通費嗎','召集監事會的監事可以領出席費嗎']){titleNot(q,'由監事會召集人召集|法定人數');titleHas(q,'無給職')}
titleHas('監事會由誰召集','由監事會召集人召集');
titleHas('監事會最少幾人','法定人數');
/* 5. 改選當天風雨改期 */
for(const q of ['改選那天下大雨可以延期嗎','選舉當天遇到颱風可以改期嗎','改選當天颱風停班，選舉要順延嗎','改選那天豪雨淹水可以改天嗎','會員大會那天下大雨可以延期嗎','颱風天會員大會可以延期嗎'])titleHas(q,'會議可不可以改期');
titleHas('疫情期間改選可以延後嗎','天災、疫情能不能暫緩改選');
titleNot('改選來不及可以延期嗎','會議可不可以改期');
{const route=require('./activity-flood-safety.js');
 if(route('改選那天豪雨淹水可以改天嗎'))fail('改選那天豪雨淹水可以改天嗎','不該配場所安全（淹水）');
 if(route('會員大會當天淹水可以延期嗎'))fail('會員大會當天淹水可以延期嗎','不該配場所安全（淹水）');
 if(!route('活動現場正在淹水，水一直漲怎麼辦'))fail('活動現場正在淹水，水一直漲怎麼辦','場所安全答案不見了');
 if(!route('活動當天豪雨淹水要不要延期'))fail('活動當天豪雨淹水要不要延期','場所安全答案不見了')}
/* 6. 除名後再入會：不是欠費停權、不是調整會費 */
for(const q of ['會員被除名之後可以再申請入會嗎，但他欠的會費要不要先還','被開除的會員欠會費沒繳，可以重新入會嗎','會員欠會費被除名後還能再加入嗎','除名的會員想復會，之前沒繳的會費怎麼算','被除名的會員可以再加入嗎'])titleHas(q,'被除名的會員可不可以再入會');
titleHas('會費可以調高嗎','會費可以調整');
titleHas('欠會費會被除名嗎','欠會費會被退會或除名嗎');
{const {route}=require('./association-dues-voting-status.js');
 if(route('被開除的會員欠會費沒繳，可以重新入會嗎'))fail('被開除的會員欠會費沒繳，可以重新入會嗎','不該配欠費停權分流');
 if(!route('沒繳會費的人選舉那天可以投票嗎'))fail('沒繳會費的人選舉那天可以投票嗎','欠費停權分流不見了')}
/* 7. 把關P：兩種團體並列 */
const cd=stub('社區發展協會理事、監事的任期由章程訂定，最長不能超過4年',null,{category:'社區發展協會'});
const coop=stub('合作社理監事任期：最長三年',null,{category:'合作社會務說明'});
for(const q of ['社區發展協會和同鄉會的理事任期各是幾年','同鄉會和社區發展協會都要開會員大會嗎','社區發展協會跟校友會的會費各要怎麼訂','社區協會與宗親會的理事長可以連任幾次','社區發展協會、同鄉會的監事各要幾人'])blocked(q,cd);
blocked('合作社跟宗親會的理事任期都是幾年',coop);
passes('社區發展協會的理事任期是幾年',cd);
passes('同鄉會的理事任期幾年',stub('一般協會理監事任期：最長四年'));
passes('社區發展協會和同鄉會可以合辦活動嗎',stub('協會可以和別的團體合辦活動'));
passes('社區發展協會和宗親會可以合併嗎',stub('協會合併或分立'));
/* 8. 把關Q：商業公會與工業會並列 */
const biz=stub('商業同業公會的會員代表：由會員公司、行號指派，每家1至7人',null,{category:'職業團體'});
for(const q of ['商業公會跟工業會的會員代表怎麼產生，可以同一個人嗎','商業同業公會和工業同業公會的會員代表怎麼派','工業會跟商業會的會員代表各幾人','商業公會、工業同業公會的會員代表資格','商業會與工業會的會員代表可以改派嗎'])blocked(q,biz);
passes('商業同業公會的會員代表怎麼產生',biz);
passes('商業同業公會和工業同業公會的理事任期一樣嗎',stub('公會理事長連任以一次為限；理事、監事任期，商業和工業同業公會是三年'));
/* 9. 把關R：來賓致詞 */
const mem=stub('現任議員、民意代表可以加入協會當會員嗎：本站查到的人民團體法沒有限制，入會資格看章程');
for(const q of ['會員大會可以請議員來致詞嗎','成立大會請鄉長當貴賓可以嗎','會員大會請立委來剪綵可以嗎','大會請里長來頒獎可以嗎','會員大會邀請縣長蒞臨可以嗎'])blocked(q,mem);
passes('議員可以加入協會當會員嗎',mem);
passes('里長可以來我們協會的會員大會致詞嗎',stub('來賓單純致詞，不等於協會助選'));
if(bad){console.log('失敗',bad);throw new Error('理解把關 1130 第6輪失敗 '+bad)}
console.log('理解把關 1130 第6輪：全部通過');

/* 理解把關 2026-12-01 第32輪：
   1. 台語「阮欲入協會，毋是屏東人敢會使」「會使入協會無」、「非屏東縣人」「我是高雄人」＝外縣市的人能不能入會（原本難倒小屏）；公會不套用
   2.「會費要漲價…漲了會員不繳怎麼辦」一句兩問＝同時談調整程序和不繳效果的「會費怎麼訂、何時繳、不繳怎麼辦」；不再被理事會決議門檻搶答
   3.「如果理事長不召開會員大會，但是會員想開，可以自己開嗎」guard3 但書拆句後主詞在前一句 → 不再出選單
   4.「合作社想跟協會一起辦活動，經費可以一起用嗎」不配合作社可以辦活動／協會不會變成合作社
   5. guard40：A 協會＋合作社經費混用；B 公共事務檢舉（垃圾、水溝）；C LINE 群組、粉專管理員；D 不動產登記名義 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g40=win.__understandingGuard40,g3=win.__understandingGuard3;
if(typeof g40!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard40');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]},extra||{});
const BLOCK=x=>x&&/您是不是要問|難倒小屏/.test(x.title||'');

/* 1 外縣市入會（台語、某縣市人） */
for(const q of ['阮欲入協會，毋是屏東人敢會使','阮毋是屏東人會使入協會無','阮毋是在地人，敢會使入會','非屏東縣人可以當會員嗎','我是高雄人可以入社團嗎','我們是台南人能不能加入協會','協會會員一定要是屏東人嗎','我們不是本縣的人可以入協會嗎'])titleHas(q,'外縣市或外國籍的人能不能入會');
titleNot('高雄人可以加入屏東的公會嗎','外縣市或外國籍的人能不能入會');
titleHas('我想入協會要怎麼辦','想加入協會');
if(N('協會可以無記名投票嗎')!=='協會可以無記名投票嗎')fail('協會可以無記名投票嗎','句中「無」不該被改寫：'+N('協會可以無記名投票嗎'));

/* 2 會費漲價＋不繳 */
for(const q of ['會費要漲價要大會通過還是理事會通過就好？漲了會員不繳怎麼辦','會費調漲之後有會員不繳怎麼辦','年費漲了沒繳會被除名嗎'])titleHas(q,'不繳');
for(const q of ['會費要漲價要大會通過還是理事會通過就好？漲了會員不繳怎麼辦','會費漲價要大會通過還是理事會？','理事會可以決定漲會費嗎','會費調整理事會通過就可以嗎','會費要漲理事會決議就好嗎'])titleNot(q,'理事會、監事會：過半數出席');
titleHas('會費可以分期嗎','會費要調整、減免或分期');
titleHas('理事會決議要過半數嗎','理事會');

/* 3 但書拆句：會員想開，可以自己開嗎 */
for(const q of ['如果理事長不召開會員大會，但是會員想開，可以自己開嗎','假如理事長一直不開大會，可是會員想要開，能不能自己開','萬一理事長拖著不開會員大會，但是我們會員想開，可以嗎','要是理事長不召集大會，不過會員很多人想開，要怎麼做']){
  const a=A(q);if(!a){fail(q,'規則層沒有答案');continue}
  const x=g3(q,a);if(BLOCK(x))fail(q,'guard3 不該擋：'+a.title);
}

/* 4 合作社＋協會一起辦活動的經費 */
for(const q of ['我們合作社想跟協會一起辦活動，經費可以一起用嗎','合作社和協會合辦活動錢可以混在一起嗎','合作社跟社區發展協會一起辦活動費用怎麼分','協會跟合作社一起辦活動帳要怎麼記','協會和合作社合辦活動，支出要算誰的'])
  {titleNot(q,'合作社可以辦活動');titleNot(q,'協會和合作社是不同的組織');}
titleHas('合作社可以辦活動嗎','合作社可以辦活動');
titleHas('協會可以兼辦合作社嗎','協會和合作社是不同的組織');

/* 5 guard40 */
const BAD=[
 ['我們合作社想跟協會一起辦活動，經費可以一起用嗎',stub('合作社可以辦活動：法定會議之外可以舉行社務活動','合作社可以辦活動。')],
 ['協會跟合作社一起辦活動帳要怎麼記',stub('合作社決算表vs協會6項：不同報表與期限','報表不同。')],
 ['協會和合作社合辦活動，支出要算誰的',stub('合作社名冊','本縣目前共有。',{category:'團體查詢',groups:[{n:'x'}]})],
 ['合作社跟協會共用一個會址房租怎麼分攤',stub('協會租活動場地：先確認契約','租約。')],
 ['社區巷口有人亂丟垃圾要檢舉',stub('社區發展協會名冊','本縣目前共有。',{category:'團體查詢',groups:[{n:'x'}]})],
 ['我們社區的水溝很臭要陳情',stub('協會被檢舉：主管機關會先查證','查證。')],
 ['社區有人亂倒廚餘要去哪裡檢舉',stub('社區發展協會可以做什麼','社區發展。')],
 ['村裡有人燒稻草很臭要投訴',stub('社區發展協會名冊','本縣目前共有。',{category:'團體查詢'})],
 ['改選完新理事長要不要換掉協會的LINE群組管理員',stub('罷免理事長：書面提出','三分之一。')],
 ['協會粉專的帳號密碼要交給新任理事長嗎',stub('新舊任理事長要辦交接：列清冊','接收。')],
 ['理事長卸任了LINE群組誰來管',stub('臉書社團、LINE 群組不算人民團體','要立案。')],
 ['協會的臉書粉專管理員要交接嗎',stub('新舊任理事長要辦交接：列清冊','清冊。')],
 ['協會的房子可以登記在理事長名下嗎',stub('協會可以買房子或土地，但不動產的買賣要經會員大會通過','大會通過。')]
];
for(const [q,a] of BAD){const x=g40(q,a);if(!BLOCK(x))fail(q,'guard40 應擋成選單或固定用語，實際「'+(x&&x.title)+'」')}
const OK=[
 ['協會想買土地，可以登記在協會名下嗎還是要用理事長名字',A('協會想買土地，可以登記在協會名下嗎還是要用理事長名字')],
 ['協會跟合作社可以共用會址嗎',stub('同一門牌，兩個團體分開確認','分開決議、列帳。')],
 ['合作社的結餘可以捐給協會嗎',stub('合作社的結餘能不能捐給協會：可以動用的是公益金','公益金。')],
 ['我家隔壁很吵要找誰檢舉',stub('住家噪音去哪反映？先看是鄰居吵鬧還是施工營業','這不是人民團體櫃檯受理的事項，請洽轄區派出所或環保局。')],
 ['協會被人檢舉了怎麼辦',stub('想檢舉協會：備妥具體事證，向屏東縣政府社會處反映','社會處。')],
 ['協會可以開LINE群組嗎',stub('臉書社團、LINE 群組不算人民團體','要立案。')],
 ['協會粉專的帳號密碼要交給新任理事長嗎',stub('交接：帳號密碼一併移交','帳號、密碼列入移交。')],
 ['協會買房子要大會通過嗎',stub('協會可以買房子或土地，但不動產的買賣要經會員大會通過','大會通過。')]
];
for(const [q,a] of OK){const x=g40(q,a);if(BLOCK(x))fail(q,'guard40 不該擋：'+(a&&a.title))}

if(bad)throw new Error('第32輪理解把關測試失敗 '+bad+' 項');
console.log('test-understanding-20261201-32 通過');

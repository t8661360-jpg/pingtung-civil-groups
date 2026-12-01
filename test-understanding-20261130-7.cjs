/* 理解把關 2026-11-30 第7輪：
   1. 台語「欲換名、愛去佗位辦」＝要改名、要去哪裡辦；「換名冊」不是改名
   2.「要報幾次」不是「要報幾份」；兩件會務問能不能同一次大會一起辦，答案只談一件 → 選單（guard15 Q）
   3. 兩個團體共用會址；後半句「理事長也是同一個人」答案沒談 → 選單（guard15 R）；同一人當兩個團體理事長 ＝ 兼其他團體職務
   4. 合作社「社員」不是合作社理監事；股金和會費放一起比不是問增資
   5. 理事（人）搬家換戶籍、問視訊開會 ≠ 會址搬遷，也不是選舉視訊（「當選理事」是背景）
   6.「錄音可以代替會議紀錄嗎」＝法定要留存的是會議紀錄，不是「開會可以錄音嗎」
   7.「可以發言但不能表決」的「不能」不是「不讓發言」（guard8 D 不誤擋）
   8. 理事長解聘會計、出納、總幹事（含問資遣費）＝解聘要經理事會，不是「要不要請會計」「聘僱員工」「薪水福利怎麼定」 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g16=win.__understandingGuard16,g8=win.__understandingGuard8;
if(typeof g16!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard16');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const guarded=(g,q)=>{const a=A(q);if(!a)return;const x=g(q,a);if(!x)fail(q,'沒有擋下：'+a.title)};
const notGuarded=(g,q)=>{const a=A(q);if(!a)return fail(q,'沒有答案');const x=g(q,a);if(x)fail(q,'不該擋：'+a.title+' → '+x.title)};

/* 1 */
for(const q of ['阮協會欲換名，愛去佗位辦','阮社團想欲換名，愛按怎辦','協會欲換名愛去佗位申請','我們協會想換個名可以嗎','協會可以換名嗎','協會要換名字怎麼辦'])titleHas(q,'改名|名稱可以改');
for(const q of ['協會要換名冊格式可以嗎','會員名冊可以換格式嗎'])titleNot(q,'改名|名稱可以改');
titleHas('阮協會欲改選，愛按怎辦','改選');

/* 2 */
for(const q of ['改章程要報幾次','協會要改章程也要改選，可以同一次大會一起辦嗎，要報幾次'])titleNot(q,'要幾份');
for(const q of ['章程修正要報幾份','修改章程要送幾份給縣府'])titleHas(q,'要幾份');
/* 待確認事項處理 12/02（V-8）：改選＋修改章程同一次大會已有專門答案（pending-1202，兩件都談到），不再出選單；其餘組合仍要擋 */
for(const q of ['預算跟改選可以同一天大會一起辦嗎','補選理事和調整會費可以同一次大會一起討論嗎','協會想改名也想搬會址，可以一併報縣府嗎'])guarded(g16,q);
for(const q of ['協會章程要怎麼修改','改選怎麼辦','協會改名要怎麼辦','會員大會可以跟理事會同一天開嗎'])if(A(q))notGuarded(g16,q);

/* 3 */
for(const q of ['社區發展協會和老人會可以共用會址嗎','老人會跟長青協會可以合用會址嗎','兩個協會可以共用同一個地址嗎','社區發展協會和老人會可以共用同一個會址嗎'])titleHas(q,'同一地址可以設立多個協會|會址可以跟別的協會共用');
for(const q of ['社區發展協會和老人會可以共用同一個會址嗎，理事長也是同一個人','老人會和社區發展協會設在同一個地址，會長都是同一個人有沒有問題','兩個協會共用一個辦公室，理事長也是同一個人，可以嗎'])guarded(g16,q);
for(const q of ['同一個人可以當社區發展協會跟老人會的理事長嗎','同一個人可以同時當老人會和婦女會的會長嗎','一個人可以當社區發展協會和同鄉會的理事長嗎','一個人同時當協會跟宗親會的理事長可以嗎','一個人可以同時當兩個協會的理事長嗎']){titleHas(q,'同時擔任其他團體');notGuarded(g16,q)}

/* 4 */
for(const q of ['合作社的社員可以同時是協會理事嗎，股金跟會費是不是分開算','合作社社員可以同時當協會的監事嗎，股金和會費是不是分開','合作社社員想兼協會理事長可以嗎','我是合作社的社員也是協會理事，可以嗎','合作社的股金跟協會的會費是不是分開算'])titleNot(q,'協會理監事兼合作社理監事|合作社增資');
titleHas('合作社的理事可以同時當協會理事嗎','協會理監事兼合作社理監事');
titleHas('合作社理事長可以同時當社區發展協會的監事嗎，還是要分開','協會理監事兼合作社理監事');
titleHas('合作社股金可以增加嗎','合作社增資');

/* 5 */
for(const q of ['我去年當選理事，今年搬家換了戶籍，想問開理事會可以用視訊嗎','我當選監事後搬家了，開會能不能用視訊','理事長搬家了戶籍遷走，理事會可以遠距開嗎','監事搬家換戶籍了，監事會可以視訊出席嗎','我是理事，最近搬家到外縣市，理事會可以用線上參加嗎','理事搬家要不要先跟理事會報告'])titleNot(q,'搬家要不要先開理事會|選舉、補選、罷免不能用視訊|理事長要不要住在本縣');
titleHas('我去年當選理事，今年搬家換了戶籍，想問開理事會可以用視訊嗎','視訊開會');
for(const q of ['協會要搬家要先開理事會嗎','我們要搬家，要先開理事會嗎','辦公室搬家要理事會決議還是大會'])titleHas(q,'搬家要不要先開理事會');
for(const q of ['選理事長可以用視訊嗎','當選理事後可以用視訊投票選理事長嗎'])titleHas(q,'選舉、補選、罷免不能用視訊');

/* 6 */
for(const q of ['理事會的會議紀錄可以用錄音代替嗎','會議紀錄可以用錄音檔取代嗎','大會有錄音就不用寫會議紀錄了嗎','理事會錄影可以當作會議紀錄嗎','有錄音算不算會議紀錄','開會錄音可以替代書面紀錄嗎'])titleHas(q,'法定要留存的是會議紀錄');
for(const q of ['開會可以錄音嗎','理事會可以錄影嗎'])titleHas(q,'開會可以錄音、錄影嗎');
titleHas('會議錄音要保存多久','錄音、錄影要不要保存');

/* 7 */
for(const q of ['監事可以列席理事會嗎，可以發言但不能表決對嗎','監事可以去理事會旁聽發言嗎，不能表決吧','監事參加理事會可以講話但沒有表決權對不對']){titleHas(q,'監事在理事會有沒有投票權');notGuarded(g8,q)}
{const st={direct:true,category:'人民團體會務說明',title:'會員大會怎麼開',summary:'會員大會每年召開一次。',steps:[],notes:[]};
 for(const q of ['會員大會主席可以不讓會員發言嗎','理事會主席不准理事講話可以嗎','主席可以打斷會員發言嗎'])if(!g8(q,st))fail(q,'guard8 D 應維持擋下');}

/* 8 */
for(const q of ['理事長可以開除總幹事嗎要不要給資遣費','理事長可以解僱出納嗎','理事長想開除幹事，要付資遣費嗎','理事長能不能自己炒掉員工','理事長可以開除員工嗎'])titleHas(q,'解聘都要經理事會通過');
titleHas('會長可以直接解聘會計嗎要給資遣費嗎','解聘都要經理事會通過');
titleHas('協會可以僱員工嗎','聘僱員工');
titleHas('理事長可以自己決定員工的資遣費嗎','薪水、福利、資遣');
titleNot('協會一定要請會計嗎','解聘');

if(bad)throw new Error('test-understanding-20261130-7 失敗 '+bad+' 項');
console.log('test-understanding-20261130-7 OK');

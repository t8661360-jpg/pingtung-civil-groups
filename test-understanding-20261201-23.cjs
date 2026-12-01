/* 理解把關 2026-12-01 第23輪：
   1. 退會問「要怎麼跟協會講／跟誰講／怎麼提」也是問退會手續（原本「想退出協會，要怎麼跟協會講」被答成難倒小屏）
   2. 台語「（攏）無人欲做理事長」＝（都）沒人要當理事長
   3. 「理事會多久開一次，監事會也要一起開嗎」主要問開會頻率，不答「可以開聯席會議」
   4. 改選、選舉、投票時能不能錄影拍照，不配「活動拍照要經過同意（個資）」
   5. 「會員大會可以帶小孩進場嗎」不是問未成年人能不能入會
   6. guard6：沒答到的那半是「要準備哪些文件」，而答案本身就在列文件 → 不說沒有把握
   7. guard31：只問「要準備哪些文件」沒說哪件事，或配到的「○○要準備哪些文件」主題對不上 → 選單
   8. 「要準備哪些文件才能申請補助」不配「補助款可以用在哪些項目」 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'},{title:'會費怎麼收'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g31=win.__understandingGuard31,g6=win.__understandingGuard6;
if(typeof g31!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard31');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};

/* 1 退會 */
for(const q of ['想退出協會，要怎麼跟協會講','退會要怎麼提','想退會怎麼申請','我不想當會員了要怎麼跟協會說','退出協會要怎麼講','我想退會要怎麼處理'])titleHas(q,'會員想退會');
for(const q of ['我要退會要跟誰講','退出社團要向誰提出'])titleHas(q,'退會');
titleNot('合作社社員想退社要怎麼跟合作社講','會員想退會');

/* 2 台語：無人欲做 */
for(const q of ['攏無人欲做理事長欲按怎','無人欲接理事長欲按怎','都無人要當理事長怎麼辦','無人欲做理事長欲按怎','攏無人欲做理事長','無人願意當理事長怎麼辦'])titleHas(q,'沒人當理事長');
if(N('攏無人欲做理事長')!=='都沒人要當理事長')fail('攏無人欲做理事長','正規化結果是「'+N('攏無人欲做理事長')+'」');
titleNot('理事長忘了改選怎麼辦','沒人當理事長');

/* 3 開會頻率＋一起開 */
for(const q of ['理事會多久開一次，監事會也要一起開嗎','理事會多久開一次，監事會要一起開嗎','理事會一年開幾次，監事會也一起開嗎','監事會多久開一次，要跟理事會一起開嗎','理事會多常開一次，可以跟監事會一起開嗎'])
 titleNot(q,'^理事會和監事會可以一起開聯席會議');
for(const q of ['理事會和監事會可以一起開嗎','理監事會可以合開嗎','理事會監事會可以一起開聯席會嗎'])titleHas(q,'可以一起開聯席會議');
titleHas('理事會多久開一次','每六個月至少一次');

/* 4 改選錄影 */
for(const q of ['改選時可以錄影嗎','選舉的時候可以錄影嗎','投票可以拍照嗎','開票過程可以直播嗎','改選可以全程錄影存證嗎','選舉可以拍照上傳嗎'])titleNot(q,'協會活動拍照、錄影要經過同意');
for(const q of ['活動可以拍照上傳臉書嗎','活動拍照要經過同意嗎','辦活動拍的照片可以放臉書嗎'])titleHas(q,'協會活動拍照、錄影要經過同意');
titleHas('會員大會可以錄音嗎','開會可以錄音、錄影嗎');

/* 5 帶小孩進場 */
for(const q of ['會員大會可以帶小孩進場嗎','會員大會可以帶小孩嗎','開會可以帶孩子一起來嗎','小孩可以進會場旁聽嗎','會員大會可以帶小朋友去嗎','開會員大會可以攜帶兒童入場嗎'])
 {titleNot(q,'未成年人可不可以入會');titleNot(q,'未滿18歲可以加入協會')}
for(const q of ['未成年可以入會嗎','小孩可以當會員嗎','小朋友可以入會嗎','未成年可以當理事嗎','我可以帶小孩入會嗎'])titleHas(q,'未成年人可不可以入會|未滿18歲');

/* 6 guard6：文件那一半其實已經答了 */
{const pre=/這一部分小屏沒有把握/;
 for(const q of ['協會可以申請補助嗎，要準備哪些文件','可以申請補助嗎，要檢附哪些文件','社區可以申請補助嗎，要附什麼資料']){const a=A(q);if(!a||!/申請縣府補助要準備/.test(a.title))fail(q,'應答申請補助要準備的文件，實際「'+(a&&a.title)+'」');else{const g=g6(q,a);if(g&&pre.test(g.summary))fail(q,'答案已列出文件，不該說這一部分沒有把握')}}
 {const q='協會可以解散嗎，要準備哪些文件',a=A(q);if(a&&/要送縣府的文件/.test(a.title)){const g=g6(q,a);if(g&&pre.test(g.summary))fail(q,'答案已列出文件，不該說這一部分沒有把握')}}
 {const q='協會可以改名嗎，要準備哪些文件',a=A(q);const g=a&&g6(q,a);if(a&&/協會改名/.test(a.title)&&!(g&&pre.test(g.summary)))fail(q,'改名答案沒列文件，應維持開頭說明')}}

/* 7 guard31 */
const kbGrant={title:'申請補助，要準備哪些文件？',category:'補助經費：計畫文件',summary:'一般可以先準備：申請函、活動計畫書、經費概算、團體的立案證明和聯絡資料。'};
const kbCorp={title:'辦社團法人登記要準備哪些文件？',category:'一般協會法人登記',summary:'一般要準備：法人登記聲請書、立案證書影本、章程、會員大會紀錄。'};
const kbRecall={title:'罷免書要寫什麼？要準備哪些證據？',category:'一般罷免',summary:'罷免書要列出：團體名稱、被罷免人的姓名和職務。'};
const isMenu=g=>g&&/您是不是要問/.test(g.title);
for(const [q,a] of [['辦活動要準備哪些文件',kbGrant],['核銷要準備哪些文件',kbGrant],['協會可以辦活動嗎，要準備哪些文件',kbCorp],['要準備什麼資料',kbCorp],['開會要準備哪些文件',kbCorp],['要準備什麼資料',kbRecall],['要準備哪些文件',kbGrant],['要帶什麼文件',{title:'怎麼罷免理事長或常務監事',category:'會務辦理',summary:'罷免要連署。'}],['需要什麼文件',kbCorp]])
 if(!isMenu(g31(q,a)))fail(q,'配到「'+a.title+'」應改出選單');
for(const [q,a] of [['申請補助要準備哪些文件',kbGrant],['補助案要附哪些資料',kbGrant],['辦法人登記要準備哪些文件',kbCorp],['去法院登記要帶什麼資料',kbCorp],['罷免書要寫什麼',kbRecall],['罷免要準備哪些證據',kbRecall],['補助怎麼申請',kbGrant],['改選要準備哪些文件',{direct:true,title:'改選前要先做的事：理事會審定名冊',category:'選舉與改選',summary:'x'}],['改選完要送哪些資料',{title:'一般協會改選：要準備哪些文件',category:'人民團體會務說明',summary:'應備文件'}]])
 if(g31(q,a))fail(q,'配到「'+a.title+'」不該被 guard31 擋下');

/* 8 補助文件 vs 補助項目 */
for(const q of ['要準備哪些文件才能申請補助','要檢附什麼資料才可以申請補助'])titleNot(q,'補助款可以用在哪些項目');
for(const q of ['補助款可以用在哪些項目','補助可以買什麼','補助款哪些可以報'])titleHas(q,'補助款可以用在哪些項目');

if(bad)throw new Error('test-understanding-20261201-23 有 '+bad+' 題沒過');
console.log('test-understanding-20261201-23 全部通過');

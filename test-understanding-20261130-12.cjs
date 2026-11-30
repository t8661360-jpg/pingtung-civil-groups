/* 理解把關 2026-11-30 第12輪：
   1. 理事長、理事、監事的「職務加給、主管加給、薪俸」＝問能不能領薪水（無給職）；總幹事的加給＝員工薪水，不是「總幹事負責什麼事」
   2.「捐款人、捐贈人」「協會的捐款沒用完」不是協會對外捐款
   3.「協會的錢可以捐給學校嗎」是對外捐款，不是借場地
   4.「關懷據點、共餐據點」不是設分會（association-branch-formation.js 不接）
   5.「改選完要通知銀行／國稅局嗎」不是寄開會通知（question-understanding.js）
   6. answer-guard.js guard20：W 個人勞保給付→固定用語；X 問顏色等細節答案沒提→選單；Z 書面／傳閱表決答案沒提→選單；
      N 改選後要不要通知銀行、國稅局，答案沒談→選單；Y「補助找誰申請」沒答到→明講沒把握；V「要跟捐款人講嗎」沒答到→明講沒把握 */
const r=require('./round-fixes.js');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};

/* 1 */
for(const q of ['理事長的職務加給可以領多少','理事長有主管加給嗎','監事的職務加給一個月多少','理事可以領薪俸嗎','理事長每月的加給要怎麼編','常務理事可以領月俸嗎'])titleHas(q,'無給職');
for(const q of ['總幹事的職務加給可以領多少','幹事有主管加給嗎可以領多少','秘書的加給標準是多少','會務人員的職務加給怎麼算','總幹事的薪俸上限是多少']){titleNot(q,'總幹事負責什麼事');titleHas(q,'員工薪水要給多少')}
titleHas('總幹事的職務是什麼','總幹事負責什麼事');
titleHas('總幹事要做什麼','總幹事負責什麼事');

/* 2 */
for(const q of ['協會要跟捐款人講嗎','協會要通知捐款人錢用在哪裡嗎','協會要不要跟捐贈人報告錢怎麼用','捐款者要求協會說明款項用途','協會的捐款沒用完可以留到明年嗎','協會收到的善款有剩下可以留到明年嗎'])titleNot(q,'對外捐款|對外捐贈');
titleHas('協會可以捐款給別的協會嗎','對外捐款');
titleHas('協會可以把錢捐給育幼院嗎','對外捐款');

/* 3 */
for(const q of ['協會的錢可以捐給學校嗎','我們協會想捐款給學校可以嗎','協會可以捐贈物資給學校嗎','協會想捐錢給公園認養可以嗎','協會的錢可以捐給學校嗎，要跟縣府報備嗎'])titleNot(q,'借場地');
titleHas('協會辦活動可以跟學校借場地嗎','借場地');

/* 4 */
{const m=require('./association-branch-formation.js');const f=m.route||m.answer||m.default||(typeof m==='function'?m:null);
 if(!f)fail('association-branch-formation','找不到 route');
 else{
  for(const q of ['協會想辦關懷據點，補助去哪裡申請，志工要不要保險','協會想辦社區照顧關懷據點要怎麼申請','社區發展協會想設共餐據點可以嗎','協會想成立長照據點要找誰','我們想辦巷弄長照站要準備什麼','協會想設關懷據點要經大會通過嗎']){let x=null;try{x=f(q)}catch(e){}if(x&&/分會|分級|分立/.test(x.title||''))fail(q,'關懷據點不是設分會')}
  {let x=null;try{x=f('協會想在外縣市設分會可以嗎')}catch(e){}if(!x)fail('協會想在外縣市設分會可以嗎','分會題仍應由分會模組回答')}
 }}

/* 5 */
{const u=require('./question-understanding.js');
 for(const q of ['理事長改選完要通知銀行嗎','改選後要通知國稅局嗎','協會改選要通知法院嗎','改選完銀行那邊要通知嗎','理事長換人改選後要不要通知郵局','改選後國稅局要通知嗎']){const s=u.understand(q);if(s.focus==='notice')fail(q,'通知外部單位不是開會通知')}
 for(const q of ['改選要幾天前通知會員','理事會開會通知要幾天前寄','會員大會通知要多久前寄發']){const s=u.understand(q);if(s.focus!=='notice')fail(q,'開會通知題應維持 notice，實際 '+s.focus)}
}

/* 6：answer-guard.js guard20 */
{global.window={};try{require('./answer-guard.js')}catch(e){}
 const g=global.window.__understandingGuard20;
 if(typeof g!=='function')fail('guard20','answer-guard.js 沒有匯出 __understandingGuard20');
 else{
  const run=(q,a)=>{try{return g(q,a)}catch(e){fail(q,'guard20 例外 '+e.message);return null}};
  const blocked=x=>x&&/您是不是要問|難倒小屏/.test(x.title);
  const noted=x=>x&&/這一部分小屏沒有把握/.test(x.summary||'');
  const emp={title:'員工超過65歲，或已經領了老年給付，就不用保了嗎？',summary:'不能一概而論，請向勞保局確認。',category:'聘僱勞健保志工'};
  for(const q of ['勞保老年給付怎麼算','勞保失能給付怎麼算','勞退退休金怎麼請領','我退休了勞保年金幾歲可以領','國保老年年金可以領多少','勞工保險老年年金試算'])if(!blocked(run(q,emp)))fail(q,'個人勞保給付應出固定用語');
  for(const q of ['協會員工的勞保老年給付怎麼算','協會的總幹事滿65歲還要保勞保嗎','員工已領勞保老年給付協會還要幫他保嗎'])if(run(q,emp))fail(q,'協會員工的題目不該被擋');
  const ballot={title:'選票怎麼做：要寫團體名稱、屆次、職稱和年月日，並從三種格式擇一',summary:'選票可以用紙本或電子，上面要載明團體名稱、選舉屆次、職稱及年月日。',category:'選舉與改選'};
  for(const q of ['改選的選票要用什麼顏色的紙印','選票可以用彩色的嗎','理事和監事的選票要用不同顏色嗎','選票要印什麼顏色','選票上的字體有規定嗎','選票要用多厚的紙'])if(!blocked(run(q,ballot)))fail(q,'答案沒談到這個細節，應出選單');
  for(const q of ['選票要怎麼印','選票要寫什麼內容','選票格式有幾種'])if(run(q,ballot))fail(q,'不該被擋');
  const card={title:'會員證：法規沒有規定一定要發，由協會依章程自己決定',summary:'法規沒有規定。',category:'人民團體會務說明'};
  if(run('會員證要用什麼顏色',card))fail('會員證要用什麼顏色','答案已說由協會自己決定，不該擋');
  const veto={title:'監事不能直接推翻理事會決議，但可以提出糾正意見，理事會不處理可報大會',summary:'監事可以監察。',category:'理事長與理監事'};
  for(const q of ['監事會可以書面審查嗎，要是有監事反對有效嗎','監事會可以用傳閱的方式審核決算嗎','理監事會議可以用LINE群組表決嗎','理事會可以用通訊表決嗎','監事會能不能用書面決議','理事會可以傳閱同意就算開會嗎'])if(!blocked(run(q,veto)))fail(q,'答案沒談書面／通訊方式，應出選單');
  const vote={title:'會議表決：可以視訊開會（章程要先訂明），法規沒有寫可用通訊或群組取代開會',summary:'法規沒有規定可以用傳真、Line 群組或書面簽名同意來取代開會表決。',category:'會議召集'};
  for(const q of ['理事會可以用書面表決嗎','理事會可以用書面表決嗎，如果有理事反對可以嗎','理監事會議可以用LINE群組表決嗎'])if(blocked(run(q,vote)))fail(q,'答案已談到書面／群組，不該擋');
  const notice={title:'會員大會：原則上十五日前通知',summary:'一般人民團體召開會員大會，應在十五日前通知各會員。',category:'人民團體會務說明'};
  const tax={title:'協會被國稅局查帳或通知調查：稅捐稽徵機關有權調查，協會要配合提示帳簿和憑證',summary:'國稅局有權調查。',category:'稅務'};
  for(const q of ['理事長改選完要通知銀行嗎','改選完銀行那邊要通知嗎','理事長換人要不要通知郵局','新任理事長上任要通知法院嗎','改選後要告知銀行嗎'])if(!blocked(run(q,notice)))fail(q,'答案沒談到那個單位，應出選單');
  for(const q of ['改選後要通知國稅局嗎','理事長換人要不要通知國稅局'])if(!blocked(run(q,tax)))fail(q,'答案沒談變更，應出選單');
  const bank={title:'要。改選後提用存款要由新的負責人蓋章，銀行印鑑要辦變更，手續請向往來銀行確認',summary:'改選後銀行印鑑要辦變更。',category:'人民團體財務'};
  if(run('理事長改選完要通知銀行嗎',bank))fail('理事長改選完要通知銀行嗎','答案已談到銀行變更，不該擋');
  if(run('改選要幾天前通知會員',notice))fail('改選要幾天前通知會員','不該被擋');
  const ins={title:'志工意外事故保險：投保責任與保費來源分開',summary:'志工意外事故保險由志願服務運用單位辦理，不等於協會只能用自有經費。可否用屏東縣補助，要看這個案子核定的用途和金額。',category:'志願服務｜人員保障與屏東補助'};
  for(const q of ['社區發展協會要辦老人共餐，補助找誰申請，志工要保險嗎','協會要辦課後班，補助去哪裡申請，志工要不要保險','我們要辦淨灘，補助向誰申請？志工要保險嗎','協會辦關懷活動補助跟誰申請，志工需要保險嗎','志工要保險嗎，活動補助找誰申請'])if(!noted(run(q,ins)))fail(q,'補助找誰申請沒答到，應明講沒有把握');
  for(const q of ['協會辦活動志工保險費可以用縣府補助嗎','社區發展協會的志工要保險嗎，保費可以申請補助嗎','志工要保險嗎'])if(run(q,ins))fail(q,'不該被改動');
  const ear={title:'捐款人指定用途：一般協會法規沒有規定；勸募團體要依指定用途使用，勸募所得不能移作他用',summary:'本站查不到明文，建議收款前把用途寫在書面，並依約定使用。',category:'公益勸募'};
  for(const q of ['協會收到一筆指定用途的捐款，沒用完可以挪去辦別的活動嗎，要跟捐款人講嗎','指定用途的捐款可以改用途嗎，要跟捐款人說嗎','專款沒用完可以挪用嗎？要先告訴捐款人嗎','指定捐款可以移作他用嗎，需要跟捐贈人講一聲嗎','捐款用途可以改嗎，要不要通知捐款人'])if(!noted(run(q,ear)))fail(q,'「要跟捐款人講嗎」沒答到，應明講沒有把握');
  if(run('指定用途的捐款可以改用途嗎',ear))fail('指定用途的捐款可以改用途嗎','不該被改動');
 }}

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261130-12 失敗 '+bad)}
console.log('test-understanding-20261130-12 全部通過');

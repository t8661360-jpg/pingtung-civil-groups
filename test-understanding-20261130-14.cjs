/* 理解把關 2026-11-30 第14輪：
   1.「我們會沒有在運作很多年了…想重新開始」＝協會很久沒運作想恢復運作（原本難倒小屏）
   2. 錯字：財務抱表＝報表、蓋張＝蓋章、印張＝印章、立按＝立案、捕助＝補助（原本難倒小屏）
   3.「理事長的印章不見了」是東西不見，不是理事長失聯
   4.「開大會人都叫不來／會員都不來…怎麼辦」＝大會出席人數不足，不配「會員一定要親自到場嗎」「會員失聯」
   5.「補發立案證書費用多少」不配「成立協會要多少錢」
   6. 一句兩問：只有一半單獨答得出來、整句配到的是另一半 → 兩半分開回答（compound）
   7. guard22：公司行號自己的登記解散（固定用語）、翻譯或外文書寫（固定用語）、問費用而答案沒談錢、東西不見而答案沒談遺失（選單） */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'},{title:'協會怎麼解散'},{title:'會議紀錄有哪些？怎麼寫'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g22=win.__understandingGuard22,compound=win.__compound;
if(typeof g22!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard22');
if(typeof compound!=='function')throw new Error('answer-guard.js 沒有匯出 __compound');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary,extra)=>Object.assign({direct:true,category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]},extra||{});
const isMenu=x=>x&&/您是不是要問/.test(x.title||'');
const isFixed=x=>x&&/難倒小屏/.test(x.title||'');

/* 1 很久沒運作想重新開始 */
for(const q of ['我們會沒有在運作很多年了，現在想重新開始要怎麼弄','阮會已經沒有在運作好幾年，想重新弄起來','協會都沒有在運作了，打算重新開始','本會沒有在動很久了，要重新整頓要找誰','我們協會沒再運作三年了想重新來過','協會沒有在活動很多年，想重新出發怎麼辦'])
 titleHas(q,'協會很久沒運作');
titleNot('合作社沒有在運作了想重新開始','協會很久沒運作');

/* 2 錯字 */
titleHas('財務抱表要給誰蓋張','財務報表要由誰蓋章');
titleHas('收支報表要蓋張嗎','財務報表要由誰蓋章');
titleHas('協會印張要刻多大','圖記');
titleHas('立按證書不見了','立案證書遺失');
titleHas('捕助款可以買電腦嗎','補助可以買設備');
if(N('財務抱表要送縣府嗎')!=='財務報表要送縣府嗎')fail('財務抱表要送縣府嗎','錯字沒有改成報表：'+N('財務抱表要送縣府嗎'));
if(/印章/.test(N('收據一本有幾張')))fail('收據一本有幾張','不該被改寫');

/* 3 東西不見，不是理事長失聯 */
for(const q of ['理事長的印章不見了','理事長印張不見了','理事長的圖記找不到','理事長說印章弄丟了怎麼辦','理事長的印章也不見了'])titleNot(q,'理事長失聯');
titleHas('理事長的印章不見了','圖記遺失');
for(const q of ['理事長不見了','理事長找不到人','理事長帶著存摺失聯','理事長失聯了怎麼辦'])titleHas(q,'理事長失聯');
titleNot('理事長把印章帶走人不見了','圖記遺失');

/* 4 大會叫不到人 */
for(const q of ['開大會人都叫不來，一直湊不到人數，怎辦','會員都叫不來大會開不成','開會員大會找不到人來，人數不夠怎麼辦','會員大會會員都不來怎麼辦','大會沒人要來怎麼辦','大會人一直湊不到要怎麼辦'])
 {const a=A(q);if(!a||!/出席人數(沒有過半|不夠)/.test(a.title))fail(q,'應答大會出席人數不足，實際「'+(a&&a.title)+'」')}
titleHas('會員可以不來開大會嗎','會員一定要親自到場');
titleHas('會員大會一定要親自出席嗎','會員一定要親自到場');
titleNot('會員大會會員不來可以罰錢嗎','出席人數沒有過半');
titleNot('理事會理事都不來怎麼辦','出席人數沒有過半');

/* 5 補發立案證書的費用不是成立協會的費用 */
for(const q of ['補發立案證書費用多少','立案證書遺失補發要多少錢','換發立案證書要收費嗎','立案證書不見了補發要花多少','理事長變更換發立案證書要繳多少錢'])titleNot(q,'成立協會要多少錢');
for(const q of ['成立協會要花多少錢','申請立案要繳多少錢','籌組協會有規費嗎'])titleHas(q,'成立協會要多少錢');

/* 6 一句兩問：整句只配到後半 → 兩半分開回答 */
for(const q of ['協會可以開公司嗎，賺的錢可以分紅給理事嗎','協會可以開公司嗎，結餘可以發獎金給理事嗎']){
 const a=A(q);if(!a||!/結餘/.test(a.title)){fail(q,'前提變了：整句應先配到結餘那一則，實際「'+(a&&a.title)+'」');continue}
 const c=compound(q,a);if(!c||!/兩件事/.test(c.title)||!/開公司/.test(c.summary)||!/無給職/.test(c.summary))fail(q,'compound 應分開回答兩件事，實際「'+(c&&c.title)+'」');}
{const q='大會手冊要提前幾天寄，可以用email寄嗎',a=A(q);const c=a&&compound(q,a);
 if(!c||!/兩件事/.test(c.title)||!/開會通知的方式/.test(c.summary))fail(q,'compound 應補上開會通知的方式，實際「'+(c&&c.title)+'」');}
for(const q of ['協會可以開公司嗎','協會賺的錢可以分紅給理事嗎','開會通知可以用line嗎','大會手冊要提前幾天寄']){const a=A(q);if(a&&compound(q,a))fail(q,'單一問題不該被拆');}

/* 7 guard22 */
{const kb=stub('協會怎麼解散','解散可以分成三塊：開會、做報表、報縣府。',{direct:false,steps:['寄開會通知','大會討論','函報縣府']});
 for(const q of ['公司要怎麼辦解散登記','公司怎麼解散','有限公司解散要去哪裡辦','我的公司要辦歇業','行號負責人變更要去哪裡登記','我開的工廠要辦設立登記','公司登記地址變更怎麼辦'])if(!isFixed(g22(q,kb)))fail(q,'guard22 B 應出固定用語');
 for(const q of ['公司可以加入商業同業公會嗎','公司捐款給協會要注意什麼','公司行號可以當協會的團體會員嗎','公司變更負責人公會要通知嗎','協會可以開公司嗎','協會怎麼解散','合作社解散登記怎麼辦'])if(g22(q,kb))fail(q,'guard22 B 不該擋');
 const rec=stub('會議紀錄有哪些？怎麼寫','協會常用的會議紀錄有：會員大會紀錄、理監事聯席會議紀錄。');
 for(const q of ['幫我把會議紀錄翻成英文','會議紀錄可以用英文寫嗎','幫我翻譯會議紀錄','章程可以翻譯成英文嗎','幫我把章程翻成日文','會議紀錄可以用越南文寫嗎','立案證書有英文版嗎'])if(!isFixed(g22(q,rec)))fail(q,'guard22 C 應出固定用語');
 const en=stub('協會名稱可以用英文嗎：立案審查的是中文名稱，英文名稱可以另外加註','立案登記的名稱是中文名稱；英文名稱可以另外加註使用。');
 if(g22('協會名稱可以用英文嗎',en))fail('協會名稱可以用英文嗎','答案有談英文，不該擋');
 if(g22('會議紀錄怎麼寫',rec))fail('會議紀錄怎麼寫','不該擋');
 const legal=stub('協會可以登記為社團法人：先經縣府核准立案，再向法院聲請登記','可以。協會先經主管機關核准立案，再向地方法院登記處聲請社團法人登記。');
 for(const q of ['法人登記要花多少錢','法人登記規費是多少','辦法人登記費用多少','申請法人登記要繳多少錢','補發立案證書費用多少']){const x=g22(q,legal);if(!isMenu(x)&&!isFixed(x))fail(q,'guard22 D 單問費用、答案沒談錢，應出選單');}
 {const x=g22('想辦法人登記，要去法院還是縣政府，要花多少錢',legal);if(!x||!/要花多少錢/.test(x.summary)||!/可以。協會先經/.test(x.summary))fail('法人登記＋多少錢','guard22 D 應保留原答案並註明費用沒有把握');}
 const cost=stub('成立協會要多少錢：法律沒有規定資本額，主要是籌備過程的實際開銷','法律沒有規定資本額，也沒有收立案規費。');
 if(g22('成立協會要花多少錢',cost))fail('成立協會要花多少錢','答案有談錢，不該擋');
 if(g22('法人登記怎麼辦',legal))fail('法人登記怎麼辦','沒問費用，不該擋');
 const bank=stub('協會怎麼開銀行帳戶','協會的錢一定要用協會名義的帳戶來管理。');
 for(const q of ['協會存摺不見了怎麼辦','理事長說存摺不見了怎麼辦','帳冊弄丟了怎麼辦','協會的帳簿被偷了','會員名冊找不到怎麼辦','收據弄丟了']){const x=g22(q,bank);if(!isMenu(x)&&!isFixed(x))fail(q,'guard22 E 應出選單');}
 const seal=stub('圖記遺失、損壞或要換新：法規沒有補發制度，自己重刻再把新印模送縣府備查','圖記遺失要自己重刻。');
 if(g22('圖記不見了',seal))fail('圖記不見了','答案有談遺失，不該擋');
 const keep=stub('協會印章由誰保管：法規沒有指定，由章程或理事會決定','法規沒有指定保管人。');
 if(g22('理事長把印章帶走人不見了',keep))fail('理事長把印章帶走人不見了','不該擋');
 if(g22('協會怎麼開銀行帳戶',bank))fail('協會怎麼開銀行帳戶','不該擋');}

if(bad)throw new Error('test-understanding-20261130-14 失敗 '+bad+' 筆');
console.log('ok');

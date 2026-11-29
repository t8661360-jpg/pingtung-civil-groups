(function(root){
'use strict';
const law=(n,title)=>({title:'勞動基準法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0030001&flno='+n});
const refs=[law(2,'勞動契約與工資'),law(22,'工資全額給付'),law(24,'延長及休息日工資'),law(26,'不得預扣違約金'),law(30,'出勤紀錄'),law('32-1','補休與未休完工資'),law(35,'休息時間'),law(36,'例假與休息日'),
{title:'勞動部：雇主強制的業務相關訓練',source:'https://www.mol.gov.tw/1607/28690/2282/2284/2292/7234/?cprint=pt'},
{title:'勞動部：在工作場所外出勤的紀錄與認定',source:'https://laws.mol.gov.tw/FLAW/FLAWDAT0202.aspx?id=FL076813'},
{title:'勞動部：待命、休息與工作時間',source:'https://www.mol.gov.tw/1607/28162/28166/28218/28226/30382/?cprint=pt'},
{title:'勞動部：勞動權益申訴',source:'https://www.mol.gov.tw/1607/28690/89680/'},
{title:'勞保局：勞工職業災害保險加保',source:'https://www.bli.gov.tw/0106611.html'}];
const opts={required:'雇主要求留下或參加訓練',free:'可自己決定是否當志工',remote:'下班後在家被要求待命'};
function answer(q,prior){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>900||/^(?:換題|換一題|換個問題|另問|新題)/.test(s))return null;
 if(/現在.{0,10}(?:失去意識|沒有呼吸|叫不醒|大量出血|觸電|倒地|車禍)|119|CPR/.test(s))return null;
 const pick=s.match(/;櫃檯工時確認:(required|free|remote)$/)?.[1];
 const labor=/員工|受僱|僱用|雇主|勞工|扣薪|扣工資|約聘|兼職|計時人員/.test(s);
 const group=/協會|社團法人|人民團體|社區|合作社|非營利|公會|理事長/.test(s);
 const hours=/工時|加班|補休|出勤|下班|下工|待命|打卡|扣薪|扣工資|休息時間/.test(s);
 const issue=/志工|無薪|教育訓練|強制訓練|待命|留下|留一.{0,5}鐘|留一小時|週六|周六|禮拜六|星期六|提前到|提早到/.test(s);
 const index=/可以先選|先給選項|分不清|不確定算|不知道算|不知道是哪種/.test(s)&&/志工|無薪|訓練|待命/.test(s)&&hours;
 const genuine=/自願|自行報名|自由(?:參加|離開)|想來就來/.test(s)&&!/不是志工自行|被要求|雇主要求|強制|扣薪|非自願/.test(s);
 const control=/理事長.{0,8}(?:叫|要求|命令)|雇主.{0,8}(?:叫|要求|命令)|被叫|被迫|被要求|強制|不去會.{0,4}扣|不得離開|不能離開|要求即時|指定待命/.test(s);
 const follow=!!prior&&/^(?:那|所以|更正|補充|不是|對了|假如|如果|可是)/.test(s)&&hours&&/雇主|志工|訓練|補休|待命|打卡|出勤|休息|扣薪/.test(s);
 if(!pick&&!index&&!(group&&labor&&hours&&issue)&&!follow)return null;
 if(!pick&&!index&&genuine&&!labor&&!follow)return null;
 const coop=/勞動合作社/.test(s)?true:/不是合作社/.test(s)?false:!!(follow&&prior.coop);
 const remote=/遠端|居家|在家|工作群|群組|公務電話/.test(s);
 const kind=pick||(index?'index':genuine?'free':control?'required':remote&&/待命|電話/.test(s)?'remote':'facts');
 const summaries={
 index:'不能只看叫「志工」還是「值班」。先看您是否為受僱人員、那段時間能不能自己決定參加或離開。以下可先選最接近的情況。',
 free:'真的可以自行決定參加與離開、沒有被安排執行員工工作，與雇主要求無薪留下不同。若實際上仍要服從指示或不去會被扣薪，不能只用「志工」名稱排除工時。',
 remote:'下班後接到訊息，不等於整晚都算工時。把實際處理公務和受指示、不能自由運用時間的待命分開，記下時間與限制，再核對要補登哪些工時。',
 required:'如果您本來就是受僱人員，雇主要求留下工作、受指揮待命或參加與工作相關的強制訓練，原則上要列工作時間，不能改叫「無薪志工」就不算。',
 facts:'先看實際工作：誰要求到場、是否要聽指揮、有沒有支薪、能否自行離開。受僱後按雇主要求工作或在受拘束下等待的時間，要和自願服務分開。'};
 const titles={index:'下班後幫忙：先分雇主交辦、自願服務與遠端待命',free:'確實自願服務，與受命無薪工作不同',remote:'遠端待命：先看雇主要求和能否自由運用時間',required:'雇主要求無薪當志工或受訓，要按實際工作時間判斷',facts:'協會與合作社受僱人員：先核實工作時間與控制'};
 const steps=[
 ['先確認是不是受僱、誰在指揮',coop?'在勞動合作社領社員分配，與另外受僱領工資不同。已是受僱職員，不因合作社派到其他場地就排除勞動權益。保留契約、發薪紀錄、派工單及現場實際指揮者，再請勞工主管機關確認雇主及分工。':'協會非營利、職稱是兼職或約聘，都不代表沒有勞動契約。核對是誰給工資、排班、要求打卡及考核。真正可自由參與的志願服務，與雇主安排的員工職務分開。'],
 ['逐段拆開：提早到場、等候、休息、移動','依指示到場提早布置、等貨、接公務電話，或不能自由離開、須隨時提供勞務，原則列工作時間；強制參加且與工作有關的訓練也要列。真正能自由使用的休息不計；一般住家往返固定工作地的通勤通常不計。若奉命在工作據點間移動或途中還要執行任務，按實際指揮與工作內容個別判斷。遠端也不是整晚一律計入或一律排除。'],
 ['先查那天的班表，再算工資或補休','週六不一定是休息日；先核對當週排班及它是約定工作日、休息日、例假或國定假日。兼職超出約定時數，不一定已達法定加班，額外實際工作的時間仍要給工資；符合平日延時或休息日出勤，才依適用標準算加班費。加班費是原則；由勞工願意選補休且雇主同意才改補休，雇主不得一律指定。補休到期或契約終止仍未休完，按原加班或休息日當日工資標準給付。'],
 ['把起迄、指示與扣款分開留證','記日期、起迄、地點、工作或待命內容、誰交辦、反應時限、休息能否自由利用；保留值班表、通知、本人工作群訊息、電話時間、薪資明細和打卡資料。雇主的出勤紀錄須逐日記到分鐘、保留五年，您可申請副本。先請雇主補登與說明工資；不要把他人資料公開。雇主不能單方從已得工資扣有爭議的訓練費或以預扣工資當違約金、賠償。'],
 ['申訴、調解與保險分別找窗口','先向雇主確認班表、補登工時、工資明細與投保；未獲處理可洽實際工作地勞工主管機關（在屏東工作就找屏東縣政府勞工主管單位）或勞動部 1955；要追討個人差額，可問勞資爭議調解。職災保險請向勞保局查投保，不能只因協會只有一名員工就認定免加保；志工保險不能取代受僱人的法定職災保障。']];
 return {direct:true,category:'團體受僱人員｜工時與補休',questionState:{focus:'cross-required-worktime'},title:titles[kind],summary:summaries[kind],steps,refs,requiredWorktimeContext:{coop},...(!pick&&kind==='index'?{choiceHeading:'哪一種最接近您的狀況？',choices:Object.entries(opts).map(([k,label])=>({label,question:raw+'；櫃檯工時確認:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedAssociationRequiredWorktime=answer;
})(typeof window!=='undefined'?window:globalThis);

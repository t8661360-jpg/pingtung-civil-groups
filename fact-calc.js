(function(root){
'use strict';
/* 問句裡已經寫出人數、票數或日期時，直接照條文算出結論（2026-12-14）。
   原本這類問題多半回「先確認是哪一種會議」「先確認依法成會」，或是答不出來，民眾還要自己算。
   只處理適用人民團體法的團體（一般協會、社區發展協會等社會團體）；合作社、商業或工業同業公會、
   工會、農漁會、教育會的門檻不同，一律交回原本的規則，不在這裡算。
   每一種算法的依據（均已核對 data/statutes.json.gz 原文）：
   - 理事會、監事會成會與表決：人民團體法第29條第2項、第31條；人民團體會務輔導辦法第16條
   - 會員大會成會與表決：人民團體法第27條、第42條、第38條；已辦法人登記者另有民法第53條、第57條
   - 臨時會議連署：人民團體法第25條第2項；人民團體會務輔導辦法第13條、第15條
   - 理事、監事、常務理事名額：人民團體法第17條；人民團體會務輔導辦法第9條
   - 出缺遞補與補選：人民團體選舉罷免辦法第17條
   - 期限：人民團體法第10條、第54條、第55條；人民團體選舉罷免辦法第12條、第17條、第21條；人民團體會務輔導辦法第12條、第18條 */
const LAW='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=';
const P=n=>({title:'人民團體法第'+n+'條',source:LAW+'D0050091'});
const G=n=>({title:'人民團體會務輔導辦法第'+n+'條',source:LAW+'D0020094'});
const E=n=>({title:'人民團體選舉罷免辦法第'+n+'條',source:LAW+'D0050093'});
const GP=n=>({title:'屏東縣政府對民間團體補助經費作業要點第'+n+'點（111年2月16日修正）',source:'屏東縣政府111年2月16日屏府社政字第11103971000號函修正，111年3月1日生效'});
const C=n=>({title:'民法第'+n+'條',source:LAW+'B0000001'});
const CONTACT=[{label:'聯絡承辦',view:'contact',sub:''}];
const BOARD_ACT=[{label:'看理監事會辦理',view:'meet',sub:'m-board'},...CONTACT];
/* 不適用人民團體法一般規定的團體或場合：不算，交回原本的規則 */
const OTHER=/合作社|社員|社務會|股金|公會|商業會|工業會|工會|農會|漁會|教育會|政黨|基金會|財團法人|管委會|管理委員會|公司|股東|董事|家長會|祭祀公業|寺廟|宮廟|神明會|公寓|大樓|全國性|中央|直轄市|省級/;
const CH={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
function cn(x){
 if(/^\d+$/.test(x))return +x;
 if(!/[十百]/.test(x)){let s='';for(const c of x){if(!(c in CH))return NaN;s+=CH[c]}return +s}
 let n=0,cur=0;
 for(const c of x){if(c==='百'){n+=(cur||1)*100;cur=0}else if(c==='十'){n+=(cur||1)*10;cur=0}else if(c in CH)cur=CH[c];else return NaN}
 return n+cur;
}
/* 把分數換成 {分子/分母}，把帶單位的中文數字換成阿拉伯數字，後面的規則只要認數字 */
function prep(q){
 let t=String(q||'').normalize('NFKC').replace(/\s/g,'').replace(/臺/g,'台');
 t=t.replace(/([一二兩三四五六七八九十]+|\d+)分之([一二兩三四五六七八九十]+|\d+)/g,(m,b,a)=>{const x=cn(a),y=cn(b);return Number.isFinite(x)&&Number.isFinite(y)?'{'+x+'/'+y+'}':m});
 t=t.replace(/[零〇一二兩三四五六七八九十百]+(?=(?:個人|個月|個|人|位|名|席|票|張|份|天|日|號|年|月|屆|次|任|歲))/g,m=>{const n=cn(m);return Number.isFinite(n)?String(n):m});
 return t.replace(/應出席/g,'應到');
}
const half=n=>Math.floor(n/2)+1;            /* 過半數：超過一半 */
/* 「N 的幾分之幾」怎麼說：整除直接寫；不整除寫出小數，再說明要進位到幾 */
const share=(n,a,b,unit)=>{const v=n*a/b,need=Math.ceil(v);return Number.isInteger(v)?'是 '+v+' '+unit:'是 '+(Math.round(v*10)/10)+'，要 '+need+' '+unit+'才夠'};
const twoThirds=n=>Math.ceil(n*2/3);         /* 三分之二以上：含本數 */
const U='(?:個人|人|位|個|名|席)';
/* 依序擷取並遮掉已用過的片段，避免同一個數字被當成兩種意思 */
function taker(text){
 let t=text;
 return {
  get text(){return t},
  take(res){for(const r of res){const m=t.match(r);if(!m)continue;const v=m.slice(1).find(x=>x!==undefined);const n=Number(v);if(!Number.isFinite(n))continue;t=t.slice(0,m.index)+'#'.repeat(m[0].length)+t.slice(m.index+m[0].length);return n}return null}
 };
}
function facts(t){
 const k=taker(t);
 const vacancy=/補選|遞補|候補|出缺|辭職|請辭|解任/.test(t); /* 「理事9人走了4個要補選嗎」的走了是出缺，不是開會中途離席 */
 const gone0=vacancy?k.take([new RegExp('(?:走了|辭職了?|出缺了?|缺了|少了|請辭了?|解任了?|離開了?)(\\d{1,3})'+U),new RegExp('(\\d{1,3})'+U+'(?:辭職|出缺|請辭|解任)')]):null;
 const left=vacancy?null:k.take([new RegExp('其中(\\d{1,3})'+U+'?.{0,6}(?:走掉|離席|先走|走了|離開|早退|跑掉)'),new RegExp('(\\d{1,3})'+U+'(?:中途|先|提早|臨時|後來)?(?:走掉|離席|先走|走了|離開|早退|跑掉)'),new RegExp('(?:走掉|離席|先走|走了|離開|早退|跑掉)(?:了)?(\\d{1,3})'+U)]);
 const no=k.take([/(\d{1,4})(?:票|人|位|個)?(?:反對|不同意|不贊成)/,/(?:反對|不同意|不贊成)(?:的|票)?(?:有|是)?(\d{1,4})(?:票|人|位|個)?/]);
 const yes=k.take([/(\d{1,4})(?:票|人|位|個)?(?:投)?(?:贊成|同意|支持|贊同)/,/(?:贊成|同意|支持|贊同)(?:的|票)?(?:有|是|只有)?(\d{1,4})(?:票|人|位|個)/]);
 const proxy=k.take([/(\d{1,4})(?:張|份|個|人|位)?委託(?:書|出席)?/,/委託(?:書|出席)(?:有|共)?(\d{1,4})(?:張|份|人|位|個)?/]);
 const remain=k.take([new RegExp('(?:只剩|剩下|還剩|現在剩|剩)(?:下)?(\\d{1,3})'+U)]);
 const reserve=/沒有?候補|無候補|候補(?:理事|監事)?(?:都)?(?:沒有|沒了|用完|0)/.test(k.text)?0:k.take([new RegExp('候補(?:理事|監事)?(?:還)?(?:有|只有|剩)?(\\d{1,2})'+U),new RegExp('(\\d{1,2})'+U+'候補')]);
 /* 「九個人有四個請假」：沒來的人數；到場人數＝總數減掉沒來的 */
 const absent=k.take([new RegExp('(\\d{1,4})'+U+'(?:理事|監事|會員)?(?:說|都|會|要|臨時|有事)?(?:請假|缺席|沒(?:有)?(?:來|到|出席)|不(?:能|會|克)?(?:來|到|出席))'),new RegExp('(?:請假|缺席|沒(?:有)?來|不能來)(?:的)?(?:有|了)?(\\d{1,4})'+U)]);
 const present=k.take([new RegExp('(?:親自出席|親自到場|出席|到場|簽到|報到|實到)(?:的)?(?:人數)?(?:了|有|是|只有|僅有|才|共)?(\\d{1,4})'+U+'?'),new RegExp('(?:只來|才來|來了|只到|才到|到了|來)(?:了)?(\\d{1,4})'+U),new RegExp('(\\d{1,4})'+U+'(?:理事|監事|會員)?(?:有|都)?(?:親自)?(?:出席|到場|簽到|報到|來開會|有來|到會|有到)'),new RegExp('(?:只有|才|僅有|剛好)(\\d{1,4})'+U+'(?:理事|監事|會員)?(?:有)?(?:來|到)(?=$|[，,。?？!！]|可以|能|行|算|怎|會|是|那)'),/到(\d{1,4})(?:人|位)(?![月日號年])/]);
 const gone=gone0;
 const dir=k.take([new RegExp('理事(?:會)?(?:總共|一共|共有|共|有|是|定額|名額|應到|全部|總數|人數)?(?:是|有|為)?(\\d{1,3})'+U),/(\d{1,3})(?:位|個|名|席)理事(?!長)/]);
 const sup=k.take([new RegExp('監事(?:會)?(?:總共|一共|共有|共|有|是|定額|名額|應到|全部|總數|人數)?(?:是|有|為)?(\\d{1,3})'+U),/(\d{1,3})(?:位|個|名|席)監事/]);
 const mem=k.take([new RegExp('會員(?:代表)?(?:總共|一共|共有|共|有|是|總數|人數|應到)?(?:是|有|為)?(\\d{1,4})'+U),/(\d{1,4})(?:位|個|名)會員/,new RegExp('(?:全體|總共|應到)(\\d{1,4})'+U)]);
 const whole=dir!==null?dir:sup!==null?sup:mem;
 return {left,no,yes,proxy,remain,reserve,present:present===null&&absent!==null&&whole!==null&&whole>=absent?whole-absent:present,gone,dir,sup,mem,rest:k.text};
}
const ans=(category,title,summary,statutes,notes,actions,focus)=>({direct:true,guarded:true,category,title,summary,statutes,notes:notes||[],actions:actions||CONTACT,questionState:{focus:focus||'fact-calc',domain:'social'}});
const SCOPE='這是一般協會、社區發展協會等社會團體（適用人民團體法）的算法；合作社、商業或工業同業公會的規定不同。';

/* ── 日期 ── */
function findDates(t,today){
 const out=[];let m;
 const re=/(?:(?:民國)?(\d{2,4})年)?(\d{1,2})月(\d{1,2})[日號]?|(20\d{2})[\/.\-](\d{1,2})[\/.\-](\d{1,2})|(?:^|[^\d\/])(\d{1,2})\/(\d{1,2})(?![\d\/])/g;
 while((m=re.exec(t))){
  let y=m[1]||m[4]||'',mo=+(m[2]||m[5]||m[7]),d=+(m[3]||m[6]||m[8]);
  if(!(mo>=1&&mo<=12&&d>=1&&d<=31))continue;
  let style='none',year=today.getFullYear();
  if(y){const n=+y;if(n<200){style='roc';year=n+1911}else{style='ad';year=n}}
  const dt=new Date(Date.UTC(year,mo-1,d));
  if(dt.getUTCMonth()!==mo-1)continue;
  out.push({dt,style});
 }
 return out;
}
const addDays=(d,n)=>new Date(d.getTime()+n*864e5);
function addMonths(d,n){const y=d.getUTCFullYear(),m=d.getUTCMonth()+n,day=d.getUTCDate();const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return new Date(Date.UTC(y,m,Math.min(day,last)))}
function fmt(d,base){
 const md=(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日';
 if(base.style==='roc')return (d.getUTCFullYear()-1911)+'年'+md;
 if(base.style==='ad')return d.getUTCFullYear()+'年'+md;
 return (d.getUTCFullYear()>base.dt.getUTCFullYear()?'隔年':'')+md;
}
function dateAnswer(t,today){
 if(!/最晚|最慢|最遲|哪一?天|何時|什麼時候|幾號|期限|多久內|幾天內|以前|之前|前要|來得及/.test(t))return null;
 const ds=findDates(t,today);
 if(ds.length!==1)return null;
 const b=ds[0],D=b.dt,f=x=>fmt(x,b),day0=f(D);
 const tail='期間怎麼起算如果有疑義，提早辦最保險。';
 /* 選出理監事後，第一次理事會、監事會（選理事長）什麼時候開 */
 if(/大會/.test(t)&&/選出|選完|改選完|開完|閉會|結束/.test(t)&&/(?:理事會|監事會|理監事會|選理事長|理事長.{0,6}選)/.test(t)&&!/通知|紀錄|記錄/.test(t)){
  return ans('會議與選舉','大會 '+day0+' 閉會：第一次理事會、監事會排在 '+f(addDays(D,7))+' 到 '+f(addDays(D,14))+' 之間最保險',
   '理事、監事選出後，要在大會閉會的第7日起至15日內，分別召開理事會、監事會（人民團體選舉罷免辦法第12條第1項），理事長就是在這次理事會由理事互選。\n以 '+day0+' 閉會來算，排在 '+f(addDays(D,7))+' 到 '+f(addDays(D,14))+' 之間最保險：閉會當天不管算不算第一天，這段期間都在規定的範圍內。\n會議由原任理事長、監事會召集人召集；逾期不召集的，由得票最多的理事、監事或主管機關指定的理事、監事召集。沒辦法在期限內開，可以報請主管機關核准延長。',
   [E(12)],['想在大會當天接著開理事會、監事會，要在發大會通知時一併通知（同條第2項）。','章程規定當選人不限於出席會員的團體，要當選的全體理事、監事都同意，才可以在大會當天開（同條第3項）。'],BOARD_ACT,'calc-first-board');
 }
 /* 會員大會紀錄報備 */
 if(/大會/.test(t)&&/紀錄|記錄/.test(t)&&/報|送|備查|交/.test(t)){
  return ans('會議與選舉','大會 '+day0+' 閉會：會議紀錄最晚 '+f(addDays(D,30))+' 前報縣府備查',
   '會員（會員代表）大會的會議紀錄，要在閉會後30日內報請主管機關備查（人民團體會務輔導辦法第12條第2項）。\n從 '+day0+' 閉會的隔天起算，第30天是 '+f(addDays(D,30))+'；建議在 '+f(addDays(D,29))+' 前送出，'+tail,
   [G(12)],['會議紀錄要載明開會日期、出缺席狀況和會議決議（同條第1項）。','理事會、監事會的紀錄自行留存、供會員查閱，不用每次都報；決議事項依法令要報核的才另外送。'],CONTACT,'calc-minutes');
 }
 /* 成立大會後報立案 */
 if(/成立大會/.test(t)&&/立案|報縣府|送件|送縣府|報請|核准/.test(t)){
  return ans('籌組與立案','成立大會 '+day0+' 召開：最晚 '+f(addDays(D,30))+' 前報請立案',
   '成立大會後30日內，要檢具章程、會員名冊、選任職員簡歷冊，報請主管機關核准立案（人民團體法第10條第1項）。\n從 '+day0+' 的隔天起算，第30天是 '+f(addDays(D,30))+'；建議在 '+f(addDays(D,29))+' 前送件，'+tail,
   [P(10)],[],[{label:'看籌組怎麼辦',view:'task',sub:'found'},...CONTACT],'calc-register');
 }
 /* 許可籌組後多久要成立 */
 if(/許可/.test(t)&&/成立|籌組|籌備/.test(t)&&!/成立大會.{0,6}(?:開完|開了|開過)/.test(t)){
  const end=addMonths(D,6);
  return ans('籌組與立案','許可日 '+day0+'：最晚 '+f(end)+' 前要成立，否則會被廢止許可',
   '人民團體經許可設立後，超過6個月沒有成立的，主管機關會廢止許可；報經主管機關核准可以延長，延長期間以3個月為限（人民團體法第55條）。\n以 '+day0+' 許可來算，6個月到 '+f(end)+'；要在這之前開完成立大會。來不及的話，請在到期前向縣府申請延長。',
   [P(55)],['許可後要先開發起人會議、推選籌備委員組成籌備會，籌備完成再開成立大會；籌備會議和成立大會都要通知主管機關（人民團體法第9條）。'],[{label:'看籌組怎麼辦',view:'task',sub:'found'},...CONTACT],'calc-found-deadline');
 }
 /* 任期屆滿前的改選期間 */
 if(/任期|屆滿/.test(t)&&/改選/.test(t)){
  const lastDay=new Date(Date.UTC(D.getUTCFullYear(),D.getUTCMonth()+1,0)).getUTCDate();
  const start=D.getUTCDate()===lastDay?new Date(Date.UTC(D.getUTCFullYear(),D.getUTCMonth(),1)):addDays(addMonths(D,-1),1);
  return ans('會議與選舉','任期到 '+day0+'：改選要在 '+f(start)+' 到 '+day0+' 之間辦',
   '理事、監事要在任期屆滿前一個月內辦理改選（人民團體選舉罷免辦法第21條第1項）。\n任期到 '+day0+' 屆滿，改選的會員大會請排在 '+f(start)+' 到 '+day0+' 之間。\n確實有困難時，可以申請主管機關核准延長，延長期限不得超過3個月。',
   [E(21)],['會員大會要在開會15日前通知各會員（人民團體法第26條），並報請主管機關派員列席；通知日期請往前推算。','改選前15日，理事會要先審定會員資格、造具名冊（人民團體選舉罷免辦法第5條）。'],[{label:'看改選辦理',view:'meet',sub:'m-elect'},...CONTACT],'calc-reelect-window');
 }
 /* 理事長出缺補選 */
 if(/理事長|常務理事|常務監事|召集人/.test(t)&&/補選/.test(t)&&/辭職|出缺|過世|去世|死亡|往生|解任|請辭|解職/.test(t)){
  const end=addDays(addMonths(D,1),-1);
  return ans('會議與選舉','出缺日 '+day0+'：最晚 '+f(end)+' 前補選',
   '理事長、常務理事或監事會召集人（常務監事）出缺時，要自出缺之日起一個月內補選（人民團體選舉罷免辦法第17條）。\n以 '+day0+' 出缺來算，保險的做法是在 '+f(end)+' 前由理事會（監事會）補選完成。\n'+(/辭職|請辭/.test(t)?'提醒：辭職要用書面提出，經理事會（監事會）決議准許才算解任（同辦法第27條、人民團體會務輔導辦法第9條第3項），出缺日是決議通過那一天，不是遞辭呈那一天。\n':'')+'理事長剩下的任期不到6個月的，可以在一個月內依章程規定，或由常務理事互推一人代理；沒有設常務理事的，由理事互推一人代理。',
   [E(17),...(/辭職|請辭/.test(t)?[E(27),G(9)]:[])],['補選後，選任職員簡歷冊有異動，要在30日內報請主管機關核備（人民團體法第54條）。'],BOARD_ACT,'calc-chair-byelection');
 }
 /* 新舊任理事長移交 */
 if(/移交|交接|接收/.test(t)&&/就任|上任|接任|當選/.test(t)){
  return ans('會務辦理','新任理事長 '+day0+' 就任：移交最晚 '+f(addDays(D,15))+' 前接收完畢',
   '下屆理事長就任後，原任要把立案證書、圖記、未完成案件、檔案、財務和人事等資料清冊，移交給新任理事長和監交人，並在15日內由新任理事長會同監交人接收完畢（人民團體會務輔導辦法第18條第1項）。\n從 '+day0+' 就任的隔天起算，第15天是 '+f(addDays(D,15))+'；建議在 '+f(addDays(D,14))+' 前完成，'+tail+'\n到期沒有完成移交的，除依法處理外，可以報請主管機關註銷原發的立案證書並重新發給，原備查的圖記也會失效。',
   [G(18)],['監交人由新任監事會召集人（常務監事）擔任，或由新任監事互推一人擔任（同條第2項）。'],CONTACT,'calc-handover');
 }
 /* 選任職員、章程異動報核 */
 if(/理事長|理監事|負責人|章程|簡歷冊/.test(t)&&/換人|改選|異動|變更|修改|當選/.test(t)&&/報|核備|送/.test(t)&&!/大會.{0,8}(?:紀錄|記錄)/.test(t)){
  return ans('會務辦理',day0+' 異動：最晚 '+f(addDays(D,30))+' 前報縣府核備',
   '章程、選任職員簡歷冊或負責人名冊有異動，要在30日內報請主管機關核備（人民團體法第54條）。\n從 '+day0+' 的隔天起算，第30天是 '+f(addDays(D,30))+'；建議在 '+f(addDays(D,29))+' 前送出，'+tail,
   [P(54)],['如果是在會員大會改選，大會紀錄也要在閉會後30日內報請備查（人民團體會務輔導辦法第12條第2項），可以一起送。'],CONTACT,'calc-change-report');
 }
 return null;
}

/* ── 名額 ── */
function seatAnswer(t){
 if(/出席|到場|開會|成會|連署|聯署|補選|遞補|出缺|辭職|走了|剩/.test(t))return null;
 let m;
 /* 常務理事可以幾個 */
 if(/常務理事/.test(t)&&/幾|多少|最多|上限/.test(t)&&(m=t.match(new RegExp('理事(?:有|是|共)?(\\d{1,2})'+U)))){
  const n=+m[1],x=Math.floor(n/3);
  if(n<3||n>15)return null;
  return ans('組織與名額','理事 '+n+' 人：常務理事最多 '+x+' 人',
   '最多 '+x+' 人。理事名額在3人以上的，可以互選常務理事，名額不得超過理事總額的三分之一（人民團體法第17條第2項）；'+n+' 人的三分之一'+(n%3?'是 '+(Math.round(n/3*10)/10)+'，不能超過，所以最多 '+x+' 人':'是 '+x+' 人')+'。\n設了常務理事的，理事長由理事從常務理事中選出一人擔任；沒有設常務理事的，由理事互選。法條用的是「得」互選，常務理事可以設、也可以不設。',
   [P(17)],[],CONTACT,'calc-standing');
 }
 /* 理事 N 人，監事最多幾人 */
 if(/監事/.test(t)&&/最多|上限|可以(?:設|有)?幾|幾(?:人|位|個)/.test(t)&&(m=t.match(new RegExp('理事(?:有|是|共)?(\\d{1,2})'+U)))&&!/常務|候補/.test(t)){
  const n=+m[1];if(n<9||n>15||n%2===0)return null;
  let x=Math.floor(n/3);const raw=x;if(x%2===0)x-=1;
  return ans('組織與名額','理事 '+n+' 人：監事最多 '+x+' 人',
   '最多 '+x+' 人。監事名額不得超過理事名額的三分之一（人民團體法第17條第1項第4款），'+n+' 人的三分之一'+(n%3?'是 '+(Math.round(n/3*10)/10)+'，不能超過，所以最多 '+raw+' 人':'是 '+raw+' 人')+(raw!==x?'；但監事人數要是奇數，所以最多 '+x+' 人':'')+'。\n監事人數還要定額、是奇數，而且至少3人（人民團體會務輔導辦法第9條）。',
   [P(17),G(9)],[],CONTACT,'calc-supervisor-cap');
 }
 /* 理事／監事可以設 N 人嗎；「我們有27個理事可以嗎」換成同一種說法 */
 if(!/出席|來|票|會員|候補|常務|辭|剩|連任|兼/.test(t))t=t.replace(new RegExp('^(?:我們|協會|本會|社區|章程)*(?:協會)?(?:有|選|設|寫|訂|是)(?:了|出)?(\\d{1,2})(?:個|位|名|席|人)(理事|監事)(?!長)(?:這樣)?(?:可以|行|合法|太多|會不會太多|太少|符合規定)?(?:嗎|呢)?$'),(x,n,w)=>w+'設'+n+'人可以嗎');
 m=t.match(new RegExp('(理事|監事)(?:會)?(?:的?(?:人數|名額))?(?:可以|可不可以|能不能|能|可否)?(?:只)?(?:設|置|訂|定)(?:成|為)?(?:只)?(\\d{1,2})'+U+'(?:就好)?(?:嗎|可以嗎|行嗎|可不可以|夠嗎|合法嗎|可否)'));
 if(!m||!/可以|能|可否|嗎/.test(t)||/常務|候補/.test(t))return null;
 const who=m[1],n=+m[2];
 if(who==='理事'){
  if(/理事長/.test(t))return null;
  const base='理事人數要定額、是奇數，而且至少9人（人民團體會務輔導辦法第9條）；縣（市）以下的人民團體，理事不得超過15人（人民團體法第17條第1項第1款）。所以章程可以訂的是 9、11、13 或 15 人。';
  if(n>15)return ans('組織與名額','理事不能設 '+n+' 人：縣（市）以下的團體，理事最多15人','不可以。'+base,[P(17),G(9)],[],CONTACT,'calc-seat');
  if(n<9)return ans('組織與名額','理事不能只設 '+n+' 人：至少要9人','不可以。'+base+'\n只有自由職業團體會員人數不足12人的，才不受「至少9人」的限制（同辦法第9條第2項但書）。',[G(9),P(17)],[],CONTACT,'calc-seat');
  if(n%2===0)return ans('組織與名額','理事不能設 '+n+' 人：人數要是奇數','不可以。'+base,[G(9),P(17)],[],CONTACT,'calc-seat');
  let s=Math.floor(n/3);if(s%2===0)s-=1;
  return ans('組織與名額','理事可以設 '+n+' 人','可以。'+base+'\n理事 '+n+' 人時，監事最多 '+s+' 人：監事名額不得超過理事名額的三分之一（人民團體法第17條第1項第4款），而且要是奇數、至少3人。',[G(9),P(17)],[],CONTACT,'calc-seat');
 }
 const base='監事人數要定額、是奇數，而且至少3人（人民團體會務輔導辦法第9條）；監事名額不得超過理事名額的三分之一（人民團體法第17條第1項第4款）。';
 if(n<3)return ans('組織與名額','監事不能只設 '+n+' 人：至少要3人','不可以。'+base+'\n只有自由職業團體會員人數不足12人的，才不受「至少3人」的限制（同辦法第9條第2項但書）。',[G(9),P(17)],[],CONTACT,'calc-seat');
 if(n%2===0)return ans('組織與名額','監事不能設 '+n+' 人：人數要是奇數','不可以。'+base,[G(9),P(17)],[],CONTACT,'calc-seat');
 if(n>5)return ans('組織與名額','監事不能設 '+n+' 人：縣（市）以下的團體，監事最多5人','不可以。'+base+'\n縣（市）以下人民團體的理事最多15人（人民團體法第17條第1項第1款），15人的三分之一是5人，所以監事最多5人。',[G(9),P(17)],[],CONTACT,'calc-seat');
 return ans('組織與名額','監事可以設 '+n+' 人'+(n===5?'，但理事要有15人':''),'可以'+(n===5?'，但理事名額要有15人':'')+'。'+base+(n===3?'\n理事9人以上就可以設3位監事。':''),[G(9),P(17)],[],CONTACT,'calc-seat');
}

/* ── 出缺要不要補選 ── */
function vacancyAnswer(t,f){
 if(!/補選/.test(t)||/理事長|常務/.test(t))return null;
 const body=f.sup!==null&&f.dir===null?'監事':'理事',N=body==='監事'?f.sup:f.dir;
 if(N===null||N<3||N>35)return null;
 const cur=f.remain!==null?f.remain:f.gone!==null?N-f.gone:null;
 if(cur===null||cur<0||cur>=N)return null;
 const need=twoThirds(N),known=f.reserve!==null,after=Math.min(N,cur+(known?f.reserve:0));
 const rule=body+'出缺時，先由候補'+body+'依次遞補；遞補之後，人數沒有達到章程所定名額的三分之二，才要補選足額（人民團體選舉罷免辦法第17條）。';
 const base='章程名額 '+N+' 人的三分之二是 '+need+' 人；現任 '+cur+' 人';
 let title,lead,detail;
 if(known){
  const ok=after>=need;
  title=body+' '+N+' 人、現任 '+cur+' 人、候補 '+f.reserve+' 人：'+(ok?'遞補後 '+after+' 人，不用補選':'遞補後 '+after+' 人，不到三分之二，要補選足額');
  lead=ok?'不用補選'+(f.reserve?'，由候補'+body+'依次遞補就可以':'')+'。':'要補選，而且要補到足額。';
  detail=base+(f.reserve?'，加上 '+f.reserve+' 位候補遞補後是 '+after+' 人':'，沒有候補可以遞補')+'，'+(ok?'已達三分之二。':'還不到三分之二。');
 }else{
  const ok=cur>=need;
  title=body+' '+N+' 人、現任 '+cur+' 人：'+(ok?'仍達三分之二，不用補選':'先由候補遞補，遞補後不到 '+need+' 人就要補選足額');
  lead=ok?'不用補選；有候補'+body+'的，要先依次遞補。':'先看候補'+body+'有幾位：遞補後不到 '+need+' 人，就要補選足額。';
  detail=base+'，'+(ok?'已達三分之二。':'還差 '+(need-cur)+' 人；候補遞補後達到 '+need+' 人就不用補選，沒有候補或遞補後仍不足，就要補選到足額 '+N+' 人。');
 }
 return ans('會議與選舉',title,lead+'\n'+rule+'\n'+detail,[E(17)],[body+'的辭職要經'+body+'會決議通過才解任，缺額由候補依次遞補（人民團體會務輔導辦法第9條第3項）。','遞補或補選後，選任職員簡歷冊有異動，要在30日內報請主管機關核備（人民團體法第54條）。'],BOARD_ACT,'calc-vacancy');
}

/* ── 理事會、監事會 ── */
function boardAnswer(t,f){
 const sup=/監事會/.test(t)&&!/理事會/.test(t)||f.sup!==null&&f.dir===null&&!/理事會/.test(t);
 const b=sup?'監事':'理事',N=sup?f.sup:f.dir;
 if(N===null||N<3||N>35)return null;
 if(f.remain!==null||/現任|在任|原定|原本|目前只有|清查|清點|蓋章|提款|領錢|領款/.test(t))return null; /* 出缺後的應出席人數、已經清查過人數：原本有專門規則 */
 const past=/上次|上一次|之前|那次|已經開|照開|還是開|硬開|做了決定|做的決議|作成的決議|有人說不算|事後|補簽/.test(t); /* 已經開完才問效力：原本的規則會講到重新召開 */
 const K=half(N),X=f.present;
 const law=[P(29),G(16)];
 const sign='出席人數以簽到或報到的人數計算（人民團體會務輔導辦法第16條第1項）。';
 const self=b+'要親自出席，不能委託別人代理（人民團體法第31條）。';
 /* 臨時會議連署 */
 if(X===null&&/連署|聯署/.test(t)&&/臨時/.test(t)&&!/大會/.test(t)){
  return ans('會議與選舉',b+' '+N+' 人：至少 '+K+' 人書面連署，可以請求召開臨時'+b+'會',
   '至少 '+K+' 人。'+b+'過半數書面連署時，'+(sup?'監事會召集人（常務監事）':'理事長')+'就要召開臨時'+b+'會議（人民團體會務輔導辦法第13條第2項）；'+N+' 人的過半數是 '+K+' 人。\n連署書要用雙掛號寄給'+(sup?'監事會召集人':'理事長')+'並取得回執，再報主管機關備查；收到連署後15日內要把臨時會議開完（同條第3項、第4項）。\n逾期沒有開完的，主管機關可以指定一位'+b+'召集（同辦法第14條）。',
   [G(13),G(14)],[],BOARD_ACT,'calc-board-petition');
 }
 if(X===null){
  /* 只問最少要幾人出席 */
  if(!/幾|多少|最少|至少/.test(t)||!/出席|開會|成會|開得成|才能開|到場|到/.test(t)||/同意|贊成|通過|表決/.test(t))return null;
  return ans('會議與選舉',b+' '+N+' 人：至少要 '+K+' 人出席才能開會',
   '至少 '+K+' 人。'+b+'會要有'+b+'過半數出席才能開會、作成決議（人民團體法第29條第2項、人民團體會務輔導辦法第16條）；過半數是要超過一半，'+N+' 人的過半數是 '+K+' 人。\n表決時，要出席人數過半數（或較多數）同意：例如剛好 '+K+' 人出席，同意至少要 '+half(K)+' 票。',
   law,[sign,self,'如果有'+b+'出缺，請告訴小屏章程名額和現任人數，小屏再幫您算。'],BOARD_ACT,'calc-board-quorum');
 }
 if(X>N)return null;
 const head=b+' '+N+' 人、出席 '+X+' 人';
 /* 中途離席 */
 if(f.left!==null){
  const L=f.left,R=X-L;
  if(L<=0||R<0)return null;
  if(X<K)return ans('會議與選舉',head+'：一開始就沒有過半數，不能開會','不算。'+b+'會要有'+b+'過半數出席才能開會（人民團體法第29條第2項）；'+N+' 人的過半數是 '+K+' 人，簽到只有 '+X+' 人，會議沒有成立，之後有沒有人離開都一樣，不能作成決議。',law,[sign,self],BOARD_ACT,'calc-board-leave');
  if(R>=K)return ans('會議與選舉',head+'、中途離開 '+L+' 人：在場還有 '+R+' 人，仍然過半，決議照算',
   '算。'+N+' 人的過半數是 '+K+' 人，簽到 '+X+' 人，會議成立；離開 '+L+' 人後在場還有 '+R+' 人，就算有人提出清查人數，也還是足額。\n決議要出席人數過半數同意（人民團體法第29條第2項）；出席人數以簽到或報到的人數計算，簽到 '+X+' 人，同意至少要 '+half(X)+' 票。',
   law,[sign,'會議紀錄要載明出缺席狀況和會議決議（人民團體會務輔導辦法第12條）；有人中途離席，建議把時間一併記下來。'],BOARD_ACT,'calc-board-leave');
  return ans('會議與選舉',head+'、中途離開 '+L+' 人：要看當時有沒有清查人數',
   '要看當時有沒有人提出清查人數。\n開會時簽到 '+X+' 人，已達 '+N+' 人的過半數（'+K+' 人），會議成立；出席人數是以簽到或報到的人數計算（人民團體會務輔導辦法第16條第1項）。\n中途離開 '+L+' 人、在場剩 '+R+' 人，分兩種情形：\n• 沒有人提出清查人數的動議：會議可以繼續，決議仍要出席人數過半數同意，也就是簽到 '+X+' 人中至少 '+half(X)+' 票同意（人民團體法第29條第2項）。\n• 有出席人員提出清查人數的動議，並經表決通過：主席要清點在場人數，在場 '+R+' 人不足 '+K+' 人，主席應該立刻宣布散會，散會之後就不能再作決議（同辦法第16條第2項）。',
   law,['會議紀錄要載明出缺席狀況和會議決議（人民團體會務輔導辦法第12條）；有人中途離席，建議把時間一併記下來，避免事後爭議。',self],BOARD_ACT,'calc-board-leave');
 }
 if(X<K){
  if(past)return null;
  return ans('會議與選舉',b+' '+N+' 人只到 '+X+' 人：沒有過半數，不能開會',
   '不能開。'+b+'會要有'+b+'過半數出席才能開會、作成決議（人民團體法第29條第2項、人民團體會務輔導辦法第16條）；'+N+' 人的過半數是 '+K+' 人，只到 '+X+' 人，還差 '+(K-X)+' 人。\n人數不夠時就算表決了，也不能當成'+b+'會的決議，這次請改期再開。',
   law,[sign,self,'如果有'+b+'出缺，應出席人數會跟著變動；請告訴小屏章程名額和現任人數，小屏再幫您算。'],BOARD_ACT,'calc-board-quorum');
 }
 const V=half(X),Y=f.yes,M=f.no;
 if(Y===null){
  if(M!==null)return null;
  return ans('會議與選舉',head+'：已過半數，可以開會',
   '可以開。'+b+'會要有'+b+'過半數出席才能開會（人民團體法第29條第2項、人民團體會務輔導辦法第16條）；'+N+' 人的過半數是 '+K+' 人，出席 '+X+' 人已經達到。\n表決時，要出席人數過半數（或較多數）同意才通過：出席 '+X+' 人，同意至少要 '+V+' 票。',
   law,[sign,self],BOARD_ACT,'calc-board-quorum');
 }
 if(Y>X||(M!==null&&Y+M>X)||(M!==null&&Y===M))return null; /* 票數對不上或平手：交給原本的表決規則 */
 const first='先看出席：'+N+' 人的過半數是 '+K+' 人，出席 '+X+' 人，會議成立。';
 const rec='會議紀錄要載明出缺席狀況和會議決議（人民團體會務輔導辦法第12條），請把同意、反對的票數照實記下來。';
 if(Y>=V)return ans('會議與選舉',head+'、同意 '+Y+' 票：會議成立，議案通過',
  '算通過。\n'+first+'\n再看表決：決議要出席人數過半數同意（人民團體法第29條第2項），出席 '+X+' 人的過半數是 '+V+' 票，同意 '+Y+' 票已經達到。',
  law,[rec,'章程如果另外訂了更高的門檻，請一併核對章程。'],BOARD_ACT,'calc-board-vote');
 return ans('會議與選舉',head+'、同意 '+Y+' 票：沒有超過出席人數的一半，不能直接算通過',
  '還不能算通過。\n'+first+'\n再看表決：決議要出席人數過半數同意（人民團體法第29條第2項），出席 '+X+' 人的過半數是 '+V+' 票，同意只有 '+Y+' 票，還差 '+(V-Y)+' 票。\n條文寫的是「出席人數過半數或較多數之同意」；同意票沒有過半時，能不能用「較多數」認定，請洽承辦人員確認，不要自行宣布通過。',
  law,[rec,'棄權、沒有投票的人仍然算在出席人數裡，不能從分母扣掉。'],BOARD_ACT,'calc-board-vote');
}

/* 「會員40人要罷免理事長需要多少人連署」「理事9人要罷免理事長要幾個人連署」：由誰簽署，看當初是誰選的（選罷辦法第30、34條） */
function recallSign(t,f){
 if(!/罷免/.test(t)||!/連署|聯署|簽署|簽名|提案/.test(t)||!/幾|多少|夠/.test(t)||/合作社|會員代表|公會|出席|到場|投票|撤回/.test(t)||f.present!==null)return null;
 const N=f.mem,boss=/理事長|常務理事/.test(t),B=boss?f.dir:null,third=n=>Math.ceil(n/3);
 if(N===null&&B===null||(N!==null&&N<3)||(B!==null&&B<3))return null;
 const sh=(n,w)=>n+' '+w+'的三分之一'+share(n,1,3,'人')+(n%3?'':'，至少 '+n/3+' 人'),eg=B||9;
 const title=!boss?'會員 '+N+' 人：至少 '+third(N)+' 位會員簽署，可以提案罷免理事、監事':N===null?'理事 '+B+' 人：至少 '+third(B)+' 位理事簽署，可以提案罷免理事長':'會員 '+N+' 人：至少 '+third(N)+' 位會員簽署，可以提案罷免他的理事職務；只罷免理事長的職務，由理事簽署';
 return ans('理事長與理監事',title,
  '罷免案要用書面寫明理由，經選舉人總數三分之一以上簽署，向協會提出，並副知縣府（人民團體選舉罷免辦法第30條）。由誰簽署，要看這個職位是誰選的：\n'
  +(N!==null?'• 理事、監事：是會員選出來的，由會員簽署。'+sh(N,'位會員')+'。\n':'')
  +(boss?'• 理事長：是理事選出來的（人民團體法第17條），由理事簽署。'+(B?'':'例如 ')+sh(eg,'位理事')+'。\n':'')
  +'送出以後：協會收到後15日內，把罷免書影本通知本人答辯（第32條）；答辯期限過後15日內，召開原來選他的會議表決，應出席的人過半數出席、出席的人三分之二以上同意才通過（第34條）。\n就任還沒有滿六個月的，不能提出罷免（第29條）。',
  boss?[E(30),P(17),E(32),E(34),E(29)]:[E(30),E(32),E(34),E(29)],[],CONTACT,'calc-recall-sign');
}
/* ── 會員（會員代表）大會 ── */
function assemblyAnswer(t,f){
 const N=f.mem,X=f.present,Z=f.proxy,Y=f.yes,M=f.no;
 const law27=P(27);
 const major=/章程|除名|罷免|解散|財產.{0,3}處分|處分.{0,3}財產|(?:賣|出售|變賣|處分).{0,6}(?:土地|房|不動產|會館)|權利義務|重大(?:議案|事項|案)|特別決議/.test(t);
 const charter=/章程/.test(t),dissolve=/解散/.test(t);
 const generic=major&&!charter&&!dissolve&&!/除名|罷免|財產|土地|房|不動產|會館/.test(t);
 const proxyRule='不能親自出席的會員，可以用書面委託其他會員代理，每位會員只能代理一人（人民團體法第42條）；受委託出席的也算在出席人數裡。';
 const proNote='職業團體另有限制：委託出席人數不得超過親自出席人數的三分之一（人民團體法第38條）。';
 /* 連署請求召開臨時大會 */
 if(N!==null&&X===null&&/連署|聯署|請求|要求/.test(t)&&/臨時(?:會員)?(?:代表)?大會|開(?:會員)?大會|召開.{0,4}大會|召集.{0,4}大會/.test(t)&&!/罷免/.test(t)){
  const Q=Math.ceil(N/5);
  return ans('會議與選舉','會員 '+N+' 人：至少 '+Q+' 人連署，可以請求召開臨時會員大會',
   '至少 '+Q+' 人。會員（會員代表）五分之一以上請求時，就要召開臨時會員大會（人民團體法第25條第2項）；會員 '+N+' 人的五分之一'+share(N,1,5,'人')+'。\n連署要用書面，以雙掛號寄給理事長並取得回執，再報主管機關備查；理事長收到後30日內要把臨時大會開完，沒有開的話，主管機關可以指定一位理事召集（人民團體會務輔導辦法第15條）。',
   [P(25),G(15)],['理事過半數書面連署，或監事會發函，也可以請求召開臨時大會（同辦法第15條第1項）。','臨時大會的應出席人員，以最近一次經理事會審定的會員名冊為準（同條第2項）。'],CONTACT,'calc-assembly-petition');
 }
 /* 只問最少幾人出席 */
 if(N!==null&&X===null&&Y===null){
  if(!/幾|多少|最少|至少/.test(t)||!/出席|開大會|開會|成會|開得成|才能開|到場/.test(t)||/同意|贊成|通過|表決|連署|聯署/.test(t))return null;
  const K=half(N);
  return ans('會議與選舉','會員 '+N+' 人：至少要 '+K+' 人出席，大會才能開',
   '至少 '+K+' 人。會員（會員代表）大會要有會員過半數出席（人民團體法第27條）；過半數是要超過一半，會員 '+N+' 人的過半數是 '+K+' 人。\n'+proxyRule+'\n表決門檻：一般議案要出席人數過半數（或較多數）同意；修改章程、會員除名、罷免理監事、處分財產、解散等重大事項，要出席人數三分之二以上同意。',
   [law27,P(42)],[proNote,'應出席人數是全體會員人數，不能扣掉請假、生病的人。'],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-assembly-quorum');
 }
 if(X===null)return null;
 let Zeff=Z||0,over='';
 if(Z!==null&&Z>X){Zeff=X;over='每位會員只能受一人委託，親自出席 '+X+' 人最多只能代理 '+X+' 人，超過的 '+(Z-X)+' 張委託書不能計入。'}
 const T=X+Zeff;
 if(N!==null&&T>N)return null;
 const who=Z!==null?'親自出席 '+X+' 人加委託出席 '+Zeff+' 人，共 '+T+' 人':'出席 '+X+' 人';
 const K=N!==null?half(N):null;
 if(N!==null&&T<K){
  return ans('會議與選舉','會員 '+N+' 人、'+(Z!==null?'出席連同委託共 '+T+' 人':'出席 '+X+' 人')+'：沒有過半數，大會不能開',
   '不能開。會員（會員代表）大會要有會員過半數出席（人民團體法第27條）；會員 '+N+' 人的過半數是 '+K+' 人，'+who+'，還差 '+(K-T)+' 人。'+(over?'\n'+over:'')+(Z===null?'\n'+proxyRule:'')+'\n人數不足時不能作成決議，請重新發通知、改期再開。',
   [law27,P(42)],[proNote,'應出席人數是全體會員人數，不能扣掉請假、生病的人。'],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-assembly-quorum');
 }
 const V=half(T),W=twoThirds(T);
 const quorumLine=N!==null?'先看出席：會員 '+N+' 人的過半數是 '+K+' 人，'+who+'，大會成立。'+(over?over:''):'';
 const legal=[];
 if(charter)legal.push('協會如果已向法院辦理法人登記，修改章程另外適用民法第53條：全體會員過半數出席、出席會員四分之三以上同意（出席 '+T+' 人就是 '+Math.ceil(T*3/4)+' 票），或全體會員三分之二以上書面同意。');
 if(generic)legal.push('協會如果已向法院辦理法人登記，修改章程、解散另外適用民法第53條、第57條較高的門檻。');
 if(dissolve)legal.push('協會如果已向法院辦理法人登記，解散另外適用民法第57條，要全體會員三分之二以上同意'+(N!==null?'（會員 '+N+' 人就是 '+twoThirds(N)+' 人）':'')+'，不是只算到場的人。');
 const stat=[law27,...(Z!==null?[P(42)]:[]),...(charter||generic?[C(53)]:[]),...(dissolve||generic?[C(57)]:[])];
 const matter=charter?'修改章程':dissolve?'解散':/除名/.test(t)?'會員除名':/罷免/.test(t)?'罷免理事、監事':generic?'重大事項':major?'處分財產':'';
 const matterLong=generic?'修改章程、會員除名、罷免理監事、處分財產、解散這類重大事項，':matter;
 if(Y===null){
  if(M!==null)return null;
  if(major&&/幾票|多少票|幾人同意|多少人同意|幾個人同意|幾位同意|要幾|要多少|門檻/.test(t)){
   return ans('會議與選舉',who.replace(/，共/,'共')+'：'+matter+'至少要 '+W+' 票同意',
    '至少 '+W+' 票。'+(quorumLine?'\n'+quorumLine+'\n':'')+matterLong+'要出席人數三分之二以上同意（人民團體法第27條但書）；出席 '+T+' 人的三分之二'+share(T,2,3,'票')+'。'+(N===null?'\n前提是出席人數已經超過全體會員的一半，大會才成立。':'')+(legal.length?'\n'+legal.join('\n'):''),
    stat,['棄權、空白票不算同意票，也不能從出席人數裡扣掉。'],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-assembly-vote');
  }
  if(N===null)return null;
  /* 「來了 45 人，可以改章程嗎」：能開會之外，還要說這件事要幾票 */
  if(matter&&!generic&&/可以|能|可不可以|能不能|行嗎/.test(t))return ans('會議與選舉','會員 '+N+' 人、'+(Z!==null?'出席連同委託共 '+T+' 人':'出席 '+X+' 人')+'：大會可以開，'+matter+'要 '+W+' 票同意才通過',
   '人數夠開會，'+matter+'能不能通過要看票數：至少 '+W+' 票同意。\n'+quorumLine+'\n'+matter+'要出席人數三分之二以上同意（人民團體法第27條但書）；出席 '+T+' 人的三分之二'+share(T,2,3,'票')+'。'+(Z!==null?'\n'+proxyRule:'')+(legal.length?'\n'+legal.join('\n'):''),
   stat,['棄權、空白票不算同意票，也不能從出席人數裡扣掉。',proNote],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-assembly-vote');
  return ans('會議與選舉','會員 '+N+' 人、'+(Z!==null?'出席連同委託共 '+T+' 人':'出席 '+X+' 人')+'：已過半數，大會可以開',
   '可以開。會員（會員代表）大會要有會員過半數出席（人民團體法第27條）；會員 '+N+' 人的過半數是 '+K+' 人，'+who+'，已經達到。'+(over?'\n'+over:'')+(Z!==null?'\n'+proxyRule:'')+'\n表決門檻：一般議案要出席人數過半數（或較多數）同意，出席 '+T+' 人就是 '+V+' 票；修改章程、會員除名、罷免理監事、處分財產、解散等重大事項，要出席人數三分之二以上同意，也就是 '+W+' 票。',
   [law27,...(Z!==null?[P(42)]:[])],[proNote,'出席人數以簽到或報到的人數計算（人民團體會務輔導辦法第16條第1項）。'],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-assembly-quorum');
 }
 if(Y>T||(M!==null&&Y+M>T)||(M!==null&&Y===M))return null;
 const need=major?W:V,pass=Y>=need;
 const rule=major?matterLong+'要出席人數三分之二以上同意（人民團體法第27條但書）；出席 '+T+' 人的三分之二'+share(T,2,3,'票'):'一般議案要出席人數過半數同意（人民團體法第27條）；出席 '+T+' 人的過半數是 '+V+' 票';
 const pre=N===null?'\n前提是出席的 '+T+' 人已經超過全體會員的一半；沒有過半，大會就不成立。':'';
 if(pass)return ans('會議與選舉',(N!==null?'會員 '+N+' 人、':'')+'出席 '+T+' 人、同意 '+Y+' 票：'+(N!==null?(major?'達到三分之二，':'已過半數，')+'議案通過':(major?'達到出席人數三分之二':'超過出席人數的一半')+'，還要確認出席有沒有過半'),
  (N!==null?'算通過。\n'+quorumLine+'\n再看表決：':'票數有達到。\n')+rule+'，同意 '+Y+' 票'+(Y===need?'剛好達到。':'已經達到。')+pre+(legal.length?'\n'+legal.join('\n'):''),
  stat,['棄權、空白票不算同意票，也不能從出席人數裡扣掉。','大會紀錄要在閉會後30日內報請主管機關備查（人民團體會務輔導辦法第12條第2項）。'],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-assembly-vote');
 return ans('會議與選舉',(N!==null?'會員 '+N+' 人、':'')+'出席 '+T+' 人、同意 '+Y+' 票：'+(major?'沒有達到三分之二，不算通過':'沒有超過出席人數的一半，不能直接算通過'),
  (major?'不算通過。\n':'還不能算通過。\n')+(quorumLine?quorumLine+'\n再看表決：':'')+rule+'，同意只有 '+Y+' 票，還差 '+(need-Y)+' 票。'+(major?'':'\n條文寫的是「出席人數過半數或較多數之同意」；同意票沒有過半時，能不能用「較多數」認定，請洽承辦人員確認，不要自行宣布通過。')+pre+(legal.length?'\n'+legal.join('\n'):''),
  stat,['棄權、空白票不算同意票，也不能從出席人數裡扣掉。'],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-assembly-vote');
}

/* ── 「只來三分之一」「剛好一半」 ── */
function fractionAnswer(t){
 if(!/出席|來|到場|到會|簽到/.test(t)||!/可以開|能開|開得成|能不能開|可不可以開|成會|流會|算數/.test(t))return null;
 if(/同意|贊成|表決|通過|委託|決議|決定|有效|效力|重開|開到|進行到|講到|走了|離席|章程|法規|法律|規定|照哪|門檻|比較/.test(t))return null;
 const m=t.match(/\{(\d+)\/(\d+)\}/);
 const below=!m&&/(?:出席|來|到場|到會|簽到)(?:的人|人數)?(?:還)?(?:不到|未達|沒有?到|不足|沒有?超過|不滿)(?:1|一)?半/.test(t);
 const exact=false;
 if(!m&&!below)return null;
 if(m){const a=+m[1],b=+m[2];if(!(b>0)||a>b)return null;if(!new RegExp('(?:只有|只來|只到|才來|才|僅|剛好|出席|來了?|到了?)(?:了)?(?:的人)?\\{'+a+'\\/'+b+'\\}|\\{'+a+'\\/'+b+'\\}(?:的人|的會員|的理事|的監事)?(?:有來|來|出席|到)').test(t))return null}
 const board=/理事會|監事會|理監事會/.test(t)&&!/大會/.test(t);
 if(!board&&!/大會|會員/.test(t))return null;
 const b=/監事會/.test(t)&&!/理事會/.test(t)?'監事':'理事';
 const zh=n=>'零一二三四五六七八九十'[n]||String(n);
 const half1=m&&m[1]==='1'&&m[2]==='2';
 if(m&&+m[1]/+m[2]>0.5){ /* 例如「三分之二出席可以開嗎」：已經超過一半 */
  const fr=zh(+m[2])+'分之'+zh(+m[1]);
  if(board)return ans('會議與選舉','出席'+fr+'：已經過半數，'+b+'會可以開','可以開。'+b+'會要有'+b+'過半數出席才能開會（人民團體法第29條第2項、人民團體會務輔導辦法第16條）；'+fr+'已經超過一半。\n表決時，要出席人數過半數（或較多數）同意才通過。'+b+'要親自出席，不能委託別人代理（人民團體法第31條）。',[P(29),G(16)],[],BOARD_ACT,'calc-fraction');
  return ans('會議與選舉','出席'+fr+'：已經過半數，會員大會可以開','可以開。會員（會員代表）大會要有會員過半數出席（人民團體法第27條）；'+fr+'已經超過一半。\n表決門檻：一般議案要出席人數過半數（或較多數）同意；修改章程、會員除名、罷免理監事、處分財產、解散等重大事項，要出席人數三分之二以上同意。',[P(27)],[],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-fraction');
 }
 const label=below?'出席不到一半':exact||half1?'只到一半':'只到'+zh(+m[2])+'分之'+zh(+m[1]);
 const why=below?'過半數是要超過一半，不到一半當然不夠。':exact||half1?'過半數是要超過一半，剛好一半不算。':zh(+m[2])+'分之'+zh(+m[1])+'沒有超過一半。';
 if(board)return ans('會議與選舉',label+'：沒有過半數，'+b+'會不能開',
  '不能開。'+b+'會要有'+b+'過半數出席才能開會、作成決議（人民團體法第29條第2項、人民團體會務輔導辦法第16條）；'+why+'\n例如'+b+'9人，至少要5人出席。'+b+'要親自出席，不能委託別人代理（人民團體法第31條）。',
  [P(29),G(16)],[],BOARD_ACT,'calc-fraction');
 return ans('會議與選舉',label+'：沒有過半數，會員大會不能開',
  '不能開。會員（會員代表）大會要有會員過半數出席（人民團體法第27條）；'+why+'\n例如會員100人，至少要51人出席。不能親自出席的會員，可以用書面委託其他會員代理，每位會員只能代理一人（人民團體法第42條），受委託出席的也算在出席人數裡。\n人數不足時不能作成決議，請重新發通知、改期再開；不能因為是第二次開會，就自己降低出席門檻。',
  [P(27),P(42)],['職業團體另有限制：委託出席人數不得超過親自出席人數的三分之一（人民團體法第38條）。'],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-fraction');
}

/* ══ 2026-12-23：把民眾自己講的日期、人數算清楚 ══
   依據（均已核對 data/statutes.json.gz 原文）：
   - 任期、起算日：人民團體法第20條；人民團體選舉罷免辦法第21條、第28條；民法第121條第2項（期間的末日是相當日的前一日）
   - 通知期限：人民團體法第26條；人民團體會務輔導辦法第10條、第11條
   - 候補、監事名額：人民團體法第17條；人民團體會務輔導辦法第9條
   - 發起人數：人民團體法第8條；選舉以得票多寡為序：人民團體選舉罷免辦法第15條；委託：人民團體法第42條、選舉罷免辦法第7條 */
const WD={'一':0,'二':1,'三':2,'四':3,'五':4,'六':5,'日':6,'天':6};
const dayOf=today=>new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()));
const roc=d=>(d.getUTCFullYear()-1911)+'年'+(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日';
const short=(d,T)=>(d.getUTCFullYear()!==T.getUTCFullYear()?roc(d):(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日');
const week=d=>'星期'+'日一二三四五六'[d.getUTCDay()];
/* 今天、下禮拜五、明年3月18日 → 寫成日期，後面的算法就能用 */
function relDates(t,today){
 const T=dayOf(today),md=d=>short(d,T),dow=(T.getUTCDay()+6)%7;
 return t.replace(/(大後|後|明|今|昨|前)(?:天|日)(?!晚上?開到)/g,(m,a)=>md(addDays(T,{'大後':3,'後':2,'明':1,'今':0,'昨':-1,'前':-2}[a])))
  .replace(/(上上|下下|上|下|這|本)?(?:個)?(?:禮拜|星期|週|周)([一二三四五六日天])/g,(m,a,b)=>{const off={'上上':-14,'下下':14,'上':-7,'下':7}[a]||0;let d=addDays(T,off-dow+WD[b]);if(!a&&d<T)d=addDays(d,7);return md(d)})
  .replace(/(下下|下|這|本|上)(?:個)?月(\d{1,2})[日號]/g,(m,a,b)=>{const k={'下下':2,'下':1,'上':-1}[a]||0,d=new Date(Date.UTC(T.getUTCFullYear(),T.getUTCMonth()+k,+b));return d.getUTCDate()===+b?md(d):m})
  .replace(/(前|去|今|明|後)年(?=\d{1,2}月)/g,(m,a)=>(T.getUTCFullYear()-1911+{'前':-2,'去':-1,'今':0,'明':1,'後':2}[a])+'年');
}
/* 只講「1月18日」又早就過了的，指的是明年的 */
const upcoming=(b,T)=>{if(b.style==='none'&&(T-b.dt)/864e5>45){b.dt=new Date(Date.UTC(b.dt.getUTCFullYear()+1,b.dt.getUTCMonth(),b.dt.getUTCDate()));b.style='roc'}return b};
const DATEQ=/最晚|最慢|最遲|最快|最早|哪一?天|何時|什麼時候|幾號|期限|多久|幾天|以前|之前|前要|來得及|趕得及|來不及|到期|屆滿|可以嗎|行嗎/;
function noticeAnswer(t,today){
 if(!/通知|來得及|趕得及|來不及/.test(t)||/臨時|緊急|紀錄|記錄|改期|取消|補助|報名|成立大會|籌備/.test(t))return null;
 /* 「下禮拜五要開理事會，今天通知來得及嗎」：兩個日期，一個是開會那天、一個是寄通知那天 */
 let send=null;{const m=t.match(/(?:\d{2,4}年)?\d{1,2}月\d{1,2}[日號](?:才|再|就|馬上|去|要|想到|想起來?|記得|準備|開始|能|可以)*(?:寄|發|通知|送)/);if(m){const d=findDates(m[0],today),r=t.replace(m[0],'通知'),e=findDates(r,today);if(d.length===1&&e.length===1){send=d[0];t=r}}}
 const ds=findDates(t,today);if(ds.length!==1)return null;
 const T=dayOf(today),b=upcoming(ds[0],T),D=b.dt,f=x=>fmt(x,b),asm=/大會/.test(t),brd=/理事會|監事會|理監事會/.test(t);
 if(asm===brd||!/訂在|定在|排在|要開|召開|開會|舉行|日開|號開|是在|開大會|開理|開監|大會|理事會|監事會/.test(t))return null;
 const n=asm?15:7,L=addDays(D,-n),left=Math.round((L-T)/864e5),who=asm?'會員大會':/監事會/.test(t)&&!/理/.test(t)?'監事會':'理事會',past=left<0,fast=addDays(T,n);
 if(send){ /* 沒講年份的寄件日：取開會日以前最近的那一天 */ if(send.style==='none'){let s=new Date(Date.UTC(D.getUTCFullYear(),send.dt.getUTCMonth(),send.dt.getUTCDate()));if(s>D)s=new Date(Date.UTC(D.getUTCFullYear()-1,send.dt.getUTCMonth(),send.dt.getUTCDate()));send=s}else send=send.dt}
 if(send&&D>=T){
  const okS=send<=L,day=x=>(+x===+T?'今天（'+f(x)+'）':f(x));
  return ans('會議與選舉',who+'訂在 '+f(D)+'，'+day(send)+'寄通知：'+(okS?'來得及，最晚 '+f(L)+' 前寄出就可以':'太晚了，最晚要在 '+f(L)+' 前寄出'),
   (okS?'來得及。\n':'照一般期限來不及。\n')+(asm?'會員大會要在15日前通知各會員，並報請主管機關派員列席（人民團體法第26條、人民團體會務輔導辦法第10條）。':'理事會、監事會要在7日前通知各應出席人員（人民團體會務輔導辦法第11條）。')+'從 '+f(D)+' 往前推'+n+'天是 '+f(L)+'，那一天或更早就要寄出。\n'
   +(okS?'通知上要寫會議種類、時間、地點和議程。'+(asm?'\n理事會也要在同一天以前審定會員名冊（同辦法第10條）。':''):day(send)+'才寄的話，開會最快要排到 '+f(addDays(send,n))+'。\n只有因為緊急事故召集臨時會議，才可以在開會前一日把通知送達。'),
   asm?[P(26),G(10)]:[G(11)],['期間怎麼起算如果有疑義，提早寄最保險。'],[{label:'算每一步的期限',view:'meet',sub:'m-dates'},...CONTACT],'calc-notice');
 }
 if(D<T)return ans('會議與選舉',who+' '+f(D)+'：通知要在 '+f(L)+' 前寄出',
  (asm?'會員大會要在15日前通知各會員，並報請主管機關派員列席（人民團體法第26條、人民團體會務輔導辦法第10條）。':'理事會、監事會要在7日前通知各應出席人員（人民團體會務輔導辦法第11條）。')+'\n從 '+f(D)+' 往前推'+n+'天是 '+f(L)+'，那一天或更早就要寄出。這個日期已經過了；如果是要補辦或改期，請告訴小屏新的開會日期，小屏再幫您算。',asm?[P(26),G(10)]:[G(11)],[],[{label:'算每一步的期限',view:'meet',sub:'m-dates'},...CONTACT],'calc-notice');
 return ans('會議與選舉',who+'訂在 '+f(D)+'：'+(past?'照一般期限已經來不及，最快要改到 '+f(fast):'通知最晚 '+f(L)+'（'+week(L)+'）前寄出'),
  (past?'今天是 '+f(T)+'，照規定已經來不及了。\n':left===0?'今天就是最後一天，請馬上寄出。\n':'來得及，還有 '+left+' 天。\n')
  +(asm?'會員大會要在15日前通知各會員，並報請主管機關派員列席（人民團體法第26條、人民團體會務輔導辦法第10條）。':'理事會、監事會要在7日前通知各應出席人員（人民團體會務輔導辦法第11條）。')+'從 '+f(D)+' 往前推'+n+'天是 '+f(L)+'，那一天或更早就要寄出。\n'
  +(past?'還沒有寄通知的話，請改期：今天就寄，最快也要排到 '+f(fast)+' 以後。\n只有因為緊急事故召集臨時會議，才可以在開會前一日把通知送達。':'通知上要寫會議種類、時間、地點和議程。'+(asm?'\n理事會也要在同一天以前審定會員名冊（同辦法第10條）。':'')),
  asm?[P(26),G(10)]:[G(11)],['期間怎麼起算如果有疑義，提早寄最保險。'],[{label:'算每一步的期限',view:'meet',sub:'m-dates'},...CONTACT],'calc-notice');
}
/* 「最快哪天可以開」「月底前來得及開大會嗎」 */
function earliestAnswer(t,today){
 if(!/最快|最早|來得及|趕得及|趕得上|來不及/.test(t)||/過期|已經過|過了|超過|通知|紀錄|記錄|報|送|補助|成立大會|臨時|預算|決算|撤銷|罰|如果|沒開|沒有開|先通過|勸募|募款|捐款|救災|申請|到期|屆滿|任期|任滿/.test(t)||/\d月\d/.test(t))return null;
 const asm=/大會|改選/.test(t),brd=!asm&&/理事會|監事會|理監事會/.test(t);if(!asm&&!brd)return null;
 const T=dayOf(today),n=asm?15:7,E1=addDays(T,n),f=d=>short(d,T);
 return ans('會議與選舉','今天就發通知的話，'+(asm?'會員大會':'理事會、監事會')+'最快 '+f(E1)+'（'+week(E1)+'）才能開',
  '今天是 '+f(T)+'。'+(asm?'會員大會要在15日前通知會員（人民團體法第26條），今天寄出，最快排在 '+f(E1)+'。':'理事會、監事會要在7日前通知（人民團體會務輔導辦法第11條），今天寄出，最快排在 '+f(E1)+'。')
  +(asm?'\n開大會前還有兩件事也要趕上：\n1. 理事會要在大會15日前審定會員名冊（同辦法第10條）；要先開理事會的話，理事會本身也要7日前通知（同辦法第11條），兩段加起來大約要'+(n+7)+'天，也就是 '+f(addDays(T,n+7))+' 左右。\n2. 報請縣府派員列席（人民團體法第26條）。':'')
  +(/改選/.test(t)?'\n改選要在任期屆滿前一個月內辦（人民團體選舉罷免辦法第21條）；確實來不及，請在屆滿前向縣府申請延長，最多延3個月。':''),
  asm?[P(26),G(10),G(11),...(/改選/.test(t)?[E(21)]:[])]:[G(11)],[],[{label:'算每一步的期限',view:'meet',sub:'m-dates'},...CONTACT],'calc-earliest');
}
/* 「111年12月20日改選，任期4年，什麼時候到期」 */
function termEndAnswer(t,today){
 if(!/改選|選出|選的|選上|當選|就任|上任|接任|第1次理事會|第一次理事會|成立|任期.{0,6}(?:從|自)|起算|開始/.test(t)||!/到期|屆滿|期滿|滿|什麼時候.{0,4}(?:要|該|再)?改選|何時.{0,4}改選|下一?次改選|(?:哪一?天|幾月|幾號|哪一?年).{0,6}(?:改選|到)|(?:做|當|任期|任|算)?到(?:什麼時候|何時|哪一?天|哪時|幾月|幾號)/.test(t))return null;
 if(/補選|遞補|延長|延後|拖|通知|紀錄|報/.test(t))return null;
 let m=t.match(/(?:民國)?(\d{2,3}|20\d{2})年(\d{1,2})月(?:(\d{1,2})[日號]?)?/);if(!m)return null;
 let y=+m[1];if(y<200)y+=1911;const mo=+m[2],d=m[3]?+m[3]:0;if(!(mo>=1&&mo<=12)||d>31)return null;
 const pre=t.slice(0,m.index),post=t.slice(m.index+m[0].length);
 if(/(?:到|至|屆滿日?|到期日?|期滿|為止)(?:是|在|為)?$/.test(pre)||/^(?:就|才|會|要|是)?(?:這一?屆|本屆|理監事|理事長|理事|監事|我們)?(?:的)?(?:任期)?(?:就|才|會|要)?(?:到期|到了?(?=[，,。 ]|$|什麼|何|要)|屆滿|期滿|滿期|任滿|為止|結束)/.test(post)||!/^.{0,12}(?:改選|選出|選的|選上|當選|就任|上任|接任|理事會|成立|選|開始|起)/.test(post))return null; /* 「任期到3月15日」說的是期滿那天，不是改選那天 */
 const S0=new Date(Date.UTC(y,mo-1,d||1));if(d&&S0.getUTCMonth()!==mo-1)return null;
 const T=dayOf(today),rest=t.slice(0,m.index)+t.slice(m.index+m[0].length),yy=rest.match(/(?:任期|1任|一任|1屆|一屆|做|當|任)(?:是|有|為)?(\d)年|(\d)年1?一?(?:任|屆)|(\d)年任期/),n=yy?+(yy[1]||yy[2]||yy[3]):0;
 if(n&&(n<1||n>4))return null;
 const first=/第1次理事會|第一次理事會|任期.{0,6}(?:從|自)|起算|開始/.test(t),end=k=>addDays(addMonths(S0,12*k),-1);
 const st=roc(S0).replace(d?/$^/:/\d+日$/,''),law='任期從這一屆第一次理事會開會那天起算（人民團體選舉罷免辦法第28條）'+(first?'':'，不是改選大會那天；兩個會不是同一天開的話，請改用第一次理事會的日期')+'。';
 const line=k=>{const e=end(k);return d?roc(e):(e.getUTCMonth()===mo-1||true)?(y+k-1911)+'年'+mo+'月':''};
 const ks=n?[n]:[3,4];
 const e=end(ks[ks.length-1]),win=addDays(addMonths(e,-1),1);
 if(!n)return ans('會議與選舉',st+(first?'起算':'改選')+'：任期3年的到 '+line(3)+'，任期4年的到 '+line(4),
  '要看章程寫的任期是幾年，最長不能超過4年（人民團體法第20條）：\n• 任期3年：到 '+line(3)+'\n• 任期4年：到 '+line(4)+'\n'+law+'\n改選要在屆滿前一個月內辦（同辦法第21條）。',[P(20),E(28),E(21)],[],[{label:'算改選的日期',view:'meet',sub:'m-dates'},...CONTACT],'calc-term-end');
 const over=d?e<T:(y+n)*12+mo<T.getUTCFullYear()*12+T.getUTCMonth()+1,soon=d&&!over&&win<=T;
 return ans('會議與選舉',st+(first?'起算':'改選')+'、任期 '+n+' 年：到 '+line(n)+(d?' 屆滿':'左右屆滿')+(over?'，已經過了':soon?'，現在就要改選':''),
  (d?'任期 '+n+' 年，算到 '+line(n)+' 屆滿；改選要在 '+roc(win)+' 到 '+roc(e)+' 之間辦（任期屆滿前一個月內，人民團體選舉罷免辦法第21條）。\n':'大約在 '+line(n)+'屆滿，改選要在屆滿前一個月內辦（人民團體選舉罷免辦法第21條）。'+(over?'':'給小屏完整的日期，可以算得更準。')+'\n')
  +law+(over?'\n這一天已經過了：還沒有改選的話，請儘快辦理，並先打電話向縣府承辦人員說明。':soon?'\n今天是 '+roc(T)+'，已經在改選期間內。會員大會要15日前通知，今天寄出最快 '+roc(addDays(T,15))+' 才能開'+(addDays(T,15)>e?'，已經超過屆滿日，請馬上向縣府申請延長':'')+'。':'')+(over?'':'\n確實有困難，可以在屆滿前向縣府申請延長，最多3個月。'),
  [E(21),E(28),P(20)],[],[{label:'算改選的日期',view:'meet',sub:'m-dates'},...CONTACT],'calc-term-end');
}
/* 2026-12-23：「任期到今年底，現在要做什麼」：算出任期最後一天，再看今天走到哪一步 */
function termNowAnswer(t,today){
 if(!/任期|這[一1]?屆|本屆/.test(t)||!/到|滿|結束/.test(t)||/補選|延長|延後|拖|連任|幾年|幾次|幾屆|預算|決算|證書|過了|已經(?:到|滿)|沒(?:有)?改選|會員代表/.test(t))return null;
 if(!/做什麼|怎麼辦|辦什麼|準備|接下來|要開始|來得及|要注意|該做|要怎麼/.test(t))return null;
 const T=dayOf(today),Y=T.getUTCFullYear(),M=T.getUTCMonth(),eom=(y,k)=>new Date(Date.UTC(y,k+1,0)),x=relDates(t,today);let D=null,rough=false,m;
 if((m=t.match(/(今|明|後)?年(?:年)?底/)))D=eom(Y+({'明':1,'後':2}[m[1]]||0),11);
 else if(!/\d月底/.test(t)&&(m=t.match(/(下下|下|這|本)?個?月底/)))D=eom(Y,M+({'下下':2,'下':1}[m[1]]||0));
 else if(/\d月\d{1,2}[日號]?/.test(x)){const ds=findDates(x,today);if(ds.length!==1)return null;D=upcoming(ds[0],T).dt}
 else if((m=x.match(/(?:(\d{2,3})年)?(\d{1,2})月(?:底|到|就|會|要|滿|屆滿|結束|任滿)/))){const mo=+m[2];if(mo<1||mo>12)return null;let y=m[1]?+m[1]+1911:Y;if(!m[1]&&!/今年/.test(t)&&mo-1<M)y++;D=eom(y,mo-1);rough=!/底/.test(m[0])}
 else if((m=t.match(/(下下|下|這|本)個?月/))){D=eom(Y,M+({'下下':2,'下':1}[m[1]]||0));rough=true}
 if(!D)return null;
 const f=d=>short(d,T),isLast=D.getUTCDate()===eom(D.getUTCFullYear(),D.getUTCMonth()).getUTCDate(),start=isLast?new Date(Date.UTC(D.getUTCFullYear(),D.getUTCMonth(),1)):addDays(addMonths(D,-1),1);
 const left=Math.round((D-T)/864e5);if(left<-400||left>400)return null;
 const fast=addDays(T,15),ext=isLast?eom(D.getUTCFullYear(),D.getUTCMonth()+3):addMonths(D,3),day=f(D)+(rough?'（先用月底來算）':'');
 const late=left>=0&&fast>D,inside=left>=0&&T>=start,past=left<0;
 const title='任期到 '+f(D)+'：'+(past?'已經過了，請馬上排改選，並先打電話向縣府說明':late?'今天寄通知，最快 '+f(fast)+' 才能開會員大會，來不及在屆滿前改選，請馬上向縣府申請延長':inside?'現在就要改選，會員大會請排在 '+f(fast)+' 到 '+f(D)+' 之間':'改選要在 '+f(start)+' 到 '+f(D)+' 之間辦，現在先準備');
 const steps=[late?'申請延長：在屆滿前寫公文向縣府說明原因，最多延長3個月，也就是到 '+f(ext)+'（人民團體選舉罷免辦法第21條）。':past?'先打縣府總機 08-7320415 找承辦人員，說明還沒改選的原因和預計的日期。':null,
  '開理事會（7日前通知）：審定會員名冊、決定選票的格式、排好選務人員（人民團體會務輔導辦法第11條、人民團體選舉罷免辦法第5條、第6條）。',
  '寄會員大會的通知：15日前寄給每一位會員，並報請縣府派員列席（人民團體法第26條）。'+(left>=0&&T<start?'大會排在 '+f(start)+' 到 '+f(D)+' 之間，通知最晚 '+f(addDays(D,-15))+' 前寄出。':'今天寄，最快 '+f(fast)+' 開會；理事會還沒開的，前後大約要22天，也就是 '+f(addDays(T,22))+' 左右。'),
  '會員大會選出理事、監事；閉會後第7日起到第15日內開理事會，選出理事長（人民團體選舉罷免辦法第12條）。',
  '選完30日內把名冊和紀錄報縣府（人民團體法第54條）；新任理事長就任後15日內完成交接（人民團體會務輔導辦法第18條）。'].filter(Boolean);
 return ans('會議與選舉',title,'理事、監事要在任期屆滿前一個月內改選（人民團體選舉罷免辦法第21條）。任期到 '+day+'，改選的期間是 '+f(start)+' 到 '+f(D)+'。今天是 '+f(T)+(left>=0?'，還有 '+left+' 天':'')+'。\n\n接下來照順序做：\n'+steps.map((v,i)=>(i+1)+'. '+v).join('\n')
  +(late||past?'':'\n\n確實有困難，可以在屆滿前申請延長，最多3個月。')+(rough?'\n任期正確的日期，看上次的當選證明書，或問縣府承辦人員。':''),
  [E(21),P(26),E(5),E(6),E(12),G(11),P(54),G(18)],[],[{label:'算改選每一步的日期',view:'meet',sub:'m-dates'},...CONTACT],'calc-term-now');
}
/* 「章程寫理事15人，只找得到9個，可以先選9個嗎」 */
function seatShortAnswer(t){
 if(!/理事/.test(t)||!/只(?:找得?到|湊得?到|有)|找不到|湊不(?:到|齊)/.test(t)||!/願意|當|選|章程|名額/.test(t)||/出席|到場|開會|剩|辭|來了|出缺/.test(t))return null;
 const a=t.match(new RegExp('理事(?!長)(?:要|是|有|設|為)?(\\d{1,2})'+U)),b=t.match(/只(?:找得?到|湊得?到|有)(\d{1,2})/);if(!a||!b)return null;
 const N=+a[1],K=+b[1];if(N<9||N>15||K>=N||K<1)return null;
 const best=K>=9?(K%2?K:K-1):9,cap=Math.floor(best/3)%2?Math.floor(best/3):Math.floor(best/3)-1;
 return ans('組織與名額','先改章程再選：章程寫理事 '+N+' 人，就要選出 '+N+' 人，不能先選 '+K+' 個',
  '• 名額是章程的內容。要改少，得先開會員大會修改章程：過半數出席，出席的人三分之二以上同意（人民團體法第27條），30日內報縣府核備（人民團體法第54條）。\n• 可以改成幾人：理事至少9人，而且要是奇數（人民團體會務輔導辦法第9條）。'+(K>=9?'您現在找得到 '+K+' 位，最多可以改成 '+best+' 人。':'您現在只有 '+K+' 位，還不到最低的9人，要再找 '+(9-K)+' 位以上。')+'\n• 監事要一起改：監事不能超過理事的三分之一（人民團體法第17條），理事 '+best+' 人時，監事最多 '+cap+' 人。\n• 能不能在同一次大會先通過修章、再照新名額選，法規沒有寫，請先問承辦人員：縣府總機 08-7320415。\n\n另外，理事不用自己報名：選票可以印全體會員的名字讓大家圈選（人民團體選舉罷免辦法第6條）；選上不想當的，可以當場或在就任前用書面放棄（同辦法第15條）。',
  [P(27),P(54),G(9),P(17),E(6),E(15)],[],CONTACT,'calc-seat-short');
}
/* 「9個理事來了4個，2個用視訊，可以開嗎」：視訊算不算，要看章程有沒有寫 */
function videoQuorum(t){
 if(!/視訊|線上|遠端/.test(t)||!/理事|監事/.test(t)||/大會|選/.test(t))return null;
 const who=/監事/.test(t)&&!/理事(?!長)/.test(t)?'監事':'理事',W=who==='理事'?'理事(?!長)':'監事';
 const n=t.match(new RegExp('(\\d{1,2})(?:個|位|名|席)?'+W))||t.match(new RegExp(W+'(?:會)?(?:有|共|是|總共)?(\\d{1,2})')),v=t.match(/(\d{1,2})(?:個人|個|位|人|名)?(?:是|用|在|走|從)?(?:視訊|線上|遠端)/)||t.match(/(?:視訊|線上|遠端)(?:的)?(?:有|來)?(\d{1,2})/);
 if(!n||!v)return null;const a=t.replace(n[0],'#').replace(v[0],'#').match(/(?:來了?|到了?|現場(?:有|來|到)?|出席)(?:的)?(?:有)?(\d{1,2})/)||t.replace(n[0],'#').replace(v[0],'#').match(/(\d{1,2})(?:個|位|人|名)?(?:到場|到現場|來現場|在現場|現場)/);if(!a)return null;
 const N=+n[1],V=+v[1],A=+a[1],need=half(N),all=A+V;if(N<3||N>35||A>N||all>N)return null;
 const law='人民團體的章程，可以寫明理事會、監事會用視訊會議召開（人民團體法第29條）。',r=A>=need?'ok':all>=need?'charter':'no';
 return ans('會議與選舉',who+' '+N+' 人、現場 '+A+' 人、視訊 '+V+' 人：'+(r==='ok'?'現場已經過半數，可以開會':r==='charter'?'章程有寫可以用視訊開會，算 '+all+' 人，可以開；沒有寫，只算現場 '+A+' 人，不到過半數，不能開':'就算加上視訊也只有 '+all+' 人，不到過半數，不能開'),
  who+' '+N+' 人，要過半數出席，也就是至少 '+need+' 人（人民團體法第29條）。\n• '+law+'\n• 章程有寫：用視訊參加的 '+V+' 人也算出席，一共 '+all+' 人'+(all>=need?'，可以開會；決議要出席的人過半數或較多數同意。':'，還是不夠。')+'\n• 章程沒有寫：只能算到場的 '+A+' 人'+(A>=need?'，已經夠了。':'，不夠開會，通過的案子不能算數。')
  +(r==='ok'?'':'\n\n請先翻章程看有沒有寫。沒有寫或人數不夠的，另外訂日期、7日前重新通知（人民團體會務輔導辦法第11條），把案子再提出來表決一次；以後想用視訊開會，要先修改章程。'),
  [P(29),...(r==='ok'?[]:[G(11)])],[],BOARD_ACT,'calc-video-quorum');
}
/* 「115年6月任期到，什麼時候要改選」：只講到月份 */
function expiryMonthAnswer(t,today){
 if(!/改選|選舉/.test(t)||/補選|延長|延後|拖|合作社|公會/.test(t))return null;
 const m=t.match(/(?:民國)?(\d{2,3}|20\d{2})年(\d{1,2})月(?!\d)(?:底|初|中)?(?:的)?(?:時候)?.{0,4}(?:任期)?(?:就|會|要)?(?:到期|到了?(?=[，,。 ]|$|什麼|何|要)|屆滿|期滿|任滿|滿)/)||t.match(/(?:任期|做|當|任)(?:到|至)(?:民國)?(\d{2,3}|20\d{2})年(\d{1,2})月(?!\d)/);
 if(!m)return null;
 let y=+m[1];if(y<200)y+=1911;const mo=+m[2];if(!(mo>=1&&mo<=12))return null;
 const T=dayOf(today),now=T.getUTCFullYear()*12+T.getUTCMonth()+1,k=y*12+mo,ym=n=>(Math.floor((n-1)/12)-1911)+'年'+((n-1)%12+1)+'月',past=k<now,soon=!past&&k-now<=1;
 return ans('會議與選舉','任期到 '+ym(k)+'：改選要在屆滿前一個月內辦，大約是 '+ym(k-1)+' 到 '+ym(k)+(past?'；這段時間已經過了，請儘快改選':soon?'；現在就要準備了':''),
  '理事、監事要在任期屆滿前一個月內辦理改選（人民團體選舉罷免辦法第21條第1項）。例如 '+ym(k)+'15日屆滿，就是 '+ym(k-1)+'16日到 '+ym(k)+'15日之間要開完大會、選好。給小屏完整的日期，可以算到哪一天。\n'
  +(past?'今天是 '+roc(T)+'，已經超過了：請馬上打電話跟承辦人員說明，並儘快召開會員大會改選。沒有改選，縣府可以限期改善（人民團體法第58條），也會影響申請補助。\n':'')
  +'要先報縣府嗎：改選不用先申請核准，但會員大會要在15日前通知會員，並報請縣府派員列席（人民團體法第26條）；選完以後，30日內報大會紀錄和新的理監事名冊。\n確實有困難、沒辦法如期改選的，才要在屆滿前向縣府申請延長，最多3個月。',
  past?[E(21),P(26),P(54),P(58)]:[E(21),P(26),P(54)],[],[{label:'算改選的日期',view:'meet',sub:'m-dates'},...CONTACT],'calc-expiry-month');
}
/* 「大會11月30日開的，紀錄還沒送，會怎樣」：先看期限過了沒 */
function minutesStatus(t,today){
 if(!/大會/.test(t)||!/紀錄|記錄/.test(t)||!/還沒|沒有?(?:送|報|寄|交)|忘(?:記|了)|來得及|會怎樣|怎麼辦/.test(t)||/理事會|監事會|合作社|公會|通知|簽名|沒(?:有)?(?:寫|做)/.test(t))return null;
 const T=dayOf(today),ds=findDates(t,today);if(ds.length!==1)return null;const b=ds[0];let D=b.dt;
 if(b.style==='none'&&D>T)D=new Date(Date.UTC(D.getUTCFullYear()-1,D.getUTCMonth(),D.getUTCDate()));if(D>T)return null;
 const L=addDays(D,30),left=Math.round((L-T)/864e5),f=d=>short(d,T);
 return ans('會議與選舉','大會 '+f(D)+' 開的，紀錄最晚 '+f(L)+' 前要報縣府：'+(left>=0?'還來得及，還有 '+left+' 天':'已經超過 '+(-left)+' 天，請趕快補送'),
  '會員（會員代表）大會的會議紀錄，要在閉會後30日內報請主管機關備查（人民團體會務輔導辦法第12條第2項）。'+f(D)+' 閉會，第30天是 '+f(L)+'。\n'
  +(left>=0?'還沒有過期，現在整理好送出去就可以。紀錄要寫開會日期、出缺席狀況和決議；有改選或修改章程的，名冊和章程也要在30日內報核備（人民團體法第54條）。':'法規沒有寫逾期會怎麼罰，但沒有照規定報，縣府可以警告或限期改善（人民團體法第58條），也可能影響補助。請馬上補送，函文裡說明晚送的原因，不要更改開會日期。')+'\n送的時候用掛號，或到縣府當面交、留下收件的證明。',
  left>=0?[G(12),P(54)]:[G(12),P(58)],[],[{label:'下載會議紀錄範本',view:'forms',sub:'常年會'},...CONTACT],'calc-minutes-status');
}
/* 「112年立案，現在可以申請補助嗎」：立案滿一年了沒 */
function subsidyAge(t,today){
 if(!/補助/.test(t)||!/立案|成立/.test(t)||!/可以|能|能不能|資格|嗎/.test(t)||/勸募|合作社|公會|核銷/.test(t))return null;
 const m=t.match(/(?:民國)?(\d{2,3}|20\d{2})年(?:(\d{1,2})月)?.{0,4}(?:立案|成立)|(?:立案|成立)(?:於|在|是)?(?:民國)?(\d{2,3}|20\d{2})年(?:(\d{1,2})月)?/);if(!m)return null;
 let y=+(m[1]||m[3]);if(y<200)y+=1911;const mo=+(m[2]||m[4]||0),T=dayOf(today),now=T.getUTCFullYear()*12+T.getUTCMonth()+1;if(y>T.getUTCFullYear()||y<1950||mo>12)return null;
 const months=mo?now-(y*12+mo):null,full=mo?months>12:T.getUTCFullYear()-y>=2,none=mo?months<12:y===T.getUTCFullYear(),age=T.getUTCFullYear()-y;
 return ans('補助',(y-1911)+'年'+(mo?mo+'月':'')+'立案：'+(full?'已經滿一年，這一項符合；還要看其他四項有沒有問題':none?'還沒有滿一年，現在還不能申請縣府補助':'滿一年了沒有，要看證書上的日期'),
  '縣府補助要點規定，有下面任何一種情形就不予補助（屏東縣政府對民間團體補助經費作業要點第5點）：\n1. 立案未滿一年'+(full?'（您們立案大約 '+age+' 年，沒有問題）':'')+'。\n2. 一年沒有召開會員（代表）大會。\n3. 任期屆滿沒有改選。\n4. 被限期整理。\n5. 財務資料沒有依規定陳報。\n五項都沒有問題，就可以準備實施計畫、經費概算明細表、申請函和申請單位聲明書來申請（同要點第6點）；要向哪個單位申請、什麼時候收件，看當年度的公告。',
  [GP(5),GP(6)],[],[...CONTACT],'calc-subsidy-age');
}
/* 「任期到12月31日，可以拖到明年2月再改選嗎」 */
function delayAnswer(t,today){
 if(!/任期|屆滿|到期/.test(t)||!/拖|延|晚一?點|之後再|等到|再改選|過了再/.test(t)||!/改選|選/.test(t))return null;
 const T=dayOf(today),ds=findDates(t,today);if(!ds.length)return null;
 const b=upcoming(ds[0],T),D=b.dt,f=x=>fmt(x,b),lim=addMonths(D,3),rest=t.slice(t.search(/拖|延|等到|晚|再/));
 const m=rest.match(/(?:(\d{2,3})年)?(\d{1,2})月(?:(\d{1,2})[日號])?/);let tgt=null;
 if(m){let y=m[1]?+m[1]+1911:D.getUTCFullYear();tgt=new Date(Date.UTC(y,+m[2]-1,m[3]?+m[3]:1));if(!m[1]&&tgt<D)tgt=new Date(Date.UTC(y+1,+m[2]-1,m[3]?+m[3]:1))}
 const far=tgt&&tgt>lim,lastDay=new Date(Date.UTC(D.getUTCFullYear(),D.getUTCMonth()+1,0)).getUTCDate(),start=D.getUTCDate()===lastDay?new Date(Date.UTC(D.getUTCFullYear(),D.getUTCMonth(),1)):addDays(addMonths(D,-1),1);
 return ans('會議與選舉','任期到 '+f(D)+'：不能自己拖，要先申請縣府核准延長，最多延到 '+f(lim),
  (far?'不可以拖那麼久。':'不能自己決定延後。')+'理事、監事要在任期屆滿前一個月內改選，也就是 '+f(start)+' 到 '+f(D)+' 之間（人民團體選舉罷免辦法第21條第1項）。\n確實有困難的，可以申請主管機關核准延長，期限不得超過3個月，最晚到 '+f(lim)+(tgt?far?'；您說的時間已經超過這個上限。':'；您說的時間在這個範圍內，但要先拿到核准。':'。')+'\n請在屆滿前發文給縣府，寫明為什麼不能如期改選、預計哪一天開會。沒有申請就拖過任期，縣府可以警告、限期改善，嚴重的可以撤免職員、限期整理（人民團體法第58條）。',
  [E(21),P(58)],[],[{label:'算改選的日期',view:'meet',sub:'m-dates'},...CONTACT],'calc-term-delay');
}
/* 名額、人數 */
function countAnswer(t,today){
 let m;const dirN=(m=t.match(new RegExp('理事(?!長)(?:有|是|共|設)?(\\d{1,2})'+U)))||(m=t.match(/(\d{1,2})(?:個|位|名|席)理事(?!長)/))?+m[1]:null,supN=(m=t.match(new RegExp('監事(?:可以|能|有|是|共|設)*(\\d{1,2})'+U)))||(m=t.match(/(\d{1,2})(?:個|位|名|席)監事/))?+m[1]:null;
 const okD=n=>n>=9&&n<=15&&n%2===1,seatNote=n=>okD(n)?'':'\n另外提醒：理事至少9人、最多15人，而且要是奇數（人民團體會務輔導辦法第9條、人民團體法第17條），'+n+' 人不符合，請先核對章程。';
 /* 候補可以幾個 */
 if(/候補/.test(t)&&/幾|多少|最多|上限|可以(?:選|設|有)?\d/.test(t)&&(dirN||supN)&&!/遞補|出缺|辭|走了|剩|補選|票|順序/.test(t)){
  const L=[];if(dirN)L.push(['理事',dirN,Math.floor(dirN/3)]);if(supN)L.push(['監事',supN,Math.floor(supN/3)]);
  if(L.some(x=>x[1]<3||x[1]>35))return null;
  return ans('組織與名額',L.map(x=>x[0]+' '+x[1]+' 人：候補'+x[0]+'最多 '+x[2]+' 人').join('；'),
   L.map(x=>'候補'+x[0]+'最多 '+x[2]+' 人：'+x[1]+' 人的三分之一'+(x[1]%3?'是 '+(Math.round(x[1]/3*10)/10)+'，不能超過，所以是 '+x[2]+' 人':'是 '+x[2]+' 人')+'。').join('\n')+'\n候補理事、候補監事的名額，不得超過理事、監事名額的三分之一（人民團體法第17條第1項第5款）。法條寫的是「得」置候補，可以設、也可以不設，章程怎麼訂就照章程。'+(dirN?seatNote(dirN):''),
   [P(17),...(dirN&&!okD(dirN)?[G(9)]:[])],[],CONTACT,'calc-reserve');
 }
 /* 理事 11 人、監事 5 人可以嗎 */
 if(dirN&&supN&&/可以|行|合|對嗎|能|夠|太多|太少/.test(t)&&!/出席|到場|來|開會|票|候補|出缺|辭|剩|常務|投|決議|找不到|找得到|找到|湊|願意/.test(t)){
  const cap=Math.floor(dirN/3),capOdd=cap%2?cap:cap-1,bad=[];
  if(dirN<9)bad.push('理事至少要9人');else if(dirN>15)bad.push('縣（市）以下的團體，理事最多15人');else if(dirN%2===0)bad.push('理事人數要是奇數');
  if(supN<3)bad.push('監事至少要3人');else{if(supN>cap)bad.push('監事不能超過理事的三分之一，理事 '+dirN+' 人時監事最多 '+(capOdd>=3?capOdd:cap)+' 人');if(supN%2===0)bad.push('監事人數要是奇數')}
  return ans('組織與名額','理事 '+dirN+' 人、監事 '+supN+' 人：'+(bad.length?'不行，'+bad[0]:'可以'),
   (bad.length?'不可以。'+bad.join('；')+'。':'可以，符合規定。')+'\n規定是這樣：\n• 理事9到15人、監事至少3人，兩邊都要是奇數（人民團體會務輔導辦法第9條、人民團體法第17條第1項第1款）。\n• 監事不得超過理事名額的三分之一（人民團體法第17條第1項第4款）：理事9、11、13人的，監事3人；理事15人的，監事可以3人或5人。\n名額要寫在章程裡；要改名額，得先開會員大會修改章程。',
   [P(17),G(9)],[],CONTACT,'calc-seat-pair');
 }
 const mem=(m=t.match(new RegExp('會員(?:代表)?(?:總共|一共|共有|只有|共|有|是|人數)?(?:是|有)?(\\d{1,4})'+U)))||(m=t.match(/(\d{1,4})(?:位|個|名|人)?(?:的)?會員/))?+m[1]:null;
 /* 會員 N 人可以選幾個理事 */
 if(mem&&/(?:選|設|有|要)(?:出)?(?:幾|多少)(?:個|位|名|席)?(?:的)?(?:理事|監事|理監事)|(?:理事|監事|理監事)(?:要|可以|能|應該|最多)?(?:選|設|有)?(?:幾|多少)/.test(t)&&!/出席|票|連署|罷免|常務|開會/.test(t)){
  const few=mem<12;
  return ans('組織與名額','會員 '+mem+' 人：理事名額不看會員人數，照章程寫的名額選'+(few?'；但至少要湊得出 9 位理事和 3 位監事':''),
   '理事、監事要選幾位，不是照會員人數算的，要看章程寫的名額。\n章程可以訂的範圍：\n• 理事：9、11、13 或 15 人（至少9人、奇數，縣級團體最多15人）。\n• 監事：至少3人、奇數，而且不超過理事的三分之一；理事15人的，監事才可以到5人。\n（人民團體法第17條、人民團體會務輔導辦法第9條）'+(few?'\n同一個人不能同時當理事和監事，所以至少要有12位會員才選得齊。會員只有 '+mem+' 人的話，請先招募會員，或洽承辦人員討論。':'\n想增加或減少名額，要先開會員大會修改章程。'),
   [P(17),G(9)],[],CONTACT,'calc-seat-members');
 }
 /* 成立大會來了 N 人；發起人少了 M 個 */
 if(/成立大會/.test(t)&&/可以開|能開|開得成|能不能開|可不可以開|夠|可以嗎|行嗎/.test(t)&&(m=t.match(/(\d{1,4})(?:個人|人|位|名)/))&&!/發起人.{0,4}\d.*\d/.test(t)){
  const n=+m[1];if(n<2||n>999)return null;
  return ans('申請組織','成立大會來了 '+n+' 人：籌備會整理的會員名冊在 '+(2*n-1)+' 人以內，才有過半數、可以開',
   '看名冊上有幾個人，不是只看來了幾個。\n成立大會跟其他會議一樣，要應出席的人過半數到場才能開（人民團體會務輔導辦法第16條），應出席的人是籌備會名冊上的會員。\n來了 '+n+' 人，名冊在 '+(2*n-1)+' 人以內就超過一半；名冊有 '+(2*n)+' 人以上，就還沒過半，不能開，請重新通知、改期。\n不能來的會員，可以書面委託其他會員代理，每人只能代理一人（人民團體法第42條）。\n另外，「30人以上」是申請時對發起人的要求（第8條），跟成立大會當天要來幾個人是兩件事。',
   [G(16),P(42),P(8)],[],[{label:'看成立協會的流程',view:'biz',sub:'social'},...CONTACT],'calc-founding-assembly');
 }
 if(/發起人/.test(t)&&/反悔|退出|不參加|不想(?:當|參加)|不要了|少了|走了|過世/.test(t)&&(m=t.match(/(\d{1,3})(?:個人|個|人|位|名)/))&&!/出席|成立大會|理事|監事/.test(t)){
  const n=+m[1],m2=t.slice(m.index+m[0].length).match(/(\d{1,3})(?:個人|個|人|位|名)/),k=m2?+m2[1]:1,r=n-k;if(n<10||k<1||r<0||n>500)return null;
  return ans('申請組織','發起人 '+n+' 人少了 '+k+' 人，剩 '+r+' 人：'+(r>=30?'還有30人以上，人數夠':'不到30人，請再補 '+(30-r)+' 位'),
   '申請成立人民團體，發起人要30人以上，而且要成年（人民團體法第8條）。'+(r>=30?'剩 '+r+' 人還是夠的，把發起人名冊改好就可以。':'剩 '+r+' 人就不符合，要再找 '+(30-r)+' 位以上。')+'\n• 還沒送件：'+(r>=30?'刪掉不參加的人，名冊改好再送。':'補足人數、重做發起人名冊再送。')+'\n• 已經送件或縣府已經許可：法規沒有寫中途有人退出要怎麼處理，請先打電話問承辦人員要不要補件。\n建議多找幾位，有人反悔或資格不符時才不會不夠。',
   [P(8)],[],[{label:'下載發起人名冊',view:'forms',sub:'申請表'},...CONTACT],'calc-founders-left');
 }
 /* N 個人可以成立協會嗎 */
 const tf=t.replace(/(?<!\d)[一1]個(?!人|位|會員|朋友)(?=[^，,。、\d]{0,8}(?:協會|社團|團體|組織))/g,'');
 if(/成立|籌組|發起|立案|創立|組(?:協會|社團)|辦協會/.test(tf)&&/可以|能|夠|行|嗎|想(?:要)?(?:組|成立|辦|籌組)|總共|一共/.test(t)&&!/成立大會|大會|理事|監事|出席|公尺|元|萬|歲|年|月|成立(?:了|以後|後|到現在)|已經成立|剛成立|只剩|剩下|(?<!大)家|社區發展|分會|不夠|不到|不足|未滿|少於|統編|統一編號|屏東人|本縣人|在地人|本地人|外縣市|外地|別的縣市|其他縣市|設籍|戶籍|都要是|一定都/.test(t)&&(m=tf.match(/(\d{1,4})(?:個人|人|位|名|個(?:會員|發起人|朋友|同好))/))){ /* 2026-12-25：「30個發起人一定都要屏東人嗎」問的是住哪裡，不是人數夠不夠 */
  const n=+m[1];if(n<1||n>999||(tf.match(/\d+/g)||[]).length>1)return null;const ok=n>=30;
  return ans('申請組織',n+' 個人'+(ok?'可以發起成立協會：至少30人就夠了':'還不能申請成立協會：發起人要30人以上，還差 '+(30-n)+' 人'),
   (ok?'人數夠了。':'還不行。')+'成立人民團體，發起人要30人以上，而且都要成年（人民團體法第8條）。'+(ok?'\n每一位發起人還要沒有這些情形：判處有期徒刑確定還沒執行完（緩刑的除外）、受保安處分還沒執行完、破產還沒復權、受監護宣告還沒撤銷。\n所以建議多找幾位，有人資格不符時才不會不夠。\n接下來：準備申請書、章程草案和發起人名冊，向縣府申請許可；許可後組成籌備會，再開成立大會。':'\n您現在有 '+n+' 人，請再找 '+(30-n)+' 位以上成年的發起人，就可以準備申請書、章程草案和發起人名冊，向縣府申請許可。'),
   [P(8),P(9)],[],[{label:'看成立協會的流程',view:'biz',sub:'social'},{label:'下載申請書表',view:'forms',sub:'申請表'}],'calc-founders');
 }
 /* 只剩 N 個會員 */
 if(/(?:只剩|剩下|剩|只有)(?:下)?(?:了)?\d/.test(t)&&/會員|協會|社團|我們/.test(t)&&/繼續|維持|運作|怎麼辦|可以嗎|行嗎|會怎|解散|合法/.test(t)&&!/能不能解散|可以解散|可不可以解散|(?:要|想)解散(?:怎麼|的話)|理事|監事|出席|到場|大會|來|錢|元|萬|天|個月|年/.test(t)&&(m=t.match(new RegExp('(?:只剩|剩下|剩|只有)(?:下)?(?:了)?(\\d{1,4})'+U)))){
  const n=+m[1];if(n<1||n>300)return null;const few=n<12;
  return ans('人民團體會務說明','會員剩 '+n+' 人：'+(few?'法律沒有規定要解散，但理事、監事會湊不齊，要趕快處理':(/解散/.test(t)?'不會因為人少就被解散，':'')+'可以繼續運作，法律沒有規定成立後的最低會員數'),
   (few?'不會因為人少就自動解散，但運作會出問題。':'可以繼續。')+'「30人以上」是成立時對發起人的要求（人民團體法第8條），成立以後會員變少，法律沒有訂下限，會員減少本身也不是解散事由（第59條）。\n'
   +(few?'理事至少9人、監事至少3人（人民團體會務輔導辦法第9條），同一個人不能兩邊都當，所以至少要12位會員。現在只有 '+n+' 位，下次改選就會選不出來。\n可以怎麼做：\n1. 招募新會員，照章程辦入會。\n2. 確定辦不下去，由會員大會決議解散（人民團體法第27條）。\n不確定怎麼做，請先打電話跟承辦人員說明。':'每年還是要照常開會：會員 '+n+' 人，大會至少要 '+half(n)+' 人出席才能開（人民團體法第27條）；理事會、監事會每6個月至少一次。\n理事至少9人、監事至少3人（人民團體會務輔導辦法第9條），改選時要選得齊。'),
   few?[P(8),P(59),P(27),G(9)]:[P(8),P(59),P(27),P(43),G(9)],[],CONTACT,'calc-few-members');
 }
 /* 選舉要幾票才當選 */
 if(/選舉|當選|選上|選理事|選監事/.test(t)&&/幾票|多少票|要過半|過半數才/.test(t)&&!/理事長|常務|罷免|決議|議案|同票|一樣|公會|召集人|分會/.test(t)){
  const pr=(m=t.match(new RegExp('(?:出席|到場|簽到|來了?|到了?)(?:的)?(?:人數)?(?:有|是|共)?(\\d{1,4})'+U+'?')))?+m[1]:null;
  return ans('會議與選舉','選理事、監事不用過半數：按得票多少排名次，名額內的就當選',
   '沒有最低票數的規定。理事、監事的當選和候補名次，照應選名額、以得票多少排順序；票數一樣就抽籤（人民團體選舉罷免辦法第15條）。\n例如應選理事9人，得票最多的前9位當選，接下來的依序是候補。\n要注意的是出席人數：'+(pr?'出席 '+pr+' 人，要超過全體會員的一半，這次選舉才算數；全體會員在 '+(2*pr-1)+' 人以內就有過半。':'要有全體會員過半數出席，選舉才算數。')+'（同辦法第20條）\n當選的人可以當場，或在就任前用書面放棄當選。',
   [E(15),E(20)],[],[{label:'看改選辦理',view:'meet',sub:'m-elect'},...CONTACT],'calc-elect-votes');
 }
 /* 到場 40 人，其中 25 張是委託書 */
 if(/委託/.test(t)&&/其中|裡面有|裡有|包含|包括|含/.test(t)&&/大會|會員|開會|出席|到/.test(t)&&!/理事會|監事會/.test(t)&&(m=t.match(/(?:其中|裡面有|裡有|包含|包括|含)(?:有)?(\d{1,4})(?:張|份|個人|人|位|個|票)/))){
  const z=+m[1],r=t.slice(0,m.index),a=r.match(new RegExp('(?:到了?|來了?|出席|簽到|共|有)(?:的)?(?:人數)?(?:有|是|共)?(\\d{1,4})'+U))||r.match(new RegExp('(\\d{1,4})'+U));if(!a)return null;
  const all=+a[1],X=all-z;if(X<1||z<1)return null;const ok=Math.min(X,z),T2=X+ok,total=(m=r.match(/會員(?:總共|一共|共|有)*(\d{1,4})/))&&+m[1]!==all?+m[1]:null;
  return ans('會議與選舉','到場 '+all+' 人、其中委託書 '+z+' 張：'+(z>X?'委託書太多，只能算 '+T2+' 人出席':'可以，一共算 '+T2+' 人出席'),
   '本人到場的是 '+X+' 人，委託書 '+z+' 張。\n每位到場的會員只能代理一位會員（人民團體法第42條），'+X+' 個人最多只能代理 '+X+' 張'+(z>X?'，多出來的 '+(z-X)+' 張不能算。所以出席人數是 '+X+' 加 '+ok+'，共 '+T2+' 人。':'，所以 '+z+' 張都可以算，出席人數共 '+T2+' 人。')
   +'\n大會要有全體會員過半數出席才能開（同法第27條）：'+(total?'會員 '+total+' 人要 '+half(total)+' 人，'+(T2>=half(total)?'已經達到。':'還差 '+(half(total)-T2)+' 人，不能開會。'):T2+' 人出席，全體會員在 '+(2*T2-1)+' 人以內才有過半。')+'\n這是社會團體（協會）的算法。公會等職業團體，委託出席的人數還不能超過親自出席的三分之一（同法第38條）'+(z>X/3?'，照這個算法 '+z+' 張也太多了':'')+'。',
   [P(42),P(27),P(38)],[],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-proxy-share');
 }
 /* 「會員來了40個，有15張委託書怎麼算」：沒說清楚委託書算不算在裡面，兩種都講 */
 if(/委託/.test(t)&&/怎麼算|算幾|多少人|幾人|可以嗎|有效|夠/.test(t)&&!/理事會|監事會|公會/.test(t)&&(m=t.match(/(\d{1,4})(?:張|份)(?:的)?委託/)||t.match(/委託書?(?:有|共|是)?(\d{1,4})(?:張|份)/))){
  const z=+m[1],a=t.replace(m[0],'').match(new RegExp('(?:到了?|來了?|出席|簽到)(?:的)?(?:人數)?(?:有|是|共)?(\\d{1,4})'+U))||t.replace(m[0],'').match(/(\d{1,4})(?:個|人|位)(?:會員)?(?:到場|出席|來)/);if(!a)return null;
  const X=+a[1];if(X<1||z<1)return null;const ok=Math.min(X,z);
  return ans('會議與選舉','到場 '+X+' 人、委託書 '+z+' 張：'+(z>X?'每人只能代理一張，最多算 '+(X+ok)+' 人出席':'每人代理一張，一共算 '+(X+z)+' 人出席'),
   '每位到場的會員，只能代理一位不能來的會員（人民團體法第42條）。\n• 本人到場 '+X+' 人、另外有委託書 '+z+' 張：'+(z>X?'只能用掉 '+X+' 張，多的 '+(z-X)+' 張不算，出席人數是 '+(X+ok)+' 人。':z+' 張可以分給 '+z+' 個人各代理一張，出席人數是 '+X+' 加 '+z+'，共 '+(X+z)+' 人。')
   +(z<X?'\n• 如果 '+X+' 人裡面已經把 '+z+' 張委託書算進去了，實際到場是 '+(X-z)+' 人，出席人數就'+(z>X-z?'只能算 '+(2*(X-z))+' 人（委託書太多，'+(X-z)+' 個人最多代理 '+(X-z)+' 張）':'是 '+X+' 人')+'。':'')
   +'\n大會要有全體會員過半數出席才能開（同法第27條），請再跟會員總數比一比。委託書要用書面，寫明委託人、受委託人和簽名，並附在簽到簿後面。\n這是社會團體（協會）的算法；公會等職業團體，委託出席的人數還不能超過親自出席的三分之一（同法第38條）。',
   [P(42),P(27),P(38)],[],[{label:'看會員大會辦理',view:'meet',sub:'m-assembly'},...CONTACT],'calc-proxy-add');
 }
 return null;
}
/* 「明年3月要開大會，決算是做哪一年的」：換成民國年，交給既有的會計年度規則回答（round-fixes.js 的大會日期對應決算年度） */
function fiscalAnswer(t,today){
 const fn=root&&typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer:null;
 if(!fn||!/決算|預算|會計報告|財務報|財報|收支表|報表/.test(t)||!/哪一?年|哪個年|什麼年|幾年|年度|去年|今年|明年/.test(t)||!/大會/.test(t)||/社區發展|理監事|理事會|監事會|補助|核銷|合作社|公會/.test(t))return null;
 if(/(?:民國)?\d{2,4}年/.test(t)||(/決算|報告|報表/.test(t)&&/預算/.test(t)))return null; /* 已經寫出年份、或決算預算一起問的，原本的規則會處理 */
 const T=dayOf(today),y=T.getUTCFullYear()-1911,x=relDates(t,today);let m=x.match(/(\d{2,3})年(\d{1,2})月/),Y,M;
 if(m){Y=+m[1];M=+m[2]}else if((m=x.match(/(\d{1,2})月/))){M=+m[1];Y=y+(M<T.getUTCMonth()+1?1:0)}else return null;
 if(!(M>=1&&M<=12)||Y<90||Y>200)return null;
 try{const a=fn(Y+'年'+M+'月召開大會，請問決算表填報哪個年度',{});return a&&a.title&&/年度/.test(a.title)?a:null}catch(e){return null}
}
/* 一句話問了好幾件事：整句不在這裡算，拆開以後（multi-ask.js）每一件再各自算 */
const manyAsked=q=>{try{const M=root&&root.MultiAskCore;return !!(M&&M.split(String(q||'')))}catch(e){return false}};
function calc1223(raw,t,today){
 if(manyAsked(raw))return null;
 const fy=fiscalAnswer(t,today);if(fy)return fy;
 const c=seatShortAnswer(t)||termNowAnswer(t,today)||countAnswer(t,today);if(c)return c;
 const r=relDates(t,today),dl=delayAnswer(r,today)||minutesStatus(r,today)||expiryMonthAnswer(r,today)||subsidyAge(r,today);if(dl)return dl;
 if(!DATEQ.test(t))return null;
 return termEndAnswer(r,today)||(/\d月\d/.test(r)?noticeAnswer(r,today):null)||earliestAnswer(t,today)||(r!==t&&/大會|理事會|監事會|立案|就任|移交/.test(t)?dateAnswer(r,today):null);
}

function factCalc(q,opts){
 const raw=String(q||'');
 if(raw.length<6||raw.length>90)return null;
 if(/櫃檯|^補充[:：]/.test(raw))return null;
 const t=prep(raw);
 if(OTHER.test(t))return null;
 if(!/通訊選舉/.test(t)){const v=videoQuorum(t);if(v){v.strict=true;return v}}
 if(/通訊選舉|視訊/.test(t))return null;
 if((t.match(/[?？]/g)||[]).length>1||/另外|順便|還有.{0,3}問/.test(t))return null; /* 一次問好幾件事：交給原本的分題處理 */
 const today=opts&&opts.today?opts.today:new Date();
 const more=calc1223(raw,t,today);if(more){more.strict=true;return more}
 if(/聯席/.test(t))return null;
 if(/\d月\d|\d\/\d|20\d{2}/.test(t)){const d=dateAnswer(t,today);if(d)return d;if(/\d{1,2}月\d{1,2}[日號]?/.test(t))return null} /* 有日期但不是這裡會算的題型：不搶答 */
 const seat=seatAnswer(t);if(seat)return seat;
 const fr=fractionAnswer(t);if(fr)return fr;
 if(!/\d/.test(t))return null;
 const f=facts(t);
 const rs=recallSign(t,f);if(rs)return rs;
 const vac=vacancyAnswer(t,f);if(vac)return vac;
 if(/補選|遞補|候補|出缺|辭職|請辭|解任|停權|任期|連任|屆|罷免.{0,6}連署/.test(t))return null; /* 出缺後的應出席人數、任期等：原本已有專門規則 */
 const boardCtx=/理事會|監事會/.test(t)||((f.dir!==null||f.sup!==null)&&!/大會/.test(t));
 const asmCtx=/大會/.test(t)||f.mem!==null;
 if(boardCtx&&asmCtx&&f.mem!==null&&(f.dir!==null||f.sup!==null))return null;
 if(boardCtx&&!(/大會/.test(t)&&f.mem!==null)){const b=boardAnswer(t,f);if(b)return b}
 if(asmCtx&&f.dir===null&&f.sup===null){const a=assemblyAnswer(t,f);if(a)return a}
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={factCalc,prep,facts,cn,relDates};return}
root.factCalc=factCalc;
})(typeof window!=='undefined'?window:globalThis);

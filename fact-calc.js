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
 const present=k.take([new RegExp('(?:親自出席|親自到場|出席|到場|簽到|報到|實到)(?:的)?(?:人數)?(?:了|有|是|只有|僅有|才|共)?(\\d{1,4})'+U+'?'),new RegExp('(?:只來|才來|來了|只到|才到|到了|來)(?:了)?(\\d{1,4})'+U),new RegExp('(\\d{1,4})'+U+'(?:理事|監事|會員)?(?:有|都)?(?:親自)?(?:出席|到場|簽到|報到|來開會|有來|到會|有到)'),/到(\d{1,4})(?:人|位)(?![月日號年])/]);
 const gone=gone0;
 const dir=k.take([new RegExp('理事(?:會)?(?:總共|一共|共有|共|有|是|定額|名額|應到|全部|總數|人數)?(?:是|有|為)?(\\d{1,3})'+U),/(\d{1,3})(?:位|個|名|席)理事(?!長)/]);
 const sup=k.take([new RegExp('監事(?:會)?(?:總共|一共|共有|共|有|是|定額|名額|應到|全部|總數|人數)?(?:是|有|為)?(\\d{1,3})'+U),/(\d{1,3})(?:位|個|名|席)監事/]);
 const mem=k.take([new RegExp('會員(?:代表)?(?:總共|一共|共有|共|有|是|總數|人數|應到)?(?:是|有|為)?(\\d{1,4})'+U),/(\d{1,4})(?:位|個|名)會員/,new RegExp('(?:全體|總共|應到)(\\d{1,4})'+U)]);
 return {left,no,yes,proxy,remain,reserve,present,gone,dir,sup,mem,rest:k.text};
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
 /* 理事／監事可以設 N 人嗎 */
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

function factCalc(q,opts){
 const raw=String(q||'');
 if(raw.length<6||raw.length>90)return null;
 if(/櫃檯|^補充[:：]/.test(raw))return null;
 const t=prep(raw);
 if(OTHER.test(t))return null;
 if(/聯席|通訊選舉|視訊/.test(t))return null;
 if((t.match(/[?？]/g)||[]).length>1||/另外|順便|還有.{0,3}問/.test(t))return null; /* 一次問好幾件事：交給原本的分題處理 */
 const today=opts&&opts.today?opts.today:new Date();
 if(/\d月\d|\d\/\d|20\d{2}/.test(t)){const d=dateAnswer(t,today);if(d)return d;if(/\d{1,2}月\d{1,2}[日號]?/.test(t))return null} /* 有日期但不是這裡會算的題型：不搶答 */
 const seat=seatAnswer(t);if(seat)return seat;
 const fr=fractionAnswer(t);if(fr)return fr;
 if(!/\d/.test(t))return null;
 const f=facts(t);
 const vac=vacancyAnswer(t,f);if(vac)return vac;
 if(/補選|遞補|候補|出缺|辭職|請辭|解任|停權|任期|連任|屆|罷免.{0,6}連署/.test(t))return null; /* 出缺後的應出席人數、任期等：原本已有專門規則 */
 const boardCtx=/理事會|監事會/.test(t)||((f.dir!==null||f.sup!==null)&&!/大會/.test(t));
 const asmCtx=/大會/.test(t)||f.mem!==null;
 if(boardCtx&&asmCtx&&f.mem!==null&&(f.dir!==null||f.sup!==null))return null;
 if(boardCtx&&!(/大會/.test(t)&&f.mem!==null)){const b=boardAnswer(t,f);if(b)return b}
 if(asmCtx&&f.dir===null&&f.sup===null){const a=assemblyAnswer(t,f);if(a)return a}
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={factCalc,prep,facts,cn};return}
root.factCalc=factCalc;
})(typeof window!=='undefined'?window:globalThis);

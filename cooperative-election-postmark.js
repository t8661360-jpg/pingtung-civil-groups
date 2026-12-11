(function(root){
'use strict';
const N='([0-9]{1,3}|[零一二兩三四五六七八九十]{1,5})',D='(?:天|日)';
const date='第?'+N+D;
const pickA='櫃檯確認合作社郵戳:timely',pickB='櫃檯確認合作社郵戳:late';
const ref=(p,n,title)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const law=ref('D0050022',37,'合作社選舉罷免辦法第37條：未出席者及郵戳');
const acceptanceLaw=ref('D0050022',36,'合作社選舉罷免辦法第36條：當選通知與不接受當選');
const assemblyLaw=ref('D0050112','49-1','合作社法第49條之1：一般會議決議撤銷');
const toN=x=>{if(/^\d+$/.test(x))return +x;const d=c=>'零一二三四五六七八九'.indexOf(c==='兩'?'二':c);if(!x.includes('十'))return x.length===1?d(x):-1; const [l,r]=x.split('十');return (l?d(l):1)*10+(r?d(r):0);};
const clause=t=>t.split(/[，,；;。！？!?]/).filter(Boolean);
const negating=/^(?:不是|並非|不問|不是問)(?:會後|散會後|開完|收到|已收到|收到信|收件|郵戳|寄出|要問)|(?:不是|並非)(?:會後|散會後)第/;
function num(t,rs,omitNeg=true){
 for(const s of rs){
  let all=clause(t).filter(x=>!omitNeg||!negating.test(x)).map(x=>x.match(new RegExp(s))).filter(Boolean);
  if(all.length){const counts=[...new Set(all.map(x=>toN(x[1])))];return counts.length===1&&counts[0]>=1?counts[0]:null;}
 }
 return null;
}
const postmark='(?:郵戳|郵局(?:章|戳章)|郵件戳記)';
const afterMeeting='(?:會議後|會後|散會後|開完會後|開完後)?';
const receipt='(?:才|已|就|又)?(?:(?:主管機關|縣政府|縣府|機關)(?:才|已|就)?)?(?:收到|收件|收受|送到|送達|到(?:了)?(?:主管機關|縣政府|縣府|機關)|拿到|簽收)';
function postalDay(t){
 const counts=new Set();
 const forms=[
  afterMeeting+date+'(?:的|才蓋|蓋)?'+postmark,
  '(?:會議後|會後|散會後|開完會後)'+date+'寄出的'+postmark,
  postmark+'(?:標示|日期)?(?:也|確定)?(?:是|為|寫|在|蓋在)?'+afterMeeting+date+'(?!'+receipt+')'
 ];
 for(const part of clause(t)){
  if(negating.test(part))continue;
  const affirmative=part.replace(/(?:不是|並非)(?:會議後|會後|散會後)?第?[0-9一二兩三四五六七八九十]+(?:日|天)(?:的)?(?:郵戳|郵局章)/g,'');
  for(const pat of forms)for(const hit of affirmative.matchAll(new RegExp(pat,'g'))){
   const d=toN(hit[1]);if(d>=1)counts.add(d);
  }
 }
 return counts.size===1?[...counts][0]:null;
}
// Keep calendar dates and elapsed days separate; a receipt or writing date is never a postmark.
const digits='[0-9一二兩三四五六七八九十]{1,3}';
const calendar='(?:(20[0-9]{2})年)?('+digits+')月('+digits+')(?:日|號)';
const stampCalendar=calendar.replace('(?:日|號)', '(?:日|號|(?=[，,。！？；;]|郵|$))');
const postLabel='(?:郵戳|郵局(?:蓋的章|蓋章|章|戳章)|郵件戳記)';
const monthMark=new RegExp(calendar);
function oneDate(t,patterns){
 const values=new Map();
 for(const part of clause(t)){
   if(/^(?:不是|並非|不問)|不確定|不知道|看不清|還沒確認/.test(part))continue;
   for(const pat of patterns)for(const m of part.matchAll(new RegExp(pat,'g'))){
     const d={year:m[1]?+m[1]:null,month:toN(m[2]),day:toN(m[3])};
     const x=new Date(Date.UTC(d.year??2000,d.month-1,d.day));
     if(d.month>=1&&d.month<=12&&d.day>0&&x.getUTCMonth()===d.month-1&&x.getUTCDate()===d.day)
       values.set([d.year,d.month,d.day].join('/'),d);
   }
 }
 return values.size===1?[...values.values()][0]:null;
}
function readMeeting(p){
 return oneDate(p,[
   calendar+'(?:當天|那天)?(?:召開|開會|現場|實體|集會|舉行|選(?:理監事|理事|監事|舉|完)|開票|同時開票|改選)',
   '(?:會議日期|開會日期|開會日|選舉日期|開會|選舉)(?:是|在|為|於|訂在)?'+calendar
 ]);
}
function readMark(p){
 return oneDate(p,[
   postLabel+'(?:日期)?(?:也|同日)?(?:是|為|在|蓋在|寫|改成|改為)?'+stampCalendar,
   stampCalendar+'(?:的|才)?(?:郵戳|郵局章|蓋郵戳|郵局蓋章)'
 ]);
}
function calendarDays(a,b){
 if(!a||!b)return null;
 const rollover=a.month===12&&b.month===1?1:0;
 const aYear=a.year??(b.year!==null?b.year-rollover:2000);
 const bYear=b.year??aYear+rollover;
 const exact=(y,z)=>{
   const start=new Date(Date.UTC(y,a.month-1,a.day)), end=new Date(Date.UTC(z,b.month-1,b.day));
   if(start.getUTCMonth()!==a.month-1||end.getUTCMonth()!==b.month-1)return null;
   return (end-start)/86400000;
 };
 const day=exact(aYear,bYear);
 if(a.year===null&&b.year===null&&day!==exact(2001,2001+rollover))return null;
 return day!==null&&day>=1&&day<=370?day:null;
}
const pretty=d=>d.month+'月'+d.day+'日';
const absent=/(?:我|本人).{0,33}(?:沒(?:有)?(?:去|出席|到場|到(?!第|期|日))|未(?:曾)?(?:出席|到場|參加|到(?=[，,；;。]|$))|人不在|人沒到|都沒到場)/;
const attended=/(?:我|本人)(?:其實|確實|當天|那天|當時)?(?:有|已|也有|曾)?(?:出席|到場|在現場)/;
const explicitScope=/普通合作社|一般合作社/;
function route(raw,p){
 let t=String(raw??'').normalize('NFKC').replace(/\s/g,'').replace(/(?<![\d/])(?:(20\d{2})\/)?(\d{1,2})\/(\d{1,2})(?![\d/])(?:日|號)?/g,(_,y,m,d)=>(y?y+'年':'')+m+'月'+d+'日');
 if(!t||t.length>550||/信用合作社|工會|商業公會|商業會|一般協會|管委會|視訊|線上|通訊投票|非集會|非會議方式|假日順延|颱風停班|假日怎麼算/.test(t))return null;
 const picked=t===pickA?'timely':t===pickB?'late':'';
 if(picked&&!p?.scope)return null;
 const changed=p?.scope&&/^(?:只)?(?:更正|再更正|補充|那|其實)/.test(t)&&/(?:郵戳|郵局章)/.test(t)&&!/另問|換題|換新題|新案|另一場/.test(t);
 const addressed=/(?:我|本人).{0,18}(?:沒(?:有)?(?:去|到|出席)|未出席)/.test(t)&&/合作社/.test(t)&&/主管機關|縣府|機關收件|書面/.test(t)&&!!readMark(t);
 const scoped=explicitScope.test(t)||addressed||!!changed||!!picked;
 const election=/(?:選舉結果|開票結果|選票結果|開票|選完|選舉|選(?:理監事|理事|監事)|(?:理監事|理事|監事)選舉|改選)/.test(t);
 const correctedAbsent=/^(?:只)?更正/.test(t)&&explicitScope.test(t)&&/(?:那|這)(?:一)?場(?:的)?選舉|(?:社員(?:代表)?大會).{0,12}選舉/.test(t)&&/(?:我(?:本人)?|本人)(?:其實|實際(?:上)?|當時|當天|仍|確實){0,4}(?:沒(?:有)?|未曾?|根本沒)(?:出席|到場|參加)/.test(t)&&!/另問|換題|新題|另一場|不確定|不清楚|並非沒|不是沒|沒有說|沒說/.test(t);
 const mail=/(?:郵戳|郵局(?:章|蓋章)|寄出|掛號|郵寄)/.test(t);
 const inPerson=/現場|當面|集會|實體/.test(t)||!!readMeeting(t)&&/選舉|選理監事|選理事|選監事|開票|選完/.test(t)||addressed&&/合作社.{0,10}(?:選完|開票)|(?:日|號)開票/.test(t);
 if(!scoped||!picked&&!changed&&(!mail||!/(異議|不服|期限|太晚|逾期|及時|來得及|四天寄|會不會遲|趕得上|超過時間)/.test(t)||!correctedAbsent&&(!election||!inPerson)))return null;
 const a=absent.test(t)||!!(changed||picked)&&p.absent;
 if(attended.test(t.replace(/(?:不是|並非)我(?:本人)?(?:有|已)?(?:出席|到場)/g,''))||!a)return null;
 // If the date is not verified by a postmark, ask for that one fact; do not substitute receipt date.
 const meeting=readMeeting(t)??((changed||picked)?p.meeting:null);
 const revised=changed&&t.match(new RegExp('(?:更正|補充)(?:只)?(?:郵戳|郵局章)[,，:：]?[^,，；;。]{0,24}(?:[,，；;]是|改成|改為)('+calendar+')'));
 const stamp=readMark(t)??(revised?readMark('郵戳是'+revised[1]):null);
 const hasDate=monthMark.test(t)||Boolean(meeting)||Boolean(stamp);
 const calendarDay=calendarDays(meeting,stamp);
 const relative=hasDate?clause(t).filter(x=>/第|會議後|會後|散會後|開完會後|開完後/.test(x)).join('，'):t;
 const elapsed=calendarDay??postalDay(relative.replace(new RegExp(calendar,'g'),'CALENDAR'));
 const day=elapsed;
 const privacy=/公開|群組|貼網|貼到/.test(t)&&/(?:其他|別人|別的|他人).{0,8}(?:電話|手機|地址|證號|帳號)/.test(t);
 const second=/(?:另一位|另外一位|另有一位).{0,40}(?:有出席|有到場|在現場).{0,14}(?:沒|未)(?:有)?(?:在)?當場/.test(t);

 const combined=/(?:一般(?:的)?(?:議案|決議)|大會.{0,8}一般(?:議案|決議)|(?:同(?:一)?場|另有|另外|同時).{0,19}(?:表決|決議))/.test(t)&&/召集程序|決議方法|表決(?:方法|程序)/.test(t)&&/違章|違法|違反/.test(t);
 const decisionDay=combined?num(t,['決議後'+date]):null;
 const delivered=combined&&/已(?:書面)?(?:交|送|向|提出)|已書面交|已送到/.test(t);
 const carry=!!(changed||picked);
 const acceptance=/當選人|當選通知/.test(t)&&/不想當|不接受|不回|拒絕|放棄/.test(t)&&/收到通知|接到通知|當選通知|書面回/.test(t);
 const received=acceptance?oneDate(t,[calendar+'(?:才|已)?(?:收到|接到)(?:通知|當選通知)','(?:收到|接到)(?:當選)?通知(?:是|於|在)?'+calendar]):null;
 const hasAcceptance=acceptance||!!(carry&&p.hasAcceptance&&!/不問.{0,8}當選|取消.{0,8}當選/.test(t));
 const acceptanceDate=received??(carry&&hasAcceptance?p.acceptanceDate:null);
 const next={scope:true,absent:true,meeting,hasAcceptance,acceptanceDate,hasDecision:!!(combined||carry&&(p.hasDecision||p.decisionDay!=null)),decisionDay:combined?decisionDay:carry?p.decisionDay:null,delivered:combined?delivered:carry?p.delivered:false};
 const base='普通合作社的現場選舉，未出席的選舉人或被選舉人，要在會議後 3 日內書面向原主管機關提出。郵寄看郵戳，不看主管機關收件日。';
 const has=day!==null||!!picked, timely=picked?picked==='timely':day!==null&&day<=3;
 const dateLead=calendarDay!==null?'以 '+pretty(meeting)+' 開會、'+pretty(stamp)+' 郵戳計，會議當日不算。':'';
 const electionAnswer=!has&&meeting&&stamp?'已經知道開會和郵戳日期，但無法從這兩個日期可靠判斷會後日數。請核對日期與年份，並向主管機關確認有無法定順延。':!has&&hasDate?(meeting?'已知開會日期是 '+pretty(meeting)+'；請只補信封的實際郵戳日期，不能拿寄信時寫的日期或機關收件日期代替。':stamp?'已知郵戳是 '+pretty(stamp)+'；請只補這場選舉實際開會日期。':'請確認開會日期和信封上的實際郵戳日期，不能用機關收件日期代替。'):!has?'未確認實際郵戳前，不能判有沒有逾期。請確認信封上是會後第幾天的郵戳。':picked?(timely?'依這個郵戳屬於 3 日內，若其他要件具備，未因較晚送達而逾期。':'依這個郵戳已超過 3 日，若無法定順延等特殊情形，已逾該選舉異議期限。'):
  dateLead+'郵戳是會後第 '+day+' 日，'+(timely?'在 3 日內；不因收件較晚而逾期。':'超過 3 日；若沒有法定順延等特殊情形，這件選舉結果異議已逾期。');
 const steps=[['現場選舉結果異議',base+electionAnswer]];
 if(next.hasDecision){
  const d=next.decisionDay;
  const oneMonth='一般議案若是召集程序或決議方法違反法令或章程，社員得在決議後一個月內書面請原主管機關撤銷；有出席但未當場就程序表示異議者，不適用此途徑。這不是選舉結果異議。';
  steps.push(['一般議案程序撤銷',oneMonth+(d!==null&&d<=27&&next.delivered?'您是決議後第 '+d+' 日已書面提出，尚在一個月內；是否准予撤銷仍看理由與證據。':'先核實際決議日與書面提出情形，不能用選舉三日的時鐘代算。')]);
 }
 const acceptanceText=hasAcceptance?(acceptanceDate?'以 '+pretty(acceptanceDate)+' 收到當選通知為基準。':'')+'當選人若不接受，應從接到通知起算七日內書面答覆；期限內未答覆視為接受。確定不接受才由候補依序遞補，與選舉結果異議的三日是兩件事。':'';
 if(acceptanceText)steps.push(['當選人不接受職務',acceptanceText]);
 if(second)steps.push(['另一位有出席的選舉人','有出席者要在主席宣布結果後當場向主席提出異議，未當場提出，不能改走未出席者的三日程序。']);
 if(privacy)steps.push(['不要公開別人的個資','不要把其他社員的私人電話、證號或帳號貼在公開群組。必要時只向有權的受理機關提供與案件直接相關且已適當遮蔽的證明。']);
 const refs=[law,...(hasAcceptance?[acceptanceLaw]:[]),...(next.hasDecision?[assemblyLaw]:[]),...(calendarDay!==null?[ref('A0030055',48,'行政程序法第48條：期限的起算與末日')]:[]),...(privacy?[ref('I0050021',5,'個人資料保護法第5條：必要範圍')]:[])];
 return {direct:true,category:'普通合作社｜社員大會選務',title:next.hasDecision?'選舉異議與議案撤銷是兩個期限':'未出席：用實際郵戳判斷三日',summary:(correctedAbsent?base+' ':'')+electionAnswer+(next.hasDecision?' '+steps[1][1]:'')+(acceptanceText?' '+acceptanceText:''),steps,refs,cooperativeElectionPostmarkContext:next,questionState:{focus:'cross-cooperative-election-postmark'},...(!has&&(!stamp||meeting)?{choiceHeading:'信封上的郵戳是哪個時間？',choices:[{label:'會後第三日或更早',question:pickA},{label:'會後第四日或更晚',question:pickB}]}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCooperativeElectionPostmark=route;
})(typeof window!=='undefined'?window:globalThis);

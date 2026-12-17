(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const refs=[law('社會團體財務處理辦法','D0050097',10),law('社會團體財務處理辦法','D0050097',11),law('社會團體財務處理辦法','D0050097',12),law('人民團體法','D0050091',34)];
const types={assembly:'會員（代表）大會',board:'理事會',supervisor:'監事會',joint:'理監事聯席會議',boards:'理事會／監事會'};
const chinese=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
const clean=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
function meetingType(q){
 const t=clean(q);
 const assembly=/會員(?:[（(]?代表[）)]?)?大會|會員代表會議|開大會|召開大會|參加大會|協會(?:的)?大會(?:日期|時間)?|^大會$/.test(t);
 const joint=/理監事聯席|理事監事聯席/.test(t), broad=/理監事會議|理監事會|理事會[/、或及與]監事會/.test(t);
 const board=/理事會/.test(t), supervisor=/監事會/.test(t);
 if(assembly&&(joint||broad||board||supervisor))return null;
 return assembly?'assembly':joint?'joint':broad||(board&&supervisor)?'boards':supervisor?'supervisor':board?'board':null;
}
const taipeiCalendar=new Intl.DateTimeFormat('en',{timeZone:'Asia/Taipei',year:'numeric'});
const relativeYears={今年:0,本年:0,明年:1,去年:-1,後年:2,前年:-2};
// Use the same date grammar for parsing and for attaching dates to meetings.
const monthToken=String.raw`\d{1,2}|十[一二]?|[一二三四五六七八九]`;
const dayToken=String.raw`\d{1,2}|[二三]?十[一二三四五六七八九]?|[廿卅][一二三四五六七八九]?|[一二三四五六七八九]`;
const monthDay=String.raw`(${monthToken})月(?:(${dayToken})[日號])?`;
const relativeToken='今年|本年|明年|去年|後年|前年';
const lunarDate=/農曆|陰曆|舊曆/;
const fullDate=new RegExp(String.raw`(?:民國)?(\d{2,4})年`+monthDay);
const relativeDate=new RegExp('('+relativeToken+')'+monthDay);
const partialDate=new RegExp(String.raw`(?:^|[^0-9])`+monthDay);
function dateNumber(raw){
 if(/^\d+$/.test(raw))return Number(raw);
 const units=chinese.slice(0,10);
 if(/^[廿卅]/.test(raw))return (raw[0]==='廿'?20:30)+(raw[1]?units.indexOf(raw[1]):0);
 if(raw.includes('十')){
  const [t,u]=raw.split('十');
  return (t?units.indexOf(t):1)*10+(u?units.indexOf(u):0);
 }
 return units.indexOf(raw);
}
function dateOf(q,now=new Date()){
 const t=clean(q);
 if(lunarDate.test(t))return null;
 const full=t.match(fullDate)||t.match(/(?:^|[^0-9])(\d{2,4})[-/](\d{1,2})[-/](\d{1,2})(?!\d)/);
 const relative=t.match(relativeDate), monthOnly=t.match(partialDate);
 if(!full&&!relative&&!monthOnly)return null;
 const useRelative=relative&&(!full||relative.index<full.index);
 const qualified=useRelative?relative:full;
 let y=useRelative?Number(taipeiCalendar.format(now))+relativeYears[relative[1]]:full?Number(full[1]):null;
 const roc=y!==null&&y<1000;
 if(roc)y+=1911;
 const m=dateNumber(qualified?qualified[2]:monthOnly[1]);
 const rawDay=qualified?qualified[3]:monthOnly[2],d=rawDay?dateNumber(rawDay):null;
 if(m<1||m>12||(y!==null&&(y<1912||y>2199))||(d!==null&&(d<1||d>days(y??2000,m))))return null;
 const o={y,m,d};if(roc)Object.defineProperty(o,"roc",{value:true});return o;
}
function days(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate();}
function linkedDates(q,now=new Date()){
 // Keep each meeting date attached to the meeting stated immediately before or after it.
 const t=clean(q);
 const stamp=new RegExp(String.raw`(?:(?:民國)?\d{2,4}年|${relativeToken})?`+monthDay+String.raw`|\d{2,4}[-/]\d{1,2}[-/]\d{1,2}`,'g');
 const exactKind='會員(?:[（(]?代表[）)]?)?大會|會員代表會議|理監事聯席會議|理事監事聯席會議|理事會(?:議)?|監事會(?:議)?|理監事會議|大會';
 const next=new RegExp('^(?:(?:要|將|預計|才|再|當天)*(?:召開|開|舉行))?(?:的)?('+exactKind+')');
 const prev=new RegExp('('+exactKind+')(?:開會日期|日期|開會|預定|預計|訂於|排在|定在|安排在|安排|定於|在|是|為)*$');
 const map={}, loose=[], found=[];
 for(const clause of t.split(/[，,。；;？！?!]/)){
  for(const m of clause.matchAll(stamp)){
   const f=dateOf(m[0],now);if(!f)continue;
   found.push(f);
   const before=clause.slice(0,m.index),after=clause.slice(m.index+m[0].length);
   const right=after.match(next),left=before.match(prev);
   const k=meetingType((right||left||[])[1]||'');
   if(k)(map[k]??=[]).push(f);
   else if(/^(?:(?:要|預計|才|再)*(?:召開|開會|舉行會議)|開會)/.test(after)||/(?:開會|會議日期|開會日期)(?:預計|訂於|在|為|是)*$/.test(before))loose.push(f);
  }
 }
 return {map,loose,found};
}
function uniqueDates(dates){
 return [...new Map(dates.map(f=>[[f.y,f.m,f.d].join('-'),f])).values()];
}
function optionsFor(state,kind){
 const specific=uniqueDates(state.linked?.map[kind]??[]);
 if(specific.length)return specific;
 if(Object.keys(state.linked?.map??{}).length)return [];
 return uniqueDates(state.linked?.loose??[]);
}
const taipeiMonth=new Intl.DateTimeFormat('en',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric'});
function referenceMonth(t,now){
 const match=t.match(/(?:^|[^下])(下下|下|這|本|上)(?:個)?月.{0,9}(?:開會|大會|理事會|監事會|會議)/)||t.match(/(?:開會|大會|理事會|監事會|會議).{0,6}(下下|下|這|本|上)(?:個)?月/);
 if(!match)return null;
 const date=Object.fromEntries(taipeiMonth.formatToParts(now).map(p=>[p.type,p.value]));
 const shifted=new Date(Date.UTC(Number(date.year),Number(date.month)-1+({下下:2,下:1,這:0,本:0,上:-1}[match[1]]),1));
 return {y:shifted.getUTCFullYear(),m:shifted.getUTCMonth()+1,d:null};
}
function withKnownYear(date,known,mixedNotice){
 if(!mixedNotice||date.y||!known?.y||date.m!==known.m||!date.d||date.d>days(known.y,known.m))return date;
 return {...date,y:known.y};
}
function noticePlanDate(kind,f){
 if(!types[kind]||!f?.y||!f?.d)return '';
 // Scheduling buffer: don't present this as a legal last date or the emergency exception.
 const n=kind==='assembly'?15:7;
 const safer=new Date(Date.UTC(f.y,f.m-1,f.d-n-1));
 return '為預留完整通知期間，可以安排在'+safer.getUTCFullYear()+'年'+(safer.getUTCMonth()+1)+'月'+safer.getUTCDate()+'日或更早發送；這是保守的安排日，不是個案法定最後一天。若章程規定更長或要求特定方式，應依章程。';
}
const rescheduleSource={title:'內政部函釋：定期會員大會延期後的通知',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220065'};
const dispatchSource={title:'內政部會務輔導辦法逐條說明：一般通知與緊急送達',source:'https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg029116/ch02/type3/gov10/num4/Eg.pdf'};
const coopNoticeSource=law('合作社法','D0050112',46);
function cooperativeNotice(t){
 if(!/社員(?:代表)?大會/.test(t)||!/通知/.test(t)||!/15[天日]|十五[天日]|7[天日]|七[天日]|幾天|幾日|多久|提前|又怎麼算/.test(t)||/信用合作社|信合社|保險合作社|聯合社|選舉|罷免|改選|改期|解散|已開會|無效|紙本|退信|送達/.test(t))return null;
 const ordinary=/社員大會/.test(t), representative=/社員代表大會/.test(t);
 if(!representative)return null;
 const steps=[];
 if(ordinary)steps.push(['社員大會：不是照協會的十五日','依合作社法第46條，由理事會召集，應於七日前用書面通知社員，並載明召集事由及提議事項。']);
 steps.push(['社員代表大會：先確認社別及現行章程','合作社法第46條明定的是社員大會；不能只憑名稱，就把協會十五日規定或第46條直接當作所有社員代表大會的通知期限。合作社法施行細則有提到社員代表大會，但未在該處統一訂通知期限。請備妥社別、章程及會議議程，向主管機關核對適用規定；涉及選舉時另查選舉通知規則。']);
 return {direct:true,category:'合作社會務｜開會通知',title:'社員大會與社員代表大會的通知分開確認',summary:ordinary?'一般合作社社員大會是七日前書面通知；您也問到社員代表大會，需另外核對社別與章程。':'社員代表大會的通知，先核對社別及現行章程，不直接套用協會的十五日。',steps,refs:[coopNoticeSource,{title:'合作社法施行細則',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050113'},{title:'合作社選舉罷免辦法',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022'}],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function noticeOnlyStart(q,now){
 const t=clean(q);
 if(t.length>180||!/通知|幾號.{0,6}(?:寄|發|送)/.test(t)||!/幾號|哪天|哪一天|何時|怎麼算|幾天|幾日|提前|什麼時候/.test(t)||!/開會|會議|大會|理事會|監事會|理監事/.test(t))return null;
 if(/財報|決算|收支|財務|會計|成立|創立|籌備|選舉|改選|罷免|除名|會址|場地|地點|章程|公告|補助|已寄|已送|寄了|退信|未收到|沒收到|電子郵件|寄錯|緊急|前一天|前一日|勞資|股東|公司|合作社|社員|公會|工會|農會|漁會|縣府|聯絡|不是(?:會員(?:代表)?大會|理事會|監事會)|能不能.{0,8}同一天|可不可以.{0,8}同一天|可否.{0,8}同一天/.test(t))return null;
 const rescheduled=/改到|改為|改成|延期|延到|改期|挪到/.test(t);
 const both=!rescheduled&&/會員(?:代表)?大會/.test(t)&&/理事會|監事會|理監事/.test(t)&&/兩種|兩場|兩個|各自|分別|各要|都幾|各幾/.test(t);
 let kind=meetingType(t);
 const needsSolar=lunarDate.test(t);
 let linked=needsSolar?{map:{},loose:[],found:[]}:linkedDates(t,now);
 let date=null;
 if(!needsSolar&&rescheduled){
  const tail=t.match(/(?:改到|改為|改成|延到|挪到|延期至|改期至|延後到)([^，,；;。？！?]+)/)?.[1];
  if(tail){
   const newDate=dateOf(tail,now);
   if(newDate){date=newDate;linked={map:{},loose:[date],found:[date]};}
   else linked={map:{},loose:[],found:[]};
  }else linked={map:{},loose:[],found:[]};
 }else if(!needsSolar&&!both){
  const candidates=kind?optionsFor({linked},kind):uniqueDates(linked.found);
  if(candidates.length===1)date=candidates[0];
  if(!date&&linked.found.length===1)date=linked.found[0];
  if(date&&!Object.keys(linked.map).length)linked.loose=[date];
 }
 if(!needsSolar&&!rescheduled&&!linked.found.length&&!/日期未定|還沒定|哪種|哪類/.test(t))return null;
 const boardKind=/理監事聯席|理事監事聯席/.test(t)?'joint':/理事會/.test(t)&&!/監事會/.test(t)?'board':/監事會/.test(t)&&!/理事會/.test(t)?'supervisor':'boards';
 const same=both&&/同一天|同日|同一日/.test(t)?uniqueDates(linked.found):[];
 const aDate=both&&(same.length===1?same[0]:optionsFor({linked},'assembly')[0]);
 const bDate=both&&(same.length===1?same[0]:optionsFor({linked},boardKind)[0]);
 const pair=both&&uniqueDates(linked.map.assembly??[]).length<=1&&uniqueDates(linked.map[boardKind]??[]).length<=1&&aDate?.y&&aDate?.d&&bDate?.y&&bDate?.d?[[ 'assembly',aDate ],[boardKind,bDate]]:null;
 return {q,kind,date,linked,needsSolar,notice:true,mixedNotice:false,noticeOnly:true,rescheduled,pair};
}
function noticeOnlyAnswer(s){
 const pairs=s.pair??[[s.kind,s.date]];
 const refs=[dispatchSource];
 const steps=pairs.map(([k,f])=>{
  const rule=noticeRule(k);refs.push(...rule.refs);
  const heading=types[k]+'｜'+labelDate(f)+'開會';
  return [heading,rule.text+' '+noticePlanDate(k,f)+(k==='assembly'?' 另應報請主管機關派員列席，不能用報縣府代替通知會員。':'')];
 });
 if(s.rescheduled){
  steps.unshift(['改期以新的開會日安排通知','舊通知所寫日期不再適用。若已寄出，宜由召集方用正確時地通知應出席人員並保留紀錄；定期大會改期不會自動變成緊急臨時會。若原先已報縣府，請向原受理窗口確認更正方式。']);
  if(s.kind==='assembly')refs.push(rescheduleSource);
 }
 if(s.pair)steps.push(['同日不等於同一種會議','通知分開算；若會員名冊審定、預算編造或決算審核須在大會前完成，不可等到大會當天才首次處理。是否能同日召開，仍須核對章程及其他相關程序。']);
 return {direct:true,category:'人民團體會務｜會議通知日期',title:s.pair?'同日或不同日開兩種會議，通知分開算':types[s.kind]+'：依'+(s.rescheduled?'改期後':'提供')+'的日期安排通知',summary:'以下按一般協會的規則計算保守發送安排日，不是個案法定最後一天，也不是一律要求這天送達。一般通知以可證明的發送時點安排；章程如有更長期限或指定方式，須依章程。',steps,refs:[...new Map(refs.map(r=>[r.source,r])).values()]};
}
function start(q,now=new Date()){
 const t=clean(q);
 const noticeOnly=noticeOnlyStart(q,now);if(noticeOnly)return noticeOnly;
 const mixedNotice=/協會|社會團體/.test(t)&&/(?:決算|期中收支|財報|會計報告).{0,16}(?:及|和|跟|以及|還有|另問).{0,9}(?:開會)?通知|(?:開會)?通知.{0,14}(?:及|和|跟|以及|還有|另問).{0,9}(?:決算|期中收支|財報|會計報告)/.test(t)&&!/沒收到|未收到|退信|送達|電子郵件|重寄|遲寄|前一天|議案|調漲|會費|臨時動議|改期|(?:今年|本年度|當年度|上上年度|前年度|兩年前|[0-9]{2,4}年)(?:的)?(?:年度)?決算/.test(t);
 if(!mixedNotice&&!/期中收支|收支報告|收支報表|收支決算|會計報告|財務報告|財務報表|財報|年度決算|決算(?:要做|做到|做哪|要準備)|準備決算/.test(t))return null;
 if(!/開會|會議|大會|理事會|監事會|理監事|召開/.test(t))return null;
 /* 理解把關 2026-11-30 第8輪：決算「先給監事會審還是先送大會」問的是審核順序，沒有給日期時不出會議類型選單 */
 if(!mixedNotice&&!dateOf(t,now)&&!lunarDate.test(t)&&!/開會|召開|做到|算到|期間|起訖/.test(t)&&/先.{0,8}(?:監事會|理事會|會員大會|大會).{0,12}(?:還是|或是|或者|再|才|然後)|(?:監事會|理事會|大會).{0,8}(?:誰先|哪個先|哪一個先|先後|順序)|先給誰|先送哪/.test(t))return null;
 if(!mixedNotice&&!dateOf(t,now)&&!lunarDate.test(t)&&!/什麼時候|哪時|何時|多久前|做到|算到|哪一年|哪年度|哪一年度|哪段|哪一期|哪個期間|起訖|從哪|幾月|哪天|哪個月|什麼日期/.test(t))return null;
 if(/合作社|社員|公會|工會|商業團體|農會|漁會|財團法人|公司|股東|基金會|國際性|成立大會|第一次會員大會|補助|核銷|勸募|報稅|所得稅|公告|格式|下載|解散/.test(t))return null;
 const budget=/預算/.test(t)&&/明年|下年度|次年度/.test(t);
 if(/預算/.test(t)&&!budget)return null;
 const timing='何時|幾天|幾日|什麼時候|哪天|哪一日|多久|哪時';
 const notice=new RegExp('通知(?:單|書)?(?:又|也|還)?(?:要|須|應|應該|需要|最晚|最遲|提前)*(?:'+timing+')(?:之前|以前|前)?(?:寄|發|送|通知|寄發|前|[？?。！!，,]|$)|(?:'+timing+'|提前).{0,8}(?:寄|發|送)(?:開會|會議|大會)?通知').test(t);
 const kind=meetingType(q),needsSolar=lunarDate.test(t),linked=needsSolar?{map:{},loose:[],found:[]}:linkedDates(q,now);
 if(mixedNotice&&!needsSolar&&!linked.found.length){const m=referenceMonth(t,now);if(m)linked.loose.push(m);}
 const state={q,kind,date:null,linked,notice:notice||mixedNotice,budget,needsSolar,mixedNotice};
 const options=kind?optionsFor(state,kind):uniqueDates(Object.keys(linked.map).length?[]:linked.loose);
 state.date=options.length===1?options[0]:null;
 return state;
}
const showY=(y,roc)=>roc?'民國'+(y-1911):String(y);
const labelDate=f=>[f.y?showY(f.y,f.roc)+'年':'',f.m+'月',f.d?f.d+'日':''].join('');
function annualPeriod(y=null,roc=false){
 const prior=y?showY(y-1,roc)+'年（上年度）1月1日至12月31日':'上年度1月1日至12月31日';
 return '會議日期不會改變年度決算期間：正式年度收支決算做'+prior+'。一般曆年制協會的理事會應在'+(y?showY(y,roc)+'年':'當年度')+'3月底前編好上年度工作報告和會計報告，不是到開會當天才開始做。';
}
function noticeRule(kind){
 if(!types[kind])return null;
 const period=kind==='assembly'?'開會十五日前':'開會七日前';
 return {
  text:'一般應於'+period+'通知應出席人員，告知會議種類、時間、地點及議程。只有因緊急事故召集臨時會議，且於開會前一日送達通知，才適用例外；不是前一天寄出就可以。',
  refs:kind==='assembly'?[law('人民團體法','D0050091',26),law('人民團體會務輔導辦法','D0020094',10)]:[law('人民團體會務輔導辦法','D0020094',11)]
 };
}
function answer({kind,date:f,notice=false,budget=false,mixedNotice=false}){
 if(!types[kind]||!f)return null;
 const current=f.y?showY(f.y,f.roc)+'年':'當年度';
 const cut=f.m>1? (f.m===3&&!f.y?'2月底':(f.m-1)+'月'+days(f.y??2000,f.m-1)+'日'):
   (f.d>1?'1月'+(f.d-1)+'日':null);
 const general=annualPeriod(f.y,f.roc);
 const process={
  assembly:'先由監事會審核年度決算，再把審核結果和報表提交會員（代表）大會，通過後報主管機關。若因故不能如期開大會，可先由理事會及監事會，或理監事聯席會議通過，之後提大會追認，再報主管機關備查。',
  board:'理事會負責編造上年度會計報告，年度決算還要送監事會審核，再提會員（代表）大會。理事會單獨通過不能代替大會；若大會不能如期開，依規定可由理事會及監事會或理監事聯席會議先通過，再提大會追認。',
  supervisor:'監事會是審核，不是編造決算。理事會編好後，監事會先審核年度決算，再把審核結果併同決算提會員（代表）大會。監事會單獨審核不是大會通過。',
  joint:'如果是因故不能如期開會員（代表）大會，理監事聯席會議可先通過上年度報告與決算，之後仍應提大會追認，再報主管機關備查。聯席會議不會把上年度決算變成今年的期中報告。',
  boards:'若開的是理事會，由理事會編造報告；若開的是監事會，由監事會審核年度決算。審核結果要與決算併提會員（代表）大會，不能把其中一次會議當成大會通過。若大會不能如期開，依規定可先由理事會及監事會，或由理監事聯席會議通過，再提大會追認。'
 };
 const currentInfo=cut?'若本次要報告會議當年度的實際收支，可另做期中表。例如已結帳至'+cut+'，就可列'+current+'1月1日至'+cut+'。':'若本次要報告會議當年度的實際收支，可另做期中表，列到當年度最近已完成結帳且早於會議的日期；若尚未有已結帳期間，不必假設已有完整月份。';
 const steps=[general,process[kind],currentInfo+' 這是報表範例，不是法定申報截止日，也不取代正式的年度決算。'];
 const sources=[...refs];
 if(kind==='assembly'&&f.m>=10){
  const cy=f.y?showY(f.y,f.roc)+'年度':'當年度',ny=f.y?showY(f.y+1,f.roc)+'年':'下一年';
  steps.splice(1,0,['年底開大會',cy+'要到12月31日才結束，這次大會不能提'+cy+'的正式決算。這次要審的是'+(f.y?showY(f.y+1,f.roc)+'年度':'下一年度')+'的工作計畫和收支預算表（理事會在會計年度開始前編好）。'+cy+'的決算，理事會要在'+ny+'3月31日前編好、送監事會審核；下一次大會若來不及在這之前召開，可先經理事會及監事會或理監事聯席會議通過，報縣府備查，事後再提大會追認。']);
 }
 if(notice){
  const rule=noticeRule(kind);
  steps.push(['開會通知',rule.text+(mixedNotice?' '+noticePlanDate(kind,f):'')]);
  if(mixedNotice&&kind==='assembly')steps.push(['通知會員與報請主管機關不同','會員（代表）大會另應依人民團體法第26條報請主管機關派員列席；不能用報縣府代替通知會員。']);
  sources.push(...rule.refs);
 }
 if(budget){
  steps.push(['明年預算','如果「明年」是指會議當年度的下一年，預算應做'+(f.y?showY(f.y+1,f.roc)+'年度':'會議的下一年度')+'，由理事會在該會計年度開始前編造工作計畫與收支預算表。這是未來年度的計畫，不是前一年度的實際決算。']);
 }
 return {direct:true,category:'人民團體財務',title:labelDate(f)+' '+types[kind]+'：年度決算與期中收支要分開',summary:'年度決算做會議的上年度；會議當年度的實際收支另外列期中表。',steps,refs:sources};
}
// Calendar periods do not decide when accrued rights or obligations belong in the ledger.
function associationAccrual(t){
 if(!/一般協會|普通協會|(?:我們|本|該|這個)?協會|社會團體/.test(t)||/合作社|社員|公會|工會|商業團體|農會|漁會|財團法人|基金會|補助|核銷|募款|勸募|報稅|所得稅|活動取消|銀行帳戶|專戶|押金|代收|預付款|會費|會員費/.test(t))return null;
 if(!/入帳|列哪|入哪|算哪|算在|列在|算到|歸哪|入哪|列到|認列|列入|決算|報表|應收.{0,14}收到|收到.{0,12}算今年/.test(t))return null;
 if(!/現金制|現金收付|才入帳|權責發生|跨年.{0,8}(?:收款|收錢|給錢|入帳)|(?:去年|年底|上年度).{0,22}(?:今年|次年|隔年|明年).{0,12}(?:收|付|入帳)|(?:今年|次年|隔年|明年).{0,8}(?:收到|付款).{0,18}(?:去年|上年度)/.test(t))return null;
 return {
  head:'要看款項的權利或義務何時成立，不只看哪天收到或付出。',
  lines:[
   ['平時記帳與年度決算不同','一般社會團體平時若用現金收付制，年度決算要改按權責發生制調整。收入若在去年已確定有權收取，只是今年才收到，原則上列去年收入及期末應收款；今年收款時沖銷應收款，不重列收入。若收款權利今年才成立，不要倒列進去年。'],
   ['還不知道是哪一年成立','先核對合約、服務驗收或請款條件，確認權利成立的時點。證據不足時不能只憑匯款日期決定。支出也要看付款義務何時成立，不一律用實付日。']
  ],
  ref:law('社會團體財務處理辦法','D0050097',3)
 };
}
// A year/month mentioned as meeting context is not itself the informational intent.
function oralReportPeriod(t,now,wasReport,wasAccrual){
 const scoped=/一般協會|普通協會|一般社會團體/.test(t)||((wasReport||wasAccrual)&&/^(?:更正|不是|那|我們|換個講法)/.test(t)&&!/換題|新題|另問|另一個問題/.test(t));
 if(!scoped||/改選|罷免|除名|修章|投票|流會|改期|延期|不如期|臨時大會|補報|補審|補件|兩年前|上上年度|結算更正|記錯|不必開大會/.test(t))return null;
 const annual=/(?:去年|上一年|上年度|上個年度|前一年度).{0,12}(?:年度報表|正式的收支|收支|會計報告|財報|決算)|(?:去年的?活動款).{0,22}(?:去年的|去年|上年度|一到十二月)/.test(t);
 const fromTo=/從(?:哪一天|哪天|哪時|幾月|幾號)(?:到|算到|開始)|(?:做到|算到|列到|寫到)(?:12月|十二月|年底|今年.{0,6}月|哪天|哪個月|幾月)|一到十二月|幾月到幾月/.test(t);
 const march=/三月底|3月底|3月31[日號]/.test(t)&&/編|送|報備|縣府/.test(t);
 const both=/今年.{0,12}(?:截至|到|前|期中|[一二三四五六七八九十0-9]+月底)?.{0,9}收支|決算.{0,9}跟今年(?:期中|實際)|放一起|合在一起|今年期中/.test(t);
 const accrued=/去年.{0,18}(?:收入|活動|款).{0,13}(?:今年|隔年|次年).{0,6}(?:收到|拿到)|今年.{0,6}(?:才)?(?:拿到|收到).{0,10}去年.{0,10}(?:款|收入|活動)/.test(t);
 const prepaid=/(?:今年|本年).{0,7}(?:先拿到|先收到|先收).{0,8}(?:明年|次年).{0,7}(?:場租|租金)/.test(t);
 const minutes=/(?:會|會議)紀錄|送紀錄|紀錄要不要|紀錄要/.test(t);
 if(accrued&&!minutes&&!prepaid)return null;
 if(!(annual&&(fromTo||march||both||accrued&&minutes||prepaid)||prepaid&&(wasReport||wasAccrual)&&/分開|去年決算/.test(t)))return null;
 const candidates=uniqueDates(linkedDates(t,now).map.assembly??[]);
 const oralMeeting=new RegExp(String.raw`(?:民國)?\d{2,4}年`+monthDay+String.raw`(?=[^,;。?!]{0,12}(?:開|召開|舉行)[^,;。?!]{0,12}大會)`,'g');
 const stated=uniqueDates([...t.matchAll(oralMeeting)].map(m=>dateOf(m[0],now)).filter(Boolean));
 const ym=candidates.length===1?candidates[0]:candidates.length===0&&stated.length===1?stated[0]:null;
 const useROC=/民國\d{2,3}年|(?:^|[^\d])\d{2,3}年/.test(t);
 const year=ym?.y?(useROC?'民國'+(ym.y-1912)+'年':(ym.y-1)+'年'):'該決算年度';
 const thisYear=ym?.y?(useROC?'民國'+(ym.y-1911)+'年':ym.y+'年'):'當年度';
 const currentMonth=t.match(/(?:今年|本年|本年度)(?:截至|到|至)?([一二三四五六七八九十]{1,2}|\d{1,2})月底/)?.[1];
 const month=currentMonth?dateNumber(currentMonth):null;
 // A month named by the resident is not evidence that its books are closed.
 const unfinished=/(?:今年|本(?:年|年度)|期中|月[底末]|[一二三四五六七八九十0-9]月|這份帳|到目前|這幾個月)[^,，。;；!?！？]{0,15}(?:都|還|仍|尚|根本|其實|目前|一直){0,3}(?:沒有|沒|未)(?:有)?(?:完成)?(?:結帳|關帳|結清|結好|結算|結(?=[,，。;；!?！？]|$))/u.test(t);
 const positive=month>=1&&month<=12&&new RegExp('(?:帳(?:已|確實)|(?:已|已經|確已))(?:經)?(?:結帳到|關帳到|結到|結至)(?:'+month+'|'+chinese[month]+')月底|(?:'+month+'|'+chinese[month]+')月底(?:的)?(?:帳(?:務)?|收支)?(?:已經|已)(?:結帳|關帳|結好)').test(t);
 const example=unfinished?'你說今年這段帳還沒結，不能把'+(month?'報出的'+month+'月底':'未結帳的日期')+'當成截止；今年的期中表先填到最後確實結帳的日期。如果今年還沒有任何結帳日，先標示暫未結帳，不填成已結。':positive?'按你已確認的結帳情形，今年可另列'+thisYear+'1月1日至'+month+'月底。':month>=1&&month<=12?'如果帳確實結到'+month+'月底，才可另列'+thisYear+'1月1日至'+month+'月底；不把提到的月份當成已結帳。':'實際期中收支另外列到最近已結帳日，不假設某月已結帳。';
 const steps=[['先分兩張表','正式年度決算是完整會計年度，不延伸到下一年。'+example+' 期中表不能取代上年度決算。'],
  ['三月底不是通用送件期限','理事會於會計年度終了後三個月內（曆年制通常是次年3月31日前）編造上年度工作及會計報告。年度決算先由監事會審核，再提會員（代表）大會通過，才報主管機關備查。']];
 if(prepaid)steps.push(['先收款不等於已賺取','若今年先收到明年才提供場地使用的租金，與去年的決算分開；按契約及提供使用的時點核對預收款，尚未賺取的不要先當今年已實現收入。']);
 else if(accrued)steps.push(...associationAccrual(t)?.lines??[[ '收到的日期不是唯一依據','如果去年已確定有收款權利，年度決算按權責列去年收入及期末應收款，今年收款沖銷，不重列。若受領權今年才成立，不倒列入去年。先核對契約、履約與請款條件。']]);
 const asksFiling=/法定.{0,5}(?:報備|備查).{0,5}(?:多久|幾天|期限)|(?:報備|送縣府|送件).{0,7}(?:多久|期限|幾天|何時)/.test(t);
 if(minutes||asksFiling)steps.push(['會議紀錄是另一件',(minutes?'':'若你問的是大會會議紀錄，')+'會員（代表）大會會議紀錄於閉會後30日內報主管機關備查，不等款項撥入才算；不是期中表或所有財報的通用送件期限。']);
 return {direct:true,guarded:true,category:'一般協會｜收支報表期間與報備',title:'年度決算和今年實際收支分開',summary:'年度決算填'+year+'1月1日至12月31日；今年實際收支另做期中表。只問報表期間，不用先決定開哪種會或開會日期。',steps,refs:[refs[0],law('社會團體財務處理辦法','D0050097',3),refs[1],refs[3],...((minutes||asksFiling)?[law('人民團體會務輔導辦法','D0020094',12)]:[])],questionState:{focus:'cross-finance-reporting-period'}};
}
// Period and reporting questions do not need a precise meeting date.
// A report cutoff is tied to a ledger or report, not simply to a meeting's month.
function statedInterimPeriod(text,wasReport){
 const t=text.replace(/(?:不是|並非|不想|先不|不)(?:要)?(?:在)?(?:問|談|看|說)?(?:今年|本年度|這一年度)?(?:的)?(?:支出|收入|年度|會務)?預算(?=[,、;。!?]|而是|只問|只看|$)/g,'');
 if(/合作社|社員|公會|工會|商業團體|農會|漁會|財團法人|基金會|補助|核銷|勸募|報稅|跨年|應收|預收|預算|實際今日|延期|改期|投票|修章|退社|解散|(?:民國)?[0-9]{2,4}年/.test(t))return null;
 const fresh=/^(?:換題|換(?:個|一個)?(?:問題|題目)|新題|另問)/.test(t);
 const linked=wasReport&&!fresh&&/^(?:更正|我是說|我說的是|不是問|不是要|那|今年)/.test(t);
 const identity=/一般協會|普通協會|(?:我們|本會|一家|我們的)(?:是|的)?協會|一般社會團體/.test(t)||linked;
 if(!identity)return null;
 const annual=/(?:去年|上年度|前一年度)(?:的)?(?:全年|決算|實際收支|收支|財務書表|財報)/.test(t);
 const interim=/期中(?:帳|表|收支|財報)|(?:今年|本年(?:度)?)[^,、;。!?]{0,16}(?:帳|收支|實際支出|報表)/.test(t);
 if(!interim||!/(?:哪段|哪天|哪時|從何|怎(?:麼|樣)(?:填|寫|列)|填哪|填到.{0,8}(?:嗎|可以)|怎麼算|起訖|可以.{0,6}(?:一起|合併)|要.{0,5}放一起|從.+開始)/.test(t))return null;
 const openCut=new RegExp('(?:今年|本年(?:度)?)?(?:('+monthToken+')月(?:底|末)|期中(?:表|收支)?)(?:的)?(?:帳(?:務)?)?(?:還|仍|尚)?(?:沒|未)(?:有)?(?:完成)?(?:結帳|關帳|結清)');
 if(!annual&&openCut.test(t)&&/填到|寫到|列到/.test(t)){
  return {direct:true,guarded:true,category:'一般協會｜期中收支',title:'未結帳的日期不能當成截止日',summary:'先不要填到尚未結帳的日期。若已有結帳日，期中表可從當年度1月1日列到最近實際結帳日；如果今年還沒有結帳日，不要填成已結帳。',steps:['這是期中報表期間，不是送件期限，也不能代替上年度決算。'],refs:[...refs],questionState:{focus:'cross-finance-reporting-period'}};
 }
 const only=/不是(?:要|在)?(?:報|問|做|填)?(?:前一年的|上年度的|上年度|去年的|去年|年度)?決算|(?:不做|不問|不報)(?:上年度|去年)決算/.test(t);
 if(!annual&&!only&&!linked)return null;
 const token='('+monthToken+')月(?:底|末)';
 const list=[
  '(?:帳(?:務)?(?:只|已|目前|剛){0,2}(?:結|關帳|結帳)(?:到|至)|(?:期中(?:的)?(?:帳|收支表|表|報表)|台帳)(?:先|只|寫|做了?|做到|結帳|結|記到|寫到|列到|截止|做到|到|截至|至){1,3})'+token,
  '(?:今年|本年(?:度)?)(?:的)?(?:到|截至|至)?'+token+'(?:的)?(?:止)?(?:期中|收支|帳)'
 ];
 const candidates=[...new Set(list.flatMap(s=>[...t.matchAll(new RegExp(s,'g'))].map(x=>dateNumber(x[1]))).filter(m=>m>=1&&m<=12))];
 const unfinished=/(?:今年|本年|期中(?:收支)?)(?:的)?(?:收支)?帳(?:還|尚|仍)?(?:沒|未)(?:結帳|結|關帳)|期中(?:表|帳)(?:還|尚|仍)(?:沒|未)(?:結帳|結|關帳)/.test(t);
 const suggested=/要填到|是否算到|可以寫到|可不可以列到|應填到/.test(t);
 if(candidates.length>1||candidates.length===0&&!(unfinished&&suggested))return null;
 const m=candidates[0],end=m?m+'月底':null;
 const open=!end||new RegExp('(?:'+chinese[m]+'|'+m+')月(?:底|末|份)?(?:的)?(?:帳(?:務)?)?(?:還|尚|仍)?(?:沒|未)(?:結帳|結|關帳)').test(t);
 const steps=[
  ['實際已結帳才列入',open?'你說帳還沒結，先用最後實際完成結帳的日期；不能以未結帳的月份或會議當天當作已完成。':'期中表的期間用實際帳目，不從開會那天起算，也不把未結帳的月份列成已結帳。年分填這份期中表的會計年度。'],
  ['兩種用途不同','期中收支不能取代上年度正式決算，不是固定的法定送件日期。上年度決算依法審核、通過，再報主管機關；若主管機關另有專用表或較嚴規定，按其要求。']
 ];
 if(/手機|帳號|帳戶.{0,5}(?:末|後)[四4]碼|名冊/.test(t))steps.push(['會內報告不必帶入完整帳戶資料','只要說明這段期間的收入、支出與餘額，不必為此把會員資料或完整的銀行資訊貼到群組。依法需供查核時，再走正式管道。']);
 return {direct:true,guarded:true,category:'一般協會｜收支報表期間與報備',title:only?'期中表的期間，看帳結到哪一天':'去年決算與今年期中收支，分兩張表',
 summary:(only?'':'去年決算填去年1月1日至12月31日；')+(open?(end?'今年期中表不能把尚未結帳的'+end+'當成固定截止日。':'今年期中表先填到最近確實已結帳的日期，不以開會月份推定結帳日。'):'今年期中收支若已確實結帳至'+end+'，填今年1月1日至'+end+'。'),steps,refs:[law('社會團體財務處理辦法','D0050097',2),refs[0],refs[1]],questionState:{focus:'cross-finance-reporting-period'}};
}


function explicitLedgerPeriod(q,now){
 const t=clean(q).replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:信用合作社|合作社|公會)(?=$|[，,。；;、:?!]|而是)/g,'');
 if(!t||t.length>260||!/(?:一般|普通)協會|我們(?:是|這個|的)?協會|本會|一般社會團體|^協會/.test(t))return null;
 if(/合作社|信用|公會|工會|財團法人|基金會|公司|國際性|核銷|補助|預算|應收|預收|勸募|所得稅|農曆|逾期補報|不確定|(?:19|20)\d{2}年|民國\d{2,3}年|上上年度/.test(t))return null;
 if(/(?:帳|月底|月末|收支).{0,8}(?:尚|還|仍)?(?:沒|未)(?:結帳|關帳|結|關)|(?:假如|如果|假設|若).{0,8}(?:結到|關帳|已結)/.test(t))return null;
 const narrow=/(?:期中|本年|今年).{0,16}(?:表|收支|起訖|起迄)|(?:今年|本年).{0,8}那(?:本|份)|(?:去年|上年度).{0,16}(?:期中|今年)/.test(t);
 const want=/起[迄訖]|填(?:什麼|哪一天|哪天|到|怎麼)|從哪.{0,10}到|哪天到哪天|怎麼(?:寫|填|列)|兩份.{0,8}日期|日期怎麼|起算/.test(t);
 const extra=/通知|寄信|審核.{0,8}幾天|投票|選舉|除名|修章|備查.{0,5}件/.test(t);
 if(!narrow||!want||extra)return null;
 const patterns=[
  String.raw`(?:已經|已|帳(?:已|確實))(?:結帳到|關帳到|結到|結至)(${monthToken})月(?:(底|末)|(${dayToken})[日號])`,
  String.raw`(${monthToken})月(?:(底|末)|(${dayToken})[日號])(?:的)?(?:帳|帳務|收支)?(?:已經|已)(?:關帳|關|結帳|結好|結清|結算)`,
  String.raw`(?:今年|本年|當年)(?:的)?(?:1|一)(?:月)?(?:到|至)(${monthToken})月(?:的)?(?:已經|已)(?:結帳|關帳|結好)`
 ];
 const found=[];
 for(const p of patterns)for(const f of t.matchAll(new RegExp(p,'g'))){
  const m=dateNumber(f[1]),year=Number(taipeiCalendar.format(now)),d=f[3]?dateNumber(f[3]):days(year,m);
  if(m>=1&&m<=12&&d>=1&&d<=days(year,m))found.push({m,d});
 }
 const ends=[...new Map(found.map(x=>[x.m+'-'+x.d,x])).values()];
 if(ends.length!==1)return null;
 const annualOnly=/(?:不是|不問|不要|先不問)(?:要|想|在|問|算|做)?(?:今年|本年)?(?:的)?期中(?:收支|報表)?/.test(t);
 if(annualOnly)return null;
 const noAnnual=/(?:不是|並非|不要|先不要|不問)(?:要|在|問|算|報|做)*(?:上(?:一)?年度|去年|正式|年度)?(?:的)?(?:決算|年度報表)/.test(t);
 const dual=!noAnnual&&/(?:去年|上年度|上一年)(?:的)?(?:全年|整年|決算|年報|年度報表|那本|那份|年度收支)|年度(?:決算|報表).{0,8}(?:另外|分開|一起)|(?:兩份|兩張).{0,5}收支/.test(t);
 const end=ends[0].m+'月'+ends[0].d+'日';
 const summary=(dual?'一般曆年制協會的上年度決算：去年1月1日至12月31日。':'')+'你說帳已結到'+end+'，今年期中收支填今年1月1日至'+end+'。即使大會改期，也不把期中表的截止日改成開會日。';
 const steps=[['期間與報備不要混算','這是表內的帳務期間，不是向主管機關送件的日期。期中表可供會內了解今年實際收支，不能代替正式年度決算。']];
 const extraRefs=[];
 if(/(?:會議|大會)(?:的)?(?:紀錄|記錄).{0,7}(?:多久|報|送)/.test(t)){steps.push(['另答大會紀錄','一般協會會員（代表）大會會議紀錄另於閉會後30日內報原主管機關備查。']);extraRefs.push(law('人民團體會務輔導辦法','D0020094',12));}
 return {direct:true,guarded:true,category:'一般協會｜收支報表期間',title:dual?'依實際結帳日分開填年度與期中兩份':'先按實際結帳日填期中收支',summary,steps,refs:[refs[0],refs[1],...extraRefs],questionState:{focus:'cross-finance-reporting-period'}};
}

function explicitAnnualSteps(q,wasReport){
 const t=clean(q);
 if(t.length>240||/合作社|社員|公會|工會|國際性|基金會|補助|核銷|改選|罷免|選舉|修章|除名|逾期|補報|解散|監事會紀錄|理事會紀錄|臨時大會|延期|改期/.test(t))return null;
 const linked=wasReport&&/^(?:更正|補充|不是|我只問|那|只問)/.test(t)&&!/另問|換題|換個問題/.test(t);
 if(!linked&&!/協會|社會團體/.test(t))return null;
 if(!/(?:去年|上年度|上一年度|上年).{0,12}(?:決算|收支|年度表|從一月|是從一月|從1月)|(?:決算|收支).{0,7}(?:去年|上年度)/.test(t))return null;
 if(!/(?:理事會.{0,14}編|(?:何時|幾月|哪時).{0,10}編造|編造.{0,10}(?:期限|幾月))/.test(t))return null;
 if(!/(?:大會|會議)(?:的)?(?:記錄|紀錄).{0,14}(?:送|備查|報)|(?:報|送).{0,8}(?:大會|會議)(?:的)?(?:記錄|紀錄)/.test(t))return null;
 const strip=t.replace(/(?:不是|先不|不|不要)問(?:今年(?:的)?)?期中(?:收支|表|報表)?/g,'');
 if(/期中|跨年|預收|應收|收款權利/.test(strip))return null;
 const hasAssembly=/會員(?:[（(]?代表[）)]?)?大會|大會紀錄|大會記錄/.test(t);
 return {direct:true,guarded:true,category:'一般協會｜年度決算與會議紀錄',title:'年度區間、編造、會議紀錄分開算',
 summary:'一般曆年制協會的上年度決算是去年1月1日至12月31日。理事會應在年度終了後三個月內編造上年度工作報告及會計報告，通常是次年3月31日前。',
 steps:[['編造不等於送件','年度決算經監事會審核，再經會員（代表）大會通過，報主管機關備查。若無法如期開會員大會，依財務處理辦法第11條的例外，先由理事會及監事會或理監事聯席會議通過，事後由大會追認，再報備查。'],['會議紀錄的期限另外算',(hasAssembly?'會員（代表）大會會議紀錄':'如果指會員（代表）大會的會議紀錄，')+'應於閉會後30日內報主管機關備查，不從編好決算那天起算。理事會、監事會的紀錄原則自行留存，依法須核辦的決議另辦。']],
 refs:[refs[0],refs[1],refs[3],law('人民團體會務輔導辦法','D0020094',12)],questionState:{focus:'cross-finance-reporting-period'}};
}
// A stated calendar year attached to an ordinary association's assembly is not the reporting year.
function ordinaryMeetingPreviousYear(q,now,wasReport){
 const t=clean(q).replace(/(?:我們|我們家|本會)?不是(?:普通)?合作社[,，、]?(?:我們)?(?:而)?是(?:一般|普通)協會(?=[,，、。；;！!？?]|$)/,'一般協會');
 if(t.length>145||/合作社|社員|公會|工會|基金會|法人|農會|漁會|跨年|發票|補助|補報|補送|逾期|未過|沒過|未通過|沒通過|期中|上上年|前年|改期|臨時|開會通知|選舉|改選|倒填|另問|換題|換個問題/.test(t))return null;
 const correction=wasReport&&/^(?:不對|更正|我剛(?:說錯|講錯))[,，。；;]?(?:應該)?是?(?:民國)?\d{2,4}年/.test(t)&&/去年的呢|(?:去年|上(?:一)?年度)(?:的)?(?:收支|決算|報表|帳)/.test(t);
 const fromAssembly=/(?:一般|普通)協會|社會團體/.test(t)&&meetingType(t)==='assembly'&&
 /(?:去年|上(?:一)?年度)(?:的)?(?:收支|決算|報表|帳)/.test(t)&&/(?:哪一?年|哪一天|哪天|起訖|起迄|哪一段|哪段)/.test(t);
 if(!correction&&!fromAssembly)return null;
 const assemblyLabel='(?:會員(?:[（(]?代表[）)]?)?大會|大會)';
 const datedAssembly=new RegExp(String.raw`(?:民國)?\d{2,4}年`+monthDay+'(?=(?:才|就|預計|要|會|已經)?(?:開|召開|舉行)'+assemblyLabel+')','g');
 const dateCorrection=new RegExp(String.raw`(?:民國)?\d{2,4}年`+monthDay+String.raw`(?=(?:才|就|預計|要|會|已經)?(?:開(?:會|會員大會|大會)?|召開(?:會員大會|大會)|舉行(?:會員大會|大會))(?=[,，。；;！？!?]|$))`,'g');
 const dates=[...t.matchAll(correction?dateCorrection:datedAssembly)];
 if(dates.length!==1||[...t.matchAll(/\d{2,4}年/g)].length!==1||lunarDate.test(t))return null;
 const d=dateOf(dates[0][0],now);if(!d?.y)return null;
 const roc=/^(?:民國)?\d{2,3}年/.test(dates[0][0]);
 const year=roc?'民國'+(d.y-1912)+'年':(d.y-1)+'年';
 const steps=[['編製和送件分開','年度終了後三個月內由理事會編製上年度工作報告及會計報告；決算先經監事會審核，再提會員（代表）大會通過後報主管機關備查。']];
 if(/會議紀錄|會議記錄|議事錄/.test(t))steps.push(['大會紀錄另外送','會員（代表）大會會議紀錄應於閉會後30日內報主管機關備查。']);
 return {direct:true,guarded:true,category:'一般協會｜年度決算期間',title:'上年度決算不跟著開會日切帳',summary:(correction?'按你更正後的開會年份，':'若這場大會要審的是上年度決算，')+'報表填'+year+'1月1日至12月31日，不填到這場大會的開會日。',steps,refs:[refs[0],refs[1],refs[3],law('人民團體會務輔導辦法','D0020094',12)],questionState:{focus:'cross-finance-reporting-period'}};
}
// Short fiscal-range questions are not association-directory searches.
function plainAssociationLedgerRange(q,now,prior){
 const raw=clean(q),reset=/^(?:換題|換個問題|另問|新題)/.test(raw);
 const t=raw.replace(/(?:不是|並非|不想)(?:要|在)?(?:找|查)(?:的是)?協會(?:名字|名稱|名冊)(?=[，,。;；!?]|$)/g,'');
 const association=/一般協會|普通協會|社會團體|(?:我們|本)協會|^協會/.test(t);
 const continued=!reset&&prior&&/^(?:更正|補充|不是|我改問|其實)/.test(t);
 if(!t||t.length>210||!association&&!continued||/補報|前年度會計|未結帳|還沒結帳|會期改|會期不定|上上年度|沒結帳|就(?:是|這次)為了收款|合作社|社員|公會|工會|農會|漁會|公司|企業|財團法人|補助|核銷|公益勸募|所得稅|報稅|銀行|逾期|退件|日期未定|會議紀錄|開會通知|召集|罷免|改選|票數|章程|預算|查帳|是否立案|立案資料|有幾個|有多少個|協會設立|回函|電話|監事會|實際付款|去年收款|認列/.test(t))return null;
 const annual=/(?:年度|上年度|去年|上一年度|上年).{0,14}(?:收支|(?:收入|收了).{0,7}(?:支出|花了)|決算|財報|會計報告)|(?:收支|決算|財報|會計報告).{0,9}(?:是|算|做|屬於)?(?:去年|上年度)/.test(t);
 const range=/哪一段|哪段|哪一段期間|(?:從|自).{0,15}到|一月第一天|頭一天|年底(?:前|算完|結束)?|12月31日|十二月三十一日|起訖|算到哪天|填到哪天|哪(?:天|日)到哪(?:天|日)/.test(t);
 const interim=/期中(?:帳|表|收支)?|今年(?:的)?實際收支/.test(t);
 const onlyInterim=interim&&/(?:不是|不問|不要|只要|只問|只有).{0,10}(?:去年|上年|今年(?:的)?期中)/.test(t)&&!/(?:分開|另外|也想|還要另|跟今年)/.test(t);
 const compare=annual&&interim&&/能不能|可以|一起|另(?:列|做)|分開|同一張|併成|一張|混在/.test(t);
 const confirmed=t.match(new RegExp('(?:帳(?:目|務)?(?:確實|已經|已|目前已|只已)(?:結帳|關帳|結)(?:到|至)|(?:確實|已經|已)(?:結帳|關帳|結)(?:到|至))('+monthToken+')月(?:(底)|('+dayToken+')[日號])'));
 if(!(annual&&range||compare||onlyInterim&&confirmed&&(range||/能|可|嗎/.test(t))))return null;
 const exactCut=confirmed&&!/還沒|尚未|未完成|不確定|如果|預計/.test(t)?dateNumber(confirmed[1]):null;
 const day=confirmed?.[3]?dateNumber(confirmed[3]):null;
 const year=Number(taipeiCalendar.format(now)),end=exactCut&&exactCut>=1&&exactCut<=12?(day&&day<=days(year,exactCut)?exactCut+'月'+day+'日':!day?exactCut+'月'+days(year,exactCut)+'日':null):null;
 const named=t.match(/(?:民國)?(\d{2,4})(?:年|年度|的頭一天)/);
 const requested=named?Number(named[1]):null;
 const namedYear=requested!==null&&requested<1000?requested+1911:requested;
 const conflict=namedYear!==null&&/去年|上年度/.test(t)&&namedYear!==year-1;
 const annualLine='一般社會團體的年度決算依會計年度填1月1日至12月31日，不以開會日切帳。';
 const midLine=end?'你說今年已結到'+end+'，當年度期中收支可另列今年1月1日至'+end+'，不取代正式年度決算。':'要列今年期中收支，就另做一張表，從今年1月1日填到最後確定已結帳的日期；不取代正式年度決算。';
 const summary=onlyInterim?midLine:conflict?'會計年度固定是1月1日至12月31日。'+namedYear+'年與按今天所說的「去年」不同；請確認你要填哪一年的決算。不是按開會日結束。':annualLine+(compare?' 不要與今年期中收支併成同一張。 '+midLine:'');
 const sources=[law('社會團體財務處理辦法','D0050097',2),...refs];
 const steps=onlyInterim?[['期中資料與年度決算分開','期中表供掌握當年度實際收支，並不是送件期限。']]:
  [['年度報表編製與備查分開','一般社會團體理事會於年度終了後3個月內編上年度工作及會計報告；決算先由監事會審核，再提會員（代表）大會通過才報主管機關備查。']];
 return {direct:true,guarded:true,category:'一般協會｜收支報表期間',title:onlyInterim?'只列今年期中收支，以最後結帳日為準':'年度決算填完整曆年，並非填到開會日',summary,steps,refs:sources,questionState:{focus:'cross-finance-reporting-period'}};
}
function existingReportingPeriod(q,now=new Date(),wasReport=false,wasAccrual=false){
 const priorYear=ordinaryMeetingPreviousYear(q,now,wasReport);if(priorYear)return priorYear;
 const annualSteps=explicitAnnualSteps(q,wasReport);if(annualSteps)return annualSteps;
 const explicit=explicitLedgerPeriod(q,now);if(explicit)return explicit;
 const t=clean(q).replace(/(?:不是要|不問|先不問|不是在問|不是問)(?:算|查|看)?[^,，。;；!?！？]{0,20}(?:通知|通知日|哪一天開會|開會那一天)[^,，。;；!?！？]{0,8}(?=[,，。;；!?！？]|$)/g,'');
 if(t&&t.length<=320){const stated=statedInterimPeriod(t,wasReport);if(stated)return stated;}
 if(!t||t.length>320||/合作社|社員|公會|工會|商業團體|農會|漁會|財團法人|基金會|國際性|成立大會|補助|核銷|勸募|報稅|所得稅|解散|通知|遭駁|沒過|未通過|還沒通過|未召開|沒開|逾期|異議|追認|補送|預算/.test(t))return null;
 const exactCut=t.match(new RegExp(String.raw`(?:帳(?:務)?(?:只|剛|已|已經|目前|目前只){0,2}(?:結|結帳|關帳)(?:到|至)|(?:結帳|關帳)(?:結)?(?:到|至))(${monthToken})月(?:(底)|(${dayToken})(?:日|號)?)(?=[,，。;；？！!?]|$)`));
 const interimIntent=/期中收支|今年.{0,6}實際收支/.test(t);
 const asksHow=/要怎麼填|怎樣填|怎麼列|填到|做到|寫到|期中收支.{0,8}起訖/.test(t);
 const sole=!/(?:和|及|跟|另問|兩張|兩份).{0,12}(?:去年|上年度|決算|年度報告)|跨年|預收|應收|補(?:列|辦)|還沒結|沒關帳|不確定|尚未結/.test(t);
 if(exactCut&&interimIntent&&asksHow&&sole){
  const m=dateNumber(exactCut[1]), d=exactCut[3]?dateNumber(exactCut[3]):null;
  if(m>=1&&m<=12&&(exactCut[2]||d>=1&&d<=days(2000,m))){
   const end=m+'月'+(exactCut[2]?'底':d+'日');
   const qualifier=/一般協會|普通協會|社會團體/.test(t)?'':'如果是採曆年制的協會，';
   return {direct:true,guarded:true,category:'會議資料｜期中收支期間',title:'期中表填到最後已結帳日',summary:qualifier+'已結帳到'+end+'，這份期中收支可列當年度1月1日至'+end+'。不用填到今天或開會當天。',steps:['尚未結帳的收入與支出不要當成已結帳數填入。期中收支另列，不取代正式年度決算，也不是法定送件期限。'],refs:[refs[0],refs[1]],questionState:{focus:'cross-finance-reporting-period'}};
  }
 }
 const oral=oralReportPeriod(t,now,wasReport,wasAccrual);if(oral)return oral;
 if(wasAccrual&&/^(?:更正|其實|不是去年)/.test(t)&&/(?:收款權利|收入的?權利|請款權利)/.test(t)&&/(?:今年|本年)(?:才|方)(?:真正)?成立/.test(t)){
  return {direct:true,category:'一般協會｜跨年收支認列',title:'今年才成立的收款權利，不倒列去年',summary:'若核對合約、驗收或其他依據後，確認收款權利今年才成立，就不列入去年決算；不能只看收款日。',steps:['只有去年已經成立、今年才收款的收入，決算時才回到去年認列。'],refs:[law('社會團體財務處理辦法','D0050097',3)],questionState:{focus:'association-accrual-year'}};
 }
 const annualVsCurrent=/(?:去年|上年度).{0,28}(?:年底|十二月底|12月底|十二月三十一|12月31|一月|1月).{0,16}(?:還是|或是|到|至).{0,12}(?:今年|本年度|本年).{0,8}(?:四月|4月|月底)|(?:去年|上年度).{0,22}(?:今年|本年度).{0,14}(?:算同一張|放同一張|同一份|另列|分開做)/.test(t);
 const interimOnly=/今年|本年|本年度|期中/.test(t)&&/期中|收支|實際(?:花|支出|收入)|開會前.{0,8}(?:花|支出)|花多少/.test(t)&&!/換題|換個問題|新的問題/.test(t);
 const interimFollow=wasReport&&/^(?:那|我是說|我不是要去年|不是去年|(?:我要)?更正|今年)/.test(t)&&interimOnly&&(!annualVsCurrent||/不是問(?:年度)?決算/.test(t));
 const accrual=associationAccrual(t);
 const yearQuery=t.match(/(?:^|[^0-9])(?:民國)?([0-9]{2,4})年(?:度)?(?:的)?(?:年度收支|會計報告|財務報表|年度決算|決算|收支報表)|(?:年度會計報告|會計報告|年度收支|財務報表|年度決算|收支報表)(?:是|屬於|做|填)?(?:民國)?([0-9]{2,4})年/);
 const exactPeriod=yearQuery&&/哪一天到哪一天|哪天到哪天|從哪.{0,9}到|起訖|哪個期間|哪段期間/.test(t);
 if(exactPeriod&&new Set([...t.matchAll(/(?:^|[^0-9])([0-9]{2,4})年/g)].map(m=>m[1])).size===1&&!/補報|期中|(?:不是|並非)(?:民國)?[0-9]+年度/.test(t)){
  const y=+(yearQuery[1]||yearQuery[2]);
  if((y>=101&&y<=288)||(y>=2012&&y<=2199)){
   const year=(y<1000?'民國':'')+y+'年';
   return {direct:true,category:'一般協會｜指定會計年度',title:'依指定年度填完整一個會計年度',summary:'一般曆年制社會團體的'+year+'度會計報告，期間是'+year+'1月1日至12月31日。不是用開會日或次年收款日切帳。',steps:['這是報表涵蓋的期間，不是編製或送件截止日。若目的事業主管機關另有嚴格規定，應依其規定。'],refs:[refs[0],law('社會團體財務處理辦法','D0050097',2)],questionState:{focus:'cross-finance-reporting-period'}};
  }
 }
 const oralMixed=!!accrual&&/(?:年度|決算|上年).{0,8}(?:哪時|何時|多久|怎樣|哪天).{0,5}(?:編|報)|哪期.{0,6}(?:會員|大會)|(?:會後|散會).{0,8}(?:哪份|多久|何時).{0,6}(?:報|送)/.test(t);
 const periodTiming=/(?:算到|做到|填到|列到|寫到)(?:哪天|哪一天|幾月|幾號)|起訖|報表期間|何時編|什麼時候編|幾月編|何時報備|(?:大會|會員).{0,11}通過後.{0,6}(?:送|報)|閉會.{0,7}(?:送|報)會議紀錄/.test(t);
 if(accrual&&!periodTiming&&!annualVsCurrent&&!oralMixed)return {direct:true,category:'一般協會｜跨年收支認列',title:'跨年收到款項，不一定列在收款年度',summary:accrual.head,steps:accrual.lines,refs:[accrual.ref],questionState:{focus:"association-accrual-year"}};
 if(!oralMixed&&!interimFollow&&!annualVsCurrent&&!/(?:收支(?:報告|報表|表|決算)|(?:去年|上年(?:度)?)(?:的)?(?:收支|決算)|年度收支|財務(?:報告|報表)|年度決算|期中收支|會計報告|財報)/.test(t))return null;
 if(!oralMixed&&!interimFollow&&!annualVsCurrent&&!/填報.{0,8}(?:時間|期限|期間|日期)|(?:做到|填到|算到|列到|寫到)(?:幾月|幾號|哪(個)?月|哪一天|幾日|哪天|哪個月|今年[^，,。？?]{0,8}月|[一二三四五六七八九十0-9]+月底)|(?:是)?民國哪一年|從哪一天.{0,5}到|報表期間|正確.{0,8}期間|起訖|哪段時間|多久(?:應|要)?報|什麼時候編|何時編|(?:何時|什麼時候|幾月|哪天|哪時).{0,7}(?:填報|報備|送件|報到|編好)|(?:填報|送縣府|報備)(?:要|是)?(?:幾月|哪天|何時)/.test(t))return null;
 if(/(?:更正|只是改).{0,8}期別|(?:上上年度|前年度|兩年前|補報).{0,6}(?:決算|報表)|(?:^|[^0-9])[0-9]{2,4}年度的?(?:決算|報表)/.test(t))return null;
 const scoped=interimFollow||/一般協會|普通協會|社會團體|協會|會員(?:代表)?大會/.test(t);
 if(!scoped&&!/^(?:收支報表|財務報表|收支報告)(?:正確|要|一般協會)?/.test(t))return null;
 const state=start(q,now);
 // The alternatives are report endpoints, not a source of the meeting date.
 const f=annualVsCurrent?null:(state?.date??(!lunarDate.test(t)&&/開(?:會員(?:代表)?)?大會|會議|召開/.test(t)?dateOf(q,now):null));
 const label=f?.m?f.m+'月':null;
 const useROC=/(?:民國[0-9]{0,3}|(?:^|[^0-9])[0-9]{2,3}年)/.test(t);
 const fmt=y=>useROC?'民國'+(y-1911)+'年':y+'年';
 const current=f?.y?fmt(f.y):'當年度';
 const previous=f?.y?fmt(f.y-1)+'（上年度）':'上年度';
 if(interimFollow){
  const statedRange=t.match(new RegExp('(?:今年|本年(?:度)?)(?:一|1)(?:月(?:一|1)日?)?(?:到|至)('+monthToken+')月底'));
  const rangeMonth=statedRange?dateNumber(statedRange[1]):null;
  const application=/補助|核銷|稅務|尚未|還沒|沒有結|不確定/.test(t);
  if(rangeMonth>=1&&rangeMonth<=12&&!application){
   const end=rangeMonth===2&&!f?.y?'2月底':rangeMonth+'月'+days(f?.y??2000,rangeMonth)+'日';
   return {direct:true,category:'一般協會｜期中收支',title:'今年的期中收支可另列',summary:'如果這份是當年度期中表，且帳確實結到'+end+'，起日填1月1日，迄日填'+end+'。若尚未結到該日，改用最後確實完成結帳的日期。',steps:['不能取代上年度的正式決算。若是補助核銷或主管機關指定表格，應按該案要求的期間。'],refs:[...refs],questionState:{focus:'cross-finance-reporting-period'}};
  }
  const userApril=/(?:到|至|列在|寫到|算到|截止)?.{0,7}(?:四月底|4月底|四月三十|4月30)/.test(t);
  return {direct:true,category:'一般協會｜期中收支',title:'今年的期中收支可另列',summary:userApril?'如果是會內報告，而且帳已結到4月30日，可以列當年度1月1日至4月30日。':'如果只是報告今年實際收支，可以從1月1日列到最近已完成結帳的日期。',steps:['這不是固定的法定截止日，也不能取代上年度決算。若是補助核銷或主管機關指定的報表，應使用該案要求的期間。'],refs:[...refs],questionState:{focus:'cross-finance-reporting-period'}};
 }
 // Use stated reconciled dates, never a meeting date or a later unclosed month.
 const closedMonths=new Set(), unconfirmedMonths=new Set();
 for(const phrase of t.split(/[,，、。;；!?！？]/)){
  const m=phrase.match(new RegExp('^(?:(?:一般|普通)協會|社會團體)?(?:(?:今年|本年(?:度)?)的?)?(?:[帳账](?:務|目)?(?:已經|已|只|剛)?(?:結帳|關帳|結)|(?:已經|已)?(?:結帳|關帳))(?:做到|到|至)('+monthToken+')月底(?:為止|截止|止)?$'));
  if(m){const value=dateNumber(m[1]);if(value>=1&&value<=12)closedMonths.add(value);}
  const no=phrase.match(new RegExp('('+monthToken+')月底(?:仍|都)?(?:還沒|還沒有|尚未|未|沒有|沒)(?:完成)?(?:結帳|關帳|結)'));
  if(no)unconfirmedMonths.add(dateNumber(no[1]));
 }
 // A named report range disambiguates a colloquial confirmation such as 帳就結到三月.
 const reportRange=t.match(new RegExp('(?:今年|本年(?:度)?)(?:一|1)(?:月(?:一|1)日?)?(?:到|至)('+monthToken+')月底'));
 const saidClosed=t.match(new RegExp('(?:^|[,，。;；])(?:帳|帳務)(?:就|確實|已經|已)(?:結帳|關帳|結)(?:到|至)('+monthToken+')月(?=[,，。;；!?！？]|$)'));
 if(reportRange&&saidClosed&&!/如果|假如|預計|打算|尚未|還沒|未結|不確定|補助|核銷/.test(t)){
  const m=dateNumber(reportRange[1]);
  if(m>=1&&m<=12&&m===dateNumber(saidClosed[1]))closedMonths.add(m);
 }
 const candidateMonth=closedMonths.size===1?[...closedMonths][0]:null;
 const cutoffConflict=closedMonths.size>1||(candidateMonth!==null&&unconfirmedMonths.has(candidateMonth));
 const knownMonth=!cutoffConflict?candidateMonth:null;
 const knownCut=knownMonth?(knownMonth===2&&!f?.y?'2月底':knownMonth+'月'+days(f?.y??2000,knownMonth)+'日'):null;
 const aprilOpen=/(?:4月|四月)(?:底)?(?:都)?(?:還|尚|沒|未)(?:沒|未)?(?:結帳|結|關帳)/.test(t);
 const cut=!cutoffConflict&&!aprilOpen&&(annualVsCurrent&&/四月底|4月底|四月|4月/.test(t)?'4月30日':f?.m>1?(f.m===3&&!f.y?'2月底':(f.m-1)+'月'+days(f.y??2000,f.m-1)+'日'):null);
 const a=[['填報表的期間：不以開會日切帳','正式年度決算填該決算年度的1月1日至12月31日。'+(label?'例如'+(f?.y?fmt(f.y):'今年')+label+'的大會，若是審上一年度決算，填'+previous+'1月1日至12月31日，不填到當年'+label+'。':'例行大會常審上一年度，但若補審其他年度，仍填實際報表所屬年度。')],
 ['如果要在會中報告今年實際收支','今年的期中收支另列。'+(aprilOpen?'如果4月底尚未結帳，不假設已結至4月30日。 ':'')+(cutoffConflict?'你提供的結帳日期互相牴觸，先釐清最後確實完成結帳的日期，不自行套用開會月份。':knownCut?'按你已確認的結帳情形，今年期中表可列1月1日至'+knownCut+'。':cut?'例如帳已結到'+cut+'，期中表可列'+current+'1月1日至'+cut+'。':'列到最近確實完成結帳的日子。')+' 這是報告範例，不是固定的法定截止日，也不取代上年度決算。'],
 ['什麼時候編好、送出','一般採曆年制的社會團體，理事會在會計年度終了後3個月內（通常次年3月31日前）編上年度工作報告和會計報告。年度決算經監事會審核，再由會員（代表）大會通過，才報主管機關備查。另有大會會議紀錄應於閉會後30日內報備；不是把3月底當成所有文件的送件期限。']];
 return {direct:true,category:'一般協會｜收支報表期間與報備',title:'報表期間、編製期限和報備分開看',summary:(accrual?accrual.head+' ':'')+(scoped?'':'如果你問的是一般曆年制協會：')+(annualVsCurrent?'去年決算做到去年12月31日，不延到今年；今年的實際收支要另列，不能和去年決算填在同一張。只問報表期間，不必先選開會日期。':'正式年度決算填該決算年度1月1日至12月31日；今年的實際收支另列期中表。只問報表期間，不必先選開會日期。'),steps:accrual?[...accrual.lines,...a]:a,refs:[...(accrual?[accrual.ref]:[]),...refs,law('人民團體會務輔導辦法','D0020094',12)],questionState:{focus:'cross-finance-reporting-period'}};
}
// A rejected or comparative group is not the resident's active organization.
function contrastAnnualScope(t){
 if(t.length>260||!/年度|去年|上年|決算/.test(t)||!/決算|收支|會計報告/.test(t))return null;
 const assemblyLaw=law('人民團體會務輔導辦法','D0020094',12);
 const coopLaw=law('合作社法','D0050112',36);
 const uncertain=/(?:不(知道|確定)|還沒確定).{0,13}(?:一般|普通)?協會(?:還是|或是|或者|或)(?:一般|普通)?合作社/.test(t);
 if(uncertain&&/期限|一個月|[三3]十[日天]|[三3]0[日天]|從.{0,9}(?:算|起)|先報|多久.{0,8}(?:送|報)/.test(t)&&!/信用|信合社|公會|工會/.test(t)){
  return {direct:true,guarded:true,category:'決算報備｜先確認團體類型',title:'協會和合作社的起算不能混用',summary:'你還不確定團體是哪一種。若是普通合作社，年度決算經社員大會正式承認後一個月內報備，不從簽名日算。若是一般協會，決算和會員大會紀錄是兩件事，不能一律套合作社的一個月。',
   steps:[['先看立案或登記證書','確認是一般協會還是普通合作社；不必貼出證書、姓名或號碼。一般協會的會員（代表）大會會議紀錄是閉會後30日內，年度決算則依財務處理辦法第11條。']],
   refs:[refs[1],assemblyLaw,coopLaw],choiceHeading:'你是哪一種團體？',choices:[{label:'一般協會',question:'一般協會，假設會員大會通過年度決算，年度決算和會員大會紀錄各從何時報備？'},{label:'普通合作社',question:'換個問題，普通合作社如果社員大會正式承認年度決算，報主管機關從哪天開始算？'}]};
 }
 if(!/(?:一般|普通)協會|一般社會團體/.test(t)||!/大會/.test(t)||!/上年|去年|上個年度/.test(t))return null;
 const deny=/(?:我(?:們)?)?(?:不是|並非)(?:(?:在|要)?問)?(?:一般|普通)?合作社(?:的?成立(?:登記)?|的?財務)?(?=$|[,，、。;；!?！？]|而是)/g;
 const compare=/(?:還有|那|這樣)?(?:是不是|是否|所以|就)?(?:不(?:用|必|是)|沒用)(?:再)?(?:套(?:用)?|比照|照)?(?:普通|一般)?合作社(?:的)?(?:會前)?(?:七|7)[天日](?:通知)?(?=$|[,，、。;；!?！？])/g;
 if(!t.match(deny)&&!t.match(compare))return null;
 const active=t.replace(deny,'').replace(compare,'');
 if(/合作社|社員|信合社|公會|工會|財團法人|基金會|國際性|成立大會|補助|核銷|勸募|逾期|改期|延期|罷免|修章|改選|監事會紀錄|理事會紀錄/.test(active))return null;
 if(!/(?:到|算到|做到|填到|涵蓋).{0,7}(?:哪|幾|年底)|(?:編好|編報|編完|編造)|(?:紀錄|記錄|期中|代替|取代)/.test(active))return null;
 const steps=[['年度期間與編製期限','一般曆年制協會去年度決算是1月1日至12月31日。理事會應於年度終了後三個月內（通常次年3月31日前）編好上年度工作報告與會計報告。編好不等於已報備。'],
  ['今年收支不能代替去年決算','今年的期中收支另列到最後確實結帳的日子。若確實已結到四月底，可另列今年1月1日至4月30日；不能只憑大會在五月就認定已結帳。'],
  ['大會通過決算與會議紀錄分開','年度決算經監事會審核、會員（代表）大會通過後，再依法報備；會員（代表）大會會議紀錄是閉會後30日內送主管機關，並非所有財報一律30日。']];
 if(t.match(compare))steps.push(['你不是問合作社的通知','普通合作社社員大會的7日前書面通知不套用一般協會的會員大會。一般協會會員大會原則上15日前通知；是否完成法院法人登記，不會讓協會變成合作社。']);
 return {direct:true,guarded:true,category:'一般協會｜收支報表期間與報備',title:'用一般協會規則，不套合作社',summary:'你問的是一般協會：去年決算做到去年12月31日，今年收支另外列。',steps,refs:[refs[0],refs[1],assemblyLaw,...(t.match(compare)?[law('人民團體會務輔導辦法','D0020094',10),law('合作社法','D0050112',46)]:[])],questionState:{focus:'cross-finance-reporting-period'}};
}

// Apply only when someone is asking for a period and states a relevant closing fact.
function statedClosingFacts(q,now,wasReport){
 const raw=clean(q);
 const t=raw.replace(/(?:不是|並非)(?:要問|在問|問)?(?:一般|普通)?合作社(?=$|[,，、。;；!?！？]|而是)/g,'');
 const following=wasReport&&/^(?:更正|補充|同樣|那)/.test(t);
 if(t.length>300||!/一般協會|普通協會|一般社會團體|(?:我們|本|該|這個)(?:的)?協會/.test(t)&&!following||
    /合作社|社員|公會|工會|農會|財團法人|基金會|公益勸募|補助|核銷|預算|應收|預收|所得稅|修章|罷免|改選|除名|補報|重編|代收/.test(t))return null;
 const intent=/(?:期中|今年|本年|年中|一到四月|1到4月).{0,18}(?:收支|表|帳)|(?:收支|期中).{0,15}(?:哪天|哪一|哪日|填到|代替)/.test(t);
 if(!intent||!/哪(?:一)?天|哪(?:一)?日|幾(?:月|日)|抓哪|填|寫到|取代|代替|抵掉/.test(t))return null;
 const exclusions=new RegExp('(?:不是|並非)('+monthToken+')月(?:底|末)?(?:的?帳)?(?:尚未|還沒|沒有|未)(?:結帳|關帳|結|關)(?=$|[,。;、!?])','g');
 const facts=t.replace(exclusions,'');
 const unfinished=/(?:未結帳|還沒結帳|沒結帳|尚未結帳|未關帳|還沒關帳|未結(?!清分算)|還沒結(?!清分算)|還在核|還沒核|單子還在|尚未關帳)/.test(facts);
 const needsNewParaphrase=/(?:帳|帳務)(?:只|僅)關到|還在核|還沒核|單子還在|還沒關帳|都還沒結帳|已(?:經)?確實結完|那期已(?:經)?結清|(?:四|4)月底未結/.test(facts);
 if(!needsNewParaphrase)return null;
 const askHasFact=unfinished||/已(?:經)?(?:確實)?(?:結完|結清|結帳|結好|關帳)|(?:結|關)(?:帳)?(?:到|至)/.test(facts);
 if(!askHasFact||/(?:如果|假如|若|假設).{0,8}(?:已結|結到|關到)|不確定.{0,10}(?:已結|結完|關帳)/.test(facts))return null;
 const patt=[
  new RegExp('(?:帳|帳務)(?:只|就|已|已經|目前|僅|確實){0,3}(?:結帳|關帳|結|關)(?:到|至)(?:今年|本年)?('+monthToken+')月(底|末|('+dayToken+')(?:日|號))','g'),
  new RegExp('('+monthToken+')月(底|末|('+dayToken+')(?:日|號))(?:(?:那期|的帳|帳務|帳|的收支|的那期)){0,2}(?:已|已經)(?:確實)?(?:結完|結好|結清|結帳|關帳)','g')
 ];
 const found=[];
 const y=Number(taipeiCalendar.format(now));
 for(const pattern of patt)for(const m of facts.matchAll(pattern)){
  const n=dateNumber(m[1]),day=m[3]?dateNumber(m[3]):days(y,n);
  if(n>=1&&n<=12&&day>=1&&day<=days(y,n))found.push(n+'月'+day+'日');
 }
 const known=[...new Set(found)];
 const until=known.length===1?known[0]:null;
 if(!unfinished&&!until)return null;
 const annual=/(?:去年|上一年度|上年度|前年度).{0,6}(?:決算|年報|收支|報表)|年度決算|(?:去年|上年度).{0,7}(?:替代|代替|抵掉)|(?:代替|取代|抵掉).{0,10}(?:去年|上年度)/.test(t);
 const mentionsMinutes=/紀錄|記錄|議事錄/.test(t);
 const asksBoard=/理事會(?:議)?(?:的)?(?:紀錄|記錄)|(?:兩種|兩個)會議紀錄/.test(t);
 const asksAssembly=/會員(?:代表)?大會|(?:兩種|兩個)會議紀錄/.test(t);
 let first=unfinished?(until?'不能把尚未結帳的月份先填成已結。按你說的，這張期中收支先填今年1月1日至'+until+'。':'不能把尚未結帳的月份先填成已結。期中表填到最後確實結帳的日期，不因開會在某個月就填到該月。'):'按你更正後的結帳情形，這張期中收支填今年1月1日至'+until+'。';
 const steps=[['結帳和開會日期分開',known.length>1?'若提供了兩個不同的已結日期，先核對哪一天是這張表最後確認結帳的日子。':'這是表內的帳務區間，不是報備期限；沒有結帳成果就不能先填成已結。']];
 if(annual)steps.push(['去年決算另外做，期中表不能取代','一般曆年制協會的上年度決算是去年1月1日至12月31日。理事會在年度終了後三個月內編報告（通常次年3月31日前）；年度決算經監事會審核，再由會員（代表）大會通過後報備。三月底是編造期限，不是所有文件的送件截止。']);
 if(mentionsMinutes)steps.push(['會議紀錄另辦',(asksAssembly?'會員（代表）大會紀錄於閉會後30日內送主管機關。':!asksBoard?'如果是會員（代表）大會，紀錄於閉會後30日內送；請確認實際問的是哪種會議。':'')+(asksBoard||!asksAssembly?'理事會或監事會紀錄原則自行留存，依法須核辦的議案另外送；不是一律30日。':'')+(/會前|開會前|先送/.test(t)?'尚未開會的會議紀錄不能當成已開會的紀錄先送。':'')]);
 return {direct:true,guarded:true,category:'一般協會｜期中收支期間',title:unfinished?'未結帳的月份不能當已結':'用更正後的實際結帳日',summary:first,steps,refs:[refs[0],refs[1],...(mentionsMinutes?[law('人民團體會務輔導辦法','D0020094',12)]:[])],questionState:{focus:'cross-finance-reporting-period'}};
}

// Explicit report years are fiscal-year facts, not meeting dates.
function narrowLedgerYearOrOpen(q){
 const t=clean(q);
 if(!/(?:一般|普通)協會|一般社會團體/.test(t)||/合作社|公會|工會|基金會|農會|漁會|財團法人|補助|核銷|所得稅|勸募|首年|新成立|解散|逾期|修章|通知|尚不確定|不確定/.test(t))return null;
 const lv=law('人民團體會務輔導辦法第12條：大會紀錄','D0020094',12);
 const core=['報備要區分文件','決算經監事會審核、會員（代表）大會通過後報原主管機關備查；一般協會會員（代表）大會紀錄另於閉會後30日內報備，不把編表期限當成所有文件的送件期限。'];
 const exactlyInterim=/(?:只(?:問|看|做)|是|這份|這張).{0,18}期中(?:收支|報表|表)|今年.{0,16}期中(?:收支|報表|表)/.test(t);
 const deniedAnnual=/(?:不是|不問|不做|不報|非).{0,10}(?:全年決算|年度決算|去年決算|年度報表)/.test(t);
 const missingClose=/(?:還沒|尚未|沒有|未)(?:完成)?(?:結帳|關帳|結算|結清)/.test(t);
 if(exactlyInterim&&deniedAnnual&&missingClose&&/(?:期間|起訖|怎麼填|怎麼寫|截止|幾個月)/.test(t)){
  return {direct:true,guarded:true,category:'一般協會｜期中收支期間',title:'期中表不能把未結帳月份當成已結',summary:'不用套年度終了後三個月的編製期限。期中收支從今年1月1日列到最後確實結帳的日期；你說還沒結，不要把所提月底直接填成已結帳。',steps:[['只需核對實際結帳日','若已有月份確實結帳，先列到最近已結帳日；若本期尚無可確認的結帳日，先完成對帳並確認，不把草稿當正式結算。這不是年度決算，也不是報主管機關的固定截止日。']],refs:[refs[0],refs[1]],questionState:{focus:'cross-finance-reporting-period'}};
 }
 const yr=[...t.matchAll(/(?:民國)?(20\d{2}|\d{2,3})年(?:度)?/g)].map(x=>Number(x[1]));
 if(yr.length!==1||yr[0]<90||yr[0]>2099||yr[0]>200&&yr[0]<2000||
    !/(?:年度|整年|全年|一整年).{0,14}(?:收支|決算|會計報告|開銷)|(?:收支|決算).{0,7}(?:決算表|報表|表)/.test(t)||
    !/(?:期間|起訖|起迄|哪一天到哪一天|幾月幾日|怎麼填|填哪|從何時|編製期限|幾個月)/.test(t)||
    /期中|農曆|不同年度|開會.{0,7}(?:\d{2,4}年|日期)|決算.{0,7}(?:還沒|未曾|沒有)(?:通過|開會)/.test(t))return null;
 const y=yr[0], label=y<200?'民國':'西元';
 return {direct:true,guarded:true,category:'一般協會｜年度收支決算',title:'按這份報表的年度填期間',summary:'這份決算表填'+label+y+'年1月1日至12月31日；理事會應於'+label+(y+1)+'年3月31日前編造工作報告及會計報告。這是編製期限，不是開會日或一律送件期限。',steps:[core],refs:[refs[0],refs[1],lv],questionState:{focus:'cross-finance-reporting-period'}};
}

// Separate the accounting year from the timing of compiling or filing reports.
function spokenAnnualCashWindow(t){
 if(t.length>280||!/(?:一般|普通)協會|一般社會團體/.test(t)||/國際性|合作社|公會|工會|公司|基金會|勸募|補助|核銷|換屆|成立大會|選舉|所得稅|不確定.{0,8}年度|農曆/.test(t))return null;
 if(/(?:只問|不是要問|不問)(?:今年|上年度|去年)?(?:年度決算|去年決算|期中收支)/.test(t)&&!/兩張|分開/.test(t))return null;
 const cash=/(?:上(?:一|個)年度|上一年|去年).{0,14}(?:錢進來(?:跟|和|還有)花出去|收了多少(?:又|和|跟)花了多少|進(?:來|帳)的錢(?:跟|和)花掉的錢|收入(?:和|跟)支出)/.test(t);
 const prior=/去年|上(?:一|個)年度/.test(t);
 const cross=/(?:加(?:進去)?|算(?:進去)?|混|合併|包含|也要填|一起填|一起算|一併).{0,8}今年|今年.{0,26}(?:也加|也算|一起填|一起算|加進去|算進去)/.test(t);
 const pair=prior&&/(?:收支決算|年度決算)/.test(t)&&/今年(?:一|1)至(?:四|4)月(?:的)?實際收支/.test(t)&&/兩張|分別|分開/.test(t);
 if(!(cash&&cross||pair))return null;
 const wantMinutes=/會議紀錄/.test(t);
 const intro='去年的年度收支決算只填去年1月1日至12月31日；屬於今年的收入與支出不併進那張表。';
 const steps=[];
 if(pair)steps.push(['今年另做期中表','若已結帳到4月30日，題述的今年1至4月表填今年1月1日至4月30日；還沒結帳則只到最近已結帳的日期，不能先把未結帳日寫成已完成。']);
 else steps.push(['今年的收支另外列','今年的實際收支可另做期中表，列到已結帳日。應按款項應歸屬年度核對，不把年度決算混成截至開會日的現金收支。']);
 if(pair||/編|三月底|備查|報送/.test(t))steps.push(['三月底是編造上年度資料，不是任何表的統一送件日','理事會於會計年度終了後三個月內編造上年度工作報告、會計報告；年度決算先送監事會審核，提會員（代表）大會通過後報主管機關備查。']);
 if(wantMinutes)steps.push(['大會紀錄是另一項','會員（代表）大會實際閉會後30日內報主管機關備查；不從編造帳表或補寫紀錄日起算。']);
 return {direct:true,guarded:true,category:'一般協會｜年度決算與期中收支',title:'去年的決算不合併今年款項',summary:intro,steps,
  refs:[...refs,...(wantMinutes?[law('人民團體會務輔導辦法','D0020094',12)]:[])],questionState:{focus:'cross-finance-reporting-period'}};
}

function reportingPeriodFirst(q,now=new Date(),wasReport=false,wasAccrual=false){
 const t=clean(q);
 if(/理事會|監事會|理監事聯席/.test(t)&&/會員(?:代表)?大會/.test(t)&&/各要|各自|各是|分別|兩場/.test(t)&&!/補助|核銷|指定|通知|備查|公會|合作社|關於年度決算|已(?:經)?結帳|已(?:經)?結到|還沒結|延後|提前|更正/.test(t)){
  const pair=start(q);
  const report=pair&&!pair.noticeOnly?pairedAnswers(pair):null;
  if(report)return report;
 }
 const cashWindow=spokenAnnualCashWindow(t);if(cashWindow)return cashWindow;
 const narrow=narrowLedgerYearOrOpen(q);if(narrow)return narrow;
 const closing=statedClosingFacts(q,now,wasReport);if(closing)return closing;
 const contrast=contrastAnnualScope(t);if(contrast)return contrast;
 if(wasReport&&/^(?:更正|補充)/.test(t)&&/只(?:報|看|問).{0,8}(?:今年|本年).{0,6}期中/.test(t)&&/(?:月底|[0-9]日)(?:還沒|尚未|未|沒有)結帳/.test(t)&&!/補助|核銷|公會|合作社/.test(t)){
  return {direct:true,guarded:true,category:'一般協會｜收支報表期間',title:'期中表不能填到還沒結帳的日期',summary:'還沒有結帳的日期不要先填成已結。這張是今年的期中表，從1月1日列到最後確定已結帳的日期，不取代正式的上一年度決算。',steps:[],refs:[law('社會團體財務處理辦法','D0050097',2),...refs],questionState:{focus:'cross-finance-reporting-period'}};
 }
 const isExactInterimCorrection=wasReport&&/^(?:更正|補充)/.test(t)&&/不是(?:去年的|上年度)/.test(t)&&/已(?:經)?結到/.test(t)&&/取代/.test(t);
 if(isExactInterimCorrection){
  const revised=plainAssociationLedgerRange(q,now,wasReport);if(revised)return revised;
 }
 return existingReportingPeriod(q,now,wasReport,wasAccrual)??plainAssociationLedgerRange(q,now,wasReport);
}
function pairedAnswers(s){
 if(!/各要|各自|各是|各需要|分別|兩場|兩次|兩個會議/.test(clean(s.q)))return null;
 const pairs=Object.keys(s.linked.map).map(kind=>[kind,optionsFor(s,kind)]);
 if(pairs.length<2||pairs.some(([kind,opts])=>opts.length!==1||!opts[0].d))return null;
 const individual=pairs.map(([kind,[date]])=>({kind,date,result:answer({...s,kind,date})}));
 const steps=individual.map(({kind,date,result})=>[labelDate(date)+' '+types[kind],result.steps.map(x=>Array.isArray(x)?x.join('：'):x).join(' ')]);
 const sources=[...new Map(individual.flatMap(x=>x.result.refs).map(x=>[x.source,x])).values()];
 return {direct:true,category:'人民團體財務',title:'兩場會議的收支報告，依日期分開看',summary:'以下依問句的開會日期分列，不混用兩場會議的日期。',steps,refs:sources};
}
function createPlanner({board,showAnswer}){
 let active=null;
 const el=(tag,txt)=>{const n=board.ownerDocument.createElement(tag);if(txt)n.textContent=txt;return n;};
 function button(label,fn,kind){
  const b=el('button',label);b.className='btn ghost';b.type='button';if(kind)b.dataset.financeKind=kind;
  b.addEventListener('click',fn);return b;
 }
 function result(s){
  active=null;const a=s.noticeOnly?noticeOnlyAnswer(s):answer(s);showAnswer(s.q,a);
  const actions=board.querySelector('.actions');
  if(actions)actions.prepend(button('更改會議類型或日期',()=>{active={...s};draw(true,true);}));
 }
 function draw(forceType=false,forceDate=false,err=''){
  if(!active)return;
  const s=active;
  if(s.kind&&s.date?.d&&(!s.noticeOnly||s.date?.y)&&!forceType&&!forceDate){result(s);return;}
  const top=el('div');top.className='qline';const who=el('span','您問');who.className='who';top.append(who,el('b',s.q));
  const title=el('h2',!s.kind||forceType?'先選這次要開哪種會議':'這次預計哪一天開會？');title.className='atitle';title.tabIndex=-1;
  const section=el('section');section.className='sec';section.setAttribute('aria-label',s.noticeOnly?'開會通知日期指引':'會議收支報告指引');
  board.replaceChildren(top,title,section);
  if(s.noticeOnly){section.append(el('p',s.rescheduled?'以改期後的新日期為準，不用原日期計算。':'先選會議類型，再確認完整開會日期。'),el('p','以一般協會為例，大會一般十五日前；理事會、監事會或聯席會一般七日前。其他團體先確認適用規定。'))}
  else section.append(el('h3',s.date?.d?'已提供開會日期：'+labelDate(s.date):'先確認年度決算期間'),el('p',annualPeriod(forceType?null:s.date?.y)),
   el('p','若問的是今年的實際收支，可另外做期中表，以已完成結帳的期間為準，這不是法定截止日。選定開會日期後，可以再看期間範例。'));
  if(s.needsSolar)section.append(el('p',s.noticeOnly?'農曆日期不能直接當作國曆。請提供國曆開會日期。':'農曆日期不能直接當作國曆。請提供國曆開會日期，再看對應的報表期間。'));
  if((s.mixedNotice||s.noticeOnly)&&!s.kind&&s.date?.m)section.append(el('p','已知道：'+labelDate(s.date)+'；先選會議類型，不必再說一次月份。'));
 const rule=s.notice&&!forceType?noticeRule(s.kind):null;
  if(rule)section.append(el('h3','開會通知'),el('p',rule.text));
  else if(s.notice)section.append(el('p','開會通知的提前天數要看會議類型。請先選下面的會議類型。'));
  if(s.mixedNotice&&rule)section.append(el('p','已知道會議類型；補上確切日期，就可看報表範例與建議的通知安排日。'));
  const sources=el('p','依據：');
  (s.noticeOnly?(rule?.refs??noticeRule('assembly').refs):[refs[0],refs[1],...(rule?.refs??[])]).forEach((ref,i)=>{
   if(i)sources.append('、');
   const link=el('a',ref.title);link.href=ref.source;link.target='_blank';link.rel='noopener noreferrer';sources.append(link);
  });
  section.append(sources);
  if(!s.kind||forceType){
   section.append(el('p',s.noticeOnly?'會議類型不同，通知期限不同。':'會議類型不同，編製、審核及通過報表的角色也不同。'));
   const row=el('div');row.className='actions';
   for(const k of ['assembly','board','supervisor','joint']){
    const opts=optionsFor(s,k);
    row.append(button(types[k]+(opts.length===1&&Object.keys(s.linked?.map??{}).length?' · '+labelDate(opts[0]):''),()=>{
     if(k!==s.kind||!s.date){s.date=opts.length===1?opts[0]:null;}
     s.kind=k;draw(false,forceDate);
    },k));
   }
   section.append(row);
  }else{
   const p=el('p','會議類型：'+types[s.kind]+(s.date?'。目前知道：'+labelDate(s.date)+'。':'。'));
   const form=el('form'),label=el('label','開會日期'),date=el('input'),row=el('div');row.className='actions';
   date.type='date';date.id='finance-meeting-date';date.min='1912-01-01';date.max='2199-12-31';label.htmlFor=date.id;
   if(s.date?.y&&s.date?.d)date.value=[s.date.y,String(s.date.m).padStart(2,'0'),String(s.date.d).padStart(2,'0')].join('-');
   const go=el('button',s.noticeOnly?'查看建議通知日':'查看報表期間');go.type='submit';go.className='btn';
   row.append(go,button('更改會議類型',()=>draw(true,true)));
   if(s.date?.m&&(!s.noticeOnly||s.date?.y&&s.date?.d))row.append(button(s.date?.d?'使用已提供的日期':'日期未定，先看這個月份',()=>result(s)));
   const dateChoices=optionsFor(s,s.kind);
   if(dateChoices.length>1){
    const picks=el('div');picks.className='actions';
    for(const f of dateChoices)picks.append(button(labelDate(f),()=>{s.date=f;draw();}));
    section.append(el('p','問句有不只一個可能的日期，可點選或另填。'),picks);
   }
   const info=el('p',err||'可選日期，也可在下方回覆，例如「115年8月15日」。');info.setAttribute('role','status');
   form.append(label,date,info,row);
   form.addEventListener('submit',e=>{e.preventDefault();const value=dateOf(date.value);if(value?.y&&value?.d){s.date=value;result(s);}else{info.textContent='請選擇有效的開會日期。';date.focus();}});
   section.append(p,form);
  }
  if(typeof board.scrollIntoView==='function')board.scrollIntoView({behavior:'smooth',block:'start'});
  title.focus({preventScroll:true});
 }
 return function handle(q){
  const coop=cooperativeNotice(clean(q));if(coop){active=null;showAnswer(q,coop);return true;}
  const next=start(q);if(next){active=next;if(next.pair){active=null;showAnswer(q,noticeOnlyAnswer(next));return true;}const paired=next.noticeOnly?null:pairedAnswers(next);if(paired){active=null;showAnswer(q,paired);}else draw();return true;}
  if(!active)return false;
  const t=clean(q),kind=meetingType(q),f=dateOf(q);
  if(/^(?:開會日期(?:是|為)?|日期(?:是|為)?|預計|在)?(?:農曆|陰曆|舊曆)(?:閏)?(?:[0-9一二三四五六七八九十]+月|正月|臘月)/.test(t)&&t.length<26){active.needsSolar=true;active.date=null;draw();return true;}
  if(kind&&/^(?:是|要開|這次是|開)?(?:會員[（(]?代表[）)]?大會|會員大會|大會|理事會|監事會|理監事聯席會議|理監事會議)(?=[，,。！!？?]|$|(?:預計|在)?(?:(?:民國)?[0-9]|[一二三四五六七八九十]+月|今年|本年|明年|去年|後年|前年))/.test(t)){if(kind!==active.kind){const opts=optionsFor(active,kind);active.date=opts.length===1?opts[0]:null;}active.kind=kind;if(f){active.date=withKnownYear(f,active.date,(active.mixedNotice||active.noticeOnly));active.needsSolar=false;}draw();return true;}
  if(/^(?:開會日期(?:是|為)?|日期(?:是|為)?|開會(?:是|在)?|民國|預計|定在|在)?(?:國曆|陽曆)?(?:\d|[一二三四五六七八九十]+月|(?:今年|本年|明年|去年|後年|前年)(?:\d|[一二三四五六七八九十]))/.test(t)&&t.length<34){
   if(f){active.date=withKnownYear(f,active.date,(active.mixedNotice||active.noticeOnly));active.needsSolar=false;draw();}else draw(false,false,'日期無效。請輸入有效的開會日期，例如「115年8月15日」。');return true;
  }
  if(!active.noticeOnly&&active.kind&&active.date?.m&&/^(?:日期未定|只有月份|先看這個月份)/.test(t)){result(active);return true;}
  active=null;return false;
 };
}
if(typeof module!=='undefined'&&module.exports){module.exports={reportingPeriodFirst,noticeOnlyStart,noticeOnlyAnswer,cooperativeNotice,meetingType,dateOf,linkedDates,optionsFor,start,answer,annualPeriod,noticeRule,pairedAnswers,createPlanner,noticePlanDate};return;}
root.createFinanceMeetingPlanner=createPlanner;
root.verifiedFinanceReportingPeriod=reportingPeriodFirst;
root.associationFinanceDateOf=dateOf;
})(typeof window!=='undefined'?window:globalThis);

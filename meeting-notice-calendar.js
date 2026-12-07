(function(root){
'use strict';
const p={title:'人民團體法第26條：會員大會通知與列席',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const r={title:'人民團體會務輔導辦法第10、11條：各類會議通知',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'};
const c={title:'合作社法第46條：社員大會書面通知',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const m={title:'內政部函釋：大會延期後的通知及委託書',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220065&sms=12360'};
const labels={assembly:'會員（代表）大會',directors:'理事會',supervisors:'監事會',joint:'理監事聯席會',coop:'合作社社員大會'};
const classRe=/(?:會員(?:（會員代表）|\(會員代表\)|代表)?大會|社員大會|理(?:事及|事、)?監事聯席(?:會議|會)|理事會(?:議)?|監事會(?:議)?)/g;
const dateRe=/(?:(民國|西元)?(\d{2,4})年|(明年|今年))?(?:(下個月|下月|這個月|本月)([一二三四五六七八九十廿兩\d]{1,3})(?:日|號)|([一二三四五六七八九十廿兩\d]{1,3})(?:月|[/-])([一二三四五六七八九十廿兩\d]{1,3})(?:日|號)?)/g;
function num(x){
 if(!x)return 0;if(/^\d+$/.test(x))return +x;
 const v='〇一二三四五六七八九'.indexOf(x);
 if(v>=0)return v;if(x==='兩')return 2;
 if(x.startsWith('廿'))return 20+num(x.slice(1));
 if(x.includes('十')){const [a,b]=x.split('十');return (a?num(a):1)*10+num(b);}
 return 0;
}
const type=w=>w.includes('社員')?'coop':w.includes('聯席')?'joint':w.includes('理事')?'directors':w.includes('監事')?'supervisors':'assembly';
function partsTaipei(now){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now);return Object.fromEntries(p.filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));}
const stamp=d=>d.getUTCFullYear()+'年'+(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日';
function readDates(t,now){
 const cur=partsTaipei(now);
 return [...t.matchAll(dateRe)].flatMap(h=>{
  let y=h[2]?(+h[2]+(h[1]==='民國'||+h[2]<1911?1911:0)):h[3]?cur.year+(h[3]==='明年'?1:0):0;
  let mo=num(h[6]),d=num(h[7]||h[5]);
  if(h[4]){y=cur.year;mo=cur.month+(/下/.test(h[4])?1:0);if(mo===13){mo=1;y++;}}
  if(mo<1||mo>12||d<1||d>31)return [];
  const dd=new Date(Date.UTC(y||2000,mo-1,d));
  if(dd.getUTCMonth()+1!==mo||dd.getUTCDate()!==d)return [{i:h.index,end:h.index+h[0].length,label:h[0],invalid:true}];
  return [{i:h.index,end:h.index+h[0].length,date:y?dd:null,label:y?stamp(dd):mo+'月'+d+'日'}];
 });
}
const labelDays=k=>k==='assembly'?15:7;
const election={title:'人民團體選舉罷免辦法：選舉方式及改選程序',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'};
function electionNotice(t,now){
 const pick=t.match(/;改選通知確認:(assembly|joint)$/)?.[1];
 const b=t.replace(/;改選通知確認:[a-z]+$/,'').replace(/^(?:換題|新題|另問)[,。:;]*/,'');
 if(!/改選|改聘.{0,8}理監事|選舉.{0,5}(?:理事|監事|理事長)|選(?:理監事|理事長)|(?:理監事|理事長).{0,6}選舉/.test(b)||!/通知|幾[天日]前|提前幾|何時寄/.test(b))return null;
 if(/成立大會|籌備|合作社|信合社|公會|工會|農會|漁會|青年會議|管委會|通訊選舉|改期|挪到|延期|補選|罷免|章程|核銷|決算|農曆|(?:選後|開完會後|選完).{0,8}通知|選舉結果.{0,5}通知|通知.{0,5}選舉結果/.test(b))return null;
 if(/公所/.test(b)&&!/幾[天日]|提前幾|何時寄|多久/.test(b))return null; /* 第325輪巡檢：「改選要通知公所嗎」交給 round-fixes */
 const clean=b.replace(/(?:不是|不辦|並非)(?:會員(?:代表)?大會|理監事聯席會(?:議)?|理事會)(?=[,。;、，]|而是|是)/g,'');
 const kinds=[...new Set([...clean.matchAll(classRe)].map(m=>type(m[0])))];
 if(!kinds.length&&!/理監事|理事|監事|理事長|聯席/.test(b)&&/幾[天日]前|提前幾|多久前|多久以前|幾天以前|幾日前|多久/.test(b)&&/改選|選舉/.test(b))kinds.push('assembly');
 const needChoice=!pick&&(!kinds.length||/不知道|不確定|分不清/.test(b)&&/(?:會員(?:代表)?大會).{0,12}(?:還是|或)|(?:還是|或).{0,10}(?:會員(?:代表)?大會)/.test(b));
 const out=(title,summary,steps=[],extra={})=>({direct:true,category:'協會改選｜開會通知',title,summary,steps,refs:[p,r,election],questionState:{focus:'cross-election-notice'},...extra});
 if(needChoice)return out('先分改選理監事的會員大會，或另開的理監事聯席會','改選理監事通常由會員（代表）大會辦理；另開理監事聯席會選理事長是另一場。一般通知分別是15日前及7日前，不能把兩個期限混用。',[],{choiceHeading:'您這次要通知哪一場？',choices:['assembly','joint'].map(k=>({label:k==='assembly'?'會員大會改選理監事':'理監事聯席會選理事長',question:b+'；改選通知確認:'+k}))});
 const targets=pick?[pick]:kinds;
 if(targets.includes('coop'))return null;
 if(targets.length>1&&readDates(clean,now).length)return null; // let the existing calendar assign the date to each scene
 const em=/緊急事故|緊急臨時|開會前一[日天]|開會前一天/.test(clean);
 const ds=readDates(clean,now);
 const steps=targets.map(k=>{
  const n=labelDays(k);
  const duty=k==='assembly'?'通知各會員（代表）會議種類、時間、地點及議程，並報請主管機關派員列席。':'通知這場會議的應出席人員，寫明會議種類、時間、地點及議程。';
  const d=ds.length===1?ds[0]:null;
  const date=!em&&d?.date?' 依會議日 '+d.label+' 回推，一般應於 '+stamp(new Date(+d.date-n*86400000))+' 或更早完成通知。':d?.invalid?' 您給的日期不存在，請核對年月日。':d&&!d.date?' 若要算確切日子，請再補年份。':'';
  return [labels[k]+'：一般'+n+'日前',duty+date];
 });
 const summary=(targets.length>1?'先看各場。改選理監事的會員（代表）大會是15日前通知；另開的理監事聯席會或理事會是7日前通知。':targets[0]==='assembly'?'這場是會員（代表）大會，議程有改選理監事，也仍應在15日前通知各會員（代表），不是理事會的7日前。':'這場是'+labels[targets[0]]+'，一般應於7日前通知；另有會員（代表）大會改選理監事時，大會要另外在15日前通知。')+(em?' 只有因緊急事故召集臨時會且已於會前一日送達，才有例外；單純通知來不及或例行改選，不能當緊急事故。':'');
 return { ...out(targets.length>1?'兩場改選會議的通知分開算':targets[0]==='assembly'?'會員大會改選理監事：15日前通知':labels[targets[0]]+'：7日前通知',summary,steps),...(!ds.length&&targets.length===1?{nextNoticeDate:{kind:targets[0]}}:{}) };
}

const correctedKindRe=/(?:不是|不再是|並非|不是要開|不開|不是開)(?:一般協會的?|一般)?(?:臨時)?(?:理監事聯席(?:會議|會)|理監事會(?:議)?|會員(?:代表)?大會|社員(?:代表)?大會|理事會(?:議)?|監事會(?:議)?|信用合作社|信合社|合作社)(?=[、也而,是;。!?]|$)/g;
function noticeCorrection(t,now){
 const clean=t.replace(correctedKindRe,'');
 if(/信用合作社|信合社|工會|公會|農會|漁會|管委會|基金會|改選|選舉|罷免|補選|委託|代理|出席|表決|章程|核銷|補助|決算|流會|舊通知|已寄出|已送達/.test(clean))return null;
 const kinds=[...new Set([...clean.matchAll(classRe)].map(x=>type(x[0])))];
 const signal=/(?:通知|送達|何時寄|幾[天日]前|提前幾天|[0-9一七十]{1,3}(?:天|日)(?:也|一樣|前|夠|嗎|可))/;
 const temp=/臨時(?:的)?(?:會員(?:代表)?大會|理事會|監事會|理監事聯席)/.test(clean);
 const removed=[...t.matchAll(correctedKindRe)].map(x=>x[0]);
 const corrected=removed.some(x=>/會議?|會$|大會$/.test(x)&&!/(?:合作社|信合社)$/.test(x))&&/(?:是|要開|說要|改開|實際|改成|改為)/.test(clean);
 if(kinds.length!==1||!signal.test(clean)||(!temp&&!corrected))return null;
 const k=kinds[0],n=labelDays(k),label=labels[k];
 if(k!=='coop'&&/合作社/.test(clean))return null;
 const matches=readDates(clean,now),d=matches.length===1?matches[0]:null;
 const incident=/(?:因|確有|遇到|發生|真的有).{0,5}(?:緊急事故|緊急災害)/.test(clean)&&!/(?:沒有|不是|並非|不算).{0,6}緊急/.test(clean);
 const exception=k!=='coop'?'只有因緊急事故召集臨時會議，且通知於會前一日送達，才有例外。只是臨時加開或普通通知來不及，不等於緊急事故。':'不要把一般協會會員大會的15日或臨時例外套到合作社。';
 const basis=k==='coop'?'由理事會召集，七日前以書面載明召集事由與提議事項通知社員。':k==='assembly'?'將會議種類、時間、地點與議程通知應出席會員，並報請主管機關派員列席。':'將會議種類、時間、地點與議程通知這場會的應出席人員。';
 const date=d?.invalid?'您提供的日期不存在，請核對開會年月日。':d?.date?'您提供的開會日期是'+d.label+'，依通常'+n+'日回推，應於'+stamp(new Date(+d.date-n*86400000))+'或更早完成通知。':d?'已知是'+d.label+'；要算確切通知日期，只要再補年份。':'如要算最後通知日，只要補這場會議的開會年月日，不需要提供姓名。';
 return {direct:true,category:'團體會議｜通知日期',title:label+'：一般提前'+n+'日通知',summary:(corrected?'以你更正的'+label+'為準。':'')+label+'通常在開會'+n+'日前通知。'+(temp&&k!=='coop'?'不是只要叫臨時會就能縮短。':'')+(incident&&k!=='coop'?'若確屬緊急事故且是為該事故而召開，請確認例外是否適用。':''),steps:[[label+'：通常'+n+'日前通知',basis],['例外要分開看',exception],['通知日期',date]],refs:k==='coop'?[c]:k==='assembly'?[p,r]:[r],nextNoticeDate:!d?.date?{kind:k,corrected:true}:null,questionState:{focus:'cross-notice-corrected-kind'}};
}
function missingOrSameDayNotice(raw,now=new Date(),previous=null){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const dayOnly=t.match(/^(?:(?:日期|開會日)(?:是|為|:)?|是)?([一二三四五六七八九十廿兩\d]{1,3})[日號][。?]?$/)?.[1];
 if(dayOnly&&labels[previous?.kind]&&/^(?:下個月|下月|這個月|本月)$/.test(previous?.relativeMonth??'')){
  return route(labels[previous.kind]+'開會通知 '+previous.relativeMonth+dayOnly+'日；通知日期確認:'+previous.kind,now);
 }
 if(!t||t.length>220||/合作社|社員|公會|工會|工業會|基金會|農會|漁會|法人|籌備|成立大會|選舉|改選|表決|補助|決算|法規新舊|已寄|退信|地址|特別法|委託/.test(t))return null;
 if(!/通知/.test(t)||!/(?:最晚|最遲|幾天前|幾日前|多久前|分別幾|哪一?天.{0,6}通知)/.test(t))return null;
 const choice=t.match(/;會期未定確認:(assembly|directors|supervisors|joint)$/)?.[1];
 const b=t.replace(/;會期未定確認:[a-z]+$/,'');
 const dates=readDates(b,now),kinds=[...new Set([...b.matchAll(classRe)].map(x=>type(x[0])))];
 const output=(title,summary,steps=[])=>({direct:true,category:'團體會議｜通知日期',title,summary,steps,refs:[p,r],questionState:{focus:'cross-notice-corrected-kind'}});
 const rule='以一般協會為例，會員（代表）大會通常15日前，理事會、監事會或理監事聯席會通常7日前通知。';
 const urgent='定期會議或普通通知來不及，不適用會前一天補送。只有因緊急事故召集臨時會議，且通知於開會前一日送達，才可能適用例外；前一天寄出不等於送達。';
 if(choice){
  const basis=choice==='assembly'?'，並報請主管機關派員列席':'';
  return {...output(labels[choice]+'的通知期限', '這場通常在開會'+labelDays(choice)+'日前通知應出席人員'+basis+'。要換算是哪一天，只要補實際開會日期。',[['前一日例外',urgent]]),nextNoticeDate:{kind:choice,corrected:true,relativeMonth:b.match(/下個月|下月|這個月|本月/)?.[0]??null}};
 }
 if(!dates.length&&!kinds.length&&/下個?月|這個月|本月/.test(b)&&/會員或理監事|會員還是理監事|會員及理監事|開會/.test(b)){
  return {...output('先看會議類型，再用開會日倒算',rule+' 你已說了月份，不用重說。請選會議類型，再補確切開會日期。',[['前一日例外',urgent]]),choiceHeading:'這次要開哪一種會？',choices:['assembly','directors','supervisors','joint'].map(k=>({label:labels[k],question:String(raw)+'；會期未定確認:'+k}))};
 }
 if(dates.length!==1||dates[0].invalid||kinds.length<2||!kinds.includes('assembly')||!/協會|社會團體/.test(b)||!/同一天|同日|同天/.test(b)||!/分別|各自|兩種|兩場|兩份|各要/.test(b))return null;
 const d=dates[0],md=d.label.match(/(\d{1,2})月(\d{1,2})日$/),mon=md?+md[1]:0,day=md?+md[2]:0;
 const steps=kinds.map(k=>{
  const n=labelDays(k);
  const dd=d.date??(mon&&!(mon===2&&day===29)&&!(mon===3&&day<=n)?new Date(Date.UTC(2000,mon-1,day)):null);
  const earliest=dd?new Date(+dd-n*86400000):null;
  return [labels[k]+'：通常'+n+'日前通知',earliest?'以'+d.label+'開會，建議'+(d.date?stamp(earliest):(earliest.getUTCMonth()+1)+'月'+earliest.getUTCDate()+'日')+'或更早發送，不把這天當成個案最後送達日。':'兩種會議同日，若跨二月底或含閏日，請補年份再倒算日期。'];
 });
 steps.push(['前一日補送與報列席',urgent+' 會員大會另應報請主管機關派員列席。']);
 return output('同一天的兩種會議，通知分開算',rule+' 兩場都沿用你提供的'+d.label+'，不用重選。',steps);
}
// A single known supervisors' meeting rescheduled from an old date.
// Treat a bare day immediately after the move as the same month's date only
// when the same sentence gives the old month; never resolve independent meetings.
function supervisorRescheduledNotice(t,now){
 const clean=t.replace(correctedKindRe,'').replace(/(?:不是|並非|沒有|無)緊急事故/g,'');
 if(!/(?:一般|普通|我們|本|這個|屏東)?協會|社會團體/.test(clean)||
    !/監事會|監事們(?:原本|之前|已經|本來|原訂|原定)?約/.test(clean)||
    /合作社|公會|工會|信用|理事會|會員(?:代表)?大會|聯席|成立|緊急|颱風|地震|決算|章程|選舉|改選|表決|委託|紀錄|記錄|還沒確定|還沒定|不確定|不改期|不改到|沒改到/.test(clean))return null;
 if(!/(?:通知|提早幾|提前幾|幾[日天]前|早(?:多少|幾)[日天]|多久前|重新寄|重發)/.test(clean)||!/(?:原本|原訂|原定|之前|已經發|已通知|已發通知|已寄通知|已經寄|原排)/.test(clean))return null;
 const moves=[...clean.matchAll(/(?:改到|改成|改為|改在|改至|挪到|延到|延至|延期到|改)(?=(?:民國|西元|明年|今年|下月|下個月|這個月|本月|[一二兩三四五六七八九十廿\d]))/g)];
 if(moves.length!==1)return null;
 const move=moves[0],before=clean.slice(0,move.index),after=clean.slice(move.index+move[0].length);
 if(/(?:不|沒有|沒|不會|尚未|不是|並非|不打算|不會想|沒要)(?:想|要)?$/.test(before))return null;
 const old=readDates(before,now);
 if(old.length!==1||old[0].invalid)return null;
 const dates=readDates(after,now);
 const short=after.match(/^([一二兩三四五六七八九十廿\d]{1,3})[日號](?![期議])/);
 let d=dates.length===1&&dates[0].i===0?dates[0]:null;
 if(!d&&short&&dates.length===0){
  const day=num(short[1]),month=old[0].date?old[0].date.getUTCMonth()+1:Number(old[0].label.split('月')[0]),year=old[0].date?.getUTCFullYear();
  if(!day||!month||day>31)return null;
  d=readDates((year?year+'年':'')+month+'月'+day+'日',now)[0];
 }
 if(!d||d.invalid)return null;
 const when=d.date?stamp(new Date(+d.date-7*86400000)):null;
 return {direct:true,guarded:true,category:'團體會議｜監事會改期',title:'監事會已改期：用新會期重發通知',summary:'用新會期 '+d.label+'，不是原本的 '+old[0].label+'。一般在開會7日前通知應出席人員。'+(when?'這場應在 '+when+' 或更早完成通知。':'要換算完整年月日，只要補新會期的年份。'),steps:[['把原通知更正給同一批應出席者','註明原日期已更正，列出新時間、地點及議程，留存寄送或收受紀錄。不是只在群組貼個日期。']],refs:[r],questionState:{focus:'supervisor-rescheduled-notice-date'},nextNoticeDate:!d.date?{kind:'supervisors',corrected:true,supervisorReschedule:d.label}:null};
}

function route(input,now=new Date(),previous=null){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>380)return null;
 const yearOnly=previous?.supervisorReschedule&&t.match(/^(?:補充|更正|年分|是|確定|年份是)?[,:]?(?:(?:民國|西元)?\d{2,4}年|明年|今年)[。!]?$/);
 if(yearOnly){
  const y=t.match(/(?:民國|西元)?\d{2,4}年|明年|今年/)?.[0];
  const d=readDates(y+previous.supervisorReschedule,now)[0];
  if(d?.date&&!d.invalid){
   const when=stamp(new Date(+d.date-7*86400000));
   return {direct:true,guarded:true,category:'團體會議｜監事會改期',title:'監事會按新會期回推通知日',summary:'沿用你剛才的新會期 '+d.label+'。一般在開會7日前通知，這場應在 '+when+' 或更早完成通知。',steps:[['以新會期重發','寫清楚更正的日期、時間、地點與議程，留存寄送或收受紀錄。']],refs:[r],questionState:{focus:'supervisor-rescheduled-notice-date'}};
  }
 }
 const movedSupervisors=supervisorRescheduledNotice(t,now);
 if(movedSupervisors)return movedSupervisors;
 const specialized=electionNotice(t,now);
 if(specialized)return specialized;
 const revised=noticeCorrection(t,now);
 if(revised)return revised;
 if(/^(?:新題|另問|另外問)|信用合作社|信合社|工會|公會|農會|漁會|管委會|基金會|成立大會|籌備|罷免|補選|視訊|章程|委員會|核銷|補助|決算/.test(t))return null;
 if(/理監事改選/.test(t)&&!(/會員(?:代表)?大會/.test(t)&&/理事會|監事會|理監事聯席/.test(t)))return null;
 /* 理解把關1130-11：問兩場會能不能同一天開、通知能不能寫在同一張（合併寄），不是在問通知日怎麼推算 */
 if(/同一?天(?:開|辦|舉行|召開)|(?:通知|開會通知|通知單|公文).{0,8}(?:同一?張|同一?封|同一?份|合併|合在一起|寫在一起|一起寄|一起發|併同)|(?:同一?張|同一?封|同一?份)通知|合併通知/.test(t)&&!/\d{1,2}[月\/-]\d{1,2}|[一二三四五六七八九十廿]{1,3}月[一二三四五六七八九十廿]{1,3}[日號]/.test(t))return null;
 const dateReply=previous&&/^(?:(?:日期|改成|定在|在|是)[：:]?)?(?:(?:民國|西元)?\d{2,4}年|明年|今年)?(?:(?:下個月|下月|這個月|本月)[一二三四五六七八九十廿兩\d]{1,3}(?:日|號)|[一二三四五六七八九十廿兩\d]{1,3}(?:月|[/-])[一二三四五六七八九十廿兩\d]{1,3}(?:日|號)?)。?$/.test(t);
 if(dateReply&&labels[previous.kind]){
  const response=route(labels[previous.kind]+'開會通知 '+t+'；通知日期確認:'+previous.kind,now);
  return previous.corrected&&response?{...response,questionState:{focus:'cross-notice-corrected-kind'}}:response;
 }
 const chosen=t.match(/;通知日期確認:(assembly|directors|supervisors|joint|coop)$/)?.[1];
 const b=t.replace(/;通知日期確認:[a-z]+$/,'').replace(/(?:本來|原本|原先)(?:說|是|要開|要辦)?(?:會員大會|理事會|監事會)[，,、]?改(?:成|為)/g,'').replace(/(?:不是|不再是|不辦|並非)(?:一般協會的?)?(?:會員大會|理事會|監事會|大會|聯席會|合作社)(?=[、也而,是;。])/g,'');
 if(!/通知|提前.{0,4}(?:日|天)|幾天前|幾日前/.test(b)||!/開會|大會|理事會|監事會|會議|會議要|到時候開/.test(b))return null;
 const meets=[...b.matchAll(classRe)].map(h=>({k:type(h[0]),i:h.index,end:h.index+h[0].length}));
 const unique=[...new Set(meets.map(x=>x.k))];
 const hasCoop=/合作社|社員大會/.test(b);
 if(hasCoop&&unique.some(k=>k!=='coop'))return null;
 const ds=readDates(b,now);
 const undecided=!chosen&&!hasCoop&&ds.length===1&&!ds[0].invalid&&/不確定|還沒(?:有)?決定|還不知道|分不清|還未決定/.test(b)&&/還是|或/.test(b)&&unique.includes('assembly')&&unique.some(k=>k!=='assembly');
 if(undecided){
  const kinds=/理監事會(?:議)?/.test(b)?['assembly','directors','supervisors','joint']:unique;
  return {direct:true,category:'團體會議｜通知日期',title:'開會日已知，請選這一場是什麼會',summary:'已知道開會日期是'+ds[0].label+'，不用重填。會員大會通常15日前通知，理事會、監事會或聯席會通常7日前通知。',steps:[],refs:[p,r],choiceHeading:'要算哪一種會的通知日？',choices:kinds.map(k=>({label:labels[k],question:String(input??'')+'；通知日期確認:'+k})),questionState:{focus:'cross-notice-corrected-kind'}};
 }
 const hasChange=/挪到|改到|改成|改在|換到|延期|改期|延到|改為/.test(b);
 const relative=/下個?月|這個月|本月|今年|明年/.test(b);
 if(!chosen&&unique.length<2&&!relative)return null;
 if(!chosen&&unique.length<2&&!ds.length)return null;
 const isEmergency=/緊急事故|颱風|地震|前一日|前一天|明天就要/.test(b);
 if(isEmergency)return null;
 const output=(title,summary,steps,refs)=>({direct:true,category:'團體會議｜通知日期',title,summary,steps,refs,questionState:{focus:'cross-meeting-notice-calendar'}});
 if(!chosen&&!unique.length){
  if(hasCoop)return null;
  return {...output('日期有了，還要確認會議類型','不同會議的通知天數不一樣。您說的日期是'+ds[0].label+'，只要選會議類型，不必重填日期。',[],[p,r,c]),choiceHeading:'這次是開哪一種會？',choices:['assembly','directors','supervisors','coop'].map(k=>({label:labels[k],question:String(input??'')+'；通知日期確認:'+k}))};
 }
 const kinds=chosen?[chosen]:unique;
 const groups=Object.fromEntries(kinds.map(k=>[k,[]]));
 const allDates=kinds.length===1?ds:[];
 if(kinds.length>1){
  const move=/(?:挪到|改到|改在|換到|延到|延期到|改為)/.exec(b);
  const moveAfter=move&&ds.find(d=>d.i>=move.index+move[0].length);
  const first=meets[0];const assemblyFirst=kinds[0]==='assembly';
  if(moveAfter&&assemblyFirst&&move.index<first.i&&/大會.{0,12}(?:通知|先|已寄)/.test(b))groups.assembly.push(moveAfter);
  for(const d of ds){
   if(moveAfter&&move.index<first.i&&d.end<first.i)continue;
   const clauseStart=Math.max(b.lastIndexOf(',',d.i),b.lastIndexOf(';',d.i),b.lastIndexOf('。',d.i),b.lastIndexOf('、',d.i))+1;
   const end=b.slice(d.end).search(/[,;。]/);
   const clauseEnd=end<0?b.length:d.end+end;
   const same=meets.filter(x=>x.i>=clauseStart&&x.i<clauseEnd);
   if(same.length===1)groups[same[0].k].push(d);
   else if(d===moveAfter&&move&&move.index>=first.i&&!same.length&&/^(?:想|要|擬|決定|得|需要)?(?:挪到|改到|改在|換到|延到|延期到|改為)/.test(b.slice(clauseStart))){
    const earlier=meets.filter(x=>x.i<move.index).at(-1);
    if(earlier)groups[earlier.k].push(d);
   }
  }
 }
 const missing=[];
 const steps=kinds.map(k=>{
  const dates=kinds.length===1?allDates:groups[k];
  const distinct=[...new Map(dates.map(d=>[d.label,d])).values()];
  const d=distinct.length===1?distinct[0]:distinct.length>1&&hasChange?distinct.at(-1):null;
  if(kinds.length>1&&!d?.date)missing.push(k);
  const n=labelDays(k);const normal=k==='coop'?'依合作社法第46條，由理事會以書面載明召集事由及提議事項通知社員。':k==='assembly'?'依人民團體法第26條通知應出席會員（代表），並報請主管機關派員列席。':'依人民團體會務輔導辦法第11條，通知應出席者會議種類、時間、地點和議程。';
  let when=d?.invalid?'這個日期不存在，請確認這場的年月日。':d?.date?'會議日期：'+d.label+'；按一般'+n+'日前回推，應在'+stamp(new Date(+d.date-n*86400000))+'或更早完成通知。':d?'已知會議日是'+d.label+'，請補年份再換算通知日。':'這場的開會日期還沒確認，請只補這場的年月日。';
  if(hasChange&&k==='assembly'&&/委託書|已寄|已發/.test(b))when+=' 大會改期通知請以新日期重發，已報列席的也請更新。舊委託書如果明寫原日期，先確認委託範圍，必要時請委託人就新日期重出；不是所有委託書都因延期失效。';
  if(hasChange&&k!=='assembly'&&/還沒寄|未寄|沒發|未發/.test(b))when+=' 尚未寄出的通知用這場確認的新日期，不沿用其他會議日期。';
  return [labels[k]+'：通常'+n+'日前通知',when+' '+normal];
 });
 const title=kinds.length>1?'不同會議分開算，不用重選已說明的類型':labels[kinds[0]]+'：按這場開會日期推算通知日';
 const result=output(title,'先按各場會議的類型及日期分開。一般會員大會是15日前，理事會、監事會或聯席會是7日前；普通合作社社員大會則是7日前以書面通知。以下是一般規則，不把緊急事故臨時會議當成通常情況。',steps,[...(kinds.includes('assembly')?[p]:[]),...(kinds.some(k=>['directors','supervisors','joint'].includes(k))?[r]:[]),...(kinds.includes('coop')?[c]:[]),...(hasChange&&kinds.includes('assembly')?[m]:[])]);
 return missing.length===1?{...result,nextNoticeDate:{kind:missing[0]}}:result;
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,missingOrSameDayNotice,supervisorRescheduledNotice};return;}
root.verifiedMeetingNoticeCalendar=route;
root.verifiedMissingOrSameDayNotice=missingOrSameDayNotice;
})(typeof window!=='undefined'?window:globalThis);

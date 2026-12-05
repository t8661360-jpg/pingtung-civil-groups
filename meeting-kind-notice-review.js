(function(root){
'use strict';
const reference=(title,code)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+code});
const act=reference('人民團體法第25–27、32、34、54條','D0050091');
const meetings=reference('人民團體會務輔導辦法第10–13、17條','D0020094');
const finance=reference('社會團體財務處理辦法第3、5、11條','D0050097');
const delayRule={title:'內政部台內社字第8735076號函：定期會員大會延期',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220065'};
const agendaRule={title:'內政部台內團字第1080022434號函：補充修章議程',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256745'};
const coopAct=reference('合作社法第36、46、52條','D0050112');
const norm=s=>String(s??'').normalize('NFKC').replace(/\s/g,'');
const form={assembly:'會員（會員代表）大會',board:'理事會',supervisors:'監事會',joint:'理監事聯席會',coopBoard:'社務會'};
const assoc=/協會|人民團體|社會團體/;
const other=/信用合作社|信合社|商業同業|商業會|工業會|工業同業|公會|工會|農會|漁會|管委會|財團法人|股份有限公司|國際性|合作社聯合社/;
const names=/會員(?:(?:\((?:會員)?代表\)|代表))?大會|會員代表會議|理監事聯席會(?:議)?|理監事會議?|理事會議?|監事會議?|社務會(?:議)?/g;
const kind=s=>/^會員/.test(s)?'assembly':/^理監事/.test(s)?'joint':/^理事/.test(s)?'board':/^監事/.test(s)?'supervisors':'coopBoard';
function readKinds(t){
 const p=[];
 for(const m of t.matchAll(names)){
  const before=t.slice(0,m.index);
  if(/(?:不是|並非|沒有(?:要)?(?:召)?開|沒(?:有)?(?:要)?召開|不開|不辦|不召開|而非|不屬於|取消)$/.test(before))continue;
  const active=/(?:只|單獨|單就|先|改成|換成|改開)(?:想|要|會|打算|召)?(?:只)?(?:開|召開)?$|(?:開的是|說的是|請選擇)$/.test(before);
  p.push({type:kind(m[0]),active});
 }
 return p;
}
function asNum(s){
 if(/^\d+$/.test(s))return Number(s);
 const nums={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 if(s.includes('十')){const [a,b]=s.split('十');return (a?nums[a]:1)*10+(b?nums[b]:0);}
 return nums[s];
}
function coopNumeric(t){
 const end='([一二兩三四五六七八九十\\d]{1,3})(?:位|人|名|席|票)';
 const value=(p)=>{const a=t.match(new RegExp(p+end));return a?asNum(a[1]):null;};
 const directors=value('理事(?:共|有|共計|一共|總共|是|為)?'), supervisors=value('監事(?:共|有|共計|一共|總共|是|為)?');
 if(!directors||!supervisors)return '';
 const total=directors+supervisors, min=Math.ceil(total*2/3);
 let present=value('(?:實到|實際到場|實際出席|出席共有|一共到場|總共到場|到場共|現場有)');
 if(present==null){
  const absences=[...t.matchAll(/([一二兩三四五六七八九十\d]{1,3})(?:位|人|名)(?:理事|監事)(?:請假|不能到|不克出席|沒到|無法出席|缺席|不到)/g)];
  if(absences.length===2&&/理事/.test(absences[0][0])!==/理事/.test(absences[1][0]))present=total-absences.reduce((a,b)=>a+asNum(b[1]),0);
 }
 const intro='你提供理事'+directors+'位、監事'+supervisors+'位，合計'+total+'位，至少要'+min+'位出席。';
 if(present==null||present<0||present>total)return intro+' 再用實際出席人數確認同意票門檻，不假定請假以外的人都到了。';
 const needs=Math.floor(present/2)+1;
 if(present<min)return intro+' 依你提供的人數若實到'+present+'位，不能成會表決。';
 const vote=t.match(/([一二兩三四五六七八九十\d]{1,3})票/);
 const agreed=vote?asNum(vote[1]):null;
 return intro+' 若其餘人皆實到、共'+present+'位，可以成會；一般決議至少要'+needs+'票同意。'+(agreed!=null&&agreed<=present?' 你問的'+agreed+'票'+(agreed>=needs?'達到':'未達到')+'一般決議的票數門檻。':'');
}
const book=['付款日、憑證到手日和年度歸屬分開','依社會團體財務處理辦法第3、5條，決算採權責發生制，平時若用現金收付也要在決算調整。核對何時取得服務、驗收或產生付款義務、款項是否預付，並保留原始憑證和付款證明。不能僅因晚拿憑證就改成另一筆或單按憑證日期認列；若是補助案，另核對補助核銷規定。'];
const annual=['年度決算先監事會審核，再交大會','人民團體法第34條：年度決算先由監事會審核，連同審核結果提經會員或會員代表大會通過，再報主管機關核備。依社會團體財務處理辦法第11條，若確實未能如期開大會，可先經理事會及監事會，或依法成會的理監事聯席會議通過，但事後仍要提大會追認，再報備；理事會、監事會或聯席會都不能永久取代大會。'];
const charter=['理事會能討論草案，不能替大會改章程','人民團體法第27條把章程的訂定或變更列為大會決議事項。先把草案列入大會議程與通知，依團體身分和章程核對表決門檻；第54條的章程異動30日內報請核備，與閉會後報備大會紀錄是兩個事項。若已辦理法人登記，另確認民法及法院變更登記程序。'];
const stamp=String.raw`(?:民國)?(\d{2,4})(?:年|[-/])(\d{1,2})(?:月|[-/])(\d{1,2})(?:日|號)?`;
function selectedDate(t,shortOnly){
 const all=[...t.matchAll(new RegExp(stamp,'g'))];
 if(!all.length)return null;
 const current=all.findLast(m=>/(?:改至|延至|改定在|改到|延到|新日期(?:是|為)?|改期到|日期更正為|改訂|改(?:在|為)|原定.{0,10}改於)$/.test(t.slice(0,m.index)));
 const m=current||((shortOnly||all.length===1&&!/原定|原訂|舊日期|原本|以前/.test(t))?all[0]:null);
 if(!m)return null;
 let [y,mn,d]=m.slice(1,4).map(Number);
 if(y<1911&&y>=12&&y<=288)y+=1911;
 const date=new Date(Date.UTC(y,mn-1,d));
 return y>=1912&&y<=2199&&date.getUTCMonth()===mn-1&&date.getUTCDate()===d?{y,mn,d}:null;
}
function scheduleNote(f,date){
 if(!date)return null;
 const {y,mn,d}=date, n=f==='assembly'?15:7;
 const safe=new Date(Date.UTC(y,mn-1,d-n-1));
 const fmt=(a,b,c)=>a+'年'+b+'月'+c+'日';
 return ['本次日期及保留完整通知期間的安排','按你指定的'+fmt(y,mn,d)+'，若走通常程序，可保守安排在'+fmt(safe.getUTCFullYear(),safe.getUTCMonth()+1,safe.getUTCDate())+'或更早通知。這是安排日，不是個案法定最後一天；若章程要求更長期間或特定方式，按合適程序辦理。'];
}
const chairMissing=['不在場不等於已有合法代理權','如理事長出差或無法召集，先確認章程有無適用的代理機制、以及是否已由有權人召集。不能依法召開時，依人民團體法第32條洽主管機關指定適格召集人，不先自行推定副理事長或代理主席可以發通知。'];
const assemblyNotice=['大會要另行通知及報請派員列席','一般協會由理事長召集會員或會員代表大會，通常15日前通知具出席資格的會員或會員代表，載明種類、時間、地點和議程，並報請主管機關派員列席。因緊急事故召集臨時會議，通知在開會前一日送達才適用例外；不是只要臨時改期就算緊急。'];
function separatedBoardProcedure(t){
 const explicit=/協會|社會團體|人民團體|一般社團/.test(t);
 const negUnion=/(?:不是|並非|不屬於|而非)(?:職業|企業|產業)?工會(?=$|[,，。；;:：、!?！？]|而是|是)/g;
 const negMeeting=/(?:不是|並非|不是問|不問|而非)會員(?:代表)?大會(?=$|[,，。；;:：、!?！？]|而是|是)/g;
 const excludesUnion=/(?:不是|並非|不屬於|而非)(?:職業|企業|產業)?工會/.test(t);
 const excludesAssembly=/(?:不是|並非|不是問|不問|而非)會員(?:代表)?大會/.test(t);
 // Keep the existing date-follow-up workflow when there is no new proxy issue.
 if(!explicit||!(excludesUnion||excludesAssembly&&/代理|代出席|代投|委託|叫.{0,5}替/.test(t)))return null;
 const q=t.replace(negUnion,'').replace(negMeeting,'');
 if(other.test(q)||/合作社|社員大會|理監事聯席|理監事會|會員(?:代表)?大會|改選|罷免|除名|視訊|個資|偽造|異議/.test(q))return null;
 const board=/理事會/.test(q),audit=/監事會/.test(q);
 if(board===audit||!/通知|議程|改期|改成|改約|改到|代理|代出席|代投|紀錄|記錄|報備|備查/.test(q))return null;
 const name=audit?'監事會':'理事會';
 const role=audit?'監事':'理事';
 const convener=audit?'監事會召集人（常務監事）':'理事長';
 const short=/(?:明天|明晚|明早|明日下午|後天).{0,15}(?:開|召集)|(?:改成|改約|改到|要開|想開).{0,6}(?:明天|明晚|明早|後天)|(?:通知|議程).{0,10}(?:才發|不到七天|不滿七天|不足七天)/.test(q);
 const changed=/改期|改成|改約|改到|改時間|改日期|換時間|舊日|舊通知/.test(q);
 const closed=/已經?開完|開完了|會議已結束|閉會後/.test(q);
 const notUrgent=/沒有(?:任何)?緊急事故|不是緊急|並非緊急/.test(q);
 const missingCaller=audit&&/召集人.{0,8}(?:沒答應|未同意|沒同意|還沒答應|不能|不在)/.test(q);
 const summary=closed?'這是'+name+'，一般紀錄自行留存供會員或會員代表查閱，不套會員大會會後30日備查。':short||missingCaller?'先不要用原通知照開。'+(missingCaller?'目前沒有確認由監事會召集人依法召集。':'')+'這場是'+name+'，原則要在開會七日前通知；缺少法定條件，不能靠代理或到場補發議程來補救。':name+'不是會員大會：由'+convener+'召集，原則七日前通知，'+role+'本人不得委託代理。';
 return {direct:true,category:'協會會務｜理事、監事會通知',title:name+'：新通知、本人出席及紀錄分開處理',summary,
  steps:[
   ['召集及通知', '由'+convener+'召集，原則開會七日前把會議種類、時間、地點及議程通知每位應出席者。'+(notUrgent?'既然沒有緊急事故，不適用縮短通知期間。':'只有緊急事故召集臨時會議，且開會前一日已送達，才適用例外。')],
   ...(changed?[['改時間不能照舊通知','說清楚原時間已變更，再把新時間及議程通知所有應出席者，留存送達證明。群組只通知部分人、或到場才補議程，不能當成已履行完整通知；不能符合程序時，先另定會期。']]:[]),
   ['本人出席，不能以家人代替',role+'應親自出席，不得委託家人或其他'+role+'代理；通常須有'+role+'過半數出席，並以出席'+role+'過半數或較多數作成決議。缺人不能用委託書湊足。'],
   ['會議紀錄原則留存','據實記開會日期、出缺席及決議，留在團體供會員或會員代表查閱。決議事項依法須報主管或目的事業主管機關核辦時，才檢附相關文件辦理。']
  ],refs:[reference('人民團體法第29、31條','D0050091'),reference('人民團體會務輔導辦法第11、12條','D0020094')],questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function jointPermission(raw,prior){
 const t=norm(raw);if(!t||t.length>440)return null;
 const q=t.replace(/(?:不是|並非|非)(?:一般|普通|商業(?:同業)?|工業(?:同業)?)?(?:合作社|公會|工會)(?=[，,。；;、]|而是|是)/g,'');
 if(other.test(q)||/合作社|信用合作社|社區發展協會|社務會/.test(q)||/不是(?:在問|要開|開)?(?:理監事)?聯席會/.test(q))return null;
 const named=/理監事聯席(?:會|會議)|理事.{0,5}監事.{0,8}聯席會|聯席會|(?:同意|要|打算|想|說的是)開聯席/.test(q);
 const noConsent=/(?:監事(?:會)?召集人|常務監事|監事會).{0,12}(?:沒(?:有)?(?:表示)?同意|未(?:曾)?同意|不同意|尚未同意|沒(?:有)?答應|未答應)|(?:只(?:有)?|僅有|單憑|單由)(?:理事長|理事會).{0,6}(?:同意|決定|召集|通知)|理事長.{0,5}單方面(?:決定|召集)/.test(q);
 const yesBoth=/(?:雙方|兩邊)(?:召集人)?.{0,5}(?:已(?:經)?|都|也)?同意|理事長[、，,及和與](?:監事(?:會)?召集人|常務監事)(?:已經|已|都|皆)同意/.test(q);
 const laterYes=/(?:監事(?:會)?召集人|常務監事).{0,12}(?:後來|現在|之後|已(?:經)?)(?:有|也)?同意/.test(q);
 const negUrgent=/(?:沒有(?:任何)?|沒(?:有)?遇到|並無|無|不是|並非|確定不|不算|非)緊急(?:事故)?/.test(q);
 const before='(?<![一二兩三四五六七八九十0-9])[一二兩三四五六1-6](?:天|日)';
 const forward=new RegExp('(?:通知|開會|會議).{0,8}(?:只有|才提前|只提前|僅有|提前|前)?'+before+'(?:前)?(?:才|已|就)?(?:發(?:出)?|寄(?:發|出)?|送(?:達|出|到)|收(?:到)?|通知)|(?:提前|會前)'+before+'[，,。；;]|'+before+'前(?:才|剛|已|有)?(?:寄|發|送|收到)(?:了|發|出|達|到)?(?:通知|開會通知)|(?:只剩|剩(?:下)?|還剩|不足|不到)'+before);
 const implicitSent=/聯席(?:會)?[，,。；;、](?:但)?(?:明說)?非緊急[，,。；;、](?<![一二兩三四五六七八九十0-9])[一二兩三四五六1-6](?:天|日)前(?:才|剛|已)(?:寄|發|送)(?:了|出|到|達)?[，,。；;、]/.test(q);
 const short=forward.test(q)||implicitSent||/通知.{0,8}(?:只有|僅有)?(?<![一二兩三四五六七八九十0-9])[一二兩三四五六1-6](?:天|日)前[。；;，,]/.test(q);
 const afterReissue=/(?:已(?:另定|改期|延到)|另定(?:日期|會期)|改成.{0,6}(?:七天|7天|十天))/.test(q)&&/(?:提前|會前)(?:[七八九十]|[7-9]|1[0-9])(?:天|日)(?:通知|送達)/.test(q);
 const numbers='([一二兩三四五六七八九十〇零0-9]{1,3})(?:個|位|人|名|席)';
 const count=(role)=>{const m=q.match(new RegExp(role+'(?:共有|共|有)?'+numbers+'(?:只|才|實際)?(?:到|來|出席)(?:了)?'+numbers));return m?[asNum(m[1]),asNum(m[2])]:null;};
 const boardCount=count('理事'),auditCount=count('監事');
 const numeric=boardCount&&auditCount&&[boardCount,auditCount].every(([n,k])=>Number.isInteger(n)&&Number.isInteger(k)&&n>0&&k>=0&&k<=n);
 const fail=numeric&&(boardCount[1]*2<=boardCount[0]||auditCount[1]*2<=auditCount[0]);
 const mixedVotes=/(?:合計|加總|一起算|湊|合起來|併計).{0,7}(?:票|通過|過半)|(?:票|總到場).{0,7}(?:合計|加總|過半)|兩邊.{0,12}(?:票|反對|各自)/.test(q);
 const follow=prior?.mode==='joint-consent'&&/^(?:更正|補充|如果|那|目前|後來)/.test(q)&&!/(?:換一題|另問|新問題)|改問|選理事長|選監事|員工薪水/.test(q)&&
  (noConsent||laterYes||yesBoth||negUrgent||short||afterReissue||/(?:兩邊|各自).{0,8}(?:算|過半|出席)/.test(q));
 if(!(named&&(assoc.test(q)||/理事長|監事(?:會)?召集人|常務監事/.test(q)||!!numeric)&&(noConsent||negUrgent&&short||!!numeric&&(mixedVotes||/委託|代理/.test(q)))||follow))return null;
 const cons=noConsent?'missing':yesBoth||follow&&laterYes&&prior.consent==='missing'?'both':follow?prior.consent:null;
 const nonUrgent=negUrgent||!!(follow&&prior.nonUrgent);
 const shortKnown=short||!!(follow&&prior.short&&!afterReissue);
 const decision=fail?'依你提供的各側人數，如果是合法在任及實到人數，至少一側不過半，不能靠合計或代理湊足；不能記成議案通過。':cons==='missing'?'監事會召集人未同意，不能由理事長單方面召集這場聯席會。':nonUrgent&&shortKnown?'即使兩方同意，只有不到七天又不是緊急事故，就不能套會前一日送達的例外。先另定能依法通知的會期。':'聯席會不能只看兩邊合計到場多少人：先確認兩方同意召集，再分別查理事、監事有沒有各自過半出席。';
 return {direct:true,category:'協會會務｜聯席會召集和通知',title:cons==='missing'?'聯席會不是理事長一人同意就能開':'聯席會要兩方同意；非緊急仍須七日前通知',
  summary:(!assoc.test(q)&&numeric&&!follow?'如果是一般協會，以下按一般人民團體規定判斷。 ':'')+decision+(cons==='missing'&&nonUrgent&&shortKnown?' 確定不是緊急且通知不足七日，也不能套會前一日的例外。':''),
  steps:[
   ['先確認雙方同意，再發正確通知','由理事長及監事會召集人（常務監事）分別同意後召集，通常在開會七日前把種類、時間、地點、議程通知應出席的理事和監事。'+(nonUrgent?'既已確認不是緊急事故，就按通常期限處理；改場地或會期要通知正確資訊並留存。':'未確認確有緊急事故，不預設可以縮短；法定例外是因緊急事故召集臨時會議，且最晚會前一日送達。')],
   ['各自過半，不是加在一起','理事、監事兩邊要各有過半數親自出席，不能用加總人數或代理湊數。決議依法按兩邊出席人數分別計算，不把兩邊的票合為一個分母。不把尚未正式遞補的候補列入各側法定人數。'+(numeric?' 按你提供的數字，理事 '+boardCount[0]+' 位中有 '+boardCount[1]+' 位到，監事 '+auditCount[0]+' 位中有 '+auditCount[1]+' 位到；'+(fail?'至少一側未過半。':'兩側人數達過半仍須確認程序及議案的兩側有效票。'):' 沒有提供各側在任與實到總數，不判定已達門檻。')],
   ['沒有合法召集或成會，不寫成已決議','如實記載實到、未成會或未通過情況。一般聯席會紀錄自行留存供會員或會員代表查閱；個別決議法令要求報核辦時，才檢附文件走各自程序。'+(/補助|預算|決算/.test(q)?' 如果是年度預算或決算，要經會員（會員代表）大會通過再報主管機關核備；決算另先送監事會審核，並把審核結果一併提大會。不能把理事、監事的票加總，或把聯席會當成大會。補助案另依各案核定條件。':'')],
  ],refs:[reference('人民團體會務輔導辦法第11、12條','D0020094'),reference('人民團體法第29、31、34條','D0050091')],
  noticeReviewContext:{mode:'joint-consent',consent:cons,nonUrgent,short:shortKnown},questionState:{focus:'cross-association-joint-consent'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(raw,prior){
 const t=norm(raw);if(!t||t.length>500||/^新題/.test(t))return null;
 const boardProcedure=separatedBoardProcedure(t);if(boardProcedure)return boardProcedure;
 const clean=t.replace(/(?:而)?(?:不是|並非|而非)(?:一般)?(?:勞動)?合作社/g,'');
 if(other.test(clean))return null;
 const dateOnly=new RegExp('^(?:(?:改到|延到|日期|改成|預定|更正[：:]?)(?:是|為)?)?'+stamp+'[。!！]?$').test(clean);
 const follow=prior&&((prior.change&&dateOnly)||(/(?:會員|理事會|監事會|理監事聯席|社務會|決算|會議日期|開會日期)/.test(clean)&&/^(?:更正(?:一下)?|我選|確認這次|確認現在|確認是|請選擇|補充(?:一下)?|現在只開|改成|改開)/.test(clean)));
 const entries=readKinds(clean);
 const highlighted=entries.filter(x=>x.active);
 const focus=(highlighted.at(-1)||entries[0])?.type;
 const qYear=/年度|上年|去年|今年|年終|年底|決算/.test(clean)&&/決算|會計報告|年度報表/.test(clean);
 const qCharter=/修章|改章程|修改章程|章程修正|章程.{0,10}(?:草案|變更|定案|議程|跟決算)/.test(clean);
 const agendaUnchanged=/日期.{0,10}(?:不變|照舊|不改|沒改|未改)|不改日期|原日期照舊|同一(?:天|日期)|原(?:時地|時間地點).{0,6}(?:不變|照舊)/.test(clean)&&/地點.{0,6}(?:不變|照舊|不改|沒改|未改)|同一地點|原地點|原(?:時地|時間地點).{0,6}(?:不變|照舊)|日期.{0,4}地點.{0,8}(?:不變|照舊|不改|沒改|未改)/.test(clean);
 const agendaOnly=qCharter&&agendaUnchanged&&/(?:只|僅|補|新增|加上|增列|漏).{0,12}(?:議程|提案|修章|章程)|議程.{0,8}(?:多|補|漏|加)/.test(clean);
 const qNotice=/通知|邀請|幾天|誰召集|誰主持|誰發|要(?:不要)?到/.test(clean);
 const qRecord=/紀錄|記錄|備查|報(?:縣府|主管機關)|要報/.test(clean);
 const qChange=/改期|改(?:成只)?開|改成|換成|延到|改日期|舊通知|原(?:本|訂).{0,45}(?:週|日|送|通知)|通知.{0,6}(?:已寄|已送|沿用)|延後/.test(clean);
 const qJointFail=/監事.{0,10}(?:沒過半|未過半|未達過半|沒達半數|不到一半|不足一半)|理事.{0,10}(?:沒過半|未過半|未達過半)/.test(clean);
 /* 理解把關 2026-11-30 第8輪：決算「先給監事會還是先送大會」問的是審核順序，會議名稱不是要開的那一場，交給決算流程答案 */
 if(!follow&&!qChange&&!/通知|邀請|幾天前|誰召集|誰主持/.test(clean)&&/決算|預算|工作報告|收支|報表|帳/.test(clean)&&(/先.{0,8}(?:監事會|理事會|會員大會|大會).{0,12}(?:還是|或是|或者|再|才|然後)|(?:監事會|理事會|大會).{0,8}(?:誰先|哪個先|哪一個先|先後|順序)|(?:順序|先後|誰先|先給誰|先送哪)/.test(clean)))return null;
 if(!follow&&/(?:首(?:次|屆)|第[一1]次|新(?:任|屆)?理事會).{0,20}理事會|(?:同日|同一天|大會當天).{0,8}開理事會|書面委託|委託書|代理出席|實際清查|清點人數|聯名|連署/.test(clean))return null;
 /* 理解把關 2026-12-01 第42輪：理事長生病、住院、出國時「理事會要誰召集」問的是代理，不是通知程序，交給理事長不能出席的答案 */
 if(!follow&&/理事長.{0,9}(?:生病|住院|開刀|出國|出差|不在|不能|無法|請假|失聯|過世)/.test(clean)&&/誰(?:來)?(?:召集|主持|代理|開)|代理/.test(clean)&&!/改期|延期|延到|改日期/.test(clean))return null;
 if(!follow&&/補推|補選|候補|理事長.{0,8}(?:辭職|辭任)|改選|重選/.test(clean.replace(/(?:沒有要|不會|不需要|不必|沒有|不)(?:辦理|辦)?(?:重選|改選)/g,'')))return null;
 if(focus==='coopBoard'&&/除名|選舉|罷免/.test(clean.replace(/(?:沒有要|不是要|不打算|不要|不會|不)(?:辦理|辦)?(?:除名|選舉|罷免)/g,'')))return null;
 const carry=(follow&&prior)||{};
 const condition={
  focus:focus||(agendaOnly&&carry.focus==='assembly'?'assembly':null)||carry.focus,org:/合作社/.test(clean)||focus==='coopBoard'?'coop':assoc.test(clean)?'assoc':carry.org,
  annual:qYear||!!carry.annual,charter:!/(?:先不|不要|不用)(?:再)?處理章程|章程先不/.test(clean)&&(qCharter||!!carry.charter),
  expense:((/憑證|收據|發票/.test(clean)&&/付款|支出|先付|入帳/.test(clean))||!!carry.expense)&&!/(?:不|先不)問(?:憑證|發票|帳務)/.test(clean),
  notice:qNotice||!!carry.notice,record:qRecord||!!carry.record,change:!agendaOnly&&(qChange||!!carry.change),
  jointFail:qJointFail,
  date:selectedDate(clean,dateOnly)||((follow&&!qChange&&!agendaOnly)?carry.date:null),
  missingChair:/理事長.{0,9}(?:出國|出差|不在|不能|無法|請假)/.test(clean)||!!carry.missingChair,
  assemblyLater:focus!=='assembly'&&entries.some(x=>x.type==='assembly')&&/後|補開|另|再|不再/.test(clean)
 };
 const f=condition.focus;
 const make=(title,summary,steps,refs)=>({direct:true,category:condition.org==='coop'?'合作社會務｜社務會':'協會會務｜通知、決算與報備',title,summary,steps,refs,noticeReviewContext:condition,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]});
 if(f==='coopBoard'){
  if(!follow&&!qNotice&&!qYear&&!qRecord&&!/(?:成會|表決|幾票|多少人)/.test(clean))return null;
  const numeric=coopNumeric(clean);
  const stated=/不是要除名|沒有要除名|不是辦除名/.test(clean)?'你說這次不是除名，而是社務會的一般議案。':'';
  return make('社務會不是社員大會',stated+'社務會由理事會召集，不是理事長以個人身分召集；主席由理事、監事互選。'+(numeric||'要有全體理事與監事合計三分之二出席；一般決議要出席理事、監事過半數同意。'),[
   ['通知先看社務會本身的章程與程序','通知應出席的理事與監事，留存議程、通知和出席紀錄。合作社法第46條的七日規定是社員大會，不能直接套給社務會；社務會通知提前幾天，先核對有效章程與適用規定。'],
   ...(condition.annual?[['社務會討論，不取代年度決算的社員大會','依合作社法第36條，理事會編年度財務書類；原則至少在社員大會開會10日前送監事會審核，再提社員大會承認，承認後一個月內報主管機關備查。臨時社員大會另有例外。']]:[])
  ],[coopAct]);
 }
 if(/合作社|社員大會/.test(clean))return null;
 if(!follow&&!((qNotice&&qRecord)||(qYear&&(qNotice||qRecord||f==='joint'))||(qCharter&&(qNotice||qRecord))||(f==='joint'&&qJointFail)))return null;
 /* 理解把關 2026-11-28：修改章程只能在會員大會，不用再問哪一種會議；沒有改期時交給既有的修章答案 */
 if(!f&&qCharter&&!qYear&&!(qNotice&&qRecord)&&!condition.change&&!follow)return null;
 /* 交叉巡檢第32輪：沒有提到任何會議、也沒有改期時，不出會議類型選單（例：沒有收入還要做決算、報縣府嗎） */
 if(!f&&!condition.change&&!follow&&!/會議|開會|大會|理事會|監事會|聯席|社務會/.test(clean))return null;
 /* 交叉巡檢第33輪：會費改成按月收等繳納方式變更，沒有提到會議或改期日期時不出會議類型選單 */
 if(!f&&!follow&&/會費/.test(clean)&&!/會議|開會|大會|理事會|監事會|聯席|社務會|改期|延期|延到|日期/.test(clean))return null;
 /* 交叉巡檢 2026-11-30 第18輪：問修改章程要多少人出席、同意（門檻）又問要不要報的，交給修章門檻答案 */
 if(!follow&&!condition.change&&qCharter&&/出席|同意|多少人|幾個人|幾人|人數|門檻|三分之二/.test(clean)&&!/通知|邀請|幾天前|誰召集|誰主持|改期|延期/.test(clean))return null;
 if(!f){
  const a=make('先確認是哪一種會議','改期時，誰應收到通知、提前幾天、紀錄要不要報備，都要先看開的是哪一種會。',[],[act,meetings]);
  return {...a,choiceHeading:'您要改的是哪種會議？',choices:Object.entries(form).filter(([k])=>k!=='coopBoard').map(([k,label])=>({label,question:'請選擇一般協會的'+label}))};
 }
 if(!condition.org&&f!=='assembly'&&!/會員大會|縣府/.test(clean)&&!follow)return null;
 const hasInternal=f!=='assembly';
 const internal=f==='board'?['理事會由理事長召集','通知應出席的理事；一般會員不用因這次理事會而出席或表決。']:f==='supervisors'?['監事會由監事會召集人（常務監事）召集','通知應出席的監事；一般會員不用因這次監事會而出席。']:['理監事聯席會由雙方同意召集','先由理事長及監事會召集人（常務監事）分別同意召集，通知應出席的理事和監事。雙方都同意不等於已成會，理事及監事各須過半數出席；監事不足，不能先表決。'];
 const notice=hasInternal?[internal[0],internal[1]+' 依會務輔導辦法第11條，通常在開會7日前通知會議種類、時間、地點與議程；因緊急事故召集臨時會議，通知最晚須在開會前一日送達。']:assemblyNotice;
 const record=(f==='assembly')?['大會紀錄閉會後30日內報備查','大會紀錄要留存供會員或代表查閱，並於閉會後30日內報主管機關備查；決算報表、章程異動另按其規定及表件辦理。']:['這場紀錄原則留存，不是大會30日報備','依會務輔導辦法第12條，記開會日期、出缺席及決議，閉會後留存供會員或代表查閱；某項決議若依法須報主管機關或目的事業主管機關核辦，再附相關文件送件。'+(condition.assemblyLater||condition.annual||condition.charter?' 日後實際召開會員或會員代表大會，大會紀錄才有閉會後30日內報備查的通則。':'')];
 const supplement=['只補章程修正議案，不必重新起算15日','原大會已依法通知，日期、地點及會議種類都沒有變，只補送修章議案，依內政部台內團字第1080022434號函屬補充議程，不影響原通知時效。建議儘早把修章內容送給原應出席者；全國通則沒有要求修正對照表一定要跟原通知同寄，但要核對章程及適用的特別規定。如果實際改了日期或會議類型，就不是此例。'];
 const changed=['會議變更後，以新通知為準','原通知若列的是不同的會議種類、日期或地點，不宜沿用。清楚通知原邀請對象取消或改期，再依法向新一場的應出席人員發更正通知，留存送達紀錄。若原大會已報縣府派員，請向原承辦說明變更並確認如何辦理，不自行假定另一個法定截止日。需要算最晚哪天時，請提供改定的完整年月日。'];
 if(f==='assembly'&&condition.change)changed[1]+=' 依內政部台內社字第8735076號函，原定期大會延期後，仍應按新會議日期重新於15日前通知。';
 return make(form[f]+'：通知與辦理程序',agendaOnly&&f==='assembly'?'這是同一場大會，只補送修章議案。原通知若已依法發出，就不必重算15日。':condition.jointFail&&f==='joint'?'監事沒有過半，這場聯席會不能先表決；即使理事已過半，決算也不能靠這場定案。':hasInternal?'依目前要開的'+form[f]+'處理，不把會員大會的通知及紀錄規則套在這一場。':'會員或會員代表大會的通知、開會紀錄及各議案的報備，要分開辦。',[
  ...(agendaOnly&&f==='assembly'?[supplement,['大會的法定程序仍要完成','原大會照有效通知召開；仍按人民團體法第26條報請主管機關派員列席。若原報送議程已有變動，可附補充資料向原承辦確認辦理方式，不用把這次補送當成改期。']]:[notice]),...(condition.change?[condition.date?[changed[0],changed[1].replace('需要算最晚哪天時，請提供改定的完整年月日。','')]:changed]:[]),...(scheduleNote(f,condition.date)?[scheduleNote(f,condition.date)]:[]),...(condition.missingChair&&f!=='supervisors'?[chairMissing]:[]),...(condition.annual?[annual]:[]),...(condition.charter?[charter]:[]),...(condition.expense?[book]:[]),...(hasInternal&&(condition.assemblyLater||condition.annual||condition.charter)?[assemblyNotice]:[]),record
 ],[act,meetings,...(agendaOnly&&f==='assembly'?[agendaRule]:[]),...(f==='assembly'&&condition.change?[delayRule]:[]),...(condition.annual||condition.expense?[finance]:[])]);
}
// Ordinary internal meeting notice, distinguished from receipt of an agency letter.
function plainBoardNotice(raw, prior){
 const q=norm(raw).replace(/(?:不是|並非|不問|不談)(?:在問|指|要問)?(?:政府|縣府|機關)?公文(?:的)?(?:簽收|代簽|送達|代領|收件)(?=[,。;!？?]|$)/g,'');
 if(!q||q.length>310||other.test(q)||/合作社|聯席|監事會|改期|改地點|改時間|變更日期|公文|司法|法院|核銷|召集請求|連署|罷免|改選|財務|決算|年度預算|章程變更|停止.{0,8}會議|已經閉會/.test(q))return null;
 const s=q.replace(/(?:不是|並非|不是要開)(?:一般協會)?會員(?:(?:\((?:會員)?代表\)|代表))?大會/g,'')
          .replace(/(?:不是|並非|沒有|不屬於|不是真的|非)(?:真的|什麼|臨時)?(?:緊急事故|緊急事件|緊急通知|緊急|急事)/g,'');
 if(/會員(?:(?:\((?:會員)?代表\)|代表))?大會|緊急事故|緊急事件|緊急召集|臨時理事會|\d{1,2}月\d{1,2}[日號]/.test(s))return null;
 const meeting=/理事會(?:議)?|理事(?:們)?(?:開|要開|要召開)(?:個|一個)?(?:一般|例行|平常|定期)?(?:會|會議)/.test(s);
 const clock=/(?:通知|消息|送達|收得到|到手).{0,16}(?:幾|多)(?:天|日)|(?:幾|多)(?:天|日).{0,16}(?:通知|到手|送達|送到|會前|才收到)|(?:幾|多)(?:天|日)前/.test(q);
 const short=/通知.{0,8}(?:不足|不滿|少於|不到)(?:七|7)(?:天|日)|(?:會前|開會前)(?:[一二三四五六1-6]|兩)(?:天|日).{0,12}(?:通知|得知|收到|告知|到手)/.test(q);
 const follow=prior?.mode==='ordinary-board-notice'&&/^(?:那|所以|補充|如果|同場再問)/.test(q)&&short;
 if(!follow&&(!assoc.test(q)||!meeting||!(clock||short)))return null;
 if(short&&/緊急|急事/.test(s))return null;
 const shortCase=short&&(follow||/不是|並非|沒有(?:發生)?|不是真的|非/.test(q)&&/緊急|急事/.test(q)||/例行|定期|一般理事會/.test(q));
 
 const steps=[['誰通知、通知什麼','由理事長召集；在開會前7日通知各應出席的理事，寫明會議種類、時間、地點和議程，保留可核對的通知證明。不要把一般會議排成會前一天臨時寄。'],
 ['例外要同時符合兩個條件','只有因緊急事故召集臨時會議，且通知最遲在開會前一日送達，才不受通常7日限制。會前一日寄出不等於已送達。']];
 if(/代理|委託/.test(s))steps.push(['理事應親自出席，不可委託','依人民團體法第31條，理事、監事要親自出席各自的會議；不能用同事或其他理事代理湊人數。']);
 if(shortCase)steps.push(['通知不足時先處理會期','先由召集人另訂能依法通知的會期，重新通知應出席理事並保留紀錄，不要用當場表決或補寫紀錄替代應完成的通知程序。若會議已經舉行，先如實留下通知、出席與處理經過，再按章程與主管機關指引核對，不倒填。']);
 if(/紀錄|記錄|報備|報.{0,4}縣府/.test(s))steps.push(['例行理事會紀錄原則自行留存','依會務輔導辦法第12條留存、供會員或會員代表查閱；特定決議依法須報主管機關核辦才檢具資料。閉會後30日內報備是會員（會員代表）大會紀錄的通則。']);
 return {direct:true,category:'一般協會｜理事會通知',title:'一般理事會：開會7日前通知理事',summary:shortCase?'不是緊急事故且原通知不足7日，應另訂能依法通知的日期，重新把本次資訊通知理事。':'不是因緊急事故召集臨時會議，就按通常程序：在開會7日前通知理事，不套用會員大會的15日，也不是問公文代簽。',steps,refs:[reference('人民團體會務輔導辦法第11、12條','D0020094'),reference('人民團體法第31條：理事親自出席','D0050091')],noticeReviewContext:{mode:'ordinary-board-notice'},questionState:{focus:'cross-association-ordinary-board-notice'}};
}
if(typeof module==='object'&&module.exports)module.exports={route,jointPermission,plainBoardNotice};
else {root.verifiedMeetingKindNoticeReview=route;root.verifiedAssociationJointPermission=jointPermission;root.verifiedPlainBoardNotice=plainBoardNotice;}
})(typeof window==='object'?window:globalThis);

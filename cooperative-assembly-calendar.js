(function(root){
'use strict';
const ref=(label,n)=>({title:'合作社法第'+n+'條：'+label,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
const dateToken='(?:(?:民國)?[0-9]{2,4}年)?[0-9]{1,2}月[0-9]{1,2}(?:日|號)|(?:(?:民國)?[0-9]{2,4}/)?[0-9]{1,2}/[0-9]{1,2}|[0-9]{1,2}(?:日|號)';
function parsedDate(x,month){
 if(!x)return null;
 const tuple=x.match(/\d+/g).map(Number);
 const [year,m,d]=tuple.length===3?[tuple[0]<1900?tuple[0]+1911:tuple[0],tuple[1],tuple[2]]:tuple.length===2?[null,tuple[0],tuple[1]]:[null,month,tuple[0]];
 if(!m||m>12||d<1||d>31||yrDay(year??2000,m,d)===null)return null;
 return {year,m,d};
}
function yrDay(year,m,d){
 const a=new Date(Date.UTC(year,m-1,d));
 return a.getUTCFullYear()===year&&a.getUTCMonth()===m-1&&a.getUTCDate()===d?a.getTime()/86400000:null;
}
function daysBefore(meeting,sent){
 if(!meeting||!sent)return null;
 if(meeting.year!==null&&sent.year!==null){const a=yrDay(meeting.year,meeting.m,meeting.d),b=yrDay(sent.year,sent.m,sent.d);return a!==null&&b!==null?a-b:null;}
 // For dates without both years, don't silently infer a year boundary or leap day.
 if(meeting.m<sent.m||meeting.m===sent.m&&meeting.d<sent.d)return null;
 const years=meeting.year!==null?[meeting.year]:sent.year!==null?[sent.year]:[2000,2001];
 const diffs=years.map(y=>{const a=yrDay(y,meeting.m,meeting.d),b=yrDay(y,sent.m,sent.d);return a!==null&&b!==null?a-b:null;});
 return diffs[0]!==null&&diffs.every(d=>d===diffs[0])?diffs[0]:null;
}
// Normalize only calendar-shaped numerals; the next pass still masks statutory durations.
function chineseDateNumber(v){
 const digit='零一二三四五六七八九';
 if(v==='兩')return 2;
 if(!v.includes('十'))return digit.indexOf(v);
 const [a,b]=v.split('十');
 return (a?(a==='兩'?2:digit.indexOf(a)):1)*10+(b?digit.indexOf(b):0);
}
function normalizeDateWords(t){
 const nums='[一二兩三四五六七八九十]{1,3}';
 return t.replace(new RegExp('('+nums+')月('+nums+')(?:日|號)?','g'),
  (all,m,d)=>{m=chineseDateNumber(m);d=chineseDateNumber(d);return m>=1&&m<=12&&d>=1&&d<=31?m+'月'+d+'日':all;})
  .replace(new RegExp('('+nums+')([日號])','g'),(all,n,suffix)=>{
   n=chineseDateNumber(n);return n>=1&&n<=31?n+suffix:all;
  });
}
function auditDates(t,prior){
 const meetingKey='(?:加開|另開|另召|召開)?(?:臨時|例行|年度|定期)?社員(?:代表)?(?:年度|例行|定期)?(?:大會|年度會|例會)|(?:要|想|準備|才|將|會)?(?:開|召開|舉行)(?:例行|年度|社員)?大會';
 const sendKey='(?:送交|交給|提交|送給|送|交|給|遞交|送請)[^，,、。;；!?！？]{0,14}監事|把[^，,、。;；!?！？]{0,12}(?:帳|決算|報表|書類)[^，,、。;；!?！？]{0,12}(?:交|送|給)[^，,、。;；!?！？]{0,7}監事';
 const after=(key,phrase)=>phrase.match(new RegExp('(?:'+key+')(?:(?:在|訂在|改成|改為|是|訂於|預定|定在|定於|同樣是|同樣在|為)|[^0-9,，、。;；!?！？]){0,11}('+dateToken+')'))?.[1];
 const before=(key,phrase)=>phrase.match(new RegExp('('+dateToken+')(?:就|已經|已|要|才|才把|將|預計|預定|原定|當天|直接|開|來|剛|再|真的|(?:把[^，,、。;；!?！？]{0,13}(?:帳|決算|報表|書類))|[^0-9,，、。;；!?！？]){0,15}(?:'+key+')'))?.[1];
 // Statutory lead times are not dates, even when next to a delivery verb.
 const dateInput=normalizeDateWords(t).replace(/(?:(?:開會|大會|會議)?(?:前|後)|提前|至少|相隔|還差|只剩|剩下|距離|相差)[0-9]{1,2}日(?![0-9號月])|(?<![0-9年月/])[0-9]{1,2}日[前後](?![0-9])/g,'｜');
 const adjacent=dateInput.match(new RegExp('(?:例行|定期|年度)社員大會[，,]('+dateToken+')(?:[。；;]|$)'))?.[1];
 const mt=after(meetingKey,dateInput)??before(meetingKey,dateInput)??adjacent;
 const meeting=mt?parsedDate(mt,prior?.meeting?.m):prior?.meeting??null;
 const st=before(sendKey,dateInput)??after(sendKey,dateInput);
 const sent=st?parsedDate(st,meeting?.m??prior?.sent?.m):prior?.sent??null;
 return {meeting,sent,hasPair:!!(meeting&&sent),provided:!!(mt||st),dateTokens:!!(mt&&st)};
}
function cooperativeNoticeContent(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>250||/合併|解散|改選|選舉|罷免|出席|代理|委託|(?:票|人)同意|監事會|年度書類|送審|備查|個資|查閱|退社|撤銷|異議|不同團體|另一場|臨時(?:社員)?大會|通知日期不明/.test(raw))return null;
 const s=raw.replace(/不是(?:信用合作社|信合社)[,。]/g,'');
 if(/信用合作社|信合社|保險合作社|聯合社|社員代表大會|公會|協會/.test(s))return null;
 const follow=/^(?:更正|補充)/.test(s)&&prior?.noticeContent===true;
 if(!/(?:普通|一般)?合作社/.test(s)&&!follow)return null;
 if(!/(?:社員大會|開社員大會)/.test(s)&&!follow)return null;
 if(!/通知|紙本/.test(s)||!/提議|提案|議程|要討論啥|要討論什麼/.test(s))return null;
 const empty=/(?:沒|沒有|未|無|忘了)(?:半句|半句寫|載明|列出|列|寫明|寫)(?:這次)?(?:的)?(?:提議事項|提案|議程|要討論啥|要討論什麼)/.test(s);
 const included=/(?:提議事項|提案|議程).{0,17}(?:完整|清楚)(?:寫|列)(?:在|於)(?:書面)?通知(?:的)?正文|通知(?:的)?正文.{0,16}(?:完整|清楚)(?:載明|列出|寫明|寫出)(?:召集事由及)?(?:提議事項|提案|議程)/.test(s);
 const noAttach=/(?:沒|沒有|未|不|無需)(?:另外|另行|另)?(?:附|夾)(?:上)?(?:議程|議程附件|附件)/.test(s);
 const scope=/召集事由|會議目的|召集理由/.test(s);
 const mixedCharter=/改章|修章|變更章程/.test(s);
 const unknownBody=noAttach&&/(?:不確定|不知道|還沒確認)(?:通知)?正文(?:有沒有|是否)(?:寫|載明|列)?(?:召集事由|提議事項|提案|議程|寫什麼)?/.test(s);
 if(!empty&&!(included&&noAttach&&scope)&&!unknownBody)return null;
 if(empty&&included)return null;
 const primary=empty?'不算完整。書面即使寄得早，也要載明召集事由和這次提議事項。只有日期、時間和地點，沒有提議事項，不能當成通知內容已齊全。':unknownBody?'還不能只憑沒有另外附議程判定。請先確認：通知正文是否已寫明召集事由和提議事項？都有寫才不因沒另附而不完整；正文也沒寫就需要補正。':'不是只因沒另附議程就不完整。依第46條，重點是書面是否載明召集事由和提議事項；你說兩項已完整寫在正文，第46條未另要求一定要獨立附件。仍應核對章程及特別議程的專門規定。';
 const calendar=normalizeDateWords(s);
 const dateMatches=(template)=>[...new Set([...calendar.matchAll(new RegExp(template,'g'))].map(m=>m[1]))];
 const ds=dateMatches('('+dateToken+')(?:已經|已|有)?(?:送達|收到)(?:社員|書面|紙本)');
 const meetingStrings=[...new Set([...dateMatches('社員大會(?:訂於|訂|定於|在)('+dateToken+')'),...dateMatches('('+dateToken+')(?:定期|年度|要|那天){0,2}(?:召開|開)(?:社員)?大會')])];
 const meeting=meetingStrings.length===1?parsedDate(meetingStrings[0]):null;
 const delivery=ds.length===1?parsedDate(ds[0],meeting?.m):null;
 const lead=daysBefore(meeting,delivery);
 const timing=lead===null?'先核對實際通知和會議日期。':'按題述送達與開會相隔 '+lead+' 日，'+(lead>=7?'時間達七日前，但這不代表內容已齊全。':'未達七日前。');
 const steps=[['期限和內容各自核對','由理事會召集的一般社員大會為開會七日前書面通知社員。'+timing+'不要把年度書類送監事會的十日當成通知社員的天數。若通知內容有缺，先確認能否依法補正；不要把臨時加未通知的議案當成當然可以。']];
 if(mixedCharter)steps.push(['修章另看召集與有效決議','一般合作社修章須先依法召集、提案及作成社員大會決議。無其他特別規定時，按第48條以全體社員過半出席、出席社員過半同意，並核對章程；不能用票數補掉召集瑕疵。依法決議後一個月內依第9條以書面檢具紀錄辦變更登記。']);
 return {direct:true,guarded:true,category:'普通合作社｜書面召集通知',title:'書面通知要載明是為何開會、要討論什麼',
   summary:primary,steps,refs:[ref('書面通知及應載事項',46),...(mixedCharter?[ref('一般社員大會決議',48),ref('章程變更登記',9)]:[])],
   cooperativeAssemblyCalendarContext:{noticeContent:true,raw}};
}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>340)return null;
 const clicked=raw.match(/^櫃檯確認合作社會期:(regular|extraordinary)$/)?.[1];
 if(clicked)return prior?.raw?route(prior.raw,prior,clicked):null;
 const forced=arguments[2];
 const reset=/^(?:另案|另問|換一題|換題|新題|換個問題)/.test(raw);
 const follow=!reset&&!!prior&&/^(?:更正|補充|再問|那|如果|其實|改一下|不用改期)/.test(raw);
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:協會|社會團體)[，,；;]?(?:而是|是)?/g,'').replace(/(?:不是|並非|不問)(?:要問)?(?:信用合作社|信合社)(?=[，,；;。！？!?]|而是|$)/g,'');
 if(/信用合作社|信合社|保險合作社|合作社聯合社|工會|公會|社會團體|協會/.test(t))return null;
 const isCoop=/合作社/.test(t)||follow;
 const dates=auditDates(t,follow||forced?prior:null);
 const datedAudit=(dates.hasPair&&dates.provided||dates.dateTokens)&&/監事/.test(t)&&/決算|年度|報表|書類|全年的帳|整年的帳|(?:十|10)[日天].{0,10}(?:送審|送監事|限制)|[日天]限制/.test(t)&&!/董事會|股東會/.test(t);
 const calendar=datedAudit||/最慢|最晚|改期|延期|改日|改時間|改日期|提早|提前|幾天|幾日|哪天|何時|多早|多久|七日|七天|7天|通知|寄出|改到|日程|十日|10日|十天|10天|三日|3日|一個月/.test(t);
 const agenda=/去年(?:的|那份)?(?:帳|決算)|年度|報表|會計|監事(?:會|.{0,5}(?:報告|回覆))|(?:交|送|給)監事|承認|決算|財報|十天|10天|十日|10日|書類/.test(t);
 const assembly=/社員例會|社員(?:代表)?大會|(?:辦|開|召開)大會/.test(t)||/例行還是臨時|例行或臨時|例行(?:會|大會)?跟臨時/.test(t)||follow||/合作社/.test(t)&&/大會/.test(t)&&calendar&&agenda;
 if(!isCoop||!assembly||!(calendar&&agenda||follow&&(calendar||agenda||/臨時(?:社員)?大會/.test(t)&&/改期|改日期|另(?:行|外)?召/.test(t)))||/合法代理人|延期改選|清算報告|社員代表大會|視訊|補選理事|違規異議|提出異議|撤銷(?:決議|大會)|程序違法|罷免/.test(t))return null;
 const clauses=t.split(/[，,。；;？?！!]/);
 const special=/臨時(?:社員)?大會/;
 const deniedSpecial=/(?:不是|並非|不是真的|沒有)(?:改成|改為|變成|要)?(?:依法)?(?:另(?:外|行)?)?(?:新開|另開|加開|召集|召開|召|開)?(?:的)?臨時(?:社員)?大會/;
 const positiveSpecial=/(?:另開|另辦|另召|確實是|改成|召開|加開|這場是|這是|依法(?:另外|另行|另)?(?:召集|另召|召)(?:的)?|另行召集(?:的)?).{0,9}臨時(?:社員)?大會|^(?:臨時社員大會|我們的臨時社員大會)/;
 const explicitSpecial=clauses.some(c=>special.test(c)&&positiveSpecial.test(c)&&!deniedSpecial.test(c));
 const negSpecial=clauses.some(c=>deniedSpecial.test(c));
 const reschedule=!explicitSpecial&&/改日期|改日|改期|改時間|改會期|延期|改到/.test(t.replace(/(?:不是|並非)(?:原來|原本)?(?:例會|大會|例行會)?(?:改期|改日期|改日)/g,''));
 const regular=negSpecial||clauses.some(c=>!/(?:不是|並非)(?:原本的?)?(?:年度|例行|定期)/.test(c)&&/(?:不是|並非)臨時會|照例(?:召|開)|年度社員大會|社員年度大會|社員.{0,14}年度會|年終社員大會|定期社員大會|例行社員大會|社員例會|例行的社員大會|年度定期大會|一般社員大會/.test(c));
 const unknown=/不確定|不知道|沒有說|還沒確認|尚未確認/.test(t)&&/例行|臨時/.test(t);
 const type=forced||(!unknown&&explicitSpecial?'extraordinary':!unknown&&regular?'regular':!unknown&&follow?prior.type:'unspecified');
 const numbers={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
 const shortPattern=t.match(/(?:大會|開會)(?:還有|只剩|剩|是)?([一二三四五六七八九1-9])(?:天|日)(?:後|才開|要開|開會|開|[，,。]|$)/)?.[1];
 const todaySent=/(?:今天|今日)(?:剛|才)?.{0,10}(?:送|交|給).{0,12}監事/.test(t);
 const lead=dates.hasPair?daysBefore(dates.meeting,dates.sent):shortPattern&&todaySent?(numbers[shortPattern]||Number(shortPattern)):null;
 const late=type==='regular'&&lead!==null&&lead<10;
 const auditRef={title:'合作社監事監查規則第6條之2：審核報告送回理事會',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050122&flno=6-2'};
 const title='合作社社員大會：送審、通知與報備分開';
 const steps=[['年度報表先給監事會',type==='extraordinary'?'你說的是另行召集的臨時社員大會；第36條第一項有臨時大會例外，不能硬套年度例行大會提前10日送監事會的規定。這不表示免除第46條的7日書面通知，也不表示任何年度決算都可以跳過監事會。':(reschedule?'只是把原本的大會臨時改日期，不等於召集法定的臨時社員大會。':'')+'例行年度大會，年度書類至少於開會10日前送經監事會審核，再提社員大會。'+(reschedule?'若變更日期，按新會期核對送審時間。':'')+(type==='unspecified'?'若確是依法另外召集的臨時社員大會，對提前10日有例外。':'')],
 [reschedule?'先把新日期通知社員':'會前7日：書面通知社員','由理事會召集的社員大會，依第46條在開會7日前書面通知社員，寫清召集事由及提議事項。'+(reschedule?'更改日時或地點應用新資料通知，不能只靠舊日期的通知。':'')],
 ['會前3日：審查報告送回理事會','年度決算的監事審核報告應由全體監事連署，連同原書類至少於社員大會或社員代表大會開會3日前送還理事會。這和給社員的7日通知不同。'+(type==='extraordinary'?'若臨時會擬承認年度書類，先核對議程與適用監查程序，不自行推定免審。':'')],
 ['正式承認後一個月內報備','年度業務報告書、資產負債表、收支餘絀表、財產目錄與結餘分配或短絀分擔案，經社員大會承認後，一個月內以書面報該管主管機關備查。若原登記的主管機關是屏東縣政府，向該機關辦理；不把規定的一個月改成固定30天，也不從監事簽章日算。']];
 if(type==='regular'&&dates.meeting&&!dates.sent&&!dates.dateTokens&&!reschedule&&/(?:哪天|哪一天|何日|哪日|幾月幾日)/.test(t)){
  const point=(n)=>{
   const m=dates.meeting,years=m.year==null?[2000,2001]:[m.year];
   const mmdd=years.map(y=>{const a=yrDay(y,m.m,m.d);if(a==null)return '';const dt=new Date((a-n)*86400000);return (dt.getUTCMonth()+1)+'月'+dt.getUTCDate()+'日';});
   return mmdd[0]&&mmdd.every(x=>x===mmdd[0])?mmdd[0]:null;
  };
  const [a,b,c]=[10,7,3].map(point);
  if(a&&b&&c)steps.unshift(['依題目的例行會期倒算','建議 '+a+' 或更早送監事會；'+b+' 或更早書面通知社員；'+c+' 或更早把全體監事連署的審核報告和原書類送還理事會。這是按日倒算的安排，不表示送審或通知已完成。']);
 }
 const timing=dates.dateTokens&&!dates.hasPair?'目前看到兩個日期，但缺月份或日期不完整。請補開會及送監事會的月份；如果跨年，請一起補年份。':dates.hasPair?lead===null?'兩個日期需要正確的前後順序或年份，才能計算相隔幾天。':`由${dates.sent.m}月${dates.sent.d}日送監事會到${dates.meeting.m}月${dates.meeting.d}日開會，相隔${lead}天。`:'';
 const missingDate=dates.provided&&!dates.hasPair&&!dates.dateTokens&&/(?:相隔|差幾|夠嗎|是否已滿|有沒有滿|滿了嗎|滿(?:十|10))/.test(t)?(dates.meeting?'還缺實際送交監事會的日期，先不能判斷相隔幾天。':'還缺實際開會日期，先不能判斷相隔幾天。'):'';
 const dateStatus=!timing?missingDate:lead===null?timing:type==='extraordinary'?timing+'這是另行召集的臨時會：不以例行會10日送審條件判定。':timing+(lead<10?(type==='regular'?'不足例行大會會前10日，不能把本次年度決算當作已完成送審程序。':'如果是例行大會，沒有滿會前10日；若是依法另行召集臨時社員大會，才另看例外。'):(type==='regular'?'已滿這項會前10日要求；不代表通知、監事報告或表決也都完成。':'如果是例行大會，這項會前10日要求已滿；其他程序另核對。'));
 if(/(?:未(?:經)?|還沒|沒(?:有)?)(?:正式)?(?:承認|表決|通過)/.test(t)&&/先(?:送|報)|報備|備查/.test(t))
  steps.unshift(['未承認前不能當作已承認的決算報備','一個月是從社員大會實際承認才起算。不要用監事簽章、先行送件或倒填日期替代社員大會承認。']);
 if(late)steps.unshift(['先把送審程序排足',dates.hasPair?timing+'社員通知不能代替送監事會審核。不要用事後補簽、倒填日期或先表決補足；可先向原主管機關確認如何調整，依必要程序重排會期並發新通知。':'社員收到通知和送監事會是兩件事。既然今天才送監事會、會議在'+lead+'日後，未達例行會前至少10日。不要靠當日補簽或先表決補足，先依法重排可滿足程序的會期，用新資訊通知社員。']);
 return {direct:true,category:'一般合作社｜社員大會與年度會計',title,summary:dateStatus|| (late?'照你說的，今天送監事會、'+lead+'日後開例行社員大會，未滿會前10日。已發的社員通知不能補送審期限。':type==='extraordinary'?'確實依法另召臨時社員大會，合作社法第36條第1項有例外，不硬套會前10日送監事會；不是單純改期，也不等於監事審核、召集通知或承認後報備都免除。':type==='unspecified'&&!reschedule?'年度書類經社員大會承認後，一個月內書面報備。會前10日送監事會是例行大會的規則，另召臨時會有例外。':'按順序是會前10日送監事會、7日前書面通知社員、3日前監事回報告。大會正式承認後，再於一個月內書面報備。'),steps,refs:[ref('地方主管機關',2),ref('年度書類、監事審核、例外及報備',36),ref('召集及七日前書面通知',46),ref('另行召開臨時社員大會',47),auditRef],questionState:{focus:'compound'},cooperativeAssemblyCalendarContext:{type,raw,meeting:dates.meeting,sent:dates.sent},datedCooperativeAudit:datedAudit,...(type==='unspecified'&&!reschedule&&!forced&&(datedAudit||/(?:十|10)日|(?:十|10)天|例行還是臨時/.test(t))?{choiceHeading:'這場是例行大會，還是依法另召的臨時大會？',choices:[{label:'例行社員大會',question:'櫃檯確認合作社會期:regular'},{label:'另召臨時社員大會',question:'櫃檯確認合作社會期:extraordinary'}]}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function actualCoopAccountsStage(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>340)return null;
 const fresh=/^(?:換題|換一題|換個問題|另問|新題)/.test(raw);
 const follow=!fresh&&prior&&/^(?:那|更正|改一下|補充|其實|後來|現在|同一(?:個|家)?(?:普通|一般)?合作社)/.test(raw);
 const t=raw.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:協會|社會團體)(?=[,;。!?、]|而是|$)/g,'');
 if(/協會|公會|信用合作社|信合社|儲蓄互助社|保險合作社|補助|改選|退股|查帳|個資|聲請撤銷|請求撤銷/.test(t))return null;
 const accountsObject=/(?:年度決算|決算|年度書類|年度報表|年度會計報告|前一年度報表|上年度報表|上年(?:度)?(?:的)?報表|去年(?:的)?(?:年度)?(?:報表|帳|財報)|年終帳)/;
 const anotherAgenda=/(?:預算|預算案|工作計(?:畫|劃)|業務計(?:畫|劃))/;
 const competingItems=accountsObject.test(t)&&anotherAgenda.test(t);
 const localAccounts=/(?:年度決算|決算|年度書類|年度報表|去年(?:的|那本)?(?:帳|決算)|年終帳)/;
 const explicitOrdinaryScope=/(?:普通|一般)合作社/.test(t)||/合作社/.test(t)&&/社員(?:代表)?大會/.test(t);
 const vernacularNo=/(?:大會|社員).{0,16}(?:(?:只聽(?:過|了)?|聽報告).{0,4}(?:沒(?:有)?說(?:好|過)|沒(?:有)?表決)|(?:沒(?:有)?|未|尚未)(?:正式)?(?:表決同意|表決通過|表決承認))(?!後|之後|以後)/;
 const vernacularYes=/(?:社員(?:代表)?大會|社員|大會).{0,8}(?:已(?:經)?|當天|當場|依法|合法|正式|確實|其實){1,5}(?:正式)?(?:承認|通過)(?!後|之後|以後)|(?:年度決算|決算|年度書類|年度報表)(?:其|在當天|在當場)?(?:當天|當場|其實|已經?|確實|依法|合法|正式){1,5}(?:由?社員(?:代表)?大會)?(?:正式)?(?:承認|通過)(?!後|之後|以後)/;
 const explicitSpoken=(explicitOrdinaryScope||follow)&&localAccounts.test(t)&&(/大會|社員/.test(t)||follow)&&
   (vernacularNo.test(t)||vernacularYes.test(t));

 const colloquialUnapproved=/合作社/.test(t)&&/監事.{0,12}(?:簽|蓋|看過|審核)/.test(t)&&/收支(?:餘絀)?表|年終帳|年度決算|年度報表/.test(t)&&/大會.{0,15}(?:只(?:有|是)?(?:念|唸|聽|報)|(?:沒|未)(?:有)?(?:表決|承認))/.test(t);
 const explicitReversal=competingItems&&/(?:改一下|更正|講錯|說錯|不對)/.test(t)&&
   /(?:只(?:有|是)?|過的是|通過的是).{0,10}(?:預算|(?:工作|業務)計[畫劃])/.test(t)&&
   /(?:去年(?:的)?(?:帳|決算|報表)|上年度(?:的)?(?:決算|報表)|年度決算).{0,8}(?:沒(?:有)?|未|還沒|尚未)(?:正式)?(?:表決|承認|通過)/.test(t);
 if(!(follow||explicitSpoken||colloquialUnapproved||/合作社/.test(t)&&explicitReversal||/合作社/.test(t)&&/社員(?:代表)?(?:大會|開會)|社員.{0,9}(?:正式|承認|點頭|沒投|未投|聽過|光聽|只聽)|我們合作社.{0,45}開過會/.test(t)))return null;
 if(!(follow||explicitSpoken||colloquialUnapproved||/年度(?:書類|決算|表|帳)|決算|去年(?:的|那本)?帳|年終帳|會計報告|五份年度表/.test(t)||competingItems))return null;
 if(!(competingItems&&/(?:去報|怎麼報|有開始嗎|先報決算|承認了)/.test(t))&&!/報備|備查|核備|報送|補送|送件|[先已]報|(?:要|就|先|能|現在|會後|能不能|可不可以)(?:報|送|交)|可以.{0,9}(?:報|交|送)|(?:縣府|主管機關).{0,18}(?:報|交|送)|從哪|起算|一個月|1個月|晚簽|(?:先|現在).{0,8}拿去.{0,6}(?:有過|通過|承認)|(?:先|現在).{0,7}送.{0,6}已(?:經)?通過|書面向誰報/.test(t))return null;
 const corrected=t.replace(/(?:不是|並非|不僅|不)(?:只|光)(?:聽|看)(?:了)?(?:會計)?(?:報告|說明)/g,'');
 const clauses=corrected.split(competingItems?/[,。;、?!]|(?:但是|但|不過|可是)(?=(?:仍|都|有|還|沒有|沒|未|尚未|只|去年|上年|前一年度|決算|年度|明年|今年|下年|新年))/ : /[,。;、?!]/).filter(Boolean);
 const states=[];
 for(const [index,clause] of clauses.entries()){
  const probe=clause.replace(/(?:可以|可否|能否|要不要|是否|可不可以|能不能).{0,12}(?:當|寫|報|說|算|填)(?:成|作|為)?(?:已經?|正式)?(?:承認|通過)(?:了)?/g,'').replace(/(?:那張|表上|文件)(?:上)?(?:寫|說|填)(?:已經?|正式)?(?:承認|通過)(?:了)?/g,'');
  const hypothetical=/^(?:假定|前提是)|(?:如果|假設|倘若|假如|若|將來|不清楚|不確定|不知道).{0,20}(?:承認|通過)/.test(probe);
  if(hypothetical)continue;
  if(explicitReversal&&/(?:前面|剛才|先前).{0,16}(?:講|說).{0,18}(?:不對|錯了)/.test(probe))continue;
  const isAccounts=accountsObject.test(probe);
  if(competingItems&&isAccounts&&/(?:有沒有|是否|究竟有無|有無).{0,10}(?:承認|通過|表決).{0,12}(?:不確定|不知道|還不清楚|還沒查)|(?:不確定|不知道|還不清楚|還沒查).{0,18}(?:有沒有|是否|有無).{0,8}(?:承認|通過|表決)/.test(probe))continue;
  if(competingItems&&anotherAgenda.test(probe))continue;
  const onlyListed=isAccounts&&/(?:只|僅)(?:有|是|先|被)?(?:列案|列入議程|列在議程|先列|列為報告|報告|聽取)|(?:列案|列入議程).{0,9}(?:未|沒|沒有)(?:投票|通過|表決|承認)|(?:尚待|仍待|還要).{0,6}(?:表決|承認)|(?:來不及|沒來得及|尚未|還沒|沒有)(?:談|討論|列入討論)/.test(probe);
  const subject='(?:社員(?:代表)?大會|大會|社員)';
  const noClaim=new RegExp('(?:不是|並非)(?:說|指)?(?:'+subject+')?(?:有|已經?|正式|確實|後來|才){0,4}(?:承認|通過)(?!後|之後|以後)').test(probe)&&!/(?:承認|通過)(?:之|以)?後才/.test(probe);
  const neutralNegative=new RegExp('(?:不是|並非)(?:'+subject+')?(?:沒(?:有)?|未|尚未|未曾)(?:正式)?(?:通過|承認|表決|作決議)').test(probe);
  const no=(explicitSpoken&&(vernacularNo.test(probe)||/(?:大會|社員).{0,12}只聽(?:過|了)?$|^(?:沒說好|沒說過|沒有說好)$/.test(probe))&&!neutralNegative)||(colloquialUnapproved&&/大會.{0,15}(?:只(?:有|是)?(?:念|唸|聽|報)|(?:沒|未)(?:有)?(?:表決|承認))/.test(probe))||onlyListed||noClaim||!neutralNegative&&/(?:只|僅|光)(?:是|有)?(?:聽|看|口頭(?:說明|報告))|(?:沒(?:有)?|並未|沒有作|未作).{0,5}(?:投票|表決|決議)|(?:尚未|還沒|沒有|沒|未)(?:依法|正式|作任何|作|做)?(?:點頭|通過|承認|決議)|只聽沒投/.test(probe);
  const inheritsAssembly=index>0&&/社員(?:代表)?大會$/.test(clauses[index-1])&&/^(?:後來|其實|現在)(?:確實|正式|已經?){1,3}(?:承認|通過)/.test(probe);
  const explicitAccountsApproval=competingItems&&isAccounts&&/社員(?:代表)?(?:大會|開會)/.test(t)&&
    /(?:去(?:年|年度)|上(?:一)?(?:年|年度)|前一年度)?(?:的)?(?:年度決算|決算|年度書類|年度報表|去年(?:的)?帳).{0,7}(?:確實|正式|已經?){1,3}(?:承認|通過)(?:了|完畢)?(?=$|[,:，。；;]|但|而)/.test(probe)&&
    !/(?:有沒有|是否|可以|要不要|能不能|不能|還要|等到|等|未|沒有|還沒|不確定|假如|假設|如果|若).{0,18}(?:承認|通過)/.test(probe);
  const yes=!no&&!neutralNegative&&!/(?:不是|並非).{0,23}(?:承認|通過)/.test(probe)&&(explicitAccountsApproval||inheritsAssembly||(explicitSpoken&&vernacularYes.test(probe)&&!/(?:沒(?:有)?|尚未|未曾|未)[^,。;]{0,16}(?:承認|通過)|(?:是否|有沒有|能不能|可不可以|能說|可以說|算不算|算是).{0,14}(?:承認|通過)|(?:承認|通過)(?:了)?嗎$/.test(probe))||/(?:社員(?:代表)?大會|大會|社員).{0,11}(?:確實|正式|已經?|後來|另行)(?:已經?|正式|確實)?(?:承認|通過)|(?:大會|社員)(?:當場|依法)?(?:承認|通過)了/.test(probe));
  if(competingItems&&!isAccounts&&!/(?:只|僅|光)(?:是|有)?(?:聽|看)(?:會計|會計師|報告|去年)|(?:決算|年度書類)/.test(probe)&&!inheritsAssembly)continue;
  if(no||yes)states.push({stage:no?'pending':'approved',corrected:(explicitReversal&&no)||/(?:後來|現在|其實|才確實|更正|這次|已改)/.test(probe)});
 }
 const late=/已(?:經)?(?:超過|過了)|逾(?:期|一個月)|已(?:經)?過(?:了)?一個月|過了一個月|漏報|漏送/.test(t);
 if(/還不確定.{0,12}(?:有沒有|是否|已經|大會)|不知道.{0,12}(?:有沒有|是否|已經|大會)|(?:如果|假設|倘若|假如|若)(?:社員(?:代表)?大會|大會|將來|之後).{0,12}(?:承認|通過)/.test(t)&&!states.length)return null;
 const conflict=states.some(x=>x.stage!==states[0].stage)&&!states.at(-1)?.corrected;
 // An unresolved conflict never asserts that a filing deadline already started.
 const stage=conflict?'uncertain':states.at(-1)?.stage||(follow&&!/(?:不是|並非|究竟|還沒|假設|如果|會不會).{0,14}(?:承認|通過)|(?:否|未)決議/.test(t)?prior.stage:null);
 if(!stage)return null;
 const steps=stage==='uncertain'?[['不能先當已承認','你提到的承認狀態前後不一致。先看社員大會實際有沒有依法承認年度書類；沒有承認就不能當已通過報。確認正式承認後，才從承認起算一個月。']]:stage==='pending'?[['先請理事會循程序提大會承認','會議紀錄照實區分列案、聽取報告、未表決或未承認；本次未承認的決算不要登成通過。理事會確認書類與監事審核程序，再依法提社員（代表）大會承認；主管機關收件、主席或監事簽名都不等於大會承認。'],['承認後再報備','從社員大會實際正式承認起算，合作社在一個月內以書面報該管主管機關備查；不是從前一場只聽報告的會議起算。']]:[['依實際承認日辦理','書面報該管主管機關備查，期限從社員大會實際承認後算一個月，不從主席或監事簽名的日期重算，也不是固定30天。']];
 if(stage==='approved'&&/主席.{0,9}(?:後來|事後|晚|補).{0,6}(?:簽|蓋)|主席.{0,7}補簽/.test(t)&&/重開|再開|重辦/.test(t))
  steps.push(['單純晚簽不必再開會','如果原社員大會程序有效、確已承認且內容沒改，不因主席事後補簽就重開大會。紀錄和文件按實際日期處理；若原決議或會議程序有疑義，先問該管主管機關如何補正。']);
 if(stage==='approved'&&/(?:忘了|不記得|還缺).{0,10}(?:日期|何日|哪一天)|(?:算|確認).{0,9}(?:最後一天|截止日)/.test(t))
  steps.push(['要算截止日，還缺一天','請補社員大會實際承認決算的日期（年、月、日），不是主席補簽日。']);
 if(stage==='approved'&&late)steps.push(['已超過一個月：據實洽主管機關補送','不要倒填承認日或送件日。整理實際日期、承認決議與年度書類，盡快向原登記的主管機關說明並依指示補送；不能保證補送就免除其他處理。']);
 if(stage==='approved'&&/監事.{0,6}(?:漏|未|沒|缺).{0,6}(?:簽|署)/.test(t))steps.push(['監事漏簽另確認補正','先保存實際的審核、承認決議和日期，儘速向該管主管機關說明並確認如何補正；不要倒填，不自行宣告決議當然有效或無效。監事補簽不會自行重啟期限。']);
 if(/七日|七天|7日|7天|(?:書面|會前|會議)通知|通知社員/.test(t))steps.push(['會前7日的通知是另一件事','依第46條，理事會應於社員大會開會7日前，以書面載明召集事由與提議事項通知社員。這是從會議日往前排；年度書類正式承認後的一個月是往後算，兩者不是同一天起算。']);
 if(/倒填|改(?:紀錄|記錄)?日期|補填較早/.test(t)&&stage!=='approved')steps.push(['日期照實','不要把只聽報告寫成通過，也不要倒填承認日或送件日。']);
 const askAuditReturn=/監事.{0,14}(?:幾|多久|最遲|最晚|何時|三|3).{0,7}(?:交回|送還|回報)|(?:幾天|幾日|何時).{0,8}(?:送還|交回).{0,8}理事會|監事.{0,14}(?:全體連署|要誰簽|誰簽)/.test(t);
 const askDocuments=/(?:哪些|什麼|幾份|何種).{0,9}(?:書類|報表|決算表|文件)|(?:書類|報表|表件).{0,9}(?:是哪些|有哪幾項)/.test(t);
 if(askAuditReturn)steps.push(['監事會在開會三日前送還','年度決算審核後，監事會製作審核報告，由全體監事連署，連同原書類至少於社員大會或社員代表大會開會三日前送還理事會。不是社員大會承認後才交回。']);
 if(askDocuments)steps.push(['決算準備五項書類','年度終了由理事會製作業務報告書、資產負債表、收支餘絀表、財產目錄，以及結餘分配或短絀分擔案。']);
 if(/十日|十天|10日|10天|(?:提前|多久).{0,12}送監事/.test(t))steps.push(['例行與另召的臨時會分開','第36條第一項的會前10日送監事會是例行大會原則，依法另召的臨時社員大會有例外，不等於免除所有審核、議程或書面通知。']);
 return {direct:true,guarded:true,category:'普通合作社｜年度決算',title:stage==='uncertain'?'先確認社員大會的實際決議':stage==='pending'?(competingItems?'通過其他議案，不等於承認年度決算':'只聽會計報告，不等於社員大會承認決算'):late?'已承認但逾期：按真實日期補送':'社員大會承認後才起算報備期限',summary:stage==='uncertain'?'先不要把這份決算當成已承認。要以社員大會當時的決議確認是否已開始起算。':stage==='pending'?(competingItems?'還不能以「已承認」報備。通過預算或工作計畫不等於承認年度決算，備查的一個月還沒有起算。':'還不能以「已承認」報備。只聽會計報告、沒有正式承認，備查的一個月還沒有起算。'):late?'如果社員大會已正式承認而且逾期，現在應按實際日期洽該管主管機關補送，不能倒填。':'社員大會已正式承認，就在實際承認後一個月內書面報備，不等主席補簽。',steps,refs:[ref('年度書類、監事審核及承認後報備',36),ref('主管機關','2-1'),...(askAuditReturn?[{title:'合作社監事監查規則第6條之2：審核報告送回理事會',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050122&flno=6-2'}]:[]),...(/七日|七天|7日|7天|通知/.test(t)?[ref('會議召集及書面通知',46)]:[])],coopActualStageContext:{stage},questionState:{focus:'compound'}};
}

// A failed-quorum meeting is not dissolution of the cooperative.
function failedOrdinaryCoopAssembly(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'').replace(/(?:不是|並非)(?:同個|同一個|同一)?(?:議案|提案)(?:已經|已)?(?:投票|表決)?(?:沒過|未通過|遭否決)/g,'');
 if(!t||t.length>310||/信合社|信用合作社|保險合作社|合作社聯合社|股東大會|社務會|理事會議|監事會議|清算|(?:要|想|聲請|決議|討論|如何|準備|辦理|打算)解散|債權人|除名|罷免|(?:要|想|進行|辦理)選舉/.test(t.replace(/不是要解散|不是全社解散/g,'')))return null;
 if(/一般協會|普通協會/.test(t)&&/會員大會/.test(t)&&/(?:用|套|比照)合作社/.test(t)&&/流會.{0,10}(?:通信|通訊)表決/.test(t)){
  return {direct:true,category:'一般協會｜會員大會未成會',title:'不直接套用合作社流會後的通信表決',summary:'你問的是一般協會會員大會，不是合作社社員大會。不能依合作社法第51條改用書面通信表決。',steps:[['先確認本場有效出席','依人民團體法第27條，全體有表決權的會員（會員代表）須過半數出席。未成會就照實記錄，不作成決議；依法重新召集再表決。']],refs:[{title:'人民團體法第27條：大會出席與決議',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=27'},ref('流會二次以上的通信表決',51)],questionState:{focus:'compound'}};
 }
 if(/公會|工會|一般協會|普通協會|會員大會/.test(t))return null;
 const selection=t.match(/^櫃檯確認合作社流會:(one|twice)$/)?.[1];
 if(selection&&(!prior?.unknownFlow||prior.scope!=='failed-ordinary-coop'))return null;
 let communication=/(?:通訊|通信)(?:表決|投票)|(?:紙本|書面).{0,15}(?:表決|投票|勾|寄回)|(?:寄回|寄紙本|回寄).{0,15}(?:表決|投票|勾|社員)|書面.{0,7}(?:請|給)全體.{0,2}投|改(?:寄|用)紙本|寄回來.{0,5}投票|回寄(?:表決|投票)|改(?:用|成)(?:通訊|通信)(?:嗎|呢|[！？!?])|回寄[^，,。]{0,14}(?:代替|取代)|十(?:日|天).{0,5}寄回|寄.{0,7}(?:表決票|選票).{0,6}回來|(?:寄給|書面給|書面請)全體社員.{0,14}(?:寄回|回寄)|(?:在|限)?[一二三四五六七八九十0-9]{1,3}(?:天|日)內寄回/.test(t);
 const follow=selection||(prior?.scope==='failed-ordinary-coop'&&/^(?:更正|補充|那|其實|剛才)/.test(t)&&(/同一(?:個普通合作社|家|間|場)|上一次|剛剛|還是/.test(t)||communication&&/前一場|一次|第二次|這次/.test(t)||prior.communication&&/前一場.{0,10}(?:延期|改期)|只有這次開不成/.test(t))&&!/換題|另問|另一家|新開/.test(t));
 if(!follow&&!/合作社/.test(t))return null;
 if(selection||follow&&prior?.communication&&/前一場.{0,10}(?:延期|改期)|只有這次開不成|只有一次|沒有第二次/.test(t))communication=true;
 if(communication&&/社員代表大會|信用部|理事(?:會|長)選舉|補選/.test(t))return null;
 if(!follow&&!(communication&&/(?:普通|一般)合作社/.test(t)&&/(?:兩次|二次|2次).{0,8}(?:開不成|沒開成)|(?:只有|僅有)一次流會/.test(t)&&!/理事會(?:流會|開不成)|監事會(?:流會|開不成)/.test(t))&&!/社員大會|社員.{0,19}(?:開|開了|第一次).{0,10}大會|合作社[^。！？!?]{0,12}[，,]?(?:社員)?大會|合作社.{0,30}(?:兩|二|2)次.{0,7}(?:開不成|沒開成)/.test(t))return null;
 const failTerm=/流會|散了|未成會|沒(?:有)?成會|沒(?:有)?開成|開不成|不足成會|人(?:數)?[都也]?不足|人[都也]?湊不齊|只(?:到|來)一半/;
 if(!failTerm.test(t)&&!communication&&!selection)return null;
 const unknownFlow=!selection&&communication&&/(?:前一場|上一次|之前|前次|第二次).{0,20}(?:不確定|不知道|不清楚|是不是|是否).{0,8}|(?:不確定|不知道|不清楚).{0,12}(?:之前|前一場|前次|第二次|兩次|流會)/.test(t);
 // A denied count cannot outrank an affirmed count. A meeting cancelled before
 // it began is not an already-convened meeting that failed quorum.
 const fact=t.replace(/(?:不是|並非|不只|不僅)(?:只有|只|僅|單單|單純|已經|真的)*(?:流會(?:了|過)?|沒開成(?:了)?)?(?:[一二兩12](?:回|次|場))(?:都|真的|才)?(?:流會|未成會|沒有開成|沒開成|改期|延期|取消)?/g,'');
 const separatelyTwo=/(?:另有|後來又|另外|取消後).{0,8}(?:兩|二|2)(?:次|場|回).{0,7}(?:確實|都)?(?:流會|未成會|沒開成)/.test(fact);
 const cancelled=!separatelyTwo&&/(?:前一場|前次|上一次|上回|(?:之前|先前)(?:有)?一場|其中(?:一場|一次|一回)|第一場).{0,12}(?:事先|提前|事前)?(?:取消|改期|延期)(?:並沒有開始開|根本沒召集|還沒開)?/.test(fact);
 const explicitOne=selection==='one'||!unknownFlow&&(cancelled||/(?:只有|僅|只發生|才)(?:這|(?:最近|目前|本來)?一|1)(?:回|次|場)|(?:只|才|僅)(?:真(?:的|正)?|確實)?(?:流會|開不成|沒開成|沒成會)(?:了|過)?(?:一|1)(?:回|次|場)|沒有第(?:二|2)(?:回|次|場)|還沒.{0,8}開第(?:二|2)(?:回|次|場)/.test(fact));
 const second=selection==='twice'||!explicitOne&&!unknownFlow&&(/(?:第(?:二|2)次|連續(?:兩|二|2)次|已(?:經)?(?:兩|二|2)次).{0,7}(?:流會|沒(?:有)?成會)|(?:流會|未成會)(?:已經|了)?(?:兩|二|2)(?:次|回)|(?:上一次|前一場)也沒(?:有)?成會/.test(fact)||communication&&/(?:兩|二|2)(?:次|回|場).{0,16}(?:流會|沒(?:有)?成會|沒(?:有)?開成|沒成|開不成|不夠|湊不齊)|流會(?:達)?(?:兩|二|2)(?:次|回)|先後.{0,8}(?:兩|二|2)(?:次|回).{0,12}(?:不足|不夠)/.test(fact));
 const first=explicitOne||/(?:第一次|第1次|首度)(?:就|已|舉行|開大會|開會)?(?:流會|先|沒(?:有)?成會|開大會|開會|[。,:、]|就)/.test(t);
 const failed=Boolean(selection)||failTerm.test(fact)&&!/(?:尚未|還沒|沒有)流會|不會流會|不是流會/.test(fact);
 const n='([0-9]{1,6}|[零〇一二兩三四五六七八九十百千]{1,8})',u='(?:位|名|人|個)';
 const toInt=x=>{if(x==null)return null;if(/^\d+$/.test(x))return Number(x);const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},units={十:10,百:100,千:1000};let n=0,b=0;if(!/[十百千]/.test(x))return Number([...x].map(c=>d[c]).join(''));for(const c of x){if(c in units){n+=(b||1)*units[c];b=0;}else b=d[c];}return n+b;};
 const read=p=>toInt(t.match(new RegExp(p))?.slice(1).find(Boolean));
 const total=read(n+u+'社員|社員(?:一共|總共|共|有|還是)?'+n+u)??(follow?prior.total:null);
 let present=read('(?:有效出席|出席|實到|到場|只到|來了?|只來|只有)'+n+u);
 if(present===null)present=read('(?:社員)?'+n.replace('(','(?:')+u+'(?:有)?到'+n+u);
 if(present===null&&/只(?:到|來)一半/.test(t)&&Number.isInteger(total)&&total%2===0)present=total/2;
 if(present===null&&selection)present=prior.present;
 if(present===null&&follow&&/(?:人數|出席|票數)(?:都|也)?(?:相同|不變|一樣)|(?:社員|人數)還是/.test(t))present=prior.present;
 const measured=Number.isInteger(total)&&total>0&&Number.isInteger(present)&&present>=0&&present<=total;
 const enough=measured&&present>=Math.floor(total/2)+1;
 const hypothetical=/(?:假如|假設|如果|若|萬一)(?:未成會|流會|只到|第二次|兩次)/.test(t);
 if(!failed&&!measured&&!first&&!second||enough&&failed&&!/^更正/.test(t))return null;
 let summary=(measured?'全體 '+total+' 名社員，至少 '+(Math.floor(total/2)+1)+' 人有效出席；你說 '+present+' 人，':'')+(enough?'依這組人數已達出席門檻，不應仍當這次流會。':failed||measured?(hypothetical?'在這種條件下，出席不足。':'這場沒成會。')+' 不得在本次作成決議，也不能把未表決的年度決算記為通過。':'先核對是否確實流會與次數。')+' '+(first&&!second&&!enough?'第一次流會不能直接改用第51條通信表決。':second&&!enough?'符合流會二次以上時，理事會才得書面列明議案，請全體社員通信表決，期限至少 10 日。':'');
 const correctedWindow=t.match(/(?:更正|改為|改成|改留|現在(?:改|留|給))[^，,。；;!?！？]{0,14}?(\d{1,3}|[零一二兩三四五六七八九十]{1,4})(?:天|日)(?:才截止|截止|內|(?=[，,。；;!?！？]|$))/);
 const windowText=(correctedWindow?.[1]??t.match(/(?:只給|只留|只能留|留|給|期限(?:是|為)?|最多)[^，,。；;!?！？]{0,5}?(\d{1,3}|[零一二兩三四五六七八九十]{1,4})(?:天|日)/)?.[1]??t.match(/(\d{1,3}|[零一二兩三四五六七八九十]{1,4})(?:天|日)內寄回/)?.[1]);
 const days=toInt(windowText)??(/只(?:給|留)?一(?:個禮拜|週|星期)/.test(t)?7:null);
 if(communication&&second&&!enough&&Number.isInteger(days))summary+=days<10?' 這個期限不到 10 日，不夠。':' 按更正後 '+days+' 日，已達最短 10 日的期限；這不等於表決已通過。';
 const mailTotal=read('(?:全體|全部|總共)(?:社員)?'+n+u);
 const mailRespond=read('(?:只有|僅|實際有|只收到|有)'+n+u+'(?:社員)?(?:表示意見|回覆|表達意見)');
 const mailSilenceQuestion=communication&&second&&!enough&&/不表示意見|表示意見|回覆.{0,8}命令解散/.test(t)&&/命令解散|主管機關.{0,12}解散/.test(t);
 let silenceNote=null;
 if(mailSilenceQuestion&&Number.isInteger(mailTotal)&&Number.isInteger(mailRespond)&&mailTotal>0&&mailRespond>=0&&mailRespond<=mailTotal){
  const unreported=mailTotal-mailRespond;
  silenceNote='全體 '+mailTotal+' 人、只有 '+mailRespond+' 人表示意見，未表示意見的是 '+unreported+' 人。'+(unreported>mailTotal/2?'如果已依第51條合法辦完且期限已屆，未表示意見的人超過半數，主管機關依第55條之1得命令解散；不是自動解散。':'未表示意見的人沒有超過半數，不能依這一款命令解散；不表示沒有其他法定事由。');
 }else if(mailSilenceQuestion) silenceNote='若依第51條合法表決後，期限屆至仍有全體社員逾半未表示意見，主管機關得命令解散。請核對應計全體社員及實際表示意見人數，不把未回覆當成反對票。';
 if(silenceNote)summary+=' '+silenceNote;

 if(unknownFlow&&!enough)summary+=' 先確認已經確實流會幾次；第一次不能改通信，兩次以上才有這個法定方式。';
 const steps=[['本場紀錄照實，不把缺席者補成現場票','記實際出缺席、是否成會和有無議決；事後補簽或群組回覆不能當作原場表決。']];
 if(!second||enough)steps.push(['另行召集時重新書面通知','理事會召集社員大會，依第46條於開會 7 日前以書面載明召集事由及提議事項通知社員。']);
 else steps.push(['通信是另一次法定程序','書面列明應議事項，給全體社員不少於十日，不是只找沒來的人補進原場。仍應按議案性質及其他適用法令、章程核對程序。']);
 if(/決算|去年.{0,5}帳|帳還能/.test(t))steps.push(['年度書類尚未承認不能以已承認送件','正式承認後一個月內才書面報備；未成會不能從當天起算。']);
 return {direct:true,guarded:Boolean(unknownFlow||selection),category:'一般合作社｜社員大會流會',title:'出席不足、首次流會及通信表決分開',summary,steps,refs:[ref('書面召集通知',46),ref('社員大會成會過半',48),ref('流會二次以上的通信表決',51),...(silenceNote?[ref('未表示意見逾半為得命令解散之一事由','55-1')]:[]),...(/決算|帳/.test(t)?[ref('年度書類承認及備查',36)]:[])],
  failedCoopContext:{scope:'failed-ordinary-coop',total,present,unknownFlow,communication},
  ...(unknownFlow&&!enough?{choiceHeading:'目前實際流會幾次？',choices:[{label:'這是第一次流會',question:'櫃檯確認合作社流會:one'},{label:'已確實流會兩次以上',question:'櫃檯確認合作社流會:twice'}]}:{}),
  questionState:{focus:'compound'}};
}

function cooperativeProxyAssemblyTally(raw){
 let t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>350)return null;
 t=t.replace(/(?:不是|並非|不問)(?:信用合作社|社員代表大會|選舉|改選)(?=[,，;；、。!?]|$|而是)/g,'');
 if(!/(?:一般|普通)合作社/.test(t)||!/(?:社員大會|普通合作社[^。]{0,35}大會|一般合作社[^。]{0,35}大會)/.test(t)||!/委託|代理|受託|書面[^。]{0,20}代/.test(t)||!/成會|開會|開得成|成立|同意|贊成|到齊|算進|幾票|門檻/.test(t))return null;
 if(/信用合作社|信合社|聯合社|公會|協會|社員代表大會|社務會|監事會|罷免|除名|選舉|改選|撤銷|異議|章程|合併|解散|處分會產|決算|補助|流會.{0,10}(?:再次|二次|兩次|通訊|通信)|不確定.{0,10}(?:是否|是不是).{0,8}(?:社員大會|理事會)/.test(t))return null;
 const ds={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}, units={十:10,百:100,千:1000};
 t=t.replace(/[零〇一二兩三四五六七八九十百千]{1,7}(?=位|人|名|個|份|張|票|日|天|社員)/g,a=>{if(!/[十百千]/.test(a))return String(Number([...a].map(c=>ds[c]).join('')));let n=0,b=0;for(const c of a){if(c in units){n+=(b||1)*units[c];b=0;}else b=ds[c];}return String(n+b);});
 const parts=t.split(/(?:(?:同(?:一|1)天|同日|另外|另有).{0,7}(?:另一場|另場|那場)?理事會|(?:同(?:一|1)天|同日)?(?:另有|另開)[^。?!]{0,7}(?=\d+名理事))/);
 if(parts.length>2)return null;
 const q=parts[0].replace(/(?:不是|不是說)(?:只有|才)?\d{1,5}(?:位|名|人|個)(?:已經)?(?:包含|含|包括)[^,，。;；]*/g,'');
 const board=parts[1]||'';
 if(/理事會/.test(q)||board&&!/理事|委託/.test(board))return null;
 const unique=(s,x)=>{const set=new Set(x.flatMap(p=>[...s.matchAll(p)].map(m=>Number(m[1]))));return set.size===1?[...set][0]:null;};
 const all=unique(q,[/(?:共有?|全體|有|總數(?:是|為)?|社員(?:共|有|共有)?)[：:]?(\d{1,5})(?:位|名|人|個)?(?:有表決權的)?社員/g,/(?:社員(?:總數|共|有|還是)?|合作社)[：:]?(\d{1,5})(?:位|名|人|個)(?=[，,。;；]|$)/g,/(?:^|[，,])(?:但|而是)?(\d{1,5})社員(?:裡|，|,|中)/g,/(?<!\d)(\d{1,5})(?:位|名|人|個)?(?:有表決權的)?社員(?=[，,、。;；]|的(?:一般|普通)合作社|$)/g]);
 const personal=unique(q,[/(\d{1,5})(?:位|名|人|個人|個)(?:社員|人)?(?:是)?(?:親自(?:出席|到場|到)|親到|本人(?:親自)?(?:出席|到場)?|自己(?:來|到|出席))/g,/(?:親自(?:到場|出席|到)|親到|本人出席)(?:是|有|只有)?(\d{1,5})(?:位|名|人|個)/g]);
 const reported=unique(q,[/(?:另有|另外|再加|外加|另|另外再加|還有|另加)[+＋]?(\d{1,5})(?:位(?:沒來|沒有到場|請假)?(?:的)?社員|位(?:沒來|沒有到場|請假)|個(?:沒來|沒有到場|請假|人)|人(?=用書面|書面|沒來|缺席)|份|張)/g,/(\d{1,5})(?:位|名|個|人)(?:缺席|沒來|沒有到場|請假)(?:的)?社員[^,，。;；]{0,32}委託/g,/(\d{1,5})(?:張|份)(?:有效)?書面委託/g]);
 if(all===null||personal===null||reported===null||all<1||reported<1||personal+reported>all||!/書面|委託書/.test(q)||/口頭|空白|偽造|沒有書面|未書面|效力有爭議|沒到場的社員代理/.test(q))return null;
 const same=/(?:同(?:一|1)(?:個|位|名)|同(?:一|1)人|都交給同(?:一|1)).{0,8}(?:在場|到場|已出席|社員|受託人|代理人)/.test(q)&&reported>1&&!/不同|各由/.test(q);
 const distinct=/(?:分別給|各由|分給).{0,14}(?:不同|各自).{0,16}(?:到場|出席)|(?:不同|各自).{0,15}(?:到場|出席).{0,12}社員/.test(q);
 const presentProxy=/已(?:經)?(?:到場|出席)|在場社員|到場社員|現場社員|到(?:了)?(?:場|現場)的社員|到場的社員|出席的社員/.test(q);
 const onlyOne=/(?:只|單獨|最多|僅)(?:有)?代(?:理)?(?:他|1|這1|此人)|(?:沒有|沒|未)代(?:理)?其他人|只代這1位|有效/.test(q);
 const max=same?1:reported, thresh=Math.floor(all/2)+1, counted=personal+max;
 if(!same&&(!presentProxy||reported>1&&!distinct||reported===1&&!onlyOne))return null;
 const voteMin=Math.floor(counted/2)+1;
 const yes=unique(q,[/(\d{1,5})票(?:有效)?(?:同意|贊成)/g,/(?:同意|贊成)(?:有|共|為)?(\d{1,5})票/g]);if(yes!==null&&yes>counted)return null;
 const intro=same?'同一位受託社員最多代一位，兩張不能全算。'+personal+' 位親自到場，加上最多一份有效委託，有效出席至多 '+counted+' 人。':'核對書面委託及受託資格有效後，'+personal+' 位親自到場加 '+reported+' 位合法代理，共 '+counted+' 人有效出席。';
 const outcome=same&&counted>=thresh?'至少要 '+thresh+' 人；請核明依法可計入的那份委託，再用實際有效出席人數判斷成會、計算同意票。':counted<thresh?'至少要 '+thresh+' 人，這場未成會；不能表決普通案。':'全體 '+all+' 位至少要 '+thresh+' 人，依這組有效出席人數已達成會門檻；一般議案至少 '+voteMin+' 票同意。'+(yes===null?'未提供同意票數，不能判定是否通過。':yes>=voteMin?'已有 '+yes+' 票，票數達標。':'只有 '+yes+' 票，票數未達標。');
 const steps=[['先查委託再算人數','依第50條，不到場的社員應書面委託其他社員，一位最多代一位。核對名冊、書面委託和親到簽到，受託者自己的出席只算一次。']];
 const notice=/通知/.test(q);
 if(notice)steps.push(['召集通知另行核對','依第46條，社員大會由理事會召集，於七日前書面通知，須寫明召集事由及提議事項。只寫日期不夠；票數達標也不會補正通知程序。']);
 if(board){
    const bAll=unique(board,[/(?:有|共|全體)?(\d{1,4})(?:位|名|個)?理事/g]),bPresent=unique(board,[/(?:只|僅)(?:有|到|來|到場){0,3}(\d{1,4})(?:位|名|人|個)/g]);
    if(bAll===null||bPresent===null||bPresent>bAll)return null;
    const req=Math.floor(bAll/2)+1;
    steps.push(['同日另一場理事會要另外算','依第53條，'+bAll+' 位理事至少 '+req+' 位出席；你說 '+bPresent+' 位，'+(bPresent<req?'未成會':'已達出席門檻')+'。社員大會依第50條的書面委託不能挪來補理事會。']);
 }
 return {direct:true,guarded:true,category:'普通合作社｜社員大會有效出席',title:'分開算親自到場、有效委託、同意票',summary:intro+' '+outcome,steps,refs:[ref('社員大會出席及同意均須過半',48),ref('書面委託一人只可代一人',50),...(notice?[ref('召集通知及應載事項',46)]:[]),...(board?[ref('理事會出席與同意門檻',53)]:[])],questionState:{focus:'ordinary-coop-assembly-tally'}};
}

function ordinaryExplicitNoProxyTally(raw){
 const text=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const clause=/(?:沒有|沒|無|未有|不含)(?:任何)?(?:委託(?:代理)?|代理)(?:出席)?|(?:沒有|沒)人(?:代|幫)(?:別人|其他人)(?:來|出席|投票)|(?:委託(?:代理)?|代理)(?:人數)?(?:是|為|有|:)?(?:零|0)(?:名|位|人|份)?/g;
 if(!text||text.length>275||!/合作社/.test(text)||!/社員大會/.test(text)||/信用合作社|保險合作社|信合社|聯合社|商業|協會|公會|農會|漁會|社員代表大會|社務會|理事會|監事會|決算|除名|罷免|改選|選舉|合併|解散|減資|章程|修章|改章|入社|不動產|(?:不確定|還沒確認|不知道).{0,12}(?:有沒有|是否有|是不是有)?(?:代理|委託)|不是.{0,6}(?:沒|無)(?:代理|委託)/.test(text))return null;
 const q=text.replace(clause,';');
 if(q===text||/委託|代理|(?:不確定|大約|差不多).{0,8}(?:到|出席)|另有|另一場|送件/.test(q)||!/能(?:不能)?(?:開|成會)|成會|開得|開嗎|開會|達標|過半|通過|普通.{0,3}議案/.test(q))return null;
 const digits='零一二三四五六七八九',sizes={十:10,百:100,千:1000};
 const convert=x=>{const s=x.replace(/兩/g,'二').replace(/〇/g,'零');if(!/[十百千]/.test(s))return Number([...s].map(c=>digits.indexOf(c)).join(''));let total=0,carry=0;for(const c of s){if(c in sizes){total+=(carry||1)*sizes[c];carry=0;}else carry=digits.indexOf(c);}return total+carry;};
 const t=q.replace(/[零〇一二兩三四五六七八九十百千]{1,8}(?=名|位|人|個|票|社員)/g,s=>String(convert(s)))
 .replace(/(?:不是|並非)(?:有)?\d{1,5}(?:名|位|個|人){0,2}(?:到|出席|人到了|人到|真的來|來了|到了)(?=[,;。!?]|而是|是)/g,';');
 const values=(patterns)=>[...new Set(patterns.flatMap(p=>[...t.matchAll(p)].map(m=>Number(m[1]))))];
 const total=values([/(?:全體(?:有表決權(?:的)?社員)?|全社|全部|應到|應出席|社員總數|全體社員|一共)(?:有|共|為|是|:)?(\d{1,5})(?!\d)(?:(?:名|位|人|個)|(?=[,;。!?]|$))/g,/(\d{1,5})(?:名|位|人|個)(?:有表決權(?:的)?|正式|合格)社員/g]);
 const actual=values([/(?:現場(?:實際)?(?:實到|到場|出席)?|實到|實際(?:到|出席|到場)|有效出席|親自到場|只有|只來|只到)(?:有|為|:)?(\d{1,5})(?!\d)(?:名|位|人|個)(?!全|都|皆|贊成|同意|投)/g,/(\d{1,5})(?:名|位|人|個)(?:人)?(?:真的來|實到|實際出席|親到|到場|才到|有來)(?=[,;。!?]|$)/g]);
 const due=total.length===1?total[0]:null;
 if(!actual.length&&due>0&&/剛好(?:只)?來一半|剛好一半.{0,8}(?:來|到|出席)/.test(t)&&due%2===0)actual.push(due/2);
 const present=actual.length===1?actual[0]:null;
 const votes=values([/(\d{1,5})(?:票|名|位|人|個)(?:都|全|皆|投)?(?:贊成|同意)/g,/(?:贊成|同意)(?:有|共|僅|才|:)?(\d{1,5})(?:票|名|位|人|個)/g]);
 if(due===null||present===null||due<1||present>due||votes.length>1||votes[0]>present)return null;
 const min=Math.floor(due/2)+1, voteMin=Math.floor(present/2)+1, enough=present>=min;
 const v=votes[0]??(/全(?:數|投)(?:贊成|同意)|全票/.test(t)?present:undefined);
 const conclusion='全體 '+due+' 人至少要 '+min+' 人有效出席；無代理，實到 '+present+' 人。'+(!enough?'未成會，就算到場的人全贊成也不能作成普通議案的決議。':v===undefined?'已達成會門檻；普通議案至少要 '+voteMin+' 票同意，還沒提供同意票，不能判斷議案是否通過。':v>=voteMin?'已成會，普通議案的票數也達標：'+present+' 人出席至少需 '+voteMin+' 票，實際 '+v+' 票。':'已成會。普通議案至少 '+voteMin+' 票，實際 '+v+' 票，沒通過。');
 return {direct:true,guarded:true,category:'普通合作社｜社員大會出席與表決',title:'先算有效出席，再算普通決議',summary:conclusion,
 steps:[['不要把總人數當成實到人數','依合作社法第48條，出席與普通案同意各有不同分母；正好一半不算過半。依題述沒有代理，不替缺席人加人數或票數。'],
 ...(!enough?[['本場照實記未成會','不能事後補票。由理事會另行召集時，按合作社法第46條於七日前以書面通知，並列明事由和提議事項。']]:[])],
 refs:[ref('社員大會出席及同意均須過半',48),...(!enough?[ref('書面召集與通知',46)]:[])],questionState:{focus:'ordinary-coop-assembly-tally'}};
}

function ordinaryCoopAssemblyTally(raw){
 const admission=root.verifiedCoopMemberAdmission?.(raw);
 if(admission)return admission;
 const explicitNoProxy=ordinaryExplicitNoProxyTally(raw);
 if(explicitNoProxy)return explicitNoProxy;
 const countedProxy=cooperativeProxyAssemblyTally(raw);if(countedProxy)return countedProxy;
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'').replace(/(?:不是|並非|不問)(?:普通|一般)?(?:協會|工會|理事會|監事會|社員代表大會)(?=[，,；;。：:]|是|而是|$)/g,'');
 if(!t||t.length>240||!/合作社/.test(t)||/信用合作社|信合社|聯合社|保險合作社|一般協會|普通協會|社會團體|工會|漁會|農會|公會|社員代表大會|社務會|理事會|監事會|解散|合併|清算|罷免|選舉|除名|改選|年度決算|異議|撤銷|第[2二]次|第[一1]次|連續.+流會|通訊表決|通信表決/.test(t))return null;
 const q=t.replace(/(?:沒有|沒|無|不含|未有|不計|不算)(?:任何|其他|書面|人)?(?:委託|代理)(?:出席)?/g,'');
 if(/委託|代理|書面[^。]{0,20}代|差不多|大約|估計|還不知道|不知道是不是|不確定.{0,6}(?:類型|社員大會)|與會以外|缺席.{0,4}投票/.test(q))return null;
 if(!/社員大會|合作社.{0,40}(?:大會|普通案|一般案|一般議案|普通議案|社員.{0,8}(?:成會|出席|到場))/.test(q)&&!/(?:普通|一般)合作社/.test(q))return null;
 if(!/成會|開會|開得|開成|有過|過半|達標|決議|通過|贊成|同意|門檻|另.{0,7}召集|重開|算過|說好/.test(q))return null;
 const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},u={十:10,百:100,千:1000};
 const number=x=>{if(!/[十百千]/.test(x))return Number([...x].map(k=>d[k]).join(''));let a=0,b=0;for(const k of x){if(k in u){a+=(b||1)*u[k];b=0;}else b=d[k];}return a+b;};
 const n=q.replace(/[零〇一二兩三四五六七八九十百千]{1,7}(?=[名位人個票、，,；;。]|社員|實到|出席|贊成|同意|點頭|說好)/g,s=>String(number(s))).replace(/(?:不是|原先|原本|原來)\d{1,5}(?:票|位|個|人)(?=(?:同意|、|，|,|。|；|;|$))/g,'');
 const set=(str,ps)=>new Set(ps.flatMap(p=>[...str.matchAll(p)].map(m=>Number(m[1]))));
 const total=set(n,[/(?:全體(?:社員)?|全社|社員總數|總社員|社員(?:還是|仍(?:是|有)?|有|共有|共計|總共|一共)|總共有?|總數|應出席|應到|社員大會共)(?:仍|還是|共有|總共|為|是|計|有|共|：|:){0,3}(\d{1,5})(?!\d)/g,/(?:合作社)(?:仍是?|仍有|有|共有|還是)(\d{1,5})(?:名|位|個|人)(?=社員|[，,。；;])/g,/社員(\d{1,5})(?:名|位|個|人)(?!出席|到場|贊成|同意)/g,/(\d{1,5})(?:名|位|個|人)全體/g]);
 if(!total.size)for(const m of n.matchAll(/(\d{1,5})(?:名|位|個|人)?社員(?!出席|到場|親自|親到|贊成|同意)/g))total.add(Number(m[1]));
 // A following ballot count is not an attendance count; allow an adjacent
 // explicitly marked ballot after an attendance suffix (e.g. 40名出席21票).
 const actual=set(n,[/(?<!\d)(\d{1,5})(?:個人|名|位|個|人)?(?:才)?是(?:表決時)?(?:實際|有效)出席(?:人數)?(?=[，,、；;。]|$)/g,/(?:實際(?:出席|到場|到)|實到|有效出席|出席(?:人數)?|到場|親自出席|親到|只到|到|來了?|只來)(?:剛好|有|僅|只有|才|為|是|仍|共計|共|：|:){0,3}(\d{1,5})(?!\d|票|張|(?:個人|名|位|個|人)(?:都|皆|按|投|已)?(?:贊成|同意|點頭|說好))/g,/(?<!\d)(\d{1,5})(?:個人|名|位|個|人)?(?:社員)?(?:親自到場|有效出席|出席|到場|親到|實到|親自出席|人到|來了?|到(?=[,，、。；;!?]|$))(?=(?!\d)|\d{1,5}(?:票|張))/g]);
 const votes=set(n,[/(?:同意|贊成|同票|點頭|說好)(?:僅|只有|為|有|是|改成|：|:){0,2}(\d{1,5})(?:票|張|個人|名|位|人|個)?/g,/(?<!\d)(\d{1,5})(?:票|張|個人|位|名|人|個)(?:全數|都|皆|全|各自|按|投)?(?:同意|贊成|點頭|說好)/g]);
 if(!total.size){const v=n.match(/(?:合作社|社員大會)(?:仍|仍是|共計|總數|有|共有)?(\d{1,5})(?:名|位|個|人)?(?=[，,、；;。]|之中|當天|到場|實到|出席)/);if(v)total.add(Number(v[1]));}
 if(total.size!==1||actual.size!==1||votes.size>1)return null;
 const [due]=total,[att]=actual;
 let [yes]=votes;
 if(yes===undefined&&/全票|全數(?:同意|贊成)|(?:大家|每個人|全部)(?:都)?(?:同意|贊成|說好|點頭)/.test(n))yes=att;
 if(due<1||att>due||yes>att)return null;
 const threshold=Math.floor(due/2)+1, voteMin=Math.floor(att/2)+1,valid=att>=threshold,passed=valid&&yes!==undefined&&yes>=voteMin;
 const summary=!valid?'未成會。全體 '+due+' 人，至少須有 '+threshold+' 人有效出席；'+att+' 人不夠，就算現場全同意也不能作成決議。':yes===undefined?'已達成會門檻。'+att+' 人有效出席，若是普通議案，至少 '+voteMin+' 票同意才通過；還沒提供同意票，不能判定是否通過。':passed?'照題述的有效人數，已成會，普通議案的票數也達標：'+att+' 人出席至少需 '+voteMin+' 票，已有 '+yes+' 票。':'有成會，但普通議案沒有通過。'+att+' 人出席至少需 '+voteMin+' 票同意，只有 '+yes+' 票。';
 const steps=[['兩道門檻分開','依合作社法第48條，全體 '+due+' 名社員過半至少 '+threshold+' 人，實到 '+att+' 人；成會後才用出席社員數計算普通議案同意門檻。「過半」是超過一半，不是等於一半。']];
 if(!valid)steps.push(['照實記錄並依法另召集','本場未成會，不寫成已通過，也不能事後補現場票。另行召集社員大會時，依第46條在七日前書面通知召集事由及提議事項。']);
 else steps.push(['把各議案與有效表決分開記載','確認社員名冊、簽到、有效出席和票數；還要核對議案性質、召集及適用章程。不要拿普通議案的同意票當作另一案已通過。']);
 const charter=/改章|修章|章程案|章程.{0,9}(?:變更|修改|表決|決議)|變更.{0,5}(?:章程|登記)/.test(q);
 if(charter)steps.push(['章程變更另看有效決議','未成會、章程案還沒依法決議或仍未通過，都不能拿這次資料當作已有章程決議送件。章程依法決議後一個月內，以書面檢具會議紀錄，向主管機關辦理變更登記。']);
 return {direct:true,guarded:true,category:'普通合作社｜社員大會出席與表決',title:'先算成會，再算同意票',summary,steps,refs:[ref('社員大會出席及同意均須過半',48),...(!valid?[ref('另行召集社員大會的書面通知',46)]:[]),...(charter?[ref('章程變更與一個月書面申請',9)]:[])],questionState:{focus:'ordinary-coop-assembly-tally'}};
}
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.cooperativeNoticeContent=cooperativeNoticeContent;module.exports.ordinaryCoopAssemblyTally=ordinaryCoopAssemblyTally;module.exports.actualCoopAccountsStage=actualCoopAccountsStage;module.exports.failedOrdinaryCoopAssembly=failedOrdinaryCoopAssembly;}else{root.verifiedCooperativeAssemblyCalendar=route;root.verifiedCooperativeNoticeContent=cooperativeNoticeContent;root.verifiedOrdinaryCoopAssemblyTally=ordinaryCoopAssemblyTally;root.verifiedActualCoopAccountsStage=actualCoopAccountsStage;root.verifiedFailedOrdinaryCoopAssembly=failedOrdinaryCoopAssembly;}
// Resolve two clearly separate agendas independently; do not borrow their votes.
function ordinaryCoopBudgetAndVote(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>275||/信用合作社|信合社|協會|公會|理事會|監事會|社員代表大會|修章|章程變更|選舉|改選|退社|解散|罷免|除名|清算|合併|撤銷|預算|聯社|會員大會/.test(t))return null;
 const follow=prior?.scope==='ordinary-coop-vote-and-accounts'&&/^(?:更正|只更正)/.test(t)&&!/換題|另問|新題|改出席|出席改|另案|人數改|決算(?:已|確已|也已|改成)|年度書類(?:已|確已)/.test(t);
 const stated=prior?.scope==='ordinary-coop-vote-and-accounts'?prior:null;
 let votePart='', fin='';
 if(follow){
  const fix=t.match(/普通(?:議)?案(?:的)?(?:是|同意(?:是|改為|改成|為)?|贊成(?:是|改為|改成|為)?)(\d{1,5})票/);
  if(!fix||!stated.votePart||!stated.fin)return null;
  const next=stated.votePart.replace(/同意\d{1,5}票|贊成\d{1,5}票|\d{1,5}票(?:同意|贊成)/,fix[1]+'票同意');
  if(next===stated.votePart&&!stated.votePart.includes(fix[1]+'票同意'))return null;
  votePart=next;fin=stated.fin;
 }else{
  if(!/(?:普通|一般)合作社/.test(t)||!/普通(?:議)?案|一般議案/.test(t)||!/年度決算/.test(t))return null;
  const first=t.match(/^(.*?普通(?:議)?案.*?)[,，。；;](?:另外|另問|另|還問)(.*年度決算.*)$/);
  const reversed=t.match(/^(.*?年度決算.*?)[,，。；;]另有(普通(?:議)?案.+)$/);
  if(first){votePart=first[1];fin=first[2];}else if(reversed){votePart=reversed[2];fin=reversed[1];}else return null;
 }
 votePart=votePart.replace(/普通(?:議)?案(\d{1,5})票(?=[,，。；;]|$)/g,'普通案$1票同意').replace(/(普通(?:議)?案)社員(\d{1,5})(?=[,，、。；;])/g,'$1社員總數$2人');
 const vote=ordinaryCoopAssemblyTally('一般合作社社員大會，'+votePart);if(!vote)return null;
 const explicitNo=/(?:年度決算.{0,18}(?:未承認|尚未承認|沒(?:有)?(?:正式)?承認|未表決)|只(?:是|有)?(?:聽|讀).{0,9}未承認)/.test(fin);
 let accounts=actualCoopAccountsStage('一般合作社社員大會，'+fin+'。從何時起算書面報備？',null);
 if(!accounts&&explicitNo)accounts=actualCoopAccountsStage('一般合作社社員大會年度決算尚未正式承認，從何時起算書面報備？',null);
 if(!accounts)return null;
 return {direct:true,guarded:true,category:'普通合作社｜社員大會表決與決算',title:'普通議案和年度決算是兩件事',summary:'普通議案：'+vote.summary+' 年度決算：'+accounts.summary,steps:[...vote.steps,...accounts.steps],refs:[...vote.refs,...accounts.refs],coopActualStageContext:{scope:'ordinary-coop-vote-and-accounts',votePart,fin},questionState:{focus:'ordinary-coop-vote-and-accounts'}};
}

function coopStageAndVote(raw,prior){return ordinaryCoopBudgetAndVote(raw,prior)||actualCoopAccountsStage(raw,prior);}
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.ordinaryCoopAssemblyTally=ordinaryCoopAssemblyTally;module.exports.actualCoopAccountsStage=coopStageAndVote;module.exports.failedOrdinaryCoopAssembly=failedOrdinaryCoopAssembly;}else{root.verifiedCooperativeAssemblyCalendar=route;root.verifiedOrdinaryCoopAssemblyTally=ordinaryCoopAssemblyTally;root.verifiedActualCoopAccountsStage=coopStageAndVote;root.verifiedOrdinaryCoopBudgetAndVote=ordinaryCoopBudgetAndVote;root.verifiedFailedOrdinaryCoopAssembly=failedOrdinaryCoopAssembly;}
})(typeof window==='object'?window:globalThis);

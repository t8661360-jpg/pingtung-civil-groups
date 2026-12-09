(function(root){
'use strict';
const ref=(title,pcode)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+pcode});
const social=ref('社會團體財務處理辦法第2、10至12、22條','D0050097');
const business=ref('工商團體財務處理辦法第2、3、11、12條','D0050106');
const people=ref('人民團體法第34條','D0050091');
const orgs={social:'一般協會／社會團體',business:'商業或工業同業公會',other:'其他團體／不確定'};
const office='聯絡承辦';
const financial=/預決算|預算|決算|去年(?:的)?(?:帳|報告)|上年度(?:的)?(?:帳|報告)|(?:結算|結清)去年.{0,4}(?:帳|收支)|年度(?:工作|會計)報告/;
const regulated=/合作社|信用合作社|工會|農會|漁會|家長會|基金會|職業(?:公會|團體)|社區發展協會/;
const publicPolicy=/補助|核銷|勸募|大會.{0,12}(?:否決|表決沒過|不通過|未通過|沒有通過)|監事會.{0,8}(?:不通過|沒通過|未通過)|購屋|買地|不動產|興辦事業|預算分攤|虧損|鋪張|個人賠/;
const filing=/先.{0,7}(?:送|報|審)|送|報備|備查|核備|最慢|多久|幾日|何時|期限|五月底|5月底|誰.{0,6}(?:做|審|編)|怎麼走/;
const delayed=/大會.{0,16}(?:延到|延至|延後|延期|來不及|還沒開|未開|沒開|沒辦|開不了|不能如期)|(?:還沒|尚未|未能|無法|沒有|沒|不能如期).{0,8}(?:開|召開|舉行).{0,8}大會|(?:等|等到).{0,6}大會|理監事聯席/;
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>550||/^(?:換一題|新題|另外一題|改問別的)/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|不問|不談)(?:要問|問的|的是)?(?:一般|普通|工商|工商業|商業同業|工業同業|商業|工業|職業)?(?:公會|協會|社會團體|合作社)/g,'');
 const select=Object.keys(orgs).find(k=>raw==='預決算備查類型:'+orgs[k].normalize('NFKC'));
 if(select&&!prior)return null;
 if(regulated.test(t)||publicPolicy.test(t))return null;
 if(!prior&&!delayed.test(t)&&/第一次|頭一次|首次|第一年|(?:剛|才|新)成立/.test(t)&&/什麼時候|何時|哪些|什麼文件|要送什麼|要報什麼/.test(t))return null; /* 理解把關1201-28：新成立的協會第一次問預決算何時送、送哪些，不是大會延後的補救程序 */
 const guildIdentity=/(?:我們是|我是|本會是|我們屬於|我問的是|是屏東|確定是)(?:屏東(?:縣)?|普通|一般|某個){0,2}(?:(?:商業|工業)(?:同業)?公會|工商(?:業)?公會|工商團體|工業會)/.test(t);
 const comparisonOnly=guildIdentity&&/只(?:填|做|準備)(?:一般)?(?:協會|社會團體)|(?:照|套|用)(?:一般)?(?:協會|社會團體)(?:的|那)/.test(t)&&!/兩個團體|同時要問|兩邊|各有|還有一個(?:協會|社會團體)/.test(t);
 const isSocial=!comparisonOnly&&/協會|社會團體/.test(t);
 const isBusiness=/(?:商業|工業)(?:同業)?公會|工商(?:業)?公會|工商團體|工業會/.test(t);
 const unclearGuild=!isBusiness&&!isSocial&&/公會|職業團體/.test(t);
 const follow=!!prior&&(select||/^(?:那|所以|這樣|如果這樣|更正|補充|不是|對了|其實)/.test(raw)&&(
   /(?:大會|聯席).{0,28}(?:補送|備查|先報|先送|再報|再送)|補送|(?:結算|結清)去年.{0,4}(?:帳|收支)|不是預算.{0,20}(?:決算|去年.{0,6}帳)|^更正.{0,12}(?:商業|工業|一般|普通)/.test(raw)));
 const hasReportKind=/年度(?:的)?(?:決算|預算)|工作報告|收支決算|去年的?(?:帳|報告)|現金(?:表|出納表|流量表)|(?:下|次|新).{0,5}年度.{0,5}預算/.test(t);
 const businessDetail=isBusiness&&!isSocial&&financial.test(t)&&hasReportKind&&(filing.test(t)||/現金表|現金出納表|現金流量表|幾張|四張|幾份|五份|(?:哪些|哪幾).{0,4}(?:表|書類)|書表/.test(t));
 if(!businessDetail&&!follow&&!(financial.test(t)&&filing.test(t)&&(delayed.test(t)||/(?:五月底|5月底|去年|上年度)/.test(t)&&(/誰.{0,6}(?:做|審|編)|最慢|送|報|備查/.test(t)))&&(isSocial||isBusiness||unclearGuild||/我們團體|我們這個團體|本會/.test(t))))return null;
 const org=select||(isSocial&&!isBusiness?'social':isBusiness&&!isSocial?'business':isSocial&&isBusiness?'other':follow?prior.org:'other');
 const late=delayed.test(t)||!!(follow&&prior.late);
 const positive=t.replace(/(?:不是|不問|不談|並非)(?:要問|在問)?(?:上(?:一)?年度|今年|往年|去年|年度)?(?:的)?(?:決算|預算)/g,'');
 const budgetIntent=/預算/.test(positive),closingIntent=/決算|工作報告|去年(?:的)?(?:帳|報告)|(?:結算|結清)去年|現金(?:表|出納表|流量表)/.test(positive);
 const stage=budgetIntent&&!closingIntent?'budget':closingIntent&&!budgetIntent?'closing':budgetIntent&&closingIntent?'both':follow?prior.stage:'closing';
 const result=(title,summary,steps,refs,choices)=>({direct:true,category:'年度財務｜大會、決算與備查',title,summary,steps,refs,questionState:{focus:choices?'clarify':'compound',domain:'annual-finance-filing'},annualFinanceContext:{org,late,stage},actions:[{label:office,view:'contact',sub:''}],...(choices?{choiceHeading:'立案文件上是哪一類團體？',choices:Object.values(orgs).map(label=>({label,question:'預決算備查類型:'+label}))}:{})});
 if(org==='social') return result('一般協會：大會沒如期開，先通過、再追認、最後備查',
  '一般協會不是一律五月底送決算。因故未能如期開大會，可以先由理事會及監事會分別通過，或由理監事聯席會議通過；之後由會員（代表）大會追認，追認後才報主管機關備查。不是聯席開完就先報，也不是追認後不用報。',
  [['先編表，再交監事會審核','理事會在會計年度開始前編當年工作計畫及收支預算，年度結束後三個月內編上年度工作報告及會計報告。決算由監事會審核，監事看過或會議開過不代表已正式通過。三個月是編製期限，不是一般協會一律須在三個月內送件。'],
   ['追認前別把款項一概當成可以支用','具體款項能否先支用，須核對章程、決議及該款項自己的規則；若主管機關另有來文要求先交資料，依來文確認，不把階段文件當正式備查。']], [social,people]);
 if(org==='business'){
  const budget=['工商團體的新年度預算，開年前先報','依第11條，年度開始前二個月由理事會編年度工作計畫和收支預算，送監事會（或監事）審核並作成審核意見書，再提會員（代表）大會通過，於年度開始前報主管機關備查。大會若來不及，先報主管機關，事後提大會追認。'];
  const closing=['決算要附現金出納表或現金流量表','依第12條，除當年度工作報告，決算須有收支決算表、現金出納表或現金流量表（擇一）、資產負債表、財產清冊及基金收支表。不能只沿用一般社會團體的四種表而省掉現金表；決算金額達新臺幣1,500萬元得委請會計師簽證，並非條文要求一律簽證。'];
  const noMix=['按原主管機關辦理','縣級商業或工業團體向原立案主管機關報送；這是年度財務書表程序，不是大會會議紀錄的報送期限。'];
  if(stage==='budget')return result('工商團體：年度預算在年度開始前報，不套決算期限',
   '新年度開始前二個月先由理事會編造，送監事會（或監事）審核，再提會員（代表）大會；年度開始前報主管機關。大會若來不及，應先報主管機關，事後由大會追認。',[budget,noMix],[business]);
  return result('工商團體：決算要附現金表，通常五月底前報',
   '決算由理事會在年度終了後三個月內編造，送監事會或監事審核並作成意見，送回理事會後提會員（代表）大會通過，於五月底前備查；未能及時開大會，應先報主管機關，事後提大會追認。',[closing,...(stage==='both'?[budget]:[]),noMix],[business]);
 }
 return result('先分團體種類，再判斷決算什麼時候送',
  '一般協會與商業／工業同業公會的期限和大會延期處理不同。只知道大會延期，不能先套五月底或直接判定先報。',
  [['可以先準備報表','先確認立案類型，備妥工作報告、會計報告及監事審核資料。如果是其他團體，不套用這兩套規則，請洽原承辦確認。']], [social,business], select==='other'?null:true);
}
const businessClock=ref('工商團體財務處理辦法第3、11、12條','D0050106');
const commercialMinutes=ref('商業團體法施行細則第25條','D0050101');
function oralCommercialClosing(t,raw,prior){
 const named=/商業(?:同業)?公會|商業團體/.test(t);
 const continued=prior?.guildClosingKind==='commercial'&&/^(?:更正|補充|那|不是|原本)/.test(raw)&&!/工業|合作社|一般協會|社會團體|換題|另問/.test(t);
 if(!(named||continued)||/工業同業公會|一般協會|收據|勸募|個資|遷址|預算|理監事改選|兩個公會/.test(t)||!/決算|年度報表|去年帳|(?:五月底|5月底).{0,30}審核/.test(t)&&!continued)return null;
 const minutes=/紀錄|記錄/.test(t);
 const days=/(?:大會|開會).{0,9}(?:[6-9]|1[012]|[六七八九]|十[一二]?)月|(?:[6-9]|1[012]|[六七八九]|十[一二]?)月.{0,9}(?:已開|才開|開大會|才通過|才追認)/.test(t);
 const votedDown=/(?:已經開|開了|開完|已召開|大會).{0,16}(?:沒有表決通過|沒表決通過|沒通過|未通過|沒過|否決|反對票比較多)/.test(t);
 const late=/大會.{0,12}(?:來不及|未能如期|沒法(?:開|如期)|不能如期|延到|延期)|未能.{0,8}(?:召開|開)大會/.test(t);
 const approved=/決算.{0,6}(?:已經|已|有|才)(?:獲)?通過|(?:大會|已開會).{0,15}(?:通過|追認)(?:決算|了)|已追認/.test(t);
 const noAudit=/監事.{0,14}(?:尚未|還沒|沒|未)(?:留|出|作|完成|寫|簽|審|交)(?:下|具|成|回|核)?(?:書面|監事|審核|意見|報告)?|(?:沒有|尚無)(?:監事)?(?:書面)?審核意見/.test(t);
 if(!(votedDown&&continued&&prior?.oralMinutes)&&!(days&&minutes&&(approved||late||/決算/.test(t)))&&!(late&&noAudit&&minutes&&/書面/.test(t)))return null;
 const hadFiled=/事前已.{0,8}(?:先報|申報|報備|送件)|之前已.{0,5}(?:先報|報備|向縣府報)|已經先報|原先已報|有先把.{0,10}報/.test(t);
 const unfiled=/(?:沒有|沒|尚未|還沒)(?:在.{0,10})?(?:先報|報過|報備)|從未先報/.test(t);
 const head=votedDown?'大會已開但未通過，不能把決算當正式通過報備。這不是「因故沒能及時開大會」的追認例外。':noAudit?'大會延後也不能跳過監事審核。先完成審核並作成意見書，不能把缺審核的資料當成已通過決算。':'先分開兩個期限：通常五月底前是決算備查；每場會後15日內是會議紀錄。';
 const steps=[['決算是獨立報備','理事會於年度終了後三個月內編造，交監事會或監事審核及作成意見，再提大會；原則上通過後於五月底前報主管機關備查。若確因故不能及時開大會，應先報主管機關，事後提大會追認。']];
 if(votedDown) steps.push(['先如實記下未通過','大會沒有通過，就留存表決與紀錄、按實際理由補正報表及審核後再提會；不能把曾送資料或本次表決寫成大會已通過。']);
 else {
  if(hadFiled)steps.push(['先報過，再核追認結果的後續報送','保存先報的收件和這次大會追認或通過的紀錄，向原主管機關按該件補件要求確認，不把一律15日當作決算追認後的法定期限。']);
  else if(unfiled&&days)steps.push(['未先報不要倒填，應向原主管機關說明','帶監事審核、實際大會決議和日期，向原主管機關確認補報需要的資料，不把已開會當成曾依例外先報。']);
  else if(days)steps.push(['若到六月或更晚才開','先核對為何不能及時開、是否先報及大會是否已追認；向原主管機關確認需補的書表，不因日期較晚就認定已合法或一概不受理。']);
  if(noAudit)steps.push(['先補足審核文件','確實未審核或未作意見時，不以口頭同意代替。需要先說明延後者，可向原主管機關如實說明審核進度，按其要求補齊，不把階段說明當成決算備查完成。']);
 }
 if(minutes||days)steps.push(['會議紀錄另算15日','會員大會、理事會或監事會各場會議後15日內，將紀錄分送各會員，並報團體主管機關、目的事業主管機關備查。不替代年度決算備查，也不是只發給出席的人。']);
 if(/去年.{0,12}(?:收入|款).{0,12}今年.{0,6}(?:才)?收到/.test(t))steps.push(['跨年收款再核權責','工商團體平時用現金收付制，年終採權責發生制；確認取得款項的權利在哪年成立，收款日期和年度備查都不能單獨決定歸屬。']);
 return {direct:true,guarded:true,category:'商業同業公會｜決算與會議紀錄',title:votedDown?'決算沒通過，不能當正式備查': '決算報備、延期追認與會後紀錄分開',summary:head,steps,refs:[businessClock,commercialMinutes],annualFinanceContext:{guildClosingKind:'commercial',oralMinutes:true},questionState:{focus:'compound'}};
}
function guildClosingStage(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>350)return null;
 const fresh=raw.replace(/^(?:換一題|換題|另問|新題)[。:：,，]?/,'');
 const pick=fresh.match(/^公會決算類型:(commercial|industrial|social)$/);
 if(pick&&!prior?.guildRaw)return null;
 const t=(pick?prior.guildRaw:fresh).replace(/(?:不是|不問|並非)(?:要問)?(?:商業(?:同業)?公會|工業(?:同業)?公會|一般社會團體|一般協會|職業工會)(?=$|[,，。;；]|而是)/g,'');
 if(/合作社|農會|漁會|工會|職業公會|補助|募款|投票|罷免|個人資料|所得稅|章程修改|虛報|造假/.test(t))return null;
 const oral=oralCommercialClosing(t,raw,prior);if(oral)return oral;
 const continuation=raw===fresh&&/^(?:更正|補充|不是|並不是|那)/.test(raw)&&/大會|表決|否決|追認/.test(t)&&/決算|審核|否決|追認/.test(t);
 const inferred=continuation&&prior?.guildClosingKind&&!/協會|社會團體|公會|工商團體|工業會/.test(t)?prior.guildClosingKind:null;
 const commercial=/商業(?:同業)?公會|商業團體/.test(t)||inferred==='commercial';
 const industrial=/工業(?:同業)?公會|工業會|工業團體/.test(t)||inferred==='industrial';
 const socialType=/一般(?:協會|社會團體)|社會團體/.test(t);
 const generic=!commercial&&!industrial&&(/工商(?:業)?(?:公會|團體)/.test(t)||inferred==='business');
 const competing=[commercial,industrial,socialType].filter(Boolean).length>=2;
 const spokenUncertainty=/不確定|不知道|不清楚|搞不懂|搞不清楚|分不清|分不出|還沒確認|可能|究竟|到底|二者|兩邊|這兩種|三種|還是|或者|二選一|怎麼分/;
 const unclear=!pick&&competing&&spokenUncertainty.test(t);
 if(!(pick||commercial||industrial||generic&&!socialType||unclear))return null;
 const livePendingText=t.replace(/(?:不是|並非|不是說)(?:還沒|尚未|未曾)[^，。；;]{0,28}(?=[，。；;]|$)/g,'');
 const pending=/(?:還沒|尚未|未曾|未)經(?:會員(?:[（(]代表[）)]|代表)?|代表)?大會(?:(?:審議|決議)(?:通過)?|通過|表決|追認|同意)|(?:會員)?大會[^，。；]{0,8}(?:尚未|還沒)(?:審過|審議|表決|追認)|(?:尚未|還沒|未曾)(?:在|於)(?:會員(?:[（(]代表[）)]|代表)?|代表)?大會(?:表決|審議|通過|追認)/.test(livePendingText);
 if((commercial||industrial)&&!competing&&pending&&/決算|財報|報表|會計報告/.test(t)&&(!/預算/.test(t)||/決算/.test(t))&&/報備|備查|送(?:件|出|了)|報(?:主管機關|縣府)|期限|月底/.test(t)&&!/還沒開|尚未開|沒能開|延期|來不及開|未能及時/.test(t)){
  return {direct:true,guarded:true,category:'工商團體｜年度決算與備查',title:'還沒經大會通過，不算正式決算已備查',
   summary:'如果你指的是年度決算，不能把尚未經會員（代表）大會通過的報表當成正式決算已備查。先讓監事會或監事完成審核及意見書，再提大會；一般程序是通過後於五月底前向主管機關備查。',
   steps:[['三月底編製、五月底備查','年度終了後三個月內是理事會編製期限（用曆年制就是隔年三月底）；五月底前則是一般決算備查期限。'],
    ['只在大會確因故未能及時召開時走例外','符合例外時，依規定先報原主管機關，之後提大會追認；已先報不代表大會已通過。若大會已開但沒通過，不以這個例外當作已通過。接近或超過期限，向原主管機關如實確認補送，不倒填。'],
    ...(/紀錄|記錄/.test(t)&&commercial?[['會議紀錄和年度決算是兩件事','商業同業公會各場會議紀錄原則於會後15日內分送各會員並報主管機關和目的事業主管機關。會議紀錄已送，不能取代年度決算備查；補件時帶原收件資訊，按原主管機關指示確認要不要另附相關紀錄，不假設一律重送。']]:[])],
   refs:[businessClock,...(/紀錄|記錄/.test(t)&&commercial?[commercialMinutes]:[])],annualFinanceContext:{guildClosingKind:commercial?'commercial':'industrial'},questionState:{focus:'compound'}};
 }
 if(!inferred&&!/決算|去年.{0,5}(?:表|帳|收支)|年度.{0,7}(?:財報|報表|會計)|收支報表|年度.{0,4}結算/.test(t))return null;
 const refused=/(?:大會|會議).{0,13}(?:沒同意|不同意|未通過|沒有通過|不通過|沒通過|沒過|否決|沒表決|沒有表決|還沒編|沒編決算)|(?:開完|結束後).{0,18}(?:沒編|未編|沒過)|(?:開了|有開|開過).{0,12}(?:決算|報表).{0,6}(?:沒同意|沒通過|未通過|否決|沒表決)/.test(t);
 const negatedDelay=t.replace(/(?:不是|並非|並不是)(?:說|指)?(?:大會)?(?:還沒(?:法|辦法)?開|還未開|未開|沒開|來不及開|延後|延期)/g,'');
 const delayed=/(?:未能|還沒|尚未|沒辦法|來不及|無法|沒)(?:及時|如期|按時)?(?:開|召開)(?:成)?(?:會員(?:代表)?|代表)?大會|大會[^，。；]{0,8}(?:還沒開|未能及時召開|沒開成|沒開|來不及開|沒法開|沒辦法開|開不了|無法(?:如期|按時|及時)?開|延後|延至|延到|延期)|改期到六月/.test(negatedDelay);
 const actuallyRefused=refused||/(?:開了|有開|開過|已開|已經開)[^。；]{0,26}(?:表決)?否決/.test(t);
 const asksMinutes=/紀錄|記錄/.test(t);
 const asksPeriod=/填到|做到|算到|起訖|到哪天|會計年度|收支區間/.test(t);
 const asksDeadline=/何時|什麼時候|幾月底|幾月前|多久|最遲|最晚|月底|期限/.test(t);
 if(!unclear&&!pick&&!actuallyRefused&&!delayed&&!asksMinutes&&!asksPeriod&&!asksDeadline)return null;
 const result=(title,summary,steps,refs,extra={})=>({direct:true,category:'年度決算與會議紀錄',title,summary,steps,refs,questionState:{focus:'compound'},...extra});
 if(unclear)return result('先確認立案種類，再分別算期限',
  '一般曆年制協會和工商團體的年度收支都以 1 月 1 日至 12 月 31 日為一期；會中另列今年的實際收支時，按已完成結帳的期間填。兩種團體的報備和紀錄期限不同，請先核對證書上的團體類型。',[],[businessClock,social],{
  guarded:true,annualFinanceContext:{guildRaw:t},choiceHeading:'立案證書上是哪一種？',
  choices:[...(commercial?[{label:'商業同業公會',question:'公會決算類型:commercial'}]:[]),...(industrial?[{label:'工業同業公會',question:'公會決算類型:industrial'}]:[]),...(socialType?[{label:'一般社會團體',question:'公會決算類型:social'}]:[])]
 });
 const s=pick?.[1]==='social', c=pick?pick[1]==='commercial':commercial&&!industrial;
 const phase=actuallyRefused&&!delayed?'refused':delayed&&!actuallyRefused?'delayed':'normal';
 const workflow='理事會在會計年度終了後三個月內編造。以曆年制計，是次年三月底前編好。先由監事會審核，再提會員（代表）大會。';
 const follow=s?'一般協會的決算不是一律五月底報備。大會通過後才報主管機關備查。':'工商團體在會員（代表）大會通過後，應於五月底前向原主管機關備查；三月底是編造期限。';
 const special=phase==='refused'?'大會已開但決算未通過（或還沒編好），不能把理監事自行審核當成會員大會決議，也不能套「大會未能及時召開」的例外。先據實保留紀錄，補編或修正、監事審核後再依法提大會。已接近或超過期限時，向原主管機關如實確認補正方式，不倒填。':phase==='delayed'?(s?'一般協會因故不能如期開大會，可先經理事會及監事會，或理監事聯席會議通過，事後由大會追認再報備。':'若大會確因故不能及時開，仍先完成監事會（或監事）審核及審核意見書；應先向原主管機關如實報明尚未開會、延後原因及已完成程序，不把它填成大會已通過。決算的通常備查期限是五月底；事後再提會員（代表）大會追認。'):null;
 const minutes=s?'會員（代表）大會紀錄於閉會後30日內報原主管機關，仍要自行留存供會員查閱。':c?'商業同業公會的會員大會、理事會及監事會紀錄，各在會議後15日內分送各會員並報主管機關及目的事業主管機關備查，不只寄出席代表。這和五月底的決算備查不同。':industrial?'工業團體的紀錄分送與報備須另核對其適用規定，不能直接套商業同業公會的規則。':'若未確定公會類型，會議紀錄規定要另外查，不能直接套商業同業公會的規則。';
 const steps=[['帳目期間','年度決算以該會計年度 1 月 1 日至 12 月 31 日為準，不因今年開會月份改變。今年期中收支另列，不取代去年決算。'],['編造和備查',workflow+follow]];
 if(/預算/.test(t))steps.push(['預算和去年決算是兩件事',s?'一般社會團體由理事會在會計年度開始前編造當年度工作計畫及收支預算，再提會員（代表）大會通過後備查。':'工商團體的新年度預算在年度開始前二個月由理事會編造，送監事審核、提會員（代表）大會通過，於年度開始前備查。大會若不能及時開，先報主管機關，事後提大會追認。']);
 if(special)steps.push(['先看大會實際進度',special]);
 if(asksMinutes||pick||actuallyRefused)steps.push(['會議紀錄另算',minutes]);
 return result(phase==='refused'?'大會已開未通過，與延後召開不同':phase==='delayed'?'大會來不及開，分清先報與事後追認':'先編好決算，再分開看備查和會議紀錄',special||workflow+follow,steps,s?[social,people,ref('人民團體會務輔導辦法第12條','D0020094')]:[businessClock,...(c?[commercialMinutes]:[])],s?{}:{annualFinanceContext:{guildClosingKind:c?'commercial':industrial?'industrial':'business'}});
}
const coopLaw=ref('合作社法第36、46條','D0050112');
const coopAuditLaw=ref('合作社監事監查規則第6條之1、第6條之2','D0050122');
const coopClosingTopic=/決算|(?:去年|上年度)(?:的)?結算|年度(?:的)?結算|年終(?:的)?結算|年結|結算去年.{0,4}(?:帳|收支)|財務書表|年度書表|全年財報|收支餘絀|年度.{0,3}(?:帳|財報)/;
// When a resident clearly corrects the record, do not let the quoted old
// rejection override the current decision (or infer an approval from 'not yet').
function cooperatorClosingDecision(t){
 const corrected=t.split(/(?:更正(?:是|為)?|補充更正|前面說錯(?:了)?|原先說錯(?:了)?|其實|實際上)(?:[、,:。;]|是)*/);
 let line=corrected.at(-1);
 const clearCorrection=corrected.length>1;
 if(clearCorrection&&!/(?:社員(?:代表)?)?大會|決算|承認|通過/.test(line))line=t;
 if(!clearCorrection&&/(?:原(?:本|先)?(?:有人)?說|先前說|上回(?:我們)?說|之前說|會議前).{0,35}(?:未承認|沒有承認|還沒有?承認|沒過|沒通過)/.test(t)){
   const pieces=t.split(/(?:現在|今天|昨天|今日|昨日)(?=(?:已經?|正式)?(?:承認|通過))|(?=社員(?:代表)?大會(?:現在|今天|昨天|今日|昨日|正式|後來)?(?:已經?|確實|表決)?(?:承認|通過))/);
   if(pieces.length>1)line=pieces.at(-1);
 }
 const no=/(?:大會(?:上|中|仍|還|並)?(?:沒有|還沒|尚未|未|沒|未能)(?:正式)?(?:通過|過|承認)|決算(?:案)?(?:還|仍|尚|尚且)?(?:沒有|沒|未)(?:經大會)?(?:通過|承認)|(?:暫緩|擱置|否決)(?:了)?(?:該案|年度決算|決算案|決算))/.test(line);
 const lex=line.replace(/(?:不是說?|並非說?|不表示)(?:(?:社員(?:代表)?)?大會|年度決算|決算)?(?:已經?|有)?(?:正式)?(?:承認|通過|過)(?:了)?/g,'');
 const yes=/(?:大會(?:當天|當場|現場|昨天|今日|現在|後來)?(?:已經?|剛|昨天|今日|當天|正式|確實|親自|表決|後來|才)(?:已經?|正式|投票|表決)?(?:通過|承認)|大會(?:當天|當場|現場|已經?|昨天|今日|現在|後來|表決){0,3}(?:通過|承認)了|(?:年度決算|決算案|決算)已經?(?:由社員大會|正式)?(?:通過|承認)|大會(?:正式)?(?:通過|承認)(?:了)?(?:上年度|年度)?決算(?:了)?(?=[，,。；;]|$))/.test(lex.replace(/(?:尚未|還沒|未曾|無法)(?:正式)?(?:通過|承認)/g,''));
 const uncertain=/(?:如果|假如|倘若|不確定|不知道|不清楚|待確認).{0,13}(?:大會|承認|通過)/.test(line);
 return !uncertain&&yes!==no?(yes?'approved':'pending'):'unsure';
}
function coopClosing(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>270)return null;
 const fresh=/^(?:換題|換一題|換個問題|另外一題|新題|另問|改問別的)/.test(raw);
 const stop=/(?:撤銷|決議無效|程序.{0,4}違法|當場異議|投票|改選|除名|欠繳|稅務|所得稅|補助|核銷|轉入公積|結餘怎麼分|盈餘要怎麼分)/;
 const plain=raw.replace(/(?:並非|不是|不)(?:要)?(?:問|談|討論|處理|提起|申請|請求)?(?:撤銷(?:大會)?決議|撤銷)(?:這件事)?(?=$|[，,。；;、:：]|而是)/g,'').replace(/(?:沒有|沒|不問|不是要|不涉及)(?:任何)?(?:改選|投票)(?=[,，。；;、]|$)/g,'');
 if(stop.test(plain))return null;
 const t=raw.replace(/(?:不是|不是問|不是要問|不問|並非)(?:一家|一般|普通)?(?:信用合作社|消費合作社|合作社|儲蓄互助社|社區發展協會|社會團體|協會)(?=$|[、,。.!?;:，；：！？]|而是)/g,'');
 if(/信用合作社|信合社|儲蓄互助社|保險合作社|社區發展協會|協會|公會|農會|漁會|工會|(?:兩個|兩類)團體/.test(t))return null;
 const identity=/合作社|社員(?:代表)?大會/.test(t);
 const filing=/備查|報備|先報|報送|送件|(?:報|送).{0,6}(?:主管機關|縣府|監事)|監事.{0,10}(?:簽|審|交|回)|(?:送|給).{0,4}監事|提前|幾天|幾日|最晚|多久|期限|通知|一個月|十天|10天|書表|報表/.test(t);
 const follow=!fresh&&!!prior&&/^(?:那|所以|補充|更正|如果|還沒|監事|大會|通知|臨時|常年)/.test(t)&&
   /報備|備查|監事會|監事.{0,10}(?:簽|審|回|交)|主管機關.{0,10}期限|大會.{0,12}(?:承認|沒過|沒開|通過)|一個月|十天|七天|三天|通知.{0,8}(?:社員|來不及)/.test(t);
 if(!(identity&&coopClosingTopic.test(t)&&filing)&&!follow)return null;
 if(/預算|季報|半年報|期中/.test(t)&&!coopClosingTopic.test(t))return null;
 const purpose=t.replace(/(?:不是|並非|不屬於)(?:法定)?臨時(?:社員(?:代表)?)?大會/g,'');
 const special=/(?:召集(?:的)?|這場是|這次是|確實是|如果是|若是|正式|開的是)臨時(?:社員(?:代表)?)?大會/.test(purpose);
 const named=/普通合作社|一般合作社|消費合作社|運銷合作社|生產合作社|勞動合作社/.test(t);
 const submittedRecently=/(?:剛剛|剛|今天|昨日|昨天|前天)(?:才|剛|剛剛)?(?:把|將)?.{0,12}(?:交|給|送).{0,10}監事/.test(t);
 const soon=/(?:今天後|從今天起|再過|剩|距(?:離)?)?(?:[一二三四五六七八九1-9])(?:天|日)(?:後|才)?(?:要開|開會|開|才開)|(?:大會|開會|開).{0,5}(?:只有|剩下?|不到)(?:[一二三四五六七八九1-9])(?:天|日)|週末|下週/.test(t);
 const calendarLate=!special&&submittedRecently&&soon;
 const exact=t.match(/今天後([一二三四五六七八九1-9])天/)?.[1];
 const days={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 const diff=exact&&(/(?:昨天|昨日)/.test(t)||/今天/.test(t)&&!/前天/.test(t))?(days[exact]||Number(exact))+(/(?:昨天|昨日)/.test(t)?1:0):null;
 const shortKnown=diff!==null&&diff<10;
 const early=named&&((/(?:一個月|1個月|從.{0,15}(?:哪天|開始算|算)|是從).{0,30}(?:監事|大會|書表)|(?:報備|備查|報送|送書表|提交書表).{0,14}(?:一個月|1個月)|(?:大會|承認).{0,20}(?:一個月|1個月)/.test(t))||calendarLate||special&&/十天|10天|十日/.test(t));
 const noticeLate=/錯過.{0,8}(?:通知|七[天日])|過了.{0,8}(?:通知|期限)|通知.{0,10}(?:太晚|逾期|來不及|沒發|漏發)|不到七[天日]|不足七[天日]/.test(t);
 const decision=cooperatorClosingDecision(t);
 const signedIssue=/監事.{0,12}(?:還沒|尚未|漏了?|未|來不及|補|沒|少一).{0,8}(?:簽|連署)|(?:等|從)監事.{0,6}(?:簽|連署)/.test(t);
 const confirmed=decision==='approved';
 const steps=[
  ['會前至少十天：理事會先送監事會','一般年度決算由理事會編業務報告書、資產負債表、收支餘絀表、財產目錄及結餘分配或短絀分擔案，至少於社員大會開會十日前送監事會審核。合作社法第36條對臨時社員大會另有十日前規定的例外。'],
  ['會前至少七天：另行通知社員','一般社員大會由理事會召集；依合作社法第46條，應於七日前以書面載明召集事由與提議事項並通知社員。這不是監事審核或會後報備期限。'+(noticeLate?'若通知已不足七天，先暫緩並洽登記主管機關確認改期及重新通知，勿用倒填日期補救。':'')],
  ['會前至少三天：監事會將報告送還理事會','依合作社監事監查規則第6條之2，審核完畢由全體監事連署，連同原書類於社員大會或社員代表大會開會三日前送還理事會。這不是給縣府的期限。'],
  ['大會承認後一個月內：書面報主管機關備查','自社員大會正式承認決算後算，不從監事簽名、監事把報告交回、開會通知或紀錄製作日算。尚未承認，不能把送去的資料當成已完成決算備查。']
 ];
 if(confirmed&&signedIssue)steps.unshift(['漏簽要處理，但不重算期限','核對監事會當時是否完成審核，以及全體監事連署、送回的實際情形。請保存大會承認日期及會議紀錄，儘速向該管主管機關說明並確認補正；不要倒填，也不把漏簽直接當成決議必然有效或無效。']);
 if(calendarLate)steps.unshift(['這次要先核會前十天，不是當天看過即可',
   (shortKnown?'依你提供的相對日期，送監事至新會期約 '+diff+' 天，少於十天。':'若實際送監事至開會未滿十天，沒有符合年度例行大會的原則。')+'不能用社員在大會當天看完報表或事後補簽，取代會前送監事審核；先核實送達日和新會期，未開會可依法重排會期並重新通知。若已開或有例外疑義，保留實際資料並向原主管機關確認處理，不先宣告決議必然無效。']);
 if(special)steps.push(['臨時大會不要照抄年度時間表','第36條第一項明定臨時社員大會不受其中十日前規定限制；不是所有召集、審核和備查規則自動免除。仍以實際會議程序、章程及主管機關確認應備文件。']);
 return {direct:true,category:'合作社會務｜年度決算與備查',title:'合作社決算：先給監事會，再經大會承認，最後報備',coopDeadlinePriority:early,guarded:early,
  summary:calendarLate?'七日前通知社員和十日前送監事會是兩件事。送監事會如果不足十天，不要照原期用當天閱覽及表決補足。大會依法承認後，才起算書面備查的一個月。':special?'若確實依法召集的是臨時社員大會，第36條第一項的十日前送監事規定有例外；不是把原定年度大會改日，就成了臨時大會。其他審核、召集與承認後備查程序仍須各自核對。':confirmed?'依你提供的情況，社員大會已正式承認年度決算，合作社應在承認後一個月內書面報該管主管機關，不從監事簽署日算。'+(signedIssue?'監事漏簽另向主管機關確認補正。':''):decision==='pending'?'社員大會還沒承認決算，就不能以已通過的決算報備；監事不能代替大會。書面備查是社員大會承認後一個月。':'先確認社員大會是否已正式承認決算。監事簽名不能代替大會，書面報主管機關備查在社員大會承認後一個月內。',
  steps,refs:[coopLaw,coopAuditLaw],coopClosingContext:{org:'ordinary-cooperative'},questionState:{focus:'compound',domain:'coop-annual-closing'}};
}
const coopArticle=(label,n)=>({title:label,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
const coopCreditAccess=()=>{return {direct:true,category:'信用合作社｜先核對專法',title:'信用合作社要先依專法確認閱覽與申報',summary:'請先向該信用合作社確認財報種類、您的身分、可閱覽範圍及主管金融機關。不直接套一般合作社的報備期限或書類範圍，不在這裡傳證號或財務原件。',refs:[{title:'信用合作社法',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380058'}],questionState:{focus:'cross-coop-finance-access'}};};
function coopFinanceAccess(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');if(!raw||raw.length>470)return null;
 const pick=raw.match(/^合作社報表查閱類型確認:(ordinary|credit)$/);
 if(pick&&prior?.pending){
  if(pick[1]==='ordinary')return coopFinanceAccess('一般消費合作社。'+prior.text.replace(/(?:還)?不確定(?:是)?(?:一般|普通)?合作社(?:還是|或是|或)信用合作社/,'一般合作社'),null);
  return coopCreditAccess();
 }
 const absent=/不確定(?:是)?(?:一般|普通)?合作社(?:還是|或是|或)信用合作社/.test(raw);
 const t=raw.replace(/(?:不是指|不是|不問|不談|並非|非屬|非)(?:這次是)?(?:一般)?(?:信用合作社|信合社|一般協會|商業(?:同業)?公會)(?=[。！？，、,；;:：]|$|而是|而為|只問|這次|年度|財報)/g,'');
 const credit=!absent&&/信用合作社|信合社/.test(t);
 if(!absent&&/儲蓄互助社|保險合作社/.test(t))return null;
 if(/協會|商業公會|政黨|農會|漁會|工會|公寓大廈|個資外洩|緊急急救|貸款|勸募|勞資爭議|罷免|改選|章程修正/.test(t))return null;
 const named=/合作社|(?:消費|生產|運銷|勞動)合作社|社員(?:代表)?大會/.test(t);
 const follow=!!prior?.scope&&/^(?:更正|補充|剛才|剛剛|那|所以|如果)/.test(t)&&!/換.{0,4}(?:題|問題|案)|下次|另一個組織|不是合作社/.test(t);
 if(!named&&!follow)return null;
 const reports=/年(?:度|終|結)|決算|財報|報表|報告書|資產負債|收支餘絀|財產清單|財產目錄/.test(t);
 const filing=/備查|報備|送.{0,9}(?:縣府|主管機關)|何時報|回函|從哪天算|(?:理事|社).{0,6}報/.test(t);
 // Bulk distribution of vouchers is an independent request, not a synonym for statutory inspection.
 const vouchers=/(?:原始)?(?:會計)?憑證|收據原件|傳票原件|(?:含|有|帶).{0,8}(?:帳戶|帳號|個資|簽名).{0,8}收據/.test(t);
 const bulkVoucherShare=vouchers&&/(?:全體|所有|每位|每個|全部|整群)社員|社員(?:群|群組)|公共網站|公開|(?:給|供|讓)大家/.test(t)&&
  /下載|公開|上傳|上網|整批給|發(?:給|到|進)|寄給|分享|貼(?:給|到|進)|傳(?:給|到|進)|放(?:到|進)|丟(?:到|進)|共用連結/.test(t)
  &&!/(?:已經?|先前|剛剛|昨天).{0,10}(?:誤寄|外洩|貼錯|寄錯|傳錯)|不再公開|不是要公開|沒有要公開/.test(t);
 const plainBulkFiling=bulkVoucherShare&&/送(?:給)?政府|報(?:給)?政府|報送|送件/.test(t);
 const reading=/查閱|查帳|申請看|閱覽|約查|想查|可以查|只要看|只想看|只看|供閱|先過去看|先看|想看|能看|可以看|社裡看|到社看|能不能.{0,7}看|查.{0,5}(?:報表|股金|紀錄|名簿|薪資)|公開.{0,5}(?:薪資|電話)|哪.{0,5}能看/.test(t);
 if(!(reports&&(filing||plainBulkFiling)&&(reading||bulkVoucherShare)||follow&&reading&&(!prior.pending||reports)))return null;
 if(credit){
  const affirmative=/(?:我們是|本社是|我們屬於|登記為|更正[，,：:]?是)(?:一家)?(?:信用合作社|信合社)/.test(t);
  const competing=t.replace(/(?:不是|並非|不問)(?:一般|普通)(?:消費)?合作社/g,'');
  return affirmative&&!/(?:一般|普通|消費)合作社/.test(competing)?coopCreditAccess():null;
 }
 if(absent){
  return {direct:true,category:'合作社財報｜先確認類型',title:'先核對是一般合作社，還是信用合作社',summary:'先看社的正式登記名稱。若是一般合作社，社員或該社債權人可向社確認查閱法定書類；信用合作社另有專法，不直接套用。',choiceHeading:'請選擇合作社類型',choices:[{label:'一般合作社',question:'合作社報表查閱類型確認:ordinary'},{label:'信用合作社',question:'合作社報表查閱類型確認:credit'}],coopClosingContext:{pending:true,text:raw},questionState:{focus:'cross-coop-finance-access'}};
 }
 const regular=/例行|定期|常年|不是臨時|並非臨時|非臨時/.test(t);
 const short=/(?:監事(?:會)?[^。；;]{0,14}|開會前|大會前|會前)(?:[一二三四五六七八九兩1-9])(?:日|天)(?:前|才|收到|就|送)/.test(t);
 const temporary=!regular&&/(?:召集|這次是|這是|我們開)(?:的是)?臨時(?:社員)?大會/.test(t);
 const steps=[
 ['理事會編製，先送監事會審核','年度終了由理事會編製業務報告書、資產負債表、收支餘絀表、財產目錄及結餘分配或短絀分擔案。年度例行社員大會原則至少於開會十日前送經監事會審核，再提大會。臨時社員大會是第36條第一項的例外，不是因為送晚就能改稱臨時。'+(short&&!temporary?'若實際只提前不到十天，會後補簽不能當成原先按期；保留實際日期與紀錄，向原主管機關核對補正或是否須重提，不倒填，也不逕認決議必然無效。':'')],
 ['大會承認日才是備查起點','由合作社用書面將第36條所列報表報原該管主管機關備查，從社員大會承認後一個月內辦理。不從理事會完成、監事簽名、原通知或收到機關回函才算；未承認不能當成已承認送備查。向原立案機關核對申報窗口，不直接猜是縣府。'],
 ['社員或該社債權人可向合作社查閱','可就第35、36條書類，向社提出查閱並核對社員或債權身分，例如章程、社員名簿、社員大會紀錄及法定財務書表。第37條沒有把送件或收到回函列為前提，不必為了申請查閱而等回函；查閱範圍、時間及場所可先向社確認。'],
 ['查閱不是把私人資料公開','不因為能查法定文件，就能要求任何薪資文件或把全部社員的電話、證號、簽名等貼網路。只提供查閱所需範圍；有第三人資料先查可提供的依據和必要性。若需副本，先問是否可提供遮蔽版。']
 ];
 if(bulkVoucherShare)steps.unshift(['群組傳送或共用連結，也不能整批交出原始憑證','法定年度書類，和收據、原始憑證、社員帳戶或簽名不是同一批資料。依法向主管機關書面報備；社員或該社債權人按第37條向社申請查閱法定書類，不能據此要求整批原始憑證下載。若有其他合法依據確實需要提供資料，核對對象、目的與必要欄位，採受控查閱或適當遮蔽的副本。不要把原件或帳戶資訊貼在這裡。']);
 if(/社員代表大會/.test(t))steps.push(['若召開的是社員代表大會','先查該社是否依法可設代表制，以及這場的權限及承認程序，再以具效力的承認日核對備查；不只憑會議名稱判定。']);
 const onlyAccess=follow&&!filing&&!plainBulkFiling;
 if(onlyAccess)steps.splice(0,2);
 const shares=/退股|退社股金|出社股金|退出.{0,6}股金|返還股金|股金.{0,4}結算/.test(t);
 if(shares)steps.push(['退股另外算','合作社法第30條：出社社員依章程請求退還一部或全部股金；股金一般按營業年度終了時的財產計算，章程另定則依章程。這不是年度財報備查一個月，也不是用縣府回函當退股起算日。']);
 return {direct:true,category:'一般合作社｜財報備查與查閱',title:onlyAccess?'向合作社查法定紀錄，不能因此公開別人的資料':'財報由合作社報備；社員或債權人可另外申請查閱',bulkVoucherDisclosure:bulkVoucherShare,summary:onlyAccess?'只想看法定會議紀錄或章程，社員或該社債權人可先向合作社約查；查閱並不等於可以要求公開所有社員的個資。':(bulkVoucherShare?'不要開放所有社員下載含帳戶、簽名或其他個資的原始憑證，也不要整批發到群組。'+(cooperatorClosingDecision(t)==='pending'?'既然社員大會尚未承認，備查期限還沒起算，不要當作已通過的決算送件。':''):'')+'一般合作社在社員大會承認年度財務書類後一個月內，由合作社書面報主管機關備查。社員和該社債權人可另向社查閱法定書類，不用等主管機關回函。',steps,refs:[coopArticle('合作社法第35條：章程及會務書類',35),coopArticle('合作社法第36條：年度書表和時限',36),coopArticle('合作社法第37條：社員及債權人查閱',37),...(shares?[coopArticle('合作社法第30條：出社股金',30)]:[]),{title:'個人資料保護法第5條：必要範圍',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno=5'},...(bulkVoucherShare?[{title:'個人資料保護法第20條：非公務機關的個資利用',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno=20'}]:[])],actions:[{label:'聯絡承辦',view:'contact',sub:''}],coopClosingContext:{scope:'annual-reading'},questionState:{focus:'cross-coop-finance-access'}};
}
function coopClosingFormContrast(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const t=raw.replace(/(?:不是|並非|不問|不談)(?:要問|只問|的是)?(?:一般|普通)?(?:協會|社會團體|合作社)(?:啦|喔)?(?=[,;。!?]|$)/g,'');
 if(!t||t.length>460||!/合作社/.test(t)||/信用合作社|信合社|農會|漁會|工商團體|公會|個資|銀行帳號|原始憑證|身分證/.test(t))return null;
 if(/(?:一般協會|社會團體).{0,12}(?:跟|和|與|及).{0,6}合作社|合作社.{0,12}(?:跟|和|與|及).{0,6}(?:一般協會|社會團體).{0,15}(?:兩個|各自|分開|兩邊|各用|都)/.test(t))return null;
 const closing=/年度|去年|上年度|年底|年終|決算|收支餘絀|交.{0,6}帳|財務書類|會計報告|會計附件/.test(t);
 const form=/附件[一二12]|附件嗎|協會.{0,8}(?:簡表|表格|樣式|表.{0,4}套)|(?:年度帳|財報|決算|財務書類).{0,8}(?:哪一式|哪個表|哪種表|什麼格式|(?:附件)?(?:該)?(?:用|選|拿)哪(?:一)?份)/.test(t);
 if(!closing||!form)return null;
 const access=/能不能查章程|(?:社員|債權人).{0,10}(?:查閱|看|查).{0,5}章程/.test(t);
 const pending=/(?:尚未|還沒|沒有|未)(?:正式|依法)?(?:承認|通過)(?:決算|財務書類)?/.test(t);
 const done=!pending&&/(?:大會|代表大會)(?:已經?|正式|依法|已正式)(?:正式|依法)?(?:承認|通過)/.test(t);
 return {direct:true,category:'普通合作社｜年度財務書類',title:'普通合作社不套用一般協會的決算附件',
 summary:'不用套用《社會團體財務處理辦法》的附件一或附件二，也不是用協會的三百萬元門檻選表。普通合作社依《合作社法》第36條辦理年度財務書類。',
 steps:[['年度要準備的書類','理事會於年度終了時製作業務報告書、資產負債表、收支餘絀表、財產目錄及結餘分配或短絀分擔案；若要下載表格，請使用主管機關提供的合作社表單。'],['監事審核、大會與備查','例行社員大會至少在開會十日前送監事會審核，再提社員大會；召集臨時社員大會不受前述十日限制。'+(pending?'題述社員大會尚未承認，備查期限還未起算。':done?'既已依法承認，請自承認後一個月內以書面報主管機關備查。':'社員大會承認後一個月內，以書面報主管機關備查。')],
 ...(access?[['社員另可查閱章程','社員及該合作社債權人可向社查閱法定書類，包括章程；不是要求公開所有個資。']]:[])],
 refs:[coopArticle('合作社法第36條：年度書類、監事審核及備查',36),ref('合作社財務報表及經費處理準則','D0050114'),...(access?[coopArticle('合作社法第35條：章程及會務書類',35),coopArticle('合作社法第37條：社員及債權人查閱',37)]:[])],
 questionState:{focus:'coop-closing-form-contrast',domain:'annual-finance-filing'}};
}
function socialClosingForms(q,prior){
 let raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 // A correction can name the same revenue twice; use only the explicitly corrected amount.
 const reorderedCorrection=/^決算不是超過三百萬/.test(raw);
 const namedSocial=/(?:一般|普通)(?:協會|社會團體)|我們協會|本協會/.test(raw);
 if(namedSocial&&/(?:只問|改問|更正|改一下|現在(?:只)?問|(?:不是|並非)(?:普通)?合作社[,;。](?:而)?是)/.test(raw)){
  raw=raw.replace(/^(?:(?:更正|改問)[,;。]?)?(?:不是|並非)(?:普通)?合作社(?:啦|喔)?[,;。](?:而)?是(?=(?:一般|普通)(?:協會|社會團體))/,'');
  raw=raw.replace(/(?:不是|並非|不問)(?:普通)?合作社(?:啦|喔)?(?=[,;。!?]|$)/g,'');
 }
 if(/協會/.test(raw)&&/權責|應收應付都算/.test(raw)){
  raw=raw.replace(/^(?:不是|不問)(?:銀行|存摺|帳戶)[^,;。]{0,17}[,;。]/,'')
    .replace(/(?:帳上)?決算(?=正正[0-9一二兩三四五六七八九十百千])/g,'決算總收入')
    .replace(/決算總收入正正/g,'決算總收入正好')
    .replace(/決算[,;。]?(?:按|依)?權責認列收入(?:合計|共)/g,'決算總收入合計');
 }
 if(namedSocial){
  // Normalize only complete, explicitly scoped amounts. A colloquial receipt is
  // an amount, not proof the accounts have been adjusted on an accrual basis.
  raw=raw.replace(/([0-9]{1,4}|[一二兩三四五六七八九十百千零〇]+)萬(?:零|〇|又)([0-9]{1,4}|[一二兩三四五六七八九十百千零〇]+)(?:塊錢?|元)?(?=[,;。!?、]|的|決算|收支|會計|報表|用|$)/g,'$1萬$2元');
  raw=raw.replace(/(?:去年|上年度)(?:真的|確實|實際)?收(?:到|了)(?=(?:新臺幣|新台幣|[0-9一二兩三四五六七八九十百千]))/g,'去年實收');
  raw=raw.replace(/^(?:不是預算(?:也不是支出)?|不是支出(?:也不是預算)?)[,;。](?=(?:更正[,;。]?)?.{0,24}決算(?:總收入|實收|收入))/,'');
 }
 if(namedSocial)raw=raw.replace(/(?:不是|並非)(?:商業同業公會|商業公會)(?=[,;。!?]|$)/g,'').replace(/(?:年度)?決算(?:全年|全年度)總收入/g,'年度決算總收入');
 // Normalize only known, expressly accrued social-association totals.
 if(namedSocial){
  raw=raw.replace(/(?:按|依|用)?權責(?:發生制)?(?:認列|調整)(?:後)?(?:的)?(?:年度)?(?:決算)?(?:總)?收入(?=(?:是|為|正好|剛好|合計|共|新臺幣|新台幣|[0-9一二兩三四五六七八九十百千]))/g,'決算總收入');
  raw=raw.replace(/去年用權責算完(?:進帳|收入)(?:一共|共)([一二兩三四五六七八九十百千]+萬)整(?=[,;。!?]|$)/g,'決算總收入正好$1元整');
  raw=raw.replace(/([一二兩三四五六七八九十百千0-9]+萬元整)是我們(?:的)?一般協會年底權責調整後的收入/g,'一般協會決算總收入$1');
 }
 // In a 萬 + yuan amount, an oral 零 followed by Arabic digits is just a connector.
 raw=raw.replace(/(萬)[零〇](?=[0-9]{1,4}元(?![0-9年月萬]))/g,'$1');
 // Explicitly paired plain-Taiwanese boundary wording. Do not infer a comparison from an isolated 多一塊.
 if(namedSocial){
  const budgetAtLimit=/(?:原本編的預算|年度預算|年初預算|預算)(?:則是|剛好|正好|恰好|為|是)?(?:三百萬|300萬|3,000,000元|3000000元)(?:元)?(?=[,;。]|$)/.test(raw);
  if(budgetAtLimit&&!/多(?:於|過)去年|比去年多|比前(?:一)?年多|比銀行多|是跟去年比|不是跟預算比|銀行.{0,8}(?:入帳|實收|進帳)/.test(raw)){
   raw=raw.replace(/([,;。])(?:年底|年終)(?:結帳|算帳|決算)(?:的)?(?:總)?收入(?:比(?:年度)?預算)?多(?:了)?(?:一|1)(?:塊(?:錢)?|元)(?=[,;。!?]|$)/,'$1年度決算總收入3000001元');
   raw=raw.replace(/(預算)(?:剛好|正好|恰好)(?:三百萬|300萬)(?:元)?(?=[,;。]|$)/g,'$1是300萬元');
  }
 }
 const numeral='(?:[0-9,]+(?:\\.[0-9]+)?|[一二兩三四五六七八九十百千零〇]+)';
 const remainder='(?:[0-9]{1,4}|[一二兩三四五六七八九十百千零〇]+)';
 const value=numeral+'(?:萬(?:'+remainder+'元|元)?|元)(?![0-9一二兩三四五六七八九十百千零〇萬元])';
 const revision=new RegExp('((?:去年|上一年度|年度|全年)?(?:實際(?:已)?(?:收到|收入|進帳)|實收|決算總收入|決算收入))(?:(?:剛才|剛剛|原本)(?:說)?)?(?:不對|錯了|不是|並非)(?:剛好|正好|恰好)?'+value+'[,;。]?(?:而)?是((?:剛好|恰好|正好)?'+value+')');
 raw=raw.replace(revision,'$1$2');
 raw=raw.replace(/(萬)(?:又|多)(?=(?:[0-9]{1,4}|[一二兩三四五六七八九十百千零〇]+)元)/g,'$1');
 if(namedSocial&&/(?:全年|年度)實收[,;。](?:不是預算[,;。])?/.test(raw))raw=raw.replace(new RegExp('((?:全年|年度)實收)[,;。](?:不是預算[,;。])?('+value+')(?=的|[,;。?!]|$)'),'$1$2');
 if(!raw||raw.length>490||/合作社|公會|工會|農會|漁會|財團法人|國際性|特殊會計年度|補助|勸募|核銷|補正|誤報|報稅|扣繳/.test(raw.replace(/(?:不是|不算|並非)(?:在問|要問|看)?(?:單筆|單看)?補助(?:額|款|金額)?(?=$|[,;。]|也不是)/g,'')))return null;
 raw=raw.replace(/(年度決算)[,;。](?:經|已按|已)?(?:權責)?調整後(?:的)?總收入/g,'$1總收入');
 // Delimit the budget clause before extracting actual income or a decision amount.
 const budgetLabel='(?:原本編的預算|年初預算|年度預算|預算)(?:的)?(?:總)?(?:收入|金額)?';
 const amountLead='(?:則是|才是|也是|就是|其實|已確認|已更正為|也正好|剛剛好|剛好|正好|恰好|為|是|合計|新臺幣|新台幣|[=：:])*';
 const budgetToken=new RegExp(budgetLabel+amountLead+'('+numeral+')(萬(?:元)?|元)('+remainder+'元)?(?:整)?(?![0-9一二兩三四五六七八九十百千零〇萬元])');
 if(namedSocial||/預算/.test(raw)&&/決算/.test(raw)){
  if(/年初估(?:三百萬|300萬)再多(?:一|1)(?:塊|元)/.test(raw)&&!/銀行|存摺|戶頭|帳戶|餘額|支出|結餘|大概|差不多/.test(raw))raw=raw.replace(/(?:到了)?年底(?=剛剛好|剛好|正好)(?:剛剛好|剛好|正好)(?:三百萬|300萬)(?:元)?(?=[,;。!?]|$)/g,'決算總收入3000000元');
  raw=raw.replace(/決算(?:也)?(?:正好|剛好)(?:3000000元|300萬元|三百萬元?)(?=[,;。!?]|$)/g,'決算總收入3000000元');
  raw=raw.replace(/(?:年初估|年初預算|預算)(?:才|是)?(?:剛好)?(?:三百萬|300萬)(?:再)?多(?:了)?(?:一|1)(?:塊(?:錢)?|元)(?=[,;。!?]|$)/g,'年度預算3000001元');
  raw=raw.replace(/(?:年度)?決算不是(?:超過|逾)三百萬[,;。](?:是)?(?:正好|剛剛好|剛好)三百萬(?=[,;。!?]|$)/g,'決算總收入3000000元');
  raw=raw.replace(/(?:實際(?:決算)?(?:總)?收入|年度決算(?:實際)?(?:總)?收入|年度決算(?:總)?收入|決算(?:實際)?(?:總)?收入)/g,'決算總收入');
 }
 raw=raw.replace(/(預算[^,;。]{1,26}[,;。])實際總收入(?=[0-9])/, '$1決算總收入');
 const knownFiscal=/(?:年度(?:決算)?總收入|決算總收入|年度決算收入|決算(?:的)?(?:實收|收入))|(?:已|完成|編完|做完).{0,8}決算.{0,8}(?:總收入|收入)/.test(raw);
 const accrued=/(?:依法(?:要|應)(?:認列|列計)|(?:已確認|確定)(?:須|應|應該)?認列|依法屬於).{0,8}(?:收入|應收)|(?:按|依)權責.{0,5}(?:調整|認列)|應收應付都算/.test(raw);
 const bankOnly=/(?:銀行|戶頭|存摺|帳戶).{0,8}(?:實收|入帳|進帳|收到)/.test(raw);
 const follow=prior?.kind==='socialClosingForms'&&(reorderedCorrection||/^(?:更正|補充|那|所以|同一個|同一案|對了)/.test(raw))&&!/換題|另問|新問題|新的團體|另一個協會/.test(raw);
 if(!follow&&!namedSocial&&!(/協會|社會團體/.test(raw)&&knownFiscal&&accrued))return null;
 if(/^(?:不是|不問).{0,9}(?:協會|決算)|不(?:是|問)(?:年度|上年度|去年)(?:的)?決算|只問今年期中/.test(raw))return null;
 if(/預算/.test(raw)&&/決算/.test(raw)){
  raw=raw.replace(/(?:[，,。；;]|^)(?:年度)?實際總收入(?=[0-9])/g,';決算總收入');
 }
 const formAsked=/附件幾|附件第幾|附件(?:該|要)?(?:用|選|拿)哪(?:一)?份|哪一式|決算(?:報表|表)?格式|表選哪款|選哪款表|用哪款|(?:會計報告|決算表)(?:該|要)?(?:用|選)哪/.test(raw)||(follow&&/附件.{0,8}(?:換|還是|改成|用[一二12])/.test(raw))||/表式|附件怎麼選|附件[一二12]還是[一二12]|要哪種|用哪套|拿哪張|選哪張|附件[一二12]|哪(?:一)?(?:個|份|套|張)附件|附件(?:要)?選哪|用哪(?:一)?(?:個|份)?附件|簡式|簡版|那張表|簡單那張報表|簡單版|簡單的版本|簡表|哪份表|哪張表|哪個表|表用哪(?:一)?份|用哪張表|簡化格式|比較簡單那份|比較簡單的|完整表|哪一(?:套|種|張)表|哪種表|收支決算(?:表)?.{0,6}(?:怎麼填|怎樣填|如何填)|決算(?:表)?要用/.test(raw);
 // A clearly scoped correction may omit the word 收入 after restating the old figure.
 if(follow&&/^(?:同一案)?更正/.test(raw)){
  const replacement=new RegExp('((?:不是|並非)(?:整整|剛好)?'+value+'(?:整)?[,;。]?(?:而)?是)(?:整整|剛好)?('+value+')(?=$|[,;。!?]|其餘)');
  raw=raw.replace(replacement,'$1決算總收入$2');
 }
 const incomeWords='(?:去年|上一年度|年度|全年)?(?:實際(?:已)?(?:收到|收入|進帳)|實收)|年度(?:決算)?總收入|決算總收入|決算(?:的)?(?:實收|收入)|實際總收入|(?:去年|前年度)(?:總)?收入|去年帳(?:剛剛好|剛好)?入|(?:總)?收入(?=(?:是|其實是|為|剛好|共)?[0-9一二兩三四五六七八九十百千零〇])';
 // An explicit corrected amount followed by a rejected old value is not a range.
 const clean=raw.replace(/[,;。](?:不是|並非)(?:整整?|剛好)?(?:300萬|三百萬)(?:元)?(?=[,;。!?]|$)/g,';').replace(budgetToken,';').replace(/(?:不是|並非|更正並非)(?:說|指|指的是)?(?:年度總)?收入.{0,12}(?=[，,。；;︰:]|而是)/g,'');
 const hasIncome=new RegExp(incomeWords).test(clean);
 const delayedHere=/大會.{0,10}(?:延期|延後|延到|沒辦成|沒開成)|(?:辦不成|開不成|不能如期|沒辦法開).{0,6}會員大會/.test(raw);
 const plans=/先.{0,14}(?:理事.{0,5}監事|聯席)|追認/.test(raw);
 const annual=/決算|年度.{0,4}(?:的)?帳|\d{2,3}年度.{0,3}(?:收入|的帳|決算)/.test(raw);
 if(!(formAsked&&(hasIncome||follow||annual&&/年度決算總收入|花了差不多|看結餘|不知道總收入/.test(raw))||annual&&delayedHere&&plans||annual&&hasIncome&&delayedHere))return null;
 // Approximate and comparative amounts do not establish the relevant exact figure.
 const uncertain=/(?:決算總收入|決算(?:的)?收入|實際總收入).{0,6}(?:約|大概|差不多|不到|超過|低於|以上|以下|介於)|(?:決算總收入|決算(?:的)?(?:實收|收入)|實際總收入).{0,10}(?:萬(?:元)?|元)(?:至|到|以上|以下|左右|上下)/.test(raw);
 const parseCN=(n)=>{
  const d={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
  const u={'十':10,'百':100,'千':1000};
  if(!/[十百千]/.test(n)){const str=[...n].map(c=>d[c]).join('');return str.length===n.length?Number(str):null;}
  let total=0,prev=0,last=10000;for(const c of n){if(c in d){prev=d[c];continue;}if(!u[c]||u[c]>=last)return null;total+=(prev||1)*u[c];prev=0;last=u[c];}return total+prev;
 };
 const bound=/約|大概|差不多|不到|超過|低於|介於|不記得|沒查/.test(clean.slice(Math.max(0,clean.search(new RegExp(incomeWords))),Math.max(0,clean.search(new RegExp(incomeWords)))+25));
 // Match a lower-unit remainder before accepting a 萬-only total. Never round across the form boundary.
 const exact=clean.match(new RegExp('(?:'+incomeWords+')(?:的)?(?:金額)?(?:也是|也為|也正好|也剛好|則是|是|為|有|共|其實|已確認|已更正為|剛剛好|整整|恰好|正好|剛好|剛滿|合計|為新台幣|新台幣|新臺幣|[=：:])*('+numeral+')(萬(?:(?:元))?|元)('+remainder+'元)?(?:整)?(?![0-9一二兩三四五六七八九十百千零〇萬元])'));
 const toInteger=x=>/^[0-9]/.test(x)?Number(x.replace(/,/g,'')):parseCN(x);
 const whole=exact?toInteger(exact[1]):null;
 const tail=exact?.[3]?toInteger(exact[3].slice(0,-1)):0;
 const compound=exact?.[3]&&exact[2]==='萬'&&Number.isInteger(whole)&&Number.isInteger(tail)&&tail>=0&&tail<10000;
 const amount=whole===null||(exact?.[3]&&!compound)?null:whole*(exact[2].startsWith('萬')?10000:1)+tail;
 const readIncome=uncertain||bound||!Number.isSafeInteger(amount)||amount<0?null:amount;
 const budgetMatch=raw.match(budgetToken);
 const budgetWhole=budgetMatch?toInteger(budgetMatch[1]):null;
 const budgetTail=budgetMatch?.[3]?toInteger(budgetMatch[3].slice(0,-1)):0;
 const budgetValue=budgetWhole===null||(budgetMatch?.[3]&&(budgetMatch[2]!=='萬'||!Number.isInteger(budgetTail)||budgetTail<0||budgetTail>=10000))?null:budgetWhole*(budgetMatch[2].startsWith('萬')?10000:1)+budgetTail;
 const budget=Number.isSafeInteger(budgetValue)&&budgetValue>=0?budgetValue:follow?prior.budget:null;
 const replacingAmount=follow&&/^(?:同一案)?更正/.test(raw)&&new RegExp(value).test(clean);
 const income=uncertain?null:readIncome??(follow&&!hasIncome&&!replacingAmount?prior.income:null);
 const yearAsk=raw.match(/(?:民國)?(\d{2,3})年(?:度)?(?:的)?(?:預算|決算|帳|總收入)/)?.[1];
 const year=yearAsk&&+yearAsk>=1?+yearAsk:follow?prior.year:null;
 const incomeText=income==null?'':income%10000===0?(income/10000)+' 萬元':income.toLocaleString('en-US')+' 元';
 const fiscalConfirmed=/(?:決算(?:的)?(?:總收入|收入|實收)|年度總收入)/.test(exact?.[0]??'')&&!/(?:沒有|沒|未|還沒)(?:算|做|編|結算)(?:出)?(?:正式|已調整)?(?:的)?(?:年度)?決算總收入/.test(raw)||follow&&!hasIncome&&prior.fiscalConfirmed===true;
 const fiscalSummary=income===null||income===undefined?'請先用已結帳、按權責發生制調整的年度決算總收入確認表式，不用銀行實收或預算金額代替。':income<=3000000?'年度決算總收入 '+incomeText+'，沒有超過 300 萬元，可以用附件二簡式決算報告表。'+(income===3000000?'剛好 300 萬元也在內。':''):'年度決算總收入 '+incomeText+'，超過 300 萬元，應用附件一完整會計報告格式，不套附件二簡式。';
 const conditionalAmount=income!=null&&!fiscalConfirmed;
 const unsettledHere=/還沒收到|還沒收|尚未收到|未收款/.test(raw)&&/達到收入認列條件|依法應認列|已確認應認列|確定應認列/.test(raw);
 const show=bankOnly&&!fiscalConfirmed?'先不要只拿銀行實收判定簡式。依法應列本年度且未重複的收入，就算尚未收到，也要納入權責調整；請用調整後的年度決算總收入，300 萬元以下可用附件二，超過用附件一。':(conditionalAmount?'如果這是按權責調整後的總收入：':'')+fiscalSummary+(unsettledHere?' 題述款項已符合當年收入認列條件，不等實收才列；請勿重複計入。':'');
 const lastCorrection=raw.split(/(?:更正|改成|其實是|前面說錯)[,:;。]*/).at(-1);
 const stateText=lastCorrection?.match(/大會|閉會|休會|表決/) ? lastCorrection : raw;
 const stillRecessed=/(?:只是|仍(?:然)?|尚在|暫時|正式)休會(?:待續)?|還在休會|(?:只是|正式)休會(?:[,;。]|$)/.test(stateText.replace(/(?:不是|並非)休會/g,''));
 const actuallyClosed=!stillRecessed&&/(?:正式|實際|確實|已經?|昨天|今天|會議|大會)(?:的)?閉會|已閉會(?:的)?(?:會議|會員大會)/.test(stateText.replace(/(?:並非|不是|尚未|還沒|沒有)(?:正式|已經?|實際)?閉會/g,''));
 const pendingHere=/未表決|沒(?:有)?(?:正式)?表決|沒(?:有)?投票|只(?:是)?報告|決算(?:沒有|還沒|沒)(?:表決)?過(?:關)?|(?:決算.{0,4}(?:未通過|否決)|(?:未|沒|沒有)通過決算)|未(?:經大會)?通過|不能當(?:作)?(?:已)?通過/.test(stateText);
 const approvedHere=!pendingHere&&/(?:會員(?:代表)?)?大會(?:已經?|正式)(?:合法)?(?:通過|表決通過)/.test(stateText);
 const pending=pendingHere||(!approvedHere&&follow&&prior.pending===true);
 const delayed=!(pending||actuallyClosed||stillRecessed)&&(delayedHere||(follow&&prior.delayed));
 const minutesAsked=/最晚多久送會議紀錄|(?:會議|大會|散會|會後).{0,5}(?:紀錄|記錄|何時送)|(?:紀錄|記錄).{0,8}(?:送|報|期限)/.test(raw);
 const refs=[social,people,ref('人民團體會務輔導辦法第12條：大會紀錄','D0020094')];
 const steps=[
  ['表式看決算總收入，與預算分開','依第3、12條，以權責發生制的年度決算總收入為準；300 萬元以下可用附件二，逾 300 萬元用附件一。'+(budget!=null?'題述預算 '+budget/10000+' 萬元，用於另外判斷帳簿／記帳憑證的簡化，不是這次決算表式的判斷分母。':'年度預算是第4、7條帳簿與記帳憑證的另一個判斷基準。')],
  ...(/帳簿和決算|帳簿與決算|四種表|四張|哪些表|哪幾種帳表|總分類[帳簿]|明細分類[帳簿]|分類帳|明細帳|總帳.{0,8}明細/.test(raw)?[['會計報告和帳簿另分開','第12條的會計報告含收支決算表、資產負債表、財產目錄、基金收支表。第4條一律應備日記簿；有財產另備財產登記簿，年度預算超過300萬元才另須備總分類帳簿與明細分類帳簿。'+(budget!=null?(budget>3000000?'本案預算超過門檻，另須備兩種帳簿。':'本案預算未超過門檻，不是僅因實收超過300萬元就必須另備兩種帳簿。'):'')]]:[]),
  ['年度收支寫哪一段',(year?'這份是民國 '+year+' 年 1 月 1 日至 12 月 31 日。':'一般曆年制以所填決算年度的 1 月 1 日至 12 月 31 日為一期。')+'不因隔年的開會日而延伸到該日。'],
  ['何時編、先由誰看','理事會於會計年度終了後三個月內編製工作報告及會計報告'+(year?'，這案是民國 '+(year+1)+' 年 3 月 31 日前。':'（一般曆年制即次年 3 月 31 日前）。')+'決算先交監事會審核，併審核結果提會員（代表）大會通過，再報主管機關備查。'+(delayed?'延期不延長原本編製期限。':'')]
 ];
 if(delayed||plans&&!pending&&!actuallyClosed&&!stillRecessed)steps.push(['會員大會來不及，先審再追認','因故未能如期召開會員（代表）大會，可先由理事會與監事會各自通過，或由理監事聯席會議通過。之後仍須提會員（代表）大會追認，追認後再辦年度報告備查。不能把理事會單獨通過或監事簽名當成正式備查。']);
 if(pending)steps.push(['決算尚未通過','已開但未表決或未通過，不能把決算列為已通過送備查；據實留存，依法再提會員（代表）大會審議。']);
 if(minutesAsked&&stillRecessed)steps.push(['尚未閉會，不從休會算','原會議如果仍在休會待續，紀錄的30日從實際閉會後才開始。']);
 else if(minutesAsked)steps.push(['大會紀錄另外算 30 日','會員（代表）大會紀錄應在真正閉會後 30 日內報主管機關備查；不是年度報告的編製期限，也不能從原訂但未開的日期先算。']);
 if(/群組|貼網|公開/.test(raw)&&/收據|憑證|個資|地址|帳號|電話/.test(raw)){
  steps.push([/收據|憑證/.test(raw)?'群組不貼含個資的原始收據':'公開資料不得包含無關個資','可先提供依法應公開或可閱覽的彙整資料，遮蔽無關的私人帳號、電話、地址或證號；監事依職權審核及向機關報送的資料不等於可貼群組。']);refs.push(ref('個人資料保護法第5、20條','I0050021'));
 }
 const summary=pending?(show+' 決算還不能列為已通過。'+(minutesAsked&&actuallyClosed?' 大會紀錄自實際閉會後30日內據實報備。':'')):delayed&&!formAsked&&income==null?'可以先按法定程序由理事會與監事會通過，之後提大會追認才正式報年度備查；三月底是理事會編製期限。':show;
 return {direct:true,category:'一般協會｜年度決算表式與備查',title:'決算表看年度決算總收入，與銀行實收分開',summary,steps,refs,annualFinanceContext:{kind:'socialClosingForms',income:bankOnly&&!fiscalConfirmed?null:income,budget,year,delayed,pending,fiscalConfirmed},questionState:{focus:'compound',domain:'annual-finance-filing'}};
}
if(typeof module==='object'&&module.exports)module.exports={route,guildClosingStage,coopClosing,coopFinanceAccess,socialClosingForms,coopClosingFormContrast};else {root.verifiedCoopClosingFormContrast=coopClosingFormContrast;root.verifiedSocialClosingForms=socialClosingForms;root.verifiedAnnualFinanceFiling=route;root.verifiedGuildClosingStage=guildClosingStage;root.verifiedCoopAnnualClosing=coopClosing;root.verifiedCoopFinanceAccess=coopFinanceAccess;}
})(typeof window==='object'?window:globalThis);

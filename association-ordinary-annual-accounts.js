(function(root){
'use strict';
const ref=(n,title,p='D0050097')=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const scopes=/(?:一般|普通|本會|我們).{0,5}(?:協會|社會團體)|協會|社會團體/;
const account=/決算|會計報告|年度帳|年度報表|年終|去年.{0,9}(?:帳|財報)|關帳|結帳|(?:編|審)(?:表|帳)/;
const process=/大會|理監事|監事會|報備|備查|縣府|補送|補報|三(?:個)?月|3(?:個)?月|截止|核備/;
const negative=/(?:不是|並非|不問)(?:工會|信用合作社|(?:商業|工業)(?:同業)?公會|合作社)(?!的會議)/g;
// Positive association identity plus a separately negated cooperative, not a comparison.
const rejectedCoop=/(?:不是|並非|不問|非屬)(?:要問|在問|問的是)?(?:普通|一般|信用)?(?:合作社|社員組織)(?=[，,。；;！？!?、]|而是|是|$)/g;
function correctedAssociationFinance(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const t=q.replace(rejectedCoop,'');
 if(t===q||/合作社|信合社|社員大會|工會|公會|基金會|財團法人/.test(t)||!/(?:一般協會|普通協會|協會|社會團體|社團法人)/.test(t)||!account.test(t)||!process.test(t))return null;
 return t;
}
function correctedCooperativeFinance(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const t=q.replace(/(?:不是|並非|不問)(?:要問|在問|問的是)?(?:一般|普通)?(?:已登記的?|有法人登記的?)?(?:協會|社團法人|社會團體)(?=[，,。；;！？!?、]|而是|是|$)/g,'');
 if(t===q||/協會|社團法人|社會團體|信用合作社|信合社|公會|工會/.test(t)||!/合作社/.test(t)||!/社員(?:代表)?大會/.test(t)||!account.test(t)||!/報備|備查|送監事|通知|何時|多久/.test(t))return null;
 return t;
}
const select=/^櫃檯確認協會決算階段:(unheld|rejected|approved)$/;
const kinds={unheld:'大會還沒開',rejected:'已開、決算沒通過',approved:'大會已通過、還沒送'};
function directPeriodAndMinutes(t,prior) {
 const clean=t.replace(/(?:不是|並非|不問|不談)(?:要)?(?:報|問|看|談)?(?:整(?:個|年)?|本|今年的?)?(?:整)?年度(?:的)?預算(?=[,、;。！？!?]|而是|只問)/g,'')
  .replace(/(?:不是|並非|不問)(?:要)?(?:問)?勸募(?=[,、;。！？!?]|$)/g,'');
 if(/理事會.{0,10}(?:紀錄|記錄)|監事會.{0,10}(?:紀錄|記錄)|理監事聯席.{0,10}(?:紀錄|記錄)|募款|勸募|(?:年度|整年|今年)預算|解散|罷免|改選|裁罰|視訊|臨時動議/.test(clean))return null;
 const annual=/(?:去年|上一年度|上年度|前一年度)(?:的)?(?:收支|決算|年度帳|會計報告|財報)|年度決算/.test(clean);
 const minutes=/(?:會議|大會)(?:的)?(?:紀錄|記錄)|(?:閉會|散會|開完)(?:後)?[^,。！？!?]{0,10}(?:紀錄|記錄)/.test(clean);
 const afterTheMeeting=/大會|會員(?:代表)?會議/.test(clean);
 const interim=/(?:今年|本年度|本年)(?:的)?[^,。！？!?；;]{0,16}(?:收支|期中|結帳|進度帳|實際支出)|期中(?:表|收支|帳)/.test(clean);
 const cutoff=interim?clean.match(/(?:今年|本年度|本年)(?:的)?(?:從)?(?:1|一)(?:月)?(?:到|至|~|-)(1[012]|[1-9]|十二|十一|十|[一二三四五六七八九])月(?:底|末)?/)?.[1]??clean.match(/(?:今年|本年度|本年)(?:的)?(?:到|至|截至|前)?(1[012]|[1-9]|十二|十一|十|[一二三四五六七八九])月(?:(?:底|末)(?=結|報|的|收支|帳|可|要|$|[,。！？!?])|(?=結帳|帳|的收支|收支))/)?.[1]:null;
 const calendar={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'十一':11,'十二':12};
 const number=cutoff?(calendar[cutoff]??Number(cutoff)):null;
 const md=number?[31,28,31,30,31,30,31,31,30,31,30,31][number-1]:null;
 const date=md?(number===2?'今年1月1日至2月底':'今年1月1日至'+number+'月'+md+'日'):null;
 const askedBack=!!prior?.directPeriod&&/^(?:那|補充|更正|如果)/.test(clean)&&/(?:紀錄|記錄|期限|先審)/.test(clean);
 const suitable=(annual&&((minutes&&afterTheMeeting)||interim))||askedBack;
 if(!suitable||/追認|不能如期|沒通過|(?:大會|決算)沒過|沒開成|漏送|已通過.*(?:沒送|未送)|(?:補送|補報)|監事(?:還沒|沒有|未)審/.test(clean))return null;
 const dateLine='期中收支要另外列，只到實際結帳日。'+(date?'如果帳已結到該月底，可列'+date+'；':'')+'沒有結帳的月份不要先填，也不能取代上年度決算。';
 const steps=[];
 if(annual&&interim)steps.push(['兩份表各填哪段','上年度決算列該年度1月1日至12月31日，不跟著大會日期切帳。'+dateLine]);
 if(annual||/監事先審|決算先/.test(clean))steps.push(['決算先給誰','年度報告由理事會在年度終了後三個月內編製。決算先送監事會審核，連同審核結果提會員（代表）大會通過，再報主管機關備查。']);
 const includeMinutes=minutes&&afterTheMeeting||askedBack&&/(?:紀錄|記錄|期限)/.test(clean);
 if(includeMinutes)steps.push(['大會紀錄的報備期限','會員（代表）大會的會議紀錄，要在閉會後30日內報主管機關備查。這是大會紀錄的期限，不是報表的收支期間，也不是一律月底或三月底送件。']);
 return {direct:true,category:'一般協會｜收支報表與大會紀錄',title:'報表日期、決算審核和會議紀錄分開',summary:annual&&interim?'上年度決算和今年期中收支分開列。'+(includeMinutes?'大會紀錄另外在閉會後30日內報備。':'不用把今年的數字併進上年度。'):(!annual&&includeMinutes?'大會紀錄在閉會後30日內報備。':'決算先給監事會審，再提大會。'+(includeMinutes?'大會紀錄在閉會後30日內報備。':'')),steps,
 refs:[ref(10,'社會團體財務處理辦法第10條：會計年度'),ref(11,'社會團體財務處理辦法第11條：編造及備查'),ref(34,'人民團體法第34條：監事審核與大會','D0050091'),...(includeMinutes?[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094')]:[])],
 annualAccountsContext:{raw:t,stage:'unknown',directPeriod:true},questionState:{focus:'compound'}};
}
function annualOrInterimTerms(t){
 const annual=/(?:去年|上一年度|上年度|前一年度|前一年)(?:的)?(?:收支|決算|年度帳|會計報告|財報|帳|那(?:一)?欄)|年度收支(?:的)?涵蓋期間/.test(t);
 const current=t.match(/(?:今年|本年度|本年)(?:的|已經完成結帳的)?(?:從)?(?:一|1)(?:月)?(?:至|到|~|-)(1[012]|[1-9]|十二|十一|十|[一二三四五六七八九])(?:個)?月份?(?:底|末)?/)??t.match(/(?:今年|本年度|本年)(?:的)?(?:頭|前)(1[012]|[1-9]|十二|十一|十|[一二三四五六七八九])個月/);
 // A resident can ask whether current months belong to last year's totals
 // without ever saying "期中" or "涵蓋期間".
 const inclusion=/(?:算進(?:去|來)?|算入|算在裡面|加進(?:去|來)?|加到去年|併(?:到|進|入)|一起(?:算|填|列)|一起放|包含|包括)/.test(t);
 const reverse=current&&t.indexOf(current[0])<t.search(/去年|上一年度|上年度|前一年度|前一年/);
 const relation=reverse||/(?:要把|把|要不要|需不需要|是不是|也要|要不要把|可以|是否|該不該|不用|不必|不能|應該|包不包括|就要)/.test(t);
 const mergeAsk=annual&&current&&inclusion&&relation&&!/應收|應付|權責|跨年(?:收|付)|款項|收入.{0,9}(?:收|到帳)|發票|憑證|核銷|補助|基金會|月報|季度|半年度/.test(t);
 const interim=!!current&&(/收支|期中|結帳|已結|已對完|帳/.test(t)||mergeAsk);
 const askPeriod=/可(?:以|否).{0,5}(?:另列|另做)|還能.{0,5}(?:另列|另做)|另外列|另(?:列|做)行不行|從何日|從哪|做到哪|到哪(?:天|一[日期天])|到哪一天|两个期間|兩個期間|涵蓋期間|決算是到|另表|不問.{0,8}送件/.test(t);
 if(!annual||!interim||(!askPeriod&&!mergeAsk)||(!/大會|期中|會議(?:紀錄|記錄)|年度收支(?:的)?涵蓋期間/.test(t)&&!mergeAsk))return null;
 if(/工會|合作社|公會|代表制|(?:未|沒|不曾)結帳|多個年度|跨年度設立|非曆年|核銷|補助|清算|罷免|財產處分|改選|查帳|調帳|年費|會計師|追認|不能如期|沒通過|(?:大會|決算)沒過|沒開成|漏送|已通過.*(?:沒送|未送)|(?:補送|補報)|監事(?:還沒|沒有|未)審|(?:要|可否|能否).{0,6}(?:把|當作|視為).{0,9}(?:已通過|已送)/.test(t))return null;
 const months={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'十一':11,'十二':12};
 const m=months[current[1]]??Number(current[1]);
 const endings=[31,28,31,30,31,30,31,31,30,31,30,31];
 const date=m===2?'2月底':m+'月'+endings[m-1]+'日';
 const mins=/紀錄|記錄/.test(t)&&/大會|會議/.test(t)&&!/理監事聯席|理事會.{0,8}紀錄|監事會.{0,8}紀錄/.test(t);
 return {direct:true,category:'一般協會｜年度與期中收支',title:'去年決算與今年已結帳的收支，分兩張表',summary:(mergeAsk?'不用把今年這幾個月併進去。':'')+'上年度決算列1月1日至12月31日。今年期中另外列；若帳已結到'+date+'，可列今年1月1日至'+date+'，不併入去年決算。'+(mins?'會員大會紀錄另於實際閉會後30日內報備。':''),
  steps:[['正式年度決算與期中報告不互相替代','理事會於會計年度終了後三個月內編上年度工作及會計報告，決算先送監事會審核，經會員（代表）大會通過後報原主管機關備查。三個月是編製，不是所有資料統一送件。'],...(mins?[['會議紀錄與兩份報表分開','會員（代表）大會紀錄應於該場實際閉會後30日內報主管機關備查，按實況記載決議。']]:[])],
  refs:[ref(10,'社會團體財務處理辦法第10條：會計年度'),ref(11,'社會團體財務處理辦法第11條：編造及備查'),ref(34,'人民團體法第34條：監事審核與大會','D0050091'),...(mins?[ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094')]:[])],
  annualAccountsContext:{raw:t,stage:'unknown',directPeriod:true},questionState:{focus:'compound'}};
}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,''); if(!raw||raw.length>350)return null;
 try{const vr=typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer(raw,{}):null;if(vr&&vr.questionState&&vr.questionState.focus==='cross-1202r47')return null;}catch(e){} /* 交叉巡檢第47輪：決議違反章程撤銷、決算未經監事會審核直接送大會，讓給已核對的直接答案 */
 const choice=raw.match(select)?.[1]; if(choice&&!prior?.raw)return null;
 if(choice)return route(prior.raw,null,choice);
 const forced=arguments[2];
 const assertion=correctedAssociationFinance(raw);
 const t=assertion||raw.replace(negative,'');
 if(/(?:不是|並非|不問)(?:一般|普通)?(?:協會|社會團體)|合作社|工會|公會|工商團體|家長會|農會|漁會|基金會|財團法人|社區發展協會|補助|核銷|清算|會計師簽證|籌備會|剛成立|新成立|首次|第一次|財產處分|帳冊遺失|監事會.*自己送|獎金|紅利|分紅|酬勞|薪水|薪資|發給理監事|發錢給/.test(t))return null; /* 第301輪：「決算有結餘可以發年終獎金給理監事嗎」問的是理監事無給職，不是決算程序 */
 const follow=!!prior&&!/^(?:重問|另問|另案|新題|換題|換一題|換個問題)/.test(t)&&/^(?:那|如果|更正|補充|後來|再問|其實|不是)/.test(t)&&process.test(t);
 if(!forced&&(follow||scopes.test(t))){const exact=annualOrInterimTerms(t);if(exact)return exact;}
 if(!follow&&!forced&&!((assertion||scopes.test(t))&&account.test(t)&&process.test(t)))return null;
 const standalone=directPeriodAndMinutes(t,follow?prior:null);
 if(standalone&&!forced)return standalone;
 const clean=t.replace(/(?:不是|並非)(?:大會)?還沒開(?:大會)?/g,'');
 const ambiguous=/不知道|不清楚|還沒確認|不確定/.test(clean)&&/有沒有|是否|還是|大會/.test(clean);
 const rejection=/(?:沒有|沒|未|不)(?:正式)?通過|沒有表決|沒表決|否決|表決沒過|(?:大會|決算)(?:沒|未)過/.test(clean);
 const hasMeeting=/(?:開了|已開|確實開|已召開|後來才開|當天|表決|會上|大會(?:沒|未)過)/.test(clean);
 const laterActual=/(?:後來|今天|現在|終於|本次).{0,6}(?:已|已經|確實|正式|已依法)?(?:舉行|召開|開了|開完)(?:會員(?:代表)?大會|大會)?[^，,。；;]{0,18}(?:已|已經|正式|依法)(?:通過|承認)/.test(clean);
 const unheld=/(?:沒有|尚無|還沒有|尚未有|根本沒|還沒)(?:這(?:次|場)的?|今年的?)?(?:會員(?:代表)?大會|大會)(?!紀錄|報告|議程|通知|出席|的紀錄|的通知)|(?:大會|開會).{0,15}(?:沒辦法|來不及|還沒開|尚未(?:召)?開|還未(?:召)?開|沒法開|開不了|沒開|不能如期)|(?:沒有|沒法|無法|不能|還沒|尚未|未能|來不及).{0,5}(?:開|辦|召開).{0,5}(?:會員大會|大會)|因故未能如期/.test(clean)&&!laterActual;
 // A question containing “已經通過” is not itself evidence of an approved vote.
 const factual=clean.replace(/(?:可不可以|可否|可以|能先|能不能|能否|是否|要不要|只能|想先|當成|當作|寫成|算是|算成)(?:先|把|報|填|寫|當|作|算|記|成|為|證明|把它|是){0,8}(?:已(?:經)?(?:正式)?(?:通過|承認)|通過了|承認了)/g,'');
 const approved=!unheld&&!rejection&&/已(?:經)?(?:讓會員)?(?:正式)?(?:通過|承認)|大會.{0,18}(?:正式)?通過了|後來.{0,8}(?:通過|承認)了|(?:過了|點頭了)/.test(factual);
 const years=/三(?:個)?月|3(?:個)?月|關帳|去年|年終|年度/.test(clean);
 const challenge=/看完|看過|先審|理監事|追認|沒送|先送|先.{0,5}報|沒報|補(?:報|送)|不用.{0,4}大會/.test(clean);
 if(!follow&&!forced&&!unheld&&!approved&&!((rejection||ambiguous)&&hasMeeting)&&!challenge&&!years)return null;
 const stage=forced||(ambiguous?'unknown':approved?'approved':rejection&&hasMeeting?'rejected':unheld?'unheld':follow?prior.stage:'unknown');
 const steps=[['理事會先編、監事會再審','一般社會團體的理事會應於年度終了後三個月內編前一年度工作報告及會計報告；當年度工作計畫、收支預算是在會計年度開始前編。三個月指編製，不是一律三個月內報縣府。決算先送監事會審核，連同審核結果提會員（代表）大會。']];
 if(/(?:115|116)年|去年.{0,12}(?:到哪|到幾|哪天)|會計年度|四月底|4月底/.test(t)){
  const year=t.match(/(?:民國)?(11[56])年(?:度)?(?:整年|全年)/)?.[1];
  steps.push(['年度與期中分開','一般曆年制團體的年度決算列'+(year?'民國'+year+'年':'該年度')+'1月1日至12月31日。期中資料只列本年度實際完成結帳的期間，不拿今年4月底取代上一年度決算。']);
 }
 if(stage==='unheld'||stage==='unknown')steps.push(['確實未能如期開大會：先依法通過，後來還要追認','可先由理事會及監事會分別正式通過，或由依法成會的理監事聯席會議通過。看過、群組答覆或主席口頭說好不等於通過。事後提會員（代表）大會追認，追認後才報主管機關備查，不是只交理監事審核資料就算完成。']);
 if(stage==='rejected'||stage==='unknown')steps.push(['已開但沒有通過：不能用例外繞過結果','若大會已開，但只討論、否決或未正式表決，按實況留紀錄、補全或修正決算後依法再提大會。不能把理監事先審、向會員公告或主管機關收件當作已通過。']);
 if(stage==='approved'||stage==='unknown')steps.push(['已通過而漏送：先核原決議再補送','若原大會確實合法通過、文件可查，據實用原決議和書表向原立案主管機關補送，不因漏送就必須重開，不倒填日期；決算內容若有實質變動或決議有爭議，另循審核及大會程序。']);
 const minutesOwn=/(?:會議|大會)(?:的)?(?:紀錄|記錄)/.test(t)&&/會員(?:代表)?大會/.test(t)&&!/理事會.{0,6}(?:紀錄|記錄)|監事會.{0,6}(?:紀錄|記錄)|聯席會.{0,6}(?:紀錄|記錄)/.test(t);
 if(minutesOwn)steps.push(['大會紀錄另有期限','實際開完的會員（代表）大會紀錄，應在閉會後30日內報主管機關備查。不把這個期限當決算通過時點或尚未開會的起算。']);
 if(/查核|資料|調帳|憑證/.test(t))steps.push(['監事查核不是備查或公開','監事會定期查核財務，必要時可開臨時監事會。會員可依法查閱會議紀錄；請依章程、必要範圍及適用規定處理其它資料，不能把監事調閱權或縣府備查當成公開全部明細。']);
 const title=stage==='unheld'?'一般協會年度決算：大會沒如期開，先審再追認與備查':stage==='rejected'?'一般協會年度決算：已開不通過，不能當成大會沒開':stage==='approved'?'一般協會年度決算：已通過而未送，按原決議補報備查':'一般協會年度決算：三個月是編表，先分大會狀況';
 const summary=stage==='unheld'?'不能只靠理監事看過就報決算。一般協會的三個月是理事會編前一年度報告的期限；確實未能如期開會，可先完成兩會正式通過，之後由大會追認再報備。':stage==='rejected'?'已開大會但決算沒通過，不能把理監事先審當成大會通過，也不能直接按已通過送備查。先據實記錄，再修正並提大會。':stage==='approved'?'大會已合法通過但漏送，原決議與文件無誤時先據實補報備查，不必只為漏送就重開大會。':'先確定的是：三個月是理事會編表期限，不是一般協會一律三個月內送件。還要分大會沒開、開了沒過，或通過但還沒送。';
 const pick=stage==='unknown'&&!forced;
 return {direct:true,category:'一般社會團體｜年度決算與備查',title,summary,steps,refs:[ref(11,'社會團體財務處理辦法第11條：編造、大會及備查'),ref(34,'人民團體法第34條：監事審核與大會','D0050091'),ref(22,'社會團體財務處理辦法第22條：監事查核'),ref(10,'社會團體財務處理辦法第10條：會計年度'),...(minutesOwn?[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094')]:[])],
  annualAccountsContext:{raw,stage},questionState:{focus:'compound'},...(pick?{choiceHeading:'目前會員（代表）大會是哪一種情況？',choices:Object.entries(kinds).map(([k,label])=>({label,question:'櫃檯確認協會決算階段:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.correctedAssociationFinance=correctedAssociationFinance;module.exports.correctedCooperativeFinance=correctedCooperativeFinance;}else {root.verifiedOrdinaryAnnualAccounts=route;root.correctedAssociationFinance=correctedAssociationFinance;root.correctedCooperativeFinance=correctedCooperativeFinance;}
})(typeof window==='object'?window:globalThis);

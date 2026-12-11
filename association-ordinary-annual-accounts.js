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
// A reported calendar period, a drafting deadline, and a meeting filing
// clock are separate facts even when the resident asks them in one sentence.
function ordinaryFiscalClocks(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>520)return null;
 const t=raw.replace(/(?:不是|並非|不用比較|不問)(?:要問|在問|問|要填|填)?(?:普通|一般|信用)?(?:合作社|商業同業公會|工會|今年(?:的)?預算)(?=$|[,、;。?!]|而是|是)/g,'');
 if(!/(?:一般|普通)協會|一般社會團體/.test(t)||/合作社|信合社|公會|工會|基金會|家長會|國稅|非曆年|不是曆年|並非曆年|特殊會計年度|權責|應收|應付|選舉|罷免|清算|個資|陳情|核銷補助|年中成立|設立當年/.test(t))return null;
 const annual=/(?:去年|上一年度|上年度|前一年度|前一年)(?:的|那本|那份)?(?:年終)?(?:收支(?:報表|決算)?|決算|帳|財報|會計報告)|年度(?:收支)?決算/.test(t);
 if(!annual)return null;
 const period=/從(?:哪|幾)|到(?:哪|幾)|涵蓋期間|填.{0,6}(?:哪段|幾月)|填(?:去|今)年|做到.{0,5}(?:哪|幾)|(?:(?:1|一)月.{0,6}(?:12|十二)月)|(?:切帳|往後算月份)/.test(t);
 const drafting=/(?:哪|幾|何|最晚|多久|什麼時候|幾時).{0,12}(?:編|做好|完成)|(?:編|做好).{0,12}(?:哪|幾|何|最晚|多久|什麼時候)|理事會.{0,8}(?:幾月|最晚)/.test(t);
 const record=/(?:會議|大會|閉會後)?(?:紀錄|記錄)|議事錄/.test(t);
 const budget=/(?:今年|本年|當年|當年度|本年度)(?:的|收支){0,2}預算|收支預算|預算.{0,10}(?:同場|一起|代替)/.test(t);
 const after=/(?:會員(?:代表)?大會|大會)[^,;。?!]{0,18}(?:已開完|已於[^,;。?!]{0,12}開完|已經(?:依法)?開完|確實閉會|已召開|開完了|開完)[^。?!]{0,42}(?:已|也|並|且|正式|大會)(?:經|有|正式|已經|確實)?(?:通過|表決承認)(?:了|去年|上年度|年度|決算)|(?:會員(?:代表)?大會|大會)(?:早已|已經|已|確實|正式)(?:表決)?通過(?:了|去年|上年度|年度|決算)/.test(t)&&!/沒通過|未通過|沒有通過|還沒通過|不是(?:已經|已)通過|尚未召開|沒開完/.test(t);
 const exactDiscussion=record&&budget&&after&&/何時|幾天|期限|多久|(?:同場|一起)提/.test(t);
 const separatedCosts=/今年(?:的)?(?:實際)?支出|今年(?:的)?(?:實收支|收支帳)|今年.{0,10}才(?:核銷|支出)/.test(t);
 const explicitCompare=exactDiscussion||period&&(drafting||separatedCosts)&&!/尚未如期|不能如期|還沒開成|追認|要改期|取消會議|未送監事/.test(t);
 if(!explicitCompare)return null;
 const steps=[['先把報表期間、編製期限分開','正式年度收支決算填上一會計年度的1月1日至12月31日，不因會員大會改在今年某月召開而延長。理事會在該會計年度終了後三個月內編上年度工作報告和會計報告，曆年制通常是次年3月31日前。這是編製期限，不是一律要三月底送件。']];
 if(separatedCosts)steps.push(['今年的支出分開記','確實屬今年的支出不要塞進去年決算。若其實是去年發生、今年才付款或補核銷，應另核原憑證和適用會計處理，不僅看付款日。']);
 if(exactDiscussion){
  steps.push(['上年度決算與今年預算可以同場提，但不能互代','協會年度決算應先送監事會審核；上年度工作及會計報告可連同當年度工作計畫、收支預算提會員（代表）大會，書表、年度、議案與表決結果要分開。大會已正式通過的書表依程序報原主管機關備查，若漏送可照原決議據實補送，不能倒填。']);
  steps.push(['另算實際閉會後30日的期限','會員（代表）大會的會議紀錄應在實際閉會後30日內報主管機關備查，不從決算編成日、監事簽名或會議紀錄寫完才開始。這不是年度決算統一的30日送件期限。']);
 }else steps.push(['決算經監事會審核，再提大會','連同監事會審核結果提會員（代表）大會通過後，向原主管機關備查。若另外問今年期中收支，可另表列到確實已結帳日，不代替去年決算。']);
 return {direct:true,category:'一般協會｜年度報表與送件',title:'年度決算、當年預算與會議紀錄各自處理',
  summary:exactDiscussion?'可以同一場提去年的決算和今年的預算，但不能互相代替。決算通過後報備；大會紀錄另自實際閉會後30日內送。':'去年的決算只填該年度1月1日至12月31日。理事會通常次年3月31日前編好，不用等開會，也不延長到今年開會的月份。',steps,
  refs:[ref(10,'社會團體財務處理辦法第10條：會計年度'),ref(11,'社會團體財務處理辦法第11條：預決算、編造與備查'),ref(34,'人民團體法第34條：先送監事會審核','D0050091'),...(exactDiscussion?[ref(12,'人民團體會務輔導辦法第12條：會員大會紀錄','D0020094')]:[])],
  annualAccountsContext:{raw,stage:after?'approved':'unknown',directPeriod:true},questionState:{focus:'compound'}};
}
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
// Recognize who approved which step; “passed” is not itself a membership vote.
function jointRatification(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 // Cooperative branch only for an explicitly unacknowledged settlement and a filing comparison.
 if(/普通合作社|一般合作社/.test(raw)&&!/信用合作社|信合社|保險合作社|合作社聯合社/.test(raw)&&/決算|年度書類/.test(raw)&&
    /社員(?:代表)?大會(?:.{0,8}?)(?:尚未|暫時還沒|未|還沒|沒有|沒)(?:正式)?(?:承認|通過)/.test(raw)&&/聯席/.test(raw)&&/先(?:報|寄|送)|報備|備查|一樣.{0,5}(?:可以|可否|能否)報/.test(raw)){
  return {direct:true,category:'普通合作社｜年度決算與備查',title:'監事簽名不等於社員大會承認',summary:'不能先以已承認的年度決算報備。普通合作社不照一般協會的聯席先行程序；社員大會正式承認後，一個月內向該管主管機關書面報備，不從監事簽名日算。',
   steps:[['把審核與報備分開','理事會編年度書類，先由監事會審核，再提社員大會。就算召集臨時社員大會有十日前送審的法定例外，也不等於免除社員大會承認。']],
   refs:[ref(36,'合作社法第36條：年度書類審核及承認後報備','D0050112')],questionState:{focus:'compound'}};
 }
 const t=correctedAssociationFinance(raw)||raw;
 const follow=!!prior&&!/^(?:另問|另案|換題|新題|換個問題|重新問)/.test(t)&&/^(?:補充|更正|後來|再問|那|不是)/.test(t);
 const joint=/(?:理事(?:與|跟|和)監事|理監事).{0,8}(?:聯席|一起|坐一起|開在一起)|(?:理監事)?聯席(?:會議|會)?/.test(t);
 const relates=(joint&&(account.test(t)||/追認|理監事.*通過|大會.{0,14}(?:沒開成|沒辦成|還沒開).{0,14}理監事.{0,14}(?:點頭|通過)/.test(t)))||follow&&prior.jointRatification;
 if(!relates||t.length>345||!scopes.test(t)&&!follow||/合作社|社員|公會|工會|基金會|財團法人|家長會|農會|漁會|補助|核銷|解散|選舉|改選|罷免/.test(t))return null;
 const text=t.replace(/(?:可不可以|要不要|需不需要|是不是|是否)(?:要|仍須|先)?(?:由|讓|給)?(?:會員(?:代表)?大會|大會)?(?:正式)?追認(?=$|[,。，;；?？!！、])/g,'');
 const unratified=/(?:大會|會員)(?:.{0,11}?)(?:未|尚沒|還沒有|還沒|尚未|沒有|還未|沒)(?:正式)?(?:追認|通過|召開|開成|開)|(?:大會|會員大會)不是(?:已經|已|有)?(?:合法|正式)?(?:通過|追認)|不是(?:一般協會)?(?:會員(?:代表)?大會|大會)?(?:已經|已)(?:合法|正式)?(?:通過|追認)|(?:只|僅)(?:有|是)?(?:理監事)?聯席.{0,10}(?:通過|點頭)|(?:大會|會員大會)(?:延期|流會|沒如期開|沒辦成)|(?:沒有|還沒|尚未)追認/.test(text);
 const approved=/(?:會員(?:代表)?大會|大會)(?:後來|確實|正式|都|也|亦|再){0,4}(?:已經|已|有|確實|業經)(?:經|由|後來|正式|確實|已經|已){0,4}追認|(?:會員(?:代表)?大會|大會)(?:後來|正式|確實){0,4}追認(?:了|通過)|(?:後來|之前|這次)(?:的)?(?:會員(?:代表)?大會|大會)(?:還是|要|可不可以|能不能|能否|是否)?(?:確實|已|已經|有){1,4}追認/.test(text);
 const soleBoard=/(?:只有|僅有|僅|只由|只有先)(?:一般協會)?理事會.{0,10}(?:通過|點頭|同意|審過)|理事會.{0,13}(?:先通過|先點頭|同意)[,，、;；。].{0,9}監事(?:會)?(?:都|還|也)?(?:沒有|還沒|沒|尚未|未)(?:開會|開|審|通過|點頭)/.test(text);
 const missingOrAsk=/先(?:報|寄|送)|(?:報備|備查).{0,7}(?:前|嗎|對嗎)|下次.{0,10}追認|追認.{0,15}(?:再|後|才)(?:報備|備查)|還要再開大會/.test(t);
 const overdue=/漏(?:送|報)|(?:忘記|沒有|沒|還未)(?:寄|報|送)|補報|補送|重開/.test(t);
 if(!unratified&&!approved&&!missingOrAsk&&!(follow&&prior.jointRatification))return null;
 let stage=unratified?'unheld':approved?'approved':soleBoard?'unheld':(follow&&prior.jointRatification?prior.stage:null);
 if(!stage&&!/(?:聯席|開在一起|坐一起).{0,14}(?:通過|過決算|點頭)/.test(t))return null;
 const steps=[
  ['編造期限不是報備期限','依社會團體財務處理辦法第11條，一般曆年制協會的理事會應於年度終了後三個月內編上年度工作報告與會計報告（通常次年3月31日前）。這不是決算或所有會議紀錄統一送件期限。'],
  ['先核對聯席會議的正式決議','會員（代表）大會確實未能如期開時，可先由理事會及監事會正式通過，或由依法成會的理監事聯席會議通過；事後提會員（代表）大會追認，追認後才報主管機關備查。口頭點頭、傳閱或群組同意不能當正式大會追認。']
 ];
 if(stage==='approved'&&overdue)steps.push(['已追認、只漏送','核對原追認決議與會計書表，向原主管機關據實補送並保留當時的紀錄；不要倒填，不必只為漏送重開。若有補件函或承辦要求，再依實際內容補資料。']);
 if(/紀錄|記錄|議事錄|多久|限期|三十[日天]|30[日天]/.test(t))steps.push(['把兩場會議紀錄分開','一般協會理監事聯席會議紀錄原則自行留存，依法另須核辦的才送；會員（代表）大會紀錄從該場實際閉會起，30日內報主管機關備查。這個30日是大會紀錄期限，不把聯席的時間當成年度決算備查的起點。']);
 const summary=stage==='approved'?'你已說明會員（代表）大會確實追認。若只是漏送，據實補送原決議和書表，不必只為漏送而重開。':soleBoard?'只有理事會通過，不能當作理事會及監事會都通過，也不是聯席決議。先完成監事會審核；若因故未能如期開大會，要由兩會依法通過或由正式聯席會議通過，再提會員（代表）大會追認，追認後才報備。':'理監事聯席會議通過不等於會員大會追認，不能先當成已追認的年度決算報備。先把追認案列進會員（代表）大會議程，正式追認後再送主管機關備查。';
 return {direct:true,category:'一般協會｜年度決算與追認',title:stage==='approved'?'已追認後漏送，不當成尚未追認':soleBoard?'理事會單獨通過，尚未完成程序':'聯席先通過，仍須大會追認',summary,steps,refs:[ref(11,'社會團體財務處理辦法第11條：先行審議、大會追認及備查'),ref(12,'人民團體會務輔導辦法第12條：會議紀錄','D0020094')],annualAccountsContext:{raw,stage:stage||'unheld',jointRatification:true},questionState:{focus:'compound'}};
}
// A claim of a change in the law is not a request to change the meeting date.
// Resolve a narrow 15/30-day conflict about member assembly minutes before generic guild prompts.
function conflictingAssemblyMinuteDays(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const d15=/(?:15|十五)[天日]/,d30=/(?:30|三十)[天日]/;
 if(q.length>290||!d15.test(q)||!d30.test(q)||!/(?:會員(?:\(?代表\)?)?大會|大會).{0,5}(?:紀錄|記錄|議事錄)|會議(?:紀錄|記錄)|(?:會員(?:代表)?大會).{0,70}(?:分給|分送)(?:哪|誰)/.test(q))return null;
 if(!/閉會|散會|會後|開完|開過|開了|結束/.test(q)||!/現行|到底|究竟|哪(?:一)?個|哪(?:一)?說|幾[天日]|怎麼算|別套|並非|不是|兩(?:邊|種)|才(?:對|正確)/.test(q))return null;
 // Dates for notice or a separate legal issue need their own calculation.
 if(/通知|會前|理事會|監事會|聯席|補選|改選|選舉|罷免|決算|預算|補助|個資|工業|職業|合作社|信合社|工會|農會|漁會|基金會|社區發展協會|已報過|補件|工作日|最後一天|處分|未開|還沒開|沒開成/.test(q))return null;
 const name='(?:一般|普通)協會|一般社會團體|(?:商業(?:同業)?|同業)公會';
 const clean=q.replace(new RegExp('(?:不是|並非|不問|不談|不套|不要套)(?:在問|屬於|用|拿)?(?:'+name+')(?=$|[,。;、?!:])','g'),'');
 const regular=/(?:一般|普通)協會|一般社會團體/.test(clean);
 const commercial=/商業(?:同業)?公會/.test(clean);
 if(!regular&&!commercial||regular&&commercial&&!/兩(?:種|邊|個團體)|分別|各自/.test(clean))return null;
 if(/不是|並非|不問/.test(clean)&&new RegExp('(?:不是|並非|不問).{0,5}(?:'+name+')').test(clean))return null;
 const a='一般協會：會員（代表）大會紀錄在實際閉會後30日內報主管機關備查；團體仍須留存並提供會員（代表）查閱。';
 const b='商業同業公會：會員大會紀錄在實際會議結束後15日內分送各會員，並報團體主管機關及目的事業主管機關備查。';
 return {direct:true,guarded:true,category:'會議紀錄｜現行期限',title:regular&&commercial?'兩種團體的期限分開算':regular?'一般協會的大會紀錄是閉會後30日':'商業同業公會的大會紀錄是會後15日',
  summary:[...(regular?[a]:[]),...(commercial?[b]:[])].join(' '),
  steps:[['從實際會議結束起算','不要從主席補簽、文件整理完成，或會前通知的日期起算。兩個數字可能來自不同團體或會議，先對現行條文，不直接套講義或轉述。']],
  refs:[...(regular?[ref(12,'人民團體會務輔導辦法第12條：大會紀錄與備查','D0020094')]:[]),...(commercial?[ref(25,'商業團體法施行細則第25條：會議紀錄','D0050101')]:[])],
  questionState:{focus:'compound'}};
}
function minuteRuleStatus(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const version=/草案|修法|新規|舊規|新規定|舊規定|新版|公告|已生效|新法|舊法|聽說.{0,25}(?:改成|延長|縮短)|有人(?:說|稱).{0,27}(?:改成|延長|縮短)/.test(t);
 if(!version||t.length>245||!/(?:會議|大會|理事會|監事會)(?:的)?(?:紀錄|記錄)|議事錄/.test(t)||!/期限|日|天|多久|起算|從何|從哪|何時|會後|閉會/.test(t))return null;
 if(/信用合作社|合作社|工業公會|職業公會|工會|基金會|農會|漁會|選舉|罷免|章程修正|臨時動議|個資|決算表|會計報告|上年度決算|預算/.test(t))return null;
 const commercial=/商業(?:同業)?公會/.test(t);
 if(!commercial&&!/(?:一般|普通)協會|社會團體/.test(t)||!commercial&&/公會/.test(t))return null;
 const unknown=/不確定|不知道|還沒確認|沒有說|尚未確認/.test(t)&&/(?:哪種|哪一種|會議種類|會員大會還是理事會)/.test(t);
 const noAssembly=/(?:不是|不問)(?:會員(?:代表)?大會|大會)(?:的)?(?:紀錄|記錄)/.test(t);
 const board=/理事會|監事會|理監事聯席/.test(t);
 const assembly=!noAssembly&&/會員(?:代表)?大會|(?:大會)(?:的)?(?:紀錄|記錄)/.test(t);
 const current='不能把尚未生效的草案或沒有來源的轉述當成現行規定。若你手上有公告，先比對正式公布的條文、生效日和適用的團體或會議；不單看網路說法。';
 const normal='一般協會會員（代表）大會紀錄，依現行會務輔導辦法第12條，在實際閉會後30日內報原主管機關備查，不等主席簽名才起算。';
 const keep='一般協會的理事會、監事會和理監事聯席會議紀錄原則自行留存；依法須報核辦的決議另行送，不套大會的30日。';
 const summary=commercial?'商業同業公會的會員（代表）大會、理事會、監事會紀錄是各場會議後15日內分送各會員，並報團體主管機關及目的事業主管機關；不能套一般協會的30日。':unknown||!assembly&&!board?'先分會議種類。會員（代表）大會紀錄是閉會後30日內報備；理事會或監事會紀錄不是一律要在30日內送。':assembly?normal:keep;
 const steps=[['先看現行條文，不看草案數字',current]];
 if(!commercial&&assembly&&board)steps.push(['理監事會另行處理',keep]);
 if(!commercial&&((!assembly&&!board)||unknown))steps.push(['如果要確認這份紀錄','先看實際是會員（代表）大會還是理事會／監事會；如果要算日曆上的最後期限，再提供實際閉會日，不用貼紀錄或個資。']);
 return {direct:true,guarded:true,category:commercial?'商業同業公會｜會議紀錄':'一般協會｜現行會議紀錄期限',title:'草案與現行會議紀錄期限分開',summary,steps,refs:commercial?[ref(25,'商業團體法施行細則第25條：會議紀錄','D0050101')]:[ref(12,'人民團體會務輔導辦法第12條：會議紀錄與備查','D0020094')],questionState:{focus:'compound'}};
}
function distinctMinutes(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>480||/草案|修法|新規|決算|報表|章程(?:修正|修改)|改選|罷免|撤銷|改期|改地點|遷址|公佈個資|個資|簽名造假|偽造|另案補票/.test(raw))return null;
 const fresh=/^(?:另問|另案|新題|換題|換一題|換個問題)/.test(raw);
 const follow=!!prior&&!fresh&&/^(?:那|更正|補充|原來|後來|其實)/.test(raw);
 const clean=raw
  .replace(/(?:不是|並非|不問)(?:一般|普通)?(?:協會|社會團體|商業同業公會)(?=[,。;、!?]|而是|$)/g,'')
  .replace(/(?:不是|並非|不問)(?:要問|在問)?(?:會議|開會)?通知(?=[,。;、!?]|而是|$)/g,'');
 if(/信用合作社|合作社|工業會|職業工會|職業公會|社區發展協會|基金會|財團法人|家長會/.test(clean))return null;
 let commercial=/商業同業公會/.test(clean), social=/(?:一般|普通)?協會|社會團體/.test(clean);
 if(commercial&&social)return null;
 if(!commercial&&!social&&follow){commercial=prior.commercial;social=!commercial;}
 if(!commercial&&!social)return null;
 const assembly=/會員(?:代表)?(?:大會|開完|散會|閉會)|會員代表(?=[、,])|大會/.test(clean);
 const pair=/理(?:事[、,和與及]|監事)(?:會|監事|一起|聯席|各自)|理事[、,]監事/.test(clean);
 const board=/理事會|理事(?:開|再開)|理事(?=[、,])/.test(clean)||pair;
 const supervisor=/監事會|監事(?:開|再開)|監事(?=[、,])/.test(clean)||pair;
 const separate=/各自開|各開|各辦|分[兩二三23]場|分別開|分開開|兩邊各自|先後|另一場|開完.{0,9}(?:換|再開|接著)|當天.{0,10}也開|同一(?:天|日)|同[日天]/.test(clean);
 const noJoint=/不是.{0,7}聯席|並非.{0,7}聯席|原說.{0,8}聯席.{0,8}其實/.test(clean);
 const joint=!noJoint&&/聯席|理監事一起開|理事和監事一起開/.test(clean);
 const record=/紀錄|記錄|議事錄|報備|備查|分送|各留|留[兩二三23]份|哪一份要報|主席.{0,7}簽/.test(clean);
 const copies=/(?:合|併|共用).{0,6}(?:一|1)份|(?:兩|二|三|2|3)場.{0,10}(?:留|紀錄)|只寫一份|寫同一張|各留|留[兩二三23]份|哪一份要報/.test(clean);
 if(!record||/通知/.test(clean)&&!copies&&!/紀錄|記錄|議事錄/.test(clean))return null;
 if(!(+(assembly)+ +(board)+ +(supervisor)>=2&&(separate||noJoint||joint||copies)||follow&&/期限|幾天|起算|簽|查閱|可查|看紀錄|哪天|報備|送/.test(clean)))return null;
 const kind=joint?'joint':(noJoint||board||supervisor)?'separate':follow?prior.kind:null;
 const hasAssembly=assembly||follow&&prior.assembly;
 const info={commercial,kind,assembly:hasAssembly};
 const mk=(title,summary,steps,refs)=>({direct:true,guarded:true,title,summary,category:commercial?'商業同業公會｜會議紀錄':'一般協會｜會議紀錄',steps,refs,distinctMinutesContext:info,questionState:{focus:'compound'}});
 if(commercial){
   const steps=[['各場各自起算','會員（代表）大會、理事會、監事會於各場會議結束後15日內，將各自的紀錄分送各會員，並報主管機關及目的事業主管機關備查。不是從最後一場或主席補簽當天統一起算。']];
   if(joint)steps.push(['實際是聯席會議時','聯席會單獨留紀錄，理事與監事各自算出席和同意；決議若涉及會員權益，另通知各該會員。不把聯席會當作分開舉行的兩場會議。']);
   return mk('商業同業公會：各場紀錄分開、各自算15日','不同場會議要分別做紀錄，不能併成一份不分場次的紀錄。',[...steps],[ref(25,'商業團體法施行細則第25條：會後分送及備查','D0050101'),...(joint?[ref(30,'商業團體法施行細則第30條：聯席會議','D0050101')]:[])]);
 }
 const steps=[];
 if(hasAssembly)steps.push(['會員（代表）大會：閉會後30日','從這一場大會實際閉會起算，30日內報主管機關備查。主席隔幾天才簽，不順延；如果尚未閉會，還沒有這個起算點。']);
 steps.push(['理事會、監事會或聯席會議：原則留存','各場記開會日期、出缺席及決議，閉會後自行留存，提供會員（會員代表）查閱。只有依法令須報主管機關或目的事業主管機關核辦的決議，才另附文件依法辦理，不一律套大會30日。']);
 if(kind==='joint')steps.push(['真正的理監事聯席會：一場一份','依法召集的一場聯席會，做一份該場聯席紀錄，但理事與監事的出席、表決要各自列明，各組分別計算；另開的會員大會不併進來。']);
 if(/合寄|一起寄|同一封|併報/.test(clean))steps.push(['文件放在一起，不代表可以合寫紀錄','只把應報的紀錄或法定附件各自標明；若要用同一封或同一筆線上案件送多件，依受理機關的送件方式，不自行省略應送資料。']);
 const summary=kind==='joint'?'實際依法只開一場理監事聯席會，做一份聯席紀錄；若另有會員（代表）大會，大會另做一份。':'只要實際分開召開，就是每場各做一份會議紀錄，即使同一天也不能併成一份不分場次的紀錄。';
 return mk('分清每一場的紀錄與報備期限',summary,steps,[ref(12,'人民團體會務輔導辦法第12條：紀錄、查閱與備查','D0020094'),...(kind==='joint'?[ref(11,'人民團體會務輔導辦法第11條：聯席會議','D0020094')]:[])]);
}

// An undecided annual vote is not approval, and does not establish that the
// meeting was held. Keep this decision separate from a request to send papers.
function statedAnnualVote(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const t=correctedAssociationFinance(raw)||raw.replace(/(^|[,。;、!?])非合作社(?=[,。;、!?]|$)/g,'$1');
 if(!t||t.length>390||!/協會|社會團體/.test(t)||/合作社|信合社|員(?:代表)?大會聯席|社區發展協會|公會|工會|農會|漁會|基金會|財團法人|募款|核銷|補助|清算|罷免|改選|補選|章程異動|撤銷|法院判決|漏送|忘了送|漏報|因故不能如期|流會|追認|聯席/.test(t))return null;
 if(!/決算|會計報告|去年(?:的)?(?:收支|帳)|年度收支|年底(?:的)?收支報告/.test(t)||!/報(?:備|縣府|主管|上去)|備查|(?:寄|送|交)(?:去|縣府|件|主管|機關|承辦)|還要不要報/.test(t))return null;
 const parts=t.split(/[,。;!?、]/).filter(Boolean);
 const meeting='(?:會員(?:代表)?大會|會員(?:的)?那場|大會)';
 const unknown=/(?:不確定|不知道|不清楚|是否有|有沒有).{0,10}(?:開|點頭|通過|表決)/;
 const neg=new RegExp(meeting+'(?:確實|其實|都|仍|也|還|依然){0,4}(?:沒(?:有)?|未|尚未|未曾|並未)(?:依法|正式|經表決|表決){0,4}(?:通過|點頭|表決|開會|召開|開)');
 const noMeeting=new RegExp(meeting+'(?:確實|其實|都|仍|也|還|根本){0,4}(?:沒(?:有)?|未|尚未|未曾|並未)(?:正式|如期){0,2}(?:開會|召開|開)(?:成|過)?$');
 const yes=new RegExp(meeting+'(?:確實|確定|正式|依法|已經|已|有|也|的確){1,7}(?:決議|表決)?(?:通過|點頭|承認)');
 const fact=parts.filter(p=>!unknown.test(p)&&!/(?:能不能|可不可以|是否可以|要不要|是否能|能否|可否|如果|萬一|假設|若是|當成|當作|視為|算成)/.test(p));
 const negative=fact.some(p=>neg.test(p)&&!/(?:不是|並非).{0,25}(?:沒有|還沒|尚未|未通過)/.test(p));
 const positive=fact.some(p=>yes.test(p)&&!/不是|並非|還沒|尚未|沒有|未通過/.test(p));
 const corrected=/(?:更正|改口|確認|補充|現在確定)/.test(t);
 const plainNotHeld=fact.some(p=>noMeeting.test(p));
 const wasHeld=fact.some(p=>/(?:會員(?:代表)?大會|大會)[^,。;!?]{0,12}(?:已經開|開過|開完|開了|有開|曾開|已召開|閉會|散會|舉行過|確實舉行)|已(?:經)?(?:散會|閉會)|會上(?:表決|只聽)/.test(p)&&!/未開|沒開|還沒|不是|並非/.test(p));
 if(negative&&wasHeld&&!plainNotHeld)return null; // existing explicit-held advice carries its own minutes steps

 if((!negative||positive)&&!(corrected&&positive&&!negative))return null;
 // Affirmative facts are supported here only when explicitly correcting a prior
 // state; other approved/late-filing variants remain in the existing routes.
 const stage=positive?'approved':plainNotHeld?'unheld':'unapproved';
 const summary=stage==='approved'?'既然同一份決算已由會員（代表）大會依法通過，可以把通過的決算送原主管機關備查。第11條沒有另訂大會後的全國統一天數；請儘速辦理，主管機關另有來文期限時依其規定。':
  '決算還沒經會員（代表）大會通過，不能把它當成已通過報備。編完、會計說明或理監事看過都不等於大會通過。';
 const steps=[];
 if(stage==='unheld'){
  steps.push(['大會還沒開','先依正常程序由監事會審核，再提會員（代表）大會。若確實無法如期召開，可由理事會及監事會正式通過，或由合法的理監事聯席會議通過，事後提大會追認後才報備。']);
 }else if(stage==='unapproved'){
  steps.push(['只需確認大會是否已經開過','請問大會已經開過，還是還沒開？如果已開但沒有過，就據實記錄、整理後再依法提大會；如果還沒開，先循正常審議程序。因故未能如期召開，才可先由兩會或聯席會議正式通過，事後經大會追認再報備。']);
 }
 if(/涵蓋|會計年度|哪段|三個月|年度終了|多久編|何時編/.test(t)){
  steps.push(['涵蓋期間與編造期限','採曆年制，去年的報告涵蓋去年1月1日至12月31日。理事會在年度終了後三個月內編上年度工作及會計報告。三個月是編製期限，不是固定送縣府的日期。']);
 }
 if(/紀錄|記錄|議事錄/.test(t))steps.push(['紀錄與決算分開','實際開完的會員（代表）大會紀錄於閉會後30日內送主管機關備查；沒開就沒有這場閉會起算。不能把大會紀錄的期限套在所有決算。']);
 if(/全.*帳冊|所有帳|整本|憑證.*寄/.test(t))steps.push(['會計報告不等於全面發送原帳冊','不能把決算審議當成全體都有權取得整本帳冊原件。依目的與權限確認可查閱範圍，避免整批傳送含個資的帳冊。']);
 return {direct:true,guarded:true,category:'一般協會｜年度決算與備查',title:stage==='approved'?'已依法通過，可以據實報備':'尚未通過的決算不能當成已通過報備',summary,steps,refs:[ref(11,'社會團體財務處理辦法第11條：編造、大會及備查'),ref(34,'人民團體法第34條：監事審核與大會','D0050091')],questionState:{focus:'compound'}};
}
// Board review alone never approves the members' annual settlement. A
// statement that the assembly has not reviewed it does not prove it never met.
function pendingAnnualReview(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>275||!/協會|社會團體/.test(t)||/合作社|社員|公會|工會|工商團體|農會|漁會|財團法人|基金會|解散|籌備|稅務|補助|勸募|財產處分|核銷|罷免|改選/.test(t))return null;
 if(!/決算|年度帳|年度會計報告|去年(?:的)?帳|年終帳/.test(t)||!/送|報|備查/.test(t))return null;
 const withoutQuestion=t.split(/[,。;!！?？、]/).filter(x=>!/(?:假如|如果|假設|若是|可能|未確認|我不確定|還不知道)/.test(x)).join(',');
 if(/(?:後來|更正|現在|已經|正式).{0,13}(?:會員(?:代表)?大會|大會)(?:正式|後來|已經?|確實){0,3}(?:通過|追認|承認)|(?:會員(?:代表)?大會|大會)(?:後來|現在|已經|依法|確實|正式){1,6}(?:通過|追認|承認)/.test(withoutQuestion))return null;
 const pending=/(?:會員(?:代表)?大會|大會)(?:都|仍然|仍|也|還|又|其實){0,4}(?:還沒有|還沒|尚未|未曾|沒有|未|沒)(?:正式|依法|再){0,3}(?:審查|審過|審議|審決|審完|討論|表決)(?=[,]|完|這|決算|年度|$)|(?:年度決算|決算|年度帳)(?:仍|都|還|又|也){0,4}(?:尚未|還沒|未)(?:提(?:到|報|經)|送(?:到|交)|經)(?:由)?會員(?:代表)?大會/.test(withoutQuestion);
 const boards=/(?:理事會.{0,7}監事會|理監事(?:會|兩會)?|兩個會|兩邊的會|兩會).{0,16}(?:已通過|都通過|通過了|都過了|過了|已同意|點頭|看過|審完|審過)/.test(withoutQuestion);
 if(!pending||!boards)return null;
 const held=/(?:會員(?:代表)?大會|大會)(?:原本|當天|確實|實際|之前|已經?|有){0,5}(?:開完|開過|已開|已召開|開了|已閉會|散會)/.test(withoutQuestion)&&!/(?:大會|會員(?:代表)?大會).{0,6}(?:沒開|未開|尚未開|沒有開)/.test(withoutQuestion);
 const minutes=/紀錄|記錄|議事錄/.test(t);
 const steps=[
  ['先分理監事審核和會員大會','年度決算先送監事會審核，審核結果與決算提會員（代表）大會。兩會的同意不能當成大會同意；也不能把尚未通過的資料先寫成已通過報備。'],
  ['接下來怎麼做',held?'大會已開但沒審議決算，依實際狀況作紀錄。決算循章程及法定程序重新提會員（代表）大會，通過後才送。':'確認大會有沒有開過：沒開的，依法召開並提決算；因故沒能如期召開，兩會分別或聯席依法通過也要事後提大會追認，才報備。已開但沒有審議的，先據實記錄，再依法把決算提大會，通過後才報。'],
  ['編表和送件分開','年度終了後三個月是理事會編造前一年度工作與會計報告的期限，不代表三個月內先把未經大會通過的決算送備查。']
 ];
 if(minutes)steps.push(['大會紀錄依實際閉會起算','有開過的會員（代表）大會，決議情形據實記，由實際閉會後30日內報備，不能等決算通過才送紀錄；沒開過就沒有這場閉會日。']);
 const refs=[ref(11,'社會團體財務處理辦法第11條：大會通過後備查'),ref(34,'人民團體法第34條：決算審核','D0050091')];
 if(minutes)refs.push(ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094'));
 return {direct:true,guarded:true,category:'一般協會｜年度決算與備查',title:'兩會通過也不能代替大會審議',summary:'不能先把決算當成已通過送備查。會員（代表）大會還沒審議這份決算，先提大會，通過後再送原主管機關。',steps,refs,annualAccountsContext:{raw:t,stage:held?'rejected':'unknown'},questionState:{focus:'compound'}};
}
// Meeting status and decision status belong to different subjects.
function closedRecordAndUnreviewed(t,prior){
 const linked=prior?.ordinaryMinutesOral===true&&/^只改一個條件[：:]同一個協會/.test(t);
 if(t.length>280||(!linked&&!/(?:一般|普通)(?:立案)?協會|我們(?:的)?協會|一般社會團體/.test(t)))return null;
 const cleaned=t.replace(/(?:不是|並非)(?:要問|來問|在問)?(?:理事會|怎麼填帳|決算表的填報日期)(?=[,、;。?!]|$)/g,'');
 if(/合作社|公會|工會|農會|漁會|基金會|社區發展|補助|核銷|選舉|罷免|改選|修章|改(?:章程|會章)|兩場|另一次|我不知道|不確定|假如|假設|如果/.test(cleaned))return null;
 const deniedFinance=/(?:不是|不問|並非)(?:要問|來問|在問)?決算表的填報日期/.test(t);
 const records=/紀錄|記錄/.test(cleaned)&&/送|報|期限|起算|開始算|幾天/.test(cleaned);
 const assembly=/會員(?:代表)?大會|大會(?:那份|已)|大會[,。]/.test(cleaned);
 if(!records||!assembly)return null;
 const noVote=/(?:決算|去年的帳)[^,;。?!]{0,8}(?:(?:還沒|尚未|未|沒有|沒)(?:審(?:議)?|表決|投票|通過)|只報告沒有投票)/.test(cleaned);
 const statusText=cleaned.replace(/(?:不是|並非)(?:正式|已經)?(?:散會|閉會)/g,'');
 const closed=/(?:已經|已|正式|確實)(?:正式)?(?:散會|閉會)|(?:主席|主持人)(?:後來)?(?:正式)?宣布(?:散會|閉會)/.test(statusText);
 const ongoing=/(?:主席|主持人)(?:只是|只)?(?:說|宣布)(?:休息|暫停|休會)[^。?!]{0,26}(?:還要回來|回來.*開|繼續開|續開)/.test(statusText);
 if(closed&&ongoing)return null;
 if(closed&&!noVote&&!deniedFinance||!closed&&!ongoing)return null;
 if(closed&&noVote&&/(?:後來|事後|現在|更正)[^。?!]{0,20}(?:正式|確實|已經?)(?:表決)?(?:通過|追認)(?:了)?(?:年度|去年|上年度)?決算/.test(cleaned))return null;
 const summary=ongoing?'這場會員大會只是中途休息，還沒正式閉會，紀錄的 30 日報備期限尚未起算。實際閉會後才開始算。'+(noVote?'決算沒有表決，不能寫成已通過。':''):'會員（會員代表）大會紀錄應在實際閉會後 30 日內向主管機關報備。'+(noVote?'決算沒審或沒表決，不能寫成已通過；原場紀錄不必等到補審。':'');
 const steps=[['這場大會的紀錄','向原主管機關據實報備，以實際閉會為準，不從紀錄寫好或主席簽名才起算。']];
 if(noVote)steps.push(['決算另案處理','照實記載未審、未表決或未通過的實際情形。理事會補齊或修正後先送監事會審核，再依法提會員（會員代表）大會；通過後才報這份決算。不能用補簽把原場改成通過。']);
 return {direct:true,guarded:true,category:'一般協會｜會員大會紀錄',title:'以實際閉會日計算紀錄的報備期限',summary,steps,refs:[ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094'),...(noVote?[ref(11,'社會團體財務處理辦法第11條：大會通過與備查'),ref(34,'人民團體法第34條：決算先送監事會審核','D0050091')]:[])],annualAccountsContext:{raw:t,stage:ongoing?'ongoing':noVote?'rejected':'unknown',ordinaryMinutesOral:true,knownAssembly:true,wasRejected:noVote},questionState:{focus:'ordinary-annual-minutes-oral'}};
}
function colloquialAnnualMinutes(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const priority=closedRecordAndUnreviewed(t,prior);
 if(priority)return priority;
 const sameCase=prior?.ordinaryMinutesOral===true&&/^(?:更正|補充|其實)/.test(t)&&!/另一|另場|換題|別場/.test(t);
 if(t.length>240||(!/(?:普通|一般)協會|社會團體|^協會的大會|^我們(?:的)?協會/.test(t)&&!sameCase)||(!/紀錄|記錄/.test(t)&&!(sameCase&&/大會|閉會|休會/.test(t)&&/起算|開始算|期限/.test(t))))return null;
 const clean=t.replace(/(?:不是|並非)(?:理事會|大會沒開|沒開|沒有召開|休會|暫停)(?=[,，。;；、?!？]|而是|是|也|[，,]?已|$)/g,'');
 if(/合作社|公會|工會|農會|漁會|社區發展|基金會|法院|補助|核銷|選舉|罷免|修章|改(?:章程|會章)|換屆|是否有開|還是沒有|我不知道|不確定|假如|假設|如果|另一次|兩場|兩份/.test(clean))return null;
 const current=clean.replace(/(?:不是|並非)(?:這場|本次)?(?:大會|會員大會)?(?:已經|已|正式)?(?:散會|閉會|開完|結束)(?=[,，。;；、?!？]|而是|是|$)/g,'').replace(/(?:不是|並非)(?:(?:大會|會員(?:代表)?大會))?(?:還沒(?:有)?|尚未|仍未|未)(?:散會|閉會|開完|結束)(?=[,，。;；、?!？]|而是|是|$)/g,'');
 const ongoing=/(?:主席|主持人).{0,10}(?:喊|宣布|說)(?:暫停|休會).{0,35}(?:接著開|續開|繼續開)|(?:只是|只先|剛剛|今天只是)(?:休會|暫停).{0,22}(?:等一下|等等|稍後|待會).{0,9}(?:接著開|繼續開|續開)|(?:會員(?:代表)?大會|大會).{0,10}(?:只是|只先|暫時|中途)(?:休會|暫停)|(?:還沒(?:有)?|還未|尚未|仍未|未)(?:正式|實際)?(?:散會|閉會)|(?:會員(?:代表)?大會|大會).{0,6}(?:(?:仍在|還在|正在)(?:進行(?:中)?|開會|開(?=[,，。;；、?!？]|$))|(?:還沒|尚未|仍未)(?:開完|結束))/.test(current);
 const anotherClosed=/(?:後來|現在|更正|而是|是)[,，:：]?(?:這場)?(?:大會|會員大會)?(?:已經|已|確實|真的)(?:散會|閉會|開完)/.test(current);
 const unheld=/大會.{0,13}(?:根本沒(?:有)?(?:召)?開|確實未(?:曾)?(?:召)?開|根本沒有舉行)/.test(clean)&&!/後來.{0,10}(?:開完|開了|已召開|通過)|(?:已經|確實)(?:閉會|散會)/.test(clean);
 const knownAssembly=/大會/.test(current.replace(/(?:下次|下一次|另次|另一次|下回|另開(?:的)?)(?:會員(?:代表)?)?大會/g,''))||sameCase&&prior?.knownAssembly===true;
 if(ongoing&&!anotherClosed&&!unheld)return {direct:true,guarded:true,category:'一般協會｜會議紀錄與決算',title:'大會還沒閉會，紀錄的報備期限尚未起算',
 summary:knownAssembly?'這場大會還在進行或尚未閉會，現在不開始算 30 日。實際閉會後，才從該場閉會後 30 日內據實送會員（會員代表）大會紀錄。':'如果你指的是會員大會，只是休會仍沒閉會，現在不開始算 30 日。若是理事會或監事會不能直接套這一期限。這一場是會員大會嗎？',
 steps:[['先記錄實況，確認最終決議','依實際議事狀況記載決議。若閉會時決算仍未通過，不得寫成已通過報備；理事會可修正或補齊，經監事會審核後依法再提大會。']],
 refs:[ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094'),ref(11,'社會團體財務處理辦法第11條：大會通過與備查')],annualAccountsContext:{raw:t,stage:'ongoing',ordinaryMinutesOral:true,knownAssembly,wasRejected:prior?.wasRejected===true||prior?.stage==='rejected'},questionState:{focus:'ordinary-annual-minutes-oral'}};
 const originally=/原(?:定|訂)|起算/.test(clean);
 if(unheld&&originally)return {direct:true,guarded:true,category:'一般協會｜會議紀錄與決算',title:'原訂大會沒開，不從原日期算紀錄期限',
 summary:'這場會員（會員代表）大會根本沒開，沒有實際閉會日，所以不能從原定或原訂日期起算大會紀錄的 30 日。',
 steps:[['等實際開會後分開處理','之後實際召開、閉會，才從該次閉會後 30 日內報大會紀錄。若因故未能如期開，年度決算可依法由理監事分別或聯席先通過，但仍須後續會員（會員代表）大會追認才報決算。']],
 refs:[ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094'),ref(11,'社會團體財務處理辦法第11條：大會通過與備查')],annualAccountsContext:{raw:t,stage:'unheld',ordinaryMinutesOral:true,knownAssembly:true},questionState:{focus:'ordinary-annual-minutes-oral'}};
 if(/(?:後來|現在|更正).{0,14}(?:已經|確實|正式)(?:通過|承認|追認)|(?:大會|會員會).{0,12}(?:根本沒開|還沒開|沒有開|尚未召開)|沒有閉會|沒有散會/.test(clean))return null;
 const closedColloquial=/(?:一般|普通|我們(?:的)?)協會[^;。?!]{0,16}(?:真的|確實|這場|已經|已)(?:散場|散了|散會|開完|散(?=[,，、;；。!?]))|(?:當天|這場|本場)[^;。?!]{0,6}(?:確實|真的|已經|已|正式)(?:開完|散場|散會|散了|閉會|散(?=[,，、;；。!?]))/.test(current);
 const held=closedColloquial||/(?:協會(?:的)?會議|原會議|本場會議).{0,7}(?:確定|真的|已經|已)?(?:開完|結束|散會)/.test(current)||/大會.{0,8}(?:開完|散會|散了|開了|閉會|有開|(?:正式|實際|確實|已經|已)(?:結束|閉會))|(?:開完|散會|開了|閉會).{0,7}(?:會員(?:代表)?大會|大會)|開完會.{0,14}大會紀錄|正式結束(?:會員(?:代表)?)?大會/.test(current)||sameCase&&anotherClosed;
 const rejected=/(?:決算|帳表|(?:年度|去年|上年度)(?:的)?(?:帳|收支(?:報表)?|財報)|(?:這場|本場).{0,13}帳).{0,10}(?:沒點頭|沒有點頭|未表決|沒表決|沒有表決|沒投票|沒通過|未通過)|(?:帳|帳表)(?:仍|還|都|一樣)?(?:沒點頭|沒有點頭|沒過|還沒過|未通過)/.test(clean)||/(?:決算|(?:去年(?:的)?)?帳|會計報告).{0,6}(?:沒點頭|沒過|未過|沒有通過|沒通過|未通過|被打回|被退回|被否決|(?:根本|壓根|沒有|沒(?:有)?|尚未|仍未|未曾|未|無法).{0,6}(?:表決|投票)(?:通過)?)/.test(clean)||/(?:沒(?:有)?|未曾|尚未)(?:在會上)?表決.{0,9}(?:去年的帳|決算)/.test(clean)||/(?:無法|未能|沒有|未曾|尚未)(?:在會上)?(?:表決|投票)通過(?:年度|去年的?)?決算/.test(clean)||sameCase&&anotherClosed&&prior?.wasRejected===true&&!/(?:已(?:經)?|正式|確實)(?:表決)?(?:通過|追認)決算/.test(clean);
 const wants=/多久|幾天|幾日|哪一天|何時|幾時|啥時|什麼時候|何日|期限|哪天|起算|要等|可(?:不可以|以)|能否|要不要|需不需要|等下(?:一)?次|得等|拖到|要幾/.test(clean);
 if(!held||!rejected||!wants)return null;
 if(!knownAssembly)return {direct:true,guarded:true,category:'一般協會｜會議紀錄與決算',title:'先分會員大會與其他會議，再算紀錄期限',
  summary:'如果你指的是會員大會，已散會就從實際閉會後 30 日內向主管機關照實報紀錄，不必等決算通過。若是理事會或監事會，不能直接套大會的 30 日。這一場是會員大會嗎？',
  steps:[['把紀錄和決算分開','照實記未表決或未通過；事後補簽和主席簽名都不能代替決議。年度決算依規先經監事會審核，再提會員大會通過後報備。']],
  refs:[ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094'),ref(11,'社會團體財務處理辦法第11條：大會通過與備查')],annualAccountsContext:{raw:t,stage:'unknown',ordinaryMinutesOral:true,wasRejected:true},questionState:{focus:'ordinary-annual-minutes-oral'}};
 return {direct:true,guarded:true,category:'一般協會｜會議紀錄與決算',title:'這場大會的紀錄不用等決算再提',
 summary:'這場會員（會員代表）大會已經開完，就從實際閉會後 30 日內如實送會議紀錄，不從簽名、寫完紀錄或下次大會起算。決算沒有通過，不能寫成已通過送備查。',
 steps:[['先送原大會紀錄','向原主管機關報備，照實記載決算未表決或表決未通過的實況，不必等到下一次大會。'],['決算另補正，再提大會','理事會按實況修正或補齊，經監事會審核後依法重新提會員（會員代表）大會。大會通過後才報決算。不是大會沒開，也不能用理事會、監事會或聯席會議代替原決議，也不能用事後補簽或主席簽名當成當天已表決。']],
 refs:[ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094'),ref(11,'社會團體財務處理辦法第11條：大會通過與備查'),ref(34,'人民團體法第34條：決算審核','D0050091')],annualAccountsContext:{raw:t,stage:'rejected',ordinaryMinutesOral:true,wasRejected:true,knownAssembly:true},questionState:{focus:'ordinary-annual-minutes-oral'}};
}
function heldButUnapprovedAccounts(q){
 const pendingReview=pendingAnnualReview(q);if(pendingReview)return pendingReview;
 const stated=statedAnnualVote(q);if(stated)return stated;
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>430)return null;
 const t=raw.replace(/(?:不是|並非)(?:問)?(?:因為)?(?:大會)?(?:還沒(?:有)?開(?:大會)?|沒(?:有)?(?:召)?開(?:會|成)?|尚未(?:召)?開|未能如期召開)(?=[,。;、?!]|而是|是|$)/g,'')
  .replace(/(?:不是|並非)(?:要問|在問)?(?:普通|一般)?(?:合作社|商業同業公會)(?=[,。;、?!]|而是|$)/g,'');
 if(!/(?:一般|普通)?協會|社會團體/.test(t)||/合作社|公會|工會|社區發展協會|農會|漁會|基金會|募款|補助|核銷|法院判決|選舉|罷免|換屆|章程修正|遺失/.test(t))return null;
 if(!/會員(?:代表)?(?:大會|會)|大會/.test(t))return null;
 if(!/決算|年度(?:的)?會計報告|會計(?:報告|.{0,8}說去年)|去(?:年|年度)(?:的)?(?:帳|收支|收入支出|收入和支出|花多少)|年度(?:的)?錢.{0,8}收支/.test(t))return null;
 if(!/報|備查|送|期限|重提|重開|追認|代替|算|閉會|三月底/.test(t))return null;
 if(/^(?:我們是|本會是|我們的)?(?:一般|普通)?協會(?:如果|假如|假設|若)(?:這場|當天)?(?:會員(?:代表)?大會|大會)(?:還沒|沒有|尚未|沒)(?:正式)?(?:通過|表決|開)/.test(t))return null;
 const notAnnual=/(?:不問|先不管|不是要問|先不談)(?:去年|上年度)(?:的)?決算.{0,24}(?:今年|本年|期中)/.test(t);
 if(notAnnual)return null;
 const clauses=t.split(/[,.。;?!、]/).filter(Boolean);
 const plainlyHeld=clauses.some(c=>{
  const event=c.match(/(?:會員(?:代表)?(?:大會|會)|大會)(?:本來|當天|實際|確實|確已|已經?|的確|如期|有|也){0,4}(?:舉行過|舉辦過|舉行完(?:畢)?|舉辦完(?:畢)?|確已舉行|已(?:經)?舉行|正式舉行過|有舉行|開成了)|(?:上次|本次|那天|那場|這場)(?:的)?(?:會員(?:代表)?(?:大會|會)|大會)(?:確實|確已|已經?|的確|如期)(?:舉行|舉辦)/);
  if(!event)return false;
  return !/(?:如果|假如|假設|若|可能|還沒|尚未|沒有|未曾|不曾|未能).{0,12}(?:會員(?:代表)?(?:大會|會)|大會|舉行|舉辦|開成)|(?:舉行過|舉辦過|開成了)(?:嗎|沒|沒有|與否)/.test(c);
 });
 const laterUnheld=clauses.some(c=>/(?:其實|更正|後來確認|重新核對).{0,12}(?:(?:大會|會員會)根本沒開|(?:完全|根本|確定)(?:沒|未|沒有)(?:召開|開成|辦成|舉行)|(?:大會|會員會)其實沒開成)/.test(c));
 const held=!laterUnheld&&(plainlyHeld||clauses.some(c=>/(?:會員(?:代表)?(?:大會|會)|大會).{0,15}(?:確實|實際|已經?|有)?(?:開完|開過|開了|有開|有散|閉會|散會|只讀|只聽|否決|沒過|沒通過)|(?:已經?|實際|確實)(?:閉會|散會)|大會(?:確實)?有開/.test(c)&&!/(?:如果|若|尚未|還沒|沒有|未能).{0,14}(?:開完|召開|散會|閉會)/.test(c)));
 const no=clauses.some(c=>/(?:只|光|僅)(?:有)?(?:聽|讀|看)(?:會計|報告|沒有投|去年)|(?:沒(?:有)?|未|尚未|無|沒人).{0,7}(?:表決|投票)|(?:決算.{0,6}(?:沒過|沒通過|未通過|未承認|沒表決|被否決))|(?:大會.{0,6}(?:否決|沒過|沒通過))(?:決算)?/.test(c)&&!/(?:後來|現在|已經).{0,13}(?:正式通過|正式追認)/.test(c));
 const laterYes=clauses.some(c=>/(?:後來|現在|其實|補充|更正).{0,22}(?:會員(?:代表)?大會|大會).{0,10}(?:確實|正式|已經?).{0,6}(?:通過|追認)/.test(c));
 if(!held||!no||laterYes)return null;
 const steps=[
  ['這是已開未過，不是未能如期召開','這場大會已召開，但只聽報告或沒有正式通過，不能用「大會未能如期召開」的例外，也不能用理事會、監事會、聯席會通過或主席簽名當成大會通過。'],
  ['決算先按實際結果處理','理事會按實況記下未表決或未通過，核對決算與監事會審核，需要時修正或補全，循章程及法定程序再提會員（代表）大會。不能把未通過的資料寫成已通過送備查，也不因這一案就認定其他合規議案都要重辦。'],
  ['大會紀錄不要等決算','這場會員（代表）大會紀錄應照實完成，從該場實際閉會後30日內報原主管機關備查。不是主席簽名日，也不等下次大會通過決算；如逾期據實辦理，不倒填。']
 ];
 if(/三月底|3月底|哪(?:時|日|月).{0,8}(?:編|填)|範圍|一年|全年/.test(t))steps.unshift(['帳期和編製期分開','一般曆年制，年度決算列該年度1月1日至12月31日；理事會於年度終了後3個月內編上年度工作與會計報告，通常是次年3月底前。這不是所有文件固定送縣府的期限。']);
 return {direct:true,guarded:true,category:'一般協會｜決算未通過與會議紀錄',title:'大會已開但決算未通過：決算不能報成已通過，會議紀錄照實送',summary:'不能把這份決算當成大會已通過報備。大會紀錄則照實記下未表決或未通過，由實際閉會後30日內報備，不用等決算再提。',steps,refs:[ref(11,'社會團體財務處理辦法第11條：大會通過及未能如期開會例外'),ref(34,'人民團體法第34條：決算審核與通過','D0050091'),ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094')],questionState:{focus:'compound'}};
}

// For a double negative, require the speaker to affirm the vote separately.
function correctedExplicitAnnualApproval(raw,prior){
 const continuing=prior?.approvedByExplicitCorrection===true&&/^(?:那|所以|再問|補充)/.test(raw);
 if((!scopes.test(raw)&&!continuing)||/合作社|社員|公會|工會|社區發展|農會|漁會|基金會|補助|核銷|改選|罷免|撤銷|聯席|追認|流會|逾期|補送|補報|修章|取消|兩場|兩份決算/.test(raw))return null;
 if((!account.test(raw)&&!continuing)||!/先送|能送|報(?:備|縣府)|備查|送件|期限|起算|幾[日天]|紀錄|記錄/.test(raw))return null;
 const clauses=raw.split(/[,.。;!?、]/).filter(Boolean);
 const double=/(?:會員(?:代表)?大會|大會)(?:其實|確實|真的)?(?:不是|並非)(?:還)?(?:沒(?:有)?|未曾|未)(?:正式|依法)?(?:審過|審議|表決|通過|點頭)/;
 const affirm=/^(?:(?:而是|是|確定|事實上|後來|其實))*?(?:(?:這次|昨天|今天|日前|上週|當場|當天))?(?:會員(?:代表)?大會|大會)?(?:的確|確實|真的|正式|已經|已|有|業已){1,4}(?:(?:於|在)(?:昨天|今天|前天|上週|當天|當場|日前|大會上))?(?:合法|依法|正式|表決|決議){0,4}(?:通過|點頭|同意)(?:了)?(?:這份|那份|去年(?:的)?|本次|年度|上年度){0,2}(?:決算|會計報告|年度帳)?$/;
 const conflict=/(?:沒有|尚未|還沒|未曾|並未|沒)(?:合法|正式|依法)?(?:通過|審議|表決|審過|點頭)|否決|沒過|未通過|尚未審查/;
 const hypothetical=/(?:如果|假如|假設|萬一|若是|不確定|不知道|是不是|是否|能否|可以|視為|當作|算成|聽說)/;
 const denied=clauses.findIndex(c=>double.test(c)&&!hypothetical.test(c));
 const definiteRejection=/^(?:而是|其實|只是|確實|的確|已經|已|有審|有|審過|討論過|表決過|但|最後|正式|大會|會員(?:代表)?大會){0,7}(?:沒(?:有)?(?:正式)?通過|未通過|否決)(?:了)?(?:這份|年度|上年度|去年(?:的)?)?(?:決算|會計報告)?$/;
 const rejected=denied>=0&&clauses.some((c,j)=>j>denied&&j<=denied+2&&definiteRejection.test(c)&&!hypothetical.test(c));
 const affirmed=denied>=0&&clauses.some((c,j)=>j>denied&&j<=denied+2&&affirm.test(c)&&!hypothetical.test(c));
 if(rejected&&!affirmed)return {direct:true,guarded:true,category:'一般協會｜年度決算與備查',title:'審過不等於通過，決算不能先當成已通過報備',summary:'你已說明會員（代表）大會審過這份決算，但沒有通過。先據實留下審議結果，再依法提大會；經大會通過後，才報原主管機關備查。',steps:[
  ['紀錄不用等決算通過','已實際閉會的會員（代表）大會會議紀錄，記明未通過的結果，在該場實際閉會後30日內報備。'],
  ['三個月是編造期限','年度終了後三個月是理事會編造上年度報告的期限，不是已通過決算的送件期限。']
 ],refs:[ref(11,'社會團體財務處理辦法第11條：編造與備查'),ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094')],annualAccountsContext:{raw,stage:'rejected'},questionState:{focus:'compound'}};
 if((!affirmed&&!continuing)||clauses.some((c,j)=>j!==denied&&conflict.test(c)&&!hypothetical.test(c)))return null;
 if(!affirmed&&(!continuing||denied>=0||/否決|未通過|沒過|不確定|不知道|假如|如果|另一次|另場|還沒開|尚未開/.test(raw)||!/閉會|散會|紀錄|記錄|三十|30|同一個期限/.test(raw)))return null;
 return {direct:true,guarded:true,category:'一般協會｜年度決算與備查',title:'大會已通過的決算可送備查，紀錄另算',summary:'既然這份決算已經會員（代表）大會正式通過，可以把通過的決算送原主管機關備查。第11條沒有訂大會後幾天內一律要送決算；請儘速辦理，主管機關來文若另有期限，依來文辦理。',steps:[
  ['大會紀錄另從實際閉會起算','會員（代表）大會的紀錄於該場實際閉會後30日內報備。可以按受理機關方式一起送，但兩件資料和期限不同，不能只送一份當作兩份都報了。'],
  ['三個月是編造期限','年度終了後三個月是理事會編造上年度工作報告、會計報告的期限，不是大會通過後的決算送件期限。']
 ],refs:[ref(11,'社會團體財務處理辦法第11條：編造與備查'),ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094')],annualAccountsContext:{raw,stage:'approved',approvedByExplicitCorrection:true},questionState:{focus:'compound'}};
}
function failedAssemblyAccounts(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>350)return null;
 const approved=correctedExplicitAnnualApproval(raw,prior);if(approved)return approved;
 const follow=prior?.failedAssembly===true&&!/^(?:重問|另問|另案|新題|換題|換一題|換個問題)/.test(raw)&&/^(?:那|補充|所以|接著|更正|其實)/.test(raw);
 if(/合作社|公會|工會|工商團體|社區發展協會|農會|漁會|基金會|補助|核銷|改選|罷免|裁罰/.test(raw))return null;
 const current=/(?:我們|一般|普通|這個|本|屏東)協會|社會團體|^協會\d{1,6}(?:位|名|個|人)會員/.test(raw);
 const assembly=/會員(?:代表)?(?:大會|會議)|大會/.test(raw);
 const accounts=/決算|年度會計報告|年度帳|去年(?:的)?(?:帳|收支|財報|會計報告)/.test(raw);
 const asked=/報|備查|送|紀錄|記錄|要怎麼|怎麼辦|重新召|追認|要重開|期限|何時|多久|哪(?:時|天|日)|可算|通過/.test(raw);
 if(!((current&&assembly&&accounts)||follow)||!asked)return null;
 // Do not carry a failed attempt into a newly held meeting or infer an actual failure from a hypothetical.
 const successor=/(?:後來|改期後|這次|重開後|今天|現在).{0,10}(?:大會|會員大會)?(?:確實|已經|已|正式)(?:依法|正式)?(?:開成|開完|召開|舉行)/.test(raw);
 if(successor){
  const result=/(?:決算|年度會計報告|去年帳)(?:現在|這次|才|已經|已|確實|正式){0,4}(?:通過了|已通過|正式通過|承認了)/.test(raw);
  if(!result||!/(?:原先|前次|上次).{0,14}(?:流會|沒開成|未成會)|(?:剛才|先前).{0,12}(?:流會|沒開成|未成會)/.test(raw)&&!follow)return null;
  return {direct:true,guarded:true,category:'一般協會｜重開大會後決算與紀錄',title:'改以實際開完並通過決算的那場辦理',summary:'這次大會確實開成且決算已通過，可按新會期的實際決議報決算備查。大會紀錄從這次實際閉會後30日內報原主管機關，不從前次流會或原訂日期算。',steps:[['分開留下兩次情況','前一次流會的通知、出席與未成會事實照實留存；新一次紀錄要記載實際日期、出缺席與決議。不要把兩次紀錄混在一起，也不先假定已經逾期。'],['決算依通過的版本送','附實際通過的會計報告及所需會議資料，依原主管機關的送件方式辦理。30日是大會會議紀錄的期限，不能把年度編表的三個月當成全部報件期限。']],refs:[ref(11,'社會團體財務處理辦法第11條：決算編造與備查'),ref(12,'人民團體會務輔導辦法第12條：會議紀錄','D0020094')],annualAccountsContext:{raw,stage:'approved'},questionState:{focus:'compound'}};
 }
 if(/(?:不是|並非|不算|沒有)(?:真的)?流會|(?:後來|改期後|重開後).{0,12}(?:另開|重開|改開|開成).{0,8}(?:通過|承認)/.test(raw))return null;
 const clauses=raw.split(/[,.;。;?!、]/);
 const lacks=clauses.some(c=>!/(?:如果|假如|萬一|假設|是不是|是否|會不會)/.test(c)&&
    /(?:到場|出席|來了|到會|來的人|人數).{0,8}(?:不足|不到|不滿|未達|沒過|沒達(?:到)?).{0,7}(?:半數|一半|法定|成會門檻)|(?:不到|不足|不滿|未達|沒滿)(?:一半|半數).{0,9}(?:到場|出席|來了|會員)|(?:出席|來的人|人數).{0,6}不夠|(?:會員|成員|會員(?:代表)?大會)(?:只)?來(?:了)?不到(?:一半|半數)|(?:未達|沒達(?:到)?|不足)(?:出席門檻|成會門檻)|會員(?:代表)?大會(?:因|因為)(?:人|人數)不夠/.test(c));
 const fail=clauses.some(c=>!/(?:如果|假如|萬一|假設|是不是|是否|會不會)/.test(c)&&/(?:流會|沒(?:有)?開成|未(?:能)?成會|未(?:能)?開成|沒有成會|開不成)/.test(c));
 // A narrow numeric case: the denominator and attendance are explicit and
 // the caller says there are no proxies. A known later meeting must not be
 // mistaken for the old failed meeting. No interpretation of unknown proxies.
 const numericScope=/會員(?:代表)?大會/.test(raw)&&!/(?:不是|不問)會員(?:代表)?大會|後來|改期|更正|補登|重開|另開|再開|分別|兩場|兩次|(?:候補|列席|旁聽)|(?:如果|假如|萬一|假設)|(?:超過|至少|大概|約)/.test(raw);
 const countBits=numericScope&&/(?:沒有|沒|無|未有)(?:任何|任何一份)?(?:有效)?委託(?:書|出席)/.test(raw)?raw.match(/協會(\d{1,6})(?:位|名|個|人)會員(?:實際|當天|今天|只有|只|共|有){0,3}(?:來了?|到場|出席|親到|親自到場)(\d{1,6})(?:位|名|個|人)/)??raw.match(/(?:在籍|有效|全部|全體)?會員(?:總數|合計|共有|有)?(\d{1,6})(?:位|名|個|人)(?:會員)?[，,。；;、]?(?:實際|當天|今天|只有|只|共|有){0,3}(?:來了?|到場|出席|親到|親自到場)?(\d{1,6})(?:位|名|個|人)(?:親到|到場|出席|親自出席)?/):null;
 const total=countBits?Number(countBits[1]):0,present=countBits?Number(countBits[2]):-1;
 const numericFail=Boolean(countBits&&total>0&&present>=0&&present<=Math.floor(total/2)&&/成會|可以開|能不能開/.test(raw));
 if(!(lacks&&fail||numericFail||follow&&/(?:紀錄|記錄|備查|送|重召|追認|期限|報|算)/.test(raw)))return null;
 const steps=[
 ['先依事實記下未成會','記下原訂會期、通知及實際出席、有效委託、人數不足與宣布未成會的經過，留存通知、簽到和授權。不要寫成有表決、決算已通過或補造閉會日期。依章程及法定程序安排另一次會議。'],
 ['決算要另外完成通過程序','監事審核不是會員大會通過。確屬未能如期召開，依社會團體財務處理辦法第11條，可先由理事會及監事會分別正式通過，或經依法成會的理監事聯席會議通過，再提會員大會追認，追認後才報備查。三個月是理事會編製上年度工作與會計報告的期限，不是流會後一律送件的期限。'],
 ['會議紀錄期限按實際情況分開','日後有效召開的會員大會，其會議紀錄從該場實際閉會後30日內報原主管機關備查，不從這次原定日期起算。若原主管機關已要求本次流會說明或有另行的文件期限，就照要求據實送，不用等決算。']
 ];
 return {direct:true,guarded:true,category:'一般協會｜大會流會與年度決算',title:'出席不足未成會：照實記錄，不報成決算已通過',summary:(numericFail?`一般協會在籍會員 ${total} 位，至少 ${Math.floor(total/2)+1} 位有效出席；本次 ${present} 位出席且無委託，不足成會。`:'出席不足而未成會。')+'不能把這次當成已開完或已通過決算。監事已審不等於會員大會通過；先留存流會資料，依章程安排下一次會議。',steps,refs:[ref(27,'人民團體法第27條：成會與決議門檻','D0050091'),ref(11,'社會團體財務處理辦法第11條：未能如期召開及追認'),ref(12,'人民團體會務輔導辦法第12條：實際會議紀錄','D0020094')],annualAccountsContext:{raw,stage:'unheld',failedAssembly:true},questionState:{focus:'compound'}};
}

// Distinguish the requested submission deadline from the period written on a form.
function explicitFilingClock(t,prior) {
 t=String(t??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>350||/家長會|農會|漁會|基金會|財團法人|籌備會|剛成立|新成立|第一次|首次|解散|財產處分|帳冊遺失|獎金|紅利|酬勞|薪資/.test(t))return null;
 const fresh=/^(?:另問|另案|換題|新題|換一題|換個問題|重新問)/.test(t);
 const follow=!fresh&&prior?.explicitFilingClock&&/^(?:那|補充|更正|所以|再問)/.test(t);
 if(!scopes.test(t)&&!follow)return null;
 if(/補助|核銷|勸募|社區發展|公會|工會|合作社|稅|罷免|改選|聯席|逾期|(?:漏|補)報|(?:漏|補)送|(?:沒(?:有)?|尚未|未|不)(?:正式)?通過|否決|追認|延後|延期|會計師|依公文|限期改善/.test(t))return null;
 if(!/(?:多久|何時|幾天|幾日|時點|期限|哪一天|哪天|從哪|多快|什麼時候|要不要.{0,9}(?:天|日)|一定.{0,9}(?:天|日)|也要一起備查)/.test(t))return null;
 const fromAgency=/(?:送(?:件|縣府|主管機關|原主管機關|機關|承辦)|報(?:備|縣府|主管機關)|備查|核備|交(?:縣府|主管))/.test(t);
 if(!fromAgency&&!(follow&&/從哪|哪一天|紀錄|三十|30/.test(t)))return null;
 const clean=t.replace(/(?:不是|並非|不問|不談)(?:在|要)?(?:問)?(?:上年度|年度|去年的?)?(?:決算|報表(?:的)?(?:期間|涵蓋期間)|涵蓋期間)(?=[,，、。；;]|也|是|而是|$)/g,'');
 const rawAnnual=/(?:年度(?:會計報告|決算)|上年度.{0,4}(?:決算|報告)|去年.{0,7}(?:帳|決算)|年度終了後的報告)/.test(clean);
 const interimOnly=/(?:期中|(?:今年|本年).{0,6}上半年|每月|每一季).{0,9}(?:收支|表|帳|報表)/.test(clean)&&!rawAnnual;
 const noMeeting=/(?:還沒|沒有|尚未|沒)(?:開|召開)(?:過)?(?:會員(?:代表)?)?大會/.test(clean);
 const positiveVote=/(?:會員(?:代表)?大會|大會)[^,。;!?]{0,14}(?:已經|已|有|剛|確實|正式|都)(?:審查(?:並)?|看過也|經|表決)?(?:通過|點頭|同意|過關)|經(?:會員(?:代表)?大會|大會)(?:已|正式)?通過|(?:會員(?:代表)?大會|大會)(?:已經|已)?(?:通過了|過了|點頭了|通過後)|給大會(?:點頭|過關)/.test(clean);
 const afterMeetingFrame=/(?:已經|已|業已|確實|正式)(?:在|於)(?:會員(?:代表)?大會|大會)(?:正式|表決|決議)?(?:通過|同意)/.test(clean);
 const notPassedYet=/(?:尚未|還沒(?:有)?|未曾|沒有|並未|不曾)(?:在|於)(?:會員(?:代表)?大會|大會)(?:正式|表決|決議)?(?:通過|同意)/.test(clean);
 const minutes=/(?:閉會|散會)後(?:三十|30)日.{0,9}(?:那一份|那份|同一份)|大會.{0,9}(?:紀錄|記錄)|(?:會員(?:代表)?大會|閉會後).{0,14}(?:紀錄|記錄)|(?:紀錄|記錄).{0,10}(?:閉會|大會)/.test(clean)&&!/理事會.{0,8}(?:紀錄|記錄)|監事會.{0,8}(?:紀錄|記錄)/.test(clean);
 const refs=[ref(11,'社會團體財務處理辦法第11條：編造與報備'),ref(12,'人民團體會務輔導辦法第12條：會議紀錄','D0020094')];
 const mk=(kind,title,summary,steps)=>({direct:true,category:'一般協會｜送件時間',title,summary,steps,refs,annualAccountsContext:{explicitFilingClock:kind,raw:t,stage:kind==='approved'?'approved':'unknown'},questionState:{focus:'compound'}});
 if(interimOnly&&noMeeting)return mk('interim','只有期中收支，不套大會閉會後三十日','如果只是理事會這次查看今年的期中收支，且沒有召開會員（代表）大會，就不適用「大會會議紀錄閉會後三十日內報備」。期中表也不是年度決算。',[['先確認有沒有個別送件要求','平常期中收支依團體程序留存；若主管機關來文、補正通知或該報表規定另有期限，依該要求辦理，不自行套三十日。']]);
 if(!notPassedYet&&((rawAnnual&&(positiveVote||afterMeetingFrame)&&!noMeeting)||follow&&prior.explicitFilingClock==='approved'&&!noMeeting&&!interimOnly)){
  if(/不確定|不知道有沒有|未經|還沒(?:過|通過)|沒有(?:審查|表決)/.test(clean))return null;
  const note='一般協會年度決算經會員（代表）大會通過後，就報原主管機關備查。財務處理辦法第11條沒有另訂「大會後幾日內」的全國統一期限；請儘速送，若主管機關來文有明定期限，就照來文。';
  return mk('approved','決算通過後就送，與大會紀錄期限分開',note+(minutes?' 這是兩份資料。會員（代表）大會會議紀錄則從該場閉會起算三十日內報備。':''),[
   ['要送的是通過的決算','保留決算、監事會審核資料及大會通過紀錄，按原立案主管機關需要的表件辦理。可核對是否同送，但不能把提交一份當成另一份也已完成。'],
   ['三個月是編造期限；三十日是大會紀錄','年度終了後三個月內是理事會編造上年度報告的時間，不是大會通過後的送件期限。會員（代表）大會紀錄另於閉會後三十日內備查。']]);
 }
 return null;
}

// A calendar delay and an actual negative vote have opposite consequences.
// Treat only a clearly affirmed fact (not merely the presence of 聯席) as a stage.
// Identify which body actually returned the accounts. A request to "count it
// as approved" supplies no evidence of a vote. County attachment correction
// also does not undo an independently affirmed assembly decision.
function annualReturnParty(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>470)return null;
 const fresh=/^(?:另問|另外|新(?:的|一)?題|換(?:一|個)?(?:題|問題)|重問)/.test(q);
 const follow=!!(prior?.raw&&(prior.annualVoteStatus===true||/年度決算|決算|財報|去年.{0,7}帳/.test(prior.raw))&&!fresh&&/^(?:更正|補充|剛才|其實|那)/.test(q));
 const t=q.replace(/(?:不是|並非|不問)(?:一般)?(?:合作社|工會|工商公會|商業同業公會)(?=[,.。;!?、]|$)/g,'');
 if(!follow&&!/(?:一般|普通)協會|社會團體|我們是(?:一般)?社團(?=[,.。;!?、]|$)/.test(t))return null;
 if(/合作社|社員|公會|工會|社區發展協會|基金會|補助|核銷|解散|清算|改選|罷免|選舉|起訴/.test(t))return null;
 if(!(follow||/決算|(?:年度|上年度|去年).{0,7}(?:帳|財報|報表|收支|會計報告)/.test(t)))return null;
 const disputed=/退回|退件|退文|打回|補正|補附件|補上?(?:一份|原(?:附件|資料))|漏附|補件|視同|算(?:是|成|作)?(?:會員)?大會通過|寫成.{0,8}(?:通過|點頭)|當成.{0,8}通過|大會.{0,12}沒讓.{0,8}過|不是天災延期|(?:否決|沒通過|表決沒過).{0,12}(?:紀錄|記錄|替代)/.test(t);
 if(!disputed)return null;
 const clauses=t.split(/[,.。;!?、]/).filter(Boolean);
 const hypothetical=/^(?:那|另外|另|再)?(?:但)?(?:若|要是|假如|假設|如果|萬一|例如)/;
 const asIf=/(?:能不能|可不可以|是否|能否|可否|可以|想|想要|要不要|有人說)(?:.{0,8})(?:視同|當成|當作|算作|算成|寫成)|(?:視同|當作|當成|寫成|算成)/;
 const neg=/^(?:先說|另外)?(?:不是|並非|不問|而非|也不是)/;
 const real=clauses.filter(c=>!hypothetical.test(c)&&!neg.test(c)&&!/不確定|不知道|尚未確認|是否已|不曉得/.test(c));
 const facts=real.filter(c=>!asIf.test(c));
 const assembly=/會員(?:代表)?(?:大會|會)|大會/;
 const approval=/(?:大會|會員大會).{0,17}(?:正式(?:表決|決議)?通過|完成表決並(?:正式)?通過|確實(?:已經)?(?:表決)?通過|已(?:經)?(?:合法|正式|表決|開會並)?通過|表決通過(?:了|後)?|追認通過)|(?:已|確實|確定)在(?:會員)?大會.{0,12}(?:表決|決議)(?:並|且|已)?(?:正式)?通過/;
 const defeat=/(?:大會|表決|投票).{0,18}(?:否決|沒有(?:正式)?通過|沒(?:讓.{0,10}過|通過|過)|未通過|打回|退回)|(?:被|由)(?:會員(?:代表)?)?大會(?:當場|直接|表決)?(?:否決|退回|打回)|(?:表決|投票)(?:沒過|未過|未通過|不通過|沒通過)/;
 const noteCounty=/(?:縣府|縣政府|主管機關|承辦).{0,16}(?:要求|通知|來函|叫|請|退件|退回|退文|補正|補件)|(?:收到|依|有)補正函/;
 const noVote=/(?:沒|未|不)(?:有|曾|經|讓|能)?(?:正式|依法|完成|表決|決議){0,2}通過|否決|未追認|尚未|沒有表決/;
 const approved=facts.some(c=>approval.test(c)&&!noVote.test(c));
 const denied=facts.some(c=>defeat.test(c)&&!noteCounty.test(c));
 const county=facts.some(c=>noteCounty.test(c));
 const held=facts.some(c=>assembly.test(c)&&/已(?:經)?開|有開|開完|開過|閉會|開成|確實開|(?:投票|表決)(?:當場)?否決|(?:表決)?沒通過/.test(c));
 const noMeeting=facts.some(c=>/(?:颱風|天災|大會|這場會).{0,17}(?:確實)?(?:沒開成|沒如期開|未能如期|開不了|根本沒開)/.test(c));
 const vagueReturn=facts.some(c=>/(?:決算|(?:去年|上年度).{0,7}(?:帳|財報)).{0,10}(?:退回|打回|退件)/.test(c));
 const recorded=['大會紀錄另算','原會員（代表）大會紀錄應在該次實際閉會後30日內照實報備，不從縣府補件或重新審議日期起算。'];
 const unchanged=['只補原資料，不改決議內容','如果縣府只要補原已審過的附件或資料格式，由團體依補正函列的項目及期限補同一版本，留存原大會決議、監事會審核結果和送件紀錄；不猜縣府給了幾天。'];
 const revised=['金額或內容實質更動','不能用形式補件代替重新審議。先由理事會核對修正的決算資料，送監事會審核，再依法提會員（代表）大會通過後報備。'];
 const refs=[ref(11,'社會團體財務處理辦法第11條：決算及延後例外'),ref(34,'人民團體法第34條：監事審核與大會','D0050091'),ref(12,'人民團體會務輔導辦法第12條：原大會紀錄','D0020094')];
 const mk=(stage,title,summary,steps)=>({direct:true,guarded:true,category:'一般協會｜年度決算與補正',title,summary,steps,refs,annualAccountsContext:{raw:q,stage,annualVoteStatus:true},questionState:{focus:'compound'}});
 if(approved&&county&&!denied&&!noMeeting)return mk('approved','大會已通過：區分縣府補件與重審','縣府只要求補原附件或格式，不因補件就一定要重開會員大會。金額或內容有實質更動則另循審議程序。',[unchanged,revised,recorded]);
 if(denied&&!approved&&!noMeeting){
  const ret=[['大會否決不能由理監事替代','寫明未通過的原決議。不得把後來的理監事同意、收件或請求視同通過，當成會員大會已正式通過。'],revised,recorded];
  if(clauses.some(c=>hypothetical.test(c)&&/(?:已通過|正式通過|縣府.{0,16}補)/.test(c)))ret.push(unchanged);
  return mk('rejected','大會未通過，不報成已通過','不能把被大會否決的決算寫成已通過。理監事同意不能取代大會決議；原大會紀錄仍照實送。',ret);
 }
 if(held&&((vagueReturn&&asIf.test(t))||(approved&&denied))){
  return mk('unknown','先確認是大會否決，還是縣府補件','你問的是能否視同大會通過，這不代表已有合法的大會決議。先查原表決紀錄及縣府來文；理監事同意不能取代會員大會。',[['哪一方退回？','若是會員大會否決，先修正、送監事會審核再依法提大會。若已合法通過且只被縣府要求補原附件或格式，依補正函辦，不一律重開。'],recorded]);
 }
 return null;
}

// Distinguish an actual closed assembly with no vote from a cancelled assembly.
function spokenAssemblyStage(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>410)return null;
 const follow=prior?.spokenAssemblyStage===true&&/^(?:更正|其實|補充|那|所以)/.test(q);
 if(!follow&&!/(?:一般|普通)協會|(?:一般|普通)?社會團體|我們(?:是|的)?協會/.test(q))return null;
 if(/合作社|商業會|公會|工會|社區發展協會|農會|漁會|基金會|補助|核銷|罷免|改選|解散|章程修正|居民個資/.test(q))return null;
 if(!follow&&!/決算|年度.{0,4}會計報告|去年的?(?:帳|財報|收支)/.test(q))return null;
 if(!/報|交|送|備查|追認|紀錄|記錄|期限|多久|起算/.test(q))return null;
 const body=q.replace(/(?:不是|並非)(?:會員(?:代表)?大會)?(?:開了|開完|散會)(?:但|卻|後)?(?:沒(?:有)?|未)(?:正式)?(?:表決|投票)(?=[,.。;!?、]|而是|$)/g,'');
 const parts=body.split(/[,.。;!?、]/).filter(c=>!/(?:如果|假如|假設|不確定|不知道|不清楚|不曉得|是否有|是不是有)/.test(c));
 const noVote=/(?:票|表決票)(?:根本|壓根|都|一張都|從頭到尾)?(?:沒(?:有)?|未)(?:投|拿來投)|(?:沒(?:有)?|未)(?:正式)?(?:投票|表決)|連票都沒投/;
 const yesVote=/(?:大會|會員).{0,12}(?:正式|依法|已經|確實)(?:投票|表決|決議)?(?:通過|追認)|(?:後來|更正|其實).{0,14}(?:投票|表決|決議)(?:後)?(?:確實|依法|正式|已)?通過/;
 const noMeet=/(?:會員(?:代表)?大會|大會)(?:其實|當天|後來|至今|根本|完全|還|尚|壓根){0,4}(?:沒(?:有)?|未)(?:如期)?(?:召開|開(?!完|過|了|的)|舉行)|(?:根本|完全|到現在)(?:沒(?:有)?|未)(?:開|召開)(?:會員(?:代表)?大會|大會)/;
 const held=/(?:會員(?:代表)?大會|大會)(?:確實|實際|已經|已|真的|當天)?(?:開完|開了|閉會|散會)|(?:該場|這場|那場)(?:已經|確實|已)?(?:閉會|散會)/;
 const mentionsVote=parts.some(c=>noVote.test(c)&&!/(?:不是|並非).{0,10}(?:沒投|沒表決|沒投票)/.test(c)
  &&(!/(?:理事會|監事會|聯席會)/.test(c)||/(?:理事會|監事會|聯席會).{0,12}(?:會員(?:代表)?大會|大會)/.test(c)));
 if(/(?:兩場|兩次|另一次|另場).{0,10}(?:會員(?:代表)?大會|大會)|(?:會員(?:代表)?大會|大會).{0,8}(?:兩場|兩次|各場)/.test(body)&&!/理事會|監事會/.test(body))return null;
 const hasNotMet=parts.some(c=>noMeet.test(c)&&!/(?:不是|並非).{0,12}(?:沒開|沒有開|未召開)/.test(c));
 const bothClosed=/理事會|監事會/.test(body)&&/會員(?:代表)?大會/.test(body)&&parts.some(c=>/兩場(?:都|皆)(?:有)?(?:實際|確實)?(?:閉會|散會|開完)/.test(c));
 const hasMet=parts.some(c=>held.test(c))||bothClosed;
 if(parts.some(c=>yesVote.test(c)))return null;
 if(hasNotMet&&hasMet)return null;
 const unheld=hasNotMet&&(follow||/追認|理事會.{0,14}監事會|理監事|聯席/.test(body));
 const notVoted=(hasMet||follow&&prior.stage==='rejected')&&mentionsVote&&!hasNotMet&&/(?:票.{0,8}沒投|連票都沒投|紀錄|記錄)/.test(body);
 if(!unheld&&!notVoted)return null;
 const steps=unheld?[
  ['年度決算','確實未能如期召開，依第11條可先由理事會與監事會分別正式通過，或經合法召開的理監事聯席會議通過；仍須由會員（代表）大會追認，追認後再報原主管機關備查。'],
  ['沒有實際開會，不起算大會紀錄30日','先保留取消或延期事實，不補寫不存在的決議或閉會日。之後實際召開的大會，會議紀錄從那場實際閉會後30日內報備。']
 ]:[
  ['大會紀錄照實送','寫明討論過、未表決，不要寫成否決或通過。這場的大會紀錄另自實際閉會後30日內報原主管機關備查，不等下次決算審議。'],
  ['年度決算另處理','按程序確認監事會審核後，再提會員（代表）大會，合法通過後才報決算備查。不能用送大會紀錄、主席簽名或理監事的決議代替。']
 ];
 if(!unheld&&/兩場|兩份|兩個會議|理事會.{0,10}紀錄|監事會.{0,10}紀錄/.test(body))steps.push(['理事會、監事會紀錄另處理','一般應留存，不把大會閉會後30日的期限套在所有理事會、監事會紀錄；有另需報備的決議或主管機關依法要求，再按其規定辦理。']);
 return {direct:true,guarded:true,category:'一般協會｜決算與大會紀錄',
 title:unheld?'大會沒開：決算要等大會追認':'大會已開、沒有投票：決算還沒通過',
 summary:unheld?'既然這場會員大會沒有召開，不能直接報決算，也沒有這場大會的閉會日起算。':'大會紀錄要照實報；決算沒表決，就不能當成大會已通過報備。',
 steps,refs:[ref(11,'社會團體財務處理辦法第11條：決算通過與追認'),ref(12,'人民團體會務輔導辦法第12條：大會紀錄','D0020094')],
 annualAccountsContext:{raw:q,stage:unheld?'unheld':'rejected',spokenAssemblyStage:true},questionState:{focus:'compound',domain:'annual-finance-filing'}};
}


// A known annual vote is not itself a request about the accounts. Resolve
// explicit questions about the completed assembly record before finance.
function explicitAssemblyRecessOrClose(t,prior){
 t=t.replace(/(?:不是|並非|不問)(?:要問|在問)?(?:商業同業公會|商業公會|工業同業公會|公會)(?:的)?(?=[,;。!?、]|$)/g,'')
  .replace(/(?:商業同業公會|商業公會|工業同業公會|公會)(?:這次|暫時|這一輪)?先不問(?=[,;。!?、]|$)/g,'');
 if(t.length>300||/合作社|社員|公會|工會|商業會|基金會|財團法人|理事會|監事會|聯席|法院|分開兩場|另開一場|改選|選舉|罷免|名冊|補件|公開|保存|銷毀/.test(t))return null;
 const scope=/(?:一般|普通)?協會|社會團體/.test(t)&&/會員(?:代表)?大會|大會/.test(t);
 const follow=prior?.recessMinutesClock===true&&/^(?:更正|我說錯|我剛說錯|其實)/.test(t)&&!/另問|換題|另一場|重新召開/.test(t);
 if(!scope&&!follow){
  if(/(?:一般|普通)協會|我們協會/.test(t)&&/吃飯|午休|中場休息|同一場.{0,8}接著開/.test(t)&&/紀錄|記錄/.test(t)&&/備查|期限|起算/.test(t))return {direct:true,guarded:true,category:'一般協會｜先確認會別',title:'先確認開的是會員大會還是理事會',summary:'如果是同一場會員大會暫停後續開，尚未正式閉會，紀錄備查的30日還沒開始。若是理事會或監事會，紀錄原則自行留存；依法須核辦的事項另外報。你這場是哪一種會？',refs:[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094')],annualAccountsContext:null,questionState:{focus:'minutes-signature-clock',domain:'annual-finance-filing'}};
  return null;
 }
 const noVote=/(?:決算|財報|去年(?:的)?帳|年度帳).{0,10}(?:(?:只有|只(?:是|有)?)(?:口頭)?(?:報告|念(?:一)?下|說明|讀(?:一)?下|宣讀).{0,4})?(?:沒有|沒|未)(?:表決|舉手|投票|投)(?!票(?:通過|過關))/.test(t);
 const retainedNoVote=follow&&/(?:不變|照舊|維持|跟原來一樣)/.test(t)&&prior.recessRejected===true;
 const separateAsk=(noVote||retainedNoVote)&&/紀錄|記錄|議事錄/.test(t)&&/要等|等下回|等下次|等決算|各要怎麼|各怎麼|各自|怎麼處理/.test(t);
 const asks=separateAsk||(/紀錄|記錄|議事錄|報備|備查/.test(t)||/閉會後(?:三十|30)日/.test(t)||(scope&&/閉會|散會|續開/.test(t)&&/何天起算|哪一天算/.test(t)&&!/決算|收件|通知/.test(t)))&&/從哪|從何|起算|期限.{0,7}(?:跑|開始)|開始.{0,5}(?:算|跑|了|沒)|要不要.*報|一起報|一併送|可以.{0,6}送|現在.{0,6}(?:算|送)|三十|30|幾[天日]|何時|什麼時候|晚點報/.test(t);
 if(!asks||/如果|假如|(?:主席|會長).{0,9}(?:簽名|簽字|才簽)/.test(t))return null;
 const statusUnknown=/(?:不知道|不確定|不清楚|無法確認|沒說).{0,16}(?:閉會|散會|同一場續開)|是否真的閉會|還是.{0,10}(?:閉會|散會)/.test(t);
 if(statusUnknown&&/先停|休會|暫停|休息|續開/.test(t))return {direct:true,guarded:true,category:'一般協會｜大會紀錄期限',title:'先確認是同一場休會還是真正閉會',summary:'現在還不能定起算日。請確認主席是否已宣告這場會員大會正式閉會，還是同一場只是休息、之後續開。只有正式閉會才開始計算30日；暫停不算。',steps:[['可先看會議紀錄','留存主席宣告、實際日期及同一場續會的資料，不把未知狀態記成已閉會。']],refs:[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094')],annualAccountsContext:{minutesSignatureClock:true,recessMinutesClock:true},questionState:{focus:'minutes-signature-clock',domain:'annual-finance-filing'}};
 if(statusUnknown)return null;
 const dt='((?:[0-9]{2,4}年)?[0-9]{1,2}月[0-9]{1,2}[日號])';
 const positive=new RegExp(dt+'(?:會員(?:代表)?大會|大會|接續同一場並|接續同場並|才|也|並|確實|正式|實際|當天|已(?:經)?){0,7}(?:閉會|散會)');
 const positiveDates=[...t.matchAll(new RegExp(positive.source,'g'))].filter(m=>!/(?:不是|並非|不是在|沒有在|並未在|還沒到)(?:於|在)?$/.test(t.slice(Math.max(0,m.index-12),m.index))).map(m=>m[1]);
 const distinctDates=[...new Set(positiveDates)];
 if(distinctDates.length>1)return null;
 const closeFacts=t.replace(/(?:還沒|尚未|沒有|並未|未|還不確定是否|是否已|有無)(?:宣布|宣告)(?:本場|本次|這場|全場|整場|會員(?:代表)?大會|大會|正式){0,5}(?:正式)?(?:閉會|閉幕|散會)/g,'').replace(/(?:不是|並非|尚未|還沒|沒有|並未|未)(?:已經|已|正式|就|才|實際){0,3}(?:閉會|閉幕|散會|休會)/g,'');
 const clearClose=/(?:已經?|確實|實際|宣布|宣告)(?:本場|本次|這場|整場|全場|普通協會|一般協會|會員(?:代表)?大會|大會|已經|已|正式|依法|現在|下午|今天|從){0,7}(?:正式)?(?:閉會|閉幕|散會)|(?:今天|下午|今日|剛才|本場)(?:已|已經|確實|正式){1,3}(?:閉會|閉幕|散會)/.test(closeFacts);
 const closeLater=/(?:下午|隔天|次日|翌日)才(?:正式)?(?:(?:宣布|宣告)(?:本場|這場|大會|正式){0,3})?(?:閉會|散會)/.test(closeFacts)||(follow&&/(?:正式閉會|正式散會)[,，;；、是]{1,3}(?:是)?(?:隔天|次日|翌日|下午)才(?:正式)?(?:宣布|宣告)/.test(closeFacts));
 const actual=distinctDates[0]??(clearClose||closeLater?'該場':null);
 const negation=/(?:不是|尚未|還沒|沒有|並未)(?:已(?:經)?|正式|就|才|實際){0,3}(?:閉會|閉幕|散會)/.test(t);
 const samePause=/(?:宣布|宣告|只是|只|再|同一場|僅)(?:暫時)?休會|(?:暫停|繼續|接著|接續)(?:開)?(?:同一場|原本那一場)|(?:原本那一場|同一場)(?:再休會|繼續|再開|接著)|(?:中午|午間|午休|會中).{0,5}(?:休會|暫停|先停|休息)|(?:會員大會|大會).{0,5}(?:暫停|休息)|(?:只是|只|先)(?:休|歇)一下|(?:只是|只|先)(?:暫停|停一下|停一停)/.test(t);
 const continuation=/(?:下午|隔天|等一下|等下|稍後|回來|休息後|吃飯後|改日)(?:.{0,14})(?:續開|續會|同場|同一場|還有同場|接著開|繼續開|繼續原場)|(?:暫停|休會|休息).{0,14}(?:繼續原場|原班人馬續開|同場續開)/.test(t);
 const paused=!actual&&((samePause&&(negation||continuation||/(?:只是|僅)休會.{0,8}(?:續|再開)/.test(t)||/只(?:停一下|宣布休會)|(?:暫停|宣布休會).{0,8}(?:同一場|隔天|再開)/.test(t)))||continuation&&/吃飯|中場休息/.test(t)||samePause&&/(?:中午|午間|午休).{0,5}(?:暫停|休會|先停)/.test(t));
 if(!paused&&!actual&&noVote&&separateAsk&&continuation)return {direct:true,guarded:true,category:'一般協會｜大會紀錄與未表決決算',title:'先分開辦紀錄與決算',summary:'決算沒表決，不算通過。大會紀錄不必等下次表決；若這場已正式閉會，從實際閉會後30日內報備，不從午休算。請確認這場最後是否已正式閉會；若要算最後一天，再提供閉會日。',refs:[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094'),ref(11,'社會團體財務處理辦法第11條：決算備查')],annualAccountsContext:{minutesSignatureClock:true,recessMinutesClock:true,recessRejected:true},questionState:{focus:'minutes-signature-clock',domain:'annual-finance-filing'}};
 if(!paused&&!actual)return null;
 const correctionKeeps=follow&&/其他|不變|照舊/.test(t);
 const rejected=noVote||retainedNoVote||/(?:決算|財報)(?:案|當天)?(?:尚未|還沒|並未|未|沒有|沒)(?:通過|過|表決|投票|投)|(?:決算|財報)(?:案)?(?:被|遭)否決/.test(t)||(correctionKeeps&&prior.recessRejected===true);
 const refs=[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094')];
 const steps=[['按實際經過記錄',paused?'記下各場次日期、休會及已表決的結果；確實是同一場尚未閉會，第一次休會不當閉會。':'先依實際日期、出缺席和表決結果留存資料，不從先前休會或補寫紀錄那天起算。']];
 if(rejected){steps.push(['決算及監事審核結果另處理','據實區分未表決或表決未通過，不得申報成已通過。必要時先更正並由監事會審核，再將決算與審核結果一併提會員大會；通過後才報主管機關備查。']);refs.push(ref(34,'人民團體法第34條：決算審核','D0050091'),ref(11,'社會團體財務處理辦法第11條：決算備查'));}
 return {direct:true,guarded:true,category:'一般協會｜大會紀錄期限',title:'休會不是閉會',summary:(paused?'確實只是同一場會員大會休會，閉會後30日的備查期限尚未開始。':(actual==='該場'?'以該場實際正式閉會為準，':'以你說的 '+actual+' 正式閉會為準，')+'該場會議紀錄在閉會後30日內報主管機關備查。')+(rejected?(noVote?' 決算沒表決，不能當成已通過；大會紀錄不必等決算。':' 決算沒通過，不能把它當成已通過送件；大會紀錄不必等決算。'):''),steps,refs,annualAccountsContext:{minutesSignatureClock:true,recessMinutesClock:true,recessRejected:rejected},questionState:{focus:'minutes-signature-clock',domain:'annual-finance-filing'}};
}
function meetingMinutesClockWithLateSignature(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const explicit=explicitAssemblyRecessOrClose(t,prior); if(explicit)return explicit;
 if(!t||t.length>300||/合作社|公會|工會|基金會|商業會|議會|改選|選舉|罷免|補件|涉及訴訟|股份|會址|名冊|工業會|理事會|監事會|聯席|法院法人|法人登記/.test(t))return null;
 const scope=/(?:一般|普通)協會|(?:一般|普通)?社會團體/.test(t)&&/會員(?:代表)?大會/.test(t);
 const follow=prior?.minutesSignatureClock===true&&/^(?:更正|我剛說錯|其實)/.test(t)&&!/另問|換題|換個問題/.test(t);
 if(!scope&&!follow)return null;
 const asks=/從哪|從何|開始算|起算|多久內|哪天|(?:報|送)縣府|等決算|開始了嗎/.test(t);
 if(!asks)return null;
 const paused=/(?:不是|還沒|尚未|沒有)(?:已經?|正式|就|才)?(?:閉會|散會)/.test(t)&&/宣布休會|繼續開|接著開|下次要繼續/.test(t);
 if(paused){
  return {direct:true,guarded:true,category:'一般協會｜大會紀錄期限',title:'會議休息和正式閉會不同',summary:'如果只是同一場會員大會暫停、確實尚未正式閉會，這場會議的紀錄備查30日尚未開始算。',steps:[['先保留休會事實','照原紀錄確認只是暫停，沒有把未決議事項寫成已通過；等該場正式閉會後，再依第12條向原主管機關報備。']],refs:[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094')],annualAccountsContext:{minutesSignatureClock:true},questionState:{focus:'minutes-signature-clock'}};
 }
 if(!scope||!/(?:紀錄|記錄|議事錄|會議那份)/.test(t)||!/主席.{0,12}(?:簽名|簽字|簽)|(?:才|先|後)簽|簽好了|讓主席簽|主席簽/.test(t)||!/閉會|散會|結束/.test(t)||/尚未閉會|還沒閉會|是否真的閉會|不確定|沒開|會議取消/.test(t))return null;
 const dates='(?:民國)?(?:\\d{2,4}年)?(?:\\d{1,2}月)?(?:\\d{1,2}|[一二兩三四五六七八九十]{1,3})(?:日|號)';
 const closedDate=new RegExp('('+dates+')(?:會員(?:代表)?大會|一般協會|普通協會|大會|已(?:經)?|才|就|正式|確實|當天){0,6}(?:閉會|散會|結束)');
 const matches=[...t.matchAll(new RegExp(closedDate.source,'g'))].filter(m=>!/(?:不是|並非|不在)(?:才|在)?$/.test(t.slice(Math.max(0,m.index-8),m.index)));
 const actual=matches.length===1?matches[0][1]:null;
 const rejected=/(?:決算|財報).{0,6}(?:沒通過|未通過|沒表決|遭否決)/.test(t);
 const steps=[['據實整理會議紀錄','載明實際日期、出缺席與各項決議，保留真實簽名日；不要以主席較晚簽名或後來補送重算。']];
 if(rejected)steps.push(['沒過的決算不要等重開才送紀錄','先照實記載決算未通過，按原閉會起算報紀錄。決算修正與監事審核、再提大會及通過後報備是另一件事。']);
 return {direct:true,guarded:true,category:'一般協會｜大會紀錄期限',title:'從真正閉會起算，不從主席簽名起算',summary:(actual?'以你說實際閉會的 '+actual+' 為準。':'以這場會員大會實際閉會日為準。')+'閉會後30日內向原主管機關報會議紀錄備查，不從主席後簽之日開始算。',steps,refs:[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094'),...(rejected?[ref(11,'社會團體財務處理辦法第11條：決算通過與備查')]:[])],annualAccountsContext:{minutesSignatureClock:true},questionState:{focus:'minutes-signature-clock'}};
}
function completedAssemblyMinutesAndAccounts(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>240||!/(?:一般|普通)協會|(?:一般|普通)?社會團體/.test(t))return null;
 if(/合作社|社員|公會|工會|基金會|財團法人|社區發展協會|法人登記|理事會|監事會|聯席|補助|勸募|改選|罷免|選舉|流會|休會|移會|改期|場地|延會|沒(?:有)?開成|(?:還沒|尚未|未)散會|更正|簽名|逾期|補件|保存|銷毀|編(?:製|造)|期間|表格|怎麼填|幾月/.test(t))return null;
 if(!/(?:會員(?:[（(]?代表[）)]?)?大會|大會)(?:已經|已|昨天|前天|今早|剛剛|剛|昨晚){0,2}(?:開完|閉會|散會|散了|結束)|(?:昨天|前天|剛剛)(?:已經|已)?(?:開完|閉會|散會)|(?:已經|已|剛剛)開完(?:會員(?:代表)?大會|大會)/.test(t))return null;
 const ask=/紀錄|記錄|議事錄/.test(t)&&/(?:多久|幾天|幾日|何時|什麼時候|期限|從何時|最慢)/.test(t)&&/送|交|報|備查/.test(t);
 if(!ask||(!account.test(t)&&!/財報/.test(t)))return null;
 const reject=/(?:決算|財報|去年.{0,6}帳)[^,。;?!]{0,6}(?:(?:還沒|未|沒有|沒)(?:正式)?(?:表決|通過)|不通過|被否決)/.test(t);
 const affirm=/(?:已經|業已|並|已|正式)(?:由會員|由大會|表決){0,1}(?:通過|同意)(?:去年|上年度|年度|決算)|(?:決算|財報|去年.{0,4}帳)[^,。;?!]{0,6}(?:已(?:經)?通過|會員都點頭了|表決通過)/.test(t);
 const wantsAccounts=/(?:決算|財報|那份帳)[^,。;?!]{0,14}(?:一起送|一併送|一起報|當(?:成|作)(?:大會)?(?:已)?通過|能不能送|要不要送|怎麼辦|是否可送|可以送)/.test(t);
 if(!reject&&!affirm||reject&&affirm)return null;
 if(/決算[^,。;?!]{0,10}(?:何時|幾天|幾日|多久)(?:內)?(?:報送|報備|送)|(?:何時|幾天|幾日|多久)[^,。;?!]{0,8}送(?:年度)?決算/.test(t)&&!wantsAccounts)return null;
 const summary='會員（代表）大會的會議紀錄，要從該場實際閉會後30日內報原主管機關備查。';
 const steps=[['大會紀錄的期限','從實際閉會起算，不從整理、補簽或日後補審的日期起算；照實記載出席及表決結果。']];
 if(reject)steps.push(['年度決算尚未通過','不能把未表決或未通過的決算寫成已通過送備查。先據實報原大會紀錄，再按規定完成監事會審核與大會通過，之後另辦決算備查。']);
 else if(wantsAccounts)steps.push(['年度決算另依決議報備','監事會審核後經大會通過的正式決算，依社會團體財務處理辦法第11條辦理。不要把紀錄的30日當成年度決算的全國統一期限。']);
 return {direct:true,guarded:true,category:'一般協會｜大會紀錄與決算',title:'先報實際閉會紀錄，決算按表決結果另辦',summary,steps,
 refs:[ref(12,'人民團體會務輔導辦法第12條：大會會議紀錄','D0020094'),...(reject||wantsAccounts?[ref(11,'社會團體財務處理辦法第11條：決算通過與備查')]:[])],
 annualAccountsContext:{raw:t,stage:reject?'rejected':'approved'},questionState:{focus:'compound'}};
}

function annualVoteStatus(raw,prior){
 const minutes=completedAssemblyMinutesAndAccounts(raw);if(minutes)return minutes;
 const spoken=spokenAssemblyStage(raw,prior);if(spoken)return spoken;
 const returned=annualReturnParty(raw,prior);if(returned)return returned;
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>420)return null;
 const follows=Boolean(prior?.annualVoteStatus===true&&/^(?:更正|補充|那|所以|剛才|其實)/.test(q)&&!/(?:新的一題|換一題|另問|換個問題)/.test(q));
 const t=q.replace(/(?:不是|並非|不問)(?:合作社|一般合作社|工會|工商公會|商業同業公會)(?=[,.。;!?、]|$)/g,'');
 if(!follows&&!/(?:一般|普通)協會|(?:一般|普通)?社會團體|我們是(?:一般)?社團(?=[,.。;!?、]|$)/.test(t))return null;
 if(/合作社|社員|工會|公會|基金會|社區發展協會|補助|核銷|罷免|改選|選舉|解散|清算|章程修正|起訴|法院撤銷|漏送之外/.test(t))return null;
 const annual=/年度決算|年終決算|決算|年度.{0,3}會計報告|去年.{0,5}(?:帳|財報|收支)/;
 if(!(annual.test(t)||follows)||!/(?:會員大會|大會|理監事|聯席|追認|備查|報(?:備|縣府)|閉會)/.test(t))return null;
 const withoutOther=t.replace(/(?:不是|並非)(?:真的)?(?:大會)?(?:因[^,。;!?]{0,9})?(?:根本)?(?:沒(?:有)?開(?:成|不了)?|未能如期(?:召開)?|開不成|表決(?:否決|沒過)|(?:決算)?沒(?:有)?通過)(?=[,.。;!?、]|$)/g,'');
 const split=withoutOther.split(/[,.。;!?、]/).filter(Boolean);
 const alternatives=split.filter(c=>/^(?:另外)?(?:那)?(?:但)?(?:若|如果|假如|假設)/.test(c));
 const factual=split.filter(c=>!alternatives.includes(c));
 const rejection=/(?:決算|去年.{0,5}帳).{0,10}(?:被否決|未通過|沒過|沒通過|沒有表決通過|被.{0,7}(?:退回|打回))|(?:表決沒過|表決未通過|表決不通過|被否決|被打回|被退回)/;
 const delayed=/(?:大會.{0,17}(?:沒能如期召開|沒有如期召開|未能如期召開|沒開成|開不了|根本沒開)|(?:颱風|天災).{0,16}(?:不能如期|未能如期|無法如期|沒能如期|沒有如期|沒開成|開不了))/;
 const meeting=/(?:大會|會議).{0,10}(?:已(?:經)?開|開完|開過|開了|閉會|已召開)|(?:實際|確實|真的)開過|被會員大會(?:打回|退回|否決)/;
 const check=patterns=>factual.some(c=>patterns.test(c)&&!/不知道|不清楚|不確定|尚未確認|是否已|不曉得/.test(c));
 const no=check(rejection)&&(check(meeting)||check(/被會員大會(?:打回|退回|否決)/));
 const late=check(delayed);
 if(/(?:大會|會員大會)(?:後來|現在).{0,8}(?:已經|正式|確實)(?:通過|追認)|正反都不清楚/.test(t)||no&&late)return null;
 const stage=no?'rejected':late?'unheld':null;
 if(!stage)return null;
 const comparison=no&&alternatives.some(c=>delayed.test(c))&&!/末句是反例|最後是反例/.test(t);
 const steps=[['編製與送件是兩個時點','理事會在年度終了後三個月內編製上年度工作及會計報告。決算先送監事會審核，提大會時要附監事會的審核結果。三個月不是決算的統一送件期限。']];
 const notHeld=['大會確實沒能如期開','可先由理事會、監事會分別正式通過，或由依法召開的理監事聯席會議通過；之後提會員（代表）大會追認，追認後才報主管機關備查。既然這場沒開成，就不以原定會期起算大會紀錄期限。'];
 if(comparison||late)steps.push(notHeld);
 if(no){
  steps.push(['按原決議處理','把否決或未通過的結果如實記錄。理事會先補齊或修正，再送監事會審核修正後的版本，循章程與法定程序重提會員（代表）大會；不能拿理監事的同意或縣府收件代替。']);
  if(/資產負債表|漏.*報表/.test(t))steps.push(['缺件先核對','核對這個團體依法適用哪些會計報告與主管機關要求；應備的資產負債表若漏列，要補齊再送審。不能用對舊版的審核直接替代。']);
  steps.push(['原大會紀錄不等重提','原會員（代表）大會紀錄應從實際閉會後30日內向主管機關報備，後續補審或重提不重算原期限。逾期應依實況補辦，不倒填。']);
 }
 return {direct:true,guarded:true,category:'一般協會｜年度決算與備查',title:comparison?'大會沒開與決算未過：兩種情況分開':no?'大會已開但決算未通過':'大會確實延期：先審、追認，再報備',
 summary:no?'不能用理監事聯席決議取代會員大會，把被否決的決算當成已通過報備。原大會紀錄仍從實際閉會後30日內照實報備。':'大會確實未能如期召開，決算可以先經理事會及監事會分別正式通過，或由合法聯席會議通過；等會員大會追認後再報備。',
 steps,refs:[ref(11,'社會團體財務處理辦法第11條：決算及延後例外'),ref(34,'人民團體法第34條：監事會審核','D0050091'),ref(12,'人民團體會務輔導辦法第12條：會議紀錄','D0020094')],
 annualAccountsContext:{raw:q,stage,annualVoteStatus:true},questionState:{focus:'compound'}};
}

function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,''); if(!raw||raw.length>350)return null;
 try{const vr=typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer(raw,{}):null;if(vr&&vr.questionState&&vr.questionState.focus==='cross-1202r47')return null;}catch(e){} /* 交叉巡檢第47輪：決議違反章程撤銷、決算未經監事會審核直接送大會，讓給已核對的直接答案 */
 const choice=raw.match(select)?.[1]; if(choice&&!prior?.raw)return null;
 if(choice)return route(prior.raw,null,choice);
 if(/(?:去年|上年|前年)(?:度)?(?:都)?(?:沒|未)(?:有)?(?:開|召開)/.test(raw)&&/補開|補辦/.test(raw)&&/兩年|二年|2年|兩個年度/.test(raw))return null; /* 待確認 V-81：一次補兩年度，讓給 round-fixes 的 V-50 直接答案 */
 const forced=arguments[2];
 if(!forced){const status=annualVoteStatus(raw,prior);if(status)return status;}
 if(!forced){const failed=failedAssemblyAccounts(raw,prior);if(failed)return failed;}
 if(!forced){const joint=jointRatification(raw,prior);if(joint)return joint;}
 const assertion=correctedAssociationFinance(raw);
 const t=assertion||raw.replace(negative,'');
 if(/(?:不是|並非|不問)(?:一般|普通)?(?:協會|社會團體)|合作社|工會|公會|工商團體|家長會|農會|漁會|基金會|財團法人|社區發展協會|補助|核銷|清算|會計師簽證|籌備會|剛成立|新成立|首次|第一次|財產處分|帳冊遺失|監事會.*自己送|獎金|紅利|分紅|酬勞|薪水|薪資|發給理監事|發錢給/.test(t))return null; /* 第301輪：「決算有結餘可以發年終獎金給理監事嗎」問的是理監事無給職，不是決算程序 */
 const follow=!!prior&&!/^(?:重問|另問|另案|新題|換題|換一題|換個問題)/.test(t)&&/^(?:那|如果|更正|補充|後來|再問|其實|不是)/.test(t)&&process.test(t);
 if(!forced){const clock=explicitFilingClock(t,prior);if(clock)return clock;}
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
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.colloquialAnnualMinutes=colloquialAnnualMinutes;module.exports.spokenAssemblyStage=spokenAssemblyStage;module.exports.ordinaryFiscalClocks=ordinaryFiscalClocks;module.exports.failedAssemblyAccounts=failedAssemblyAccounts;module.exports.jointRatification=jointRatification;module.exports.minuteRuleStatus=minuteRuleStatus;module.exports.conflictingAssemblyMinuteDays=conflictingAssemblyMinuteDays;module.exports.distinctMinutes=distinctMinutes;module.exports.heldButUnapprovedAccounts=heldButUnapprovedAccounts;module.exports.correctedAssociationFinance=correctedAssociationFinance;module.exports.correctedCooperativeFinance=correctedCooperativeFinance;}else {root.verifiedColloquialAnnualMinutes=colloquialAnnualMinutes;root.verifiedSpokenAssemblyStage=spokenAssemblyStage;root.verifiedOrdinaryFiscalClocks=ordinaryFiscalClocks;root.verifiedAnnualVoteStatus=annualVoteStatus;root.verifiedFailedAssemblyAccounts=failedAssemblyAccounts;root.verifiedJointRatification=jointRatification;root.verifiedMinuteRuleStatus=minuteRuleStatus;root.verifiedConflictingAssemblyMinuteDays=conflictingAssemblyMinuteDays;root.verifiedDistinctMinutes=distinctMinutes;root.verifiedHeldButUnapprovedAccounts=heldButUnapprovedAccounts;root.verifiedOrdinaryAnnualAccounts=route;root.verifiedOrdinaryAnnualFilingClock=explicitFilingClock;root.correctedAssociationFinance=correctedAssociationFinance;root.correctedCooperativeFinance=correctedCooperativeFinance;}
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.meetingMinutesClockWithLateSignature=meetingMinutesClockWithLateSignature;module.exports.completedAssemblyMinutesAndAccounts=completedAssemblyMinutesAndAccounts;module.exports.spokenAssemblyStage=spokenAssemblyStage;module.exports.ordinaryFiscalClocks=ordinaryFiscalClocks;module.exports.failedAssemblyAccounts=failedAssemblyAccounts;module.exports.jointRatification=jointRatification;module.exports.minuteRuleStatus=minuteRuleStatus;module.exports.conflictingAssemblyMinuteDays=conflictingAssemblyMinuteDays;module.exports.distinctMinutes=distinctMinutes;module.exports.heldButUnapprovedAccounts=heldButUnapprovedAccounts;module.exports.correctedAssociationFinance=correctedAssociationFinance;module.exports.correctedCooperativeFinance=correctedCooperativeFinance;}else {root.verifiedMeetingMinutesClockWithLateSignature=meetingMinutesClockWithLateSignature;root.verifiedSpokenAssemblyStage=spokenAssemblyStage;root.verifiedOrdinaryFiscalClocks=ordinaryFiscalClocks;root.verifiedAnnualVoteStatus=annualVoteStatus;root.verifiedFailedAssemblyAccounts=failedAssemblyAccounts;root.verifiedJointRatification=jointRatification;root.verifiedMinuteRuleStatus=minuteRuleStatus;root.verifiedConflictingAssemblyMinuteDays=conflictingAssemblyMinuteDays;root.verifiedDistinctMinutes=distinctMinutes;root.verifiedHeldButUnapprovedAccounts=heldButUnapprovedAccounts;root.verifiedOrdinaryAnnualAccounts=route;root.verifiedOrdinaryAnnualFilingClock=explicitFilingClock;root.correctedAssociationFinance=correctedAssociationFinance;root.correctedCooperativeFinance=correctedCooperativeFinance;}
})(typeof window==='object'?window:globalThis);

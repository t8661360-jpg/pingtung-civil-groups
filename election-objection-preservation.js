(function(root){
'use strict';
const cite=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const e=n=>cite('人民團體選舉罷免辦法','D0050093',n),c=n=>cite('合作社選舉罷免辦法','D0050022',n);
const court={title:'最高行政法院：人民團體內部選舉與主管機關核備的區別',source:'https://www.judicial.gov.tw/tw/communique/dl-1016-4178862d025349198c6eeced26823c14.html'};
const association=/(?:一般|屏東|立案)?協會|社會團體|社團法人/;
const coops=/合作社/;
const election=/選舉|改選|開票|唱票|點票|投票|選票|選理|選社員代表|當選|算錯票|選務/;
const problem=/異議|干擾.{0,8}圈寫|妨礙.{0,8}投票|無效|保全|銷毀|沒當場提|不能當場提|原始檔|證據|賄選|買票|換選票|拿錯.{0,6}(?:票|張)|兩張選票|不用封|換投|餽贈|饋贈|請客|請.{0,6}吃飯|公告.{0,12}(?:算錯|漏)|重算|監票.{0,8}(?:反映|說)|向主席.{0,9}(?:提|反映|說)|有疑義/;
function announcedLate(t){
 const duration='(?:第)?(十[六七八九]|二十[一二三四五六七八九]?|三十[一二三四五六七八九]?|1[6-9]|[2-9][0-9]|[1-9][0-9]{2,3})(?:天|日)';
 const since='(?:結果(?:已經|已)?(?:正式)?(?:宣布|公布)|(?:正式)?(?:宣布|公布)(?:了)?(?:選舉)?結果)(?:之後|以後|之日起|起算|後|起|迄今|到今天|至今|到現在)?';
 const elapsed='(?:已經|已|到|至|過了|滿)?(?:'+duration+'|超過(?:十五|15)(?:天|日)|逾(?:十五|15)(?:天|日))';
 const startWithCount='(?:距(?:離)?|自|從)'+since.replace(/\(\?:之後.*$/,'')+'(?:算起|起算|至今|以來|過了|到現在|已經|已)?'+elapsed;
 const gate=new RegExp('(?:'+since+elapsed+'|'+startWithCount+')');
 return t.split(/[。！？；;?!，,]/).some(part=>gate.test(part)&&!/(?:尚未|還沒|沒有|未曾|不確定|不知道|不曉得|是否|假如|如果|倘若|預計|開票前|選前|備查後|網頁|網站|(?:天|日)(?:了)?嗎)/.test(part));
}
const bit=(source,yes,no)=>no.test(source)?false:yes.test(source)?true:null;
function associationPaperCustody(raw,previous){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const prior=previous?.scope==='association-paper-custody'?previous:null;
 if(!t||t.length>440||/合作社|信用社|信合社|工會|公會|股東|公職|管委會|另一次|另一起|(?:電子|網路|線上)(?:選票|投票)|不是紙本/.test(t))return null;
 const follow=prior&&/^(?:更正|只更正|只改|補充|確認)/.test(t)&&!/換(?:新)?題/.test(t);
 const paper=/紙本|紙票|紙本票/.test(t)&&/選票|紙本票|紙票|改選|選舉|選理監事/.test(t);
 const custody=/銷毀|清掉|丟掉|先封|只封|包封|保管|保存選票|選票已封/.test(t);
 if(!follow&&!(association.test(t)&&paper&&custody))return null;
 if(follow&&!/法院|爭訟|官司|選票|名冊|審定|寄票|任期|改選/.test(t))return null;
 let litigation=bit(t,/(?:爭訟|官司).{0,10}(?:未結|沒(?:有)?結束|還沒結束|還沒完|沒完|進行中)|(?:正在|還在|仍在).{0,5}(?:法院|訴訟|打官司)|有未結.{0,8}(?:爭訟|訴訟)|(?:還|仍)有(?:法院)?(?:爭訟|官司|訴訟)|案件進法院/,/(?:完全)?(?:沒有|並無|確無|無任何)(?:在法院|相關|任何|選舉)?(?:爭訟|官司|訴訟)/);
 if(/不確定.{0,8}(?:爭訟|官司)|不知道.{0,8}(?:爭訟|官司)|有無爭訟/.test(t))litigation=null;
 const ended=bit(t,/任期已(?:經)?(?:屆滿|滿|到)|任期到(?:了)?|任期屆滿且/,/任期(?:還|尚)?(?:未|沒)(?:屆滿|滿|到)/);
 const renewal=bit(t,/(?:已|已經|確實)(?:完成)?下一屆改選|新一屆已經選完|(?:新屆|下一屆)(?:已經|已|也)?(?:改選|選)(?:完|好)|(?:已|確實)?改選完(?:畢|成|了)?/,/(?:還沒|尚未|未曾)改選|下一屆尚未|下一屆還沒/);
 const count=(p,k)=>{
  const m=p.match(k);
  if(!m||/不確定|不知道|不清楚|未知|還是/.test(p))return null;
  return Number(m[1]);
 };
 const clauses=t.split(/[，,、。；;？！?!]/);
 const nominate=clauses.map(p=>count(p,/開票(?:日)?前(\d{1,3})(?:天|日).{0,12}(?:審定|審名冊|審資格|審會員)/)??count(p,/(?:審定|審名冊|審資格|審會員).{0,10}開票(?:日)?前(\d{1,3})(?:天|日)/)).find(x=>x!==null);
 const send=clauses.map(p=>count(p,/開票(?:日)?前(\d{1,3})(?:天|日).{0,12}(?:寄紙票|寄票|寄(?:出|送)?紙本|依名冊寄)/)??count(p,/^(\d{1,3})(?:天|日)前.{0,10}(?:寄紙票|寄票|寄(?:出|送)?紙本|依名冊寄)/)).find(x=>x!==null);
 const persisted={litigation:litigation??(follow?prior.litigation:null),ended:ended??(follow?prior.ended:null),renewal:renewal??(follow?prior.renewal:null),nominate:nominate??(follow?prior.nominate:null),send:send??(follow?prior.send:null)};
 const st=persisted, askObjection=/異議/.test(t)&&/十五|15|正式宣布|結果|期限/.test(t);
 const comm=/章程.{0,12}(?:紙本)?通訊|章程訂.{0,5}採用通訊|紙本通訊選舉/.test(t)||Boolean(follow&&prior.comm);
 const preserve=st.litigation===true?'不能自行銷毀：這次選舉爭訟還沒結，即使任期屆滿且下一屆改選已完成，也要保留封存的選票。':st.litigation===false&&st.ended===true&&st.renewal===true?'依你確認的三項事實（沒有爭訟、任期已屆滿、下一屆已完成改選），可由團體依規定自行銷毀。':'先保持封存。只有沒有爭訟，且任期屆滿、改選完畢，才可由團體依規定自行銷毀；任何一項未確認，先不要銷毀。';
 const steps=[['紙票整批包封，不只封有效票','全部紙本選票都要包封；封面寫團體名稱、屆次、職稱、張數、年月日，會議主席與監票員共同驗簽後，交由該團體妥為保管。']];
 const refs=[e(26)];
 if(comm){
  const list=st.nominate==null?'名冊須於開票日前至少45天由理事會審定；請確認實際提前幾天。':'開票前'+st.nominate+'天審定名冊，'+(st.nominate>=45?'符合45天的時點。':'不足45天。');
  const letters=st.send==null?'紙本票須在開票日前至少30天依名冊寄出。':'開票前'+st.send+'天寄票，'+(st.send>=30?'符合30天的寄送時點。':'不足30天。');
  steps.unshift(['紙本通訊選舉：審名冊與寄票分開',list+' '+letters+' 名冊供會員閱覽；選務辦法由理事會通過後實施，並報原主管機關備查。不能只憑達到某個時點判定整場是否合法。']);refs.push(e(23));
 }
 if(askObjection){
  steps.push(['異議期限另從正式宣布結果算',announcedLate(t)?'依你提供的正式宣布後日數，通常已超過15日；仍應核實日期、末日及是否已當場提出，不能據此斷定其他權利全失。':'還不能說15日已過。若你是出席參加選舉的會員或代表，以正式宣布結果日起算15日內書面向辦選舉的協會提出；請先確認正式宣布日期，不拿寄票、備查或票件保存日代算。']);
  refs.push(e(25));
 }
 return {direct:true,guarded:true,category:'一般協會｜紙本選票保存',title:'分清紙票封存、選務期限與銷毀條件',summary:preserve,steps,refs,questionState:{focus:'cross-association-paper-custody'},paperCustodyContext:{scope:'association-paper-custody',...st,comm}};
}
function route(q){
 const raw=String(q??'').trim(), t=raw.normalize('NFKC').replace(/\s+/g,'');
 const classified=t.replace(/(?:不是|並非|非)(?:一般|普通|人民團體的)?(?:信用合作社|信合社|合作社|社會團體|協會)(?:的話)?/g,'');
 // A complaint about the count plus a request to submit it is distinct from filing minutes or scheduling a new election.
 const tallyConcern=/(?:唱票|開票|點票|計票|算票)[^。；?？]{0,15}(?:不對|不合規|不合法|有問題|有疑問|有疑義|弄錯|有錯|怪怪的|有爭議|算錯)|(?:檢舉|反映|申訴|質疑)(?:的)?(?:是)?[^。；?？]{0,9}(?:開票|唱票|計票|點票|算票)/.test(classified)
   &&!/(?:不是|並非|沒有要|不打算)(?:要)?(?:檢舉|反映|質疑)(?:的是)?(?:開票|唱票|計票|點票)|(?:不是|並非)(?:在問|要問|說)(?:開票|唱票|計票|選舉異議)/.test(classified);
 const tallyWritten=tallyConcern&&/(?:寫信|書面|申訴書|異議書|正式反映)/.test(t)
   &&/(?:幾(?:天|日)|十五(?:天|日)|15(?:天|日)|期限|哪[一天裡邊]|哪天|給誰|交誰|誰收|先拿給|往哪|寄給|送給|怎麼提)/.test(t);
 const focusedTally=tallyWritten&&association.test(classified)&&!/(?:合作社|公會|工會|股東|管委會|公寓大廈|里長|村長|學校|黨內|投開票所|投票所|中央選舉委員會|決算|修章|章程修正|收支報表|罷免)/.test(classified);
 const deadlineAsk=/選舉.{0,12}結果.{0,8}(?:宣布|公布|公告)|改選.{0,12}結果.{0,8}(?:宣布|公布|公告)/.test(t)&&/(?:沿用|套(?:用)?|比照|仍是).{0,4}(?:十五|15)(?:日|天)/.test(t)&&/向誰|向哪(?:裡|個)|(?:何|什麼)形式.{0,5}提出/.test(t);
 if(!t||t.length>445||!election.test(t)||(!problem.test(t)&&!focusedTally&&!deadlineAsk)||/信用合作社|信合社|保險合作社|商業同業公會|職業公會|工會|農會|漁會|政黨黨內/.test(classified))return null;
 /* 每日巡檢 2026-12-17：只問「選票寫錯名字／多寫字算不算無效」，沒有爭議或證據保全，交給選票無效情形答案 */
 if(/(寫錯|錯字|多寫|寫的不對|寫得不對|名字.{0,4}不對|姓名.{0,4}不對)/.test(t)&&/(無效|廢票|有效|算嗎|還算|算不算)/.test(t)&&!/(異議|檢舉|證據|保全|法院|銷毀|保存|已經|開票後|結果|當選|重算|監票.{0,8}反映|主席.{0,6}(認定|說)|唱票)/.test(t))return null;
 // 第58輪理解把關：只問選票要保存多久、多久才能銷毀（沒有爭議、證據、法院），交給選票保存期限答案
 if(/(?:保存|保留|保管|留)(?:多久|幾年|多長)|多久(?:才)?(?:能|可以|就可以)?(?:銷毀|丟掉|清掉)|幾年(?:才)?(?:能|可以)?(?:銷毀|丟掉)|什麼時候(?:才)?(?:能|可以)?(?:銷毀|丟掉|清掉)|(?:可以|能|可不可以|能不能)(?:馬上|立刻|直接|就|先|當天)?(?:銷毀|丟掉|清掉|丟)(?:了)?(?:嗎|呢)?$/.test(t)&&!/異議|無效|爭議|爭訟|官司|檢舉|賄選|買票|法院|證據|保全|拆封|有人|對手|疑義|算錯|重算|吵/.test(t))return null;
 const nonPublic=/不是公職|非公職|不是(?:議員|村里長|里長|村長)(?:選舉)?/.test(t);
 if(!nonPublic&&/公職選舉|里長選舉|村長選舉|立委選舉|鄉長選舉|議員選舉|選舉委員會/.test(t))return null;
 /* 交叉巡檢 2026-11-30 第9輪：事前問「候選人可不可以發傳單、請吃飯」不是選舉異議，交給 round-fixes 固定用語 */
 if(/(候選人|參選|競選|選理事|選監事|選理事長)/.test(t)&&/(可以|能不能|可不可以|能否|行不行).{0,8}(發|請|送|拜票|吃飯)/.test(t)&&!/(異議|無效|證據|保全|已經|開票|結果|當選|檢舉|被請|有人)/.test(t))return null;
 /* 理解把關1201-34：改選完、選完要請大家吃飯，錢能不能從協會出，是經費用途，不是選舉異議或賄選 */
 if(/(改選|選舉|選完|當選|選上|開票)(完|後|之後|以後|結束|完畢|了)?.{0,12}(請客|請.{0,6}吃飯|聚餐|辦桌|宴客|擺桌|慶功|謝票)/.test(t)&&/(錢|經費|會費|公款|協會出|會裡出|報帳|核銷|支出|用協會|可以出)/.test(t)&&!/(異議|無效|證據|保全|賄選|買票|拉票|檢舉|被請|有人|對手|對方|別人|候選人.{0,6}請|投票前|選前)/.test(t))return null;
 /* 理解把關1201-28：當選後自己要不要請客、辦桌、謝票，不是選舉異議 */
 if(/(當選|選上)(理事長|理事|監事)?(了|後|之後|以後)?.{0,4}(要不要|需不需要|需要|一定要|要|該|應該|可以|可不可以|能不能).{0,4}(請客|請大家吃飯|請會員吃飯|請吃飯|辦桌|宴客|擺桌|謝票)/.test(t)&&!/(異議|無效|證據|保全|賄選|買票|檢舉|開票|結果|被請|有人|對手|對方|別人|他)/.test(t))return null;
 const declared=/；團體確認：/.test(raw);
 const unknownOrg=!declared&&association.test(classified)&&coops.test(classified)&&/(?:不知|沒弄清楚|不清楚|無法確認|不確定|還未查清)[^。；;?!！？]{0,14}(?:協會|合作社)(?:還是|或|抑或|也可能(?:是)?)[^。；;?!！？]{0,6}(?:協會|合作社)/.test(classified);
 const assoc=declared?/團體確認:一般協會/.test(t):!unknownOrg&&association.test(classified.replace(/(?:比照|套用|如同)協會/g,''));
 const coop=declared?/團體確認:一般合作社/.test(t):!unknownOrg&&coops.test(classified)&&!assoc;
 const explicitElection=deadlineAsk||/選舉結果|改選.{0,4}(?:監事|理事)|選舉那天|選(?:出)?(?:社員代表|理監事|理事|監事)|出席確認:/.test(classified)&&!/不是選舉|非選舉|不是改選/.test(t);
 const contrast=coop&&/人民團體的|協會的|直接套用/.test(t);
 const marked=/；出席確認：/.test(raw);
 const notHere=marked?/出席確認:我沒出席/.test(t):/沒(?:有)?去|沒有到場|未出席|不在場|沒出席|未到場|沒在現場|我沒到/.test(t)&&!/比照沒|比照未|不是沒|不是未/.test(t);
 const here=marked?/出席確認:我有出席/.test(t):!notHere&&/我有到|我有去投|我有投票|當時我.{0,6}說|我去(?:了)?|我有出席|我在現場|我當時.{0,8}(?:監票|反映|主席)|當天我.{0,8}反映|我.{0,8}當場提/.test(t);
 const announced=/結果.{0,10}(?:宣布|公布|公告)|(?:宣布|公布|公告).{0,5}結果|開票後|點完票|開票完|已經開票|已開票|開票那天|出席確認/.test(t);
 const past=announcedLate(t);
 const inProgress=!announced&&/現在正在|正在投票|還在投票|還沒開票|投票進行中|現場有人正在/.test(t);
 const paper=/紙票|紙本|拆封|封存/.test(t), electronic=/電子投票|電子選票|原始檔|電子紀錄/.test(t);
 const doubleRounds=/兩輪|兩場|兩個會|分兩次|理事又互選/.test(t);
 const askedEvidence=/保全|銷毀|拆封|保存|保留|法院|證據|名單公開|姓名|私訊/.test(t);
 const considerVoting=/賄選|買票|轉.{0,8}換投|拿錢|換選票|餽贈|饋贈|請客|請.{0,8}吃飯|送錢|送禮|耳語/.test(t);
 const common={direct:true,associationTallyObjectionPriority:focusedTally||unknownOrg,questionState:{focus:'compound',domain:'election-objection'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 if(!assoc&&!coop){
  return {...common,category:'選舉｜先確認團體和進度',title:'先保留選舉資料，再確認是協會還是合作社',summary:'僅憑傳聞不能判定選舉無效；先保存原有通知、紀錄及合法取得的證據，不要翻拍選票或公開私訊。協會和合作社的異議對象及時間不同。',steps:[['已開票的話','先記下選舉何時宣布結果、你有沒有出席、是否已向會議主席或主持人反映。確認團體後，可再比對書面期限。']],needsElectionFacts:true,choiceHeading:'這是哪一種團體的選舉？',choices:[
   {label:'一般協會選舉',question:raw+'；團體確認：一般協會。'},
   {label:'一般合作社選舉',question:raw+'；團體確認：一般合作社。'}
  ]};
 }
 if(coop){
  const nonmeeting=/通訊投票|通訊選舉|非會議方式|網路投票|線上投票/.test(t)&&!/不是通訊|沒有通訊/.test(t);
  const both=/有出席的|到場的人|出席者/.test(t)&&/缺席|沒到的人|未出席者/.test(t)&&!marked;
  const already=/我.{0,7}當場.{0,10}(?:異議|提出|反映)|我.{0,5}當場向主席/.test(t)&&!/沒(?:有)?當場|未當場/.test(t);
  const repNumbers=t.match(/(\d{2,6})(?:個|名|位)?社員(?!代表).{0,22}?(\d{1,3})(?:個|名|位)社員代表/);
  const boardCount=repNumbers?Number(repNumbers[1]):null, repCount=repNumbers?Number(repNumbers[2]):null;
  const deadlines=already&&!both?'如果你已在主席宣布選舉結果時當場向主席提出，第37條沒有要求再補書面；請保留當場異議的紀錄。':here&&!both?'你有出席，依第37條應在主席宣布時當場向主席提出；不能改用未出席人員的會後三日書面程序。':notHere&&!both?'你沒出席，依第37條應於會議後三日內，以書面直接向主管機關提出，不是只寄合作社；以郵寄方式提出者，以郵戳為準。':'出席的選舉人或被選舉人，須在主席宣布結果時當場向主席提出；未出席者於會議後三日內書面向主管機關提出，寄送以郵戳為準。';
  const options=!here&&!notHere&&!nonmeeting&&!marked&&!both?[
    {label:'我有出席選舉會議',question:raw+'；出席確認：我有出席。'},
    {label:'我沒有出席選舉會議',question:raw+'；出席確認：我沒出席。'}
  ]:null;
  return {...common,coopElectionPriority:explicitElection,category:'一般合作社｜選舉結果與異議',title:'合作社選舉異議：出席當場提，未出席三日內向主管機關',summary:nonmeeting?'如果確實是非會議方式辦理，先查經備查的合作社選舉辦法及異議程序，不可直接套用一般現場選舉的時點。':(contrast?'一般合作社不是社會團體，不能比照一般協會的十五日。':'')+deadlines,steps:[
    ['一般集會選舉與非會議方式分開',nonmeeting?'確認合作社是否就社員代表選舉依第3條合法採非會議方式，取得自己的選務規則；其法定可選範圍不等於所有職位都能通訊。':deadlines+' 現場選舉第37條的事後或逾期異議不予受理；章程與實際方式另需確認。'+(/第四天|第4天|第四日|第4日/.test(t)?' 如果確認已超過依法計算的三日，而郵戳是第四天，通常已逾期；先核對實際日期與末日是否遇到休假日。':'')],
    ...(!nonmeeting?[['紙本選票與無效票怎麼處理','如領錯票或多拿一張但還沒投，先不要投，由發票和監票人員核對。無效票認定有疑義，由主席和監票員會商。開票後主席與監票員將有效、無效票分別包封並共同簽章，連同社員名冊和用餘票保存到任期屆滿，紀錄報主管機關備查。發覺違法舞弊時，主席得會同監票員加封相關資料，報主管機關處理。']]:[]),
    ...(repNumbers?[['是否可以只選這些社員代表',boardCount<=200?'社員人數未超過200人，不符合第4條分組選社員代表的門檻。':(repCount<51||repCount>199?'這個代表名額不符第4條：': '仍須核對第4條：')+'社員代表大會的代表名額以社員人數10%為原則，但至少51名、最多199名；依章程分組，章程沒規定要先經主管機關核准。']]:[]),
    ['保護證據，不等同宣布重選' ,'把職別、開票及宣布時間、出席與否、原始通知或紀錄、具體爭議及請求分開寫。不要擅取票或公布私訊與姓名。若另爭議社員大會召集程序或決議方法，合作社法第49條之一是不同程序，並非拿來自動補救選舉異議逾期；若仍有私權爭議，帶資料諮詢法律專業。']
   ],refs:[c(3),c(37),...(!nonmeeting?[c(27),c(29),c(30),c(31)]:[]),...(repNumbers?[c(4)]:[]),cite('合作社法','D0050112','49-1')],needsElectionFacts:!!options,...(options?{choiceHeading:'你有沒有出席這場選舉會議？',choices:options}:{})};
 }
 const report=/監票(?:員)?(?:.{0,8})(?:反映|提過)|向監票/.test(t);
 const toChair=/向主席|跟主席|向主持人|向會議主席/.test(t);
 const pastText=past?'你說結果已宣布超過十五天，通常的十五日書面異議期間可能已過。'+(report&&!toChair?'只向監票員反映不當然等於當場向主席或主持人異議，先查是否轉告主席並找見證。':'先核對有無依法當場向會議主席或主持人異議及可證明的時間。')+' 不能認定所有救濟都已失效，儘快請法律專業依實際日期確認。':announced?'若你是出席選舉的會員或代表，仍在宣布日起十五日內就直接書面向該協會提出並保留收件，不要只送縣府。':'先確認是否已宣布結果、哪一天宣布，以及你有沒有出席。出席的會員或代表可當場向會議主席或主持人提出，或於宣布日起十五日內以書面向協會提出。';
 const steps=[];
 const tallyDeadline=notHere?'你說你未出席，第25條的十五日書面異議程序限出席參加選舉的會員或代表；不能直接套用。先保留原始資料，向主管機關諮詢監督途徑，其他救濟仍要依個案確認。':(here?'你有出席，':'若你是出席參加選舉的會員或代表，')+'可當場向主席或主持人提出，或從選舉結果宣布之日起十五日內，書面交給辦選舉的協會，不是從縣府備查日起算。';
 if(considerVoting||inProgress)steps.push(['指控、票的效力與結果是否重辦，不能混在一起','請客或轉傳訊息不當然等於有利益交換，也不能只憑這件事決定選舉自動無效、由理事長單方宣布重選。看實際行為、證據、章程和選舉規定，不套公職選舉法；第10條主要是個別票的效力。'+(inProgress||/干擾|妨礙|探看|圈寫/.test(t)?' 如果正在現場干擾圈寫或投票，依第9條可先請監票員警告；不聽時報主席，由主席按規定提經出席者三分之二以上同意後處理，並記載會議紀錄。':'' )]);
 steps.push(['理監事或理事長改選：何時向哪裡提出異議',(focusedTally&&!past&&!inProgress?tallyDeadline:pastText)+' 依人民團體選舉罷免辦法第25條，協會收到異議書後十五日內查明並書面回覆；有爭議可向法院起訴。'+(doubleRounds?' 選理事與選理事長是兩場選舉，分列每場的角色、各自宣布日、主席、事實與請求，留各場的收件證明；不能用同一個日期算兩場，也不能預設兩場都重選。兩件可分項列清，但別把一場的異議當成另一場已受理。':'' )]);
 steps.push(['選票及原始紀錄：先由協會保存，不把證據拿走','依第26條，紙本選票由主席與監票員驗簽包封，交協會保管；電子投票保留原始流程及結果的電磁紀錄，並異地備份。即使沒有爭訟，也到任期屆滿且下次改選完成後才銷毀，不是滿十五天就可以拆封銷毀。可以書面請協會保存，不代表承認結果或保證會重新驗票。'+(askedEvidence||paper||electronic?' 如證據有滅失或日後難以使用之虞，可詢問依民事訴訟法第368條聲請保全，由法院判斷；不是任何異議都必須先提告。':'')]);
 steps.push(['書面資料先留原件，不公開個人資訊','列出團體、選舉職位、宣布日時、在場情況、當場向誰反映、存在哪些選票或紀錄、具體違反事項及訴求。保留合法取得的原始訊息、時間和來源，不自行公開姓名、私訊或完整選票。可以向原主管機關諮詢一般監督，不能取代向協會的法定書面異議；主管機關備查不等於決定選舉私權效力。'+(past?' 屬總會召集或決議方法的民事爭議會涉及民法第56條及其要件，不自行認定所有選舉適用同一期限。':'')]);
 return {...common,category:'協會｜選舉異議、結果與證據保全',title:'協會選舉爭議：分開處理書面異議、選票保全和選舉效力',summary:focusedTally&&!past&&!inProgress?tallyDeadline:past?'先請協會留存選票及相關紀錄。十五日是書面異議期間，不是選票保管期限，不要因為第十六天就自行拆封。':inProgress?'現場先向主席或主持人提出；如果涉及有人干擾投票，可請監票員依規定處理。':'不能只憑傳聞宣布選舉無效。先記清結果宣布時間；已參加選舉的會員或代表，按規定向協會提出異議。',steps,refs:[e(25),e(26),...(inProgress||considerVoting?[e(9),e(10)]:[]),cite('民事訴訟法','B0010001',368),...(past?[cite('民法','B0000001',56)]:[]),court],needsElectionFacts:!announced};
}
function ballotRecord(raw,t,prior){
 const scope=t.replace(/(?:不是|並非)(?:在)?(?:一般|普通)?(?:合作社|(?:商業|工業)(?:同業)?公會|工會)/g,'');
 if(/合作社|公會|工會|股東會|農會|漁會|管委會|校務會議/.test(scope))return null;
 const reset=/^(?:新題|另問|換一題|換題|換個問題|新問題)/.test(t);
 const chatVote=/(?:群組|群聊|LINE|通訊群|群裡|群內)/i.test(scope)
  &&/(?:補.{0,6}(?:同意|表決|投票|按票|按讚)|(?:算|當成|列為|計入|加進|加到|補進).{0,5}(?:表決|同意|一票|贊成)|表決.{0,5}(?:加一票|補同意))/.test(scope)
  &&!/(?:不是|並非|沒有|不會)(?:要|想)?(?:事後|會後)?補(?:同意|票|投票|進表決)/.test(scope);
 const full=/(?:會員|會員代表)大會|(?:協會|社會團體|社團法人).{0,10}大會/.test(scope)
  &&/散會|散了|散場|散掉|閉會|會後|開完|已開過|已經表決|投完|表決完|大會結束/.test(scope)
  &&/缺席|沒(?:有)?來|沒(?:有)?到(?:場)?|沒(?:有)?出席|未出席|不在場|沒(?:有)?投|未投|沒(?:有)?按票|未按票|沒(?:有)?按表決/.test(scope)
  &&(chatVote||/補(?:投|票|登.{0,5}(?:票|贊成)|算.{0,4}(?:一票|贊成))|(?:票|贊成).{0,5}補(?:登|上|進|到)|(?:加|多算|算他).{0,5}(?:一票|贊成)|填.{0,5}(?:一票|贊成)/.test(scope));
 const next=!reset&&!full&&prior?.kind==='ballot'&&/^(?:那|補充|更正|已經|還沒|如果)/.test(t)&&t.length<100
  &&/已.{0,4}投|漏抄|抄錯|誤植|筆誤|(?:已|還沒).{0,3}(?:報|送)(?:給)?(?:縣府|主管機關)|事後.{0,8}委託/.test(t)
  &&!/理事會|監事會|開戶|捐款|會費/.test(t);
 if(!full&&!next)return null;
 const confirm=/確(?:實|認).{0,12}(?:已投|有投|投過)|當時.{0,10}(?:已投|有投|投過)|合法.{0,5}代理.{0,6}(?:投過|有投|已投)|只是.{0,7}(?:抄錯|誤植|筆誤)/.test(t)
  &&!/(?:沒有|根本沒|其實沒).{0,6}(?:投過|投票)|其實沒投/.test(t);
 // An allegation or a later instruction is not evidence that a ballot was actually cast.
 const unknown=/說.{0,6}(?:投過|有投)|不確定.{0,5}(?:有投|投過)|好像.{0,5}(?:有投|投過)/.test(t);
 const verifiedCorrection=confirm&&!unknown;
 const body=full?t:prior.original+'；'+t;
 const filed=/(?:已|已經)(?:報|送)(?:給)?(?:縣府|主管機關)|縣府(?:已|已經)收/.test(t)||!!(next&&prior.filed);
 const notice=/通知|改期|延期/.test(body);
 const charter=/修章|改章程|章程.{0,6}(?:修|變)/.test(body);
 const venue=/會場|場地/.test(body)&&/(?:不是|沒有|不涉及|非).{0,5}(?:搬|變更|異動|遷).{0,4}(?:會址|登記址|地址)/.test(body);
 const chair=/主持人.{0,5}(?:要|想|能|可).{0,4}(?:表決|投票)/.test(body);
 const election=/改選|選票|選舉/.test(body)&&!/不是(?:在)?(?:改選|選舉)/.test(body);
 return {direct:true,category:'會員大會｜補票與紀錄',title:verifiedCorrection?'確認真的投過，才能更正紀錄':'不能替缺席或沒有投票的人事後補票',
 summary:verifiedCorrection?'如果有原始資料可核對，確認事發當時本人或合法代理人確有投票，才按程序更正誤抄的紀錄。這不是事後補投，也不要為了湊票改原件。':'本人或合法代理人在會議當時都沒有投票，就不能在散會後補算一票，也不能請主席代填贊成。紀錄要寫實際出缺席和表決結果。'+(!verifiedCorrection&&chatVote?' 散會後在群組補同意、按讚或補按投票，不是當時的表決，不能算進原票數。':''),
 steps:[['先保留原始紀錄','留存原始簽到、有效委託書、表決紀錄和通知佐證。真正抄錯、漏登又能查證的，依程序另附更正與依據，不無聲覆改。當時沒有有效書面委託及代理投票的，不能靠會後補簽或口頭同意加入票數。'],
 ...(notice?[['通知疑義和票數是兩回事','漏收通知時，另核對通知名單、發送方式和可取閱的證據；通知有疑義不能靠補票補救，也不單憑漏收就宣布整場失效。若牽動成會或結果，先不要逕行執行有爭議的決議，帶原件向原主管機關確認是否須補正或另行合法召開。']]:[]),
 ...(venue?[['更換會場不等於搬會址','你說只換開會地點、沒有搬登記會址，不必因換會場辦理會址異動；但實際場地仍要寫進正確的會議通知與相關紀錄。']]:[]),
 ...(charter?[['臨時修章要另外查程序','先確認大會合法召集，再依適用法令、章程及實際有效出席與表決核對修章門檻；已辦法人登記與未登記的門檻不能混用。']]:[]),
 ...(chair?[['主持與投票資格分開','主持身分本身不會多出一張票；核對主持人是否本來具有這一案的表決資格。']]:[]),
 ...(election?[['如涉及選舉，保留封存原票','選票不要自行拆封、改寫或重做；先分清會議紀錄更正與選舉結果的法定異議。']]:[]),
 ['依真實原件處理報備',filed?'已送主管機關時，保留原報備版本，另附查核與更正說明，向原承辦確認補送方式；不能靜默換件。':'會員（會員代表）大會紀錄應於閉會後30日內據實報主管機關備查；若疑義未釐清，儘快問原承辦如何在期限內註記，不能逕認期限停止。']],
 refs:[cite('人民團體會務輔導辦法','D0020094',12),cite('人民團體法','D0050091',27),cite('人民團體法','D0050091',42),
 ...(notice?[cite('人民團體法','D0050091',26)]:[]),...(venue?[cite('人民團體會務輔導辦法','D0020094',8),cite('人民團體會務輔導辦法','D0020094',10)]:[]),...(charter?[cite('民法','B0000001',53)]:[]),...(election?[e(25),e(26)]:[])],
 attendanceDisputeContext:{kind:'ballot',original:body.slice(0,425),filed},questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function attendanceDispute(q,prior){
 const raw=String(q??'').trim(), t=raw.normalize('NFKC').replace(/\s+/g,'');
 const reset=/^(?:新題|另問|換一題|換題|換個問題|新問題)/.test(t);
 const classified=t.replace(/(?:不是|並非)(?:一般|普通)?(?:信用合作社|合作社|工業(?:同業)?公會|商業(?:同業)?公會)/g,'');
 if(!t||t.length>360||/合作社|公會|工會|股東會|農會|漁會|管委會|校務會議/.test(classified))return null;
 const vote=ballotRecord(raw,t,prior);if(vote)return vote;
 if(prior?.kind==='ballot')prior=null;
 const wrongName=/(?:冒名|冒簽|假簽|偽簽|代簽|簽假名|替人簽|替別人簽|幫別人簽|寫了別人|寫.{0,6}另一.{0,8}名|別人代簽|寫成.{0,12}(?:姓名|名字)|簽到.{0,8}寫錯(?:名字|姓名)|簽到.{0,10}替(?:他|別人)簽|簽到表.{0,20}(?:別人的名|假的|重複簽))/.test(t);
 const absent=/(?:沒(?:有)?到(?:場)?|沒(?:有)?出席|未出席|人沒來|當天沒來|本人缺席|實際缺席).{0,28}(?:簽到|簽名|名字)|(?:簽到|簽名).{0,30}(?:沒(?:有)?到(?:場)?|沒出席|未出席|未到|沒有親自|實際缺席|不是本人)/.test(t);
 const board=/(?:理事會|監事會)(?:開完|會議|簽到)/.test(classified)&&!/會員(?:代表)?大會|會員大會/.test(classified);
 const full=!board&&/(?:會員(?:代表)?大會|社團.{0,10}大會|協會.{0,10}大會|大會(?:過了|後|結束|開完))/.test(t)&&/簽到|出席簿|會議簽名|報到/.test(t)&&(wrongName||absent);
 const isFollow=!reset&&!full&&prior?.original&&t.length<125&&/^(?:那|補充|更正|有人說|已經|還沒|已經有|如果|後來|主席說)/.test(t)&&/書面聲明|沒到|寫錯|合法委託|有效委託|簽到|報縣府|報主管機關|已送|還沒送/.test(t)&&!/開戶|捐款|會費欠繳|理事會改期/.test(t);
 if(!full&&!isFollow)return null;
 const body=full?t:prior.original+'；'+t;
 const nowNotFiled=/(?:尚未|還沒|未|沒(?:有)?)報(?:給)?(?:縣府|主管機關)|還沒送(?:出|件)?/.test(t);
 const filedPattern=/(?:縣府|主管機關)(?:已|已經)收|(?:已|已經)(?:報|送)(?:給)?(?:縣府|主管機關)|文件已送/;
 const wasFiled=!nowNotFiled&&(filedPattern.test(t)||isFollow&&prior.filed===true);
 const typoOnly=/(?:只(?:是)?|單純)(?:寫錯|筆誤)|合法委託|合規委託|有效委託/.test(t)&&/名字|姓名|寫錯|簽到/.test(t);
 const steps=[
   ['先保留原件，查是不是同一件事','留存原始簽到簿、當日資格名冊、書面委託、會議紀錄和各案票數；若涉及選舉，依法保持紙本封存或保存電子原始紀錄，不自行拆封。請當事人提供書面聲明、時間及可核對的資料。不要刪名單、改造原件、公開姓名或把疑點直接當成已證實。'],
   ['合法代理、筆誤和冒名要分開',typoOnly?'若只是姓名筆誤，且能以原件、本人或有效書面委託證明確實出席／合法代理，核實後另附更正，不必因為寫錯就刪掉有效出席。若真正冒名，或者並無本人或合法代理出席，不能把該筆算進出席或投票。':'本人缺席不等於沒有合法代理。先核實是真人筆誤、合法書面代理，還是無本人／合法代理的冒名；冒名或無有效代理的那筆不能算進出席。即使同一場有人確有合法代理，也不能拿來替另一筆疑點背書。'],
   ['先重算成會，再逐案核算','一般會員（代表）大會需依法核對應出席資格、有效實到及代理；扣除確認不實的登記後，先確認是否仍超過應出席總人數的一半，再按各案表決門檻檢查。修章一般須有效出席人數三分之二以上同意；普通議案、選舉或罷免不要用同一條門檻。不要憑猜測刪一張無記名票或宣布所有決議有效／無效。'],
   ['保留原本報備版本，再依法更正',wasFiled?'若已送縣府，不無聲替換送件；整理原件、異議書、核對表及更正說明，向原主管機關確認如何補充或另行依法召開。':'尚未送件時，保留原紀錄並附查核與更正說明；會員大會紀錄原則在閉會後30日內報備查，若爭議尚未釐清，儘快詢原主管機關如何在期限內註記或後補，不自行認定期限暫停。'],
   ['不要只憑簽到表判決議效力','若影響成會或結果，暫勿逕行依爭議決議辦理，帶紀錄請原主管機關確認人民團體法第58條的監督、補正或另行召集。已是社團法人且涉及總會召集程序或決議方法時，民法第56條另有決議後三個月內請求法院撤銷及出席者當場異議等要件；決議內容違反法令或章程又是另一類，不把備查當成法院判決。']
 ];
 return {direct:true,category:'會員大會｜簽到疑義與決議',title:'大會簽到有疑義：保留原件，再核對成會與票數',
   summary:'不能只看簽到簿上有名字，就把人或票算進去；也不能還沒查清就說整場決議一定無效。先分清是筆誤、有合法委託，還是冒名，再重算受影響的決議。',
   steps,refs:[cite('人民團體法','D0050091',27),cite('人民團體法','D0050091',42),cite('人民團體法','D0050091',58),cite('人民團體會務輔導辦法','D0020094',12),{title:'人民團體會務輔導辦法第16條：出席條件',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'}, {title:'人民團體選舉罷免辦法：選票保管與異議',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'},cite('民法','B0000001',56)],
   attendanceDisputeContext:{original:body.slice(0,435),filed:wasFiled},questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function follow(q){
 return /^\s*(?:補充[：:]|是(?:一般)?(?:協會|合作社)(?:[，,。\s]|$)|我(?:有|沒(?:有)?)出席(?:[，,。\s]|$))/.test(String(q??''))&&!/(?:另問|換[一個]?題|新的問題)/.test(String(q??''))&&String(q??'').length<=135;
}
function printedBallotStage(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>440||/公會|工會|合作社|信合社|信用社|農會|漁會|公職|鄉長|村里長|區分所有權|管委會|股東|公司|政黨|罷免/.test(t))return null;
 if(/不是(?:說|指|要)?(?:這次)?選票(?:有)?印錯|不是印錯選票|不是選票印錯/.test(t))return null;
 const direct=/協會|社會團體|人民團體/.test(t)&&/理監事|選(?:理事|監事)|(?:理事|監事)選票|改選|選舉|大會.{0,5}選票/.test(t)&&/(?:選(?:舉)?票|票紙|紙本票).{0,22}(?:印錯|印反|漏印|印成|寫錯(?:名額|席次|屆次|職稱|姓名))|(?:印錯|漏印).{0,12}(?:選(?:舉)?票|應選名額)/.test(t);
 const marker=t.match(/^確認協會選票印錯階段:(unissued|issued|published)$/)?.[1];
 const correction=prior&&/^(?:更正|確認|補充|其實|剛才)/.test(t)&&!/換題|換一題|另一個|另問|監事(?:會)?辭職/.test(t)&&/(?:發票|選票|開始投票|已經公布|票匭|開票)/.test(t);
 if(!direct&&!correction&&!(marker&&prior))return null;
 const notIssued=/(?:還沒|沒(?:有)?|尚未|未曾)(?:對會員|正式|開始)?(?:發票|發(?:出|給|放)?(?:紙本)?選票)|(?:選票|空白票).{0,8}(?:還沒|沒(?:有)?|尚未)發|只(?:印|製作)好.{0,5}(?:還|也)?沒(?:有)?發/.test(t);
 const facts=t.replace(/(?:還沒|尚未|未曾|沒有|並未)(?:正式|開始)?(?:公告|公布|宣布|投票|開票|發票|發出|發選票)/g,'');
 const published=/(?:已經|已|剛|才知道)(?:當場)?(?:公布|公告|宣布)(?:結果|名單|當選)|(?:已經|已|有|剛)(?:經)?開票.{0,8}(?:已(?:經)?)?(?:公布|公告|宣布)|結果.{0,5}(?:已|已經)公布/.test(facts);
 const issued=/(?:已經|已)(?:向會員|有人|對外)?(?:發|投|領|投入)|發給.{0,8}(?:會員|部分|有人)|有(?:人|幾張).{0,6}(?:已投|投了|投入|投過)|投過|投進票匭|投入票匭|開完票/.test(facts);
 const phase=marker|| (published?'published':issued?'issued':notIssued?'unissued':null);
 const combined=/修章|改章程/.test(t)||!!(correction&&prior.combined);
 const report=/紀錄|記錄|報縣府|送縣府|備查/.test(t)||!!(correction&&prior.report);
 const preserve=['先保留選票和原始紀錄','錯版與已使用的票、票匭、發領票與簽到、監票及計票資料都先分開保全。記下何時發現、哪些資料不一致、處理人員與程序，不覆蓋原件，也不要公開可辨識的投票資料。'];
 const stages={
  unissued:['還沒發票：先停發，核對後再依法發','還沒發也沒投，不要把已知錯版發下去。請主席及選務人員先按章程和選務規則核對職稱、應選名額及票的格式，留下錯版與更換紀錄；確認有合法會議、人數與發票程序後，再使用核對後的版本，不把這稱為已投票後重選。'],
  issued:['已發或有人投：先停，不私下發新票或另補投','建議先暫停受影響的選舉，保存票匭和已發未用、已投入的資料，不混用新舊版本、不叫部分人重投、不用聊天室或 LINE 補票。主席、選務人員與監票應如實記錄事實，依章程與適用選務程序查證；沒有通案可在未核實前決定整批作廢或當場重選。'],
  published:['已公布：不自行換名單，依法保全及提出異議','已公布紙本選票結果，依法包封原票並由主席、監票員驗簽保管，不丟舊票，不私改當選名單或重填。出席參加者如有選務疑義，可當場向主席或主持人提出，或在結果宣布日起15日內書面向團體提出。團體收件後15日內查明並書面回覆；仍有爭議可循司法程序。']
 };
 let steps=[...(phase?[stages[phase]]:[]),preserve];
 if(combined)steps.push(['修章表決和理監事選舉分開','先確認修章本身的召集、成會和票數，如實分開紀錄；不因旁邊選票印錯就自行認定修章一起失效，也不能用修章結果代替選舉。']);
 if(report)steps.push(['大會紀錄據實處理','不要先寫已當選或已重選。依法召開的大會紀錄如實記載，閉會後30日內報備查；報備不替代查明瑕疵或補做選務。']);
 return {direct:true,category:'協會選務｜紙本選票印錯',title:phase?stages[phase][0]:'先確認錯版選票到了哪個階段',summary:phase?stages[phase][1]:'先停止繼續發有錯的選票，保留原件。是否已發、投票或公布結果，會影響後續，不能先決定一律重印重選。',steps:phase?steps.slice(1):steps,
 refs:[6,8,10,20,25,26].map(n=>cite('人民團體選舉罷免辦法','D0050093',n)).concat(report?[cite('人民團體會務輔導辦法','D0020094',12)]:[]),
 questionState:{focus:'cross-association-printed-ballot-stage'},printedBallotContext:{combined,report},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(!phase?{choiceHeading:'發現印錯時，選務到哪一步？',choices:[['還沒發票','unissued'],['已發票或有人投票，但還沒公布','issued'],['已開票並公布結果','published']].map(([label,key])=>({label,question:'確認協會選票印錯階段:'+key}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,follow,attendanceDispute,printedBallotStage,associationPaperCustody,announcedLate};return;}
root.verifiedElectionObjectionPreservation=route;
root.verifiedAssociationPaperCustody=associationPaperCustody;
root.verifiedAttendanceDispute=attendanceDispute;
root.isElectionObjectionFactReply=follow;
root.verifiedAssociationPrintedBallotStage=printedBallotStage;
})(typeof window!=='undefined'?window:globalThis);

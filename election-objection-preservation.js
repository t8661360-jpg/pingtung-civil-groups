(function(root){
'use strict';
const cite=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const e=n=>cite('人民團體選舉罷免辦法','D0050093',n),c=n=>cite('合作社選舉罷免辦法','D0050022',n);
const court={title:'最高行政法院：人民團體內部選舉與主管機關核備的區別',source:'https://www.judicial.gov.tw/tw/communique/dl-1016-4178862d025349198c6eeced26823c14.html'};
const association=/(?:一般|屏東|立案)?協會|社會團體|社團法人/;
const coops=/合作社/;
const election=/選舉|改選|開票|點票|投票|選票|選理|選社員代表|當選|算錯票|選務/;
const problem=/異議|干擾.{0,8}圈寫|妨礙.{0,8}投票|無效|保全|銷毀|沒當場提|不能當場提|原始檔|證據|賄選|買票|換選票|拿錯.{0,6}(?:票|張)|兩張選票|不用封|換投|餽贈|饋贈|請客|請.{0,6}吃飯|公告.{0,12}(?:算錯|漏)|重算|監票.{0,8}(?:反映|說)|向主席.{0,9}(?:提|反映|說)|有疑義/;
function route(q){
 const raw=String(q??'').trim(), t=raw.normalize('NFKC').replace(/\s+/g,'');
 const classified=t.replace(/(?:不是|並非|非)(?:一般|普通)?(?:信用合作社|信合社|合作社|社會團體|協會)(?:的話)?/g,'');
 if(!t||t.length>445||!election.test(t)||!problem.test(t)||/信用合作社|信合社|保險合作社|商業同業公會|職業公會|工會|農會|漁會|政黨黨內/.test(classified))return null;
 const nonPublic=/不是公職|非公職|不是(?:議員|村里長|里長|村長)(?:選舉)?/.test(t);
 if(!nonPublic&&/公職選舉|里長選舉|村長選舉|立委選舉|鄉長選舉|議員選舉|選舉委員會/.test(t))return null;
 /* 交叉巡檢 2026-11-30 第9輪：事前問「候選人可不可以發傳單、請吃飯」不是選舉異議，交給 round-fixes 固定用語 */
 if(/(候選人|參選|競選|選理事|選監事|選理事長)/.test(t)&&/(可以|能不能|可不可以|能否|行不行).{0,8}(發|請|送|拜票|吃飯)/.test(t)&&!/(異議|無效|證據|保全|已經|開票|結果|當選|檢舉|被請|有人)/.test(t))return null;
 const declared=/；團體確認：/.test(raw);
 const assoc=declared?/團體確認:一般協會/.test(t):association.test(classified.replace(/(?:比照|套用|如同)協會/g,''));
 const coop=declared?/團體確認:一般合作社/.test(t):coops.test(classified)&&!assoc;
 const explicitElection=/選舉結果|改選.{0,4}(?:監事|理事)|選舉那天|選(?:出)?(?:社員代表|理監事|理事|監事)|出席確認:/.test(classified)&&!/不是選舉|非選舉|不是改選/.test(t);
 const contrast=coop&&/人民團體的|協會的|直接套用/.test(t);
 const marked=/；出席確認：/.test(raw);
 const notHere=marked?/出席確認:我沒出席/.test(t):/沒(?:有)?去|沒有到場|未出席|不在場|沒出席|未到場|沒在現場|我沒到/.test(t)&&!/比照沒|比照未|不是沒|不是未/.test(t);
 const here=marked?/出席確認:我有出席/.test(t):!notHere&&/我有到|當時我.{0,6}說|我去(?:了)?|我有出席|我在現場|我當時.{0,8}(?:監票|反映|主席)|當天我.{0,8}反映|我.{0,8}當場提/.test(t);
 const announced=/結果.{0,10}(?:宣布|公布|公告)|(?:宣布|公布|公告).{0,5}結果|開票後|點完票|開票完|已經開票|已開票|開票那天|出席確認/.test(t);
 const past=/十[六七八九](?:天|日)|二十(?:天|日)|[2-9]\d(?:天|日)|1[6-9](?:天|日)|超過(?:十五|15)(?:天|日)|逾(?:十五|15)(?:天|日)/.test(t)&&(announced||/已經第|第十[六七八九]/.test(t));
 const inProgress=!announced&&/現在正在|正在投票|還在投票|還沒開票|投票進行中|現場有人正在/.test(t);
 const paper=/紙票|紙本|拆封|封存/.test(t), electronic=/電子投票|電子選票|原始檔|電子紀錄/.test(t);
 const doubleRounds=/兩輪|兩場|兩個會|分兩次|理事又互選/.test(t);
 const askedEvidence=/保全|銷毀|拆封|保存|保留|法院|證據|名單公開|姓名|私訊/.test(t);
 const considerVoting=/賄選|買票|轉.{0,8}換投|拿錢|換選票|餽贈|饋贈|請客|請.{0,8}吃飯|送錢|送禮|耳語/.test(t);
 const common={direct:true,questionState:{focus:'compound',domain:'election-objection'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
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
 if(considerVoting||inProgress)steps.push(['指控、票的效力與結果是否重辦，不能混在一起','請客或轉傳訊息不當然等於有利益交換，也不能只憑這件事決定選舉自動無效、由理事長單方宣布重選。看實際行為、證據、章程和選舉規定，不套公職選舉法；第10條主要是個別票的效力。'+(inProgress||/干擾|妨礙|探看|圈寫/.test(t)?' 如果正在現場干擾圈寫或投票，依第9條可先請監票員警告；不聽時報主席，由主席按規定提經出席者三分之二以上同意後處理，並記載會議紀錄。':'' )]);
 steps.push(['理監事或理事長改選：何時向哪裡提出異議',pastText+' 依人民團體選舉罷免辦法第25條，協會收到異議書後十五日內查明並書面回覆；有爭議可向法院起訴。'+(doubleRounds?' 選理事與選理事長是兩場選舉，分列每場的角色、各自宣布日、主席、事實與請求，留各場的收件證明；不能用同一個日期算兩場，也不能預設兩場都重選。兩件可分項列清，但別把一場的異議當成另一場已受理。':'' )]);
 steps.push(['選票及原始紀錄：先由協會保存，不把證據拿走','依第26條，紙本選票由主席與監票員驗簽包封，交協會保管；電子投票保留原始流程及結果的電磁紀錄，並異地備份。即使沒有爭訟，也到任期屆滿且下次改選完成後才銷毀，不是滿十五天就可以拆封銷毀。可以書面請協會保存，不代表承認結果或保證會重新驗票。'+(askedEvidence||paper||electronic?' 如證據有滅失或日後難以使用之虞，可詢問依民事訴訟法第368條聲請保全，由法院判斷；不是任何異議都必須先提告。':'')]);
 steps.push(['書面資料先留原件，不公開個人資訊','列出團體、選舉職位、宣布日時、在場情況、當場向誰反映、存在哪些選票或紀錄、具體違反事項及訴求。保留合法取得的原始訊息、時間和來源，不自行公開姓名、私訊或完整選票。可以向原主管機關諮詢一般監督，不能取代向協會的法定書面異議；主管機關備查不等於決定選舉私權效力。'+(past?' 屬總會召集或決議方法的民事爭議會涉及民法第56條及其要件，不自行認定所有選舉適用同一期限。':'')]);
 return {...common,category:'協會｜選舉異議、結果與證據保全',title:'協會選舉爭議：分開處理書面異議、選票保全和選舉效力',summary:past?'先請協會留存選票及相關紀錄。十五日是書面異議期間，不是選票保管期限，不要因為第十六天就自行拆封。':inProgress?'現場先向主席或主持人提出；如果涉及有人干擾投票，可請監票員依規定處理。':'不能只憑傳聞宣布選舉無效。先記清結果宣布時間；已參加選舉的會員或代表，按規定向協會提出異議。',steps,refs:[e(25),e(26),...(inProgress||considerVoting?[e(9),e(10)]:[]),cite('民事訴訟法','B0010001',368),...(past?[cite('民法','B0000001',56)]:[]),court],needsElectionFacts:!announced};
}
function attendanceDispute(q,prior){
 const raw=String(q??'').trim(), t=raw.normalize('NFKC').replace(/\s+/g,'');
 const reset=/^(?:新題|另問|換一題|換題|換個問題|新問題)/.test(t);
 const classified=t.replace(/(?:不是|並非)(?:一般|普通)?(?:信用合作社|合作社|工業(?:同業)?公會|商業(?:同業)?公會)/g,'');
 if(!t||t.length>360||/合作社|公會|工會|股東會|農會|漁會|管委會|校務會議/.test(classified))return null;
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
if(typeof module!=='undefined'&&module.exports){module.exports={route,follow,attendanceDispute};return;}
root.verifiedElectionObjectionPreservation=route;
root.verifiedAttendanceDispute=attendanceDispute;
root.isElectionObjectionFactReply=follow;
})(typeof window!=='undefined'?window:globalThis);

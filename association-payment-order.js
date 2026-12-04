(function(root){
'use strict';
const cpc=(n,title)=>({title:'民事訴訟法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0010001&flno='+n});
const guide={title:'司法院：支付命令及提出異議',source:'https://www.judicial.gov.tw/tw/cp-1450-1785-e18e0-1.html'};
const filingGuide={title:'司法院：如何聲請支付命令',source:'https://www.judicial.gov.tw/tw/cp-1654-2723-b85c3-1.html'};
const model={title:'司法院：民事異議狀（對支付命令異議）',source:'https://www.judicial.gov.tw/tw/cp-1365-4072-a184f-1.html'};
const courtHelp={title:'司法院：發文法院與聯合服務中心',source:'https://www.judicial.gov.tw/tw/cp-161-25-bfde0-1.html'};
const coopLaw={title:'合作社法第34條：理事所推的對外代表',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=34'};
const coopSuit={title:'合作社法第39條：與理事涉訟由監事代表',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=39'};
const civil=(n,title)=>({title:'強制執行法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0010004&flno='+n});
const execCivil={title:'強制執行法第18條：停止強制執行',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0010004&flno=18'};
const execAdmin={title:'行政執行法第9條：對執行措施聲明異議',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=A0030023&flno=9'};
const appeal={title:'訴願法第14條：原處分的一般訴願期間',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=A0030020&flno=14'};
const labels={payment:'法院支付命令',hearing:'法院開庭通知',unknown:'尚未確認公文標題'};
const scope=/協會|社團法人|人民團體|社會團體|理事長|總幹事|合作社|公會|工會/;
function route(q,active=false){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>440||/^(?:另問|新題|換題|重開一題)|管委會/.test(t))return null;
 const pick=t.match(/;櫃檯確認法院文書:(payment|hearing|unknown|pickup|enforce|private)$/)?.[1];
 const explicitNo=/不(?:是|叫|屬於)(?:收到|收到法院寄的|收到法院的)?(?:法院)?[「『]?(?:民事)?支付命令|並非(?:法院)?[「『]?(?:民事)?支付命令/.test(t);
 const hearing=/開庭通知|言詞辯論(?:期日|通知)/.test(t)||/傳票/.test(t)&&/法院|庭期|開庭/.test(t)&&!/會計傳票|出納傳票|記帳傳票/.test(t);
 const unsure=/不確定|分不清|不知道|看不懂|可能|不曉得|還沒確認|還沒看|沒看清楚|沒看到內容|到底是|是.{0,12}還是/.test(t);
 const court=/法院|司法|民事/.test(t);
 const order=/支付命令/.test(t);
 const ambiguity=(!order&&!hearing&&court&&unsure&&/通知|信|公文|文書/.test(t)&&/不確定(?:是|哪|什麼)|分不清|不知道(?:是|哪|什麼)|看不懂|不曉得(?:是|哪|什麼)|還沒(?:確認|看)/.test(t)&&!/調解通知|刑事|行政訴訟|扣押命令|執行命令/.test(t))||(order&&hearing&&unsure&&!explicitNo);
 const related=/^(?:更正|補充|不是|那|我剛|其實|剛看|剛才|確定)/.test(t)&&/法院|支付命令|開庭通知|庭期|傳票|那筆.{0,8}欠|(?:提|寄|寫|辦|聲明)異議/.test(t);
 const debtorCue=/收到|寄給|寄來|寄去|送來|舊會址|舊地址|代收|轉交|有異議|提異議|異議期限|不同意|沒異議|剛看到|被.{0,10}(?:聲請|申請)支付命令/.test(t);
 const continued=active&&related&&/(?:提|寄|寫|辦|聲明)異議/.test(t)&&!/選舉|罷免|社務|大會決議|調解|扣押|刑事/.test(t);
 const pickup=/取件通知|招領單|領件通知|招領通知/.test(t)&&/只(?:有|看到|收到)|尚未領|沒看到內容|還沒領/.test(t)&&/法院|司法|傳票|支付命令/.test(t);
 const witness=/證人/.test(t)&&/徵詢|詢問|調查/.test(t)&&/可出庭|能到庭|方便.{0,4}(?:出庭|到庭)|可到庭/.test(t)&&!/證人傳票.{0,12}(?:寫著|寫明|指定)/.test(t);
 const creditorAct=/(?:要|想|怎麼|如何|打算).{0,14}(?:聲請|申請|核發).{0,8}支付命令|(?:聲請|申請)支付命令.{0,10}(?:追欠|用誰|要附|對方欠)/.test(t);
 const creditor=scope.test(t)&&creditorAct&&!/被.{0,10}(?:聲請|申請)支付命令/.test(t)&&(explicitNo||!/收到.{0,12}支付命令|支付命令.{0,9}已寄來/.test(t));
 const paymentQuestion=order&&debtorCue||continued;
 const currentAdmin=/行政執行分署|行政執行機關|行政執行署/.test(t)&&/扣款|扣押|執行通知|執行命令/.test(t)&&(/裁罰|罰鍰|公法|民事.{0,8}二十|民事.{0,8}20/.test(t)||explicitNo);

 const explicitOtherOrder=/(?:另(?:外)?|又|同時|也)(?:有|收到).{0,12}(?:地方法院|法院).{0,8}支付命令/.test(t);
 const actualOrder=explicitOtherOrder||!explicitNo&&/(?:收到|真的是|確實是|確定是)(?:地方法院|法院)(?:寄的|送的|發的|核發的)?(?:正式)?支付命令/.test(t);
 const privateDocument=/存證信函|律師函|催款信|催繳函|討債(?:函|通知)|還款信|催討通知/.test(t);
 const privateIssuer=/廠商|供應商|債權人|房東|私人|律師|事務所|催收公司/.test(t);
 const deniesCourt=/(?:不是|並非|不是由|並不是|不是出自)(?:地方法院|法院|司法)|沒(?:有)?收到(?:真正的)?法院.{0,7}支付命令|法院沒有(?:寄|發|核發)/.test(t);
 const privateDemand=privateDocument&&privateIssuer&&(deniesCourt||/(?:廠商|供應商|債權人|律師|催收公司|房東).{0,4}(?:自己)?寄(?:來|的).{0,8}(?:信|函)|(?:只是|僅是|只有).{0,5}(?:存證信函|律師函|催款信)/.test(t))&&(!actualOrder||deniesCourt&&!explicitOtherOrder);
 const realCivilExecution=/民事執行處|法院.{0,12}(?:扣押|查封|民事執行|執行命令|收取命令)/.test(t)&&/(?:收到|寄來|寄發|銀行已|已被|被扣|通知|文件|公文|命令|分署)/.test(t)&&!currentAdmin;

 const executionMention=/扣.{0,4}(?:銀行|戶頭|款|帳)|扣押|強制執行|執行法院|查封/.test(t);
 const unknownIssuer=order&&!actualOrder&&!privateDemand&&!realCivilExecution&&/(?:不確定|看不清|不知道|懷疑).{0,12}(?:誰寄|誰發|哪裡寄|(?:法院|地院).{0,6}(?:發|寄|送)|是真是假)|發件人看不清|寄件人不明/.test(t);
 const overdue=/已過|過了|超過|逾期|來不及|沒趕上/.test(t)&&/二十|20|期限/.test(t)&&!/不到|還沒到|還有|還剩/.test(t);
 const coopConflict=/合作社/.test(t)&&/理事/.test(t)&&/(?:他|理事|對方).{0,5}(?:自己|本人).{0,6}(?:聲請|申請)支付命令|(?:自己的?理事|理事本人).{0,5}(?:向法院)?(?:聲請|申請)支付命令/.test(t)&&/誰|異議|代表/.test(t);

 if(!pick&&!pickup&&!witness&&!creditor&&!currentAdmin&&!privateDemand&&!scope.test(t)&&!paymentQuestion&&!(explicitNo&&/扣押命令|執行命令|收取命令/.test(t))&&!(hearing&&court)&&!(active&&related))return null;
 const build=(title,summary,steps,refs,extra={})=>({direct:true,category:'團體會務｜法院文書與期限',title,summary,steps,refs,questionState:{focus:"cross-court-document"},...extra});
 if(!pick&&currentAdmin){
  return build('行政執行分署的扣款通知，不用民事支付命令的 20 日','先照扣款文書確認誰是義務人，分清楚是要爭原裁罰，還是要爭扣款等行政執行措施。',[
   ['先看主文、送達及執行案號','協會和前理事長姓名同列，不代表兩人都被罰。核對原處分及執行文書所列義務人；只是代表人不等於個人受罰。不要在這裡貼完整文書或案號。'],
   ['執行措施向分署反映，不等於訴願原裁罰','依行政執行法第9條，對執行命令、方法或程序有異議，於執行程序終結前向執行機關聲明異議；不會因此自動停止，必要時另問如何申請停止。對原裁罰不服，另看原處分的救濟教示與期限；一般訴願的三十日並不由扣款通知重新起算。']
  ],[execAdmin,appeal],{paymentContext:false});
 }
 if(!pick&&!actualOrder&&realCivilExecution&&(explicitNo||order||privateDocument||/爭議|異議|去哪|報哪/.test(t))&&!overdue){
  return build('法院扣押存款：先找民事執行處，不套支付命令20日','法院扣押存款的通知，不是支付命令。私人催款也不能替代法院文件。先依扣押文書向發文法院民事執行處核對，不能用支付命令的20日推算。',[
   ['先看公文與案件性質','核對執行案號、債務人、執行名義、扣押範圍和當前進度，留信封、銀行通知、契約與付款資料。不要在這裡張貼完整文件。'],
   ['執行程序和是否真的欠款分開','對執行命令、方法或程序有異議，依強制執行法第12條在程序終結前向執行法院聲請或聲明異議，不會自動停扣。不承認債權時，要看執行名義和事實發生時點；可能適用第14條債務人異議之訴或其他程序，宜帶文件儘速問法院或法律扶助，不以一份20日異議狀處理所有事項。'],
   ['縣府不是執行救濟窗口','不要等縣府再處理法院文書。若另有補助或會內通報規定，向其權責承辦另確認，不先認定一律要報。']
  ],[civil(12,'對執行措施聲明異議'),civil(14,'債務人異議之訴'),execCivil,courtHelp],{paymentContext:false});
 }
 if(!pick&&unknownIssuer){
  return build('先確認是不是法院核發，不只看信件標題','封面有「支付命令」四個字，不代表法院已核發。先檢查文書第一頁的發文法院，再使用法院官網查到的電話向書記官核對，不要照私信的帳號付款或只打信上提供的電話。若可能是法院文書，請儘速確認，以免誤算期限。',[],[guide,courtHelp],{choiceHeading:'核對後，發文的是誰？',choices:[['payment','確認是法院核發'],['private','確認只是私人催款']].map(([id,label])=>({label,question:raw+'；櫃檯確認法院文書:'+id})),paymentContext:false});
 }
 if(pick==='private'||(!pick&&privateDemand)){
  return build('私人催款函不是法院支付命令','就你描述，這不是法院核發的支付命令。不適用法院支付命令的20日異議，也不會因信上寫七天或「支付命令」就必須出庭。先核對原契約、請款及付款紀錄。',[
   ['查誰寄、哪筆款、何時回覆','留好信函與送達紀錄。私人催款不會因二十天不回就成為法院的執行名義；契約或其他法律的催告效果要另看。收到真正的法院文書時，依該文書與合法送達日處理，不用這封函算司法期限。拿不準時可從法院官網找電話查發文，勿只按私信提供的付款資訊。']
  ],[cpc(516,'法院命令送達後的異議'),guide],{paymentContext:false});
 }
 if(!pick&&order&&!explicitNo&&!creditor&&executionMention&&(overdue||/已被扣|收到.{0,8}(?:扣押|執行)|已開始扣|開始扣|已經執行/.test(t))){
  return build('支付命令已進到扣款？先分送達、逾期、法院執行','先核實不是正在等開庭。請同時核對支付命令的合法送達及執行文書；如果確定已逾期，一般支付命令異議不能當成仍可用。',[
   ['兩個窗口，查的東西不同','向發命令的法院查支付命令的送達、異議期限及有無確定證明；銀行確實有扣款或扣押，就向執行文書上的法院民事執行處確認案號、債務人、目前措施和是否已撥款。先保留文書及付款資料。'],
   ['有爭議，法院可能准停止，但不是自動','未依法及時異議的支付命令可作執行名義，不等於所有債權爭議都已判決確定。對債權存在有爭議，按個案評估確認訴訟或其他適用程序；依民事訴訟法第521條，提起債權不存在的確認之訴後，法院得依聲請准提供相當擔保停止執行。先找律師或法律扶助，不保證聲請一定准，也不因提出就停止。'],
   ['縣府通報不能取代法院程序','是否另依補助、契約或特殊規定向縣府通報，另案確認；先處理法院的接收與執行期限，不等縣府回覆。']
  ],[cpc(516,'法院異議期限'),cpc(518,'逾期異議'),cpc(521,'執行名義及聲請停止'),execCivil,courtHelp],{paymentContext:false});
 }
 if(pick==='enforce'||(!pick&&explicitNo&&/扣押命令|執行命令|收取命令/.test(t)))return build('扣押或執行文書：不套支付命令期限','請依文書上的說明和送達資料，立即向發文法院的民事執行處確認程序與期限。不要用支付命令的20日推算。',[],[courtHelp],{paymentContext:false});
 if(!pick&&witness){
   return build('徵詢證人到庭時間：先回覆可到庭日期','如果來信只是問您哪天方便，還沒有指定庭期，請依信上要求和期限回覆可以到庭的日期，並留存回覆。這不等於已定庭期，也不是支付命令。',[
    ['不確定怎麼回','請用法院官網查到的電話向承辦書記官確認回覆方式、期限及是否已有正式庭期。收到正式傳票後，再按所載時間與要求辦理；如不能到庭，及早向法院說明，不要自行不到。']
   ],[courtHelp],{paymentContext:false});
 }
 if(!pick&&creditor&&!coopConflict){
   return build('協會要向法院聲請支付命令：先核對債權人和證據','這是債權人向法院聲請，不是收到支付命令後提異議。若契約與款項顯示債權屬於協會，原則上由協會列為聲請人、現任有權代表的人具名代表，不是把理事長個人列為債權人。',[
    ['確認誰是出借人','先看契約、匯款由誰支付、對方承諾向誰還款。如由個人出借或代表權尚有爭議，請先帶契約、立案或法人登記、章程及選任資料向法院服務中心核對，不要自行改列。'],
    ['準備聲請狀和佐證','寫清雙方、代表人、債務人送達地址、請求金額及原因；準備借據、匯款紀錄、到期或催款資料等釋明，依債務人人數附繕本。支付命令可請求一定數量的金錢、其他代替物或有價證券，並有不能用公示送達等限制。'],
    ['向有管轄權的法院提出','一般可從債務人住所地、法人主事務所或營業所所在地的法院核對。若地址不明、不確定能否送達或債務已明確有爭議，先問法院服務中心應採何種民事程序。']
   ],[filingGuide,cpc(40,'團體的當事人能力'),cpc(52,'團體代表人'),cpc(508,'聲請標的'),cpc(509,'督促程序限制'),cpc(510,'法院管轄'),cpc(511,'聲請內容與釋明')],{paymentContext:false});
 }
 if(pick==='pickup'||(!pick&&pickup)){
   const clear=raw.replace(/[;；]櫃檯確認法院文書:[a-z]+$/i,'');
   const choices=[['hearing',labels.hearing],['payment',labels.payment],['enforce','扣押或執行文書']];
   return build('只有取件通知：先領件辨認法院文書','先按取件通知儘速領件，辨認文書第一頁的標題；若通知是寄存送達，或取件／期限有疑問，立即用法院官網查來的電話向發文法院確認。只看到通知不能判斷文書種類，也不能只用取件日推算送達或期限。',[
     ['不用填個資','保留通知和信封。看清楚標題後，再選下方對應的類型；若還有疑問，可聯絡法院書記官，不必在這裡填姓名、案號或上傳完整文書。']
   ],[courtHelp],{choiceHeading:'領到文書後，第一頁是什麼？',choices:choices.map(([id,label])=>({label,question:clear+'；櫃檯確認法院文書:'+id})),paymentContext:false});
 }
 if(pick==='hearing'||(!pick&&hearing&&(explicitNo||active&&!order&&related||court&&!order))){
   return build('法院開庭通知：先確認到庭與書面要求','法院開庭通知或傳票不是支付命令，不能套用支付命令的 20 天異議程序，也不能自行認定只寄書面就能取代到庭。',[
    ['先看通知、再確認是否須到庭','依通知確認日期、庭別（民事、刑事或其他）、通知對象與身分、是否指定本人到場及要帶的資料。若時間有衝突、想改期或只提交書面，請在期日前向法院書記官確認，未獲法院同意不要自行不到。'],
    ['依本案代表權判斷','民事案件的團體代表要核對實際代表權；總幹事職稱本身不是代表權。獲准由非律師代理有法定條件；若通知對象是證人、被告或另有指定，請以該通知及法院指示為準。']
   ],[cpc(52,'團體代表人'),cpc(68,'民事非律師代理原則須經許可'),courtHelp],{paymentContext:false});
 }
 if(pick==='unknown'||(!pick&&ambiguity)){
  const clear=raw.replace(/[;；]櫃檯確認法院文書:[a-z]+$/i,'');
  return build('先辨認法院文書，再處理期限','法院的支付命令和開庭通知是兩種程序，請先看第一頁標題和文書要求；不必輸入案號、姓名、地址或上傳完整文書。',[
   ['如果封面看不懂','請用法院官網查到的電話找發文法院書記官，核對文書性質、送達日、期限或庭期，不要只看信封，也不要等到最後一天。']
  ],[guide],{choiceHeading:'文書第一頁寫的是哪一種？',choices:Object.entries(labels).map(([id,label])=>({label,question:clear+'；櫃檯確認法院文書:'+id}))});
 }
 if(!pick&&(!order&&!continued||explicitNo))return null;
 const coop=/合作社/.test(t)&&!/不是合作社|並非合作社/.test(t);
 const substitute=/會計|受僱人|同仁|員工|秘書|工作人員|事務所|營業所/.test(t)&&/代收|轉交|收信|交給|拿給|簽收|收下|簽領/.test(t);
 const representation=/總幹事|代送|代簽|代辦|理事長|代表人|新任|委任|簽名|社員個人|兩者都列/.test(t);
 const steps=[
  ['有爭議：向發命令的法院提出異議','被列為債務人的人或團體，可在合法送達後 20 日內，向發命令的法院對全部或一部提出異議，不必說明理由。只爭執一部分時，寫清楚異議的金額或範圍。'],
  ['打電話可核對，不算提出異議','可向發命令的法院查程序與期限，但不要只用電話說不同意。依司法院說明，期限內用郵寄或親自遞交異議狀等方式向發令法院提出。留存書狀與收件證明，先確認法院的收件方式，不等最後一天。'],
  ['寄到舊址、轉收或寄存：先核對送達','實際轉交到手的日期不一定是法律上的送達日，也不能只憑舊址斷定無效。留好信封、招領或寄存資料，立刻向發命令的法院核對送達日、異議截止日及收件方式；不要等到開庭或縣府回覆。'],
  ['異議後的程序','在期限內合法異議的範圍，支付命令失效，該範圍轉入民事訴訟或調解；之後若另收到法院通知，再按通知辦理。未依法及時異議的範圍，支付命令可以成為強制執行的依據。']
 ];
 if(substitute)steps.push(['會計先收不一定要等理事長看見才起算','如送達人到正確的事務所或營業所沒遇見應受送達人，而交給有辨別事理能力的受僱人，且該人不是他造當事人，可能依第137條已合法補充送達。不能一律從理事長閱覽日開始算，也不能只憑會計轉交推定某一天，請立刻向發令法院核對送達證書、受領人、地點及異議截止日。']);
 if(representation)steps.push(['代送與代簽不是一回事','由實際有權代表的人以團體名義處理，總幹事代送簽妥的書狀不等於取得簽署或訴訟代理權。可備章程、改選紀錄和立案或法人登記資料，向法院核對代表權和應附文件。代表尚有疑義或文件未齊，立即向發令法院確認遞狀與補正，不要自行等到變更完成。']);
 if(representation)steps.push(['團體及個人先按命令列名分開','若只有團體被列為債務人，不要用個人名義代替。個人也被列名時，各核對各自的送達及異議範圍；新任開始知悉不一定重算團體的期限。']);
 if(coop&&coopConflict)steps.push(['對方是本社理事：由監事代表合作社','依合作社法第39條第1項第4款，合作社和自己的理事為訴訟上行為時，由監事代表合作社。不要請聲請支付命令的理事兩邊代表，也不因另一位理事平常可對外代表就直接替代監事。向發命令的法院核對監事身分、應備文件與期限，不先等縣府或一般社員大會。']);
 if(coop&&!coopConflict)steps.push(['合作社先核對誰有代表權，不等例行社員大會','依合作社法、章程與實際代表資料判斷誰得代表。民事異議期限不以社員大會先召開為前提。供應商爭議中如有社員個人訂單，不只憑訂單印象認定責任，先核對命令列名、契約與請求範圍。']);
 if(/縣府|補助|申報|備查|通報/.test(t))steps.push(['向縣府反映不等於向法院異議','縣府不是支付命令異議的收件機關。若另牽涉縣府補助、契約或團體內部通報，再依各自的規定核對，不能用該程序替代法院異議，也不宜假定只要收件就一律要向縣府申報。']);
 return build('法院支付命令：不等開庭，先核對異議期限','支付命令本身不是開庭通知。有爭議，先在合法送達後20日內向發命令的法院提出異議；不用先開庭或等縣府。',steps,[guide,cpc(516,'20 日期限及全部或一部異議'),cpc(519,'異議後程序'),cpc(521,'未異議的執行效力'),model,...(substitute?[cpc(136,'送達處所'),cpc(137,'符合條件時可由受僱人收件')]:[]),...(coop?[coopConflict?coopSuit:coopLaw]:[]),...(representation?[cpc(52,'團體代表權')]:[])]);
}
// Do not allow an adjacent association question to swallow a live court deadline.
function receivedMixedOrder(raw){
 const t=String(raw??'').trim().normalize('NFKC').replace(/\s/g,'').replace(/^(?:另(?:外)?問|新題|換(?:個|一個)?(?:問題|題)|重開一題)[,。:;]*/,'');
 if(!scope.test(t)||t.length>400||!/收到(?:地方法院|法院)(?:正式|寄來的|發的|核發的|送的)?[「『]?支付命令|(?:地方法院|法院)(?:寄來|送來|發來)的?[「『]?支付命令/.test(t))return null;
 if(/(?:沒(?:有)?|未|還沒|不是|並非|假如|如果|若|也許|可能|不確定)(?:真的|確定|已|已經)?收到(?:地方法院|法院).{0,7}支付命令|(?:假如|如果|假設|若|不確定|可能).{0,7}(?:法院|地方法院).{0,7}支付命令|(?:不是|並非)(?:法院)?支付命令|不確定.{0,10}(?:發件|真偽|真的|法院發)|只是.{0,8}(?:存證信函|催款|律師函)|已被扣|法院.{0,6}(?:查封|扣押)|行政執行分署/.test(t))return null;
 if(!/大會|會議|預算|帳務|核銷|改會址|舊(?:會址|地址|址)|轉交|代收|貼.{0,8}群組|群組.{0,8}貼/.test(t)||!/異議|只認|不認|部分|期限|多久|開庭.{0,6}(?:等|先)/.test(t))return null;
 const result=route(t);
 if(!result||!/合法送達後20日/.test(result.summary))return null;
 const steps=[...result.steps];
 if(/群組|公開|完整公文/.test(t))steps.push(['不要貼整份法院文書','保留原本和信封，依團體權限只向需要處理的人提供必要資訊；向法院備件走正式管道，不把姓名、案號、地址或金額群發。']);
 if(/預算/.test(t)&&/協會|社團法人|社會團體/.test(t)&&!/合作社|公會|工會/.test(t.replace(/不是(?:一般)?合作社/g,''))){
  steps.push(['補預算是另一件事','依法定團體及章程程序編造、審議並據實留存。若一般協會確因故未能如期開大會，依社會團體財務處理辦法第11條先經理事、監事會依法各自或聯席會議通過，再提大會追認、正式報備；已被否決或未依法通過的，不補簽成已通過。不要等大會或核銷才處理法院異議。']);
 }
 if(/會議紀錄|會務紀錄/.test(t))steps.push(['會務紀錄與法院期限無關','依適用規定和章程保存原始會議紀錄，若正在處理爭議，不丟棄可能相關資料。一般協會大會與理監事會的紀錄報備不同，不以保存或送縣府代替法院異議。']);
 const refs=[...result.refs,...(steps.some(x=>x[0]==='補預算是另一件事')?[{title:'社會團體財務處理辦法第11條：預算與追認',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=11'}]:[])];
 return {...result,steps,refs};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,receivedMixedOrder};return;}
root.verifiedAssociationPaymentOrder=route;
root.verifiedReceivedMixedOrder=receivedMixedOrder;
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
const cpc=(n,title)=>({title:'民事訴訟法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0010001&flno='+n});
const guide={title:'司法院：支付命令及提出異議',source:'https://www.judicial.gov.tw/tw/cp-1450-1785-e18e0-1.html'};
const model={title:'司法院：民事異議狀（對支付命令異議）',source:'https://www.judicial.gov.tw/tw/cp-1365-4072-a184f-1.html'};
const courtHelp={title:'司法院：發文法院與聯合服務中心',source:'https://www.judicial.gov.tw/tw/cp-161-25-bfde0-1.html'};
const coopLaw={title:'合作社法第34條：理事所推的對外代表',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=34'};
const labels={payment:'法院支付命令',hearing:'法院開庭通知',unknown:'尚未確認公文標題'};
const scope=/協會|社團法人|人民團體|社會團體|理事長|總幹事|合作社|公會|工會/;
function route(q,active=false){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>440||/^(?:另問|新題|換題|重開一題)|管委會/.test(t))return null;
 const pick=t.match(/;櫃檯確認法院文書:(payment|hearing|unknown)$/)?.[1];
 const explicitNo=/不(?:是|叫|屬於)(?:法院)?[「『]?(?:民事)?支付命令|並非(?:法院)?[「『]?(?:民事)?支付命令/.test(t);
 const hearing=/開庭通知|言詞辯論(?:期日|通知)/.test(t)||/傳票/.test(t)&&/法院|庭期|開庭/.test(t)&&!/會計傳票|出納傳票|記帳傳票/.test(t);
 const unsure=/不確定|分不清|不知道|看不懂|可能|不曉得|還沒確認|還沒看/.test(t);
 const court=/法院|司法|民事/.test(t);
 const order=/支付命令/.test(t);
 const ambiguity=(!order&&!hearing&&court&&unsure&&/通知|信|公文|文書/.test(t)&&/不確定(?:是|哪|什麼)|分不清|不知道(?:是|哪|什麼)|看不懂|不曉得(?:是|哪|什麼)|還沒(?:確認|看)/.test(t)&&!/調解通知|刑事|行政訴訟|扣押命令|執行命令/.test(t))||(order&&hearing&&unsure&&!explicitNo);
 const related=/^(?:更正|補充|不是|那|我剛|其實|剛看|剛才|確定)/.test(t)&&/法院|支付命令|開庭通知|庭期|傳票|那筆.{0,8}欠|(?:提|寄|寫|辦|聲明)異議/.test(t);
 const debtorCue=/收到|寄給|寄來|寄去|送來|舊會址|舊地址|代收|轉交|有異議|提異議|異議期限|不同意|沒異議|剛看到|被.{0,10}(?:聲請|申請)支付命令/.test(t);
 const continued=active&&related&&/(?:提|寄|寫|辦|聲明)異議/.test(t)&&!/選舉|罷免|社務|大會決議|調解|扣押|刑事/.test(t);
 const paymentQuestion=order&&debtorCue||continued;
 if(!pick&&!scope.test(t)&&!paymentQuestion&&!(explicitNo&&/扣押命令|執行命令|收取命令/.test(t))&&!(hearing&&court)&&!(active&&related))return null;
 const build=(title,summary,steps,refs,extra={})=>({direct:true,category:'團體會務｜法院文書與期限',title,summary,steps,refs,questionState:{focus:"cross-court-document"},...extra});
 if(!pick&&explicitNo&&/扣押命令|執行命令|收取命令/.test(t))return build('扣押或執行文書：不套支付命令期限','請依文書上的說明和送達資料，立即向發文法院的民事執行處確認程序與期限。不要用支付命令的20日推算。',[],[courtHelp],{paymentContext:false});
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
 // Avoid answering the creditor’s different application procedure as a debtor’s objection.
 if(!pick&&/(?:要|想|怎麼|如何|打算).{0,12}(?:聲請|申請|核發).{0,5}支付命令/.test(t)&&!/收到|異議|通知|被.{0,10}(?:聲請|申請)/.test(t))return null;
 const coop=/合作社/.test(t)&&!/不是合作社|並非合作社/.test(t);
 const representation=/總幹事|代送|代簽|代辦|理事長|代表人|新任|委任|簽名|社員個人|兩者都列/.test(t);
 const steps=[
  ['有爭議：向發命令的法院提出異議','被列為債務人的人或團體，可在合法送達後 20 日內，向發命令的法院對全部或一部提出異議，不必說明理由。只爭執一部分時，寫清楚異議的金額或範圍。'],
  ['打電話可核對，不算提出異議','可向發命令的法院查程序與期限，但不要只用電話說不同意。依司法院說明，期限內用郵寄或親自遞交異議狀等方式向發令法院提出。留存書狀與收件證明，先確認法院的收件方式，不等最後一天。'],
  ['寄到舊址、轉收或寄存：先核對送達','實際轉交到手的日期不一定是法律上的送達日，也不能只憑舊址斷定無效。留好信封、招領或寄存資料，立刻向發命令的法院核對送達日、異議截止日及收件方式；不要等到開庭或縣府回覆。'],
  ['異議後的程序','在期限內合法異議的範圍，支付命令失效，該範圍轉入民事訴訟或調解；之後若另收到法院通知，再按通知辦理。未依法及時異議的範圍，支付命令可以成為強制執行的依據。']
 ];
 if(representation)steps.push(['代送與代簽不是一回事','由實際有權代表的人以團體名義處理，總幹事代送簽妥的書狀不等於取得簽署或訴訟代理權。可備章程、改選紀錄和立案或法人登記資料，向法院核對代表權和應附文件。代表尚有疑義或文件未齊，立即向發令法院確認遞狀與補正，不要自行等到變更完成。']);
 if(representation)steps.push(['團體及個人先按命令列名分開','若只有團體被列為債務人，不要用個人名義代替。個人也被列名時，各核對各自的送達及異議範圍；新任開始知悉不一定重算團體的期限。']);
 if(coop)steps.push(['合作社先核對誰有代表權，不等例行社員大會','依合作社法、章程與實際代表資料判斷誰得代表。民事異議期限不以社員大會先召開為前提。供應商爭議中如有社員個人訂單，不只憑訂單印象認定責任，先核對命令列名、契約與請求範圍。']);
 if(/縣府|補助|申報|備查|通報/.test(t))steps.push(['向縣府反映不等於向法院異議','縣府不是支付命令異議的收件機關。若另牽涉縣府補助、契約或團體內部通報，再依各自的規定核對，不能用該程序替代法院異議，也不宜假定只要收件就一律要向縣府申報。']);
 return build('法院支付命令：不等開庭，先核對異議期限','支付命令本身不是開庭通知。有爭議，先在合法送達後20日內向發命令的法院提出異議；不用先開庭或等縣府。',steps,[guide,cpc(516,'20 日期限及全部或一部異議'),cpc(519,'異議後程序'),cpc(521,'未異議的執行效力'),model,...(coop?[coopLaw]:[]),...(representation?[cpc(52,'團體代表權')]:[])]);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationPaymentOrder=route;
})(typeof window!=='undefined'?window:globalThis);

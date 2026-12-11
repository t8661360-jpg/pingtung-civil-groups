(function(root){
'use strict';
const assoc={title:'人民團體會務輔導辦法第12條：會議紀錄留存與查閱',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'};
const fin={title:'社會團體財務處理辦法第20至22條：收支、保存、財務查核',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'};
const pd={title:'個人資料保護法第5、19、20條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'};
const gov={title:'政府資訊公開法第3、7、9至18、20條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0020026'};
const subsidyRule={title:'屏東縣政府對民間團體補助經費作業要點第9點',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
const moi={title:'內政部函釋：會議紀錄調閱及主管機關持有文件',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256756'};
const monitor={title:'合作社監事監查規則第2、6至11條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050122'};
const coop={title:'合作社法第35至37、39條：社員及債權人查閱',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const creditLaw={title:'信用合作社法第36、37條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380058'};
const banking={title:'銀行法第48、49條：客戶資料保密及法定財報公告',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380001'};
const supervisorLaw={title:'公司法第218條：執行監查職務',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=J0080001'};
function creditRecords(q,t){
 const pick=t.match(/;櫃檯確認信合社資料:(public|audit)$/)?.[1];
 const b=t.replace(/;櫃檯確認信合社資料:[a-z]+$/,'');
 const facts=b.replace(/(?:不是|並非|不談|不是在問)(?:要問)?(?:信用合作社|信合社)/g,'');
 if(!/信用合作社|信合社/.test(facts)||/^(?:請刪|請幫我寄|幫我轉傳|直接送給)/.test(b))return null;
 const publicReport=/年報|公開.{0,8}(?:財報|報表|報告|資料)|財務報表|資產負債表|公開財報/.test(b);
 const sensitive=/憑證|存放款|存款明細|放款明細|放款往來|匯款明細|內部查核|內部帳冊|客戶資料/.test(b.replace(/(?:不是|不要|不用)(?:要|看|查)?(?:其他人|客戶|別人)的?(?:存款明細|放款明細|匯款明細|資料|個資)/g,''));
 const ownLoan=/自己的(?:存款|放款|匯款)|本人(?:貸款|存款|放款)|本人帳戶/.test(b)&&!publicReport&&!/監事|內部查核/.test(b);
 const inquiry=/看|查|調閱|找|影印|複製|提供|公開|公告|可以|能不能|分別|保密|給社員/.test(b);
 if(!inquiry||!publicReport&&!sensitive||!publicReport&&!ownLoan&&!/監事|社員|客戶|存放款|內部/.test(b))return null;
 const financePath=['已公告的財報，可以查閱','先到該信用合作社官網找公開的財務資訊；找不到可問營業處所查看依法備置的公開財報。信用合作社法第37條準用銀行法第49條，應公告的是財務報表及指定項目，不等同完整年報與所有附件都會放在網路上。'];
 const auditPath=['監事為職務查核，不等於可交給其他人','信用合作社法第36條準用公司法第218條。監事執行職務得查核、抄錄或複製相關簿冊文件，但不能因此把內部原始憑證轉交給其他社員或社員代表。若需作內部報告，先由該社法遵或稽核核對權限、必要範圍及是否遮蔽。'];
 const secretPath=['客戶存放款和匯款資料，不是年報','依信用合作社法第37條準用銀行法第48條，客戶的存款、放款或匯款資料原則上應保密；有法定例外才依該程序處理。社員或社員代表的身分本身不構成例外。請勿貼出姓名、帳號或完整單據。'];
 const options=sensitive&&publicReport&&!pick&&/不確定|不知道|兩種|分別/.test(b)?[['找已公告財報','public'],['辦內部監事查核','audit']].map(([label,key])=>({label,question:String(q??'')+'；櫃檯確認信合社資料:'+key})):null;
 if(ownLoan)return {direct:true,category:'信用合作社｜本人往來資料',title:'查本人的往來資料，請向信用合作社核對',summary:'請向原往來信用合作社詢問本人資料的查詢程序及身分驗證。不要把帳號、證件或單據貼在這裡。查自己的資料不是要求監事把內部查核文件交出來。',steps:[secretPath],refs:[creditLaw,banking],questionState:{focus:'cross-record-access',explicitCoopRecords:true}};
 return {direct:true,category:'信用合作社｜公開財報與內部查核',title:pick==='audit'?'監事依職務查核，不能把憑證當成公開報表':pick==='public'||!sensitive?'查信用合作社的已公告財報':'信用合作社的公開財報和客戶憑證，不能當成同一種資料',
 summary:pick==='public'||!sensitive?'先找信用合作社的公開財務資訊，或向該社營業處所查閱依法公告的財報。':pick==='audit'?'監事可依法查核必要資料，但交給其他社員是另一件事；沒有法定依據，不把客戶憑證影印給他。':publicReport?'可以分享已依法公開的財報；不能只因對方是社員或社員代表，就把內部存放款憑證交給他。':'不能只因對方是社員或社員代表，就交付內部財務憑證；先分清職務查核與對外提供。',
 steps:pick==='public'?[financePath,...(sensitive?[secretPath]:[])]:pick==='audit'?[auditPath,secretPath]:sensitive?[...(publicReport?[financePath]:[]),auditPath,secretPath]:[financePath],refs:[creditLaw,banking,...(sensitive&&pick!=='public'?[supervisorLaw]:[])],questionState:{focus:'cross-record-access',explicitCoopRecords:true},...(options?{choiceHeading:'您接著想核對哪一種資料？',choices:options}:{})};
}
function cooperativeCreditorAccess(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const orgT=t.replace(/(?:不是|並非)(?:信用合作社|信合社)[，,、；;]?(?:而是|是)(?=(?:一般|普通)合作社)/g,'');
 const coopType=/合作社/.test(orgT)&&!/信用合作社|信合社|信用部|不是(?:一般|普通)?合作社|縣府持有|向縣府/.test(orgT);
 const access=/查[閱閲]|翻.{0,8}帳|(?:看|索取|提供|交).{0,8}(?:帳|簿冊|書類|財報|財務|交易流水|網銀)|(?:簿冊|書類).{0,8}(?:看|查|拿)/.test(t);
 const creditor=/供應商|貨款|欠我|債權人|債款|賣東西給/.test(t);
 if(/(?:信用合作社|信合社)/.test(t)&&!/(?:不是|並非)(?:信用合作社|信合社)|向縣府|縣府持有|另一家|另外/.test(t)&&access&&creditor&&/(?:貨款|債款|供應商|債權人)/.test(t)){
  return {direct:true,guarded:true,category:'信用合作社｜依法核對查閱範圍',title:'先確認是法定書類還是金融往來資料',summary:'你問的是信用合作社。應先查信用合作社法及金融資料保密規定，未規定的事項再核其他相關法律；不能只因有貨款債權就保證能看全部或取得副本。',
  steps:[['先指明要看的文件','如是已公告財務報表，可先找信用合作社官網；若是個別簿冊，請向該信用合作社確認文件名稱、債權證明及法定查閱範圍。網銀密碼、客戶存放款及匯款資料不得當成一般公開簿冊。']],refs:[{title:'信用合作社法第2、37條',source:creditLaw.source},banking,coop]};
 }
 const follow=prior?.coopCreditor===true&&/^(?:更正|補充|其實)/.test(t)&&creditor&&!/協會|公會|縣府|信合社/.test(t);
 if(!(coopType||follow)||!access||!creditor||t.length>215||/另一家|另一個團體|另外.{0,6}(?:協會|公會|縣府)|同時問/.test(t))return null;
 const statusText=t.replace(/不是(?:現在)?還欠(?:款|我)?|並非(?:現在)?還欠(?:款|我)?|不是未清償|不是已清償/g,'');
 const explicitOutstanding=/(?:還|仍|尚)欠我|尚未(?:清償|付清)|(?:貨款|債款).{0,6}(?:未清|未付|沒付)|沒有清償|還沒結清/.test(statusText);
 const settled=/(?:已|都|早|全部|全數|全額).{0,10}(?:清償|結清|付清|清完|付完)|(?:帳|貨款).{0,8}結清|付完了|還清/.test(statusText);
 const unknown=/沒說.{0,8}(?:清償|結清)|不[確知].{0,8}(?:清償|結清)|是否(?:已經)?(?:清償|結清)|不清楚.{0,6}(?:清償|結清)/.test(t);
 const isMember=/(?:我是|我仍是|我還是)(?:現任|現在的|這家|該合作社的)?社員/.test(t)&&!/不是社員|非社員|沒加入/.test(t);
 const nonMember=/不是.{0,4}社員|非社員|沒加入.{0,4}社員/.test(t);
 const sensitive=/網銀|密碼|銀行帳號|完整交易|全[部份]流水|交易明細/.test(t);
 const scope='可查的是合作社法第35、36條的法定書類，例如章程、社員大會紀錄和年度財務報告。網銀密碼、登入憑證或完整銀行交易明細不在依第37條可當然要求交付的範圍。';
 const summary=isMember?'如果你仍是社員，查閱權來自社員身分，不因貨款結清而消失。'+scope:unknown||settled===explicitOutstanding?'只當過供應商不等於現在有查閱權。要先確認：合作社還有欠你未清償的款項嗎？若已完全結清，也不是社員，不能再用這筆貨款的債權人身分要求查閱。':settled?'如果這筆貨款已全部清償且沒有其他未清債權，不能再以這筆貨款的債權人身分要求查閱。'+(nonMember?'你也不是社員，這兩種查閱資格在本案都沒有。':'如你仍是社員，社員身分的查閱權要分開看。'):'如果這筆貨款仍未清償且你是合作社現有債權人，即使不是社員，也可向合作社申請查閱法定書類。'+scope;
 return {direct:true,guarded:true,category:'普通合作社｜社員與債權人查閱',title:'先確認是否仍是社員或有未清債權',summary,
  steps:[['向合作社確認身分與範圍','請透過合作社正式窗口，說明身分及要查的書類和年度。不要在聊天貼姓名、銀行帳號、交易明細或網銀密碼。'+(sensitive?' 即使有查閱權也不要交出或索取任何人的網銀密碼。':'')]],refs:[coop],coopCreditorContext:{coopCreditor:true}};
}
// Only a formal request for an existing agency-held record, not a filing or a request to create a new record.
function govRequestClockOrTransfer(b){
 const agency=/(?:縣府|公所|政府|機關)/;
 const record=/(?:會議紀錄|開大會的紀錄|開會紀錄|核銷(?:紀錄|資料|單據)|已收存|政府資訊)/;
 if(!agency.test(b)||!record.test(b))return null;
 const notGovernment=/(?:沒有|並非|不是|不要)(?:要|想)?(?:向|跟|找)(?:屏東縣)?(?:縣府|政府|公所|機關).{0,7}(?:申請|調閱|索取)/.test(b);
 if(notGovernment&&!/(?:而是|還是|也要)(?:向|跟)(?:屏東縣)?(?:縣府|政府|公所|機關)/.test(b))return null;
 const transfer=/(?:函轉|轉給|重填|重送|幫我轉|受理機關.{0,8}(?:沒有|不持有))/.test(b)&&/(?:不持有|沒收存|沒持有|手上沒有|沒有.*資料|給錯機關|未在職權內)/.test(b);
 const uncertainOther=/(?:不知道|不清楚|無從確認).{0,10}(?:任何|其他|另一|哪個).{0,8}(?:機關|公所)/.test(b);
 const neverObtained=/(?:未在職權範圍內取得|從未取得|沒有取得|未曾取得|手上沒有|並未收存|沒收存)/.test(b);
 const scope=neverObtained&&(uncertainOther||/另外取得|另向協會|去協會.{0,6}(?:取|拿|要)/.test(b));
 const applied=/(?:向|跟)(?:屏東縣)?(?:縣府|縣政府|政府|公所|機關).{0,22}(?:申請|索取)|(?:向|跟)(?:屏東縣)?政府.{0,14}申請|(?:我|已經)申請.{0,8}(?:提供|政府資訊)/.test(b);
 const clock=applied&&/准駁|受理|幾天內.{0,6}決定|多久.{0,10}(?:決定|給不給)|(?:多|延)幾天|有幾天可以補/.test(b)&&!/申請更正|更正本人|更正已公布|補助申請|申請補助/.test(b);
 if(!transfer&&!scope&&!clock)return null;
 const redaction=/(?:私人電話|簽名|個資|遮蔽|其餘部分|整份拒絕)/.test(b);
 const unknown=scope&&uncertainOther;
 const title=unknown?'機關沒有這份資料，不必另外向協會取得':transfer?'找錯機關，確知誰持有就應函轉並通知':'申請縣府已有的資料：從受理日起算准駁';
 const summary=unknown?'政府機關應說明未在職權內作成或取得；政府資訊公開法不要求它另向協會取得這份原本未持有的文件。':transfer?'受理機關應說明自己沒有；如確知另一機關於職權內作成或取得，應函轉該機關並通知申請人，不是只叫您重送。':'機關受理提供資料的申請後，15 日內決定准駁；必要時最多再延 15 日。這不是協會大會紀錄的報備期限。';
 const steps=[];
 if(transfer||scope)steps.push(['有沒有其他持有機關，要看能否確認','依政府資訊公開法第17條，沒有在職權內作成或取得這份資訊的機關應說明。只有確知其他機關在其職權內作成或取得，才有應函轉並通知您的義務；不知道哪一機關持有，不保證會函轉。']);
 if(clock)steps.push(['補正與通知第三人是不同時鐘','依第11、12條，可補正者在機關通知後 7 日內補正；涉及特定第三人權益且對方未同意時，先書面通知他在 10 日內表示意見。不要把補正天數直接加在准駁期上。']);
 if(redaction&&!unknown)steps.push(['可分離的部分不能一律整份拒絕','依第18條，應審查私人電話等有限制的內容，提供可分離且不受限制的部分；不是承諾整份公開。']);
 if(clock||redaction&&!unknown)steps.push(['駁回應有書面理由','依第16、20條，全部或部分駁回須以書面記明理由；不服得依法救濟。']);
 return {direct:true,category:'政府資訊｜申請既有資料',title,summary,steps,refs:[gov],govRecordsContext:{publicRecords:true},questionState:{focus:'cross-government-records-time-transfer',govOnly:true,explicitGovRecords:true}};
}

function route(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>500)return null;
 if(/退會|退出協會|已經不是會員|不是會員了|前會員|以前的會員/.test(t)&&!/合作社|社員/.test(t))return null; /* 2026-11-30 交叉巡檢第10輪：已退會者查帳法規無明文 */
 /* 第293輪：「合作社監事要（不要）查帳嗎／監事負責查帳嗎」是問監事職責，不是申請查閱，交給 round-fixes（合作社法第39條、監事監查規則） */
 if(/合作社/.test(t)&&!/信用合作社|信合社/.test(t)&&t.length<=18&&/監事(?:會)?(?:要不要|需不需要|一定要|要|需要|負責|有沒有在|會)查帳/.test(t)&&!/社員|債權人|拒絕|不給|憑證|收據|影印|副本|傳票|水單/.test(t))return null;
 const credit=creditRecords(q,t);
 if(credit)return credit;
 const cleanKinds=t.replace(/(?:不是|並非|不談|不是在問)(?:要問)?(?:信用合作社|信合社)/g,'');
 if(/信用合作社|信合社|農會|漁會|工業會|商業公會|工會|管委會|公司股東/.test(cleanKinds))return null;
 const pick=t.match(/;櫃檯確認資料來源:(minutes|finance|gov|coopaudit|coopmember)$/)?.[1];
 const b=t.replace(/;櫃檯確認資料來源:[a-z]+$/,'').replace(/(?:不是|並非)(?:在問|要問)?(?:一般)?(?:協會|合作社)(?=[,、;。是而])/g,'');
 const govFollow=prior?.publicRecords&&/^(?:那|所以|更正|補充|我想知道)/.test(b)&&!/協會自己|合作社|公所場地|我要申請補助|先換|另問|換個題/.test(b)&&/持有|作成|取得|轉給|轉件|不給|拒絕|駁回|答覆|回覆|遮蔽|去識別|補件|補正|期限|書面|十五/.test(b);
 const access=/查閱|查查看|調閱|閱覽|想看|想查|要查|要.{0,5}查合作社|能查|可以查|向合作社查|能看|要看|怎麼看|怎麼給|影印|複製|副本|整(?:份|卷)|索取|拍照|貼到|貼網路|看(?:紀錄|記錄|帳冊|書類|社務|財務)|調資料|申請公開/.test(b);
 const social=/協會|社團法人|團體|社會團體|我是.{0,5}會員/.test(b);
 const ordinaryCoop=/合作社|社員|社務/.test(b);
 const roleUnknown=/沒說|不確定|不知道|這兩種人|兩種身分/.test(b)&&/(?:監事(?:還是|或|跟|和|與)(?:一般|普通)?社員|社員(?:還是|或|跟|和|與)(?:合作社)?監事)/.test(b);
 const monitoringText=b.replace(/(?:不是|不是我在當|並非|非)(?:合作社)?監事(?:會)?/g,'');
 const auditIntent=/監事(?:會|想|要|查|看|能|可|說要)|我是.{0,8}監事|我(?:擔任|是)(?:本社)?監事/.test(monitoringText)&&/監查|查|提供|看|說明|出示|水單|憑證|收據|傳票|租約/.test(b);
 const concreteRecords=/會計憑證|原始.{0,5}(?:單據|憑證|發票|收據)|傳票|水單|帳冊|明細.{0,9}(?:憑證|押金|租金)|(?:押金|租金).{0,18}(?:憑證|明細|收據|租約)/.test(b);
 const government=/縣府|公所|政府|主管機關/.test(b);
 const govRecipient=/向(?:屏東縣)?(?:縣府|政府|公所|主管機關).{0,12}(?:看|申請|索取|調閱|要|查)|(?:縣府|政府|主管機關)(?:已經|早就|早已|已|所)?(?:收到|收過|持有|留存)|政府資訊(?:公開|申請)|政資公開/.test(b);
 const subsidy=/補助金額|公帑|核定項目|(?:核銷|報銷)單據|(?:補助|補貼).{0,13}(?:金額|結案|項目|核銷)|(?:支付|接受).{0,7}補助/.test(b);
 const files=/資料|文件|書類|章程|紀錄|記錄|簽到|名冊|單據|憑證|報表|收據|私人電話|個資/.test(b);
 const askingFunding=/(?:申請|申辦)(?:縣府|政府|屏東縣|民間團體|年度|活動|設備)?補助/.test(b)&&!/政府資訊公開|政資公開|(?:查|看|申請).{0,10}(?:已.{0,5}核定|收到|持有|結案|補助金額)/.test(b);
 const both=/(?:找|問|跟|向)(?:原)?協會.{0,14}(?:還是|或是)|協會(?:也能|也可).{0,10}(?:縣府|政府)/.test(b);
 const nonMember=/不是會員|非會員|並非會員|只是(?:社區)?民眾|一般民眾/.test(b);
 const minutes=/(?:會議|大會|理事會|監事會|聯席會).{0,14}(?:紀錄|記錄|原始|檔案)|(?:原始會議|會議紀錄|會議記錄|簽到簿|簽到表)/.test(b);
 const finance=/財務|銀行明細|發票|憑證|員工薪資|報帳|監事報告|帳冊|帳簿|(?:出納|審查)明細|查帳|借款|決算/.test(b);
 const audited=/決算沒照|要向法院|應向法院|異議|申訴|拒絕|沒義務/.test(b);
 const fileGov=government&&/(?:持有|保有|報送|送給|核備|備查|結案報告|成果報告|政府公開|檔案|資訊公開)/.test(b);
 const answer=(title,summary,steps,refs,opts={})=>({direct:true,category:'團體資料｜查閱與個資',title,summary,steps,refs,questionState:{focus:'cross-record-access'},...opts});
 const care=['查閱不是無限制寄送或轉貼','按法定用途與必要範圍保留可查內容；電話、住址、簽名、銀行帳號、受益者或第三人資料，應核對是否必要及資料提供的依據。未確認前，不把原件電郵給無權人，也不把含個資的原件貼到社群；如需副本，優先詢問可否提供適當遮蔽的版本。請不要在這裡貼原件。'];
 const governmentStep=['縣府持有的資料：向持有機關申請','可依政府資訊公開法或檔案法向持有該文件的縣府機關申請，寫明年度、案名和想看的範圍；是否提供、是否有費用及個資遮蔽由機關依法審查。第18條有不予提供或限制的事由；可以分開的，應提供不受限制的部分。縣府有補助不等於掌管協會所有帳戶或原始憑證。'];
 const mixedMinutes=minutes&&!nonMember&&/(?:向|跟|找|請)(?:我們|自己|原|該)?協會.{0,23}(?:查|看|閱覽|調閱)/.test(b)&&!/不是(?:要|想)?(?:向|跟|找)協會.{0,15}(?:查|看)/.test(b);
 const explicitNotRead=/(?:不是|並非|不必|不需|不用|不)(?:要|想|在問)?(?:向|跟|對)(?:屏東縣政府|縣府|公所|主管機關|政府).{0,6}(?:查|索取|調閱|要資料|申請)|不是(?:要|想)?(?:索取|調閱|申請公開)/.test(b);
 const affirmativeRead=/(?:還|也|另外|才是|主要是|而是)(?:想|要|想要)?(?:向|跟)(?:屏東縣政府|縣府|公所|主管機關|政府).{0,12}(?:查|申請|索取|調閱|要)/.test(b);
 const correctionCause=/有誤|錯誤|寫錯|填錯|列錯|漏列|缺漏|不完整|更正公開資料|更正政府資訊/.test(b);
 const govHolds=/政資公開|政府資訊公開|(?:縣府|政府|公所|主管機關).{0,5}(?:留存|持有|公開|已收到|取得)|(?:向|跟)(?:屏東縣政府|縣府|公所|政府|主管機關).{0,7}(?:申請更正|申請補充|更正)/.test(b);
 const ownRecord=/(?:本人|自己|我的|我本人的|本會|本社|我們協會).{0,24}(?:名字|姓名|名稱|團名|會費|金額|電話|地址|資料|紀錄)|(?:姓名|名稱|團名|會費|金額|資料).{0,14}(?:是我|本人的|我們協會)/.test(b);
 const wantsCorrection=/(?:可不可以|能不能|可以|要|想|打算|如何|怎麼)(?:先|申請)?(?:更正|補上|改正|修正|補充)|申請.{0,8}(?:更正|補充)/.test(b);
 const personalCorrection=govHolds&&ownRecord&&wantsCorrection&&(correctionCause||/更正.{0,32}(?:本人|自己|我的|本會)/.test(b));
 const correction=/(?:更正|修正|補充)(?:它|他們|我方|已公布|公開|政府|機關|該|其|統計|歷年|那份)*.{0,5}(?:資料|資訊|名單|名冊|名稱|團名)|(?:申請|承辦).{0,10}(?:更正|補充)|(?:替|幫|代)(?:他|對方|別人).{0,4}更正/.test(b)&&correctionCause&&/(?:縣|市)政府|縣府|政府|政資|公所|主管機關|公開.{0,8}(?:補助|名單|資料)|主管機關/.test(b)&&!/不是(?:要|在問|申請)?(?:向機關)?(?:更正|補充)|不是更正/.test(b);
 const transfer=/(?:公所|機關|縣府|市府|政府).{0,18}(?:作成|持有|取得)|(?:作成|持有|取得).{0,18}(?:公所|機關|縣府)|第17條/.test(b)&&/作成|他們沒有|自己沒有|確知|確定|函轉|轉給|移轉|不是它|不在它/.test(b)&&government;
 const correctionFollow=govFollow&&prior?.correction&&!/(?:不是更正|只是要看|只想索取|只要取資料|是要索取)/.test(b);
 const isCorrection=correction||correctionFollow||personalCorrection&&!/不是(?:要|在問|申請)?(?:向機關)?(?:更正|補充)|不是更正/.test(b);
 const isPublic=(pick==='gov'||govFollow||government&&(govRecipient||transfer)&&!askingFunding&&(files||subsidy||transfer)&&(!both||nonMember||mixedMinutes))&&(!explicitNotRead||affirmativeRead);
 if(isCorrection){
  const alsoRead=!/不是要索取|不是要調閱/.test(b)&&/另外.{0,9}(?:索取|取資料|查閱|要資料|提供|拿一份|要一份|閱覽)|也.{0,5}(?:索取|取資料|要一份|拿一份|查閱|閱覽)|以及.{0,7}(?:索取|調閱)|一併.{0,5}(?:索取|提供)/.test(b);
  const other=/替他|幫他|代(?:他|對方|另一個|別人)|他的團名|不是我們.{0,5}(?:協會|團體)/.test(b);
  return answer('政府公開資料有誤：更正和索取是兩種申請', '如果政府資料把自己或自己團體的資料寫錯或漏列，可向有權責的政府機關申請更正或補充；從機關受理起30日內准駁，必要時最多再延30日。',[
   ['請資料當事人申請',other?'別人或別的協會的資料，不要用自己團體名義直接代替對方提出；請當事人提出。如確有代理權，先向受理機關核對授權和身分證明。':'請資料涉及的本人、法人或團體提出；團體由有權代表人依機關要求辦理。申請資格依政府資訊公開法第9條。涉及第三人權益時，第15條準用第12條第2至4項，原則先書面通知其10日內表示意見；已同意者除外。'],
   ['把哪一筆錯、為什麼錯寫清楚','用正式申請書，列申請人資料、代表或法定代理人資料（如有）、日期、資料件名、件數、錯誤或不完整的內容，以及更正理由。附證明，例如正式立案文件；公開頁面名稱和公告日期可幫機關定位。不要在聊天裡貼證件。'],
   ['補件、准駁通知和不同意的下一步','第15條準用第11條：可補正的要件，機關通知後7日內補正。不要把補件的7日直接加到處理期限。第16條：核准更正或補充原則上通知結果；原內容若不能或不宜刪除，可用附記註明更正內容。全部或部分駁回要以書面說明理由；不服依第20條依法救濟。'],
   ...(alsoRead?[['另外要一份資料時，期限不同','向持有機關另申請提供：依第12條，自受理起15日內准駁，必要時最多再延15日；不是更正的30日加30日，並依第18條審查限制及可分離部分。']]:[]),
   ...(transfer?[['找錯機關不必自己逐一重送','依第17條，受理機關若未在職權內作成或取得該資訊，須說明；若確知其他機關在其職權內作成或取得，應函轉並通知申請人。']]:[])
  ],[gov],{govRecordsContext:{publicRecords:true,correction:true},questionState:{focus:'cross-record-access',govOnly:true,explicitGovRecords:true}});
 }
 const requestGov=govRequestClockOrTransfer(b);
 if(requestGov&&!mixedMinutes)return requestGov;
 if(explicitNotRead&&!affirmativeRead&&!mixedMinutes){
  if(social&&!ordinaryCoop&&/(?:理事|監事|選任職員|負責人).{0,10}(?:名單|名冊|簡歷|異動|變更|換人)|(?:異動|變更).{0,9}(?:理事|監事|選任職員|負責人)/.test(b)&&/核備/.test(b)&&/網站|公開名單|公開名冊/.test(b)){
   return answer('協會理監事名單有異動：先辦核備，不是申請閱覽','依人民團體法第54條，立案後選任職員簡歷冊或負責人名冊有異動，應在30日內報原主管機關核備。',[
    ['先依實際異動送會務文件','核對本次是改選、補選或遞補，按本來適用的程序作成紀錄；依縣府的現行申辦清單備妥異動名冊和相應紀錄。不要為了等網站顯示更新而錯過核備期限。'],
    ['網站資料和核備分開','公開名冊不是核備的替代文件。若正式報核備後網頁仍未反映，先向該網站的管理機關核對資料來源與更新方式；本站不能確認網頁何時更新。']
   ],[{title:'人民團體法第54條：立案後的章程、職員及負責人異動',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'}],{questionState:{focus:'association-officer-filing-not-record-request',explicitOfficerFiling:true}});
  }
  if(!ordinaryCoop)return null;
 }
 if(!isPublic&&!government&&concreteRecords&&(ordinaryCoop&&(roleUnknown||pick==='coopaudit'||pick==='coopmember'||auditIntent)||social&&!ordinaryCoop&&auditIntent)){
  const priority={questionState:{focus:'cross-record-access',explicitCoopRecords:true}};
  const roleRef=[coop,monitor,pd];
  if(ordinaryCoop&&roleUnknown&&!pick){
   return answer('先分清楚監事監查，還是社員查閱','監事可依職務核對必要帳證；社員依合作社法第37條查閱法定書類。兩種都不是一律有權拿走原件或取得未遮蔽的副本。',[care],roleRef,{...priority,choiceHeading:'您以哪一種身分查資料？',choices:[['我是合作社監事','coopaudit'],['我是普通社員','coopmember']].map(([label,k])=>({label,question:String(q??'')+'；櫃檯確認資料來源:'+k}))});
  }
  if(ordinaryCoop&&pick==='coopmember')return answer('社員可以查法定書類，不是調取所有原始憑證','請向合作社說明要查哪個年度和文件。依第37條，可查第35、36條所列書類，例如章程、社員大會紀錄及資產負債表；沒有一律索取所有發票、租約或副本的權利。',[care],roleRef,priority);
  if(ordinaryCoop)return answer('一般合作社監事可以查必要帳證，不只看公告報表','可以在監查職務範圍內請理事會提供相關帳冊、書表及依法應備的資料，必要時請理事或承辦職員說明。查押金或租金時，先列清交易及期間，核對租約、收款憑證、入帳水單和帳冊。',[
   ['個別監查，和請理事會辦理，是兩件事','監事可個別行使監查，不必等監事會先表決才能查。把監查結果向監事會報告；如要送請理事會辦理，由監事會先通過，再送理事會書面答覆。'],
   ['不用把房客或其他人的資料公布','監事及監查員對因監查知悉的資料負保密義務，依法提出監查報告不等於能公開原件。核對必要欄位，不把房客身分資料或契約貼給無關的人。']
  ],roleRef,priority);
  return answer('一般社會團體由監事會查帳，不必公開完整收據','監事會可以依法查帳；未確認收件人有權取得及必要範圍前，不要把整本帳冊或原始憑證傳出去。監事會依職權核對會計帳冊及原始憑證，例如就混列的租金、押金請會計帶收據及傳票說明；不等同將原件交個別會員，或貼上會員群組。',[
   ['分開查核與公告','可按租約及各筆收付紀錄區分租金和押金，在監事會依法查核。財務收支應定期公告，不等於要公開附有住址、簽章或銀行資料的完整憑證。'],care
  ],[fin,pd],priority);
 }
 if(!access&&!pick&&!govFollow&&!((govRecipient||transfer)&&(files||subsidy||transfer)))return null;
 if(isPublic){
  const grants=subsidy||govFollow&&!files&&!govRecipient&&prior.subsidy;
  const officialOnly=['不是這條途徑的前提：不用先加入協會','這是向實際持有資料的政府機關申請，不是請協會讓非會員查帳。寫明補助案名、年度、會議或文件日期、要看哪些欄位，不用在這裡上傳身分或帳務原件。'];
  const grantStep=['先找核定與支付資訊，原始單據另申請','政府資訊公開法第7條原則上主動公開支付或接受的補助；屏東通案要點第9點規定補助對象、事項和金額按季公開，有不公開或限制事由者除外。結案狀態、報銷單據或附件如非已公布，向實際持有該資料的機關申請，不能保證原始資料都由縣府持有或整卷均可提供。'];
  const redaction=['章程、簽到簿、電話和決議，按各部分審查','申請政府資料不等於把文件公開貼網。依第18條，有隱私、營業秘密等法定限制的部分依法處理；可以分離的，應提供不受限制的部分。可指明希望遮蔽私人電話、地址、簽名、身分證號再提供其餘；不是因此一定全給，也不能光有個資就一律整份拒絕。'];
  const time=['正式申請有准駁期間，拒絕要有書面理由','依第12條，自機關受理提供資料申請之日起15日內決定准駁，必要時最多再延15日；如涉及特定第三人權益，依法先通知其10日內表示意見，已同意者除外。全部或部分駁回，第16條要求以書面記明理由；對決定不服，依第20條可依法提行政救濟。若申請要件能補正，第11條規定機關通知後7日內補正；不是處理期間自動再延7日。'];
  const transferStep=['縣府若沒在職權內作成或取得，要說明；確知其他機關就須函轉','依第17條，受理機關若未在職權內作成或取得這份資訊，應說明情形；如果確知某公所在其職權內作成或取得，應函轉該公所並通知申請人。如果縣府自己也在職權內取得該版本，不因原本由公所製作就一概推給公所。只知道別處可能有而未能確認時，不保證一定會函轉。'];
  const inside=['大會紀錄的會員查閱：向協會提出','依人民團體會務輔導辦法第12條，會員（會員代表）可向協會查閱會議紀錄。先列會議日期和議案，不等於可向協會取得所有原始會計憑證或可轉貼未遮蔽的資料。'];
  return answer(mixedMinutes?'協會大會紀錄與縣府持有的資料，分開申請':grants?'查公帑補助：公開金額和原始報銷資料分開':transfer?'政府資料由誰作成或取得：先確認，再決定是否函轉':'縣府已持有的資料：分件審查、依法准駁',grants?'不用先加入協會；先查補助公告，再向持有機關申請結案或指定附件。':'請向持有該資料的機關正式提出申請；可分離的內容不能只因同卷有個資就一起拒絕。',[...(mixedMinutes?[inside]:[]),officialOnly,...(grants?[grantStep]:[]),...(transfer?[transferStep]:[]),redaction,time],[gov,pd,...(mixedMinutes?[assoc]:[]),...(grants?[subsidyRule]:[])],{govRecordsContext:{publicRecords:true,subsidy:!!grants},questionState:{focus:'cross-record-access',govOnly:true,explicitGovRecords:!!(ordinaryCoop||mixedMinutes||transfer||/政府資訊(?:公開|申請)/.test(b)&&/受理|送|已申請|准駁|期限|書面/.test(b))}});
 }
 if(ordinaryCoop){
  if(social&&/協會/.test(b))return null;
  if(!/社務|書類|簿冊|名簿|帳|紀錄|記錄|憑證|財務|債權/.test(b))return null;
  return answer('合作社社員或債權人，向合作社查法定書類','依合作社法第37條，社員及合作社的債權人可向合作社請求查閱第35、36條書類，不要誤走社員大會投票的委託程序。',[
   ['指出要查的書類和年度','例如章程、社員名簿、社員大會紀錄及依法應備簿冊，或該年度法定業務報告、資產負債表、收支餘絀表、財產目錄及分配／分擔案。身分及範圍由合作社核對，不把查閱權等同任意複製或公開。'],care,...(/拒絕|不讓|不給|不讓人看|縣府/.test(b)?[['遭拒先留紀錄，再找主管機關','向合作社書面列明年度及資料、保存答覆；合作社拒絕依法應提供查閱時，可向合作社主管機關反映。縣府如持有申報資料，也要另走機關申請及審查，縣府不會直接替合作社交出名簿。']]:[])],[coop,pd],{questionState:{focus:'cross-record-access',explicitCoopRecords:(explicitNotRead&&!affirmativeRead||/債權人/.test(b)&&!/不是債權人|非債權人/.test(b))&&/簿冊|帳冊|紀錄|記錄|書類/.test(b)||/我是(?:一般|普通)?社員|只想查.{0,16}(?:年度財務報表|資產負債表)/.test(b)&&/年度財務報表|資產負債表|社員大會紀錄/.test(b)}});
 }
 if(!social&&!fileGov&&!pick)return null;
 if(pick==='gov'||nonMember&&fileGov||fileGov&&!minutes&&!finance)return answer('非會員也可向縣府申請它持有的資料，但不等於可查協會的全部帳本','如果您想查的是縣府持有的補助結案報告或已報備資料，向實際持有該資料的機關申請。成為協會會員不是這條途徑的前提。',[governmentStep,care],[gov,moi,pd]);
 if(nonMember&&!fileGov&&!pick)return answer('非會員查資料，要先分文件由誰持有','協會會員依會務輔導辦法第12條查內部紀錄的權利，不會因活動獲縣府補助就自動給一般民眾。若您要的是縣府依法取得的資料，可另向縣府申請。',[governmentStep,care],[assoc,gov,moi,pd]);
 if(!pick&&!minutes&&!finance&&/不確定|查哪|哪些文件|沒說資料/.test(b))return answer('先確認您想查哪一種資料','內部會議紀錄、財務原始憑證，以及縣府持有的資料，規定與窗口不同。',[],[assoc,fin,gov],{choiceHeading:'哪一類是您要查的？',choices:[['我想查協會會議紀錄','minutes'],['我想核對協會財務','finance'],['我想向縣府申請資料','gov']].map(([label,k])=>({label,question:String(q??'')+'；櫃檯確認資料來源:'+k}))});
 if(!minutes&&!finance&&!pick)return null;
 const steps=[];
 if(minutes||pick==='minutes')steps.push(['會員可向協會查四種會議紀錄','依會務輔導辦法第12條，會員（會員代表）可請協會安排查閱大會、理事會、監事會及理監事聯席會議紀錄。先寫明日期和議案。大會紀錄閉會後30日報主管機關備查；理事、監事會等留存團體，除依法須報核的決議，不假定縣府持有。']);
 if(finance||pick==='finance')steps.push(['原始憑證、銀行明細與監事查核是另一條','財務處理辦法第22條的查核由監事會辦理；普通會員可具體列出要核對的款項、年度和理由，依章程向團體請求說明、在適當範圍查看資料，或請監事會依職權查核。不能把會議紀錄查閱權當成可向銀行任意調資料或取得所有原始憑證。']);
 if(minutes||/影印|整份|副本|電郵|代理|代幫|律師|複製/.test(b))steps.push(['影印、拍照、委託他人查或電郵是另一件事','第12條規定提供查閱，沒有一律要求寄送無遮蔽副本。先查有效章程及團體的查閱安排；若由員工、親友或律師代辦，先向協會確認是否接受書面委託、查身分與授權範圍。不能因同意查閱就視為同意公開。']);
 steps.push(care);
 if(government||audited)steps.push(governmentStep);
 if(audited)steps.push(['查資料不代替會務或法院救濟','若團體拒絕法定查閱，先留存書面請求與答覆，可向主管機關反映。若還要爭執決議，另依團體與問題性質確認異議、申訴或民事救濟及其期限；不要等到資料都拿齊才確認期限。']);
 return answer((minutes||pick==='minutes')?'會議紀錄可查閱；取得副本、公開或查帳需另外確認':'會員查財務，先分一般查閱與監事會查核',(minutes||pick==='minutes')?'會員可以向協會查法定會議紀錄，但查閱、委託、拿副本、公開及查看原始帳目不是同一件事。':'先說明要核對的款項、日期和依據；監事會依法查核，不把這個職權當成普通會員可直接取得所有憑證。',steps,[assoc,...(finance||pick==='finance'?[fin]:[]),pd,...(government||audited?[gov,moi]:[])]);
}
// A request for an existing grant decision is not a grant application.
function existingGrantDocument(q,prior){
 let t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>500)return null;
 if(prior?.existingGrantDocument&&/^(?:更正|補充|我更正)[，,。;：:]?/.test(t)
   &&/縣府(?:不確定|還不確定|不清楚|未確認)有沒有/.test(t)
   &&/協會(?:自己|這邊|手上)?(?:說)?(?:它)?(?:有|保有|持有|存著)(?:一份)?副本/.test(t)
   &&/政府資訊(?:公開|申請)|同一種/.test(t)
   &&!/換題|另問|(?:也要|另外要)申請補助/.test(t))
  return {direct:true,category:'政府資訊｜既有補助公文',title:'協會副本不是政府資訊的申請窗口',existingGrantHolderCorrected:true,
   summary:'不能用同一個政府資訊公開程序要求協會交出副本。可另向協會詢問是否願意提供，或先確認哪個政府機關依法作成、取得或持有那份公文，再向該機關申請。',
   steps:[['保留原來要查的既有公文','可用年度、案名或文號請承辦確認；不要附完整身分證件或未遮蔽的名冊。沒確認縣府持有前，不把協會的副本視為縣府的文件。']],refs:[gov,pd],
   govRecordsContext:{publicRecords:true,subsidy:true,existingGrantDocument:true},questionState:{focus:'cross-existing-government-grant-record'}};
 // Normalize tightly scoped spoken descriptions of an already-existing approval letter, never an application for a new grant.
 t=t.replace(/(?:當時|當初|之前|早先)(?:已)?(?:核准|核定|核可)補助的(?:那張|那份)(?:函|公文|通知)/g,'補助核定公文')
    .replace(/向(?:已經|已)?(?:職權內)?持有(?:既有|已經有的)?(補助核定(?:公文|函))的(屏東縣政府|縣政府|縣府)(?=查|看|拿|調|索取|申請)/g,'向$2查閱；$2已持有$1');
 const agency='(?:屏東縣政府|縣政府|縣府|政府機關|公所|主管機關)';
 const doc=/(?:補助|補貼)(?:的|款)?(?:已)?(?:核定|核准|核可|批准)(?:的)?(?:公文|函|書|文件|通知|決定)|(?:已)?(?:核定|核准|核可|批准)(?:的)?補助(?:的)?(?:公文|函|書|文件|通知|決定)/;
 const retrieve=/索取|調閱|調得到|調(?:那(?:張|份)|公文|函件|文件)|申請公開|拿|想看|要看|查閱|取得|怎麼申請|怎麼看|要來看|依政府資訊公開法申請/;
 const choice=t.match(/;櫃檯核定公文持有:(agency|association)$/)?.[1];
 const absent=/不確定|不知道|不曉得|沒說/.test(t)&&/手上|留存|持有|誰有|在誰|在縣府還是/.test(t);
 const separate=/我(?:目前|還)?是(?:現任|正式|普通)?(?:協會)?會員|以會員身分/.test(t)&&/協會[^，,。;；]{0,12}(?:看|查閱|調閱)[^，,。;；]{0,12}(?:大會|會議)[^，,。;；]{0,8}(?:紀錄|記錄)/.test(t);
 const grantApplicant=t.replace(/(?:不是|不是要|不是在|並非|無須|不用)(?:要|在|要去|去)?(?:向縣府)?申請(?:今年|明年|活動)?補助/g,'');
 if(/(?:也要|還要|另外要|同時要|想要|想跟.{0,8})申請(?:今年|明年|活動)?補助/.test(grantApplicant))return null;
 if(/更正(?:公文|資料|金額)|補正(?:公文|金額)|申請變更補助/.test(t))return null;
 const target=new RegExp('(?:向|跟|找|問)'+agency+'.{0,12}(?:拿|查閱|索取|調閱|取得|要一份|看)|'+agency+'.{0,9}(?:手上|留存|持有|收到|收過|作成|存著|已經有|已收到|已取得|早就有)').test(t);
 const namedHolderTail=new RegExp(doc.source+'.{0,12}'+agency+'.{0,5}(?:已經有|早就有|留存|持有|收到|收過|手上有|有了)').test(t);
 const follow=prior?.existingGrantDocument&&/^(?:那|所以|如果)/.test(t)&&/書面|一部分|駁回|遮蔽|回覆|答覆|補件/.test(t)&&!/換題|停止|補助申請/.test(t);
 if(!follow&&(!doc.test(t)||!retrieve.test(t)||(!target&&!namedHolderTail&&!absent)))return null;
 if(!follow&&/(?:不是|不想|不要)(?:向|跟|找)縣府(?:要|索取|拿|調閱|查閱)/.test(t)&&!/(?:而是|也要|另外).{0,8}(?:向|跟|找)縣府/.test(t))return null;
 const chosen=absent&&!follow&&!choice;
 if(choice==='association')return {direct:true,category:'政府資訊｜既有補助公文',title:'協會持有副本，不等於政府機關持有',summary:'先向協會確認是否願提供該副本，以及是否另有機關在職權內作成或取得這份核定公文。向機關申請政府資訊和向協會請求提供，是兩件事。',steps:[['先核對已知文件','保留原先詢問的年度、案名或文號。若確認有政府機關持有，才向該機關申請；不要在小屏貼含個資的原件。']],refs:[gov],questionState:{focus:'cross-existing-government-grant-record'}};

 const steps=[];
 if(separate)steps.push(['協會自己的會員大會紀錄','以現任會員身分向協會查閱，先說明會議日期與議案。這不是向縣府調公文；查閱權也不等於任意公開原件或取得所有帳證。']);
 steps.push(['查既有公文，不是申請補助','若縣府確實在職權內作成或取得，就向持有公文的機關申請，不必先加入協會或再申請補助。寫明年度、補助案名或文號及要看的範圍；不要在小屏貼身分文件。持有機關不明，先請承辦確認哪個機關有該版公文；協會自己持有的副本不因此成為政府資訊。']);
 steps.push(['私人資料遮蔽後，可以分開提供','若依第18條有不公開的部分，請機關依法審查，將可分離、無限制的部分提供。可在申請時寫明想遮蔽私人電話、住址或簽名，不表示每份文件都能完整取得。']);
 steps.push(['從機關受理日起算，駁回須有書面理由','受理後15日內決定准駁，必要時最多再延15日。全部或部分駁回須以書面記明理由；對准駁不服，可依法提行政救濟。不能把文件日期當作時限起算日。']);
 return {direct:true,category:'政府資訊｜既有補助公文',title:separate?'協會的會議紀錄和縣府的既有公文，分開查':chosen?'先確認哪個機關持有核定公文':'向持有機關申請已存在的補助公文',summary:follow?'全部或部分駁回都要以書面記明理由；可分離且不受限制的部分仍應提供。':chosen?'先核對補助案名、年度或文號；只有主管機關在職權內作成或取得的那份文件，才走政府資訊申請。':separate?'大會紀錄向協會查；縣府職權內持有的補助公文，另向縣府申請。':'這是查已存在的政府資訊，不是辦補助，也不必先成為協會會員。向持有該份文件的機關申請。',steps,refs:[gov,...(separate?[assoc]:[])],...(chosen?{choiceHeading:'目前確認哪一邊有這份公文？',choices:[['政府機關持有','agency'],['只有協會持有副本','association']].map(([label,key])=>({label,question:String(q??'')+'；櫃檯核定公文持有:'+key}))}:{}),govRecordsContext:{publicRecords:true,subsidy:true,existingGrantDocument:true},questionState:{focus:'cross-existing-government-grant-record',explicitGovRecords:true}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,existingGrantDocument,cooperativeCreditorAccess};return;}
root.verifiedRecordAccessTriage=route;
root.verifiedCooperativeCreditorAccess=cooperativeCreditorAccess;
root.verifiedExistingGrantDocument=existingGrantDocument;
})(typeof window!=='undefined'?window:globalThis);

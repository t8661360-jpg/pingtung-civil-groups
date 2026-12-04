(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const fundraising=n=>law('公益勸募條例','D0050138',n);
const ruling={title:'財政部台財稅字第09900359720號令',source:'https://law-out.mof.gov.tw/LawContent.aspx?id=GL008678'};
function answerDonation(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!/協會|社會團體|公益性社團法人/.test(t)||!/物資|物品|食品|實物/.test(t))return null;
 if(/合作社|政治獻金|宗教活動|政府機關|公立學校|行政法人|遺產|募款專戶/.test(t))return null;
 const passive=/主動(?:送來|捐贈|捐出|捐來|捐給|提供)|自發(?:送來|捐贈)|被動受贈|沒(?:有)?(?:公開|對外)(?:募集|勸募|徵集)/.test(t);
 if(!passive)return null;
 const positive=t.replace(/(?:沒(?:有)?|從未|未曾|並未|不曾)(?:公開|對外)?(?:發文|公告|號召|募集|勸募|徵集)/g,'');
 if(/(?:已經|先|正在|打算|曾經|曾|有在).{0,6}(?:發文|貼文|公告|公開募集|對外募集|號召|發起勸募)|已取得.{0,6}許可|許可期內|勸募活動期間|上網(?:募集|徵集)|公開(?:號召|徵集|募集)(?:物品|物資|食品)/.test(positive))return null;
 const tax=/所得稅|報稅|國稅局|列(?:為|入)?收入|收入.{0,5}支出|已申報|年度申報/.test(t);
 const askPermit=/公開勸募|公益勸募|勸募許可|申請許可|需.{0,3}許可|要.{0,3}許可/.test(t);
 if(!tax&&!askPermit)return null;
 const onward=/轉贈|轉送|分送|免費發給/.test(t);
 const sold=/轉售|賣掉|出售|販售|變賣|賣給/.test(t.replace(/(?:未|沒有|不曾|不)(?:轉售|賣掉|出售|販售|變賣)/g,''));
 const steps=[],refs=[];
 if(askPermit){
  steps.push(['要不要申請公益勸募許可','如果只是接受民眾主動捐贈，沒有對外發起募集，不是第7條所指須先申請許可的勸募活動。若協會有公開發文、號召不特定人捐物，不能只因收到的是物資，就當成被動受贈；須先核對第5條的團體資格及第7條的許可。']);
  steps.push(['被動受贈也可能有備查義務','若是第5條所稱勸募團體，且是基於公益目的接受外界主動捐贈，依第6條仍要開收據、定期公開徵信、依指定用途使用。公益性社團法人另須在年度終了後五個月內，將辦理情形及收支決算報設立、立案或監督機關備查。僅有協會立案，不等同已取得公益性社團法人資格；其收據及帳務仍須核對團體適用規定。']);
  refs.push(fundraising(5),fundraising(6),fundraising(7));
 }
 if(tax){
  const explanation=sold?'如果有轉售，不能用這道財政部函令把物資價值直接排除在所得稅收入、支出計算之外。應依實際交易及團體適用規定向管轄國稅局核對。':
   '不一定要列入所得稅收入及支出計算。這項處理限於符合所得稅法第11條第4項的機關團體，物資未轉售、依創設目的公益轉贈給受救助者或其他機關團體，且留有實際受贈、轉贈的登記簿及證明時。'+(onward?'免費轉贈本身並不代表全部條件都已符合。':'如果尚未轉贈或無法證明實際轉贈，不能直接適用。');
  steps.push(['所得稅是否列收入',explanation+' 符合函令條件時，轉贈給個人應留存有簽章的收據、清冊或證明；轉贈給機關團體，應留存對方開立的收據。未確定資格、紀錄不足或已申報而不確定是否漏列，宜帶受贈、轉贈及申報紀錄向管轄國稅局核對，再決定是否更正。不要把個資貼到櫃檯。']);
  refs.push(law('所得稅法','G0340003',11),ruling);
 }
 return {direct:true,category:'人民團體財務',title:askPermit?'民眾主動捐物與公開勸募不同'+(tax?'，所得稅另看轉贈條件':''):'受贈物資的所得稅處理，先核對轉贈條件',
  summary:askPermit&&tax?'是否需要勸募許可，和是否列入所得稅收入及支出，是兩件事。':askPermit?'先看有沒有對外發起募集。':'依團體資格、物資用途及實際受贈、轉贈紀錄判斷。',steps,refs};
}
const actionKey=/^櫃檯確認物資來源:(passive|public|members)$/;
const sourceLabels={passive:'民眾主動送來，沒有公開募集',public:'曾對外呼籲捐物',members:'只向本會會員募集'};
const taxRef=law('所得稅法','G0340003',11);
const personal=law('個人資料保護法','I0050021',20);
function confirmedInKindAndDues(t){
 if(!/協會|社會團體|公益性社團法人/.test(t)||/(?:不是|不是問|並非)(?:一般)?(?:協會|社會團體)|合作社|公會|工會|政治獻金|宗教活動|政府機關|公立學校|行政法人|募款簡訊|詐騙|補助|核銷|所得稅|國稅局|報稅|退稅|抵稅|轉售|義賣|賣掉|出售|受助.{0,5}(?:名單|名冊)|遺贈|遺產/.test(t))return null;
 const noun=/物資|物品|實物|食品|食物|(?:[袋箱包]米|米糧)|(?:送|捐|拿來)米|尿布|罐頭|衣物/.test(t);
 if(!noun)return null;
 const parts=t.split(/[。；;,，！？!?]/).filter(Boolean);
 const first=parts.findIndex(x=>/主動(?:送|捐|寄|拿)|(?:自己|自發)(?:送|捐|寄|拿)|被動(?:收受|受贈)|沒有對外號召|沒對外號召/.test(x));
 if(first<0)return null;
 const dues=/常年會費|(?:依(?:據)?章程|照章|按章).{0,13}(?:收(?:取)?|繳納).{0,5}會費/.test(t)&&/會員|入會/.test(t);
 const ask=/申請|許可|補辦|備查|入帳|結案|專戶|分開記|收據|要不要記|算.{0,6}勸募/.test(t);
 if(!ask)return null;
 const meaningful=parts.map(x=>x.replace(/(?:沒有|沒|未曾|從不|並未|不曾|不是|不會|不打算)(?:要)?(?:向外界|對外|公開)?(?:在(?:粉專|臉書|網路|社群))?(?:發文|號召|呼籲|募集|募款|勸募)(?:捐物|捐米|物資)?/g,''));
 const active=meaningful.findIndex(x=>/公開(?:募|邀|徵|號召)|對外.{0,4}(?:募|邀|徵|號召)|向不特定人|(?:粉專|臉書|網路|社群).{0,8}(?:募|號召|邀|求)|(?:向|跟|找)(?:社會大眾|大家|網友|外界).{0,7}(?:捐|募)|(?:叫|請|希望)(?:大家|網友).{0,6}(?:捐|募)/.test(x));
 const later=active>first&&/(?:現在想|打算|將要|接下來|另外|下一批|後一批|還沒開始|下次)/.test(parts[active]);
 // Do not let somebody call donations after an actual campaign “voluntary”.
 if(active>=0&&!later)return null;
 if(/貼文後|號召之後|公開發布後|已(?:經)?發起|曾公開|還在募|募來的|募集來的|公開募得|不知是否|不確定.{0,8}(?:號召|募)/.test(t))return null;
 if(!dues&&!later)return null;
 const refs=[fundraising(5),fundraising(6),fundraising(7),law('人民團體法','D0050091',33)];
 const steps=[['被動贈與不要當成勸募活動','如果這批確實是在未對外號召的狀態下由對方主動送來，不用為這批補辦第7條許可。留存受贈日期、品名、數量、指定用途與後續流向；尚未轉贈也先登記受贈。'],['另外確認第6條義務','若你們是條例第5條所列的公益性社團法人等勸募團體，基於公益的被動捐贈仍依第6條開收據、定期公開徵信、依指定用途使用；公益性社團法人於年度終了後五個月內函報辦理情形及收支決算。僅在縣府立案不等於已取得該資格；仍應按適用的會務、財務規定留存憑證。']];
 if(dues)steps.push(['章程會費不用當成勸募收入','照章向既有會員收取的常年會費，是人民團體法第33條列的團體經費，不是向不特定人邀捐。按會費開立屬於該項的收款憑證，別與捐入物資混記。兩者不是第7條有許可的公開活動，不能因這兩筆就套該活動的專戶及結案程序。']);
 if(later)steps.push(['下一批若向大眾募集，先核資格與許可','在粉專向不特定人邀捐同款物資，是另一件事。先確認團體屬第5條的適格勸募團體，並依第7條於活動前取得許可，不能先收後補。之前確有記錄的被動受贈和以後獲准募集的物資，分批記帳與管理，不事後混入同一案。']);
 return {direct:true,category:'協會財務｜會費、被動贈物與公開募物',title:later?'先前主動送的物資與下一批公開募物分開':'主動送來的物資與章程會費，都不必為此申請公開勸募許可',summary:later?'先前確實沒有號召的主動捐物，不需補辦公開勸募許可；接下來若用粉專向大眾募集，要先核對資格並取得許可，兩批分開記。':'不用為這兩項申請公開勸募許可。對方主動送來的物資與照章收取的常年會費是不同收入，分別留憑證及登記。',steps,refs,inKindDonationSequence:{q:t},questionState:{focus:'cross-in-kind-dues-no-public-fundraising',domain:'charitable-fundraising-stages'}};
}
function verifiedDonationSequence(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const selection=raw.match(actionKey)?.[1];
 if(!selection&&raw.length<=230){const precise=confirmedInKindAndDues(raw);if(precise)return precise;}
 const t=selection?prior?.q:raw;
 if(!t||t.length>320||/募款簡訊|詐騙|政治獻金|宗教活動|買會費|銀行|政府機關|公立學校|行政法人|驗收|補助款|公開勸募許可文號驗證/.test(t))return null;
 const other=t.replace(/(?:不是|並非)(?:一般)?(?:合作社|(?:商業|職業|工業)(?:同業)?公會|工會)/g,'');
 if(/合作社|(?:商業|職業|工業)(?:同業)?公會|工會/.test(other))return null;
 const privacy=/受助(?:者|家庭|戶)|救助(?:對象|家庭|戶)|領(?:取|了)物資|轉贈(?:對象|名單)|領物家庭/.test(other)&&/公布|公開|上網|放上網站|貼上網|網站|分享到群組/.test(other)&&/清冊|名冊|完整名單|個資|身分證|戶籍地址/.test(other)&&!/醫院|病人|醫療/.test(other);
 const group=/公益性?社團法人|社會團體|協會|本會/.test(other);
 const item=/物資|物品|實物|捐物|食品|尿布|罐頭|食物|衣服|衣物|用品|米(?:糧|袋)|米、/.test(other);
 const transfer=/轉贈|轉送|免費送|捐給|分送|發給|免費發|直接送|送給需要|送給弱勢|全數.{0,8}免費/.test(other);
 const donate=/捐|受贈|收到.{0,10}(?:物資|物品)|(?:民眾|鄰居|居民|企業|大家).{0,8}(?:送|寄|拿)|家.{0,4}送/.test(other);
 const income=/所得稅|報稅|國稅局|列收入|算收入|關帳|補報|納入收入|憑證|收據|單據/.test(other);
 const permit=/勸募許可|勸募|申請許可|當作民眾主動捐|可不可以募|需要申請|向誰申請/.test(other);
 const register=!/還沒法人|沒(?:辦|有)?社團法人登記|未辦(?:理)?法人|只有立案|不是公益性社團法人/.test(other)&&/是公益性?社團法人|公益性?社團法人.{0,5}(?:已成立|我們|本會)/.test(other);
 const noPublic=/沒(?:有)?(?:對外|公開)?(?:發文(?:募集)?|貼文(?:募集)?|公告(?:募集)?|募集|募過|對外募|上網募)|從未對外|不曾對外|由他們自己拿來/.test(other);
 const affirmative=other.replace(/(?:沒(?:有)?|未曾|從未|沒有要|並未)(?:對外|公開)?(?:發文(?:募集)?|貼文(?:募集)?|公告(?:募集)?|募集|募過|對外募|上網募)/g,'');
 const pub=/公開.{0,8}(?:社群|網路|募集|發文|貼文|號召|徵求)|貼文.{0,9}(?:請|邀|募)|(?:向|跟|請)(?:不特定|社會大眾|網友|大家).{0,8}(?:捐|寄|募)|在(?:網路|社群).{0,9}(?:號召|發文|叫人|募)/.test(affirmative);
 const passive=noPublic||/主動(?:送|捐|寄|拿)|(?:他們|鄰居|居民|路人|民眾|企業)(?:真的)?(?:自己|自發)(?:送|捐|拿|寄)|被動受贈/.test(other);
 const members=/只(?:向|跟).{0,6}(?:會員|所屬人員).{0,8}(?:募集|募|捐)/.test(other);
 const source=selection||(pub?'public':members?'members':passive?'passive':null);
 const sold=/賣給|少量賣|賣掉|售出|出售|轉售|有收費|義賣|販售/.test(other.replace(/不(?:會|曾|能)?轉售|沒有轉售|沒(?:有)?賣(?:掉)?|未(?:有)?轉售|沒有出售|不是義賣|不販售/g,''));
 if(privacy&&/會員.{0,8}(?:要|想|要求|能否|查|看)|核銷正本|財產清冊|收支報表|監事.{0,6}(?:查核|審|尚未)|放上網.{0,8}(?:查帳|明細)/.test(other)&&/核銷|查帳|報表/.test(other)&&!transfer)return null;
 if(!privacy&&!(group&&item&&donate&&transfer&&(income||permit)&&(!sold||pub||selection)))return null;
 const steps=[],refs=[];
 if(group&&item&&donate&&transfer){
  if(source==='public')steps.push(['公開呼籲民眾捐物，不等於對方主動來捐','已向不特定人發出募物呼籲，不能以「最後是他自己寄來」當作被動受贈。基於公益向外募集，先確認是公益性社團法人等法定勸募團體，原則要依第7條先取得許可；已發起而沒有許可，先不要續募，請向主管機關釐清。']);
  else if(source)steps.push(['沒有對外發起，和公開募集的許可不同',source==='members'?'若確實只向本會會員或所屬人員募集，法定勸募團體依第6條辦理，不當成第7條的公開募集；不要把公開貼文叫內部募集。':'如果確實是民眾主動送來，沒有對外發起募集，不是第7條要事先申請許可的公開勸募活動。']);
  else steps.push(['有沒有曾對外呼籲，會改變該走的程序','如果外界主動來捐且沒有對外發起募集，與公開向不特定人號召不同。若只向會員或所屬人員募集，也另依第6條核對適用條件。']);
  if(source!=='public')steps.push(['不必申請公開勸募許可，不等於不用留單據或報備', (register?'你說的是公益性社團法人：':'如果你們是條例第5條所列公益性社團法人等勸募團體，')+'基於公益接受外界主動捐贈（或僅向會員、所屬人員募集）依第6條開收據、定期公開徵信、依指定用途使用；公益性社團法人於年度終了後五個月內將辦理情形和收支決算函報備查。僅立案未辦理社團法人登記的協會不當然是法定勸募團體，應依本身會務及財務規定保存憑證，不直接套這個五個月。']);
  steps.push(['所得稅另看實際轉贈與帳冊',sold?'賣掉的部分不能依這道函令當成無償轉贈而免列。免費與有價的批次要分清，混用同一批且證明不清應給國稅局核對，不能把整批都免列。':'若團體符合所得稅法第11條第4項、物資未轉售，依創設目的轉贈須救助者或其他機關團體，並符合財政部令的登記與證明，才可不列這批物資的所得稅收入及支出。是否有法院法人登記，不單獨決定第11條第4項的適用；這也不等於整年度不用報稅，或是被轉贈者的所得申報。']);
  refs.push(fundraising(5),fundraising(6),fundraising(7),taxRef,ruling);
 }
 if(privacy||group&&item&&transfer) {
  steps.push(['收受、轉贈分別保存證明，不把受助名冊公開','受贈與轉贈各設簿紀錄日期、品名、數量、對象及經手人簽章。轉贈給個人，依法保存受助人或代理人簽章的收據、清冊或其他證明；轉贈給機關團體，保留對方簽章的收據。受助名冊含身分與住址，內部限必要查核人員使用，別整本貼上網，也別傳到小屏。對外說明可列不含可識別資料的分送數量和用途。']);
  if(!refs.includes(ruling))refs.push(ruling);
  refs.push(personal);
 }
 const asks=!source&&!privacy&&permit;
 const summary=privacy&&!(group&&item&&transfer)?'不要把受助家庭的整本名冊放到網站。個人簽領資料留在內部備查，對外可提供去識別的分送統計。':source==='public'?'公開呼籲民眾捐物，不能算成單純被動受贈。'+(sold?'賣掉的部分也不能按免費轉贈免列。':'所得稅須另看轉贈、用途與憑證。'):source==='passive'?'真的是民眾主動送來、沒有對外發起募集，就不用為這筆另申請公開勸募許可。所得稅是否列收入及支出，要另外看轉贈條件。':'先把勸募許可和所得稅分開。免費轉贈符合函令條件才免列；需不需要公開勸募許可，取決於是否曾向不特定人號召。';
 return {direct:true,category:'協會財務｜物資捐贈與轉贈',title:privacy&&!(group&&item&&transfer)?'受助者名冊不直接公開':'捐物、勸募許可、所得稅和轉贈憑證分開看',summary,steps,refs,inKindDonationSequence:{q:t},questionState:{focus:'compound'},
 ...(asks?{choiceHeading:'這批物資當時怎麼收來？',choices:Object.entries(sourceLabels).map(([k,label])=>({label,question:'櫃檯確認物資來源:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={answerDonation,verifiedDonationSequence};return;}
root.verifiedInKindDonationAnswer=answerDonation;
root.verifiedDonationSequence=verifiedDonationSequence;
root.verifiedConfirmedInKindDues=q=>{const t=String(q??"").normalize("NFKC").replace(/\s/g,"");return t.length<=230?confirmedInKindAndDues(t):null;};
})(typeof window!=='undefined'?window:globalThis);

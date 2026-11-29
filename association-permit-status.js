(function(root){
'use strict';
const law={title:'人民團體法第58至61條：處分、解散及法定要件',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const rules={title:'人民團體會務輔導辦法第27條：解散清算',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'};
const civil={title:'民法第37至44條：法人清算',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=B0000001'};
const grant={title:'屏東縣政府對民間團體補助經費作業要點',source:'https://portal.ptc.edu.tw/bulletin/attachment.php?a_sn=33872&b_sn=B114003910'};
const appeal={title:'訴願法第14、58、93條：期間、提出及停止執行',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030020'};
const process={title:'行政程序法第92、102、110條：行政處分、陳述意見及效力',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030055'};
const coopLaw={title:'合作社法第54條之1、第57條、第59至65條：命令解散與清算',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const privateData={title:'個人資料保護法第5、19、20條：目的與必要範圍',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'};
const challenge=['訴願期限與停止執行分開','團體若不服已生效的行政處分，通常自合法送達或公告期滿的次日起30日內，經原處分機關向訴願管轄機關提出。仍須核對救濟教示、正式送達日和有無特別程序。依訴願法第93條，提起訴願不會自動停止執行；符合法定要件可另外申請或聲請停止執行。'];
function route(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>590||/法院(?:的)?支付命令|刑事判決|民事判決|農會|漁會|工會|公會|基金會|管委會/.test(t))return null;
 const picked=t.match(/;櫃檯確認公文狀態:(resolution|stop|organize|dissolve)$/)?.[1];
 const b=t.replace(/;櫃檯確認公文狀態:[a-z]+$/,'').replace(/(?:不是|也不是|並非)(?:在問|要問)?(?:一般)?(?:協會也不是信用合作社|協會或信用合作社|信用合作社|信合社|協會|合作社)(?=[、,;。是而也])/g,'');
 if(/信用合作社|信合社/.test(b))return null;
 const continuing=prior?.kind&&/^(?:那|補充|更正|我更正|其實)/.test(b)&&!/換一題|換個題|另問/.test(b);
 const coop=/合作社/.test(b)||continuing&&prior.kind==='coop'&&!/協會|社團法人/.test(b);
 if(!coop&&/公司/.test(b)&&!/協會|人民團體|社團法人|社會團體/.test(b))return null;
 if(!/合作社|協會|社團|團體|縣府|主管機關|(?:撤銷|撤掉).{0,16}大會/.test(b)&&!continuing)return null;
 const u=b
 .replace(/(?:沒有|並無|還沒|尚未|不是)(?:收到|作成)?(?:停業|命令解散|陳述意見)(?:或|及|也沒有|也沒)(?:停業|命令解散|撤銷立案|廢止許可)/g,'')
 .replace(/(?:還沒收到|沒有收到|沒有|並沒有|還沒|並未|尚未|不是|未經|沒有被)(?:正式)?(?:廢止(?:許可|立案|登記)|撤銷(?:許可|立案)|命令解散|解散(?:命令)?|撤銷(?:會費|補助)?決議)/g,'')
 .replace(/(?:不是|並非|沒有|尚未)(?:要|在|通知|請|要求)?(?:陳述意見|停業|停止(?:部分|全部)?業務)/g,'');
 const resolution=/(?:撤銷|撤掉|取消).{0,16}(?:決議|議案)|(?:決議|議案).{0,5}(?:被撤銷|遭撤銷)/.test(u);
 const stop=/(?:停止|暫停|停辦|停掉).{0,8}(?:部分|全部|一部|業務|活動|開課|課程|招生)|(?:處分|命令).{0,8}停業/.test(u)&&!/應立即停業|要先停業/.test(u)||/(?:函|公文|命令).{0,25}(?:停止辦課程|限令停業)/.test(u);
 const organize=/限期整理|命令整理/.test(u);
 const permission=/(?:廢止|撤銷|取消|吊銷)(?:設立)?(?:許可|立案|登記)|立案.{0,4}(?:被|遭)(?:廢止|撤銷|取消)|解散命令|(?:命令|被|遭|已經|接到|收到)(?:了|主管機關)?解散/.test(u);
 const voluntaryCoop=coop&&/(?:社員大會|社員代表大會).{0,12}(?:決議|通過|自行)解散/.test(b)&&/債權人|通知|公告/.test(b)&&!/(?:接到|收到|遭|已經).{0,7}(?:命令解散|廢止登記)/.test(u);
 const official=/縣府|政府|主管機關|公文|處分|命令|給協會的函|來函指示/.test(b)||continuing;
 const question=/活動|課程|會務|業務|還能|照常|清算|收費|會費|繼續|補助|捐款|租約|帳戶|名義|舊名|原名|招生|海報|能不能|如何|怎麼|訴願|異議|救濟|結帳|解散/.test(b);
 if(!picked&&!voluntaryCoop&&(!(permission||stop||organize||resolution||/陳述意見|限期改善/.test(u))||!question||!official&&!permission&&!/只.{0,16}(?:決議|整理)/.test(b)))return null;
 const hearing=/通知|請|要求|叫|限.{0,7}內|之前|處分前/.test(u)&&/陳述意見/.test(u)&&!/補助.{0,15}(?:罰鍰|追回|追繳|繳回)|支付命令|個人執業/.test(u);
 const improve=/限期改善|限.{0,7}內改善|請(?:我們|協會).{0,3}限期改善/.test(u);
 const knownStage=/(?:正式|已送達|已生效|公文|命令|函|只|不是|還沒).{0,24}(?:廢止|撤銷|解散|業務|課程|陳述意見|限期改善)|(?:收到|接到|被|遭).{0,10}(?:正式)?(?:撤銷立案|廢止許可)/.test(b);
 const unknown=!picked&&/不確定|分不清|不清楚|看不懂|不知道/.test(b)&&!/(?:只有|只收到|只寫|僅).{0,12}(?:整理|決議|停止業務|停業)/.test(b);
 const asset=/捐款|財產|帳戶|銀行|租約|契約|合約|款項|清算|收據|退款|贊助|帳本|收款人/.test(b);
 const subsidy=/補助|核銷|報帳|核定|標誌|標章/.test(b);
 const body=(title,summary,steps,refs=[law],prio=knownStage||!!picked)=>({direct:true,category:coop?'合作社｜主管機關文書與清算':'協會｜行政處分及原有會務',title,summary,steps,refs,permitStatusPriority:prio,permitStatusContext:{kind:coop?'coop':'association'},...(prio?{questionState:{focus:'cross-association-permit-status'}}:{})});
 const check=['先看公文主文與生效日期','核對處分機關、哪些決議或業務被限制、何時生效與期限；若要爭執處分，按公文的救濟教示處理，不因等待回覆就錯過期限。請勿貼完整公文或當事人資料。'];
 const personal=['真正獨立的個人活動，要和原協會分開','個人依法自辦，仍要另查場地、收費、招生或業務主管法令。不要只換個人收款帳號或主辦欄位，實際仍以原協會名義或利用其資格辦活動；原海報、團體名稱、縣府標誌及原許可不會跟著轉給個人。'];
 const government=['原補助由核定對象處理','核定給原'+(coop?'合作社':'協會')+'的補助、名稱或標誌授權不能由'+(coop?'主席個人':'理事長個人')+'直接承接或報帳，也不能自動轉給新團體。是否停辦、變更、結報或返還，先由有權代表或清算人找原核定機關依計畫與處分確認，不重複申報或挪款。'];
 if(!picked&&!permission&&!stop&&!resolution&&!organize&&(hearing||improve)&&
    (coop||/立案|許可|結帳|關.{0,3}(?:戶|帳戶)|活動|停業|業務/.test(b))){
  return body(hearing?'只有處分前陳述意見，不是已命令停業或解散':'限期改善不等於解散，先核有沒有另行停止業務',
   hearing?'照通知期限提出意見、留收件證明。若沒有另收到有效的停業或解散命令，不僅因陳述意見通知就停業、清算、關戶或改用個人名義。':'先查函有沒有對外命令停止某項業務。單純要求限期改善，不表示已廢止許可或解散。照實際範圍辦理，不把原收款改成個人收款。',[
   ['先保留文書、按期陳述或改善','用正式管道提出事實、當時資料與改善紀錄，保留收件證明。不能只看抬頭；如另有已生效的處分，要依實際效力及救濟教示處理。'],
   ...(asset?[['不用因收到通知就關戶或換收款者','原合約、報名費、收據及銀行帳戶仍由有權人保全和依法處理。沒有生效的停業或解散命令時，不因這個通知而自動移轉或終止。']]:[]),...(subsidy?[government]:[])
  ],[process,coop?coopLaw:law,...(subsidy?[grant]:[])],true);
 }
 if(coop){
  if(voluntaryCoop)return body('合作社自行決議解散：一個月內通知各債權人並公告','若社員大會解散決議已合法成立，這是自行解散，不是主管機關的命令；先確認解散生效、登記和清算人。',[
   ['已知債權人也要逐一通知','依合作社法第59條，解散後一個月內分別通知各債權人並公告，指定至少一個月的期間提出異議。不能只留公告卻不通知各債權人。'],
   ['有異議，不能直接以解散對抗債權','未依法通知公告，或對期限內異議者未清償、未提供相當擔保，不能拿解散對抗債權人。第57條另須核對解散登記與大會紀錄，留通知與公告證明；不先退款給社員或分配餘產。']
  ],[coopLaw],true);
  if(!permission||!official||!/命令解散|廢止登記/.test(u)||(!asset&&!/設備|印章|出貨|股金|清償|清算/.test(b)))return null;
  return body('合作社遭命令解散：由清算人處理舊案，不是主席個人接手','先核對處分主文、生效及清算人；不要用主席個人或另一家公司沿用舊社員名冊、帳款、印章、訂單或收據。',[
   check,['依法確認清算人與債權通知','依合作社法第54條之1及第57條核對命令解散、登記及其時程。第60條原則由理事任清算人，法律、章程、大會決議或法院另定者除外；命令解散有可歸責於理事的情事，法院得依法改任。依第59條，解散後一個月內通知各債權人並公告，指定至少一個月可提出異議。'],
   ['清算只處理必要的舊業務','依法定清算順序收債、清償、辦舊合約及交接；不能把個人新交易充作舊合作社，也不先退股金或改寫既有帳票。確認印章、銀行、會計紀錄、已收款與設備的權限；若仍有原訂單待處理，由有權清算人按契約及法規核對，而不是理事主席自行接手。'],
   ...(subsidy?[government,['受補助設備不是可直接抵債的自由資產','先核對權利、原核定用途、處分限制作法及監督機關要求；勿以個人名義擅賣、設定擔保、轉給新公司或拿去抵貸款。']]:[]),
   ...(/名冊|個資/.test(b)?[['社員名冊不能任意搬給另一家公司','個資的交付、使用要有合法依據並限必要目的，不能把清算或改換經營者當成整批傳送的授權。']]:[]),challenge
  ],[coopLaw,process,appeal,...(subsidy?[grant]:[]),...(/名冊|個資/.test(b)?[privateData]:[])],true);
 }
 if(unknown)return {...body('先辨認是撤銷決議、停業、整理，還是廢止或解散','不同處分的效果不同，不要只憑口頭說法就繼續辦活動或使用原團體款項。',[check],[law],true),choiceHeading:'公文主文寫的是哪一種？',choices:[['只撤銷某項決議','resolution'],['停止部分或全部業務','stop'],['限期整理','organize'],['廢止許可或解散','dissolve']].map(([label,v])=>({label,question:String(q??'')+'；櫃檯確認公文狀態:'+v}))};
 const path=picked||(permission?'dissolve':organize?'organize':stop?'stop':'resolution');
 if(path==='resolution')return body('只撤銷一項決議，不等於協會被廢止許可','被撤銷的那項決議不能再作為執行依據；其他會務若未受處分影響、各自也合法，不必因此全部停止。',[check,['相關支出或契約不要照舊執行','若受影響的業務仍要辦，先核對是否需要重作合法決議，已經簽約或付款的不要自行認定當然無效，分開向承辦或法律專業核對。如果撤銷的是補選或改選決議，先核目前誰有權召集或簽署，不使用該決議衍生的職務授權。'],...(subsidy?[government]:[]),...(/訴願|異議|救濟/.test(b)?[challenge]:[])],[law,...(subsidy?[grant]:[]),...(/訴願|異議|救濟/.test(b)?[appeal,process]:[])]);
 if(path==='stop'||path==='organize')return body(path==='stop'?'停止部分業務不等於解散，但不能換個人名義繼續受限制的業務':'限期整理不是立即解散，先看處分要求和期限',path==='stop'?'照公文停止指定的業務；如果只是部分停業，其餘事項要看是否也受限制。不宜用個人名義繼續原協會被停止的業務。':'限期整理期間，先依公文處理並核對有權辦理的人；沒有如期完成整理，才屬第59條列明的解散事由。不要自行當成已解散，也不要當成完全可以照舊。',[check,personal,...(path==='organize'||/報名|會費|收費|退款|租約/.test(b)?[['報名費、會費與個人款分開','看原活動是否在限制範圍、誰是收款人、收費依據與退費安排，核對原章程及財務紀錄。不能拿原協會海報對外招生，卻把款項留在私人帳戶；不確定能否收會費時，先查處分是否限制該會務。有權人依原契約處理通知、改期、退款及租約；未受限制的會務另看章程，不一概停辦。']]:[]),...(subsidy?[government]:[]),...(/訴願|異議|救濟/.test(b)?[challenge]:[])],[law,...(subsidy?[grant]:[]),...(/訴願|異議|救濟/.test(b)?[appeal,process]:[])]);
 const isNonCorporate=/未(?:辦|經)?(?:法院)?(?:社團)?法人登記|沒有(?:法院)?(?:社團)?法人登記|尚未(?:辦理)?(?:法院)?(?:社團)?法人登記|非(?:社團)?法人|只有立案|僅立案/.test(b);
 const isCorporate=!isNonCorporate&&/已(?:是|為|辦理).{0,4}(?:社團法人|法人登記)|(?:我們|協會|團體)是社團法人|有法院(?:社團)?法人登記/.test(b);
 const corporate=['已登記的社團法人，由清算人辦既有事務','民法第40條下，法院登記的社團法人只在清算必要範圍視為存續，由清算人了結既有事務、收取債權、清償債務及移交賸餘財產，不是可繼續用原名收費招生。依第44條，以公益為目的的法人，其賸餘財產不得分給自然人或營利團體。'];
 const nonCorporate=['只立案、未經法人登記的團體','依輔導辦法第27條按章程或會員（代表）大會決議清算；章程未規定或大會無法召開時，由理事長或章程所定代理人擔任清算人，無法產生時由主管機關選任，並準用民法。'];
 return body('廢止許可或解散，不代表活動、補助和團體財產能轉給理事長','廢止許可屬人民團體法第59條的解散事由。處分生效後，停止以原協會名義開新的活動或收款，確認處分及清算程序；真正獨立的個人活動另依法處理。',[check,personal,...(isCorporate?[corporate]:isNonCorporate?[nonCorporate]:[corporate,nonCorporate]),...(asset?[['租約、捐款和帳戶不會自動轉到個人名下','由有權人清點原契約、收據、指定用途、帳戶及財產；交由清算人按權利義務處理。有權清算人核對原收據、退款及未了合同；另換團體須依契約確認有無相對人同意與授權，不能直接改開新團體的收據或沿用帳本。先不要關戶或轉私人款；讓清算人先保留必要收付與對帳資料。']]:[]),...(subsidy?[government]:[]),...(/名冊|會員資料|個資/.test(b)?[['名冊另查使用依據','會員資料不會跟著活動轉給新團體；先確認個資法上的合法依據與必要範圍，不直接搬整份名冊。']]:[]),...(/訴願|異議|救濟|期限|送達/.test(b)?[challenge]:[]),['不要把第60、61條當成自動處罰','廢止許可或解散後未依正式限期通知解散，才涉及第60條要件；第61條另要看仍以團體名義活動、主管機關制止仍不遵從及首謀等，不能只看到改以個人名義就判定違法結果。']],[law,rules,civil,...(subsidy?[grant]:[]),...(/名冊|會員資料|個資/.test(b)?[privateData]:[]),...(/訴願|異議|救濟|期限|送達/.test(b)?[appeal,process]:[])]);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationPermitStatus=route;
})(typeof window!=='undefined'?window:globalThis);

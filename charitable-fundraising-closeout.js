(function(root){
'use strict';
const f=(n,p='D0050138',name='公益勸募條例')=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const refs=[...([16,18,19,20,22].map(n=>f(n))),f(3,'D0050147','公益勸募許可辦法'),f(6,'D0050147','公益勸募許可辦法'),f(14,'D0050146','公益勸募條例施行細則'),{title:'衛福部：勸募團體辦理公開徵信作業說明',source:'https://www.society.taichung.gov.tw/media/489541/%E8%A1%9B%E7%94%9F%E7%A6%8F%E5%88%A9%E9%83%A8%E5%8B%B8%E5%8B%9F%E5%9C%98%E9%AB%94%E8%BE%A6%E7%90%86%E5%85%AC%E9%96%8B%E5%BE%B5%E4%BF%A1%E4%BD%9C%E6%A5%AD%E8%AA%AA%E6%98%8E.pdf'},{title:'內政部：逾許可期間及勸募期滿公開徵信',source:'https://www.moi.gov.tw/News_Content.aspx?n=9&s=342876'}];
const labels={settlement:'期限內已捐，後來才入帳',newFunds:'到期之後才刷卡或匯款',announcement:'只登徵信，不再收款'};
const stop=['把收款入口與徵信頁分開','先保存有日期的原頁面、連結及金流紀錄，再停用可刷卡、匯款或對外邀捐的入口；保留不再邀捐、不再收款的公開徵信頁。不能只換字樣就把仍開放的募款當成被動捐贈；也不能用舊許可自動延長。'];
const trail=['對照付款發生與入帳，不要只看銀行日期','用交易或授權時間、平台結算、匯款憑證、原許可起迄、頁面紀錄和捐款人意思分筆核對。原期內確實完成捐贈、僅晚撥入專戶，並不僅因晚入帳就適用逾期勸募；分類未明先保留款項，再請原許可機關確認。確有逾期勸募所得依條例第22條返還捐贈人，難以返還先報主管機關認定，再按規定繳交，不自行移用。已開收據要保留原始紀錄及更正、退款證明，照實與原許可機關核對，不倒填。'];
const report=['期滿與計畫完竣，分兩次辦理','勸募活動期滿翌日起30日內，公告捐贈資料、勸募所得與收支報告、辦理公開徵信並報原許可機關備查；不用等錢用完。使用計畫執行完竣後30日內，另經理事會或董事會通過，公告徵信並附成果、支出明細及證明文件送備查；有正當理由才可就後者申請延長，至多30日。'];
const privacy=['公開版不要貼原始名冊','依規定公告名稱或姓名（依衛福部作業說明可用簡稱）、捐贈年月、捐贈財物明細及相關收支；不要公開電話、地址、身分證號或完整交易資料等非公告所需的欄位。原始資料依法留存、按備查要求走機關的正式管道，不把報備資料全貼上網。'];
const plan=['想改受益對象或地區，先核原許可而不是先改用','計畫尚在執行，帳面有餘額不等於完竣賸餘。若只調整同一目的的財物使用計畫，一般勸募法人先經理（董）事會同意，於同意後7日內報原許可機關許可，同時通知捐贈人或公告，給至少1個月異議期；期限內有異議，依法返還其財物。若實際更動的是許可載明的「活動地區」或「財物使用目的」，依許可辦法第3條重行申請，不能只憑團體內部決議。記錄原計畫、提案及決議、通知、款項分類與原始憑證。'];
const remaining=['真正完竣有賸餘，才能走同類目的再執行','依條例第19條，計畫完竣後3個月內擬具同類目的使用計畫，經主管機關同意後方可動支，再執行不逾3年；不能直接轉到另一案或拿來補一般開支。未依規定辦理的賸餘，另依第22條處理。'];
const cashLabels={approved:'已有許可，且現場收款在許可範圍',unknown:'沒有許可，或還沒確認許可範圍'};
const cashRefs=[f(5),f(7),f(13),f(16),f(18),f(19),f(20),f(22),{title:'內政部：現場募款及募款箱管理',source:'https://www.moi.gov.tw/News_Content.aspx?n=9&s=342876'}];
function onsiteCash(s,prev){
 const pick=s.match(/^確認現場勸募:(approved|unknown)$/)?.[1];
 const corrected=s.replace(/(?:不是|並非|不屬於)(?:一般)?(?:贊助|被動捐贈|補助)(?=$|[,，。；;:：、])/g,'');
 const explicit=/現場.{0,5}(?:募款|勸募|募捐)|(?:募款|勸募|募捐).{0,6}(?:現場|現金|募款箱)|募款箱/.test(corrected);
 const negated=/(?:不是|沒有|不曾|沒有要|並非)公開募款|(?:不是|並非|沒有)現場(?:勸募|募款)|(?:不是|並非)公益勸募|(?:只是|僅是)對方主動捐/.test(corrected);
 const truePassive=/不是(?:公開|現場|公益)(?:募款|勸募)|並非(?:公開|現場)(?:募款|勸募)/.test(s)&&/(?:企業|公司|對方|民眾)主動.{0,3}(?:捐|贈)/.test(s)&&/收據|憑證/.test(s)&&!/先邀|發文邀|曾經募|有公開貼|實際有邀/.test(s);
 if(truePassive)return {direct:true,category:'公益財務｜主動捐贈與現場勸募', title:'主動捐贈就按實際開收據，不填勸募許可文號', summary:'如果確實沒有對外邀捐，而是企業或民眾主動捐款，就依實際收到的捐款開正式收據，不當作許可勸募、也不要自行填許可文號。',steps:[['留下能核對的收款憑證','記錄實際捐贈人、日期、金額或物品及約定用途，留收據存根與收款紀錄，入團體帳不入個人帳戶。是否可供抵稅另看團體資格與捐贈性質，不能只因拿到收據就保證。若有要求宣傳或其他對價，先確認是不是贊助交易；若原來已對外邀捐，不能改叫主動捐贈。']],refs:[f(6),f(17,'D0050097','社會團體財務處理辦法')],questionState:{focus:'cross-onsite-fundraising-cash'},fundCloseoutContext:null};
 const follow=prev?.onsite&&(!explicit&&/^(?:那|補充|更正|其實|已經)/.test(corrected)&&/志工|募款|現金|收據|開支|餐費|專戶|閉幕|完竣|賸餘|剩餘|許可/.test(corrected)||!!pick);
 if(negated||/政治獻金|宗教香油|義賣商品/.test(corrected)||!follow&&(!explicit||pick)||!follow&&(!/款|現金/.test(corrected)||!/收據|志工|買餐|閉幕|活動結束|剩錢/.test(corrected)))return null;
 const notQualified=/(?:沒有|還沒|尚未|未經|未取得|沒有拿到)(?:合法|依法|公益)?(?:勸募|募款)?許可/.test(s);
 const qualified=/有.{0,4}(?:勸募|募款)許可|許可已核准|主管機關已核准|已持有許可/.test(s)&&!/許可.{0,6}(?:到期|屆滿|期滿|截止)|超出許可/.test(s);
 const status=pick||(notQualified?'unknown':qualified?'approved':follow?prev.status:null);
 const a={direct:true,category:'公益勸募｜現場現金、憑證與賸餘',title:'現場公益募款：不直接拿現金去買餐',
   summary:status==='unknown'?'先停止未確認的募款並保留款項、收款紀錄，不要先拿現金去買餐。先向原應受理機關查團體資格與許可；確屬未經許可所得，依規定返還，不能事後改登成贊助。':'不要先把現場募得的現金交給志工買餐。先核對許可、收據及專戶；能否支付餐費看核准用途，開支達一萬元就不能用現金。',questionState:{focus:'cross-onsite-fundraising-cash'},
   fundCloseoutContext:{onsite:true,status},refs:cashRefs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],
   steps:[
    ['先確認團體資格、時地與許可','公益勸募條例第5、7條：公開為公益募集須確認主體是依法可勸募的團體，且已有主管機關許可，涵蓋現場收款的地點、期間及方式。僅有協會立案不代表已可公開募款。若未依許可募集，先停收且保全記錄；第22條適用的所得應返還，難以返還由主管機關認定後按規定處理。'],
    ['兩萬元現金是收入，不是可以直接支出的額度','依第16條據實開收據，寫勸募許可文號、捐贈人、捐贈金額或物品及日期。若是募款箱彙整零錢，依規定共同清點、簽名留存及按次開立收據；不能把可辨認的單筆捐款併成一張匿名收據。存捐款專戶、留專簿及原始憑證。'],
    ['餐費只依核准用途支付','不要把收進來的現金直接交人代墊。先核對許可計畫是否列有該支出、簽核並留憑證。依第18條第2項，勸募所得款項的開支新臺幣一萬元以上要用支票或經郵局、金融機構匯款，不用現金；低於一萬元也不表示可以越過核准用途。'],
    ['閉幕與真正用完計畫是兩個時間點','勸募活動期滿，從翌日起三十日內辦收支等公開徵信、報備；使用計畫執行完竣後三十日內另按第20條報成果。閉幕時帳上有錢先留專戶；確已完竣仍有賸餘，依第19條於三個月內擬同類目的使用計畫，經主管機關同意才可再動支。']
   ]};
 if(!status){a.choiceHeading='這場的現場收款是否在許可內？';a.choices=Object.entries(cashLabels).map(([k,label])=>({label,question:'確認現場勸募:'+k}));}
 return a;
}

function permittedCashReport(s){
 const text=s.replace(/^(?:另問|新題|換一題)[，,：:]?/,'');
 if(!text||text.length>400||/政治獻金|宗教香油|合作社|縣府補助|兩筆|外面自行|(?:沒有|未經|未取得|還沒拿到|尚未辦|要申請|想申請)(?:公益)?(?:勸募|募款)?許可|(?:繼續|再)公開募|找不到捐|受益地區|募款箱|現場勸募|展延|延長|賸餘|剩款/.test(text))return null;
 const approved=/(?:已獲准|已核准|已獲許可|辦過許可|有許可的).{0,12}(?:勸募|募款)|(?:勸募|募款).{0,4}許可|(?:可以募錢的時間|勸募期|募款期).{0,6}(?:到了|期滿)/.test(text);
 const fromFund=/公益勸募|公益募款|勸募所得|募款支出|勸募許可|募款許可|同一案|那筆善款|這筆募來的錢/.test(text);
 const cash=/現金|付現/.test(text)&&/支出|開支|付(?:款|現|材料|這筆|剛好|剛剛好|恰好|一萬|九千|[0-9])|拿現金付|買.{0,10}(?:東西|材料)/.test(text);
 if(!approved||!fromFund||!cash)return null;
 const first=/第一.{0,6}(?:報|收支|徵信)|公告什麼|期滿.{0,18}(?:報|公告)|收支.{0,8}(?:報|公告)|報表.{0,8}(?:交|報)/.test(text);
 const below=/(?:只付|支出|開支|付|金額)[新臺台幣$]*(?:9,999|9999|九千九百九十九)(?:元|塊)/.test(text)&&!/一萬|10,000|10000/.test(text);
 const at=/(?:剛好|剛剛好|恰好|正好|要付|付|支出|開支|金額).{0,9}(?:一萬元|一萬塊|一萬整|10,000元?|10000元?)/.test(text)&&!/(?:不到|未達|少於).{0,3}(?:一萬|10,000|10000)/.test(text);
 if(!first&&!below&&!at)return null;
 const summary=below?'確實支出新臺幣9,999元且不是拆單時，第18條第2項不禁止使用現金。仍須符合核准用途、內部付款程序並留憑證。':at?'這筆公益勸募所得支出達新臺幣一萬元，不能付現。用支票，或經郵局、金融機構匯款。':'如果確認這筆支出來自已獲許可的公益勸募所得，開支達新臺幣一萬元（含）就不能用現金，應用支票或經郵局、金融機構匯款。';
 return {direct:true,category:'公益勸募｜付款與期滿徵信',title:'先看勸募款的付款方式，再分開辦期滿報告',summary,steps:first?[report]:[],refs:first?[f(18),f(20)]:[f(18)],questionState:{focus:'cross-fundraising-cash-report'},fundCloseoutContext:null,actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}

function twoReportClock(s,prev){
 const t=s.replace(/^(?:另外一題|新題|換題|另問|換個問題)[,：:]?/,'');
 if(!t||t.length>330||/政治獻金|宗教|合作社|(?:只是|並非|不是)(?:在做|要做)?(?:公開勸募|公開募款)|匿名募款箱|刷卡|匯款|晚入帳|逾期收款|拆單|分成兩筆|拆成|賸餘|剩餘|變更用途|縣府補助|未經許可|未取得許可|沒有(?:拿到)?許可|退費|返還/.test(t))return null;
 const follow=s===t&&(prev?.reportClock===true||prev===true)&&/^(?:再)?(?:更正|補充|其實|我說錯|只改)/.test(t);
 const fund=/公益(?:勸募|募款)|公開(?:勸募|募款|募錢)|勸募活動|募款活動|勸募期|募款期/.test(t);
 const maybeFund=/(?:公益|公開|活動)?(?:勸募|募款|募錢)/.test(t);
 const finished=/執行完竣|計畫(?:今天|昨天|已經|已|剛|確實|實際|才|真的|也){0,7}(?:做完|用完|完成|完工|執行完竣)|(?:用款|使用)完工/.test(t)&&!/(?:未|沒|還沒|尚未|沒有)(?:完全)?(?:完工|完竣|執行完)|(?:計畫|用款)還要.{0,10}(?:才|才能)/.test(t);
 const fundraisingExpired=/(?:勸募|募款|募錢|可收錢)[^,。;]{0,18}(?:募期|到期|期滿|截止|結束|到頭|停止)|(?:年度|活動)(?:已經|已)?(?:期滿|到期)|(?:募|收)錢的時間[^,。;]{0,8}(?:結束|到了)/.test(t)&&!/(?:募集|募款|勸募)(?:還沒|尚未|未)(?:到期|期滿|結束)/.test(t);
 const firstDone=/(?:已經|已|先)?(?:公告|報備|報)(?:過|好了|完|了)?第一份|第一份(?:早就|之前|已經|已)(?:公告|報備|送)|活動收支(?:之前|早就|已經|已)(?:先)?報/.test(t);
 const wants=/期限|何時|何日|怎麼算|報哪|什麼時候|哪天|從哪|多久|幾天|30日|30天|三十日|等.{0,12}(?:公布|公告)|(?:公告|報備|徵信)(?:嗎|呢|要)|要.{0,8}(?:公告|報備|徵信)|(?:先|還|另|再).{0,8}(?:公告|報備)/.test(t);
 if(!wants||!(fund||follow||maybeFund&&fundraisingExpired))return null;
 if(/個資|證號|身分證|身份證|帳號|存摺|全貼|名單明細/.test(t))return null;
 const cash=/現金|付現/.test(t)&&/支出|開支|付款|付現|給現金|用現金/.test(t);
 const almost10k=cash&&/(?:9,999|9999|九千九百九十九)元/.test(t)&&!/10,000|10000|一萬元/.test(t);
 const exactly10k=cash&&/(?:剛好|恰好|正好|達|支出|開支).{0,7}(?:10,000|10000|一萬)(?:元|塊)?/.test(t)&&!/9999|9,999|未達|不到/.test(t);
 if(cash&&!almost10k&&!exactly10k)return null;
 const second=finished&&(firstDone||!fundraisingExpired||follow);
 if(!second&&!fundraisingExpired)return null;
 const firstLead='不用等使用計畫做完。勸募活動期滿的次日起30日內，先公告所得及收支、公開徵信，並報原許可機關備查。';
 const secondLead='這次從使用計畫實際執行完竣後算30日。即使已辦第一份公告，也要另外辦理成果公告與備查。';
 const pay=almost10k?' 就這筆9,999元，第18條的萬元現金禁令未被觸及；仍須依核准用途、付款程序，並保存憑證。':exactly10k?' 勸募款支出達一萬元不能付現，要用支票或透過郵局、金融機構匯款。':'';
 return {direct:true,guarded:true,category:'公益勸募｜期滿及成果徵信',title:second?'計畫完竣再報一份，不從活動到期起算':'募款期滿先報收支，不必等物資發完',summary:(second?secondLead:firstLead)+pay,
 steps:second?[['成果先提理事會或董事會通過','公告及公開徵信，附成果報告、支出明細及證明文件送主管機關備查。有正當理由可申請延長，最多30日。']]:[report],refs:[f(18),f(20)],
 questionState:{focus:'cross-fundraising-closeout'},fundCloseoutContext:{reportClock:true},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
// Distinguish collection closeout from the approved use-plan closeout.
function approvedUsePlanStatus(s,prev){
 const follow=prev?.approvedUsePlanStatus===true&&/^(?:更正|補充|其實|我說錯|再問)/.test(s);
 const clause=s.replace(/不是(?:今天|昨天|現在)?(?:募集|募款|勸募)(?:到期|期滿|結束)[,，。；;]/g,'');
 if(!clause||s.length>340||/^(?:換題|新題|另問)|合作社|政治獻金|香油錢|沒有.{0,7}許可|未(?:經|取得|獲得).{0,6}許可|私人帳|帳號|證號|公司贊助|又公開募|找不到捐款人|逾期收款|更換受益/.test(s))return null;
 const permit=/(?:領到|拿到|取得|有|核發|已經核准).{0,12}(?:勸募|募款).{0,5}(?:許可|批准)|(?:公益|公開)(?:勸募|募款).{0,10}(?:許可|已核准)/.test(clause);
 const planPhrase=/(?:核准的)?(?:財物使用|使用|運用|用款|支用)計畫|核准的(?:用途|計畫)/;
 const pending=planPhrase.test(clause)&&/(?:還沒|尚未|未|沒有)(?:完全|全部)?(?:做完|用完|完成|執行完|完工|完竣)/.test(clause);
 const finished=planPhrase.test(clause)&&!pending&&/(?:都|全部|已|今天|昨天|正式|實際|真的|確實).{0,5}(?:做完|完成|執行完竣|完工)|執行完竣/.test(clause);
 const hasLeft=/剩餘款|賸餘款|款項有剩|還有剩|結餘|轉作|改作|轉用/.test(clause);
 const hasReports=/報告|報表|備查|公告|徵信|哪份|哪時候|何時報/.test(clause);
 if(!(permit||follow)||!(pending||finished)||!(hasReports||hasLeft))return null;
 // Leave narrow legacy payment cases and ambiguous amounts to the separate payment route.
 const cash=/現金|付現/.test(clause);
 const oneWan=/(?:一萬元|一萬塊|10,000元?|10000元?)/.test(clause);
 if(cash&&(!oneWan||/(?:不到|未達|低於).{0,4}(?:一萬|10,000|10000)|9999|9,999/.test(clause)))return null;
 const termEnded=/(?:募集|募款|勸募)(?:活動|期間|期)?(?:已經|已|今天|昨天)?(?:到期|期滿|屆滿)/.test(clause)&&!/(?:尚未|還沒)(?:到期|期滿|屆滿)/.test(clause);
 const summary=finished?'核准用途做完與募款到期是不同時點。成果案從使用計畫實際執行完竣後算30日，和第一份募款收支的期限分開。':termEnded?'募款確實期滿就先辦第一份收支，不用等核准的用途做完。':'先核對許可上的募款截止日：停止收錢不一定等於募款期滿。期滿就先報第一份，不用等核准的用途做完。';
 const payment=['一萬元不能付現','同一筆開支確定由該批勸募所得支付，達新臺幣一萬元須用支票，或透過郵局、金融機構匯款；留存憑證。'];
 return {direct:true,guarded:true,category:'公益勸募｜兩個結案時點',title:finished?'用款做完後的成果報告及賸餘':'收款停止與用款完成，分開看',summary,steps:[report,...(hasLeft?[finished?remaining:['先確認計畫真的執行完竣','還在做的計畫就算帳戶有餘額，也不能當完竣後的賸餘自行挪用。']]:[]),...(cash?[payment]:[])],refs:[f(18),f(20),...(hasLeft?[f(19)]:[])],questionState:{focus:'cross-fundraising-closeout'},fundCloseoutContext:{approvedUsePlanStatus:true,reportClock:true}};
}
// Keep the three statutory clocks separate when the permit and stages are explicit.
function licensedStageReport(s,prev){
 if(!s||s.length>460||/^(?:換|另問|新題)|政治|宗教|合作社|商業公會|縣府補助|私人帳|帳號|證號|身分證|晚入帳|刷卡|受益地區|返還捐贈|拆單/.test(s))return null;
 const follow=prev?.licensedStage&&/^(?:再)?(?:更正|只改|補充|其實)/.test(s)&&/賸餘|剩餘|結餘|剩的錢|完竣|做完|到期|期滿/.test(s);
 const known=/公益(?:勸募|募款)|勸募所得|募款(?:有|的)?許可/.test(s)&&/(?:取得|拿到?|獲得?|領到|持有).{0,13}許可|(?:勸募|募款).{0,4}(?:有|已獲|已取得|已核准)許可|(?:勸募|募款)許可(?:的)?(?:募款)?(?:期間|期限)(?:屆滿|期滿|已滿)|合法(?:公益)?(?:勸募|募款)/.test(s);
 if(!known&&!follow||/沒有(?:拿到|取得|申請)?(?:公益)?(?:勸募|募款)?許可|(?:未|沒|尚未|還沒)(?:經|取得|獲得|拿到)(?:公益)?(?:勸募|募款)?許可|(?:想|打算|計畫|準備)(?:去)?(?:取得|拿到|申請|領到)(?:公益)?(?:勸募|募款)?許可|不是(?:公益|公開)(?:勸募|募款)/.test(s))return null;
 const old=follow?prev.licensedStage:{};
 const expired=/(?:期滿|屆滿|到期|截止)|(?:募款期間|募錢的日子|募集期間)(?:已經|已)?(?:結束|到了)/.test(s)&&!/(?:還沒|尚未|未)(?:期滿|屆滿|到期)/.test(s)||Boolean(old.expired);
 const pending=/(?:尚未|未|還沒|沒有)(?:把|完全|執行)?(?:完竣|做完|完成|用完)|錢還在(?:按計畫)?花|(?:還不是|不是|尚未)(?:財物)?使用(?:計畫)?(?:已)?完竣/.test(s);
 const finished=!pending&&(/(?:計畫|用款|使用).{0,12}(?:完竣|做完了|剛完成|已完成)|完竣後(?:有|才|第)/.test(s)||Boolean(old.finished));
 const left=/賸餘|剩餘|剩款|結餘|剩的錢|有剩/.test(s);
 const filed=/(?:期滿|第一份|收支徵信).{0,9}(?:已報|已辦|已完成|送過|報完)/.test(s)||Boolean(old.filed);
 const reportAsked=/何時|多久|幾天|從哪|什麼時候|報備|備查|公告|徵信|哪一份|哪份|成果|起算|30日|三十日|三十天|延長|展多久/.test(s);
 const cash=/現金|付現/.test(s)&&/金額|支用|支出|開支|付現|給現金|付一萬|手交現金|用現金/.test(s);
 const one=cash&&/(?:一萬元|一萬塊|一萬整|10000元?|10,000元?)/.test(s)&&!/不到|未達|少於|低於|9,999|9999/.test(s);
 if(cash&&!one||!(finished&&left||expired&&pending&&reportAsked||finished&&reportAsked)||/不要報告|不問(?:成果|徵信)/.test(s))return null;
 const first=['勸募期滿：先辦收支徵信','從勸募活動期滿翌日起30日內，公告依法應公開的捐贈資料、勸募所得與收支報告，公開徵信並報原許可機關備查，不用等錢用完。'];
 const second=['使用完竣：另外辦成果','使用計畫實際完竣後30日內，先將使用情形提經理事會或董事會通過，再公告、公開徵信，連同成果報告、支出明細和證明文件報主管機關備查。有正當理由可申請延長，准予延長至多30日。'];
 const steps=[...(expired&&!filed?[first]:[]),...(finished?[second]:[['成果期限還沒開始','等使用計畫實際完竣後另計30日。']]),...(finished&&left?[remaining]:!finished&&left?[['計畫還在執行','帳上留有款項，不能當完竣後的賸餘自行挪用。']]:[]),...(one?[['勸募所得開支一萬元','不能用現金。應用支票，或經由郵局、金融機構匯款；仍須按核准用途並留存付款證明。']]:[])];
 const summary=finished&&left&&(!/(?:報備|備查|公告|徵信|成果|報告)/.test(s)||follow)?'這筆賸餘在主管機關同意前不能先花。使用計畫完竣後3個月內可擬同類目的計畫，經同意後才動支，再執行不得超過3年。':finished?'使用計畫實際做完後另算30日，辦成果公告、公開徵信及備查；不是從募款期滿算。':'募款確實期滿就先辦第一份，不用等錢用完。從期滿翌日起30日內辦收支徵信及備查。';
 return {direct:true,guarded:true,category:'公益勸募｜收支徵信、成果、賸餘',title:'分清募款期滿、使用完竣與賸餘',summary,steps,refs:[f(18),f(19),f(20)],questionState:{focus:'cross-fundraising-closeout'},fundCloseoutContext:{licensedStage:{finished,expired,filed},reportClock:true,trackedStage:true},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}

// Prioritize only a verified public fundraising stage, not proposals or other types of income.
function verifiedStageCorrection(q,prev){
 const s=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const licensed=licensedStageReport(s,prev);if(licensed)return licensed;
 if(!s||s.length>250||/^(?:換題|另問|新題)|合作社|商業(?:同業公會|會)|政治|宗教|補助|未經許可|沒有許可|私人帳|帳號|證號|刷卡|晚入帳/.test(s))return null;
 const follow=prev?.trackedStage===true&&/^(?:更正|補充|其實|不是(?:活動|計畫)|那)/.test(s);
 const explicitlyApproved=/(?:有核准的|主管機關核准的|已獲許可的)公益(?:勸募|募款)|公益(?:勸募|募款)(?:案)?(?:已|有)(?:依法)?(?:獲准|核准|許可)/.test(s)&&!/(?:尚未|沒有|未|尚無)(?:獲得|取得)?(?:許可|核准)/.test(s);
 if(!follow&&!explicitlyApproved)return null;
 const pending=/(?:使用|用款|支用)計畫.{0,12}(?:還沒|尚未|明年才|尚在).{0,8}(?:做完|完成|執行|完竣|完工)/.test(s);
 const finished=!pending&&/(?:使用|用款|支用)計畫.{0,10}(?:執行完竣|執行完了|做完了|已完成)/.test(s);
 const expired=/(?:活動|勸募|募款)(?:期|期間)?(?:已經|已)?(?:期滿|到期|屆滿)/.test(s)&&!/(?:還沒|尚未|未)(?:期滿|到期|屆滿)/.test(s);
 const leftover=/剩餘|賸餘|結餘|有剩|剩的錢/.test(s);
 if(!(pending&&expired||finished&&leftover))return null;
 if(!/報|公告|轉作|改用|動支|繼續|支付/.test(s))return null;
 return {direct:true,guarded:true,category:'公益勸募｜核准計畫的兩個階段',
 title:finished?'計畫做完有剩餘：先報成果，另申請才能動支':'活動期滿先停止募集，不必等計畫完成才報',
 summary:finished?'使用計畫實際執行完竣後30日內，經理事會或董事會通過，公告並辦理公開徵信，附成果、支出明細及證明報主管機關備查。剩餘款不能先支付再補件；完竣後三個月內擬同類目的使用計畫，經原主管機關同意後才動支。':'許可的募款期限確已屆滿，就停止對外募集。期滿翌日起30日內公告捐贈資料、募得財物和收支報告、公開徵信並報原主管機關備查。核准用途尚未執行完，不妨礙先做這一份報告。',
 steps:finished?[report,remaining]:[report,privacy],refs:finished?[f(19),f(20)]:[f(18),f(20)],questionState:{focus:'cross-fundraising-closeout'},fundCloseoutContext:{trackedStage:true},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(q,prev){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 const licensed=licensedStageReport(s,prev);if(licensed)return licensed;
 const planStatus=approvedUsePlanStatus(s,prev);if(planStatus)return planStatus;
 const cashReport=permittedCashReport(s);if(cashReport)return cashReport;
 const reportOnly=twoReportClock(s,prev);if(reportOnly)return reportOnly;
 if(!s||s.length>800||/^(?:換題|換一題|換個問題|另問|新題)|政治獻金|宗教香油|(?:準備|打算|要)解散|清算中/.test(s))return null;
 const cash=onsiteCash(s,prev);if(cash)return cash;
 const pick=s.match(/;櫃檯勸募期滿:(settlement|newFunds|announcement)$/)?.[1];
 const fund=/公益勸募|慈善勸募|募款許可|勸募許可|已核准的勸募|勸募活動|公開勸募|公開募款/.test(s);
 const startNeg=/沒(?:有)?(?:取得|拿到|申請)?(?:公益)?勸募許可|未(?:經|獲|有|取得)(?:公益)?勸募許可|未經許可/.test(s);
 const expired=/已到期|已期滿|已經?到期|已屆期|期滿|期限到了|許可.{0,10}(?:結束|截止)|活動.{0,3}結束|公開日期到了|到期後/.test(s)&&!/還沒到期|尚未到期|仍在原核准期間/.test(s);
 const issue=/連結|刷卡|入帳|到帳|扣款|匯款|匯入|匯進|徵信|明細|報備|備查|公開.{0,4}(?:資料|日期)|收款入口|改給別案/.test(s);
 const shift=/做到一半|使用計畫期間|尚在執行|還在執行|不是完竣|受益地區/.test(s)&&/改幫|變更|另一區|改地區|可否反對/.test(s);
 const cont=prev===true&&/^(?:先更正|更正|補充|不是|那|其實)/.test(s)&&/捐款|募款|專戶|許可|徵信/.test(s)&&!(/私人帳|沒發起|沒有邀募/.test(s));
 if(!pick&&(!fund&&!cont||startNeg||!shift&&!(expired&&issue)))return null;
 const index=!pick&&/先(?:給)?選|不確定哪|不知道.{0,10}哪種/.test(s)&&expired;
 const more=/剩餘|賸餘|結餘|另一案|改給別案|錢還沒用完/.test(s);
 const out={direct:true,category:'公益勸募｜期滿、徵信與用途',questionState:{focus:'cross-fundraising-closeout'},fundCloseoutContext:true,refs,actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 if(shift&&!expired&&!pick)return {...out,title:'計畫做到一半有餘額，不是可以轉用的賸餘',summary:'先按原核准計畫辦，還不能先把款項改給另一區。是否只變更同一目的的使用計畫，或動到許可上載明的目的及活動地區，請向原許可機關確認。',steps:[plan,...(more?[remaining]:[])]};
 const titles={settlement:'期限內完成捐贈、後來入帳：先核原始金流',newFunds:'到期後才刷卡或匯款：先停收，不要先動支',announcement:'募款截止後可以保留徵信頁，不留收款入口'};
 const sum={settlement:'銀行入帳日不一定就是捐贈日。原期內已完成而只晚結算，和到期後才受公開邀捐不同；留存來源證明，請原許可機關核對。',newFunds:'先保存紀錄並關閉新收款與邀捐。確屬逾期勸募的所得依法返還；若來源時間不明，不先認成合法舊款。',announcement:'公告收支及捐贈資料，是期滿後的義務，不是繼續募款的許可。保留徵信內容，停用可捐款的連結、刷卡或邀捐入口。'};
 return {...out,title:pick?titles[pick]:index?'勸募期滿：先選晚入帳、新捐款或只徵信':'勸募許可期滿：停新收款，徵信照辦',summary:pick?sum[pick]:'先保存原頁及金流，關閉還能收新捐款的入口。只公告徵信可以繼續；晚入帳不等於逾期募得，先按實際交易分筆核對。',steps:pick==='settlement'?[trail,stop,report,privacy]:pick==='announcement'?[report,privacy,stop,trail]:[stop,trail,report,privacy,...(more?[remaining]:[]),...(shift?[plan]:[])],...(index?{choiceHeading:'目前比較像哪一種情形？',choices:Object.entries(labels).map(([k,label])=>({label,question:raw+'；櫃檯勸募期滿:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=Object.assign(route,{verifiedStageCorrection});
else {root.verifiedCharitableFundraisingCloseout=route;root.verifiedCharitableFundraisingStageCorrection=verifiedStageCorrection;}
})(typeof window==='object'?window:globalThis);

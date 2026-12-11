(function(root){
'use strict';
const cite=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const refs={
 reissue:cite('人民團體會務輔導辦法第3條：紙本立案證書遺失補發','D0020094',3),
 handover:cite('人民團體會務輔導辦法第18條：整屆改選的移交','D0020094',18),
 seal:cite('人民團體法第10條：團體圖記','D0050091',10),
 minutes:cite('人民團體會務輔導辦法第12條：大會紀錄報備','D0020094',12),
 roster:cite('人民團體法第54條：負責人名冊異動','D0050091',54),
 election:cite('人民團體選舉罷免辦法第17條：任期中出缺','D0050093',17),
 resignation:cite('人民團體選舉罷免辦法第27條：書面辭職及准辭','D0050093',27),
 bank:cite('社會團體財務處理辦法第17條：提款共同蓋章','D0050097',17),
 deposit:cite('社會團體財務處理辦法第16條：團體收入存放','D0050097',16)
};
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
const affirmedScope=t=>t
 .replace(/(?:不是|並非|不問)(?:要問|在問|問的是|問|只有|只問|說是)?(?:任期中|原任期|任中|中途|半途|半路)(?:只|單獨)?(?:換|改選|補選)(?:人|理事長|會長)?(?=[,。;、:!?]|而是|是|$)/g,'')
 .replace(/(?:不是|並非|不問)(?:要問|在問|問的是|問|只有|只問)?(?:整屆|全屆|全體|全部)(?:(?:理監事|理事監事)(?:都)?)?(?:換屆|改選|重選)(?=[,。;、:!?]|而是|是|$)/g,'');
function knownTransition(t){
 t=t.replace(/(?:能否|能不能|可否|可以|是否|要不要|還要|能|可)(?:照|採|用|套用|套|依|按照|比照|適用)(?:整屆|全屆|全體)(?:理監事)?(?:改選|換屆)(?:的)?/g,'');
 const uncertain=/(?:不確定|不知道|不清楚|沒確認|還沒確認).{0,18}(?:整屆|任中|任期中|全屆|換屆).{0,18}(?:還是|或)/.test(t);
 const oldKept=/(?:理事(?:和|及|與)?監事|理監事|其他人).{0,10}(?:原班人馬|留任|沒(?:有)?(?:換|重選|改)|都不換)/.test(t);
 const mid=/(?:原任期|任期中|任期內|任中|中途|半途|半路).{0,12}(?:換(?:人|理事長|會長)|補(?:選|理事長|會長)|改選(?:理事長|會長))|(?:只|單獨).{0,7}(?:補選|改選|換)(?:理事長|會長)/.test(t)||(oldKept&&/換(?:會長|理事長)|補選(?:會長|理事長)/.test(t));
 const full=/(?:整屆|全屆|全體|全部)(?:(?:理監事|理事監事)(?:這屆|都)?)?(?:改選|換屆|重選)|理監事.{0,10}(?:全部|整屆)(?:改選|換屆)|理監事(?:全)?(?:已經?|都)改選|這屆全部改選/.test(t);
 return uncertain||(mid&&full)?null:mid?'mid':full?'full':null;
}
function handoverExtras(t){
 if(t.length>140||/合作社|基金會|公會|工會|商業會|農會|漁會|管委會|公司|學校|個資|借款|圖記.{0,8}(?:失效|作廢)|(?:另|也|還)(?:想|要)?問/.test(t))return null;
 const assoc=/協會|社會團體|人民團體|社團法人/.test(t);
 if(/交接典禮|移交典禮|交接儀式/.test(t)&&/理事長|會長|改選|換屆/.test(t)&&/要不要|是否|一定|是不是|要請|可不可以|可以不|必須|需要/.test(t)&&!/會議紀錄|報備|備查|補助|帳冊|圖記|日內/.test(t)){
  return {direct:true,guarded:true,category:'協會會務｜換屆交接',title:'交接典禮和正式點交是兩件事',
   summary:(assoc?'一般協會':'若您問的是一般協會')+'，人民團體會務輔導辦法第18條沒有要求辦交接典禮，也沒有規定必須邀請縣長。可依章程和活動安排決定，但典禮不能取代點交。',
   steps:[officialHandover],refs:[refs.handover],questionState:{focus:'compound'}};
 }
 if(/交接|移交|點交/.test(t)&&/帳簿|帳冊|帳本|會計憑證/.test(t)&&/颱風|淹水|泡水|泡爛|水災/.test(t)&&!/股金|補助|核銷|報稅|保險|刑事告訴|偽造/.test(t)){
  return {direct:true,guarded:true,category:'協會會務｜交接帳冊受災',title:'帳冊泡水，先把毀損和未交的部分列清楚',
   summary:(assoc?'一般協會的':'若您問的是一般協會，')+'帳冊毀損不能當成已完成移交。會務輔導辦法第18條與社會團體財務處理辦法第21條未規定單純水災一律要報警；是否另須向屏東縣府報備、用何種文件補正，請向原立案承辦確認。',
   steps:[['先保存現況，實收與缺件分列','由新任和監交人清點可辨識的原件，保留照片、毀損日期、冊別、年度、實收與缺件紀錄，不把缺件簽成已收到。請監事會協助查核，再以留存的電子檔、銀行對帳、付款或收據資料核對可重建的帳，不補造原始憑證。'],
    ['有交接期限，也有帳冊保管義務','若是整屆改選，仍依第18條從新任就任起15日內辦理點交，不因泡水自動延長。一般社會團體的會計帳簿、憑證及報表，於年度決算程序終了後至少保存十年；永久保存或未結會計事項不能只按十年處理。']],
   refs:[refs.handover,cite('社會團體財務處理辦法第21條：財務檔案保管','D0050097',21),cite('社會團體財務處理辦法第22條：監事會查核','D0050097',22)],
   actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'}};
 }
 return null;
}
function organizationRoles(t){
 if(t.length>150||/基金會|工會|公會|信用合作社|信合社|農會|漁會|國營|公股|公司|公職人員利益衝突|補助|採購|解散|借貸|(?:另|也|還)(?:想|要)?問/.test(t))return null;
 const association=/協會|社會團體/.test(t),coop=/合作社/.test(t);
 const negated=/(?:不是|不問|並非)(?:要問|想問)?(?:協會|合作社|社會團體)/.test(t);
 if(association&&coop&&!negated&&/(?:同一|相同|一樣|同個|共用).{0,5}(?:地址|會址|社址|門牌)|(?:地址|會址|社址|門牌).{0,7}(?:同一|相同|一樣|共用)/.test(t)&&/負責人|理事長|主席|代表人/.test(t)&&/同一|相同|兼任|共用|一樣/.test(t)){
  return {direct:true,guarded:true,category:'會務｜協會與合作社',title:'地址能否共用，和負責人能否兼任，要分開核對',
   summary:'同一地址不等於同一個團體。不能只憑門牌相同就認定可以，或一律禁止；地址和兼任應各按這兩個團體的規定審查。',
   steps:[['地址：兩邊各辦自己的程序','協會會址依會務輔導辦法第8條經理事會決議後報備；合作社依合作社法第9條把社址列入設立登記。兩邊都要核對實際使用及場所權源；同一門牌是否分樓層或室別、需要哪些文件，請向各自主管機關確認。'],
    ['負責人：先確認合作社的職務及有無競爭關係','若是合作社理事或監事，依合作社法第40條，不得兼任同性質同級合作社的理事、監事，也不得兼任與合作社有競爭關係的團體或事業職務。不能只因另一邊叫協會就跳過競爭關係。若未落入該限制，仍須各自符合章程、任職與選任規定。兩邊的圖記、帳簿和簽約身分分開。']],
   refs:[cite('人民團體會務輔導辦法第8條：會址','D0020094',8),cite('合作社法第9條：設立登記及社址','D0050112',9),cite('合作社法第40條：理監事兼任限制','D0050112',40)],questionState:{focus:'compound'}};
 }
 if(association&&!coop&&!negated&&/(?:退休|已離職|離職後)(?:的)?(?:公務員|公務人員)|(?:公務員|公務人員).{0,6}(?:退休|已離職)/.test(t)&&/理事長/.test(t)&&/可以|可否|能否|能不能|資格|報備|核備/.test(t)&&!/(?:還沒|尚未|不是|並非|未)退休|未離職|還在職|仍在職|再任公職|仍任/.test(t)){
  return {direct:true,guarded:true,category:'協會會務｜退休公務員擔任理事長',title:'退休不是一般協會理事長的當然限制，當選異動仍要核備',
   summary:'已正式退休、不再具現職公務員身分者，不因曾任公務員就不能當一般非營利協會理事長。還是要符合會員、選任與章程規定；負責人名冊有異動，由協會在30日內向原主管機關報請核備。',
   steps:[['一般非營利協會與營利職務分開','《公務員服務法》第16條的離職限制針對離職後三年內，擔任與離職前五年職務直接相關的特定營利事業職務；不是禁止所有退休公務員擔任非營利協會理事長。如同時仍有現職公務員身分或兼任營利職務，須另外向人事單位核對，不能用退休一概判定。'],
    ['核備是團體職員異動，不是退休身分報備','請由協會依章程和合法選任結果備妥負責人名冊及所需紀錄，在實際異動後30日內報原主管機關核備；若有法院法人登記且登記事項變更，另向登記法院確認。']],
   refs:[cite('人民團體法第17條：理監事選任','D0050091',17),refs.roster,cite('公務員服務法第16條：離職後特定營利職務限制','S0020038',16)],questionState:{focus:'compound'}};
 }
 return null;
}
function relatedGovernance(t){
 if(t.length>160||/基金會|工會|公會|公司|(?:另|也|還)(?:想|要)?問|選票|罷免|報警|解散|清算/.test(t))return null;
 const association=/協會|社會團體/.test(t);
 const cooperative=/合作社/.test(t);
 if(association&&cooperative&&!/信用合作社|信合社|不是.{0,4}(?:協會|合作社)|不問.{0,4}(?:協會|合作社)|銀行|印鑑卡/.test(t)&&/(?:圖記|印章|團體章|大章)/.test(t)&&/共用|通用|同一(?:個|顆|枚|套)|共一顆|一起用|用同一/.test(t)){
  return {direct:true,guarded:true,category:'團體會務｜協會和合作社的圖記',title:'協會與合作社的正式圖記應分開用',
   summary:'即使兩邊負責人是同一人，也不要用同一顆正式圖記代表兩個團體。核對文件是哪個團體出具，再使用該團體自己的圖記。',
   steps:[['依不同團體的規定核對','人民團體法第10條要求人民團體自行製用圖記、拓具印模送主管機關備查。合作社依合作社法第2條是法人；合作社選舉罷免辦法第19條也明文使用合作社自己的圖記。不能把協會的備查印模當作合作社的印模。'],
    ['已用錯章，先確認更正方式','不要直接加蓋第二顆章當成完成。向文件受理機關確認是補正或重出，並讓兩邊分開保管；涉及銀行印鑑時另按原開戶機構的程序。']],
   refs:[refs.seal,cite('合作社法第2條：合作社為法人','D0050112',2),cite('合作社選舉罷免辦法第19條：選舉用合作社圖記','D0050022',19)],questionState:{focus:'compound'}};
 }
 if(association&&!cooperative&&/理事長/.test(t)&&/車輛|公務車|協會的車|協會車|會車/.test(t)&&/家人|親屬|家屬|小孩|私用|私人用途/.test(t)&&!/捐贈|出售|過戶|租車|交通事故|罰單/.test(t)){
  return {direct:true,guarded:true,category:'協會會務｜車輛使用',title:'不能只憑理事長身分把協會車拿作私用',
   summary:'如果只是為了接送自己的家人，不能因為是理事長，就把協會的車和油費用於私事。先核對車輛用途、章程、用車規則，以及是否有補助或捐贈所附的限制。',
   steps:[['協會服務和私人行程分開','若家人本來就是依相同資格受服務的對象，應按既有方案、相同標準與派車程序辦理，不是理事長自行放行。私用不要當成協會業務或用協會名義核銷；有補助時依原核定用途及契約確認。'],
    ['已發生時查核事實','保留派車、用途、里程和費用憑證，督促更正不實紀錄，交監事會查核，再依章程及個案事實處理，不單憑一趟行程就認定犯罪。']],
   refs:[cite('社會團體財務處理辦法第20條：不得匿報或虛報','D0050097',20),cite('社會團體財務處理辦法第22條：監事會查核','D0050097',22)],questionState:{focus:'compound'}};
 }
 if(association&&!cooperative&&/(?:沒(?:有)?|未(?:辦)?|還沒(?:辦)?|尚未(?:辦)?)(?:做|完成|法院)?法人登記|只(?:有|是)縣府立案|非法人協會/.test(t)&&/理事長|會長/.test(t)&&/借錢|借款|貸款/.test(t)&&!/補助|開戶|買車|不動產|保險/.test(t)){
  return {direct:true,guarded:true,category:'協會會務｜借款與責任',title:'未辦法人登記的協會借款，先確認誰簽、以何身分簽',
   summary:'縣府立案不等於法院完成法人登記。不宜只憑理事長身分或蓋圖記就簽借款；若已簽，沒辦法人登記也不代表契約當然無效。誰負還款責任須看契約及個案，不能一律認定由理事長或全體會員承擔。',
   steps:[['還沒簽：先核對權限與契約','請先看章程及有權機關的決議，核對借款用途、借款人、代表權、簽署方式及是否有個人保證。不要未經授權簽約，亦不要把代表簽名和個人借款或保證混在一起。'],
    ['已簽或還不出：看具體文件','整理契約、會議決議、授權文件及撥款證明，請法律專業確認合法代表、對方是否知悉權限及個人有無承諾。縣府可說明立案與會務程序，不能代替法院認定民事債務。']],
   refs:[cite('人民團體法第11條：立案後得辦法人登記','D0050091',11),cite('民事訴訟法第40條：當事人能力','B0010001',40),{title:'臺中地院113年度訴字第2432號：非法人團體行為效力須按個案判斷',source:'https://judgment.judicial.gov.tw/FJUD/printData.aspx?id=TCDV%2C113%2C%E8%A8%B4%2C2432%2C20250502%2C1'}],questionState:{focus:'compound'}};
 }
 return null;
}
function explicitTransfer(q){
 const raw=String(q??'').trim(),t=affirmedScope(norm(raw)),state=knownTransition(t);
 const extra=handoverExtras(t)||relatedGovernance(t)||organizationRoles(t);if(extra)return extra;
 // A narrow spoken correction belongs to the cooperative, not the association.
 if(/(?:我們是|本社是|其實是)合作社/.test(t)&&/(?:不是|並非)(?:一般)?協會/.test(t)){
  const coop=t.replace(/(?:不是|並非)(?:一般)?協會(?=[,。;、:!?]|$)/g,'').replace(/(?:我們是|本社是|其實是)合作社/,'一般合作社').replace(/理事主席/g,'理事會主席');
  if(!/兼任|法院|銀行|個資|稅|補助|會費|(?:還|也|另外)(?:要|想)問/.test(coop)){const answer=cooperativeHandover(coop);if(answer)return answer;}
 }
 if(!state||t.length>350||!/協會|社會團體|人民團體|社團法人/.test(t)||/合作社|工會|公會|財團法人|基金會|撤銷|死亡|往生(?![，,。；;])|解散|遺失|找不到|轉帳|借款|補助|網銀|銀行|離職證明|申請成立/.test(t))return null;
 if(!/圖記|團體章|會印|舊章|會章|印章|章拿|章抓|證書|帳冊|清冊|交接|監交|點交/.test(t)||!/交|(?:十五|15)[天日]|作廢|失效|未收|缺件/.test(t))return null;
 const countyFile=state==='full'&&/(?:移交|交接)?清冊/.test(t)&&/(?:送|報|交|附).{0,9}(?:縣府|主管機關)|(?:縣府|主管機關).{0,7}(?:收件|備查)/.test(t)&&!/代收|代為接|代接/.test(t);
 const countyProxy=state==='full'&&/縣府|主管機關/.test(t)&&/代收|代為接收|代接|幫忙收/.test(t);
 const steps=[];
 if(countyFile)steps.push(['清冊交接與報備是兩件事','第18條沒有規定交接清冊一律送縣府。若是屏東縣個案，改選送件是否另須檢附清冊、應附何種版本，請向原立案承辦確認。會員（代表）大會紀錄仍依第12條於閉會後30日內報備，不從交接完成日起算。']);
 if(countyProxy)steps.push(['縣府代收不等於完成交接','不能把清冊交縣府就視為完成交接。新任拒收時，保留書面通知、送達和拒收紀錄，由團體會同監交人保全原件，洽原主管機關處理；拒收本身不等於辭職或出缺。']);
 if(state==='full')steps.push(officialHandover,late);
 else steps.push(['先核合法接任，再依章程交接','任期中只換理事長，不直接套整屆改選的就任後15日，也不能據此把原備查圖記當成失效。核對已生效的補選或代理文件，依章程和團體決議安排交接與見證；若無法交接，先據實整理缺件再洽原主管機關，不自行宣布原圖記失效或主管機關會直接補發。']);
 steps.push(['留存證據，前任不交不等於新任拒收','按證書、圖記、財務、人事、未完成案件分別列冊，標明已收與未收，保留交接通知、送達及拒交或點交紀錄。由有權接任人簽收，監交人協助核對、見證，不自行代收或代簽。']);
 if(/名冊|異動|報備|核備/.test(t))steps.push(['負責人異動另算','負責人名冊及選任職員簡歷冊有實際異動時，依人民團體法第54條於異動後30日內報主管機關核備；不是用交接日重新起算，也不因此把全體會員名冊列為職員異動。']);
 if(/群組|公開|原件|明細|簽名|個資/.test(t))steps.push(['不要公開原件','帳戶明細、個人簽名或連絡資料供有權人員在必要範圍內核對，不放公開群組；若要向主管機關說明，提供個案必要資料。']);
 return {direct:true,guarded:true,category:'一般協會｜理事長交接',title:state==='full'?'整屆改選：就任後15日內完成交接':'任期中只換理事長，不直接套整屆的15日',summary:state==='mid'?'只在原任期換理事長，不能套用整屆改選的15日移交規定，也不能只因滿15日就宣布原圖記作廢。':'整屆改選後，從新任理事長正式就任起15日內，由新任理事長會同監交人接收；不是從投票或當選日一概起算。',steps,refs:[refs.handover,refs.seal,refs.roster,...(countyFile?[refs.minutes]:[])],questionState:{focus:'compound'}};
}
const officialHandover=['整屆改選：清冊交給新任理事長，由他和監交人會同接收',
 '改選前把立案證書、團體圖記、未完成案件、檔案、財務和人事資料列冊。依會務輔導辦法第18條，自下屆理事長就任起15日內，由新任理事長和監交人會同接收。監交人是新任監事會召集人（常務監事）或新任監事互推的人；不是所有監事都能代表。'];
const cannotSign=['監交不等於代收或代簽',
 '新任理事長不肯接，監交人可以記錄在場、協助清點和見證拒收，但不能只憑監交身分就替他簽收、把資料交給任一理事，或把整箱清冊交給縣府視為完成。拒收本身也不能直接當作已辭職或出缺。保留清冊、書面邀約與送達、拒收與缺漏紀錄；妥善保全原件，不在公開群組貼會員名冊或傳帳戶資料。'];
const late=['屆期仍未完成：證書及團體圖記',
 '若已確定是整屆改選、就任屆滿15日仍未完成，依第18條可報請主管機關註銷並重新發給原立案證書；該條規定原備查圖記失其效力，不宜由前任繼續拿舊圖記對外用印。由團體洽主管機關確認個案處理與新圖記印模備查，不把遺失、扣留或拒收寫成已完成。'];
const bankQuestion=/網銀|網路銀行|銀行|郵局|金融機構|信用部|存摺|印鑑卡|印鑑|提款|帳戶|帳號|戶頭|聯絡資料/;
function bankStep(t){
 const target=/郵局/.test(t)?'原開戶郵局':/農會|漁會|信用部/.test(t)?'原開戶信用部':/信合社|信用合作社/.test(t)?'原開戶信用合作社':'原開戶金融機構';
 return ['銀行、郵局留存的印鑑及網銀權限，另向原開戶機構辦',
  '縣府處理的是團體立案證書、備查圖記與負責人名冊，不代辦金融印鑑、聯絡資料、存摺或網銀帳號異動。若是本會名下團體戶，請'+target+'核對現任代表權與所需文件，並確認如何先控管舊權限、再變更代表人、聯絡資料及必要印鑑；是否可先受理，依該機構核對，不保證只帶清冊就能改。不要共用舊任個人帳號、密碼、一次性驗證碼或私自用舊印鑑提款。一般協會提用存款依財務辦法第17條，由團體負責人、秘書長或總幹事、財務人員共同蓋章。'+(/(?:個人|私人)(?:戶|帳戶)|他人名下/.test(t)?'若原戶是個人或別的團體名下，不能當成協會戶直接改名或提款；先停用該戶代收團體款、留存帳證，由有權人確認款項及後續程序。':'')];
}
function cooperativeHandover(t){
 if(!/一般合作社|消費合作社|勞動合作社|合作社.{0,8}(?:理事會主席|社長)/.test(t)||/信用合作社|信合社|保險合作社|協會.{0,9}(?:拒收|不接)|公會|工會/.test(t)||!/理事會主席|監事會主席|社長/.test(t)||!/交接|移交|清冊/.test(t)||!/不交|拒|-?15[天日]|十五[天日]|跟監事交|接收/.test(t))return null;
 return {direct:true,category:'一般合作社｜主席交接',title:'一般合作社的主席交接，不直接套用協會的15日',
  summary:'合作社選舉罷免辦法第6條的15日，是理事、監事選出後召集互選主席會議的期限，不是移交清冊的期限。不能把協會的15日和圖記失效規則套給合作社。',
  steps:[['先分清辭職或屆期改選','辭職時依合作社選舉罷免辦法第8條完成原工作交接，將交接、辭職及遞補情形在會議報告。屆期改選時核對章程、有效決議及原主管機關要求，不猜逾期處分。'],
   ['清冊由合作社保管，監事查核不等於當然代理接收','合作社理事會依合作社法第34、35條執行會務，在社址備置社員名簿等簿冊；監事依第39條查核。拒交先書面記錄、由有權者安排交接，不能把清冊交任一監事便算完成；有爭議向原主管機關確認。']],
  refs:[cite('合作社選舉罷免辦法第6條：主席互選','D0050022',6),cite('合作社選舉罷免辦法第8條：辭職及交接','D0050022',8),cite('合作社法第35條：簿冊備置','D0050112',35),cite('合作社法第39條：監事職權','D0050112',39)],questionState:{focus:'compound'}};
}
function askOrganization(raw,t){
 if(t.length>210||!/新(?:任)?理事長/.test(t)||!/不肯接|不肯收|不接|拒絕接|拒收|不收/.test(t)||!/移交清冊|交接清冊|清冊.{0,8}(?:交|給|收)/.test(t)||/合作社|信合社|公會|工會|基金會|農會|漁會|管委會|公司/.test(t))return null;
 if(/交接團體:其他團體/.test(t))return {direct:true,category:'交接｜團體分流',title:'其他團體的交接，不能直接套用協會規則',summary:'請補充團體是哪一類，例如一般合作社、信用合作社或基金會，以及這是整屆改選還是任期中換人。不要提供人名、清冊或帳戶資料。先留存邀約與拒收事實，不把未完成寫成已交接。',steps:[],refs:[],questionState:{focus:'clarify'}};
 return {direct:true,category:'交接｜團體分流',title:'先確認團體，再看誰可以接收清冊',
  summary:'如果是一般協會整屆改選，原則上由新任理事長就任起15日內會同監交人接收，不是監交人單獨代收。若新任拒接，先保全資料、留下書面邀約和拒收紀錄；先別把它登記成已完成。其他團體不直接套用這條。',
  choiceHeading:'您問的是哪一類團體？',choices:[
   {label:'一般協會或社會團體',question:'我們是一般協會，'+raw},
   {label:'其他團體',question:raw+'；交接團體：其他團體。'}
  ],refs:[refs.handover],questionState:{focus:'clarify'}};
}
function route(q,{instrumentTiming=false}={}){
 const raw=String(q??'').trim(),t=affirmedScope(norm(raw));
 if(!t||t.length>390)return null;
 const cooperative=cooperativeHandover(t);if(cooperative)return cooperative;
 if(!/協會|社會團體|人民團體|社團法人/.test(t))return askOrganization(raw,t);
 if(/不是(?:一般)?(?:協會|社會團體)|不是.{0,5}團體|工會|公會|基金會|管委會|(?:一般|消費|勞動|本|我們是)合作社|(?:農會|漁會|信合社)(?:本身|自己的|理事長|主席)/.test(t))return null;
 // Financial institutions may be mentioned as account providers, not as the subject of the handover.
 if(/合作社/.test(t.replace(/信用合作社/g,''))&&!/不是.{0,4}合作社/.test(t))return null;
 const disputed=/不給|留著不給|沒有給|沒給|不[肯願想](?:接|收|簽)|不接|不收|拒(?:絕)?(?:接收|收|簽|交接|移交|交付)|沒.{0,5}(?:交接|移交|接收)|未.{0,5}(?:交接|移交|接收)|不交|不肯交|拒交|扣住|交不出|代(?:收|簽|接|為收|為簽)|可否.{0,5}簽收|找不到.{0,5}(?:章|圖記)|交接.{0,6}(?:沒|未|不)|尚未簽|仍不.{0,3}(?:肯|接|收|簽)|還要.{0,4}用舊/;
 const transition=/辭職|請辭|新任|新理事長|新主席|換.{0,2}理事長|改選|換屆|接任|接班|前任|前一任|舊任|原任|卸任|監交人|舊會長|前會長|新會長/;
 const handover=/交接|移交|清冊|接收|簽收|監交|證書|圖記|印章|印信|團體章|會章|圖章|重新刻章|帳本|帳冊|帳簿/;
 const interim=/交接類型:任期中換人|(?:任期中|任期內|臨時|只|單獨|中途).{0,13}(?:換理事長|補選|辭職|離任|出缺|換人)|理事長.{0,7}(?:辭職|請辭|過世|死亡|出缺)|其他理監事(?:都)?沒換/;
 const chosen=t.match(/交接類型:(整屆改選|任期中換人)/)?.[1];
 const mainText=t.replace(/交接類型:(?:整屆改選|任期中換人)/,'');
 const unknownTransition=/(?:不確定|不知道|不清楚|沒確認|還沒確認)(?:這次)?(?:是)?(?:整屆|全屆|換屆).{0,16}(?:還是|或)/.test(t);
 const mid=chosen?chosen==='任期中換人':!unknownTransition&&interim.test(t);
 const full=chosen?chosen==='整屆改選':!mid&&!unknownTransition&&/整屆|全屆|換屆|理監事.{0,5}改選|理事.{0,4}監事.{0,4}改選/.test(t);
 if((!transition.test(mainText)&&!(instrumentTiming&&/換會長|舊會長|新會長/.test(mainText)))||(!disputed.test(mainText)&&!mid&&!instrumentTiming)||/會員名冊複印|對外公開名冊|團體解散|補助費|核銷|員工欠薪|申請成立/.test(t))return null;
 // 交接前先另開新帳戶：本站查無依據，交給 round-fixes 回固定用語（佇列 #108）
 if(/(?:先|另|自己|新)開.{0,2}(?:帳)?戶|開新帳戶|新帳戶|換帳戶|另開/.test(mainText))return null;
 const confirmedOldRefusal=/(?:前任|舊任|卸任)(?:理事長|會長)?.{0,6}(?:不交|拒交|不肯交)/.test(mainText)&&/(?:不是|並非)(?:說)?新(?:任)?(?:理事長|會長)?(?:不收|不接|拒收)/.test(mainText);
 const disputeStep=confirmedOldRefusal?['前任不交，不能當成新任拒收','由新任或有權接任人和監交人列出缺件，書面通知前任點交，保留送達和未交紀錄。不要把未收文件寫成已交接；爭議仍未解決時，帶必要資料向原主管機關確認。']:cannotSign;
 const bank=!instrumentTiming&&bankQuestion.test(mainText);
 if(bank&&/(?:個人|私人)(?:戶|帳戶|存摺)|他人名下|借會員.{0,4}(?:存摺|帳戶)/.test(mainText))
   return {direct:true,category:'協會財務｜私人帳戶與交接',title:'私人帳戶不能只換印鑑就當成協會團體戶',
    summary:'不能。私人存摺、個人或其他組織名下的帳戶，不會因為協會換理事長就變成協會團體戶。別用舊印鑑或網銀私自提領，也不要繼續用該戶收會費。',
    steps:[['先把帳與交接事實保全','保留收支、轉帳與對帳紀錄，記下拒絕交接及缺少的資料；團體有權代表和財務、監事確認款項性質，向原開戶機構、主管機關確認處理。就算整屆改選，移交清冊也不會把私人戶的處分權移給協會。']],refs:[refs.deposit,refs.bank,refs.handover],questionState:{focus:'compound'}};

 if(!handover.test(mainText)&&!(instrumentTiming&&/印鑑/.test(mainText))){
   if(!bank||!/網銀|存摺|帳戶|帳號|銀行.{0,5}權限/.test(mainText)||!/拒|不交|扣住|不給/.test(mainText))return null;
   return {direct:true,category:'協會財務｜原戶權限',title:'協會帳戶的權限不能由縣府改，先向原開戶機構確認',
    summary:'前任握有存摺、印鑑或網銀，不等於有權繼續使用，也不是縣府可以代換。先留存拒交事實並由有權代表向原開戶機構確認如何控管。',
    steps:[bankStep(mainText)],refs:[refs.deposit,refs.bank],questionState:{focus:'compound'}};
 }
 const day=t.match(/(?:就任|上任|接任)(?:之後|後)?(?:已經|已|才|剛|第|滿)?(?:是)?([0-9]{1,3}|十六|十五|五|八|二十)(?:個)?[天日]/)?.[1];
 const n=day?({'十六':16,'十五':15,'五':5,'八':8,'二十':20}[day]??Number(day)):null;
 const elapsed=Number.isFinite(n)&&n>15||/已[經]?(?:逾期|超過15日|滿15天)|逾15日|逾十五日/.test(t);
 const inTime=Number.isFinite(n)&&n<15;
 let title='協會移交清冊：監交人不是接任人';
 let summary='監交人協助清點和見證，不能只憑這個身分替新任理事長簽收。';
 const steps=[];
 if(full){
   steps.push(officialHandover,disputeStep);
   if(elapsed){summary+='依您提供的就任時間，若已逾15日且尚未完成，請把未交接情形書面整理，洽主管機關處理，別再使用原備查圖記。';steps.push(late);}
   else if(inTime){
    summary+='如果確為就任後第'+n+'日，尚不能只因拒收就認定已逾期或舊團體圖記已失效。';
    steps.push(['尚未屆期，先留下紀錄並安排會同點交','通知約定期限、地點與監交人，記下是否出席與缺件。圖記妥善保管，不因前任手上有章就讓前任繼續用印。若屆期仍未交，按第18條處理證書與原備查圖記。']);
   } else steps.push(['先確認合法就任日與是否已完成','從合法就任時計算交接期限，不從投票日或縣府核備日一概起算。只因出現爭議，不直接推定已逾期或圖記當下失效。'],late);
 } else if(mid){
   title='任期中只換協會理事長：先核出缺與代表權，不把整屆改選照搬';
   summary='任期中只換人或代理，要先確認書面辭職已依第27條准辭、是否完成合法補選或取得代理權。不能只因換人就說舊圖記一定失效或監事可代簽。';
   steps.push(['任期中出缺和整屆交接不是同一天限','選罷辦法第17條原則上自出缺一個月內補選；所遺任期不足6個月才有依該條推代理的選項，剛好6個月不等於不足。不要把補選期限當成整屆改選15日接收期限，或認定新任或代理已經就任。'],cannotSign,['依組織內規完成實物與權限交接','核對章程、合法補選或代理決議，列冊交立案證書、團體圖記、財務與未完案，拒收或缺漏如實記錄。無法交接時把事實交主管機關確認，不能直接套用整屆改選逾期失效或一律重刻。']);
 } else {
   title='先分整屆改選或任期中換人，再算交接期限';
   summary+='目前只知道理事長換人，不能直接認定15日規則或舊圖記失效。若是整屆改選，由新任理事長就任後15日內會同監交人接收。';
   if(elapsed)summary+='若選整屆改選，依您提供的時間已可能屆期，請先保全圖記和文件，不由前任繼續用印。';
   steps.push(disputeStep,['已知事實不必再填','先選這次換人屬於哪一類；小屏會沿用您已提到的就任時間、清冊及金融資料的情況，不需要再提供姓名或帳號。']);
 }
 if(bank)steps.push(bankStep(t));
 if(/縣府|主管機關|證書|圖記|核備|備查|報備/.test(t)&&!mid)
  steps.push(['交接期限與異動報備各自計算','負責人名冊如有異動，依人民團體法第54條於異動後30日內報主管機關核備。這不是第18條的15日移交期限，也不是金融機構必須受理的期限。']);
 const choices=!full&&!mid&&raw.length<318?[
  {label:'整屆理監事改選',question:raw+'；交接類型：整屆改選。'},
  {label:'任期中只換理事長',question:raw+'；交接類型：任期中換人。'}
 ]:[];
 return {direct:true,category:'協會會務｜交接與金融權限',title,summary,steps,
  refs:[refs.handover,refs.seal,refs.roster,...(mid?[refs.election,refs.resignation]:[]),...(bank?[refs.deposit,refs.bank]:[])],
  actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:choices.length?'clarify':'compound'},
  ...(choices.length?{choices,choiceHeading:'這次是整屆改選，還是任期中換人？'}:{})};
}
// A direct question about handing over the association's official records is
// distinct from the first board meeting and from bank signature mandates.
// New formation, ordinary turnover and statutory reorganization are different phases.
function handoverStage(q){
 const raw=String(q??'').trim(),t=norm(raw);
 const selection=t.match(/;交接階段:(formation|regular|reorganization|mid)$/);
 const source=selection?t.slice(0,selection.index):t;
 if(!source||source.length>370||!/協會|社會團體|人民團體/.test(source)||/合作社|信合社|農會|漁會|公會|工會|基金會|公寓|銀行|網銀|印鑑|借款|清算|團體解散/.test(source))return null;
 const transfer=/交接|移交|點交|交給|由誰交|監交|(?:不交|扣著|拿著).{0,8}(?:印章|圖記|帳冊)|(?:章|帳冊|證書).{0,15}(?:要交|幾天內交|交給誰)/;
 const timing=/起點|起算|天數|期限|階段|先只問|怎麼算|何時|幾(?:天|日)|(?:內|從).{0,10}(?:交接|移交|接收)|多久|(?:10|15|十|十五)[日天]|何日起|上任算|就任算/;
 if(!transfer.test(source)||!timing.test(source))return null;
 const rule='https://ws.moi.gov.tw/Download.ashx?n=56S%2B5pyD5ZyY6auU6Kix5Y%2Bv56uL5qGI5L2c5qWt6KaP5a6aMTA5LjUuMjLvvIjlkKvpmYTku7bvvIkucGRm&u=LzAwMS9VcGxvYWQvNDAwL3JlbGZpbGUvMTIzNTcvMjE2MjY2L2RkN2MwMWYzLTJiYzMtNDU4ZC04YjFhLTA1ZGRlOGEwOGI0Yi5wZGY%3D#page=6';
 const sources={
  formation:{title:'內政部社會團體許可立案作業規定第13點：籌備資料移交',source:rule},
  reorganization:cite('人民團體會務輔導辦法第22條：整理小組交接','D0020094',22),regular:refs.handover
 };
 const clean=source.replace(/(?:不是|並非)(?:只有|只是|只)(?:換|補選|改選)理事長(?=[,;、。!?]|$)/g,'').replace(/(?:不是|並非)(?:整屆)?換屆(?=[,;、。!?]|而是|$)/g,'').replace(/(?:不等於|不是|並非)(?:第一次|首次|剛)?(?:初次成立|成立|限期整理)(?=[,;、。!?]|而是|是|$)/g,'');
 const unknownPhase=z=>/(?:不知道|不知|不確定|不清楚|未說|沒說|沒確認).{0,20}(?:成立|換屆|限期整理).{0,18}(?:還是|或)/.test(z);
 const stage=(z)=>{
   if(unknownPhase(z))return null;
   if(/(?:主管機關.{0,8}限期整理|整理小組召集人|依法限期整理)/.test(z))return 'reorganization';
   if(/(?:新成立|第一次成立|首次成立|剛成立|籌備會(?:主任委員)?).{0,40}(?:第一屆|理事長|資料|移交|交接)|第一屆理事長.{0,30}籌備/.test(z))return 'formation';
   if(knownTransition(z)==='mid')return 'mid';
   if(knownTransition(z)==='full'||/換了一整屆|(?:整屆|整批)換屆|(?:協會|社會團體).{0,12}換屆(?:新|且|後|,|。|;)|(?:新任|新)理事長.{0,10}已(?:就任|上任).{0,12}(?:換屆|整屆)/.test(z))return 'regular';
   return null;
 };
 const descriptions={
  regular:'整屆改選：從新任理事長正式就任後15日內，由他會同新任監交人接收；改選前應先列清冊，不從當選或縣府補發證書日重新起算。',
  formation:'新成立：籌備會負責移交籌備資料。第13點第7款未就這項移交訂10日或15日，不能套換屆或限期整理的時限。宜依團體決議及主管機關適用規定，儘快列冊與接任人完成點交；別把成立後30日報請立案的另一程序當交接日。',
  reorganization:'主管機關限期整理：由整理小組召集人在新任理事長選出後10日內交接完竣，小組隨即解散；不等就任或重新領到立案證書。',
  mid:'任期中只換理事長：先核接任是否已生效，再依章程及決議安排點交，不直接套整屆改選的15日。'
 };
 const proof=['清冊與證明','列檔案、財務、未完成案件及實際有的立案證書、團體圖記等；區分應交、實收及缺件，由有權接收人及按規定應參與的人員核對，留通知、日期和簽收或未交紀錄，不在群組公開名冊。'];
 const result=(summary,steps,refs,choices)=>({direct:true,guarded:true,category:'一般協會｜交接三種階段',title:'先分交接階段，再算期限',summary,steps,refs,questionState:{focus:choices?'clarify':'compound'},...(choices?{choiceHeading:'目前是哪一種交接？',choices}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]});
 const clauses=clean.match(/甲(.{3,180})乙(.{3,180})/);
 if(clauses){
  const l=stage(clauses[1]),r=stage(clauses[2]);
  if(!l||!r||l===r)return null;
  return result('甲：'+descriptions[l]+' 乙：'+descriptions[r],[proof],[sources[l],sources[r]].filter(Boolean));
 }
 const s=selection?.[1]??stage(clean);
 if(selection&&(s==='regular'||s==='mid'))return result(descriptions[s]+(s==='regular'?' 若新任理事長還未正式就任，期限尚未起算；要算到期日只需確認實際就任日。':''),[proof],[sources.regular]);
 if(s==='regular'&&/換了一整屆|(?:協會|社會團體)(?:已|已經)?換屆(?=[,;。]|$)/.test(clean)&&!/(?:逾期|超過|已經滿|作廢|失效|名冊|補發)/.test(clean))return result(descriptions.regular,[officialHandover,proof],[sources.regular]);
 if(s==='regular'||s==='mid')return null;
 if(s==='formation'||s==='reorganization')return result(descriptions[s],[proof],[sources[s]]);
 if(!unknownPhase(clean))return null;
 const choices=[['第一次成立','formation'],['整屆改選','regular'],['主管機關限期整理','reorganization'],['任期中只換理事長','mid']].map(([label,kind])=>({label,question:source+';交接階段:'+kind}));
 return result('先確認交接是第一次成立、整屆改選，還是依法限期整理或任期中換人；不能只憑理事長已當選，就認定有15日或10日。',[proof],[sources.formation,sources.regular,sources.reorganization],choices);
}
function handoverDateClock(q){
 const stageAnswer=handoverStage(q); if(stageAnswer)return stageAnswer;
 const raw=norm(q),t=affirmedScope(raw);
 if(!/協會|社會團體|人民團體/.test(t)||t.length>330||/合作社|公會|工會|基金會|財團法人|管理委員會|死亡|法院判決|解散|送達瑕疵|清算/.test(t))return null;
 if(!/理事長|會長/.test(t)||!/證書|團體圖記|會章|帳本|檔案/.test(t)||!/交接|移交|接收|最晚.{0,10}交|舊.{0,12}(?:扣著|拿著)|不肯交|最慢.{0,6}交/.test(t))return null;
 if(!/起算|從哪(?:天|日)|多久|最晚|開始|才算|延後|才換|先問印章/.test(t)||!/銀行|印鑑|大章/.test(t))return null;
 const scope=knownTransition(t);
 const notInOffice=/沒有人(?:實際|正式)?(?:就任|上任)|尚未(?:實際|正式)?(?:就任|上任)|還沒(?:有|正式)?(?:理事長|就任|上任)|(?:未|沒)(?:選出|互選).{0,7}理事長/.test(t);
 const affirm=t.replace(/(?:不是|並非|並不是)\d{1,2}月\d{1,2}[日號](?:才|正式)?(?:就任|上任|正式接任)/g,'');
 const a=affirm.match(/(\d{1,2}月\d{1,2}[日號])(?:就|已經|已|才)?(?:實際|正式)?(?:就任|上任|接任|接了)/);
 const marker=!notInOffice&&a?a[1].replace('號','日'):null;
 const known=marker?(scope==='full'?'依你提供的就任時間，從':'若是整屆改選，依你提供的時間從')+marker+'這次正式就任起算，不從換銀行印鑑那天重新算。':'起算看實際就任，不是看當選、改印鑑或縣府收件。';
 const summary=notInOffice?'新任理事長還沒就任，整屆改選的15日移交期限尚未起算。先換銀行章或先問流程，也不會讓期限開始。':scope==='mid'?'你說是任期中只換理事長，不能直接把整屆改選的15日套上；先確認合法接任與章程交接。銀行換印鑑是另一件事。':(scope==='full'?'整屆理監事改選，應在新理事長正式就任後15日內完成接收。':'若這次是整屆理監事改選，應在新理事長正式就任後15日內完成接收。任期中只換理事長不直接套這個15日。')+known;
 const steps=[
  scope==='mid'?['按章程安排實際交付','核對接任決議、權限及章程，列出證書、團體圖記、檔案、財務及未完成案件，安排書面點交；不要擅用舊刻章。']:officialHandover,
  ['銀行印鑑是另一件事','帳戶代表人及留存印鑑要向原開戶機構按其程序確認。銀行印鑑的異動日，不延後會務清冊、立案證書、圖記和帳本的接收。保存就任、通知、實收與缺件的證明。']
 ];
 if(!notInOffice&&scope!=='mid')steps.push(late);
 if(!scope&&!notInOffice)steps.push(['只需確認本次是整屆還是原任期換人','請核對理事、監事是否整屆改選。不用重新提供銀行換印鑑的日期。']);
 return {direct:true,category:'一般協會｜就任後移交與銀行印鑑',title:'團體交接不等銀行換章',summary,steps,refs:[refs.handover,refs.bank],questionState:{focus:'verified-chair-handover-date-clock'}};
}
function instrumentHandover(q){
 const raw=String(q??'').trim(),t=affirmedScope(norm(raw));
 if(!t||t.length>320||!/協會|社會團體|人民團體|社團法人/.test(t)||/合作社|工會|公會|財團法人|基金會|管委會|農會|漁會|轉帳|借款|核銷|網銀|存摺|銀行|解散/.test(t))return null;
 const lost=/立案證書/.test(t)&&/遺失|弄丟|找不到|掉了|毀損/.test(t)&&/補發|補辦|換發|哪裡申請/.test(t)&&!/不肯交|拒交|不交|前任.{0,8}(?:扣|留|拿)|移交|交接/.test(t);
 if(lost)return {direct:true,category:'協會會務｜證書補發',title:'協會紙本立案證書遺失：向原主管機關申請補發',summary:'由現任負責人備妥申請書、敘明遺失原因，向原核發的主管機關申請補發。單純遺失不是改選不移交。',steps:[],refs:[refs.reissue],questionState:{focus:'compound'}};
 const party=/(?:舊|前|原|卸|新).{0,5}(?:任|理事長|會長)|已改選理事長|已(?:選出|互選).{0,6}(?:理事長|會長)|換會長|已接任/.test(t);
 const refusal=/不給|沒給|沒有給|不交|不肯交|拒交|拒絕交|留著|扣住|還沒交|未移交/.test(t);
 const transfer=/要(?:幾|多少|多長|多久|多快)?.{0,4}交|交接|點交|移交|接收|監交|(?:幾天內|多久).{0,12}(?:證書|印信|圖記|帳本).{0,4}(?:給|交)/.test(t);
 const official=/圖記|印章|印信|印鑑|立案證書|團體章|會章|證書|圖章/.test(t);
 const books=/帳本|帳冊|帳簿|財產清冊/.test(t)&&/前任理事長|舊會長|舊任理事長|卸任理事長/.test(t)&&refusal;
 if(!party||!(refusal||transfer)||!(official||books))return null;
 const hardBank=/金融印鑑|印鑑卡|帳戶|帳號/.test(t);
 if(hardBank)return null;
 const answer=route(raw,{instrumentTiming:true});
 if(!answer)return null;
 const choice=t.match(/交接類型:(整屆改選|任期中換人)/)?.[1];
 const unsure=/(?:不確定|不知道|不清楚|沒確認|還沒確認)(?:這次)?(?:是)?(?:整屆|全屆|換屆).{0,16}(?:還是|或)/.test(t);
 const mid=choice?choice==='任期中換人':!unsure&&/任期中|只換理事長|中途|補選/.test(t);
 const full=choice?choice==='整屆改選':!mid&&!unsure&&/整屆|全屆|換屆|理監事.{0,5}改選/.test(t)&&!/不是(?:整屆|全屆|換屆)/.test(t);
 const noStart=/尚未就任|尚未上任|還沒(?:正式)?(?:就任|上任)/.test(t);
 if(/督導各級人民團體實施辦法/.test(t)){
  answer.steps.unshift(['不要用已廢止的舊規起算','《督導各級人民團體實施辦法》已於民國112年12月1日廢止。查現行《人民團體會務輔導辦法》第18條；整屆移交以新任理事長就任為起算，不是選出即開始。']);
  answer.refs.push({title:'已廢止：督導各級人民團體實施辦法',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050092'});
 }
 if(full){
  answer.summary='整屆改選時，從新任理事長正式就任起15日內，由新任理事長會同新任監交人接收，不從當選日或縣府收件日一概起算。'+(noStart?'您說尚未就任，這15日還沒有開始。':'')+answer.summary;
 }else if(!mid){
  answer.summary='先確認是整屆理監事改選還是任期中只換理事長。整屆改選是新任理事長正式就任起15日內，不從當選日一概起算；任期中換人不直接套這個15日。'+(noStart?'您說尚未就任，若是整屆改選，這15日還沒開始。':'');
 }
 answer.steps.unshift(['先書面列清冊，留下拒交與缺件紀錄','記下立案證書、圖記、未完案件、檔案、財務與人事資料的應交、實收及缺件，保留書面通知的日期、送達與回覆，並由新任及監交人核對；不擅用前任留置的章。確為整屆改選而屆期未完成，洽原主管機關確認原證註銷另發與圖記重新刻製、印模備查；有爭議不把縣府詢問視為已接收。']);
 if(/名冊|電話|聯絡資料|貼群組|公開/.test(t)){
  answer.steps.push(['不要公開會員原始資料','向主管機關或有權處理者提供必要、適當遮蔽的證據，不把會員電話、名冊或簽名貼到公開群組。']);
  answer.refs.push(cite('個人資料保護法第5條：必要範圍','I0050021',5));
 }
 return answer;
}
// A specific full-term handover must be recognized before generic meeting, banking or resignation cards.
function fullTransition(q){
 const raw=String(q??'').trim(),t=norm(raw);
 if(!t||t.length>225||/公會|工會|基金會|管委會|合作社|農會|漁會|信合社|借款|提款|網銀|銀行|私人帳戶|個資|補助|核銷|財產處分|股金|解散|會址|預算|換屆選票/.test(t))return null;
 if(/交接團體:其他團體/.test(t))return {direct:true,category:'交接｜團體分流',title:'其他團體的交接須核對適用規定',summary:'請補充團體類型，例如合作社或公會；先保全清冊、圖記及交接紀錄，不把一般協會的15日一律套用。',steps:[],refs:[],questionState:{focus:'clarify'}};
 const clean=t.replace(/(?:不是|並非|不是說)理事長(?:自己|單獨|一個人)?(?:辭職|請辭|辭)(?=[，、；,;。]|而是|是)/g,'');
 if(/(?:不確定|不知道|不清楚)(?:這次)?(?:是)?(?:整屆|換屆).{0,16}(?:還是|或)|不是(?:整屆|全屆|整批|換屆)|任期[中內]|中途換|屆中|只換理事長|尚未改選|還沒改選|不改選|延期改選|總辭/.test(clean))return null;
 if(!/換屆|(?:整屆|全屆)(?:改選|換人|換屆)|(?:理監事|理事.{0,3}監事)(?:都|整批|全體|全部)?(?:換下一屆|換屆|整屆改選)/.test(clean))return null;
 if(!/交接|移交|監交|點交|簽收|(?:還沒交|未交|扣著|不交).{0,8}(?:圖記|團體章|證書|帳簿)/.test(clean))return null;
 const before=/還沒(?:正式)?(?:就任|上任)|尚未(?:正式)?(?:就任|上任)|未就任/.test(clean);
 const day=clean.match(/(?:就任|上任)(?:之後|後)?(?:已經|已|才|剛|第)?([0-9]{1,3}|十六|十七|十八|十九|十五|五|八|二十)(?:個)?[天日]/)?.[1];
 const n=day?({'十六':16,'十七':17,'十八':18,'十九':19,'十五':15,'五':5,'八':8,'二十':20}[day]??Number(day)):null;
 const overdue=!before&&(n!==null&&n>15||/已逾期|已過十五[日天]|超過(?:15|十五)[日天]/.test(clean));
 const stillOpen=/還沒交|沒交|不肯交|不交|沒移交|未完成|扣著|扣住|未交|缺件|拒交/.test(clean);
 const chart=/圖記|團體章|舊章|證書/.test(clean);
 const known=/協會|社會團體|人民團體|社團法人/.test(clean)&&!/不是.{0,4}(?:協會|社會團體|人民團體|社團法人)/.test(clean);
 if(!known&&raw.length>160)return null;
 let summary=(known?'整屆改選的交接':'如果是一般協會整屆改選')+'，從新任理事長就任起15日內完成，由新任理事長和新任監交人會同接收。舊監事不能單憑原職代簽。';
 if(before)summary+='既然新理事長尚未就任，這15日還沒開始算；現在可以先備妥並清點清冊。';
 if(overdue&&stillOpen&&chart)summary+='已逾期且仍沒完成時，不要繼續使用原備查圖記；向原主管機關辦理。';
 const steps=[officialHandover,['有人拒交或有缺件時','列出清冊、應交與實收、缺件、書面點交通知、日期及拒交／未到情形；保留原件，不要把未完成寫成已點交。先由新任理事長會同新任監交人核對，仍無法處理就洽原主管機關。不要傳出帳號或會員名冊。']];
 if(overdue&&stillOpen)steps.push(late);
 return {direct:true,category:'協會會務｜整屆改選交接',title:'整屆改選：從新任理事長就任起計算交接',summary,steps,
  refs:[refs.handover],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:known?'compound':'clarify'},
  ...(!known?{choiceHeading:'是哪一類團體？',choices:[{label:'一般協會／社會團體',question:'是一般協會，'+raw},{label:'其他團體',question:raw+'；交接團體：其他團體'}]}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;module.exports.explicitTransfer=explicitTransfer;module.exports.fullTransition=fullTransition;module.exports.instrumentHandover=instrumentHandover;module.exports.handoverDateClock=handoverDateClock;module.exports.handoverStage=handoverStage;return;}
root.verifiedAssociationHandoverRefusal=route;root.verifiedAssociationHandoverDateClock=handoverDateClock;root.verifiedExplicitAssociationTransfer=explicitTransfer;
root.verifiedAssociationFullTransition=fullTransition;root.verifiedAssociationInstrumentHandover=instrumentHandover;
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
function law(name,code,n){return {title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n};}
function postalAccountProtection(t){
 if(!/郵局|中華郵政|郵政存簿/.test(t)||!/存摺|存折|存簿|儲金簿|印鑑|帳戶|戶頭|網路郵局|行動郵局/.test(t))return null;
 if(/個人(?:戶|帳戶|名下)|私人帳戶|自己的帳戶|信用合作社|信合社|合作社|農會|漁會|劃撥|郵政匯票|金融卡/.test(t))return null;
 const held=/(?:被|由)?(?:前任|卸任|原任|舊任|上任|前理事長).{0,20}(?:不交|不給|留著|保管|留有|拿走|拿著|手[上中裡]|拒絕|不還)|(?:不交|不給|不還|拒絕移交|交不出).{0,12}(?:存摺|存折|存簿|儲金簿|印鑑)|(?:存摺|存折|存簿|儲金簿|印鑑).{0,14}(?:沒交接|未交接|拿不回|不在團體手上)/.test(t);
 const lost=/遺失|丟了|被偷|被搶|不見|找不到|脫離控制/.test(t);
 const reported=/已(?:經)?掛失|掛失後|掛失了|掛失完|已(?:經)?止付|只掛失/.test(t);
 const protective=/掛失|止付|保護帳戶|暫停|鎖帳|凍結|停用|被領走|亂領|冒領|被轉走|不認得|不明轉帳|可疑交易|不是我們轉/.test(t);
 if(!held&&!lost&&!reported&&!protective)return null;
 const suspect=/不認得|不明轉帳|可疑交易|不是我們轉|冒領|被轉走|盜領/.test(t);
 const digital=/網路|語音|行動郵局|電子/.test(t);
 return {direct:true,category:'人民團體財務與改選',questionState:{focus:'compound'},
 title:reported&&digital?'郵局團體戶：掛失存摺不等於網路郵局停用':'郵局團體戶：存摺或印鑑失去控制，先聯絡郵局',
 summary:reported&&digital?'只掛失存摺，不會因此一律終止電話語音或網路服務。電話受理時郵局可因安全考量另行暫停；請立即確認這一戶哪些功能仍開啟，必要時明確請郵局停用。':'先聯絡原開戶郵局或中華郵政24小時客服，詢問能否先辦暫予止付及何時生效；不用等完成改選更印才詢問。'+(held?'存摺或印鑑在前任手中，請照實說明，不要說成遺失。':''),
 steps:[
  ['現在可以先做什麼','撥中華郵政24小時客服 0800-700-365；手機請撥付費電話 (04)2354-2030。由現任有權代表團體的人說明情況，請郵局確認身分、代表權、可以採用的保護措施及生效狀態；不要把開戶資訊、密碼、帳號或證件貼到小屏。'],
  ['確認網路、電話語音及交易範圍','僅掛失存摺通常不會同時終止網路及電話語音。若怕電子交易仍可使用，請明確提出要一併停用網路及語音，並向郵局確認各項服務是否停止、何時生效。電話受理時郵局依約可以另行停止或暫停相關服務，但不能預設已凍結所有交易。'+(suspect?'如發現不認得的交易，立即告知郵局並保留日期、金額及交易紀錄，請郵局查核，不要等到更印才反映。':'')],
  ['再到原開戶郵局核對補辦與更印','法人或團體的郵政存簿帳戶是非通儲戶，應回原開戶郵局確認補辦；這類存簿帳戶不得領用金融卡。請依郵局要求備妥改選或代表權證明、團體文件、身分證件和印鑑；何人到場、能否同時補辦或改留印鑑，以郵局確認為準。'],
  ['帳戶保護與協會內部交接分開','可留下書面催交以及會議紀錄。若是整屆改選，應按人民團體會務輔導辦法第18條列冊、由新任理事長會同監交人接收；未交存摺本身不等於協會圖記已失效，也不等於郵局已止付。']
 ],refs:[
  {title:'中華郵政115.03開戶約定書：壹、五、六與貳、一（三）',source:'https://www.post.gov.tw/post/download/%E9%83%B5%E6%94%BF%E5%AD%98%E7%B0%BF%E5%8A%83%E6%92%A5%E5%84%B2%E9%87%91%E9%96%8B%E6%88%B6%E7%B4%84%E5%AE%9A%E6%9B%B8.pdf'},
  {title:'中華郵政：存簿掛失補副、暫予止付與24小時客服',source:'https://www.post.gov.tw/post/internet/Customer_service/index.jsp?ID=16020402&defaultAllOpen=1&sn=79B1AEF4-BBE8-43F9-82DF-A1BAB4326880'},
  {title:'郵政儲金匯兌法第15條',source:'https://www.post.gov.tw/post/internet/Law/index.jsp?ID=1701&ch_class_id=16&law_ch_no=211&law_id=211'},
  law('人民團體會務輔導辦法','D0020094',18)
 ]};
}
function accountOwnership(t){
 if(/公會/.test(t)&&!/協會|社團|社區/.test(t))return null; /* 每日巡檢1209i：自由職業公會改由工商團體財務處理辦法的公會答案回答 */
 if(!/帳戶|戶頭|團體戶|個人戶|存摺|存折|存簿|戶名|印鑑卡/.test(t))return null;
 if(/(?:^|[，,。；;])(?:我們是|本|這家|這間)?(?:信用合作社|信合社|合作社|農會|漁會|工會|公會|基金會|公司|管委會)(?:本身|自己|的理事|的主任|[，,。；;]|帳|新|換|前|用|借|準備)|我們是(?:信用合作社|信合社|合作社|農會|漁會|工會|公會|基金會|公司|管委會)|任何(?:信用合作社|合作社)|股東|社股|社員大會/.test(t))return null;
 const org=/協會|社會團體/.test(t)&&!/不是(?:一般)?(?:協會|社會團體)/.test(t);
 const chair=/理事長|會長|交接|改選/.test(t);
 const funds=/會費|團體收入|捐款|收款|收會費|收支|存款|入帳|匯入|公款|會款|協會的錢|活動款|協會的經費/.test(t);
 const privateIntent=/借用|借.{0,6}(?:戶頭|帳戶)|個人(?:戶|帳戶|戶頭|名下)|私人(?:戶|帳戶|戶頭|名下)|(?:前任|前理事長|別人|家人|其他(?:組織|團體|公司)|另一(?:個|間|家)(?:組織|團體|公司)).{0,8}(?:名下|自己的戶頭|自己的帳戶|的戶頭|的帳戶)|戶名.{0,8}(?:前任|前理事長|別人|他人|私人|個人|其他團體|別的團體|另一個團體|另一個組織|理事長本人)/.test(t);
 const external=/帳戶不是我們自己的|戶頭不是我們自己的|不是(?:我們|我們協會|本會|協會|團體)(?:自己)?(?:的|名下)|不是用(?:本會|協會|團體)(?:的)?名義|非本會名下|別人名下|外部人名下/.test(t);
 const uncertain=/戶名.{0,6}(?:不確定|不清楚|不明|不知道|還沒查)|(?:還)?(?:不知道|不確定|不清楚).{0,14}(?:戶名|誰名下|誰的|哪一方名下)|別人的還是協會的/.test(t);
 const own=/(?:開戶)?戶名(?:確定)?(?:是|為|寫|載明)?(?:我們|本會|協會|團體)(?:的)?(?:協會|名稱|全名)|(?:本會|協會|團體)(?:自己)?名下|本會團體戶|開在協會名下/.test(t);
 const merelyHolder=/只是(?:前任|前理事長|別人|他人)|帳戶和存摺不是一回事|確認開戶名是本會/.test(t);
 const ownNotPersonal=own&&/(?:不是|並非|非)(?:前任|理事長的?|個人|私人)/.test(t);
 /* 第268輪：單純問「協會的錢可不可以存在個人戶頭」是財務存放規定（財務處理辦法§16），不是改選換印；交給 round-fixes 的直接答案 */
 if(/(可以|能不能|可不可以|行不行|可否|能|嗎)/.test(t)&&/(協會|社團|本會|團體)(的)?(錢|款|款項|會費|經費|收入|存款)/.test(t)&&!/(改選|交接|前任|前理事長|卸任|印鑑|印章|換印|更印|變更|已經|已將|現在|目前|被|不交|拒絕|遺失|掛失|戶名|團體戶|新任)/.test(t))return null;
 if(!org&&!chair)return null;
 if(!(chair||funds||/印鑑|印章|提領|提款/.test(t)))return null;
 if(own&&merelyHolder){
  return {direct:true,category:'人民團體財務與改選',questionState:{focus:'compound'},title:'戶名是本會：保管存摺的人不是開戶人',
   summary:'存摺由前任保管，不會讓團體戶變成私人戶。由現任有權人向原開戶單位查明代表權及應異動的留存印鑑；不表示每顆章要重刻。',
   steps:[['確認交接，再更換必要資料','核對開戶戶名、交接清冊、存摺與銀行留存的印鑑資料。依原開戶單位要求提供改選及代表權證明；不要用舊任印鑑代辦。若存摺或印鑑未交、疑有異常交易，請有權人先聯繫原開戶單位確認安全措施，不必等到改印辦完。'],...(org?[['提款不是新理事長一人簽章','一般協會依社會團體財務處理辦法第17條，負責人、秘書長或總幹事及財務人員三類共同用印；金融機構印鑑卡與團體圖記是兩件事。']]:[['依團體類型核對提款規則','若還要問取款或交接程序，請只說明團體類型；不需提供姓名、印鑑、帳號。銀行留存印鑑與團體圖記是兩件事。']])],
   refs:org?[law('社會團體財務處理辦法','D0050097',17),law('人民團體會務輔導辦法','D0020094',18)]:[]};
 }
 if(ownNotPersonal||(!external&&!privateIntent&&!uncertain))return null;
 const finance=n=>law('社會團體財務處理辦法','D0050097',n);
 if(uncertain||!privateIntent){
  const prefix=org?'我們是協會，':'我們剛改選理事長，';
  const tagged=/先核戶名的處理/.test(t);
  return {direct:true,category:'帳戶戶名與印鑑分流',questionState:{focus:'compound'},
   title:'先查開戶戶名，不是換理事長就能換印鑑',
   summary:'先不要更換印鑑、提款或用原有印鑑代辦。換理事長不會取得他人帳戶的處分權；請區分是存摺在前任手上，還是開戶戶名真的不是本團體。',
   steps:[['只需辨別戶名類別','由團體現任有權的人，從開戶文件、存摺戶名或向原開戶機構核對。請勿在這裡輸入姓名、銀行帳號、印鑑、證件或網銀資料。'],['如這筆是一般協會收入','若戶名是個人或其他組織，暫停用該戶再收團體款，留存收支憑證、交由團體查帳；不要把換印鑑當成接回款項的方式。']],
   refs:org?[finance(16),finance(17)]:[],...(tagged?{}:{choiceHeading:'只選戶名類別，不需輸入個資',choices:[
    {label:'本會團體戶，存摺在前任手上',question:prefix+'確認開戶名是本會，帳戶是本會團體戶，只是前任手上有存摺，印鑑需要全換嗎？'},
    {label:'戶名是個人或其他組織',question:prefix+'前理事長個人帳戶或別的團體名下，原用來收款，新任可以改印鑑嗎？'},
    {label:'戶名還不清楚',question:prefix+'帳戶的戶名不確定，先核戶名的處理怎麼做？'}
   ]})};
 }
 return {direct:true,category:'帳戶戶名與印鑑分流',questionState:{focus:'compound'},
  title:'個人或其他組織名下的帳戶，不能當作協會團體戶更印',
  summary:'不可以用改選或交接文件，要求把他人帳戶的印鑑直接換成新理事長的，也不要自行提款、轉帳或用舊印鑑。'+(org?'協會會費及其他收入不能再匯入私人戶頭或其他組織名下的帳戶。':'如果您處理的是一般協會的收入，不能繼續用該個人或其他組織帳戶收存；其他種類團體的財務規定須另核。'),
  steps:[
   ['先停用該戶收取新的團體款','一般社會團體依社會團體財務處理辦法第16條，財務收入應存入規定的金融機構，不得存放於其他公私企業或個人；以銀行或郵局開戶，不代表可以借用私人戶頭。用團體自己名義的帳戶承接後續收入，未有適當帳戶前不要再以個人戶代收。'],
   ['舊款先對帳，不能直接改章取回','保留收款、轉帳及會計憑證，列出團體金額及私人往來的區別，由團體有權人會同財務人員、監事核對並留下交接紀錄。請原開戶機構確認合法可行的處理方式；款項歸屬不清、戶名人不配合或疑有異常交易，先洽主管機關或法律協助，不自行處分。'],
   ['本會團體戶才走代表人及印鑑異動','另有本會名下團體戶時，對該戶向原開戶機構確認應變更的代表人及留存印鑑；換理事長不代表要重刻每顆印章。一般協會提用本會存款仍依第17條由負責人、秘書長或總幹事及財務人員共同蓋章；此規定不是取用第三人帳戶的授權。']
  ],refs:[finance(16),finance(17)],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function rolesBeforeFiling(t){
 if(!/協會|社會團體/.test(t)||!/新(?:任|當選)理事長|新負責人|改選|換(?:了)?理事長/.test(t)||!/新開|另開|重新開|開.{0,7}(?:帳戶|戶頭)|開戶|(?:銀行|郵局|農會|漁會|金融機構).{0,8}(?:換|變更|更換|改)(?:負責人|代表人)|(?:換|變更|更換|改)(?:負責人|代表人).{0,6}(?:銀行|郵局|帳戶|戶頭)/.test(t)||!/還沒|未報|尚未|來不及|沒報|等.{0,6}(?:備查|核備)|報完前|(?:核備|備查)前|沒.{0,10}(?:核備|備查)/.test(t)||!/縣府|縣政府|主管機關|核備|備查/.test(t))return null;
 if(/借用|個人戶|私人戶|持有舊章|沒交接|拒絕交接|遺失|掛失|止付|被領|舊任代|使用舊印|合作社|信合社|公會|工會|基金會|農會|漁會|公司|管委會|任期.{0,4}屆滿/.test(t))return null;
 const postal=/郵局|中華郵政|郵政存簿/.test(t);
 const changeOnly=!/新開|另開|重新開|開.{0,7}(?:帳戶|戶頭)|開戶/.test(t);
 const old=changeOnly||/舊戶|舊帳戶|原戶|原帳戶|原本的戶頭|沿用|印鑑|更印|原銀行/.test(t);
 const refs=[law('人民團體法','D0050091',54),law('社會團體財務處理辦法','D0050097',16),law('社會團體財務處理辦法','D0050097',17),law('人民團體會務輔導辦法','D0020094',18),...(postal?[{title:'中華郵政儲匯問題集：團體戶及非法人非營利團體',source:'https://www.post.gov.tw/post/internet/B_saving/index.jsp?ID=3010105'},{title:'中華郵政115年8月用郵手冊：存簿儲金與團體戶文件',source:'https://www.post.gov.tw/post/download/%E7%94%A8%E9%83%B5%E6%89%8B%E5%86%8A%281150813%E7%89%88%29.pdf'}]:[])];
 return {direct:true,category:'人民團體財務｜改選與開戶',title:changeOnly?'還沒核備能不能先到銀行換負責人：要看原開戶機構接受哪種代表權證明':'新任理事長能否先開戶，要看代表權證明'+(old?'；舊戶另辦印鑑異動':''),
   summary:(changeOnly?'可以先問原開戶的機構，但還沒完成縣府核備，不能保證能先變更負責人。':'可以先問擬開戶的機構，但還沒完成縣府核備，不能保證能先開戶。')+'先確認機構接受哪一份有效的代表權證明；依規定報縣府核備，不能用開戶取代。'+(old?'若沿用原團體戶，走負責人及留存印鑑異動，不是一定重開或重刻圖記。':''),
   steps:[...(changeOnly?[]:[['新開團體戶：先確認機構收件條件','核對章程、改選紀錄、當選或就任證明及團體立案文件，向擬開戶金融機構確認是否接受先送件或須等主管機關核備文件；如該機構要求核備函，等取得再辦，不要借用私人戶。'+(postal?'郵局會區分非營利法人及未具法人資格的團體；依其團體戶規定備妥立案、統編、團體印鑑及所需聲明。郵局的非法人團體戶可併列負責人與團體名稱，不是用一般私人戶代收；詳情向受理局確認。':'另問統編證明、團體印鑑、到場人及身分證明文件；各機構資料清單不一定相同。')+'不要把證件、印鑑或帳戶資料貼在這裡。']]),
   ...(old?[['沿用原戶：先確認帳戶類型、改負責人及必要的印鑑','請原開戶機構查原留存資料、需異動的印鑑和出席人，按帳戶類型處理；舊印鑑是否須繳回，以機構說明為準。換代表人不代表團體圖記要重刻，也不代表新任可一人提款。一般協會提用存款仍須依第17條由負責人、秘書長或總幹事及財務人員共同蓋章。']]:[]),
   ['縣府核備與團體交接照常辦','依人民團體法第54條，選任職員簡歷冊或負責人名冊異動後30日內報主管機關核備。整屆改選依會務輔導辦法第18條列冊交接，含團體圖記。30日是報核備期限，不是金融機構必須受理新開戶的期限。']],
  refs,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function officerWithdrawal(t){
 if(t.length>185||!/協會|社會團體/.test(t)||/不是(?:一般)?(?:協會|社會團體)|合作社|信合社|公會|工會|農會|漁會|郵局|公司|基金會|私人戶|個人戶|解散|清算|遺失|掛失|止付|代領公文|拒絕交接|不交接|欠薪|印花稅/.test(t))return null;
 if(!/領.{0,7}(?:錢|款|經費)|提款|提領|提用存款|動支|付款/.test(t)||!/印章|印鑑|預留章|留存章|留印|舊章|蓋章|用印|拿章/.test(t))return null;
 const ordinary=/(?:出納|財務人員|會計|經辦人)/.test(t)&&/拿章|手[上中]|章.{0,6}(?:在|拿)|一個人|自己|單獨|代領/.test(t);
 if(!ordinary||/前任|舊任|卸任|前理事長|改選|異動|換負責人|法律責任|疑似盜領|爭議款|換銀行/.test(t))return null;
 const refs=[law('社會團體財務處理辦法','D0050097',17),law('民法','B0000001',103)];
 const steps=[
  ['提款要符合共同用印；送件經辦人不等於授權人','社會團體財務處理辦法第17條要求團體負責人、秘書長或總幹事，以及財務人員共同在領款憑證蓋章。出納不能只因保管印章，就代替其他角色批准提款或自行用他人的印。三方用印完後，誰能帶憑證到銀行經辦、是否另須委託書及身分文件，請向原開戶單位確認。'],
  ['若是活動費，先留好核支及付款資料','確認是本會帳戶、這筆活動費已按內部程序核准，再依帳戶約定辦理。不要把帳號、身分證件、存摺或印章照片貼到小屏。']
 ];
 return {direct:true,title:'出納拿著章，不能單獨領協會的錢',category:'人民團體財務｜提款與用印',summary:'不能只憑手上的章領款。先確認協會核支、領款憑證共同用印，再問開戶銀行是否需另帶授權書。',steps,refs,questionState:{focus:'compound'}};
}
// Registered specimens and authorization on a withdrawal voucher are different.
function limitedBankSeal(q){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>170||!/銀行|金融機構/.test(t)||!/留印|印鑑|印章|留.{0,8}(?:一個章|一顆章|一枚章)|蓋章|用印/.test(t)||!/理事長|團體負責人/.test(t))return null;
 if(/前任|原任|卸任|新任|改選|換銀行|遺失|掛失|止付|個人(?:戶頭|帳戶|名下)|私人戶|變更圖記|合作社|信合社|工會|農會|漁會|基金會|管委會|董事會|股東|印花稅|借款|抵押|志工|另問|誰保管/.test(t))return null;
 if(!/(?:只|單獨|自己|一個人|一人|唯一).{0,18}(?:留|用|章|提領|提款|領錢)|(?:只|單獨|自己|一個人|一人|唯一).{0,18}(?:理事長|團體負責人)|(?:理事長|團體負責人).{0,12}(?:只蓋|一個人的章|一顆章|一枚章|自己領|的章就好)/.test(t))return null;
 if(/(?:不要|已經沒有|不是要)單獨(?:提領|提款)|不是(?:僅|只)(?:留|蓋|用)/.test(t))return null;
 const guild=/商業同業公會|工業同業公會|縣(?:市)?商業會|工商團體/.test(t);
 const society=/(?:一般)?協會|社會團體/.test(t);
 if((guild&&society)||(!guild&&/公會|商業會/.test(t)))return null;
 const source=guild?law('工商團體財務處理辦法','D0050106',26):law('社會團體財務處理辦法','D0050097',17);
 const pref=guild?'以題述工商團體來說，':society?'以一般協會來說，':'如果是一般協會，';
 return {direct:true,guarded:true,category:'團體財務｜銀行印鑑與提款',title:'銀行留印與提款憑證分開看',
 summary:pref+'不能只憑理事長一人的印章提用團體存款。依'+source.title+'，領款憑證須由團體負責人、秘書長或總幹事、財務人員共同蓋章。至於銀行的印鑑卡留幾枚、需不需要團體印鑑，該條未規定統一格式，請向原開戶銀行確認，不能用銀行留印方式取代共同用印。'+(!guild&&!society?'若不是一般協會，請補充是哪類團體。':''),
 steps:[['把本會的用印規則跟銀行留存資料一起核對','請團體有權人確認現行章程、帳戶約定、哪些人須共同核章及經辦人要帶的文件；不要把帳號、印鑑卡、存摺或證件貼到小屏。']],
 refs:[source],questionState:{focus:'bank-specimen-not-withdrawal-approval'}};
}
function associationAccountSeal(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(t.length<=190){const ownership=accountOwnership(t);if(ownership)return ownership;}
 if(t.length<=220){const pending=rolesBeforeFiling(t);if(pending)return pending;}
 const withdrawal=officerWithdrawal(t);if(withdrawal)return withdrawal;
 if(t.length>185||!/協會|社會團體/.test(t)||/不是(?:協會|社會團體)|(?:是|我們|本)(?:一間|一家)?(?:合作社|信合社|公會|農會|漁會|工會|基金會)|(?:農會|漁會)(?:自己|本身)的?理事長/.test(t))return null;
 const protection=postalAccountProtection(t);
 if(protection)return protection;
 const institution=/農會|漁會|郵局|信合社|信用合作社|金融機構|銀行/;
 const account=/帳戶|帳號|戶頭|團體戶|存摺|存款|開戶|留存|印鑑卡/;
 const seal=/印鑑|用印|印章|大小章|蓋章|圖記|印信/;
 const change=/換|變更|異動|更替|重新留|改選|交接|新任|接任|辭職|補選/;
 const actor=/理事長|負責人|代表人|總幹事|秘書長|財務人員|會計|出納/;
 if(!institution.test(t)||!seal.test(t)||!change.test(t)||(!account.test(t)&&!actor.test(t)))return null;
 if(/遺失|遺落|被偷|不見|拒絕交接|不交接|不簽|代簽|欠薪|解散|清算|換名稱|改名|改地址|改會址|社股|社員代表|農保/.test(t))return null;
 const farm=/農會|漁會/.test(t), post=/郵局/.test(t), credit=/信合社|信用合作社/.test(t);
 const target=farm?(/農會/.test(t)&&/漁會/.test(t)?'原開戶的農會或漁會信用部':/農會/.test(t)?'原開戶農會信用部':'原開戶漁會信用部'):post?'原開戶郵局':credit?'原開戶信用合作社':/銀行/.test(t)?'往來銀行的原開戶單位':'原開戶金融機構';
 const two=/圖記|印信|縣府|縣政府|主管機關/.test(t);
 const unchanged=/總幹事不變|總幹事沒換|總幹事沒有換|秘書長不變|原班人馬|其他人不變|只有理事長|只換理事長/.test(t);
 const finance=n=>law('社會團體財務處理辦法','D0050097',n);
 const refs=[finance(16),finance(17),law('人民團體會務輔導辦法','D0020094',18),law('人民團體法','D0050091',10),...(two?[law('人民團體法','D0050091',54)]:[]),...(farm?[{title:'農會信用部辦理印鑑變更示例（五結鄉農會，非各農會統一文件）',source:'https://wjfarm.org.tw/%E8%BE%B2%E6%9C%83%E6%9C%8D%E5%8B%99/%E4%BF%A1%E7%94%A8%E9%83%A8/'},{title:'農業金融署：查詢原開戶農漁會信用部',source:'https://www.afna.gov.tw/list.php?theme=credit_department'}]:[])];
 return {direct:true,category:'人民團體財務與改選',questionState:{focus:'compound'},
 title:'協會改選：帳戶留存印鑑和團體圖記分開處理',
 summary:'請向'+target+'辦理帳戶代表人及需要異動的留存印鑑。'+(unchanged?'即使總幹事等其他用印人不變，也不代表只帶新理事長的章就能辦完，更不代表其餘印鑑都要重刻。':'要換哪一顆章、是否需重新留存其他印鑑，依原留存資料及開戶單位的規定。')+'團體圖記本身不會因理事長換人就一定要重刻。',
 steps:[
  ['先確認開戶單位留存資料','社會團體財務處理辦法第16條允許在銀行、農會、漁會、信用合作社或郵局存款。請問'+target+'：要改哪些代表人資料及印鑑、舊印鑑是否要帶、是否要其他用印人到場或重簽印鑑卡，以及改選備查函、當選證明、會議紀錄、立案證書、存摺及身分證件等該帶哪些。這是行前核對清單，不是每一家都要同一組文件。不要把證件或帳戶資料貼到聊天框。'],
  ['變更一人，不代表提款只要一人用印','依社會團體財務處理辦法第17條，提用存款時由團體負責人、秘書長或總幹事，以及財務人員在領款憑證共同蓋章。即使留存印鑑只異動一人，仍應辦好權限交接，不能由新任理事長單獨用印提領。'],
  ['團體圖記另外交接','若為整屆改選，依人民團體會務輔導辦法第18條，立案證書、原有團體圖記等列入交接清冊，新任理事長就任後15日內會同監交人接收。若另重新刻製團體圖記，依法拓印送主管機關備查；金融機構印鑑卡異動不等同重刻圖記。'],
  ...(two?[['縣府和開戶單位各辦什麼','若選任職員簡歷冊或負責人名冊有異動，依人民團體法第54條，應於異動後30日內報主管機關核備。可同時先向原開戶單位問需要什麼；若其要求縣府備查函或證明，再依該機構通知補件。不能一概說所有人都須先重刻圖記才能辦帳戶。']]:[])
 ],refs};
}
function associationGrossReceipt(q,prev){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'')
  .replace(/^(?:不是問|不是|並非)(?:信用合作社自己|信用合作社本身)怎麼收款[，,。；;]/,'');
 const split=t.split(/[，,；;。！？?]|(?:另外|至於|再問)/).filter(Boolean);
 const commerce=/商業同業公會|商業公會|縣(?:市)?商業會/;
 const assocPart=t.match(/(?:一般|普通)?(?:協會|社會團體)(?:(?!商業同業公會|商業公會|縣(?:市)?商業會).){0,60}/)?.[0]||'';
 const compareAssociation=/(?:會費|收入|收款).{0,24}(?:扣|差額)/.test(assocPart);
 const onlyAccounts=assocPart&&commerce.test(t)&&/只(?:想知道|是問|問).{0,10}(?:兩邊|兩個|兩種).{0,8}帳戶.{0,12}(?:信用合作社|信合社)/.test(t)&&/勿(?:回答|談)|不問|不談/.test(t);
 if(t.length<=150&&onlyAccounts&&!/不是.{0,5}(?:協會|公會|商業會)|並非|不適用/.test(t))return {direct:true,guarded:true,category:'協會與商業團體｜收入存放',title:'協會可用本會信合社帳戶；公會存銀行或郵局',summary:'一般協會可用協會名義在信用合作社開的合規帳戶；商業團體收入除週轉金外，應存銀行或中華郵政郵局，不存信用合作社。',steps:[],refs:[law('社會團體財務處理辦法','D0050097',16),law('工商團體財務處理辦法','D0050106',25)]};
 const compareCommerce=split.find(x=>commerce.test(x)&&/(?:收入|會費|收款|存款)/.test(x)&&/信用合作社|信合社/.test(x)&&/能|可|行不行/.test(x));
 if(t.length<=150&&compareAssociation&&compareCommerce&&!/不是.{0,5}(?:協會|公會|商業會)|並非|不適用|週轉金|募款|補助|清算|理事長出缺/.test(t))return {direct:true,guarded:true,category:'協會與商業團體｜收入存放',title:'協會不得扣代墊；商業團體收入存銀行或郵局',summary:'一般協會不能從會費先扣代墊，只存差額；收入要全額入帳，代墊另憑證報支。商業團體財務收入除週轉金外，應存銀行或中華郵政郵局，不存信用合作社。',steps:[],refs:[law('社會團體財務處理辦法','D0050097',16),law('工商團體財務處理辦法','D0050106',25)]};
 const explicitCoopAccount=/(?:不是|並非)(?:商業同業公會|商業公會|縣商業會)[，,、；;]?(?:是)?(?:普通|一般)合作社.{0,25}(?:用|放|存).{0,6}(?:信用合作社|信合社).{0,5}帳戶/.test(t);
 if(t.length<=150&&compareAssociation&&explicitCoopAccount&&!/募款|補助|清算/.test(t))return {direct:true,guarded:true,category:'協會與普通合作社｜分別核對',title:'協會的會費不能先扣；合作社帳戶另核',summary:'一般協會不能從會費先扣代墊，只存差額；全額入帳後，代墊款另憑證報支。另一個團體既是普通合作社，不套商業公會的銀行或郵局限制；我還不能確認其信合社帳戶是否合規，請先核對該社適用規定、章程及以合作社名義開戶的資格。',steps:[],refs:[law('社會團體財務處理辦法','D0050097',16)]};
 if(!t||t.length>190||/商業會|公會|工會|補助|清算|募款|另.{0,8}團體|沒有說團體|沒說團體/.test(t))return null;
 const credit=/信用合作社|信合社/.test(t), association=/協會|社會團體/.test(t)&&!/(?:不是|並非)(?:一般|普通)?協會|合作社自己的|信合社自身/.test(t);
 const bank=/(?:存|放|放進|用).{0,5}銀行(?:的)?(?:本會|團體|協會)?(?:帳戶|戶頭)|銀行的(?:團體|協會)帳戶/.test(t);
 const askedOnlyAccount=association&&credit&&/只問.{0,8}帳戶/.test(t)&&/不(?:扣|再問).{0,8}(?:支出|代墊|費用)/.test(t);
 const narrowFollow=prev?.accountType&&/^(?:更正|我只問)[：:,，]?/.test(t)&&/只問.{0,8}帳戶/.test(t)&&/不再問.{0,5}(?:扣|抵|代墊)/.test(t)&&!/(?:普通|一般)合作社|公會|商業會/.test(t);
 const ordinaryCoopOnly=/(?:普通|一般)合作社.{0,12}(?:存款|收入|帳戶).{0,20}(?:信用合作社|信合社)/.test(t)&&!/(?:不是|並非)(?:普通|一般)合作社|(?:一般|普通)協會|公會|商業會/.test(t);
 if(ordinaryCoopOnly)return {direct:true,guarded:true,category:'普通合作社｜帳戶查證',title:'普通合作社的帳戶不能直接套協會規定',summary:'這題是普通合作社自己的帳戶，不能用一般協會的存款規定來判斷。我還不能確認這個信合社帳戶是否合規；請核對你們合作社適用的規定、章程及以本社名義開戶資格。',steps:[],refs:[]};
 if(narrowFollow||askedOnlyAccount){
  const institution='信用合作社|信合社|銀行|郵局|中華郵政|農會|漁會';
  const corrected=t.match(new RegExp('(?:不是|並非)(?:'+institution+')(?:的?(?:團體|協會|本會)?(?:帳戶|戶頭))?[，,、；;]?(?:而是|是)([^，,。；;！？?]+)'));
  const confirmed=corrected?.[1].match(new RegExp('^(?:用|存到|改用|改成)?('+institution+')'))?.[1];
  const explicitKind=confirmed?(/信合社|信用合作社/.test(confirmed)?'credit':/銀行/.test(confirmed)?'bank':/郵局|中華郵政/.test(confirmed)?'post':confirmed==='農會'?'farm':'fish'):'unspecified';
  const kind=corrected?explicitKind:askedOnlyAccount||credit?'credit':bank?'bank':prev?.accountType;
  const accountName={credit:'信用合作社',bank:'銀行',post:'郵局',farm:'農會',fish:'漁會'}[kind];
  const text=accountName?(kind==='bank'?'可以用協會名義開立的銀行帳戶存放協會收入；不要用任何人的私人戶。':'可以用協會名義在'+accountName+'開立的帳戶存放協會收入；不要用任何人的私人戶。'):'一般協會可用本會名義在銀行、農會、漁會、信用合作社或中華郵政開立的合規帳戶。您指的是哪一種帳戶？';
  return {direct:true,guarded:true,category:'一般協會｜團體帳戶',title:'以協會名義使用合規的團體帳戶',summary:text,steps:[],refs:[law('社會團體財務處理辦法','D0050097',16)],grossReceiptContext:{accountType:kind||'unspecified'}};
 }
 const grossOnly=/(?:全額|全部|整筆)(?:先|都)?(?:入帳|存)|不(?:扣抵|再扣|從收入扣|互抵)|沒有直接扣抵/.test(t);
 const offset=/扣(?:掉|除)?[^。；;]{0,12}(?:代墊|支出)|(?:支出|費用|代買款).{0,3}扣掉|抵掉代墊|坐抵|從裡面拿.{0,18}剩|(?:先扣掉|直接扣掉).{0,14}(?:只存|只記|再存)|只(?:存|記|寫)(?:剩下|差額|兩千五|2500)/.test(t);
 const income=/會費|團體收入|收到的錢|收了[零一二兩三四五六七八九十百千萬0-9]+|收(?:到的?)?[零一二兩三四五六七八九十百千萬0-9]+(?:元|塊)?(?:之後|先|元|塊|[，,])/.test(t);
 const expense=/代墊|核銷|印刷|印東西|支出|憑證|墊.{0,10}(?:印|費)/.test(t);
 const typeUnclear=/(?:團體|組織).{0,7}(?:不清楚|不知道|沒說|不確定)|(?:不清楚|不知道|沒說|不確定).{0,8}(?:團體|組織)/.test(t);
 if(!association&&typeUnclear&&income&&offset)return {direct:true,guarded:true,category:'團體帳務｜先確認類型',title:'先確認是哪一種團體',summary:'如果是一般協會，收到的會費要全額入帳，代墊款另憑證報支，不能只存差額。您是哪一類團體：一般協會、商業團體，還是合作社？',steps:[],refs:[law('社會團體財務處理辦法','D0050097',16)]};
 if(!association||!income||(!offset&&!(grossOnly&&credit&&expense))||/信用合作社(?:不是|不適用)|會費{0,1}抵(?:扣|減)稅/.test(t))return null;
 const askCompare=grossOnly&&offset&&/(?:但|可是|還是).{0,20}(?:扣|差額)/.test(t)&&/(?:哪一種|哪個|怎麼做).{0,12}(?:全數|全額|互抵|入帳)/.test(t);
 if(askCompare)return {direct:true,guarded:true,category:'一般協會｜會費收存',title:'全額存入是先存實收，不是先扣差額',summary:'先把協會收到的會費全額入帳並存入合規團體帳戶，代墊款再另憑證報支。先扣代墊再存差額，不算全額存入。',steps:[],refs:[law('社會團體財務處理辦法','D0050097',16),law('社會團體財務處理辦法','D0050097',17)]};
 if(grossOnly&&offset&&!/沒有直接扣抵|不從收入扣|不再扣/.test(t))return null;
 const account=credit?'協會名義的信用合作社帳戶可以用。':'收入請存到協會自己的合規帳戶。';
 return {direct:true,guarded:true,category:'一般協會｜會費收存',title:grossOnly?'收入全額入帳，費用另行報支':'先不扣代墊，收到的會費要全額入帳',
 summary:grossOnly?'可以按所述全額入帳，代墊或印刷費另憑證核銷。'+account:'不可以先扣代墊款再把差額存入。'+account+'會費要按實收全額入帳，以隨收隨存為原則。',
 steps:[['收入與報支各自記帳','收到會費開立正式收據並留存根；代墊款依團體程序檢附憑證另行報支，不用收入直接抵銷。'],['提用存款另有程序','領款憑證由團體負責人、秘書長或總幹事、財務人員共同蓋章，不用任何私人戶過帳。']],refs:[law('社會團體財務處理辦法','D0050097',16),law('社會團體財務處理辦法','D0050097',17)],grossReceiptContext:{accountType:credit?'credit':bank?'bank':'unspecified'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={limitedBankSeal,associationAccountSeal,associationGrossReceipt};return;}
root.verifiedLimitedBankSeal=limitedBankSeal;root.verifiedAssociationAccountSeal=associationAccountSeal;root.verifiedAssociationGrossReceipt=associationGrossReceipt;
})(typeof window!=='undefined'?window:globalThis);

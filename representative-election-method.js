(function(root){
'use strict';
const electionLaw='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093';
const coopElection='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022';
const mail=/郵寄|通訊|寄票|票寄回|寄回選票|寄(?:送|出)?(?:紙本)?選票|電子投票|線上投票|網路.{0,5}(?:選|投票)|遠距投票|手機投票/;
const voting=/選舉|票選|投票|開票|辦選|(?:選|改選|補選).{0,9}(?:代表|理監事|理事|監事)|選票|選務/;
function route(q,prior){
 let t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>520)return null;
 const reset=/^(?:換題|改問|另問|新題|換一題)[,，:：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 const k=t.replace(/(?:不是|並非|非|不問)(?:一般|普通)?(?:信用合作社|信合社|合作社|協會|一般社團|社會團體)(?=$|[。，,；;：:]|而是)/g,'').replace(/(?:不是|並非|不問)(?:要)?(?:改)?選(?:理監事|理事|監事)(?=$|[。，,；;：:]|而是)/g,'').replace(/(?:不是|並非)(?:要)?由會員代表(?:改)?選(?:理監事|理事|監事)(?=$|[。，,；;：:]|而是)/g,'');
 if(/信用合作社|保險合作社|信合社|儲蓄互助社|商業團體|工業團體|公會|工會|農會|漁會|行政區合併|公職選舉|管委會/.test(k))return null;
 const isCoop=/合作社/.test(k), isAssoc=/協會|社會團體|人民團體/.test(k);
 if(isCoop&&isAssoc)return null;
 const safeFollow=prior?.kind==='assoc'&&!isCoop&&/^(?:補充|更正|那|所以|如果)/.test(k)&&/紙本|郵寄|通訊|分區|代填|代寫|開票|何時報/.test(k)&&!/改選理監事|改選理事|選監事|年會預算|補助|租約/.test(k);
 const assocRep=/分區(?:會員)?代表|分區.{0,9}會員代表|(?:選出|選舉|選|改選|票選|補選)(?:(?:本屆|下屆|各區|分區|各分區|新的))*會員代表/.test(k)&&(/分區|比例|定點|定時|分類/.test(k)||!/(?:會員代表大會|由會員代表|會員代表能).{0,12}(?:選|改選)(?:理監事|理事|監事)/.test(k));
 if((isAssoc&&assocRep&&voting.test(k)&&mail.test(k))||safeFollow){
  const past=/已(?:經)?寄|寄給|還沒開票|先開票|收到票|已收票/.test(k);
  const two=/兩(?:地|區)|兩個分區|重複|雙重|退會|比例|代填|代寫/.test(k);
  return {direct:true,category:'一般協會｜分區會員代表選舉',title:'一般協會分區會員代表不能用郵寄選票選出',summary:'如果您指的是由會員分區選出「會員代表」，內政部說明應採集會或定點定時方式，不能採通訊選舉；即使章程寫了郵寄，也不能照理監事的通訊規則辦。由會員單位推派代表，是另一種情況。',
   steps:[['先確認會員數、比例和選舉辦法','人民團體法第28條及選舉罷免辦法第24條：會員（代表）超過300人時，依法按地區或會員類別人數比例選出代表；不是每區一律同額。分區、名額與代表選舉辦法由理事會依規辦理，報主管機關後實施。不要直接套理監事通訊選舉第23條的開票前45日及寄票前30日。'],
   ...(two?[['名冊資格和他人代填請分開查','先核退會何時生效、同一會員資格是否重複列入兩地，以及本次選舉適用的名冊。第18條是同一人確實具有兩種以上合法會員或代表資格，不是名單上出現兩次就有兩票。親友代填不是合法投票；書面委託出席另依第7條的適用條件，不能以郵寄代填代替。']]:[]),
   ...(past?[['已寄出或收回票，不逕宣布','先保留原選務辦法、通知、資格名冊、寄送或收件及異議紀錄。不要直接照這批郵寄票開票宣布或任意銷毀；向原主管機關確認如何依法改正或重辦，不能未查就宣告整個結果有效或無效。']]:[]),
   ['選前報備與選後紀錄分開','先報代表選舉辦法、分區與名額等依法應報事項。選後留選務紀錄與必要當選資料；選後要另送什麼，由原立案機關按程序核對，不把完整聯絡名冊上網。']],
   refs:[{title:'內政部台內團字第1080067191號函',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256753'},{title:'人民團體選舉罷免辦法第5、7、8、18、23至26條',source:electionLaw},{title:'人民團體法第28條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=28'}],questionState:{focus:'compound'},repElectionMethodContext:{kind:'assoc'}};
 }
 const explicitCoop=/選(?:舉|出)?(?:本屆|下屆|分組)?社員代表|社員代表(?:的)?(?:選舉|改選|罷免)|選票.{0,8}選社員代表|分組選代表/.test(k);
 const implicitCoop=!explicitCoop&&/章程.{0,12}分組|分組.{0,12}章程/.test(k)&&/社員/.test(k)&&/電子投票|線上投票|網路.{0,5}投票|手機投票/.test(k)&&!/財報|決算|預算|合併案|修章案|解散案|一般議案/.test(k);
 if(isCoop&&(explicitCoop||implicitCoop||/社員代表/.test(k)&&!/社員代表大會/.test(k))&&voting.test(k)&&mail.test(k)&&!/理監事選舉|選理事|選監事|改選理監事/.test(k)){
  const m=k.match(/(?:(?<!準)社員(?:人數|數)?(?:為|是|有|正好|剛好)?)(\d{1,5})(?!\d)|(?:^|[^\d])(\d{1,5})(?:名|位|個|人)?(?:正式|合格)?社員/);
  const n=m?Number(m[1]??m[2]):null;
  const uncertain=n===null?'若尚不知道社員數，請先核法定社員名冊；不要把準社員當有效社員。':n<=200?'目前'+n+'名社員，未達「超過200名」，不能走第4條分組選社員代表。':'目前'+n+'名社員，已達人數條件，但還要符合章程或主管機關核准，不能立刻辦。';
  return {direct:true,category:'普通合作社｜社員代表投票',title:'普通合作社選社員代表：分組資格與電子投票要分開確認',summary:'這是普通合作社，不是信用合作社。'+(implicitCoop?'先確認這次投票是選社員代表、選理監事，還是表決一般議案。若是選社員代表，':'')+uncertain,
  steps:[['分組選代表不是只看會議決議','依合作社選舉罷免辦法第4條，超過200名社員後，依章程分組；章程沒有規定須先經主管機關核准。代表名額原則10%，最低51名、最高199名。準社員依合作社法第11條沒有選舉權。'],
   ['網路或郵寄不能在現場臨時改','依選罷辦法第3條，普通合作社的社員代表選舉，採非會議方式須理事會決議並報主管機關備查；通訊或電子投票還須章程明訂，選務辦法由理事會提社員（代表）大會通過，報主管機關備查後再執行。理監事選舉不能直接套這項例外；一般議案也要分開核對。先說明投票、無障礙協助和異議，不因有人不會使用手機臨時混投。'],
   ['公告、選務與資料分開','按第18條核對改期後的通知、公告與備查，不能直接沿用原公告。依法公告的候選人不得兼任選務（含監票）；非會議、通訊或電子的社員代表選舉不得委託。妥存原始及更正紀錄並控管權限，不把可識別電磁資料交群組下載。']],
  refs:[{title:'合作社選舉罷免辦法第3、4、18、20、23條',source:coopElection},{title:'合作社法第11條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=11'}],questionState:{focus:'compound'},repElectionMethodContext:{kind:'coop'}};
 }
 return null;
}
root.verifiedRepresentativeElectionMethod=route;
if(typeof module==='object'&&module.exports)module.exports={route};
})(typeof window==='object'?window:{});

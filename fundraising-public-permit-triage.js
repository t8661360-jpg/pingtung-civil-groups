(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const sources=[ref('公益勸募條例第2、5–8、13、15–16、18–20、22條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050138'),ref('衛福部：純網路與跨縣市勸募的申請窗口','https://www.mohw.gov.tw/cp-2704-58848-1.html'),ref('政府服務：查詢核准的公益勸募活動','https://www.gov.tw/News_Content_2_375010')];
const nonPublic=ref('衛福部：非公益目的與公益勸募的適用區別','https://www.mohw.gov.tw/cp-3567-37821-1.html');
const accounting=ref('社會團體財務處理辦法第16、17條：團體收支','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097');
const rules=ref('公益勸募條例施行細則：公開徵信','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050146');
const cfg={direct:true,category:'公益勸募｜先核許可與款項',questionState:{focus:'cross-public-raise-permit'},refs:sources,publicRaiseContext:true};
const where=['先查許可，不用猜捐贈人所在地','查官方勸募系統上的團體、許可文號、有效期間、活動方式、範圍和用途。單一縣市的實體活動洽活動地；僅有網路、媒體等宣傳，洽團體會址地；跨縣市辦理勸募活動按第7條洽衛福部。外縣市有人來捐，不表示團體已跨縣市辦活動。'];
const lawful=['公益勸募的公益目的和主體要成立','為不特定多數人公益而對外募集財物，要用法定主體並先辦許可。一般協會沒有公益性社團法人身分，不能用自己名義發起本條例下的公益勸募。縣府立案、統編及公開募集許可是不同資料。'];
const returnStep=['已收款或物品，先保全，再核是否依法返還','保存原公開頁面、款項、日期、實物和付款渠道，避免再轉付。確有第22條情形，例如未經許可的公益勸募，依法返還捐贈人；難以返還，報主管機關認定並依法繳交，不自行匯給其他團體。若活動不適用本條例或是合法捐贈的一般退費，請原受理窗口核實，勿自行套同一程序。'];
const ledger=['不要混用私人帳、票款或捐贈名冊','公開公益勸募依法用捐款專戶，依收款證明核對受款人，不能把私人QR碼當專戶。售票按實際對價處理，與自願捐款分開；現金、物資另留紀錄。個別姓名依適用的公開徵信規則處理，不貼帳號、證號或有個資的原始清冊。'];
const family=['只指名一戶，不當成已核准的公益方案','公益指不特定多數人的利益。僅幫特定家庭，不得逕稱為可申請的公益勸募；目的、受助資格與其他規定要分開確認。可先洽所在地社會救助窗口，詢問合法急難轉介。'];
function route(question,previous){
 const raw=String(question||'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>950||/^(?:換題|換一題|換個問題|另問|新題)/.test(s))return null;
 const pick=s.match(/[;；]櫃檯公開勸募確認:(passive|posted|approved)$/)?.[1];
 const t=s.replace(/[;；]櫃檯公開勸募確認:[a-z]+$/,'');
 if(/政治獻金|競選經費|宗教活動經費/.test(t))return null;
 const negPublic=/不是向大眾|並非公開募|沒有(?:對外|招募)|尚未對外|沒(?:有)?發起任何勸募/.test(t);
 const negPosted=/(?:還|尚|根本|目前)?沒(?:有)?(?:貼|公開|發|發出|上架)(?:過)?|連結還沒貼|還沒(?:向|對)外募/.test(t);
 const passive=/自己.{0,4}(?:送|捐)|主動.{0,5}(?:捐|送|贈)|被動(?:接受|收捐)|沒有招募/.test(t);
 const publicAct=/貼.{0,7}(?:QR|二維碼|收款碼|捐款連結)|公開(?:募|邀|捐款連結|收款)|對外(?:募|勸募|募集)|請大家捐|招募捐款|勸募|募資|募捐|募款/i.test(t);
 const priv=/私人(?:QR|帳|收款碼)|個人(?:帳|收款碼)|私帳/i.test(t);
 const noApproval=/沒(?:有)?(?:辦|申請|拿到|取得|獲得)?(?:公益)?勸募(?:許可)?|未(?:曾)?(?:經|獲|辦|申請|取得)(?:公益)?勸募(?:許可)?|沒辦(?:法院)?法人登記|未辦(?:法院)?法人登記|不確定.{0,10}(?:許可|核准)|不知道.{0,10}(?:許可|核准)|未經許可|沒許可/.test(t);
 const known=/已(?:經)?有(?:公益)?勸募計畫|(?:已|有)(?:獲得|取得|拿到)?(?:公益)?勸募許可|(?:已核准|核准的|只准在).{0,14}(?:募|活動|屏東)|已核准|只准在/.test(t)&&!noApproval;
 const posted=!negPosted&&/已(?:經|有)?.{0,9}(?:貼|公開|上架|收了|收款)|朋友轉貼網路|進了私人帳|(?:有人|開始).{0,4}(?:匯入|匯款|捐款)|已募到|已收款/.test(t);
 const cross=/跨年|跨縣|外縣|別縣|全台|全臺|網友|線上|純網路/.test(t);
 const publicAid=/急難|災害|救助|弱勢|公益|捐給|受助/.test(t);
 const single=/某戶|一戶|特定(?:的)?(?:一戶|家庭|個人)|指定(?:某|這|一)戶/.test(t);
 const material=/物資|物品|白米|入庫|食品|衣物/.test(t);
 const multi=/退款|已匯|匿名|不公開姓名|跨年|還沒用完|原計畫|剩餘|不同縣市|賣(?:普)?票|扣繳編號/.test(t);
 const follow=previous&&/^(?:更正|其實|補充|那|我們查到)/.test(t)&&/捐|勸募|募款|QR|私人帳/i.test(t);
 const ticketOnly=/只(?:是|有)?(?:在)?售票|只是賣票|只有收活動費/.test(t)&&/沒有對外勸募|沒有(?:公開|對外|另外)募(?:款|捐)|不是公益勸募/.test(t)&&/收據|發票|憑證/.test(t);
 if(ticketOnly&&!pick)return {...cfg,title:'單純售票，活動費不是公益勸募捐款',summary:'若確實只有售票或收活動費，按實際的收費或交易開立相應憑證，不填公益勸募許可文號或改開捐款收據。若另有公開邀捐，那筆另行判斷。',steps:[['保留價目及收款紀錄','把票款和另有的自願捐贈分開記。依團體實際稅務身分和交易型態確認用何種憑證；不要拿捐款收據當作售票證明。']],refs:[accounting]};
 const context=/(?:我們)?協會|社團法人|基金會|團體|公益勸募|勸募(?:計畫|許可)|私人QR/i.test(t);
 if(!pick&&!follow&&!(context&&publicAct&&(noApproval||priv||known&&cross&&multi||single&&publicAid||posted&&multi)||negPublic&&passive&&material&&publicAid))return null;
 if(pick==='passive'||!pick&&passive&&(negPublic||negPosted)&&!posted){
  const store=['照實留入庫與轉交紀錄','物品可照實留品名、數量、日期、來源及入庫、轉交證明；沒有資料不自行補造，不把尚在庫的物品當已送出。需要主張稅務例外或開列價收據時，另核證據與稅務口徑。'];
  return {...cfg,title:'外界主動捐助，與協會公開邀捐不同',summary:'沒有發出邀捐，也沒有發起公開募集，就先按主動捐贈的實際情況處理；不需把它寫成已許可的公開勸募。不得以被動捐贈的名義繼續發文招募。',steps:[['依團體身分和捐贈種類辦理','一般社會團體非會員主動捐贈與公開勸募不同；經費收入應用團體正式帳戶並立收據。屬第5條法定勸募團體者，公益目的主動捐贈也依第6條收據、徵信、指定用途及報備。'],...(material||pick?[store]:[])],refs:[...sources,accounting,rules]};
 }
 if(pick==='approved'||!pick&&known){
  return {...cfg,title:'已有公益勸募許可：按核准的用途、方式與期間辦',summary:'先對照原許可。外縣市民眾來捐，不等於新增跨縣市活動；想加辦網路、改渠道或用途，先向原主管機關確認，不自行超出核准範圍。',steps:[where,ledger,['信用卡與匿名資料分開核對','確認收款渠道對應核准的捐款專戶及原計畫；收據記載依第16條，捐贈人不願公開相關資料，依適用公開徵信規則處理。'],['活動截止、執行完畢和賸餘財物是三件事','活動期滿翌日起30日內公告並報備；使用計畫執行完竣後30日內另報，依法可申請限期延長。跨年不自動變成賸餘；確有賸餘，依第19條在計畫執行完竣後3個月內提出同類目的計畫，經同意後動支。']],refs:[...sources,rules]};
 }
 if(pick==='posted'||!pick&&(posted||noApproval||single&&publicAct)){
  const open=posted||pick==='posted';
  return {...cfg,title:open?'已對外邀捐但許可不明：先停收、保留原紀錄':'尚未確認可公開勸募：先不要貼收款連結',summary:open?'先停止新的邀捐與收款，不要再轉貼，也不要先把款轉出去。保留原頁面和收付紀錄，再查許可與適用規則。':'先不要貼 QR 碼、發邀捐文或收款。被動收外界主動捐贈不是發起公開募款；先查團體資格、募款目的和許可。',steps:[lawful,...(single?[family]:[]),where,ledger,...(open?[returnStep]:[])],refs:[...sources,accounting,...(single?[nonPublic]:[])]};
 }
 return {...cfg,title:'先分：主動捐贈、已公開邀捐，或已有許可',summary:'還不確定就不要先發布收款連結或把款項轉出去。請選目前的情況，不用提供個資或帳號。',steps:[where],choiceHeading:'目前是哪一種情況？',choices:[['passive','沒有向外邀捐，是對方主動捐'],['posted','已對外邀捐，許可還不確定'],['approved','已有勸募許可，想核對範圍']].map(([k,label])=>({label,question:raw+'；櫃檯公開勸募確認:'+k}))};
}
if(typeof module==='object'&&module.exports)module.exports=route;
else root.verifiedPublicFundraisingPermitTriage=route;
})(typeof window==='object'?window:globalThis);

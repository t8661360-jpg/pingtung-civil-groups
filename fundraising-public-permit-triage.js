(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const sources=[ref('公益勸募條例第2、5–8、13、15–16、18–20、22條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050138'),ref('衛福部：純網路與跨縣市勸募的申請窗口','https://www.mohw.gov.tw/cp-2704-58848-1.html'),ref('政府服務：查詢核准的公益勸募活動','https://www.gov.tw/News_Content_2_375010')];
const nonPublic=ref('衛福部：非公益目的與公益勸募的適用區別','https://www.mohw.gov.tw/cp-3567-37821-1.html');
const accounting=ref('社會團體財務處理辦法第16、17條：團體收支','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097');
const rules=ref('公益勸募條例施行細則：公開徵信','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050146');
const permitRules=ref('公益勸募許可辦法第2、6條：申請與變更使用計畫','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050147');
const cfg={direct:true,category:'公益勸募｜先核許可與款項',questionState:{focus:'cross-public-raise-permit'},refs:sources,publicRaiseContext:true};
const where=['先查許可，不用猜捐贈人所在地','查官方勸募系統上的團體、許可文號、有效期間、活動方式、範圍和用途。單一縣市的實體活動洽活動地；僅有網路、媒體等宣傳，洽團體會址地；跨縣市辦理勸募活動按第7條洽衛福部。外縣市有人來捐，不表示團體已跨縣市辦活動。'];
const lawful=['公益勸募的公益目的和主體要成立','為不特定多數人公益而對外募集財物，要用法定主體並先辦許可。一般協會沒有公益性社團法人身分，不能用自己名義發起本條例下的公益勸募。縣府立案、統編及公開募集許可是不同資料。'];
const returnStep=['已收款或物品，先保全，再核是否依法返還','保存原公開頁面、款項、日期、實物和付款渠道，避免再轉付。確有第22條情形，例如未經許可的公益勸募，依法返還捐贈人；難以返還，報主管機關認定並依法繳交，不自行匯給其他團體。若活動不適用本條例或是合法捐贈的一般退費，請原受理窗口核實，勿自行套同一程序。'];
const ledger=['不要混用私人帳、票款或捐贈名冊','公開公益勸募依法用捐款專戶，依收款證明核對受款人，不能把私人QR碼當專戶。售票按實際對價處理，與自願捐款分開；現金、物資另留紀錄。個別姓名依適用的公開徵信規則處理，不貼帳號、證號或有個資的原始清冊。'];
const family=['只指名一戶，不當成已核准的公益方案','公益指不特定多數人的利益。僅幫特定家庭，不得逕稱為可申請的公益勸募；目的、受助資格與其他規定要分開確認。可先洽所在地社會救助窗口，詢問合法急難轉介。'];
const crossSites=['在不同縣市都有實際募捐點，先洽衛福部','例如在屏東、高雄各設對外募集現場，由符合法定資格的團體向衛福部申請，不因某個捐贈人的住址而決定。一般在活動開始前至少21日提出，未獲許可先不要邀捐或收取勸募所得；法定災害急難例外另核，不自行採用。'];
const splitGifts=['付不付錢，會不會影響領物或參加？','固定價款與自願捐贈分開。確實不必捐也能拿贈品、金額自定，不能只因叫義賣就認成有固定售價；向不特定人邀捐仍須核公益勸募資格與許可。公司主動給的物資或款項分開記；若要求廣告或其他回饋，先核有無對價。'];
const receipts=['公開勸募、會員內募和外界主動捐助，分開核對憑證','依第16條開立許可勸募收據，寫許可文號、捐贈人、金額或物品及日期。若沒有許可文號，不要填造，也不要把公開邀捐後收到的錢改列成對方主動捐贈。法定勸募團體在公益目的內向會員募或收真正主動捐贈，另循第6條辦理收據、徵信和指定用途。'];
const changeUse=['許可計畫尚在進行，與結案後有賸餘，要分開','正在執行的許可計畫不可自行改用途。若要變更，協會應經理事會同意後7日內報原主管機關許可，並通知捐贈人或公告，給至少1個月提出異議；期限內異議者應返還。若是計畫完成後確有賸餘，按第19條於3個月內擬原勸募同類目的計畫，經主管機關同意後才動支，再執行不逾3年。'];
const checkFunds=['有一筆已匯進團體帳戶，不先猜成哪一種','先保存原始匯款和邀捐紀錄，核這筆是會員內募、外界主動捐贈還是因對外邀捐才收到；只知道進普通帳戶，不能斷定違規。若查到屬未經許可公益勸募，請按第22條處理，不要先動支、合併或對外轉付。'];
function route(question,previous){
 const raw=String(question||'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>950||/^(?:(?:下面|現在|先)?換(?:一)?題|換個問題|另(?:外)?問|新題)/.test(s))return null;
 const pick=s.match(/[;；]櫃檯公開勸募確認:(passive|posted|approved)$/)?.[1];
 const t=s.replace(/[;；]櫃檯公開勸募確認:[a-z]+$/,'');
 if(/政治獻金|競選經費|宗教活動經費/.test(t))return null;
 const negPublic=/不是向大眾|並非公開募|沒有(?:對外|招募)|尚未對外|沒(?:有)?發起任何勸募/.test(t);
 const negPosted=/(?:還|尚|根本|目前)?沒(?:有)?(?:貼|公開|發|發出|上架)(?:過)?|連結還沒貼|還沒(?:向|對)外募/.test(t);
 const passive=/自己.{0,4}(?:送|捐)|主動.{0,5}(?:捐|送|贈)|被動(?:接受|收捐)|沒有招募/.test(t);
 const uncertainAsk=/(?:不確定|不知道|弄不清楚).{0,28}(?:邀.*捐|主動.*(?:送|捐)|自由捐)|不確定.{0,16}(?:固定價|要付錢)/.test(t);
 const explicitPost=/(?:粉專|網路|社群|網頁).{0,14}(?:公開|貼過|已貼|發了).{0,10}(?:匯款帳號|收款連結|捐款連結)|請大家(?:轉.{0,9})?(?:一起)?捐|陌生人.{0,8}自由捐|(?:沒認識的人|不特定人|路人).{0,10}(?:掃碼|捐)/.test(t);
 const publicAct=explicitPost||/貼.{0,7}(?:QR|二維碼|收款碼|捐款連結)|公開.{0,2}(?:募|邀|捐款連結|收款)|對外(?:募|勸募|募集)|請大家捐|招募捐款|勸募|募資|募捐|募款/i.test(t);
 const priv=/私人(?:QR|帳|收款碼)|個人(?:帳|收款碼)|私帳/i.test(t);
 const noApproval=/沒(?:有)?(?:辦|申請|拿到|取得|獲得)?(?:公益)?勸募(?:許可)?|未(?:曾)?(?:經|獲|辦|申請|取得)(?:公益)?勸募(?:許可)?|沒辦(?:法院)?法人登記|未辦(?:法院)?法人登記|不確定.{0,10}(?:許可|核准)|不知道.{0,10}(?:許可|核准)|未經許可|沒許可|沒有准之前|還沒核准|許可下來前/.test(t);
 const known=/已(?:經)?有(?:公益)?勸募計畫|(?:已|有)(?:獲得|取得|拿到)?(?:公益)?勸募許可|(?:已核准|核准的|只准在).{0,14}(?:募|活動|屏東)|已核准|只准在/.test(t)&&!noApproval;
 const received=/(?:已經|已有|有人|開始).{0,7}(?:匯進|匯入|匯款|收到款)|已有款進|款已進|(?:收|入)了款|收到的款/.test(t);
 const planned=/(?:會改成|想|打算|預計).{0,9}(?:公開募|對外募|粉專公開|擺攤|貼QR)|尚未對外|不是現在就募/.test(t);
 const pastInvite=/貼過|發了.{0,9}(?:邀|募|匯款)|還請大家|已(?:經|有)?(?:對外|公開)(?:邀|募)/.test(t);
 const posted=!negPosted&&!uncertainAsk&&(!planned&&pastInvite||/已(?:經|有)?.{0,9}(?:貼|公開|上架|收了|收款)|朋友轉貼網路|進了私人帳|已募到|已收款/.test(t)||!planned&&pastInvite&&received);
 const cross=/跨年|跨縣|外縣|別縣|全台|全臺|網友|線上|純網路/.test(t);
 const publicAid=/急難|災害|救助|弱勢|公益|捐給|受助/.test(t);
 const single=/某戶|一戶|特定(?:的)?(?:一戶|家庭|個人)|指定(?:某|這|一)戶/.test(t);
 const material=/物資|物品|白米|入庫|食品|衣物/.test(t);
 const sites=/(?:屏東.{0,16}高雄|高雄.{0,16}屏東|跨縣市|兩(?:個|縣)縣市).{0,18}(?:擺攤|據點|現場|實體|公開勸募|募捐)/.test(t);
 const update=/改成別的用途|變更.{0,9}用途|挪作別用|改.{0,9}(?:財物使用|勸募計畫)/.test(t);
 const gift=/義賣|贈品|宣傳.{0,7}回饋|希望宣傳/.test(t);
 const askReceipt=/收據|憑證|會員/.test(t);
 const multi=/退款|已匯|匿名|不公開姓名|跨年|還沒用完|原計畫|剩餘|不同縣市|賣(?:普)?票|扣繳編號/.test(t);
 const follow=previous&&/^(?:更正|其實|補充|那|剛才|我們查到)/.test(t)&&/捐|勸募|募款|QR|私人帳/i.test(t);
 const ticketOnly=/只(?:是|有)?(?:在)?售票|只是賣票|只有收活動費/.test(t)&&/沒有對外勸募|沒有(?:公開|對外|另外)募(?:款|捐)|不是公益勸募/.test(t)&&/收據|發票|憑證/.test(t);
 if(ticketOnly&&!pick)return {...cfg,title:'單純售票，活動費不是公益勸募捐款',summary:'若確實只有售票或收活動費，按實際的收費或交易開立相應憑證，不填公益勸募許可文號或改開捐款收據。若另有公開邀捐，那筆另行判斷。',steps:[['保留價目及收款紀錄','把票款和另有的自願捐贈分開記。依團體實際稅務身分和交易型態確認用何種憑證；不要拿捐款收據當作售票證明。']],refs:[accounting]};
 const context=/(?:我們)?協會|社團法人|基金會|團體|公益勸募|勸募(?:計畫|許可)|私人QR/i.test(t);
 const factPattern=context&&(explicitPost||publicAct&&(sites||noApproval||priv||known&&cross&&multi||single&&publicAid||posted&&multi));
 if(!pick&&!follow&&!factPattern&&!(negPublic&&passive&&material&&publicAid)&&!(context&&uncertainAsk&&/收款|公眾|公開|邀/.test(t)))return null;
 const askStage=(steps,heading='目前是哪一種情況？')=>({...cfg,title:'先分：主動捐贈、已公開邀捐，或已有許可',summary:received?'這筆錢先不要動用。保留入帳與邀捐資料，再確認它是不是公開邀捐後收到的。':'還不確定就不要先發布收款連結或把款項轉出去。請選目前的情況，不用提供個資或帳號。',steps,choiceHeading:heading,choices:[['passive','沒有向外邀捐，是對方主動捐'],['posted','已對外邀捐，許可還不確定'],['approved','已有勸募許可，想核對範圍']].map(([k,label])=>({label,question:raw+'；櫃檯公開勸募確認:'+k}))});
 if(pick==='passive'||!pick&&passive&&(negPublic||negPosted)&&!posted){
  const store=['照實留入庫與轉交紀錄','物品可照實留品名、數量、日期、來源及入庫、轉交證明；沒有資料不自行補造，不把尚在庫的物品當已送出。需要主張稅務例外或開列價收據時，另核證據與稅務口徑。'];
  return {...cfg,title:'外界主動捐助，與協會公開邀捐不同',summary:'沒有發出邀捐，也沒有發起公開募集，就先按主動捐贈的實際情況處理；不需把它寫成已許可的公開勸募。不得以被動捐贈的名義繼續發文招募。',steps:[['依團體身分和捐贈種類辦理','一般社會團體非會員主動捐贈與公開勸募不同；經費收入應用團體正式帳戶並立收據。屬第5條法定勸募團體者，公益目的主動捐贈也依第6條收據、徵信、指定用途及報備。'],...(material||pick?[store]:[])],refs:[...sources,accounting,rules]};
 }
 if(pick==='approved'||!pick&&known){
  return {...cfg,title:'已有公益勸募許可：按核准的用途、方式與期間辦',summary:'先對照原許可。外縣市民眾來捐，不等於新增跨縣市活動；想加辦網路、改渠道或用途，先向原主管機關確認，不自行超出核准範圍。',steps:[where,ledger,['信用卡與匿名資料分開核對','確認收款渠道對應核准的捐款專戶及原計畫；收據記載依第16條，捐贈人不願公開相關資料，依適用公開徵信規則處理。'],['活動截止、執行完畢和賸餘財物是三件事','活動期滿翌日起30日內公告並報備；使用計畫執行完竣後30日內另報，依法可申請限期延長。跨年不自動變成賸餘；確有賸餘，依第19條在計畫執行完竣後3個月內提出同類目的計畫，經同意後動支。']],refs:[...sources,rules]};
 }
 if(pick==='posted'||!pick&&(posted||!uncertainAsk&&(noApproval||sites&&(planned||update||received)||single&&publicAct))){
  const open=posted||pick==='posted';
  const steps=[...(received&&!open?[checkFunds]:[]),lawful,...(single?[family]:[]),sites?crossSites:where,ledger,...(open?[returnStep]:[]),...(gift?[splitGifts]:[]),...(askReceipt?[receipts]:[]),...(update?[changeUse]:[])];
  const refs=[...sources,accounting,...(sites||update?[permitRules]:[]),...(single?[nonPublic]:[])];
  if(!pick&&!open&&received&&!planned)return {...askStage(steps,'這筆錢是怎麼收到的？'),refs};
  return {...cfg,title:open?'已對外邀捐但許可不明：先停收、保留原紀錄':'尚未確認可公開勸募：先不要貼收款連結',summary:open?'先停止新的邀捐與收款，不要再轉貼，也不要先把款轉出去。保留原頁面和收付紀錄，再查許可與適用規則。':'先不要貼 QR 碼、發邀捐文或收款。被動收外界主動捐贈不是發起公開募款；先查團體資格、募款目的和許可。',steps,refs};
 }
 return askStage(received?[checkFunds,where]:[where],received?'這筆錢是怎麼收到的？':undefined);
}
if(typeof module==='object'&&module.exports)module.exports=route;
else root.verifiedPublicFundraisingPermitTriage=route;
})(typeof window==='object'?window:globalThis);

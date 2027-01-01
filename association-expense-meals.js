(function(root){
'use strict';
const ref=(n,law='社會團體財務處理辦法',p='D0050097')=>({title:law+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const meal=/生日|壽宴|壽星|慶生|蛋糕|生日禮|聚餐|餐敘|吃飯|餐點|餐食|便當|午餐|晚餐|餐飲|餐費|桌菜|尾牙|春酒|餐會|辦桌/;
const money=/公款|費用|會費|核銷|憑證|收據|發票|經費|預算|團體.{0,4}錢|協會.{0,4}錢|補助|自籌|出錢|報帳|用錢|誰審|核帳|準備金|(?:剩下|剩餘|剩)的錢|結餘|錢(?:要)?(?:從|由)(?:哪|誰)|誰(?:出錢|付錢|買單)|錢怎麼出/; /* 巡檢 2026-12-31：「錢從哪裡出」也是在問經費來源 */
const meetingMeal=/(?:開會|開完會|會後|會議|會員大會|理事會|監事會|理監事會).{0,8}(?:聚餐|餐敘|吃飯|便當|餐盒)/; /* 巡檢 2026-12-31：「協會開會可以聚餐嗎」是問開會順便聚餐能不能用協會的錢 */
const pick=/^櫃檯確認支出來源:(self|grant|unsure)$/;
const labels={self:'會費或自籌款',grant:'政府補助款',unsure:'還不確定來源'};
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');if(!raw||raw.length>340)return null;
 const yes=raw.match(pick)?.[1];if(yes&&!prior?.raw)return null;
 if(yes)return route(prior.raw,null,yes);
 const chosen=arguments[2];
 const t=raw.replace(/(?:不是|不問|並非)(?:合作社|工會|商業公會|個人請客|選後.{0,8}吃飯)/g,'');
 if(/(?:合作社|工會|農會|漁會|財團法人|公司行號|公會|政黨|宗教祭祀|煙酒交易|採購招標|賄選|買票|選票交換)/.test(t))return null;
 if(/收據/.test(t)&&/(收餐費|收費|收報名費|收活動費|收材料費|跟.{0,6}收|向.{0,6}收)/.test(t)&&!/(付|支出|報帳|核銷|請客)/.test(t))return null; /* 交叉巡檢第48輪：協會向參加者收費要不要開收據，交 round-fixes 直接回答 */
 const follow=!!prior&&!/^(?:另案|另問|換題|換一題|新題|重問)/.test(t)&&/^(?:那|如果|更正|其實|補充|再問)/.test(t)&&money.test(t);
 const role=/理事長|理監事|理事會|監事會|理事監事|監事|志工表揚|協會|社會團體|會費|(?:剩下|剩餘|剩)的錢|結餘/.test(t); /* 第309輪：「會費可以拿來聚餐嗎」「剩餘的錢可以拿去聚餐花掉嗎」沒寫協會也是同一件事（原本落到不相關選單） */
 if(/(?:由|讓|給|請|叫)(?:對方|別的|其他|另一個|他們|廠商|贊助商)[^，,。？?]{0,6}(?:出|付|負擔|支付|買單)|(?:跟|和|與)(?:別的|其他|另一個)?[^，,。？?]{0,8}(?:協會|團體|單位)(?:一起|合辦|共同|聯合)/.test(t))return null; /* 理解把關第52輪：跟別的協會合辦、經費由對方出，問的是另一個團體出錢，不是協會自己的餐費帳務 */
 if(/解散|清算/.test(t))return null; /* 第309輪：解散後的剩餘財產交 round-fixes（民法第44條） */
 if(!chosen&&!follow&&!(role&&meal.test(t)&&(money.test(t)||meetingMeal.test(t))))return null;
 if(!meal.test(t)&&!follow&&!chosen)return null;
 const privateParty=/個人.{0,5}(?:生日|慶生)|(?:理事長|主委|會長|主席).{0,5}(?:生日|慶生)|私人(?:請客|慶生)/.test(t);
 const family=/家屬/.test(t);
 const official=/(?:會員)?大會.{0,4}(?:便當|午餐|餐點)|理事會.{0,4}(?:便當|午餐|餐點)|年度志工表揚|正式.{0,9}(?:活動|會議).{0,6}(?:午餐|便當|餐點)|議程.{0,8}(?:餐|便當)|會議工作(?:便當|餐)/.test(t)&&!privateParty;
 const source=chosen||(/補助/.test(t)&&/自籌|會員會費|一半/.test(t)?'both':/(?:不是|不用|沒有|沒用)補助/.test(t)?'self':/補助/.test(t)?'grant':/會員會費|自籌|會費/.test(t)?'self':follow?prior.source:'unknown');
 const paid=/已經付|已付款|已付了|想補帳|補做帳/.test(t);
 const authorizedOnly=/只(?:准|核定|核准).{0,6}講師費|講師費.{0,5}不含餐/.test(t);
 const title=privateParty?'協會餐費：私人慶生不能當會務費核銷':official?'協會正式活動餐費：核對目的、預算和使用來源':'協會聚餐與會務支出：先分活動目的及經費來源';
 const summary=privateParty?'若只是替理事長或個人慶生，不應用協會款列作會務費。是正式會員活動，才另外核對目的、預算、核決和憑證。':official?'正式會議或會員活動的必要餐點，不等於私人聚餐。用會費、自籌款仍須符合章程與活動預算、經授權核決並留真實憑證；用補助還要查核定可核銷項目。':'若只是改選後為幹部私人聯誼或慶祝，不要直接用協會的錢報帳；若是實際需要的正式工作餐或會員活動，先看是否符合章程目的、預算、核決和經費來源。';
 const steps=[
  ['先看為何支出及誰使用','只因當選、生日或交情請客，不等於團體業務。正式工作或會員活動要核對活動計畫、實際用途、適當參與對象、預算科目及章程權限。列入預算也不代表一切用途都通過。'],
  ['協會自籌款也要留正確單據','核對誰有權核決及辦理付款。以協會實際用途與金額留存發票、收據或依適用規定可採的原始憑證，連同活動、對象及付款紀錄留帳；簽到表只證明出席，不是付款憑證。提用存款時按第17條由負責人、秘書長或總幹事及財務人員共同蓋章，不是出納自行准支。']
 ];
 if(family)steps.push(['家屬及非活動對象分開核對','出席不代表餐費就能用團體款。核對他是否為本次正式活動的合規對象；不符合的私人餐費不要混入協會支出或政府補助。']);
 if(source==='grant'||source==='both'||source==='unknown'||source==='unsure')steps.push(['政府補助看核定項目和專案','核定函、支用規範及核銷期限另行查。未核准餐費不要把它寫成其他項目送核銷；同一支出不能重複請領，可否分攤須依各方規則並以真實支用明細區分。'+(authorizedOnly?'你說原核定只准講師費，餐費不能當講師費報。':'')+'屏東一般民間團體補助要點所列會員大會、理監事會議與例行會議通常不是該通案補助項目；不同專案請以實際適用規定及核定函核對。']);
 if(paid||/準備金/.test(t))steps.push(['已付款時要留原帳與修正軌跡','已付款不代表一定能核銷。保留原始憑證、付款來源、實際用途及內部更正紀錄。準備基金要專戶保存並依法經理事會通過才能支用，不能拿它調平或掩蓋錯列。若事涉已核定項目，先請原核定機關說明可否調整或補正；未確認不能倒填或改列。']);
 const clarify=!chosen&&source==='unknown'&&!privateParty&&!official;
 return {direct:true,category:'一般協會｜餐費及帳務',title,summary,steps,refs:[ref(11),ref(15),ref(17),ref(19),ref(20),{title:'屏東縣政府對民間團體補助經費作業要點（政府網站公示版）',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454'}],expenseMealsContext:{raw,source},questionState:{focus:'compound'},
  ...(clarify?{choiceHeading:'這筆可能用哪個來源？',choices:Object.entries(labels).map(([k,v])=>({label:v,question:'櫃檯確認支出來源:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationExpenseMeals=route;
})(typeof window==='object'?window:globalThis);

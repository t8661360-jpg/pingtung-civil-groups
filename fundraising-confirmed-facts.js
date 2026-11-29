(function(root){
'use strict';
const refs=[
 {title:'公益勸募條例第5至7、12、13、16、18至20、22條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050138'},
 {title:'公益勸募許可辦法第2、3及6條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050147'},
 {title:'公益勸募條例施行細則：物資、專戶及徵信',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050146'},
 {title:'衛福部：純網路、單一縣市實體及跨縣市勸募的窗口',source:'https://dep.mohw.gov.tw/DOSAASW/fp-530-58850-103.html'}
];
const scope=/公益|勸募|募款|募物|邀捐|募集|捐款|捐贈|捐白米|捐物資|請.{0,7}捐/;
const excluded=/政治獻金|競選經費|宗教活動經費|香油錢|所得稅申報|捐贈扣除|營業稅|扣繳憑單|公司募資|合作社社員|非公益募款/;
const restart=/^(?:換(?:個|一個)?(?:新)?(?:題目|問題)|換一題|另問|另外問|新題)/;
const options=[['gift','原先是外界主動送的那批'],['public','後來公開貼文收到的款或物'],['permit','我想確認後來這批的許可']];
const preserve=['不要用其中一個選項，把另一段經過刪掉','原先如果真的是外界自行送來、沒有事先邀捐，可以和後來的公開募集分開核對；依團體資格、章程、指定用途及帳務規則入帳和留憑證。後來因公開邀捐收到的款項或物資不能改列為「對方主動送」或「會員內募」。只有物資不等於不是勸募。'];
const hold=['先停新的公開邀捐，已收的先留原紀錄','把貼文與轉貼的時間、原始文字、收款日期、受贈批次和實際來源分開查清楚；先不把不明款物轉出、改列或自行補造收據，也不要在對話貼帳號或捐贈人資料。重新設成不公開，只會影響後續，不會改變之前公開的事實。'];
const returnCheck=['找主管機關查原許可與逐筆處理','看邀捐主體是否符《公益勸募條例》第5條，查實際許可文號、期間、地區與方式。縣府立案或具有法人資格不是已有許可。主管機關查明未許可或不合資格的公開勸募等第22條情形，應返還捐贈人；有難以返還情形須報主管機關認定，不自行挪轉。'];
const receipt=['現金和物資分開，收據照實開','依法許可的勸募依第13條以郵局或金融機構專戶存放募集款，活動開始後七日內將專戶報備；現金及物品均應依法開收據（第16條），列實際許可文號、捐贈人、日期和金額或物品。留物資品名、數量、收發與交接證明，不把物資入庫當成現金入帳。'];
const dates=['停止募款、公告收入、報使用成果分三步','許可的募集期間結束就停止募款；仍可在原許可的使用計畫及期限內使用。募集期滿翌日起30日內公告所得及收支、公開徵信並報備查（第18條）。等使用計畫實際執行完竣，再於30日內提經理事會或董事會通過、公告及公開徵信，附使用成果、支出明細和證明報備查（第20條）；有正當理由得申請延長，最多30日。'];
const changes=['變更用途和結案後的剩餘款不同，先別動支','計畫還沒做完就要改使用：依許可辦法第6條，先提理事會或董事會同意，於同意後七日內報主管機關許可，同時通知捐贈人或公告，留至少一個月供異議；期限內有異議應返還該捐贈財物。若變更的是許可文件所載使用目的，依第3條要重行申請。若使用計畫已做完才有剩餘，依條例第19條於完竣後三個月內，提原勸募同類目的計畫，獲同意才能動支，再執行最多三年。'];
const cfg={direct:true,category:'公益勸募｜已知事實、許可與結案',refs,questionState:{focus:'cross-fundraising-confirmed-facts'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
function route(q,previous){
 const raw=String(q||'').normalize('NFKC').trim(), s=raw.replace(/\s+/g,'');
 const selected=/[;；]櫃檯確認勸募批次:(gift|public|permit)$/.exec(s);
 const legacy=/[;；](?:櫃檯公開勸募確認:(?:passive|posted|approved)|方式確認:(?:對方主動送|只對會員募集|向外公開邀捐)[。.]?)$/;
 const t=(selected?s.slice(0,selected.index):s).replace(legacy,'');
 if(!t||t.length>700||excluded.test(t))return null;
 const follow=!!(previous&&!restart.test(t)&&/^(?:更正|補充|剛才|那|其實)/.test(t));
 const social=/協會|基金會|社團法人|勸募團體|財團法人|學校|我們/.test(t);
 if(!scope.test(t)&&!follow)return null;
 const website=/官網|網頁|網站|網路|線上|社群/.test(t);
 const ground=/實體(?:募集|募點|攤位|點|據點|勸募|活動)|現場(?:募|點|攤位)|(?:加|新增|設|擺).{0,14}(?:募點|攤位|募款箱)|勸募地區/.test(t);
 const pure=/(?:只|僅)(?:是|要|有|用|想用|辦|在)?(?:原本)?(?:網路|網站|官網|網頁|線上)|純(?:網路|線上)|(?:不設|沒有|不辦).{0,10}(?:外縣市攤位|實體|現場)/.test(t);
 const territory=(website||follow&&previous.kind==='region')&&(ground||pure)&&/許可|向哪|找誰|哪裡|管轄|跨縣|高雄|衛福部/.test(t)&&/募|許可|原核/.test(t);
 if(territory){
  const dual=/(?:屏東.{0,9}高雄|高雄.{0,9}屏東).{0,10}(?:各有|各設|各一|都有|都設|分別|兩處)|兩(?:個)?(?:縣市|縣).{0,10}(?:各|實體)|(?:屏東|高雄)(?:原|也)?有.{0,9}(?:實體|募點).{0,16}(?:高雄|屏東).{0,9}(?:再|也|新增).{0,8}(?:實體|募點)/.test(t)&&!/(?:屏東沒有|屏東不設|並非兩縣|不是兩個縣市)/.test(t);
  const onlyOne=!dual&&ground&&/只有.{0,12}(?:一(?:個|處)|高雄)|(?:唯一|只設|只在).{0,10}(?:實體|高雄)|屏東沒有.{0,12}(?:實體|募點)|(?:新增|加).{0,9}一個實體募點/.test(t);
  const authority=dual?'如果屏東和高雄確實各有一個實體勸募點，此案跨縣市，向衛生福利部申請；不是只改貼文地點。':onlyOne?'如果高雄是唯一的實體勸募點，單一實體活動原則按活動地向高雄市主管機關確認；不能僅因原會址在屏東且網頁仍公開就判作跨縣市。':'只用網路宣傳時原則找會址所在地；若加實體點，先核對實際是在一個縣市還是跨縣市，不能只看網站能在哪裡打開。';
  return {...cfg,title:'網路宣傳、單一實體點與跨縣市是不同情況',summary:authority,steps:[
   ['原本只有網路','純網路、媒體等勸募向會址所在地主管機關（會址在屏東就是屏東縣政府）；網頁全臺可見或外縣市有人捐，不表示兩個縣市辦實體活動。'],
   ['新增實體點先查原許可',authority+' 可先帶原許可文件找原核發機關核對，並確認重申請受理機關。許可載明的活動地區改變依第3條重行申請；只改方式或期間，經理事會／董事會同意後於事實發生七日前報主管機關許可。未核准前不要先開募點。'],
   receipt],fundraisingFactsContext:{kind:'region'}};
 }
 const statedEnd=/(?:勸募|募款|募集|許可).{0,12}(?:已?期滿|已?結束|到期|截止)|(?:已?期滿|結束).{0,9}(?:許可|勸募)/.test(t);
 const execution=/使用計畫|分送計畫|物資分送|使用成果|執行完|剩(?:下的)?款|賸餘|剩餘|公告所得|成果報告/.test(t);
 if((statedEnd||follow&&previous.kind==='end')&&execution&&social){
  return {...cfg,title:'募集期滿與使用計畫完竣，各有各的期限',summary:'許可到期應停止募集，不用等物資送完才做第一份公告；原來獲准的使用計畫可在其核准期限內繼續。不要先把款物改作其他用途。',steps:[dates,receipt,changes,['有逾期募得的款或物時','逾許可期間仍募得者，按第22條返還；難返時報主管機關認定。不是把這批補進原許可收據就算完成。']],fundraisingFactsContext:{kind:'end'}};
 }
 const priorGift=/(?:原先|原本|一開始|之前).{0,20}(?:主動|自己).{0,7}(?:送|捐)|(?:廠商|公司|對方|有人).{0,10}(?:主動|自己).{0,7}(?:送|捐)|被動(?:收受|收)|只.{0,13}(?:通知|向|在).{0,6}會員|原本只有通知自己會員/.test(t);
 const parts=t.split(/[，,。；;!?？！]/);
 const confirmedPublic=parts.some((p,i)=>{
  if(/^(?:未曾|不曾|從未|還沒|尚未|沒有|並非|不是|不會|打算|如果|若|計畫|準備|想)/.test(p)||/(?:沒(?:有)?|尚未|不再|尚未曾|從未).{0,6}(?:對外|公開|轉貼|邀捐|發文)/.test(p))return false;
  return /(?:協會|本會|我們|粉專|官方).{0,12}(?:已|也|有|後來|又|真的).{0,7}(?:公開|轉貼|發文|邀捐)|(?:後來|之後|接著|再|已經|曾經).{0,18}(?:粉專|官網|網路|貼文|轉貼).{0,12}(?:公開|邀捐|募捐|請.{0,6}捐)|(?:公開邀捐|對外募集|公開貼文){1,}.{0,9}(?:後|已收到|收到)/.test(p)||
   /(?:協會|本會|我們)也轉貼/.test(p)&&/公開/.test(parts[i-1]||'');
 });
 const stageConflict=confirmedPublic&&(priorGift||/收到|匯入|轉貼|改回不公開|自願/.test(t));
 const mixed=stageConflict||(follow&&previous.kind==='mixed'&&/公開|轉貼|哪一批|分帳|已收/.test(t)&&!/更正[^，,。]{0,8}(?:從未|從頭都沒|從來沒)(?:公開|轉貼)/.test(t));
 if(!mixed)return null;
 const show=selected?.[1];
 const selectedStep=show==='gift'?['先核對原先那批','把原先實際收受的物品列開，不等於後來的公開貼文也成了被動贈與。']:show==='public'?['先核對公開貼文後收到的這批','以實際邀捐經過及入帳時間查因，不能只把日期改回內部募集。']:show==='permit'?['許可狀態需單獨查','有許可也必須核對是哪個案、範圍及收受時點，不能用另一張許可涵蓋。']:null;
 return {...cfg,title:'原先受贈與後來公開邀捐，不能混成同一批',summary:'後來既有公開轉貼或邀捐，先保留這個事實，不把後續款物改列成被動捐贈。停止新的公開邀捐與不明款物支用，再分批核對。',steps:[...(selectedStep?[selectedStep]:[]),preserve,hold,returnCheck],fundraisingFactsContext:{kind:'mixed'},...(!show?{choiceHeading:'還要細看哪一批或哪一步？',choices:options.map(([key,label])=>({label,question:t+'；櫃檯確認勸募批次:'+key}))}:{})};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route};else root.verifiedFundraisingConfirmedFacts=route;
})(typeof window!=='undefined'?window:globalThis);

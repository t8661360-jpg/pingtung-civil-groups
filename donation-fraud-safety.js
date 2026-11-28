(function(root){
'use strict';
const link=(title,source)=>({title,source});
const police=link('警政署：疑似退款詐騙，已匯款聯絡金融機構並打110','https://police.npa.gov.tw/ch/app/data/view?id=1835&module=wg081&serno=aa838cd6-0932-4ee5-9323-a9a17360a4be');
const help=link('警政署165全民防騙網','https://165.npa.gov.tw/');
const mohw=link('衛福部：公益勸募資訊與官方查詢入口','https://www.mohw.gov.tw/cp-190-227-1.html');
const ngo=link('內政部：人民團體官方查詢與查證方式','https://www.moi.gov.tw/News_Content.aspx?n=15255&s=263489');
const justice=link('高檢署：保存交易紀錄及警示帳戶剩餘款項查辦','https://www.tph.moj.gov.tw/4421/4475/632364/1315954/post');
const fsc=link('金管會：信用卡定型化契約範本及掛失','https://law.fsc.gov.tw/LawContent.aspx?id=FL049932');
const data=link('金管會：金融機構處理詐欺聯防程序','https://law.fsc.gov.tw/LawContent.aspx?id=GL004003');
const verify=['查三件事：團體、這一案的許可、實際收款管道','收到的簡訊連結、QR碼或許可截圖都不是證明。自己開衛福部的公益勸募查詢，查該案團體、許可期間及核准資料；另從你本來信任的團體官網或主管機關核對立案與官方電話，直接問核准收款管道及戶名帳號。資料不符或未能獨立核對，先不要付。查不到不直接等於詐欺；可問主管機關這個活動是否屬須許可的對外勸募，再打165諮詢。'];
const evidence=['私下保留原始證據，別貼小屏或公開群組','保留原簡訊／貼文、網址、時間、交易金額及明細和對話，透過銀行、警察官方管道提供需要的資料。不要轉發可疑連結、公開捐款人資料，或把卡號、驗證碼、密碼上傳到這裡。'];
const notifyBank=['銀行和警方立即處理，不等協會回覆','已轉帳或輸過網銀資料時，從銀行官網、卡片背面或既存官方聯絡方式聯絡匯出銀行，說明疑似詐騙、請查聯防或保護帳戶；同步打110報案，165可查證及協助。不要用對方提供的客服，也不要再提供驗證碼、轉帳或繳退款費。'];
const after=['是否拿得回，不能先保證','銀行及警方依交易與聯防程序核對款項是否還在、是否適用依法返還或爭議處理。通知、報案或圈存不等同已退款，也不要信聲稱能百分之百追回、卻先收費的人。'];
const cards=['即使沒匯款，也要先聯絡發卡行','用卡背或發卡行官網的官方電話，告知可能輸入了卡號或驗證碼，請銀行查未授權交易、確認是否停卡或換卡，並詢問爭議款的時限及程序。若輸的是網銀帳密或其驗證碼，另立即聯絡相關銀行處理。'];
const impersonation=['被冒用名義的團體：先保留證據，用既有官方渠道澄清','保留貼文的網址、時間、畫面和公開所見資料。由團體自己的官網或既有官方帳號公告未授權該募款，說明可信的聯絡方式，勿重貼可點的可疑網址或完整個資；保存後可由平台檢舉、向165反映，疑似受害立即請民眾聯絡銀行及報警。這和協會自己無許可募款不是同一件事。'];
const cfg={direct:true,category:'公益捐款｜冒名勸募與防詐',questionState:{focus:'compound'}};
function answer(query){
 const raw=String(query??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>700)return null;
 const chosen=s.match(/[;；]櫃檯捐款安全確認:(verify|paid|leak)$/)?.[1];
 const q=s.replace(/[;；]櫃檯捐款安全確認:(?:verify|paid|leak)$/,'');
 const donation=/捐款|捐錢|假勸募|勸募|募款|公益捐|捐給協會|捐協會|用協會名義|用.{0,10}協會的名字/.test(q);
 const trustText=q.replace(/(?:不是|並非|沒有|排除)(?:遭到|遭遇|涉及)?(?:詐騙|假勸募|釣魚|假冒|冒名)/g,'');
 const trust=/(?:冒名|冒用|假冒|冒充|詐騙|釣魚|欺騙|可疑|不明|真假|真的嗎|真偽|怕有問題|帳號.{0,5}是真的|戶名.{0,9}不一樣|貼錯的帳戶|驗證碼|OTP|自稱.{0,12}協會|假勸募)/i.test(trustText);
 if(!chosen&&!(donation&&trust))return null;
 const org=/(?:我們|我方|本會|本協會).{0,10}(?:真協會|協會的名|被人|被冒|被假冒)|團體怎麼.{0,10}(?:保留證據|官網|向平台)/.test(q)&&/冒|假|帳戶|社群/.test(q);
 const unsure=/不知道有沒有|還沒確定|是否有沒有|不確定有沒有|有沒有付錢或/.test(q);
 const noPay=/沒(?:有|來得及)?(?:匯款|匯錢|轉帳|付款|付錢|刷卡)|還沒(?:匯|付款|轉)|尚未(?:付款|匯款|轉帳)|民眾還沒有匯款/.test(q);
 const paid=!noPay&&!unsure&&/(?:已(?:經)?|剛(?:剛)?|確實).{0,9}(?:匯款|付款|付錢|轉帳|刷卡|掃碼匯款)|匯款才發現|轉帳之後|錢.{0,4}轉出|被盜刷/.test(q);
 const card=/信用卡資料|卡號|發卡行|卡片資料/.test(q);
 const leak=!unsure&&/(?:已(?:經)?|剛(?:剛)?|我|也|只|有)(?:在.{0,16})?(?:輸入過|輸過|輸入|填過|給了|交出).{0,14}(?:驗證碼|網銀|卡號|信用卡|密碼|簡訊碼)|輸(?:入)?過.{0,6}驗證碼/.test(q)&&!/沒有(?:輸入|輸過|給)|還沒(?:輸入|輸過|給)/.test(q);
 if(chosen==='paid'||paid){
  return {...cfg,title:'疑似假勸募、已匯款：立刻聯絡銀行並打110',summary:'停止操作，不給驗證碼。立即聯絡你匯款的銀行並報警；165可查證協助，不要等對方或協會回覆。',steps:[notifyBank,...(card?[cards]:[]),evidence,after,verify],refs:[police,help,data,justice,mohw,...(card?[fsc]:[])]};
 }
 if(chosen==='leak'||leak)return {...cfg,title:card?'輸過信用卡資料：先聯絡發卡行，不必等看見盜刷':'輸過金融資料或驗證碼：先聯絡銀行查證並保護帳戶',summary:card?'先停止操作並用官方電話聯絡發卡行；即使沒有匯款，也不要等對方退款或再提供驗證碼。':'先停止操作，用官網電話向銀行說明可能外流。如果交易已出現或正在被冒用，立即打110報案；165可協助查證。',steps:card?[cards,evidence,verify]:[notifyBank,cards,evidence,verify],refs:[fsc,police,help,data,mohw]};
 if(org&&!chosen)return {...cfg,title:'協會名義被冒用：先保全證據，再用官網澄清',summary:'不要把真正的協會當假募款人。先私下留證，從可信官方頁面提醒民眾不付款，再向平台或警方處理。',steps:[impersonation,evidence,verify],refs:[police,help,mohw,ngo]};
 if(chosen==='verify'||noPay&&!unsure||/先核對|怎麼核對|查證.{0,10}(?:戶|資料|真的)/.test(q)&&!unsure)return {...cfg,title:'還沒匯款：先不要付，分開核對團體、許可案和帳戶',summary:'不要點簡訊的連結或掃陌生QR碼。團體立案、特定勸募有許可、收款帳戶吻合是三件不同的事。',steps:[verify,evidence],refs:[mohw,ngo,help]};
 return {...cfg,questionState:{focus:'clarify'},title:'先停止操作，再分已付款、只輸過資料或還沒操作',summary:'如果已匯款或輸過金融資料，直接用銀行的官方電話聯絡，不用等選單；有疑似詐騙交易立即打110，165可查證。',steps:[],refs:[police,help,mohw],choiceHeading:'現在是哪一種情況？',choices:[['verify','還沒付款，也沒輸金融資料'],['paid','已經付款或轉帳'],['leak','只輸了卡號、網銀或驗證碼']].map(([k,label])=>({label,question:raw+'；櫃檯捐款安全確認:'+k}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedDonationFraudSafety=answer;
})(typeof window!=='undefined'?window:globalThis);

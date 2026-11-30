(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const vat=ref('營業稅法第6、8、28、29條：銷售、免稅與稅籍','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340080');
const withholding=ref('所得稅法第88、89、92條：給付所得與扣繳','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340003');
const form=ref('財政部：扣繳單位設立（變更）登記申請書','https://www.etax.nat.gov.tw/etwmain/api/functions/etw212w/download/5091161354246138343/%E6%89%A3%E7%B9%B3%E5%96%AE%E4%BD%8D%E8%A8%AD%E7%AB%8B%28%E8%AE%8A%E6%9B%B4%29%E7%99%BB%E8%A8%98%E7%94%B3%E8%AB%8B%E6%9B%B8.pdf');
const course=ref('財政部：講演鐘點費與授課鐘點費不同','https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/individual-income-tax/taxation-scope/which-income/mMBJgxb');
const income=ref('教育文化公益慈善機關或團體免納所得稅適用標準','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340012');
const occasional=ref('財政部：非營利團體非經常性銷售的營業稅','https://www.mof.gov.tw/singlehtml/384fb3077bb349ea973e7fc6f13b6974?cntId=73f92e8eab38483b89f1facc6e724cd6');
const offices=ref('南區國稅局：服務轄區及聯絡資訊','https://www.ntbsa.gov.tw/singlehtml/89c6b7678693468287b33f6443b9e19c');
function route(q,previous){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>420||/^(?:換個|換問|換題|新題|另問)/.test(t))return null;
 const clean=t.replace(/(?:不是|並非)(?:一般)?(?:補習班|公司|合作社|公會)/g,'');
 if(/合作社|社員|工會|公會|農會|漁會|政府機關|財團法人|基金會|管委會/.test(clean))return null;
 const current=/協會|社會團體|人民團體|社團法人/.test(clean)||/常年會費/.test(clean)&&/法院法人登記.{0,20}縣府.{0,6}立案|縣府.{0,6}立案.{0,20}法院法人登記/.test(clean);
 const isFollow=previous&&/^(?:我更正|更正|補充|另有|另外|那)/.test(t)&&/收據|稅|扣繳|鐘點費|收費|免費|捐款/.test(t);
 const opt=t.match(/^確認協會稅務:(sales|pay|free)$/)?.[1];
 if(!current&&!isFollow&&!opt)return null;
 const tax=/稅籍|營業稅|扣繳|統一編號|統編|發票|免所得稅|免(?:納)?稅/.test(t);
 const courseTx=/收費課程|收費課|收費上課|學費|課程費|報名費|付款才.{0,5}上課|開課.{0,7}收費/.test(t);
 const fee=/出貨|銷售|賣東西|義賣|賣貨|費用|課程|收費/.test(t);
 const pay=opt==='pay'||/付(?:給|錢給)?(?:外聘|外部)?講師|支付.{0,7}講師|鐘點費|發薪|境外身分|付.{0,5}講師錢/.test(t);
 const neverCharge=opt==='free'||/免費|沒有收費|不收費/.test(t)&&!/不是免費/.test(t);
 const routine=opt==='sales'||/固定|每月|定期|長期|經常辦/.test(t)&&fee;
 const one=/(?:只(?:賣|辦)|偶爾|不定期|非經常|一次性).{0,9}(?:一次|義賣|賣|銷售|收費)|一次性(?:銷售|義賣)/.test(t);
 const gift=opt==='free'||/企業.{0,6}(?:主動捐|捐指定)|被動受捐|無對價|指定款|捐款收入/.test(t);
 const unknown=/^(?:社區發展)?協會(?:怎麼|如何|要去哪裡|去哪裡)(?:申請|辦理)(?:統一編號|統編)[？?。]?$/.test(t);
 if(!opt&&!unknown&&!(tax&&(courseTx||pay||one||neverCharge||gift)||isFollow&&gift&&(pay||courseTx||neverCharge)))return null;
 const area=t.match(/(?:會址|協會在|協會設在|團體在|我們在)(?:位於|在|是|設在)?(?:屏東縣)?(佳冬|林邊)(?:鄉)?/)?.[1]||(isFollow?previous?.area:null);
 const title=unknown?'協會怎麼申請統一編號':neverCharge?'免費活動的捐款與講師扣繳，要分開處理':courseTx||opt==='sales'||one?(/發票/.test(t)&&!/扣繳|統編|統一編號/.test(t)?'收費課程、義賣要不要開發票：先確認營業稅與稅籍，不能用捐款收據代替；捐款和課程費要分開記':'扣繳統編不等於營業稅籍；收費和給付分開'):pay?'先分講演或實際授課，再辦講師費扣繳':'捐贈、課程收費和稅務須分開';
 const summary=unknown?'扣繳單位統一編號向會址所在地的國稅局申請，用來辦理給付所得的扣繳與申報。扣繳統編不代表已辦銷售的稅籍登記，也不能直接用來開統一發票。':neverCharge?'完全免費、捐不捐皆可參加的活動，不因收到真正無對價的捐款就變成收課程費；付講師費的扣繳義務仍要另看。':courseTx||opt==='sales'||one?'協會就算非營利，固定收費提供課程也要先確認營業稅與稅籍，不能用原來的扣繳統編直接開發票或用捐款收據代替。':'先用協會的扣繳單位資料查給付；不必等到年底，也不能用是否有法院法人登記取代扣繳判斷。';
 const steps=[];
 if(unknown||pay||/(?:扣繳統編|扣繳單位).{0,15}(?:找誰|辦|申請)/.test(t))steps.push(['扣繳登記向會址所在地的國稅局辦','確認是否已編配，沒有時帶立案資料、章程、負責人與會址等文件，向國稅局詢問扣繳單位設立登記與文件。已立案但未辦法院法人登記，不代表可以不辦或延後辦扣繳。']);
 if(!neverCharge&&(courseTx||opt==='sales'||one)){
  if(one)steps.push(['偶發與固定收費不是同一種報法','依財政部說明，未辦稅籍的非營利團體有非經常性、應稅的單筆銷售時，可能適用機關團體407逐筆申報，請國稅局核對交易性質；不能把這個方式套用每月固定收費的課程。']);
  else steps.push([routine?'固定招生前就先向國稅局確認':'有課程對價，先查稅籍與憑證','非營利團體有出售貨物或勞務，營業稅法第6條把它列為營業人；第8條有符合資格及勞務性質的免稅例外，非營利或立案本身不等於免稅。依第28、29條向會址國稅局確認是否須在開始前辦稅籍、適用的交易憑證及申報方式，不能直接用原扣繳統編開發票。']);
 }
 if(gift||courseTx||neverCharge)steps.push(['捐款、課程費、補助與會費照性質分帳','學員付費才可上課，是課程對價，不開捐款收據；真正無對價的捐款依事實開收據並按約定用途分帳。補助和會費分別按實際核定及章程記錄，不互相頂替。']);
 if(pay)steps.push(['付講師先辨所得類別與居住身分','實際授課鐘點費通常按薪資所得；學者專題講演可能不同。不要單憑講師頭銜、國籍或口頭說有境外身分判斷，向國稅局核對所得與稅務居住身分後於給付時依法扣繳、申報並留付款憑證。各類所得和身分的期限不同，不等年底一併處理。']);
 if(/免(?:所得)?稅|所得稅|小額賸餘/.test(t))steps.push(['年度所得稅不等於營業稅','團體年度是否符合免納所得稅標準，要查組織、用途、支出及所得性質；少量結餘或有立案不表示一定免稅，銷售所得還要分算。另依營業稅規定判斷個別交易，不能拿其中一種免稅推定另一種。']);
 const where=area?['會址若在'+area+'鄉：南區國稅局東港稽徵所，08-8330132，屏東縣東港鎮新生二路16號。']:['一般協會請洽會址所轄的南區國稅局分局或稽徵所。先備立案證書、章程、收入性質及收費方式供核對。'];
 return {direct:true,title,summary,category:'協會稅務｜扣繳與銷售分流',steps,where,refs:[vat,offices,...(unknown||pay?[withholding,form]:[]),...(pay?[course]:[]),...(one?[occasional]:[]),...(/免(?:所得)?稅|所得稅|小額賸餘/.test(t)?[income]:[])],taxSplitContext:{area},questionState:{focus:'cross-association-tax-registration',domain:'association-tax-registration-split'},...(unknown?{choiceHeading:'您需要辦的是哪一類？',choices:[{label:'要開始固定收費或賣東西',question:'確認協會稅務:sales'},{label:'要付薪資或講師費',question:'確認協會稅務:pay'},{label:'活動免費，有收到捐款',question:'確認協會稅務:free'}]}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedAssociationTaxRegistrationSplit=route;
})(typeof window==='object'?window:globalThis);

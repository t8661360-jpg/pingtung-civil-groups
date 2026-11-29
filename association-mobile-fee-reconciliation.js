(function(root){
'use strict';
const fin=(n)=>({title:'社會團體財務處理辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno='+n});
const people={title:'人民團體法第33條：經費來源與繳納方式',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=33'};
const faq={title:'LINE Pay 商家註冊與驗證說明',source:'https://pay.line.me/portal/tw/customer/faq?categoryId=regacct&page=0'};
const settlement={title:'LINE Pay 商家款項與對帳說明',source:'https://pay.line.me/portal/tw/customer/faq?categoryId=account&page=1&size=10'};
const post={title:'中華郵政：非營利團體開戶及戶名',source:'https://www.post.gov.tw/post/internet/B_saving/index.jsp?ID=3010102'};
const tax={title:'加值型及非加值型營業稅法第32條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0340080&flno=32'};
const cf={title:'合作社財務報表及經費處理準則第5、7條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050114'};
const common={direct:true,questionState:{focus:'cross-payment-reconciliation'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
function route(question,prior=false){
 const raw=String(question??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>550)return null;
 const pick=/;櫃檯確認款項:(dues|activity|expense)$/.exec(t)?.[1];
 const clean=t.replace(/;櫃檯確認款項:[a-z]+$/,'').replace(/(?:不是|並非)(?:一般)?(?:協會|合作社|公會)(?=[,;。]|$)/g,'');
 if(/信用合作社|信合社|商業同業公會|工會|基金會|勸募|對外捐款|純捐款|捐款收據|不特定.{0,8}(?:募款|捐款)|(?:網路|線上|公開).{0,6}募款|政治獻金|選舉|停權|除名/.test(clean))return null;
 const wallet=/linepay(?:money)?|街口|行動支付|電子支付|私人錢包|個人錢包|手機付款|平台.{0,8}(?:收款|撥款|手續費|扣款)/i.test(clean);
 const bank=/轉帳|匯款|網銀|入帳|公帳|帳戶|戶頭|對帳/.test(clean);
 const fee=/會費|入會費/.test(clean);
 const event=/報名(?:費|款)|活動(?:費|款)|課程(?:費|款)|收費(?:上課|講座)|課程分開/.test(clean);
 const expense=(/代墊|墊付|墊款|報支|報帳還/.test(clean)&&/還|報支|核銷|報帳|憑證|收據|抵/.test(clean));
 const refund=/退款|退費|退回/.test(clean);
 const diff=/手續費|撥款|少了|扣了|原額|實收(?:額|金額)|淨額|整批/.test(clean);
 const written=/收據|憑證|發票|留根|按帳|記帳/.test(clean);
 const knownAssoc=/協會|社會團體|人民團體|社團法人/.test(clean);
 const correction=prior&&/^(?:更正|補充|不是|其實)/.test(clean);
 const coop=/合作社|社員股金/.test(clean);
 if(coop){
  if(!(bank||wallet)||!/股金|股款/.test(clean)||!/商品|買東西|購物|銷售/.test(clean)||!diff&&!written)return null;
  return {...common,category:'合作社｜股金與商品交易',title:'股金不是會費，和購買商品分開入帳',summary:'同一筆轉帳裡如果含社員繳股款和購物款，應分開核對，不照一般協會會費收據辦理。',steps:[
    ['拆對付款與憑證','按股款與商品各自留原始憑證和對帳明細；對照約定付款、實際入帳與誰負擔手續費，不把差額當成股金已少繳或已經付清。'],
    ['商品交易另有稅務規則','商品項目依合作社類型、交易對象及國稅局核定，確認適用的營業稅與依法應開的憑證；不以股金收款紀錄取代。']
  ],refs:[cf,tax],trackFeeReconciliation:false};
 }
 if(!knownAssoc&&!correction&&!pick)return null;
 if(!(wallet||(bank&&(fee||event||expense)))&&!pick)return null;
 if(!fee&&!event&&!expense&&!pick&&!diff&&!written)return null;
 const onlyExpense=pick==='expense'||expense&&(/不是會費|不是活動|(?:協會|公帳).{0,8}還/.test(clean)||!fee&&!event);
 const choice=!pick&&!fee&&!event&&!expense;
 const category='協會會務｜收款、對帳及憑證';
 const base={...common,category,trackFeeReconciliation:true};
 if(choice)return {...base,title:'先確認這筆錢是收入還是報支',summary:'收款渠道和款項性質要分開，會費、活動報名費與代墊報支不同。',steps:[],choiceHeading:'你要核對哪一種款項？',choices:[['會員繳會費','dues'],['民眾繳活動費','activity'],['返還代墊費用','expense']].map(([label,k])=>({label,question:raw+'；櫃檯確認款項:'+k}))};
 if(onlyExpense)return {...base,title:'返還代墊是支出，不要和收到的會費互抵',summary:'經核准的真實代墊報支是協會支出，不開給代墊人的協會收入收據；不要用會員繳的錢或私人錢包餘額直接相抵。',steps:[
   ['留下原始支出和還款紀錄','查章程或會內核准權限，留商家原憑證、代墊用途及金額、核准和公帳支付的紀錄。若先前混在一起，按實際收支對帳並更正，不補造單據。'],
   ['不要把私人餘額拿來抵帳','協會收入存團體帳戶、收入與支出各自記錄；不是先用私人錢包或會員付款餘額抵銷，再只記差額。']
 ],refs:[fin(5),fin(8),fin(16),fin(17)]};
 const steps=[],sources=[fin(5),fin(14),fin(16),fin(17),people];
 if(wallet){
   const isLine=/linepay/i.test(clean);
   steps.push(['行動支付先確認商家及團體帳戶，不用私人代收','法規沒有以品牌核准所有繳費工具。要先確認章程的繳法、業者是否受理這一類立案協會收此款、戶名與統編是否符合、何時可直接撥入符合規定的團體帳戶，以及有無平台留存款項；安排需符合隨收隨存，不以理事長私人帳戶或錢包代收後整批轉入。無法確認時，先用協會已可核對的正式團體帳戶。']);
   if(isLine){steps.push(['LINE Pay 的資料能查到哪裡','商家資料、款項撥入的帳戶及戶名需經業者審核。郵局依法開立的非營利團體戶，戶名可併列負責人和團體名稱，這和私人錢包不同；但不能僅據郵局能開立團體戶，就認定 LINE Pay 可核准該戶名或可收這個協會的會費，也不能從平台審核推定屏東縣府同意。']);sources.push(faq,post);}
   if(/私人|他自己|拿自己|自己的.{0,9}錢包/.test(clean)&&!/不是.{0,8}私人/.test(clean))steps.push(['如果已用私人錢包收了','不要繼續以私人錢包代收。保留逐筆付款、撥款、費用與退款交易證明，和協會帳戶對帳，並按事實補正相關帳務，不把私帳的彙總匯款當成全部原始收入紀錄。']);
 }
 if(bank&&!wallet)steps.push(['銀行轉帳請用團體帳戶','章程及團體有效繳費規定允許時，可告知會員匯到可核對的團體帳戶。不要轉到幹部私人帳戶；以銀行實際入款核對會員與款項。']);
 if(fee||pick==='dues')steps.push(['收到會費，仍開正式收據並留存根','轉帳或付款平台的通知不是團體開立的正式收據。按核備的標準與繳法，將年度、款項和付款紀錄對起來。']);
 if((fee&&event)||pick==='activity'||event){
  steps.push(['同一筆入帳，會費與活動費仍各自辨識','按真實款項、實際金額及入帳明細分列。開立憑證應能辨別每一項；活動費如涉及銷售，另查適用稅籍及發票規則，不把兩筆都當會費或捐款，也不假定必須或一定可開同一張。']);sources.push(tax);
 }
 if(diff)steps.push(['對帳時不要把撥款淨額當成會員繳額','例如會員繳會費 1,000 元、協會負擔平台費 30 元、團體帳戶收到 970 元，會費收據是 1,000 元，手續費 30 元另列，用付款及撥款明細和收費憑證核對。若手續費是會員另付、沒有付給協會，不算協會會費。']);
 if(refund)steps.push(['退款留能連回原交易的紀錄','核對退款原因、應退對象及金額、原付款與收據、核准及銀行或平台退回證明，按適用規則更正或作廢原憑證；不要只看退款抵掉另一筆後的淨額。']);
 if(wallet&&/linepay/i.test(clean)&&diff)sources.push(settlement);
 return {...base,title:'協會收款：正式收據與平台或銀行對帳分開',summary:wallet?(fee||pick==='dues'?'收到會費仍要開正式收據；':'先按實際收費與交易性質核對憑證；')+'是否可用這個行動支付，先核對團體帳戶、業者審核及撥款方式，不用私人錢包代收。':'先分款項，再按正式收據、交易憑證和實際入帳明細查對。',steps,refs:[...new Map(sources.map(x=>[x.source,x])).values()]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationFeeReconciliation=route;
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
const fin=(n)=>({title:'社會團體財務處理辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno='+n});
const people={title:'人民團體法第33條：經費來源與繳納方式',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=33'};
const faq={title:'LINE Pay 商家註冊與驗證說明',source:'https://pay.line.me/portal/tw/customer/faq?categoryId=regacct&page=0'};
const lineRefund={title:'LINE Pay：原交易、退款交易與後續撥款',source:'https://pay.line.me/portal/tw/customer/faq?categoryId=20211203'};
const settlement={title:'LINE Pay 商家款項與對帳說明',source:'https://pay.line.me/portal/tw/customer/faq?categoryId=account&page=1&size=10'};
const post={title:'中華郵政：非營利團體開戶及戶名',source:'https://www.post.gov.tw/post/internet/B_saving/index.jsp?ID=3010102'};
const tax={title:'加值型及非加值型營業稅法第32條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0340080&flno=32'};
const coLaw={title:'合作社法第17、35條：認股與社員名簿',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const cf={title:'合作社財務報表及經費處理準則第5、7條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050114'};
const common={direct:true,questionState:{focus:'cross-payment-reconciliation'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
const money='([0-9]+(?:,[0-9]{3})*(?:\\.[0-9]{1,2})?)元';
function amounts(txt){
 const get=l=>{const v=new RegExp('(?:'+l+')'+money,'i').exec(txt)?.[1];return v?Number(v.replaceAll(',','')):null;};
 const gross=get('(?:會員|社員|付款人)(?:已|實際)?(?:(?:用|透過|以)(?:linepay(?:money)?|街口|網銀|行動支付|電子支付|平台))?(?:付(?:了|款|的(?:就是)?)?|繳(?:了|交|納)?)|平台(?:實際)?收(?:了|到)')??get('(?:會費|股款|股金|應收)(?:為|是|共|金額為)?');
 const fee=get('(?:手續費|服務費)(?:為|是|共|金額為)?')??get('(?:扣了?|先扣)(?:手續費|服務費)?');
 const net=get('(?:銀行|團體帳戶|協會戶|合作社帳戶|實際撥款)(?:只|實際|實)?(?:收到|收了|實收|入帳|撥入)?')??get('(?:實收|實際收到|只入帳|撥入帳戶|入帳|撥付|淨額)(?:為|是)?');
 const grossCurrency=gross===null?null:Math.round(gross*100),feeCurrency=fee===null?null:Math.round(fee*100),netCurrency=net===null?null:Math.round(net*100);
 const verified= grossCurrency>0&&feeCurrency>0&&grossCurrency>feeCurrency;
 return {gross,fee,net:net??(verified?Math.round((gross-fee)*100)/100:null),ready:verified&&(netCurrency===null||grossCurrency-feeCurrency===netCurrency),conflict:verified&&netCurrency!==null&&grossCurrency-feeCurrency!==netCurrency};
}
const cash=x=>new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2}).format(x)+' 元';

const nToken='(?:[0-9]+(?:,[0-9]{3})*(?:\\.[0-9]{1,2})?|[零〇一二兩三四五六七八九十百千]+)';
function localNumber(s){
 if(!s)return null;
 if(/^[0-9]/.test(s)){const v=Number(s.replaceAll(',',''));return Number.isFinite(v)&&v<=100000000?v:null;}
 const w={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},u={十:10,百:100,千:1000};
 if(!/[十百千]/.test(s))return Number([...s].map(c=>w[c]).join(''))||0;
 let total=0,carry=null,last=10000;
 for(const c of s){if(c in u){if(u[c]>=last)return null;total+=(carry??1)*u[c];last=u[c];carry=null;}else if(c in w)carry=w[c];else return null;}
 return total+(carry??0);
}
function amountAround(s,pre,post=''){
 const m=new RegExp('(?:'+pre+')('+nToken+')(?![0-9.零〇一二兩三四五六七八九十百千萬億點])(?:元|塊)?'+post,'i').exec(s);
 return localNumber(m?.[1]);
}
const agree=(a,b)=>Math.abs(a-b)<.005;
function receiptScope(t,k){
 const val=(p,s)=>amountAround(t,p,s);
 const unit=val('(?:各自|各|每人)(?:都)?(?:實際)?(?:繳(?:了|納)?|付款?|付了)');
 const head=val('(?:協會|共有|來了|由|有|一共|總共|^)', '(?:位|名|個)(?:的)?會員')??val('(?:^|[,;。]|會費)', '(?:位|名|個)(?:的)?會員')??val('(?:合計|彙總|總計|共有)', '人(?=各|每|分別)');
 const grossDues=val('(?:常年)?會費(?:為|是|共|金額為)?')??val('(?:繳(?:了|納)?|付款?|實付)(?!款者)','(?:常年)?會費');
 const eventAmount=val('(?:活動報名(?:費|款)?|活動費|報名費|課程費)(?:為|是|共)?');
 const bankNet=val('(?:銀行(?:帳戶)?|協會帳戶|團體帳戶).{0,6}?(?:進來|剩下?|實收|入帳|撥入|收到|進帳)(?:只|了)?')??val('(?:實際入帳|合計入帳|入帳|淨額|實收)(?:只|了|為)?');
 const cost=val('平台.{0,4}另(?:外|行)?(?:向.{0,7})?收(?:取)?')??val('(?:扣了?|扣除|收取|另收)(?:平台)?(?:手續費|服務費)?')??val('(?:手續費|服務費)(?:為|是|共)?');
 const feeAlone=/(?:平台|業者).{0,12}(?:另(?:外|行)?(?:向.{0,6})?收|單獨收)|(?:手續費|服務費).{0,6}(?:會員另|付款人另)|會員.{0,8}另付/.test(t);
 const noFee=/免手續費|零手續費|沒有扣費|沒扣費|手續費(?:為|是)?0(?:元|[，,。；;]|$)/.test(t);
 const fee=cost??(noFee?0:null);
 const parties=/(?:各自|各|每人)(?:都)?(?:繳|付)|(?:多位|多名|不同|兩位|兩名|兩個|多人|哪幾位|幾位).{0,5}(?:會員|付款人)|[0-9一二兩三四五六七八九]+(?:位|名|個)會員/.test(t);
 const batch=/同(?:一)?批|合(?:開|成|計|併)|一張|彙整|一筆|逐筆|分開|歸戶/.test(t);
 const identify='保留逐筆付款人、款項種類、原額、交易序號及撥款批次的對照，再核對銀行；不要從銀行的一筆入帳反推只有一個人付款。';

 if(k.context&&/(?:退款|退費|全退|退回|取消交易)/.test(t)&&(k.coop||k.assoc&&k.fee&&!k.event)){
   const pending=/退款.{0,16}(?:申請中|仍審核|審核中|還在審核|還沒完成|尚未完成|沒有完成|沒完成|未完成|未成功|沒成功|並未成功|不成功|失敗|不確定|不知道)|還在審核|(?:尚未|還沒|並未|未|沒有)退款成功|尚未退款|未確認退款|預計.{0,5}退款|尚待.{0,5}退款|退款.{0,9}(?:未沖銷|未扣進)|不確定.{0,14}(?:扣|批次)|不知道.{0,14}(?:扣|批次)/.test(t);
   const posted=/已(?:經)?(?:成功|完成).{0,5}(?:退款|退費|全退|取消)|(?:退款|退費)(?:已|已經)(?:完成|成功)/.test(t);
   const applied=/(?:同(?:一)?批|本批|這期|本期|本次撥款).{0,17}(?:扣抵|扣除|扣掉|抵掉|沖銷)|(?:退款|退費).{0,13}(?:已沖銷|已扣入|已扣抵|已列).{0,8}(?:同(?:一)?批|本批|這期|本期)/.test(t);
   const multi=/昨天|前(?:一|筆)|舊(?:款|退款|交易)|跨日|前天|上期|另外|另繳|新款|前次/.test(t)&&(/今天|這次|本批|同(?:一)?批|撥款|新收|新款|入帳/.test(t));
   if(k.coop&&multi&&/貨款|買貨|商品|股金|股款/.test(t))return {...common,
     category:'合作社｜收款退款及對帳',title:'合作社分開核對原交易和退款，不用協會會費收據',
     summary:'同批撥款減少，不等於本批貨款未收。逐筆分開收款人、款項性質、退款原交易及銀行撥款，不套協會會費收據。',
     steps:[['貨款、股款各走自己的憑證','貨款按商品交易、稅籍，以及適用的發票或收據和退貨折讓程序辦理；若是股款則按合作社權益和社員認股資料記錄，不把兩種款項相抵。'],
       ['先核對退款是否已實際沖銷','以平台逐筆交易與撥款批次為憑；只有已完成而且確實列入該批的退款，才計入該批對帳。未核實的差額不要拿來改收據或當成社員少付款。']],
     refs:[coLaw,cf,tax,...(/linepay/i.test(t)?[lineRefund]:[])],trackFeeReconciliation:false};
   if(!k.coop&&(multi||pending&&(k.heldRefund||/這期|本期|本批|銀行.{0,9}批|撥款/.test(t)))){
     const newOne=val('(?:今天|這次|本次|今日)?另(?:外)?(?:繳(?:了|納)?|付(?:了)?|支付)(?:會費)?')??val('(?:本批|這期|本次)(?:新收|實收|新增)(?:會費)?');
     const refundAmt=val('已(?:經)?(?:成功|完成)(?:全額)?(?:退款|退費|全退|退回|退了)')??val('(?:退款|退費)(?:金額|額)?(?:為|是|共|了)?')??val('(?:已(?:經)?(?:成功|完成)?)(?:全退|退回|退了)');
     const deposit=bankNet??val('(?:銀行|團體帳戶|協會帳戶).{0,7}?(?:撥款|撥了|實入|淨收|收到)(?:為|是|只)?')??val('(?:撥款|實入|淨撥款)(?:為|是|只)?');
     const confirmed=!pending&&posted&&applied;
     const gross=head!==null&&head>=2&&head<=9999&&unit!==null?Math.round(head*unit*100)/100:newOne;
     const amountsKnown=confirmed&&gross!==null&&gross>0&&refundAmt>0&&fee!==null&&deposit!==null;
     const convertedFee=feeAlone?0:fee;
     const expect=amountsKnown?Math.round((gross-refundAmt-convertedFee)*100)/100:null;
     const detail=amountsKnown&&expect>=0&&agree(expect,deposit)?
       '若明細確認費用和舊退款都按所述處理：本批新繳 '+cash(gross)+'，扣已完成並列入同批的舊退款 '+cash(refundAmt)+(feeAlone?'，平台向付款人另外收的費用不算協會的收支':'，再扣協會實際負擔的手續費 '+cash(fee))+'，銀行入帳 '+cash(deposit)+'對得上。淨額只是批次對帳，不用來決定哪位會員的收據。':
       amountsKnown?'已核的數字仍不能和銀行批次對上；先比對退款、費用、其他交易及撥款，不能拿差額當會費。':
       confirmed?'逐筆找本批新款、該批實際沖銷的舊退款、協會負擔的費用與銀行撥款後再核對。不把別批退款算進來。':
       '退款還在申請、審核、未成功或扣在哪一批不明時，先查退款狀態、交易編號及撥款明細，不先從本批扣除，也不按銀行數字開收據。';
     const payer=gross!==null&&gross>0?(head!==null&&head>=2&&unit!==null?'若 '+head+' 位會員各實繳 '+cash(unit)+'，按每一位實際繳交的會費各自開正式收據並留存根，不把整批合成一張，也不因另一筆退款減少任何一人的會費。':'新付款人實繳 '+cash(gross)+'會費，仍按這一筆開正式收據並留存根；即使本批撥款為 0，也不是沒有收款。'):
       '新付款人確實繳會費，就按已核實的該筆款開正式收據並留存根，即使其他退款使本批入帳減少；不由差額倒推付款人或金額。';
     return {...common,category:'協會會務｜退款、撥款及收據',title:'新會員會費與舊款退款分開，不按撥款淨額開收據',
       summary:pending?'先核對退款是否真的完成及落在哪批。新會員會費與舊交易的退款分開，不按銀行差額開收據。':'本批新繳會費和退給前一筆付款人的款項，是兩段交易。帳務可核對同一批的金流，但不能改成同一人的收據。',
       steps:[['先按付款人開收據',payer],['把退款掛回原付款人和原憑證','保留原付款、原收據／存根、退款理由、核准、退款日期及交易號碼，對回原交易號碼與該批撥款。確認全退或部分退後才按適用規定作廢或更正原憑證；不要刪原記錄，也不要作廢新付款人的收據。'],['這期銀行數字怎麼對',detail],
         ...(/linepay/i.test(t)?[['LINE Pay 說明的跨日退款','退款有自己的交易號碼，須連回原交易。若平台明細確認跨日沖銷後才撥款，可按該批實況對帳；不是所有平台一律一樣。']]:[]),
         ['對帳不等於允許先抵銷或暫存','財務處理仍應按隨收隨存、不得收支坐抵辦理。這裡是如實核對已發生的款項，不等於縣府核准某支付平台、暫存或扣費方式。可用商家約定、憑證和撥款明細向屏東縣承辦確認。']],
       refs:[fin(5),fin(7),fin(16),fin(17),...(/linepay/i.test(t)?[lineRefund]:[])],trackFeeReconciliation:{kind:'dues',refundScope:true}};
   }
 }

 if(k.coop&&k.context&&/股金|股款|認股/.test(t)&&/買貨|買東西|購物|商品|銷貨|貨款/.test(t)&&batch){
   const equity=val('(?:股金|股款|認股款)(?:為|是)?'), goods=val('(?:買貨|貨款|商品款)(?:為|是)?');
   const detail=equity!==null&&goods!==null ? '已提供的股金 '+cash(equity)+' 和貨款 '+cash(goods)+' 要記到各自的社員／交易。' : '先核對每筆股款入股紀錄與實際購貨交易。';
   const deposit=bankNet??val('(?:同時|合計|一起)入(?:帳)?');
   const reconcile=deposit!==null&&equity!==null&&goods!==null&&fee!==null ?
     (agree(equity+goods-fee,deposit) ? '兩筆合計 '+cash(equity+goods)+(fee===0?'，平台未扣費':'，平台費 '+cash(fee)+'須依實際負擔核對')+'，與銀行進來的 '+cash(deposit)+'對得上。' : '金額對不起來，先核對退款、費用與入帳紀錄，不猜是誰少付。'):'用平台逐筆款項與銀行撥款相互核對，未知的費用另查。';
   return {...common,category:'合作社｜股金與商品交易',title:'先分社員和款項，不把股金及貨款合開為會費',summary:detail,steps:[
     ['區分股金與買貨','股金是合作社的權益，與認股、社員名簿及繳款憑證核對；買貨另按商品交易、稅籍及適用的發票或收據規則辦理。不同付款人的股金和貨款不能合開一張協會會費收據。'],
     ['同批撥款只是對帳',reconcile+identify]
   ],refs:[coLaw,cf,tax],trackFeeReconciliation:false};
 }
 if(!k.assoc||!k.fee||!k.context)return null;
 const category='協會會務｜收款、對帳及憑證';
 const base={...common,category,trackFeeReconciliation:{kind:k.event?null:'dues',receiptScope:true}};
 const refs=[fin(5),fin(7),fin(14),fin(16),fin(17),people];
 const policy=['對帳不是核准支付工具','若涉及平台扣費、暫存或淨額撥款，請用實際商家契約和撥款流程向屏東縣承辦確認。不能用已入帳或會開收據推定可使用某個平台或可先扣費。'];
 const bank=bankNet??val('(?:銀行|團體帳戶).{0,7}?(?:實入|餘|淨收|進|收)(?:了)?');
 if(parties&&batch&&!k.event){
   const total=head!==null&&unit!==null&&head>=2&&head<=9999?Math.round(head*unit*100)/100:null;
   const first=total!==null ? head+' 位會員各實繳 '+cash(unit)+'，合計 '+cash(total)+'。合計只供對帳，會費收據按各付款人與實際會費核對。' : '請先按每位會員逐筆核對實繳，不要把不同人的付款用一張收據開成同一筆。';
   const known=total!==null&&bank!==null&&fee!==null;
   const after=known ? (feeAlone ? (agree(total,bank)?'會費合計和實入均為 '+cash(bank)+'。平台向會員另外收的費用，不列入協會的會費或自身支出。':'銀行數字仍有差額，不能拿另外收的費用替協會解釋；先查撥款明細。') : agree(total-fee,bank)?(fee===0?'未扣平台費時，應核對與銀行 '+cash(bank)+'一致。':'若 '+cash(fee)+'由協會負擔，另列有憑證的平台費，銀行實入 '+cash(bank)+'只用來對帳。'):'金額加減對不起來，先核對扣費、退款和其他調整，不直接認定合計可開收據。') : '先核對逐筆付款及實扣費用由誰負擔，收據不按銀行淨額，也不以批次撥款代替逐筆資料。';
   return {...base,title:'多人會費逐人核對，不共開一張批次收據',summary:first,steps:[['分開收據和批次撥款',after+identify],...(k.wallet?[policy]:[])],refs};
 }
 if(k.event&&(grossDues!==null||eventAmount!==null)&&/(?:同(?:一|個)|一次|一筆|全寫|分開|各列|兩項|兩筆|憑證|收據)/.test(t)){
   const known=grossDues!==null&&eventAmount!==null;
   const total=known?grossDues+eventAmount:null;
   const rendered=!known?'先看逐筆收費明細，分開會費和活動費，不把兩項都開成會費。':'會費 '+cash(grossDues)+' 與活動報名 '+cash(eventAmount)+'，合計 '+cash(total)+'。即使同刷一筆，不能把合計全寫成會費。';
   const pricing=known&&bank!==null&&fee!==null ? (feeAlone ? (agree(total,bank)?'平台另外收取且未付給協會的費用不列作團體收入或支出；從入帳 '+cash(bank)+'核對實際收到兩項。':'另收費不應直接拿來解釋銀行差額；先查平台交易與撥款逐筆明細。') : agree(total-fee,bank)?(fee===0?'本批未扣費，銀行 '+cash(bank)+'對照兩項合計。':'若協會負擔 '+cash(fee)+'手續費，和兩項收入分開記，實入 '+cash(bank)+'作為對帳數字。'):'金額對不起來，先查退款、平台費與撥款明細。'):'沒有足夠數字時，用收費明細分列兩項，再確認費用負擔與入帳。';
   return {...base,title:'會費和活動費分列，不把合計當會費',summary:rendered,steps:[['分開款項和憑證','會費按實收開正式收據並留存根。活動費先辨別是否為銷售和是否依規定應開發票，不能保證同一張收據或用會費收據取代。'],['再核對平台費與實入',pricing],...(/退款|退費|退回/.test(t)?[['有退款再另對原交易','核對退款原因、對象及金額，留原付款、原收據與平台退款紀錄，依法更正，不用淨額補猜。']]:[]),...(k.wallet?[policy]:[])],refs:[...refs,tax]};
 }
 if(feeAlone&&grossDues!==null){
   const exact=bank!==null&&agree(grossDues,bank);
   return {...base,title:'平台另向會員收的費用，不算協會會費',summary:'若平台另向會員收費、未把該費用交給協會，且協會沒有負擔這筆費用，會費收據按實收會費 '+cash(grossDues)+'開立，不含平台另收款。',steps:[
      ['分開會員總付與協會收款',(fee!==null?'另收 '+cash(fee)+'不是協會自己的平台費支出（在上述前提下）。':'先查平台向會員另收的費用不在協會款項內。')+(exact?'協會銀行入帳 '+cash(bank)+'可和該筆會費對上。':'若銀行還有差額，核對退款、其他費用與交易明細，不能只靠會員總付倒推。')],policy
   ],refs};
 }
 const actualDues=val('(?:會員|付款人)(?:已|實際|實際上|確實)?(?:用(?:linepay|街口|平台|行動支付))?(?:付(?:了|交)?|繳(?:了|納|交)?|實付|實繳)(?:的)?(?:會費)?')??val('(?:實收會費|會費實收|實際會費)(?:為|是)?')??val('(?:會費)(?:會員)?(?:已繳|實繳|實付|實收)(?:為|是)?');
 const ownFee=/(?:協會|社會團體|團體|公帳|我們|本會)(?:自己|這邊|這方)?(?:另(?:外|行)?|實際|自行|已經|已|來)?(?:負擔|支付|付|出了|出|被扣).{0,12}(?:手續費|服務費|平台費)|(?:手續費|服務費|平台費).{0,12}(?:由|是)(?:協會|社會團體|團體|我們|本會)(?:自己)?(?:負擔|支付|付|出)/.test(t);
 if(!k.event&&!parties&&!/退款|退費|退回|代墊|私人錢包|個人錢包/.test(t)&&actualDues>0&&(ownFee||noFee)){
   const exactFee=fee??val('(?:協會|團體|我們|本會)(?:自己|這邊)?(?:另|自行)?(?:出|出了|付|付了|支付|負擔)', '(?:的)?(?:手續費|服務費|平台費)');
   const documented=exactFee!==null&&bank!==null;
   const feeText=exactFee===null?'平台費由協會負擔，但還需要查實扣費金額與憑證，不把入帳差額當成費用。':
     exactFee===0?'沒有平台費，不另外列一筆平台費。':'協會實際負擔的手續費 '+cash(exactFee)+'，按憑證另列支出，不從會費收入中直接減掉。';
   const bankText=bank===null?'另核對銀行實入與撥款紀錄。':documented&&agree(actualDues-exactFee,bank)?'銀行實入 '+cash(bank)+'，這是對帳數字，不是收據金額。':
     '銀行實入 '+cash(bank)+'，'+(documented?'和提供的收款、費用不相符；先核對退款、合批或其他調整。':'須再與平台明細核對。');
   return {...base,title:'會費收據、平台費用及銀行實入分開',summary:'會員實繳 '+cash(actualDues)+'，按實收會費開正式收據、留存根，會費收入記 '+cash(actualDues)+'。'+feeText+' '+bankText,
     steps:[['留存三方對帳憑證','留會員付款明細、平台費用憑證、撥款明細及銀行入帳證明，按同一筆交易核對。'],['收支不能坐抵','協會收入以隨收隨存為原則，不得收支坐抵。'],policy],refs};
 }
 if(noFee&&grossDues!==null&&bank!==null&&!k.event){
   return {...base,title:'沒有扣費時，按已核實的會費對帳',summary:agree(grossDues,bank)?'若確為同一位會員繳的會費，沒有平台費，會費收據按 '+cash(grossDues)+'開立，與團體帳戶入帳相核對。':'會費和銀行數字不同；無平台費時，先查是否有退款、合批或其他調整，不直接認定收據金額。',steps:[['保留逐筆付款資訊',identify],...(k.wallet?[policy]:[])],refs};
 }
 return null;
}

function route(question,prior=false){
 const raw=String(question??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>550)return null;
 const pick=/;櫃檯確認款項:(dues|activity|expense)$/.exec(t)?.[1];
 const clean=t.replace(/;櫃檯確認款項:[a-z]+$/,'').replace(/(?:不是|並非)(?:一般)?(?:協會|合作社|公會)(?=[,;。]|$)/g,'');
 if(/信用合作社|信合社|商業同業公會|工業同業公會|商業公會|商業會|職業公會|工會|基金會|勸募|對外捐款|純捐款|捐款收據|不特定.{0,8}(?:募款|捐款)|(?:網路|線上|公開).{0,6}募款|政治獻金|選舉|停權|除名/.test(clean))return null;
 const wallet=/用平台|刷卡|平台代收|平台.{0,12}(?:扣|另收|另外|未扣|沒扣)|linepay(?:money)?|街口|行動支付|電子支付|私人錢包|個人錢包|手機付款|平台.{0,8}(?:收款|收了|撥款|手續費|扣款|簽約)|平台代收/i.test(clean);
 const bank=/銀行|實入|轉帳|匯款|網銀|入帳|公帳|帳戶|戶頭|對帳/.test(clean);
 const fee=/會費|入會費/.test(clean);
 const event=/報名(?:費|款)|活動報名|活動(?:費|款)|課程(?:費|款)|收費(?:上課|講座)|課程分開/.test(clean);
 const expense=(/代墊|墊付|墊款|報支|報帳還/.test(clean)&&/還|報支|核銷|報帳|憑證|收據|抵/.test(clean));
 const refund=/退款|退費|退回/.test(clean);
 const diff=/手續費|服務費|撥款|少了|扣了|扣[0-9]|原額|實收(?:額|金額)|淨額|整批/.test(clean);
 const written=/收據|憑證|發票|留根|按帳|記帳|開(?:同一|一)張|淨額開|銀行數字開|撥款金額開/.test(clean);
 const knownAssoc=/協會|社會團體|人民團體|社團法人/.test(clean);
 const correction=prior&&/^(?:更正|補充|不是|其實|那|我剛才|同一個人|同一名會員|同一位會員)/.test(clean)&&!/換一題|換個題|另問|新題|不同團體/.test(clean);
 const hinted=correction&&typeof prior==='object'?prior.kind:null;
 const typed=pick||(expense&&/不是會費|不是活動/.test(clean)?'expense':fee&&!event?'dues':event&&!fee?'activity':!fee&&!event&&!expense?hinted:null);
 const arithmetic=amounts(clean);
 const deductionRule=['帳務紀錄不等於允許先扣手續費','社會團體財務處理辦法第16條要求隨收隨存、不得收支坐抵。逐筆分列和對帳，是把已發生的交易如實記下；不代表該平台允許暫存、先扣費或淨額撥款的流程已獲主管機關同意。請持商家契約、撥款週期、費用負擔及憑證向屏東縣承辦確認；不確定時先使用合規的團體帳戶。'];
 const coop=/合作社|社員股金/.test(clean);
 const cross=receiptScope(clean,{assoc:knownAssoc||!!correction,coop,fee:fee||typed==='dues',event,wallet,heldRefund:!!(correction&&prior?.refundScope),context:(wallet||bank)&&written});
 if(cross)return cross;
 if(coop){
  if(!(bank||wallet)||!/股金|股款|認股/.test(clean)||!diff&&!written)return null;
  if(!/商品|買東西|購物|銷售/.test(clean)){
   return {...common,category:'合作社｜股款收付與憑證',title:'合作社股款是權益，不套協會的會費收據',summary:'先把社員實際繳交的股款、平台費用與銀行入帳分開，不因平台扣費就直接認定社員少繳或已繳清。',steps:[
    ['先核對款項及平台費用負擔',arithmetic.ready?'若社員實繳股款'+cash(arithmetic.gross)+'、手續費'+cash(arithmetic.fee)+'由合作社負擔，則股款、費用與淨撥款'+cash(arithmetic.net)+'分開核對；若手續費由社員另付，不能當成社股。':arithmetic.conflict?'提供的金額加減對不起來；先核對逐筆明細、退款和其他扣款，不任意算作股金已繳清。':'先對照認股記錄、社員實際支付、平台扣款及銀行實收。'],
    ['按合作社帳務、社員名簿與憑證辦理','股款列入權益，與營業收入及平台費用分開；按已確認的實收、實際負擔與名簿如實記錄。保留平台交易、費用憑證與銀行明細。這不表示平台扣費或撥款方式已獲准；另按合作社的財務規範、章程及主管機關要求確認。']
   ],refs:[coLaw,cf],trackFeeReconciliation:false};
  }
  return {...common,category:'合作社｜股金與商品交易',title:'股金不是會費，和購買商品分開入帳',summary:'同一筆轉帳裡如果含社員繳股款和購物款，應分開核對，不照一般協會會費收據辦理。',steps:[
    ['拆對付款與憑證','按股款與商品各自留原始憑證和對帳明細；對照約定付款、實際入帳與誰負擔手續費，不把差額當成股金已少繳或已經付清。'],
    ['商品交易另有稅務規則','商品項目依合作社類型、交易對象及國稅局核定，確認適用的營業稅與依法應開的憑證；不以股金收款紀錄取代。']
  ],refs:[cf,tax],trackFeeReconciliation:false};
 }
 if(!knownAssoc&&!correction&&!pick)return null;
 const unknownBatch=knownAssoc&&bank&&written&&/同(?:一)?批|合計|彙總|同一筆/.test(clean)&&/不同人|兩人|多人|各付|各繳|手續費/.test(clean);
 if(!(wallet||(bank&&(fee||event||expense||typed||unknownBatch)))&&!pick)return null;
 if(!fee&&!event&&!expense&&!pick&&!diff&&!written)return null;
 const onlyExpense=typed==='expense'||expense&&(/不是會費|不是活動|(?:協會|公帳).{0,8}還/.test(clean)||!fee&&!event);
 const choice=!typed&&!fee&&!event&&!expense;
 const category='協會會務｜收款、對帳及憑證';
 const base={...common,category,trackFeeReconciliation:{kind:typed}};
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
   if(/私人錢包|個人錢包|他自己|拿自己|自己的.{0,9}錢包/.test(clean)&&!/(?:不是|不經|不用|沒經過|沒有用|未使用).{0,8}(?:私人|個人)錢包/.test(clean))steps.push(['如果已用私人錢包收了','不要繼續以私人錢包代收。保留逐筆付款、撥款、費用與退款交易證明，和協會帳戶對帳，並按事實補正相關帳務，不把私帳的彙總匯款當成全部原始收入紀錄。']);
 }
 if(bank&&!wallet)steps.push(['銀行轉帳請用團體帳戶','章程及團體有效繳費規定允許時，可告知會員匯到可核對的團體帳戶。不要轉到幹部私人帳戶；以銀行實際入款核對會員與款項。']);
 if(fee||typed==='dues')steps.push(['收到會費，仍開正式收據並留存根','轉帳或付款平台的通知不是團體開立的正式收據。按核備的標準與繳法，將年度、款項和付款紀錄對起來。正式收據寫已核實的實際會費，不把平台或私帳轉出的淨額當成會員只繳的金額。']);
 if((fee&&event)||typed==='activity'||event){
  steps.push(['同一筆入帳，會費與活動費仍各自辨識','按真實款項、實際金額及入帳明細分列。開立憑證應能辨別每一項；活動費如涉及銷售，另查適用稅籍及發票規則，不把兩筆都當會費或捐款，也不假定必須或一定可開同一張。']);sources.push(tax);
 }
 if(!event&&diff&&(arithmetic.ready||arithmetic.conflict)&&(fee||typed==='dues'||typed==='activity'||event)){
  const item=(fee||typed==='dues')&&!event?'會費':'實際費用';
  steps.push(['對照付款總額、費用和入帳',arithmetic.conflict?'你提供的金額對不起來，先核交易明細（含撥款、手續費、退款或其他扣款），不要猜差額來源。':'若經查這筆'+item+'確實付了'+cash(arithmetic.gross)+'，且平台手續費'+cash(arithmetic.fee)+'由協會負擔，按實際'+item+'開正式收據 '+cash(arithmetic.gross)+'，另列手續費 '+cash(arithmetic.fee)+'，銀行撥入的 '+cash(arithmetic.net)+'用來核對淨額。若手續費是付款人另外給平台，不能列入協會的收據金額。']);
 }else if(diff&&arithmetic.net!==null)steps.push(['只知道銀行入帳，不夠確定收據金額','請核對付款人實際付了多少、手續費由誰負擔，以及退款或其他扣款。不要看到銀行入帳'+cash(arithmetic.net)+'就拿這個數字開收據。']);
 else if(diff)steps.push(['對帳時不要把撥款淨額當成會員繳額','例如會員繳會費 1,000 元、協會負擔平台費 30 元、團體帳戶收到 970 元，會費收據是 1,000 元，手續費 30 元另列，用付款及撥款明細和收費憑證核對。若手續費是會員另付、沒有付給協會，不算協會會費。']);
 if(wallet&&diff){steps.push(deductionRule);sources.push(fin(20),fin(21));}
 if(refund)steps.push(['退款留能連回原交易的紀錄','核對退款原因、應退對象及金額、原付款與收據、核准及銀行或平台退回證明，按適用規則更正或作廢原憑證；不要只看退款抵掉另一筆後的淨額。']);
 if(wallet&&/linepay/i.test(clean)&&diff)sources.push(settlement);
 return {...base,title:'協會收款：正式收據與平台或銀行對帳分開',summary:wallet?(fee||typed==='dues'?'收到會費仍要開正式收據；':'先按實際收費與交易性質核對憑證；')+'是否可用這個行動支付，先核對團體帳戶、業者審核及撥款方式，不用私人錢包代收。':'先分款項，再按正式收據、交易憑證和實際入帳明細查對。',steps,refs:[...new Map(sources.map(x=>[x.source,x])).values()]};
}
// Ordinary associations: keep receipts, bank withdrawals and annual consolidation distinct.
function associationFinancialControls(q, prior){
 let t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>440||/^(?:換題|另問|新問題|換個問題)/.test(t))return null;
 t=t.replace(/(?:並?不是|不屬於)(?:工商公會|工商團體|商業同業公會|合作社|勸募)(?=[,，。;；、]|是|而)/g,'');
 if(/(?:沒說|不確定|不知道).{0,9}(?:一般協會|社會團體).{0,8}(?:還是|或是)(?:商業同業公會|工商團體)/.test(t)&&/收據|存根/.test(t)&&/提(?:用|領)?存款|提款|領款憑證/.test(t)){
  return {direct:true,category:'團體財務｜先分適用規則',title:'先確認是一般協會，還是商業同業公會',summary:'你問的是團體收入要用什麼收據，以及領款憑證誰要蓋章。請先確認立案證書所列的團體類型；這兩類財務規定不同，不先套用一般協會的三方蓋章規則。',refs:[fin(17),{title:'工商團體財務處理辦法',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050106'}],questionState:{focus:'cross-association-financial-controls'}};
 }
 if(/工商公會|工商團體|商業(?:同業)?公會|合作社|公益勸募|支付命令|支付平台|手續費|LINEPay|信用卡|退費|保管年限|銷毀|核銷|勸募/.test(t))return null;
 const social=/一般(?:社會團體|協會)|普通(?:社會團體|協會)|(?:我們|本)協會/.test(t);
 const statedFollow=prior?.financialControls===true&&/^(?:更正|補充|那)/.test(t);
 if(!social&&!statedFollow)return null;
 const receipts=/收據|存根/.test(t)&&/收入|收費|活動費|報名費|要開|要留/.test(t);
 const withdrawal=/提(?:用|領)?存款|領存款|帳戶.{0,7}(?:領錢|提款)|領款憑證/.test(t)&&!/沒有要領存款|不要領存款|不是問領存款/.test(t);
 const staff=/編制不足|人力不夠|人力不足|其他工作人員兼|兼(?:辦)?會計.*出納/.test(t);
 const report=/(?:常設|臨時).{0,14}(?:辦事處|委員會|小組|工作組)|(?:辦事處|委員會|小組).{0,15}(?:合併報表|常設)/.test(t)&&/合併|年終|年底|年度終了|報表/.test(t);
 const temporary=/不是常設|臨時成立|短期.{0,5}(?:小組|工作組)/.test(t);
 if([receipts,withdrawal,staff,report].filter(Boolean).length<2)return null;
 const steps=[];
 if(receipts)steps.push(['活動收入要開收據，也要留存根','依第17條，收入應開正式收據並留存根備查；確認實際收款與款項性質，再依團體帳務記錄。']);
 if(withdrawal)steps.push(['從團體帳戶提用存款，不能一人蓋章','由團體負責人、秘書長或總幹事，以及財務人員，三方在領款憑證上共同蓋章。']);
 if(staff)steps.push(['財務原則專任，編制不足可兼辦','財務人員辦理會計、出納及財物管理；團體編制不足時，得由其他工作人員兼辦。']);
 if(report)steps.push(['分清常設組織和臨時工作組',temporary?'已說明是臨時工作組，不直接套用第18條的常設內部組織合併報表規定；其收支仍按本會帳務記錄，不得漏列。':'常設的辦事處、委員會、小組或其他內部作業組織，由團體在會計年度終了時編製合併報表，不是各交一份就算完成。']);
 return {direct:true,category:'一般社會團體｜財務作業',title:'收據、提用存款與年終報表是不同程序',
  summary:steps.map(x=>x[1]).join('\n\n'),steps,refs:[fin(17),...(report?[fin(18)]:[])],financialControlsContext:{financialControls:true},questionState:{focus:'cross-association-financial-controls'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,associationFinancialControls};return;}
root.verifiedAssociationFeeReconciliation=route;
root.verifiedAssociationFinancialControls=associationFinancialControls;
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
const law=n=>({title:'統一發票使用辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0340082&flno='+n});
const p={title:'屏東縣政府對民間團體補助經費作業要點',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
const act={label:'聯絡承辦',view:'contact',sub:''};
function route(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>390||/地價稅|申報個人綜所稅|捐贈抵稅|營業稅扣抵算多少|不需要報補助|不涉及補助|不是要核銷|不是來問核銷|找不到發票|發票遺失|沒拿到憑證/.test(t))return null;
 const voucher=/統一發票|(?:店家|商家|廠商|營業人).{0,14}(?:開(?:的)?發票|開[^。]{0,10}發票)|(?:店家|商家|廠商|營業人)(?:的)?發票|有統編的發票|電子發票/.test(t);
 const receipt=/收據|領款單/.test(t);
 const wrong=/買受人.{0,10}(?:錯|寫成|開成)|抬頭.{0,9}(?:錯|誤|開成|寫成)|(?:統編|統一編號|買受人名稱).{0,8}(?:填錯|寫錯|開錯|有誤)|(?:開|寫|印)(?:錯|成).{0,8}(?:抬頭|買受人|理事長)|抬頭寫錯|發票.{0,9}開成理事長/.test(t);
 const recipientMismatch=voucher&&/(?:統編|統一編號|買受人|抬頭).{0,7}(?:是|填的|留的|寫的是|開為|竟是).{0,9}(?:理事長|幹部|負責人|另一間公司|別的公司)/.test(t);
 const seal=/漏(?:蓋|用)章|漏(?:蓋|用)印|沒(?:有)?蓋章|忘了蓋章|章戳沒蓋|開立者.{0,5}章.{0,4}沒蓋|少了章|少蓋一個章|(?:收據|領款單).{0,8}(?:沒章|無章)/.test(t);
 const grant=/補助|核銷|(?:送|拿).{0,5}(?:去)?報|已送件|已送過|撥款|受理機關/.test(t);
 const delivered=/已送|送出去了|已經送|已報|送核銷了|還沒撥|已交出去|已繳交/.test(t);
 const steps=[],refs=[];
 const add=(h,b)=>steps.push([h,b]);
 let title,summary;
 if(voucher&&(wrong||recipientMismatch)&&grant&&!/不是(?:店家開的)?(?:統一|電子)發票|非統一發票/.test(t)){
  title='統一發票的買受人寫錯：請原開立店家另行開立';
  summary='先別拿寫錯買受人的發票直接核銷，也不要自己把抬頭改成協會。如果寫錯的是這種發票依法應記載的買受人資料，請原開立的營業人依規定另行開立。';
  if(recipientMismatch&&!wrong)summary='先比對原核定團體、真正買受人和發票統編。如果該公司不是正確買受人，依法應記載的統編有誤，請原開立營業人另行開立，不要自己改。';
  add('備妥原發票和正確資料給開立店家','核對真正的交易買受人與原補助核定團體，確認正確名稱、統一編號與日期。需要更正時，由原店家依紙本或電子發票程序處理原發票並另行開立。開發票的人和提出核銷的人不是同一角色，不能代店家塗改、補蓋章或倒填。');refs.push(law(9),law(24));
 }else if(!voucher&&/發票/.test(t)&&wrong&&grant&&!/不是(?:店家開的)?(?:統一|電子)發票|非統一發票/.test(t)){
  title='先別自行改抬頭：請原開立人核對憑據類型';
  summary='先不要自行塗改。請原開立人確認憑據類型：統一發票依法應記載的買受人資料若有誤，由原開立營業人另行開立；若只是其他收據，請原開立人按受理機關要求補正。';
  add('先核對買受人與補助案','比對交易事實、核定團體及正確憑證抬頭，切勿把不是真正買受人的名稱強行改入。');refs.push(law(9),law(24));
 }else if(receipt&&seal&&grant&&!voucher){
  title='收據漏章：先找原開立人，已送件再確認補正方式';
  summary='先確認收據是你們團體自己開的，還是別人開給你們的。別代原開立人補章或把舊收據當成已補正。由原開立人按正式程序確認如何補章、補正或另開，並保留原件和日期。';
  add('不要改已送出去的原件','若是團體自己開立的領款收據，由有權用印的人依團體及受理機關要求處理，不要自行仿刻、代章或倒填。若是外部開的支出收據，找原開立人確認。');
 }else return null;
 if(grant){
  add(delivered?'已送件但有錯，先對照原案':'送件前先把正確憑證備齊',delivered?'保留原送件證明、受理日期及錯的原憑證，用原案件編號向原補助機關確認怎麼補正或換件及期限，不一律另起整份核銷案，也不先假設可用舊件核銷。':'將原憑證處理記錄、正確憑證和原交易證明對應。請以該補助核定函與承辦正式要求為準；活動已辦完也不能拿有誤的憑證先過關。');
  if(voucher&&receipt&&seal&&/(?:領款|另外|也|同時|又)/.test(t)){
   add('領款收據漏章，另由原開立人補正','領款收據是另一份文件。如果原開立人是你們團體，交由有權用印的人按原受理程序補正；如果是別人開的，找原開立人，不要代蓋。已送件請先用原案件一次向原補助機關核對兩份缺件的送補方式及期限，再分別請原開立人處理；不自行猜一份必須先於另一份補完。');
  }
  if(/屏東|縣府/.test(t))refs.push(p);
 }
 return {direct:true,guarded:true,category:'補助｜憑證錯誤與核銷補正',title,summary,steps,refs,actions:[act],questionState:{focus:'compound'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedExpenseVoucherCorrection=route;
})(typeof window!=='undefined'?window:globalThis);


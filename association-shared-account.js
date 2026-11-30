(function(root){
 "use strict";
 const org=/(?:協會|社會團體)/;
 const other=/合作社|工業會|商業同業公會|職業公會|職業工會|社區發展協會/;
 const separate=/(?:兩|二|2|不同|各自立案的兩|兩個各自立案的)(?:個|家|間|個各自立案的|個不同的)?(?:獨立的|社會團體的)?(?:協會|社會團體)|另(?:一|個)(?:個|家|間)?(?:協會|社會團體)|不同(?:的)?協會|各自立案|別(?:家協會|會|的協會)|各有(?:立案|章程)|兩個(?:都|也|各自)有(?:立案|章程)/;
 const pooled=/(?:共用|共借|合用|借用|共走|用同一(?:個|本|戶)|同一(?:個|本|戶)|同個|同一套|都匯(?:到|進)|代收|混在一起|集中收|借(?:用|來|給)?).{0,10}(?:帳戶|賬戶|銀行戶頭|戶頭|存摺)|(?:帳戶|賬戶|銀行戶頭|戶頭).{0,10}(?:共用|代收|借給|一起用|共管)|(?:匯|存)到(?:另(?:一|個)|別家|別的).{0,6}(?:帳戶|戶頭)/;
 const narrowCross=/(?:(?:不是|而不是|並非)(?:同一|同個|我們是)(?:個)?(?:協會|社會團體)[^，；。]{0,12})/g;
 function verifiedAssociationSharedAccount(question, prior){
   const q=String(question||"").replace(/\s+/g,"").replace(narrowCross,"");
   const stripped=q.replace(/(?:不是|並非)(?:商業同業公會|工業會|職業公會|職業工會|合作社|社區發展協會)/g,"");
   if(prior&&/^(?:那|如果|但|所以|請問|可是)?(?:我們)?(?:已經|之前已經|上週已經|已經先|已|先前已|昨天已經)(?:匯錯|混收|收進同一個帳戶|用同一個帳戶(?:收款)?|把錢混在一起)(?:了)?[，、]?(?:怎麼辦|要怎麼改|可以補救嗎|怎樣補救)?[？?。]?$/.test(q)){
     return verifiedAssociationSharedAccount(prior+"；本會已經混收");
   }
   if(!org.test(q)||!separate.test(q)||!pooled.test(q)||other.test(stripped))return null;
   const already=/(?:已|曾|剛才|上週|昨天|上個月)(?:經|有|先|把|用|收到|經用|經混收|匯|入帳|收|轉|借)/.test(q);
   return {category:"財務與會費",title:"兩個各自立案的協會：各自收款、開收據與做帳",
   summary:"即使是同一位理事長，也不宜用同一個帳戶或借用另一個協會的帳戶收各自的會費。請以各協會自己的名義收款、存款、開正式收據、留存根並記帳；月底再拆成兩本帳，不等於一開始就把兩個團體的款項分清楚。",
   notes:[
     "《社會團體財務處理辦法》第16條規定收入的存放方式及不得收支坐抵，沒有明文說兩個獨立協會可否共用帳戶，也沒有規定提出共用申請就能核准。若有特殊安排，請先向縣府承辦確認；尚未確認前不要混收。",
     "同一人協助管理不代表能共用帳戶、收據或憑證；兩會各自的款項、收據存根、憑證及年度決算要能對回自己的帳。正常的年度報備與是否能共用帳戶，是兩件事。",
     already?"如果已經混收，先停止新增混收，保留原始對帳單和收據，逐筆確認款項歸屬，請兩會各自的財務人員與監事會核對，再向主管機關及往來金融機構確認如何更正及分帳，不要自行沖銷或倒填收據。":"如果是同一協會的兩個活動，或是同一協會內部的分組，不能直接套用兩個獨立團體的做法；先確認立案主體和實際款項。"
   ],refs:[{label:"全國法規資料庫：社會團體財務處理辦法第11、14、16、17、18及22條",url:"https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097"}],actions:[{label:"聯絡承辦",view:"contact",sub:""}]};
 }
 root.verifiedAssociationSharedAccount=verifiedAssociationSharedAccount;
 if(typeof module==="object"&&module.exports)module.exports=verifiedAssociationSharedAccount;
})(typeof window==="object"?window:globalThis);

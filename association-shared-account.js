(function(root){
 "use strict";
 const org=/(?:協會|社會團體)/;
 const other=/合作社|工業會|商業同業公會|職業公會|職業工會|社區發展協會/;
 const separate=/(?:兩|二|2|不同|各自立案的兩|兩個各自立案的)(?:個|家|間|個各自立案的|個不同的)?(?:獨立的|社會團體的)?(?:協會|社會團體)|另(?:一|個)(?:個|家|間)?(?:協會|社會團體)|不同(?:的)?協會|各自立案|別(?:家協會|會|的協會)|各有(?:立案|章程)|兩個(?:都|也|各自)有(?:立案|章程)/;
 const pooled=/(?:共用|共借|合用|借用|共走|用同一(?:個|本|戶)|同一(?:個|本|戶)|同個|同一套|都匯(?:到|進)|代收|混在一起|集中收|借(?:用|來|給)?).{0,10}(?:帳戶|賬戶|銀行戶頭|戶頭|存摺)|(?:帳戶|賬戶|銀行戶頭|戶頭).{0,10}(?:共用|代收|借給|一起用|共管)|(?:匯|存)到(?:另(?:一|個)|別家|別的).{0,6}(?:帳戶|戶頭)/;
 const misdirect=/(?:誤存|誤匯|匯錯|存錯|誤轉|轉錯|存入|打到|匯進|收進|轉進|誤打|存到|匯到).{0,18}(?:另(?:一|個|家)|別(?:家|的|會)|對方|另邊).{0,16}(?:協會|社會團體|團體|帳戶|戶頭|帳)|(?:會費|入會費|年費|收入).{0,18}(?:另(?:一|個|家)|別(?:家|的|會)|對方|另邊).{0,16}(?:協會|社會團體|團體|帳戶|戶頭|帳)/;
 const correction=/^(?:補充|更正|那|如果|所以|可是|其實)/;
 const reset=/^(?:新題|換題|換一題|換個問題|新問題)[，,。:：；;]*/;
 const narrowCross=/(?:(?:不是|而不是|並非)(?:同一|同個|我們是)(?:個)?(?:協會|社會團體)[^，；。]{0,12})/g;
 const memberIncome=/(?:會費|入會費|年費)/;
 const expense=/(?:場租|場地費|場地租金|租場地|房租|租金)/;
 const netting=/(?:先|直接|想|能).{0,16}(?:扣|抵|付|拿).{0,14}(?:場租|場地費|租金|房租)|(?:差額|剩下|剩餘|剩的|餘額|淨額).{0,12}(?:存|匯|入帳|入戶)|(?:收支|會費|租金|收入|支出).{0,12}(?:坐抵|互抵|沖抵|相抵|相扣)|(?:只|就|再)(?:存|匯|入帳).{0,8}(?:差額|剩下|餘額)|(?:一張|同一張).{0,8}(?:收據|憑證)|(?:收據|憑證).{0,12}(?:同一張|合成一張|合開|合併)/;
 const alreadyDeposited=/(?:已經|已|先)(?:把(?:會費|款項)?)?(?:全額|全數|全部|整筆).{0,9}(?:存入|存進|入帳|匯入)|(?:會費|款項).{0,6}(?:已經|已)(?:全額|全數|全部|整筆).{0,9}(?:進了|入帳|存進|存入)|(?:全額|全數|全部|整筆).{0,9}(?:存入|入帳)後.{0,12}(?:再|才)(?:付|支|核)/;
 function singleDuesForRent(q,prior){
   if(prior&&/^(?:那|如果|所以|補充|更正|可是)/.test(q)&&/全額|全數|場租收據|兩張收據|只存|補入|補存|差額|淨額/.test(q)&&!/新題|公會|合作社|另一家協會/.test(q)&&singleDuesForRent(prior)){
     const base=singleDuesForRent(q+"；"+prior);
     return base;
   }
   const t=q.replace(/(?:不是|並非)(?:工業會|商業(?:同業)?公會|職業公會|職業工會|合作社|公會)/g,'');
   if(q.length>245||!org.test(q)||!memberIncome.test(q)||!expense.test(q)||!netting.test(q)||separate.test(q)||/公會|工會|合作社|基金會|工業會|縣府補助|勸募|代收/.test(t))return null;
   const gross=alreadyDeposited.test(q);
   return {direct:true,category:"社會團體會費與場租",title:"協會會費先分開入帳，場租另外支付",
     summary:gross?"如果會費已全額存入團體帳戶，再依程序另付場租，這和先扣場租、只存差額不同。收支仍分開入帳，不能把兩種收據合成一筆。":"不能先從會費扣掉場租、只存剩下的金額。會費是收入，場租是支出，收支要分開記帳、分開留憑證。",
     steps:[
       ["會費依規定入帳","社會團體收入以隨收隨存為原則，不得收支坐抵。收到會費開團體正式收據並留存根，按實際收取的金額記帳。"],
       ["場租另走團體支出程序","按當次實際用途及團體支出權限，另行付款，向提供場地的一方取得實際交易的收據或發票；不能拿會費收據當場租支出憑證。"],
       ["已經只存差額，就保留原始紀錄","把實收會費、場租憑證和銀行明細分開對帳，請團體財務人員與監事核對後依程序更正，不倒填或重做假憑證。"]
     ],duesRentOffset:true,refs:[{title:"社會團體財務處理辦法第16、17條：收入存放、不得坐抵、正式收據",source:"https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097"}],actions:[{label:"聯絡承辦",view:"contact",sub:""}]};
 }
 function verifiedAssociationSharedAccount(question, prior){
   const raw=String(question||"").normalize("NFKC").replace(/\s+/g,"");
   if(reset.test(raw))prior=null;
   const q=raw.replace(reset,"").replace(narrowCross,"");
   const duesForRent=singleDuesForRent(q,prior);
   if(duesForRent)return duesForRent;
   const stripped=q.replace(/(?:不是|並非)(?:商業同業公會|工業會|職業公會|職業工會|合作社|社區發展協會)/g,"");
   if(prior&&/^(?:那|如果|但|所以|請問|可是)?(?:我們)?(?:已經|之前已經|上週已經|已經先|已|先前已|昨天已經)(?:匯錯|混收|收進同一個帳戶|用同一個帳戶(?:收款)?|把錢混在一起)(?:了)?[，、]?(?:怎麼辦|要怎麼改|可以補救嗎|怎樣補救)?[？?。]?$/.test(q)){
     return verifiedAssociationSharedAccount(prior+"；本會已經混收");
   }
   if(prior&&correction.test(q)&&misdirect.test(q)&&!other.test(stripped)&&!separate.test(q))return verifiedAssociationSharedAccount(prior+"；"+q);
   if(!q||q.length>235||/除名|公務員|簽和解|個資公開|章程修訂/.test(q)||!org.test(q)||!separate.test(q)||!pooled.test(q)&&!misdirect.test(q)||other.test(stripped))return null;
   const already=misdirect.test(q)||/(?:已|曾|剛才|上週|昨天|上個月)(?:經|有|先|把|用|收到|經用|經混收|匯|入帳|收|轉|借)/.test(q);
   return {direct:true,category:"財務與會費",questionState:{focus:"cross-association-shared-account"},title:"兩個各自立案的協會：各自收款、開收據與做帳",
   summary:"兩個獨立團體各管各的款。即使是同一位理事長，也不宜用同一個帳戶或借用另一個協會的帳戶收各自的會費。請以各協會自己的名義收款、存款、開正式收據、留存根並記帳；月底再拆成兩本帳，不等於一開始就把兩個團體的款項分清楚。",
   notes:[
     "《社會團體財務處理辦法》第16條規定收入的存放方式及不得收支坐抵，沒有明文說兩個獨立協會可否共用帳戶，也沒有規定提出共用申請就能核准。若有特殊安排，請先向縣府承辦確認；尚未確認前不要混收。",
     "同一人協助管理不代表能共用帳戶、收據或憑證；兩會各自的款項、收據存根、憑證及年度決算要能對回自己的帳。正常的年度報備與是否能共用帳戶，是兩件事。",
     already?"如果已經混收，先停止新增混收，保留原始對帳單和收據，逐筆確認款項歸屬，請兩會各自的財務人員與監事會核對，再依銀行和兩團體的正式程序確認可否退轉、更正帳與憑證；不要月底抵銷、用別家收據、倒填或私下拿現金補平。若涉及補助款，再拿核定條件查是否需要向原補助單位說明。":"如果是同一協會的兩個活動，或是同一協會內部的分組，不能直接套用兩個獨立團體的做法；先確認立案主體和實際款項。"
   ],refs:[{title:"社會團體財務處理辦法第16、17、20、22條：不得收支坐抵、正式收據與查核",source:"https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097"}],actions:[{label:"聯絡承辦",view:"contact",sub:""}]};
 }
 root.verifiedAssociationSharedAccount=verifiedAssociationSharedAccount;
 if(typeof module==="object"&&module.exports)module.exports=verifiedAssociationSharedAccount;
})(typeof window==="object"?window:globalThis);

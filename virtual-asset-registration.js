'use strict';
(function(root){
const asset=/虛擬資產|虛擬通貨|加密貨幣|加密資產|比特幣|代幣/;
const subject=/^(?:屏東)?(甲|乙|丙)(?=屏東|公司|業者|只|有|是|說|自稱|受|實際|收|營|賣|對|在|分|確|也|改|從|幫|替|不|以|代|未|沒|還|打算|管)/;
const split=/(?:^|[：:；;。、「，,與和及])(?:屏東)?([甲乙丙])(?=屏東|公司|業者|只|有|是|說|自稱|受|實際|收|營|賣|對|在|分|確|也|改|從|幫|替|不|以|代|未|沒|還|打算|管)/g;
const topic=/登記|入會|公會|商業會|服務商|營業資格|算(?:不算|是)|適用|資格/;
const out=/一般協會|社會團體|合作社|工會|職業公會|工業同業公會|捐款|年報|決算|選舉|罷免|董事|洗錢(?:案件|罪|刑)|投資報酬|購買|股價|價格|去哪買|稅務|分公司|境外|金融機構|銀行|做市|質押|理財|法規生效/;
const ordinary=/(?:只(?:是|有|做|賣|提供|經營)|僅(?:做|賣|提供|經營)?|純粹.{0,5})(?:賣|做|開發|提供|經營)?(?:普通|一般|商用|財務|虛擬資產|虛擬通貨|加密貨幣|加密資產|比特幣){0,3}的?(?:記帳|會計|報表|資訊|記賬){0,2}(?:程式|軟體|軟件)|(?:記帳|記賬|會計)(?:程式|軟體|軟件)/;
const relevantTool=/私鑰|金鑰|冷錢包|熱錢包|資產管理工具|錢包服務|智能合約/;
const certain=/(?:在|有在|確定|實際|收費|受託|替|幫|為|從事|對客|經營|營業).{0,6}(?:他人|客戶|客人|別人|人|對客|用戶).{0,8}(?:保管|代管|託管|托管|轉移|移轉|交換|兌換)|(?:替|幫|為|託管|代管|對客).{0,8}(?:保管|代管|託管|托管|轉移|移轉|轉帳|交換|兌換)|(?:提供|經營|開設).{0,12}(?:集中交易市場|交易所|發行或銷售的金融服務)|(?:營業|收費|專門|受託|對客).{0,8}(?:保管|代管|託管|托管|移轉|交換)/;
const compactCustody=/(?:代客|代為|替客|幫客)(?:戶|人)?(?:做|提供|負責)?(?:保管|託管|托管|代管)|(?:客戶|客人|他人|別人|用戶).{0,10}(?:加密資產|加密貨幣|虛擬資產|虛擬通貨|比特幣|代幣).{0,5}(?:保管|託管|托管|代管)/;
const planned=/假設|倘若|如果|若要|考慮|打算|準備|計畫|想要(?:做|提供)|想(?:做|開始)|不確定|不清楚|搞不清|還不知|還不知道|還不確定|還不清楚|尚未確定|沒有說|未透露|據說|未知|不明|自稱|只說是|是否|有沒有/;
function status(s){
 const first=s.replace(/(?:^|[。；;,，：:])(?:請|請問|誰|要不要|各要|是否需要|是不是要|那我是|哪一間|甲乙丙分開|甲乙分開|分[三五七十0-9]點|可否|請各自|向哪).*/,'');
 // Classify separately across clauses. A denial about selling software does not deny custody.
 const clean=first.replace(/(?:不是|並非|不)只(?:是|單單)?(?:賣|做|提供|經營|有|單純)[^。；，,]*/g,'')
   .replace(/(?:可是|但是|但其實|而是|反而|也只|同時也|不過確實|不過現在)/g,m=>m==='也只'?'，只':'，');
 const clauses=clean.split(/[。；，,;]/).filter(Boolean);
 let definite=false, generic=false, unsure=false, tool=false;
 // Scoped negatives must not remove the separate positive assertion “只賣一般記帳軟體”.
 for(const clause of clauses){
   if(planned.test(clause)){unsure=true;continue;}
   const only=/(?:只|僅|純粹)(?:單純)?(?:賣|做|提供|開發|販售|有)/.exec(clause);
   const base=clause.search(/不再|並未|並無|並非|不是(?!只)|沒有|沒替|沒幫|從未|不幫|不替|不為|不做|不碰|不掌握|不處理|不控制|不保管|不託管|不托管|從不|未曾|不代|不提供|無法(?:替|保管|控制)|不能(?:代|控制|持有)|僅自用|只替自己|只保管自己|自用/);
   const positive=base<0?clause:clause.slice(0,base);
   const onlyText=only&&base>=0&&only.index>base?clause.slice(only.index):positive;
   if(/(?:不是|並非|不)只$/.test(positive))continue;
   const qualified=/(?:在做|做的是|是做|經營|有做|實際|正在|確實|受託|收費|收錢|營業|為業|專門|業務|替|幫|提供|我們|我在|我是|公司|業者)/.test(positive)||/(?:代客|代為).{0,16}(?:收費|收錢)|(?:收費|收錢).{0,12}(?:代客|代為)/.test(clean);
   if(certain.test(positive)||compactCustody.test(positive)&&qualified)definite=true;
   if(relevantTool.test(onlyText)||/錢包(?:程式|工具|軟體)|提供.{0,10}(?:掌握|控制).{0,10}(?:私鑰|金鑰)/.test(onlyText))tool=true;
   if(((ordinary.test(onlyText)||/(?:普通|一般|虛擬資產)(?:的)?(?:記帳|會計|報表)(?:程式|軟體|軟件)/.test(onlyText))&&/(?:只|僅|純粹)/.test(onlyText))||/賣軟體(?:不碰|不處理)客戶資產|(?:只|僅)(?:賣|做)(?:一般|普通)軟體/.test(clause))generic=true;
 }
 if(definite)return 'service';
 if(generic&&!tool&&!unsure)return 'software';
 return 'unknown';
}
const ref=(n,title)=>({title:'洗錢防制登記辦法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0400162&flno='+n});
function answer(raw,prior){
 let t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換個題|換個問題|換(?:新)?(?:一)?題|新題|新問題|另問|改問)[：:，,]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 if(!t||t.length>450||out.test(t))return null;
 const held=prior?.scope==='virtual-asset-registration'?prior:null;
 const correction=t.match(/^(?:只更正|更正|只改|只補充|補充)[：:，,]?(?:只有)?([甲乙丙])/);
 let states;
 if(correction){
   const label=correction[1];if(!held||!Object.hasOwn(held.states,label))return null;
   const one=t.slice(correction[0].length).split(/[，,；;。](?:甲|乙|丙|其他|其餘)/)[0];
   if(!one||!/(?:是|改|確|賣|做|保管|代管|託管|托管|轉移|移轉|交換|不知|不明)/.test(one))return null;
   states={...held.states,[label]:status(one)};
 }else{
   if(!asset.test(t)||!topic.test(t)||(/(?:不涉|不涉及|沒有涉及|無關|不做)(?:任何)?(?:虛擬資產|虛擬通貨|加密貨幣|加密資產)/.test(t)&&![...t.matchAll(split)].length&&!certain.test(t)))return null;
   const statements=t.split(/[。；;，,](?:請(?:答|回答|分別|分開|拆開|比較)|甲乙丙分開)/)[0];
   const parts=[...statements.matchAll(split)];
   if(parts.length>1){
     const keys=parts.map(p=>p[1]);
     if(new Set(keys).size!==keys.length)return null;
     states=Object.fromEntries(parts.map((p,i)=>[p[1],status(statements.slice(p.index+p[0].length,parts[i+1]?.index??statements.length))]));
   }else{
     const label=subject.exec(t)?.[1];states={[label||'你問的業務']:status(label?t.slice(subject.exec(t)[0].length):t)};
   }
 }
 const steps=Object.entries(states).map(([key,value])=>[key,value==='service'
   ?'在臺灣把替他人提供這項服務當作營業項目，屬虛擬資產服務商。須按業務類別向金管會完成洗錢防制登記，並加入第6條所稱的全國性「中華民國虛擬通貨商業同業公會」，兩項都符合才能營業。屏東縣商業會或其他地方公會不能取代該項入會。'
   :value==='software'
   ?'如果確實只提供一般記帳或報表軟體，沒有替人交換、移轉、保管或管理虛擬資產，也沒有提供相關資產管理工具或發行銷售金融服務，不會僅因販售這類軟體就落入這套登記及入會規定；一般業別是否需入會另按實際營業判斷。'
   :'名稱不足以判斷。請只確認：是否以替別人交換、移轉、保管或管理虛擬資產為業，或提供資產管理工具、發行或銷售的相關金融服務？未核實前，不先指定要加入哪個公會。']);
 return {direct:true,guarded:true,category:'商業團體｜虛擬資產服務',title:'先看實際業務，再判斷登記與入會',summary:correction?'只更新你更正的項目，其餘照原條件。':'不是看公司名稱或是否設在屏東，而是看實際提供的服務。',steps,refs:[ref(2,'服務商範圍'),ref(3,'登記後才能經營'),ref(6,'營業前的入會要求')],questionState:{focus:'virtual-asset-registration'},virtualAssetRegistrationContext:{scope:'virtual-asset-registration',states}};
}
if(typeof module==='object'&&module.exports)module.exports=answer;else root.verifiedVirtualAssetRegistration=answer;
})(typeof window==='object'?window:globalThis);

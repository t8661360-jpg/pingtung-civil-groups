(function(root){
'use strict';
const law=(name,p,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const people=n=>law('人民團體法','D0050091',n), business=n=>law('商業團體法','D0050100',n), finance=n=>law('社會團體財務處理辦法','D0050097',n);
function priorityAnswer(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>170)return null;
 const onlyMembership=!/直轄市|全國|聯合會|外縣|會費|罰鍰|裁罰|代表|理事|會員大會|章程|退會|改選|公司|行號|工廠|不是問商業|並非商業|另一|另問/.test(q);
 const chamberChoice=/(?:縣商業會|本縣商業會|縣市商業會|屏東商業會|屏東縣商會)(?:還是|或是?|、|跟|與|和)(?:屏東縣|本縣|縣)?工業會|(?:屏東縣|本縣|縣)?工業會(?:還是|或是?|、|跟|與|和)(?:屏東縣商業會|本縣商業會|縣商業會|屏東商業會)/.test(q);
 if(onlyMembership&&chamberChoice&&/(?:^|是|問|我們的?)(?:屏東縣|本縣|縣內|縣市|縣)?商業同業公會(?:本身|自己|是|要|該|應|到底|依規定|加入|加)/.test(q)&&/加入|入會|加(?:入)?(?:哪|誰|屏東|縣|本縣|工業會)/.test(q)){
  return {direct:true,guarded:true,category:'商業團體｜公會加入商業會',title:'縣級商業同業公會加入所在地商業會',
   summary:'若你問的是屏東縣商業同業公會本身，應加入屏東縣商業會，不是以加入工業會取代。',
   steps:[['依公會的立案類型判斷','商業團體法第55條第1款所指的是同一縣（市）的商業同業公會。工業團體另依工業團體法辦理；不要只因名稱有「同業公會」就把兩種團體混在一起。']],
   refs:[business(3),business(55),law('工業團體法','D0050103',3)]};
 }
 const grantForm=/(?:補助(?:款|經費|案)?|核銷).{0,20}(?:收支(?:報表|表|明細)|實際支用明細|經費結算明細)|(?:收支(?:報表|表|明細)|實際支用明細).{0,20}(?:補助|核銷)/.test(q);
 const formAsk=/(?:怎麼|如何|怎樣)(?:填|列|寫)|填(?:哪些|什麼)(?:欄|科目)|填法/.test(q);
 if(grantForm&&formAsk&&!/(?:不是|非|不問|沒有|未獲|未申請).{0,4}(?:補助|核銷)|年度決算|法定財報|年度報表|出席|開會|換屆|改選|理事長|變更|退會|結餘怎|剩下怎|採購|罰|多久|幾天|何時|什麼時候|期限|另問/.test(q)){
  const county=/屏東(?:縣)?政府(?:社會處)?(?:的)?補助|屏東縣府(?:社會處)?(?:的)?補助|依屏東縣政府對民間團體補助經費作業要點/.test(q);
  return {direct:true,guarded:true,category:'補助核銷｜實際支用明細',title:'補助案填該案實支，不用協會年度六表代替',
   summary:'先拿核定函、核定預算和補助機關的空白表。依核定項目填計畫實際支出的金額，再分清楚要向哪個機關核銷多少；不能把預算直接當作已支出，也不要把全年度的收支都搬進去。',
   steps:[['逐筆核對表和憑證','按機關表式填列已發生的項目及金額，連同相關憑證核對。遇到核定項目與實際支出不一致，先請補助機關確認是否可列報，不自行挪用或變更。'],['兩個以上機關補助','分列各機關補助的項目及金額；同一筆支出按各機關核准方式分攤，不得重複請領。表格與核銷期限依該案核定函及專案規定確認。'],...(county?[['若這案適用屏東縣府一般要點','第八點列核准補助文件影本、領款收據、實際支用明細及各項支用單據；成果報告等依補助單位規定。若專案另有規定，依該案適用規定。']]:[['還不確定是哪一張表','先確認補助機關及核定的計畫名稱；只要提供表格欄名，不必上傳憑證、帳號或個資。']])],
   refs:county?[{title:'屏東縣政府對民間團體補助經費作業要點第3、8點（屏東縣家庭教育中心刊載）',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454#page=3'}]:[],
   actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 const class4=/人民團體法(?:的)?第(?:4|四)條/.test(q)&&/分類|分成|分為|分幾|分哪|哪幾|怎麼分/.test(q);
 if(class4&&!/門檻|截止|表決|入會|加入|退會|會費|選舉|法人登記|第(?:5|五)條/.test(q)){
  const asksGuild=/商業(?:同業)?公會|商業團體|商業會/.test(q);
  const asksUnion=/工會/.test(q);
  return {direct:true,guarded:true,category:'人民團體｜法定分類',questionState:{focus:'cross-explicit-answer-gate'},title:'人民團體法第4條：職業、社會、政治三類',
   summary:'依人民團體法第4條，分為職業團體、社會團體、政治團體。'+(asksGuild?'商業同業公會與商業會屬職業團體，不是另外的第四類。':''),
   steps:[...(asksGuild?[['商業團體','人民團體法第35條用同業或同一職業的組成及宗旨界定職業團體，商業同業公會、商業會另依商業團體法辦理。']]:[]),...(asksUnion?[['工會不是商業同業公會','工會是勞工依工會法組織；職業工會是工會的一種，不等於商業同業公會。']]:[])],
   refs:[people(4),...(asksGuild?[people(1),people(35),business(3)]:[]),...(asksUnion?[law('工會法','N0020001',6)]:[])]};
 }
 if(/(?:一般協會|社會團體|協會)/.test(q)&&/收支(?:報表|決算表)/.test(q)&&/(?:怎麼|如何|怎樣)填|填(?:哪些|什麼)(?:欄|科目)/.test(q)&&!/合作社|公會|基金會|工會|補助|核銷|勸募|期中|現金出納|稅務|借貸|決議|報(?:縣府|備|送)|哪(?:一)?天|多久|幾天|何時|什麼時候|通知|門檻|未通過|只有|尚未/.test(q)){
  return {direct:true,guarded:true,category:'一般協會｜收支決算表填法',title:'從帳簿分列收入與支出，不只填差額',
   summary:'先填團體名稱、決算年度和期間，再按表上的會計科目分別填本期收入、支出的決算數，最後核對本期餘絀。',
   steps:[['填哪個期間','一般曆年制的年度決算填該年1月1日至12月31日，不填到隔年開會當天。'],['收入欄','依帳簿與憑證歸類，例如常年會費、捐款及利息；上年結餘不要當成本期收入。'],['支出欄','依實際會計科目歸類，例如會務、業務活動相關支出。預算欄和實際決算欄分開；如表式有差異說明欄，依帳說明重大差異。'],['核對前後一致','以收入減支出核對本期餘絀。平時採現金收付制者，年度決算須按權責發生制調整；不要只抄銀行存款或現金增減。依縣府要求使用適用版本。']],
   refs:[finance(2),finance(3),finance(5),finance(10),finance(11),finance(12)],actions:[{label:'下載常年會書表',view:'forms',sub:'常年會'}]};
 }
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={priorityAnswer};return;}
root.verifiedCloseoutPriorityAnswer=priorityAnswer;
})(typeof window!=='undefined'?window:globalThis);

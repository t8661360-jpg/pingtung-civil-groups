(function(root){
'use strict';
const law=(name,p,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const people=n=>law('人民團體法','D0050091',n), business=n=>law('商業團體法','D0050100',n), finance=n=>law('社會團體財務處理辦法','D0050097',n);
function priorityAnswer(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>170)return null;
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

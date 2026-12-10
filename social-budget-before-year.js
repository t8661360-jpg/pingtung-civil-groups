(function(root){
'use strict';
const ref=(n)=>({title:'社會團體財務處理辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno='+n});
function route(q){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(/(?:商業(?:同業)?公會|縣商業會)/.test(t)&&/一般協會|普通協會/.test(t)&&/同一套|一樣嗎|怎麼分/.test(t)&&/年底.*(?:做表|預算)|年度.*(?:預算|決算)/.test(t)&&!/更正|補助|票數|現金/.test(t)){
  return {direct:true,guarded:true,category:'年度財務｜先分團體與表別',title:'一般協會與商業團體的編造及備查期限不同',summary:'不是同一套。先分是下年度預算，還是上年度決算，並確認團體類型。',steps:[
    ['一般協會','理事會在會計年度開始前編年度工作計畫及收支預算表，年度終了後三個月內編上年度工作報告及會計報告，再依規定提大會通過後備查。'],
    ['商業同業公會／縣商業會','通常於年度開始前兩個月由理事會編預算與工作計畫，監事審核、大會通過，在年度開始前報備查；決算另於年度終了後三個月內編造，監事審核並經大會通過，通常在五月底前報備查。'],
    ['只需確認兩件事','請看立案證明上的團體類型，並確認要做次年預算還是上年決算；若大會不能如期召開或有更嚴格規定，應另核對適用例外。']
  ],refs:[ref(11),...[11,12].map(n=>({title:'工商團體財務處理辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050106&flno='+n}))]};
 }
 if(!t||t.length>300||/工會|合作社|商業|基金會|財團法人|公益勸募|核銷|法定準備|不動產|章程.*表決|多少票|幾票|會議通知|送件期限|稅|報銷/.test(t))return null;
 if(!/一般協會|普通協會|社會團體/.test(t)||!/理事會/.test(t)||!/收支預算|預算表|抓好預算|先抓預算|要編哪兩份/.test(t))return null;
 if(!/年度(?:開始|以前|之前)|年度.*(?:什麼時候|何時)|跨年|年底前|明年.*(?:先|以前)|什麼時候|何時/.test(t))return null;
 const offset=/會費|場租/.test(t)&&/先扣|直接扣|剩下再存|只存.*餘額|收支坐抵/.test(t);
 if(!offset&&/補助|會費|場租|現金|收支坐抵/.test(t))return null;
 if(/(?:決算.{0,12}(?:截止|要幾票|什麼時候|過沒過|期限))/.test(t)&&!/不是決算/.test(t))return null;
 const stages=[['編造不是報備截止','在會計年度開始前由理事會編年度工作計畫及收支預算表。以曆年制為例，是一月一日以前。上年度的工作及會計報告另於年度終了後三個月內編造；預算和相關報告依規定送會員（代表）大會通過後再報主管機關備查。']];
 if(offset)stages.unshift(['會費先全額存入，場租另列','不要從現金會費扣掉場租只存差額。收入以隨收隨存為原則，不得收支坐抵；就會費開正式收據並存入法定金融機構，場租另以支出及憑證入帳。']);
 return {direct:true,guarded:true,category:'一般社會團體｜預算編造',title:'開始新會計年度前先編預算與工作計畫',summary:(offset?'不能從會費直接扣場租後只存差額。':'')+'要由理事會在會計年度開始前編好年度工作計畫、收支預算表。',steps:stages,refs:offset?[ref(10),ref(11),ref(16),ref(17)]:[ref(10),ref(11)]};
}
if(typeof module!=='undefined') module.exports={route};
if(root)root.verifiedSocialBudgetBeforeYear=route;
})(typeof window!=='undefined'?window:null);

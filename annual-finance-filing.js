(function(root){
'use strict';
const ref=(title,pcode)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+pcode});
const social=ref('社會團體財務處理辦法第2、10至12、22條','D0050097');
const business=ref('工商團體財務處理辦法第2、3、11、12條','D0050106');
const people=ref('人民團體法第34條','D0050091');
const orgs={social:'一般協會／社會團體',business:'商業或工業同業公會',other:'其他團體／不確定'};
const office='聯絡承辦';
const financial=/預決算|預算|決算|去年(?:的)?(?:帳|報告)|上年度(?:的)?(?:帳|報告)|(?:結算|結清)去年.{0,4}(?:帳|收支)|年度(?:工作|會計)報告/;
const regulated=/合作社|信用合作社|工會|農會|漁會|家長會|基金會|職業(?:公會|團體)|社區發展協會/;
const publicPolicy=/補助|核銷|勸募|大會.{0,12}(?:否決|表決沒過|不通過|未通過|沒有通過)|監事會.{0,8}(?:不通過|沒通過|未通過)|購屋|買地|不動產|興辦事業|預算分攤|虧損|鋪張|個人賠/;
const filing=/先.{0,7}(?:送|報|審)|送|報備|備查|核備|最慢|多久|幾日|何時|期限|五月底|5月底|誰.{0,6}(?:做|審|編)|怎麼走/;
const delayed=/大會.{0,16}(?:延到|延至|延後|延期|來不及|還沒開|未開|沒開|沒辦|開不了|不能如期)|(?:還沒|尚未|未能|無法|沒有|沒|不能如期).{0,8}(?:開|召開|舉行).{0,8}大會|(?:等|等到).{0,6}大會|理監事聯席/;
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>550||/^(?:換一題|新題|另外一題|改問別的)/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|不問|不談)(?:要問|問的|的是)?(?:一般|普通|工商|工商業|商業同業|工業同業|商業|工業|職業)?(?:公會|協會|社會團體|合作社)/g,'');
 const select=Object.keys(orgs).find(k=>raw==='預決算備查類型:'+orgs[k].normalize('NFKC'));
 if(select&&!prior)return null;
 if(regulated.test(t)||publicPolicy.test(t))return null;
 const isSocial=/協會|社會團體/.test(t);
 const isBusiness=/(?:商業|工業)(?:同業)?公會|工商(?:業)?公會|工商團體|工業會/.test(t);
 const unclearGuild=!isBusiness&&!isSocial&&/公會|職業團體/.test(t);
 const follow=!!prior&&(select||/^(?:那|所以|這樣|如果這樣|更正|補充|不是|對了|其實)/.test(raw)&&(
   /(?:大會|聯席).{0,28}(?:補送|備查|先報|先送|再報|再送)|補送|(?:結算|結清)去年.{0,4}(?:帳|收支)|不是預算.{0,20}(?:決算|去年.{0,6}帳)|^更正.{0,12}(?:商業|工業|一般|普通)/.test(raw)));
 if(!follow&&!(financial.test(t)&&filing.test(t)&&(delayed.test(t)||/(?:五月底|5月底|去年|上年度)/.test(t)&&(/誰.{0,6}(?:做|審|編)|最慢|送|報|備查/.test(t)))&&(isSocial||isBusiness||unclearGuild||/我們團體|我們這個團體|本會/.test(t))))return null;
 const org=select||(isSocial&&!isBusiness?'social':isBusiness&&!isSocial?'business':isSocial&&isBusiness?'other':follow?prior.org:'other');
 const late=delayed.test(t)||!!(follow&&prior.late);
 const result=(title,summary,steps,refs,choices)=>({direct:true,category:'年度財務｜大會、決算與備查',title,summary,steps,refs,questionState:{focus:choices?'clarify':'compound',domain:'annual-finance-filing'},annualFinanceContext:{org,late},actions:[{label:office,view:'contact',sub:''}],...(choices?{choiceHeading:'立案文件上是哪一類團體？',choices:Object.values(orgs).map(label=>({label,question:'預決算備查類型:'+label}))}:{})});
 if(org==='social') return result('一般協會：大會沒如期開，先通過、再追認、最後備查',
  '一般協會不是一律五月底送決算。因故未能如期開大會，可以先由理事會及監事會分別通過，或由理監事聯席會議通過；之後由會員（代表）大會追認，追認後才報主管機關備查。不是聯席開完就先報，也不是追認後不用報。',
  [['先編表，再交監事會審核','理事會在會計年度開始前編當年工作計畫及收支預算，年度結束後三個月內編上年度工作報告及會計報告。決算由監事會審核，監事看過或會議開過不代表已正式通過。三個月是編製期限，不是一般協會一律須在三個月內送件。'],
   ['追認前別把款項一概當成可以支用','具體款項能否先支用，須核對章程、決議及該款項自己的規則；若主管機關另有來文要求先交資料，依來文確認，不把階段文件當正式備查。']], [social,people]);
 if(org==='business') return result('工商團體：決算通常五月底前報，來不及開大會應先報',
  '由理事會在年度結束後三個月內編工作報告和決算，給監事會或監事審核並作成意見，再送回理事會、提會員（代表）大會。通常大會通過後在五月底前報主管機關；因故不能及時開大會，應先報主管機關，事後提大會追認。',
  [['預算不要套決算的五月底','年度開始前二個月，理事會編年度工作計畫與預算，送監事審核後提大會，原則應在年度開始前報主管機關。大會未能及時開，也應先報主管機關，事後提大會追認。'],
   ['不要和會議紀錄混算','這是工商團體年度財務書表的規則，不是會議紀錄的送件期限。縣級商業同業公會向縣政府；其他層級核對立案主管機關。']], [business]);
 return result('先分團體種類，再判斷決算什麼時候送',
  '一般協會與商業／工業同業公會的期限和大會延期處理不同。只知道大會延期，不能先套五月底或直接判定先報。',
  [['可以先準備報表','先確認立案類型，備妥工作報告、會計報告及監事審核資料。如果是其他團體，不套用這兩套規則，請洽原承辦確認。']], [social,business], select==='other'?null:true);
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedAnnualFinanceFiling=route;
})(typeof window==='object'?window:globalThis);

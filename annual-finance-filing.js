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
 if(!prior&&!delayed.test(t)&&/第一次|頭一次|首次|第一年|(?:剛|才|新)成立/.test(t)&&/什麼時候|何時|哪些|什麼文件|要送什麼|要報什麼/.test(t))return null; /* 理解把關1201-28：新成立的協會第一次問預決算何時送、送哪些，不是大會延後的補救程序 */
 const guildIdentity=/(?:我們是|我是|本會是|我們屬於|我問的是|是屏東|確定是)(?:屏東(?:縣)?|普通|一般|某個){0,2}(?:(?:商業|工業)(?:同業)?公會|工商(?:業)?公會|工商團體|工業會)/.test(t);
 const comparisonOnly=guildIdentity&&/只(?:填|做|準備)(?:一般)?(?:協會|社會團體)|(?:照|套|用)(?:一般)?(?:協會|社會團體)(?:的|那)/.test(t)&&!/兩個團體|同時要問|兩邊|各有|還有一個(?:協會|社會團體)/.test(t);
 const isSocial=!comparisonOnly&&/協會|社會團體/.test(t);
 const isBusiness=/(?:商業|工業)(?:同業)?公會|工商(?:業)?公會|工商團體|工業會/.test(t);
 const unclearGuild=!isBusiness&&!isSocial&&/公會|職業團體/.test(t);
 const follow=!!prior&&(select||/^(?:那|所以|這樣|如果這樣|更正|補充|不是|對了|其實)/.test(raw)&&(
   /(?:大會|聯席).{0,28}(?:補送|備查|先報|先送|再報|再送)|補送|(?:結算|結清)去年.{0,4}(?:帳|收支)|不是預算.{0,20}(?:決算|去年.{0,6}帳)|^更正.{0,12}(?:商業|工業|一般|普通)/.test(raw)));
 const hasReportKind=/年度(?:的)?(?:決算|預算)|工作報告|收支決算|去年的?(?:帳|報告)|現金(?:表|出納表|流量表)|(?:下|次|新).{0,5}年度.{0,5}預算/.test(t);
 const businessDetail=isBusiness&&!isSocial&&financial.test(t)&&hasReportKind&&(filing.test(t)||/現金表|現金出納表|現金流量表|幾張|四張|幾份|五份|(?:哪些|哪幾).{0,4}(?:表|書類)|書表/.test(t));
 if(!businessDetail&&!follow&&!(financial.test(t)&&filing.test(t)&&(delayed.test(t)||/(?:五月底|5月底|去年|上年度)/.test(t)&&(/誰.{0,6}(?:做|審|編)|最慢|送|報|備查/.test(t)))&&(isSocial||isBusiness||unclearGuild||/我們團體|我們這個團體|本會/.test(t))))return null;
 const org=select||(isSocial&&!isBusiness?'social':isBusiness&&!isSocial?'business':isSocial&&isBusiness?'other':follow?prior.org:'other');
 const late=delayed.test(t)||!!(follow&&prior.late);
 const positive=t.replace(/(?:不是|不問|不談|並非)(?:要問|在問)?(?:上(?:一)?年度|今年|往年|去年|年度)?(?:的)?(?:決算|預算)/g,'');
 const budgetIntent=/預算/.test(positive),closingIntent=/決算|工作報告|去年(?:的)?(?:帳|報告)|(?:結算|結清)去年|現金(?:表|出納表|流量表)/.test(positive);
 const stage=budgetIntent&&!closingIntent?'budget':closingIntent&&!budgetIntent?'closing':budgetIntent&&closingIntent?'both':follow?prior.stage:'closing';
 const result=(title,summary,steps,refs,choices)=>({direct:true,category:'年度財務｜大會、決算與備查',title,summary,steps,refs,questionState:{focus:choices?'clarify':'compound',domain:'annual-finance-filing'},annualFinanceContext:{org,late,stage},actions:[{label:office,view:'contact',sub:''}],...(choices?{choiceHeading:'立案文件上是哪一類團體？',choices:Object.values(orgs).map(label=>({label,question:'預決算備查類型:'+label}))}:{})});
 if(org==='social') return result('一般協會：大會沒如期開，先通過、再追認、最後備查',
  '一般協會不是一律五月底送決算。因故未能如期開大會，可以先由理事會及監事會分別通過，或由理監事聯席會議通過；之後由會員（代表）大會追認，追認後才報主管機關備查。不是聯席開完就先報，也不是追認後不用報。',
  [['先編表，再交監事會審核','理事會在會計年度開始前編當年工作計畫及收支預算，年度結束後三個月內編上年度工作報告及會計報告。決算由監事會審核，監事看過或會議開過不代表已正式通過。三個月是編製期限，不是一般協會一律須在三個月內送件。'],
   ['追認前別把款項一概當成可以支用','具體款項能否先支用，須核對章程、決議及該款項自己的規則；若主管機關另有來文要求先交資料，依來文確認，不把階段文件當正式備查。']], [social,people]);
 if(org==='business'){
  const budget=['工商團體的新年度預算，開年前先報','依第11條，年度開始前二個月由理事會編年度工作計畫和收支預算，送監事會（或監事）審核並作成審核意見書，再提會員（代表）大會通過，於年度開始前報主管機關備查。大會若來不及，先報主管機關，事後提大會追認。'];
  const closing=['決算要附現金出納表或現金流量表','依第12條，除當年度工作報告，決算須有收支決算表、現金出納表或現金流量表（擇一）、資產負債表、財產清冊及基金收支表。不能只沿用一般社會團體的四種表而省掉現金表；決算金額達新臺幣1,500萬元得委請會計師簽證，並非條文要求一律簽證。'];
  const noMix=['按原主管機關辦理','縣級商業或工業團體向原立案主管機關報送；這是年度財務書表程序，不是大會會議紀錄的報送期限。'];
  if(stage==='budget')return result('工商團體：年度預算在年度開始前報，不套決算期限',
   '新年度開始前二個月先由理事會編造，送監事會（或監事）審核，再提會員（代表）大會；年度開始前報主管機關。大會若來不及，應先報主管機關，事後由大會追認。',[budget,noMix],[business]);
  return result('工商團體：決算要附現金表，通常五月底前報',
   '決算由理事會在年度終了後三個月內編造，送監事會或監事審核並作成意見，送回理事會後提會員（代表）大會通過，於五月底前備查；未能及時開大會，應先報主管機關，事後提大會追認。',[closing,...(stage==='both'?[budget]:[]),noMix],[business]);
 }
 return result('先分團體種類，再判斷決算什麼時候送',
  '一般協會與商業／工業同業公會的期限和大會延期處理不同。只知道大會延期，不能先套五月底或直接判定先報。',
  [['可以先準備報表','先確認立案類型，備妥工作報告、會計報告及監事審核資料。如果是其他團體，不套用這兩套規則，請洽原承辦確認。']], [social,business], select==='other'?null:true);
}
const coopLaw=ref('合作社法第36、46條','D0050112');
const coopAuditLaw=ref('合作社監事監查規則第6條之1、第6條之2','D0050122');
const coopClosingTopic=/決算|年度(?:的)?結算|年終(?:的)?結算|年結|結算去年.{0,4}(?:帳|收支)|財務書表|收支餘絀|年度.{0,3}(?:帳|財報)/;
function coopClosing(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>230||/^(?:換題|換一題|換個問題|另外一題|新題|另問|改問別的)/.test(raw))return null;
 const stop=/(?:撤銷|決議無效|程序.{0,4}違法|當場異議|投票|改選|除名|欠繳|稅務|所得稅|補助|核銷|轉入公積|結餘怎麼分|盈餘要怎麼分)/;
 if(stop.test(raw))return null;
 const t=raw.replace(/(?:不是|不是問|不是要問|不問|並非)(?:一家|一般|普通)?(?:信用合作社|消費合作社|合作社|儲蓄互助社|社區發展協會|社會團體|協會)(?=$|[、,。.!?;:，；：！？]|而是)/g,'');
 if(/信用合作社|信合社|儲蓄互助社|保險合作社|社區發展協會|協會|公會|農會|漁會|工會|(?:兩個|兩類)團體/.test(t))return null;
 const identity=/合作社|社員(?:代表)?大會/.test(t);
 const filing=/備查|報備|先報|報送|送件|(?:報|送).{0,6}(?:主管機關|縣府|監事)|監事.{0,10}(?:簽|審|交|回)|(?:送|給).{0,4}監事|提前|幾天|幾日|最晚|多久|期限|通知|一個月|十天|10天|書表|報表/.test(t);
 const follow=!!prior&&/^(?:那|所以|補充|更正|如果|還沒|監事|大會|通知|臨時|常年)/.test(t)&&
   /報備|備查|監事會|監事.{0,10}(?:簽|審|回|交)|主管機關.{0,10}期限|大會.{0,12}(?:承認|沒過|沒開|通過)|一個月|十天|七天|三天|通知.{0,8}(?:社員|來不及)/.test(t);
 if(!(identity&&coopClosingTopic.test(t)&&filing)&&!follow)return null;
 if(/預算|季報|半年報|期中/.test(t)&&!coopClosingTopic.test(t))return null;
 const special=/臨時社員(?:代表)?大會|臨時大會/.test(t);
 const noticeLate=/錯過.{0,8}(?:通知|七[天日])|過了.{0,8}(?:通知|期限)|通知.{0,10}(?:太晚|逾期|來不及|沒發|漏發)|不到七[天日]|不足七[天日]/.test(t);
 const approved=/(?:社員(?:代表)?)?大會[^,。;!?]{0,10}(?:已|當天|剛|昨天).{0,4}(?:通過|承認)|(?:社員(?:代表)?)?大會[^,。;!?]{0,8}(?:通過|承認)了/.test(t)&&!/未通過|不通過|還沒.{0,6}(?:通過|承認)|沒過/.test(t);
 const steps=[
  ['會前至少十天：理事會先送監事會','一般年度決算由理事會編業務報告書、資產負債表、收支餘絀表、財產目錄及結餘分配或短絀分擔案，至少於社員大會開會十日前送監事會審核。合作社法第36條對臨時社員大會另有十日前規定的例外。'],
  ['會前至少七天：另行通知社員','一般社員大會由理事會召集；依合作社法第46條，應於七日前以書面載明召集事由與提議事項並通知社員。這不是監事審核或會後報備期限。'+(noticeLate?'若通知已不足七天，先暫緩並洽登記主管機關確認改期及重新通知，勿用倒填日期補救。':'')],
  ['會前至少三天：監事會將報告送還理事會','依合作社監事監查規則第6條之2，審核完畢由全體監事連署，連同原書類於社員大會或社員代表大會開會三日前送還理事會。這不是給縣府的期限。'],
  ['大會承認後一個月內：書面報主管機關備查','自社員大會正式承認決算後算，不從監事簽名、監事把報告交回、開會通知或紀錄製作日算。尚未承認，不能把送去的資料當成已完成決算備查。']
 ];
 if(special)steps.push(['臨時大會不要照抄年度時間表','第36條第一項明定臨時社員大會不受其中十日前規定限制；不是所有召集、審核和備查規則自動免除。仍以實際會議程序、章程及主管機關確認應備文件。']);
 return {direct:true,category:'合作社會務｜年度決算與備查',title:'合作社決算：先給監事會，再經大會承認，最後報備',
  summary:approved?'如果社員大會已正式承認決算，合作社應在承認後一個月內書面報主管機關備查，不從監事簽署日算。':'社員大會還沒承認決算，就不能以已通過的決算報備；監事簽名不能代替大會。書面備查的期限是社員大會承認後一個月。',
  steps,refs:[coopLaw,coopAuditLaw],coopClosingContext:{org:'ordinary-cooperative'},questionState:{focus:'compound',domain:'coop-annual-closing'}};
}
if(typeof module==='object'&&module.exports)module.exports={route,coopClosing};else {root.verifiedAnnualFinanceFiling=route;root.verifiedCoopAnnualClosing=coopClosing;}
})(typeof window==='object'?window:globalThis);

(function(root){
'use strict';
const people={title:'人民團體法第25–27、34條：大會召集、決議與年度預決算審核',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const finance={title:'社會團體財務處理辦法第11條：年度編審及未能如期召開大會',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=11'};
const records={title:'人民團體會務輔導辦法第12條：會議紀錄及備查',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'};
const labor={title:'勞動基準法第22、23條：工資給付',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0030001'};
const grant={title:'屏東縣政府對民間團體補助經費作業要點（官方公告附件）',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
function route(q,prior){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>510)return null;
 const z=t.replace(/(?:不是|並非|不屬)(?:一般|原本的)?(?:工商公會|商業(?:同業)?公會|工業(?:同業)?公會|公會|協會|一般合作社|合作社)/g,'');
 if(/工會|合作社|農會|漁會|公會|基金會|管委會|公司股東|法院扣押|綁標|罷免|除名|資產分配/.test(z))return null;
 const explicitNew=/^(?:換一題|換個問題|另問|另外問|新題|先換問題)|先換(?:個)?問題/.test(z);
 const corrected=/^(?:如果|那|更正|補充|剛剛|承上|續問)|不是.{0,18}(?:而是|是)/.test(z);
 const missingMeeting=/(?:未能|沒能|無法|不能|無從).{0,4}(?:如期|照原期|按時).{0,4}(?:開會|召開|成會|舉行)|(?:出席|人數).{0,6}(?:不夠|不足|沒過半).{0,10}(?:開會|成會|流會)|(?:暴雨|洪水|水災|中斷|颱風).{0,14}(?:延期|沒開成|不能開會)/;
 const continued=!!prior&&!explicitNew&&corrected&&!/(?:不是|並非)(?:會員(?:代表)?)?大會[,，]|(?:理事會|監事會|聯席會).{0,14}(?:未能|沒能|沒有|無法|不能|沒).{0,4}(?:如期|照原期|按時)/.test(z)&&missingMeeting.test(z)&&/先付|先支|房租|薪資|薪水|工資|電腦|支出|追認|補提|同意|備查/.test(z);
 const named=/社區發展協會/.test(z)?'社區發展協會':/社團法人|協會|社會團體|人民團體/.test(z)?'協會':continued?prior.named:'';
 const main=/會員(?:代表)?大會|大會|出席(?:人數)?不足|人數不足|沒過半/.test(z);
 if(!continued&&(!main||!/預算|決算|年度(?:工作計畫|報告|會計報告|報表)|去年額度|上年度額度/.test(z)))return null;
 const reversed=z.replace(/(?:不是|並非|不屬於)(?:大會)?(?:已|有)?(?:開成|有開|真的開|先開|沒開成|沒開|未能如期召開|未召開)(?:後)?(?:但|才)?(?:否決|沒通過|未通過)?/g,'');
 const tag=z.match(/大會預決算確認:(開成否決|未開成|尚未表決|不清楚)/)?.[1];
 const standaloneMiss=missingMeeting.test(reversed)&&/(?:會員(?:代表)?|社員)?大會.{0,30}(?:未能|沒能|無法|不能|無從)(?:.{0,4}(?:如期|照原期|按時))/.test(reversed)&&!/(?:理事會|監事會|聯席會).{0,10}(?:未能|沒能|無法|不能|無從).{0,4}(?:如期|照原期|按時)/.test(reversed);
 const failed=continued||standaloneMiss||/大會.{0,10}(?:沒開成|沒有開成|沒能召開|未能.{0,4}召開|無法.{0,4}(?:召開|成會)|無法如期舉行|流會|因故未開)|(?:人數|出席)(?:不夠|不足|沒過半|未過半).{0,12}(?:沒開|未能開會|不能開|流會|無法成會)|颱風延期沒能召開|因故未能如期召開|沒有達到開會門檻/.test(reversed);
 const rejected=/表決.{0,9}(?:否決|沒有通過|未通過|不通過|沒過)|(?:票決|投票).{0,8}(?:否決|沒通過|不通過|沒過|不過)|(?:預算(?:表|案)?).{0,8}(?:被否決|否決了|被退回|沒過)|(?:會議|會員|大會).{0,12}(?:決議|表決|票決|投票).{0,10}(?:不同意|否決)|會員不同意.{0,8}預算|決議不同意.{0,8}預算|有(?:如期)?開(?:成|會)?.{0,18}(?:預算|工作計畫).{0,8}(?:沒過|未通過|沒通過|不通過|否決)/.test(reversed);
 const upcoming=/還沒開|尚未開|還在排|下次才要開|已排定|尚未表決|還沒表決/.test(reversed);
 const generic=/(?:大會|預算|工作計畫).{0,13}(?:沒有通過|還沒通過|尚未通過|未通過|未過|沒通過|沒核過|沒過)|照(?:執行)?(?:去年|上年度|前一年度)|舊預算|先.{0,9}(?:理監事|理事會|監事會).{0,13}(?:同意|通過|追認|提下次大會)/.test(reversed);
 if(!tag&&!failed&&!rejected&&!(generic&&(/大會/.test(z)||!!named)))return null;
 const s=tag==='開成否決'?'rejected':tag==='未開成'?'failed':tag==='尚未表決'?'pending':tag?'unknown':failed?'failed':rejected?'rejected':upcoming?'pending':'unknown';
 const baseName=named||'一般協會';
 const lead={
 rejected:'大會有開成、預算被否決，不能因而自動延用去年預算，也不能把理監事同意當成大會通過。應按程序修正後再提大會。',
 failed:'如果確實未能如期召開大會，可依法先由理事會及監事會通過，或由理監事聯席會議通過；之後要提大會追認，再報主管機關備查。',
 pending:'大會還沒表決，不等於預算已通過。先編妥方案並按程序提大會；不能在未到開會日期時，就以「未能如期召開」自行適用例外。',
 unknown:'「已開大會但遭否決」與「大會沒開成」的程序不同。兩種情況都不能直接把去年預算當今年的新支出授權。'}[s];
 const draft=['預算和決算分開，理事會負責編造',
  '理事會在年度開始前編年度工作計畫和收支預算；年度結束後三個月內編上年度工作報告和會計報告。人民團體法第34條明定決算先送監事會審核，審核結果一併提會員（代表）大會；例外的兩會先同意不是說預算和決算可以任一會各自決定。'+(/決算.{0,10}(?:已過|通過)|(?:只有|另案|去年).{0,8}決算.{0,8}(?:已過|過了|通過)/.test(z)?'您提到上年度決算另案已通過，這不能代替今年預算的通過；分別記明每案結果。':'')];
 const procedure=s==='rejected'?['把不同意的理由記下，修正後再提大會',
  '社會團體財務處理辦法第11條的先經理監事通過，只處理因故未能如期召開大會，不適用已開成且表決否決的情況。先釐清會員反對理由，由理事會修正預算或工作計畫，必要時依章程及人民團體法第25、26條召集臨時大會。照規定通知會員、附議程並報請主管機關派員列席，依法通過後再報主管機關。']:
 s==='failed'?['確實沒開成，兩會先通過後還須大會追認',
  '第11條允許在確實未能如期召開會員（代表）大會時，先經理事會及監事會分別通過，或由合法理監事聯席會議通過。保留原因、出席與審議紀錄，接著照章程儘快召集能依法開成的大會，提報大會追認後再報主管機關。先審過、先送資料或告知承辦都不等於正式備查。'+(/颱風|延期|改期/.test(reversed)?'遇颱風延期，大會改定日期後按召集規定重新通知；立案在縣府的團體，可先向縣府承辦說明延期，但不是現在就把未經大會追認的預算當正式備查。':'')]:
 s==='pending'?['等到按程序開會並表決',
  '先確認預算內容、通知、議程及召集；法律沒有因尚未開會就讓舊預算自動延用。若到期確因故無法開會，再核對第11條的程序。']:
 ['已表決沒通過，和未能召開分兩條路',
  '已開成且否決：修正後再提大會；不能用內部同意代替。因故未能如期召開：可先由理事會及監事會或理監事聯席會議通過，之後由大會追認再報備查。還在排會且尚未發生未能召開事由者，先按通常流程提大會。'];
 const minute=s==='failed'?['不要把沒成會寫成有表決',
  '記錄原排時間、通知、無法開會原因及實際出席，不把未成會寫成通過或否決。日後實際召開並閉會的會員（代表）大會紀錄，依會務輔導辦法第12條在閉會後30日內報主管機關備查。原臨時處理紀錄依其種類留存並按要求提供。']:
 s==='rejected'?['原大會紀錄照實送，沒有通過也要記載',
  '會務輔導辦法第12條規定大會紀錄自閉會後30日內報備查。照實記日期、出缺席、表決及預算未通過，不改寫成通過或已備查；將來重提的會議另有自己的紀錄和期限。會議紀錄送備查，不是該預算已通過。']:
 ['各場實際開成的大會各自記錄','實際召開會員（代表）大會，閉會後30日內報紀錄備查。尚未召開或沒成會的情形，據實保留原因，不以未開成的會議申報出席表決結果。'];
 const money=['已到期的責任和新支出分開',
  '已有效約定的租金、薪資（薪水、工資）或其他義務，並不因預算尚未通過而自動消失。財務人員先盤點到期日、契約、法定付款義務與可依法使用的資金，向主管機關核對過渡處理。新設備、新活動、新合約等未承諾支出，不要只用舊預算或理事長口頭同意先承諾。資料不足不能判定某份契約效力，也不說所有開支一律停付。'];
 const funding=['補助與委辦，按原案及實際進度辦',
  '已核定、還在審查、已簽約或尚未簽約不能互換。指定補助與限定用途收入依核定函、合約和原承辦規定，不擅自挪給其他開支，不把未核定當可請款。需要更改期間、項目或付款方式，先找原補助或委辦機關書面確認。'+(/先墊|代墊|墊款/.test(reversed)?'個人先墊款不會讓未經授權的支出變成核准，也不能保證可從補助歸還；核對當時授權、原核定用途及憑證再判斷。':'')];
 const financed=/補助|專款|限定用途|委辦|指定款/.test(reversed);
 const payroll=/工資|薪水|薪資|聘書|員工|工作人員/.test(reversed);
 const pass=!tag&&s==='unknown'&&raw.length<300;
 const steps=[procedure,draft,minute,money,...(financed?[funding]:[])];
 return {direct:true,category:baseName+'｜大會預算未通過或未召開',title:baseName+'：預算表決沒過，和大會沒開成不同',summary:(!named?'若是一般協會：':'')+lead,steps,refs:[people,finance,records,...(payroll?[labor]:[]),...(financed&&/屏東|縣府|縣政府/.test(reversed)&&!/(?:高雄|新北|台北|臺北|臺南|台南|台中|臺中).{0,3}(?:政府|縣府|市府)/.test(reversed)?[grant]:[])],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:pass?'clarify':!!named&&(s==='failed'||s==='rejected')?'cross-association-budget-vote':'compound'},budgetAssemblyContext:{named},budgetAssemblyPriority:!!named&&(s==='failed'||s==='rejected')&&!/收受罰單|章程修改|董事選舉|資遣案/.test(z),
 ...(pass?{choiceHeading:'這次會員（代表）大會實際是哪一種情形？',choices:[['已開成，預算沒通過','開成否決'],['大會未能如期開成','未開成'],['還在排會，尚未表決','尚未表決'],['不清楚有沒有表決','不清楚']].map(([label,key])=>({label,question:raw+'；大會預決算確認：'+key+'。'}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;
else root.verifiedAssociationBudgetAssemblyVote=route;
})(typeof window==='object'?window:globalThis);

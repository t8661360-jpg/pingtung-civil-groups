(function(root){
'use strict';
const src=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const law=(n)=>src('人民團體法第'+n+'條','D0050091',n);
const finance=(n)=>src('社會團體財務處理辦法第'+n+'條','D0050097',n);
const guidance=(n)=>src('人民團體會務輔導辦法第'+n+'條','D0020094',n);
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換一題|換題|新題|另問|另案|換個問題)/.test(raw);
 const follow=!!prior&&!reset&&/^(?:更正|補充|其實|那|如果|改一下|剛才)/.test(raw);
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:合作社|公會|工會|會員大會|監事會)[，,、；;](?:而是|是)?/g,'');
 if(!t||t.length>360||/合作社|公會|工會|農會|漁會|基金會|管委會|信用社/.test(t))return null;
 const assoc=/協會|社會團體|人民團體/.test(t);
 const auditor=/監事(?:會)?|常務監事/.test(t);
 const accounts=/決算|帳目|查帳|會計報告|財報|審帳/.test(t);
 const submit=/報|送|備查|交.{0,5}(?:縣府|主管機關)|用印|蓋章|簽/.test(t);
 const chairRefusal=/理事長.{0,14}(?:不想|不肯|拒絕|不願|拒|不簽|不蓋|不送)|(?:不想|不肯|拒絕|不願).{0,5}(?:簽|蓋章|報送|核章)|理事長.{0,10}(?:不在|沒有簽)/.test(t);
 const fact=t.replace(/(?:不是|並非|不是說)(?:大會|會員大會)?(?:還沒|沒有|尚未|未曾)(?:召開|開|舉行|通過|議決)(?:會員(?:代表)?大會|大會|決算)?/g,'');
 const before=/(?:還沒|沒有|未曾|尚未|未能如期)(?:召開|舉行|開|經).{0,8}(?:大會|會員)|(?:會員大會|大會).{0,9}(?:還沒開|沒開|尚未開|還沒通過|尚未通過)/.test(fact);
 const after=!before&&/(?:大會|會員代表大會).{0,10}(?:通過|同意|已議決)|(?:決算|財報).{0,9}(?:已|經過).{0,6}大會/.test(fact);
 const explicitAssembly=/不是監事會|用(?:一般)?會員身分/.test(raw)&&/會員(?:代表)?大會/.test(t);
 const discuss=/代理|委託|代簽|幫忙簽到|先簽|代.{0,4}去|晚到|先算.{0,5}出席|不能來|沒到|還未到|到不了/.test(t);
 let kind=null;
 if(!explicitAssembly&&(assoc||follow||/理事長/.test(t)&&auditor)&&accounts&&submit&&chairRefusal||!explicitAssembly&&follow&&prior.kind==='filing'&&(accounts||/追認|各自.{0,5}書面意見/.test(t))&&(submit||/追認/.test(t))&&(before||after||/先.{0,4}報|追認/.test(t)))kind='filing';
 else if(!explicitAssembly&&(assoc||follow)&&auditor&&accounts&&discuss&&!/已審核.+監事.*去大會/.test(t))kind='attendance';
 if(!kind)return null;
 let title,summary,steps,refs;
 if(kind==='filing'){
  title='監事會可反映拒簽，不能當然替協會送決算';
  summary='如果是一般協會或社會團體，監事會負責審核、監察，現行規定沒有授權監事會只因理事長拒簽，就代簽、用印或當成協會的正式決算報備。向縣府反映拒簽或請求協助，和由協會正式報送決算，是兩件事。';
  steps=[['依決算目前進度處理',before?'你說大會還沒開。因故不能如期開大會時，依財務處理辦法第11條，可先由理事會及監事會分別通過，或由合法聯席會議通過，但仍須大會追認後再報備，各自的書面意見不等於合法會議決議或大會追認，不能先把它當成已通過的正式件。':after?'你說大會已通過。先保留大會決議、原決算及審核紀錄，核對章程、正式表件與有權簽署、用印及送件的人。不能僅因拒簽就自己替簽，也不能據此斷言大會決議失效。':'一般先由理事會編製、監事會依規監察，經會員（代表）大會通過後，由團體按正式程序報備。如果已開會，還要確認是否由會員大會通過決算；理事會同意不等於大會通過。也請分清楚拒簽的是決算表、用印，還是正式報送。'],
   ['可由監事會留下書面意見並依法反映','依會務輔導辦法第17條，監事會發現不當可提出糾正意見送理事會，理事會不處理可提報會員（代表）大會。保留實際的決議、審核及拒簽經過，必要時向原立案主管機關說明，請確認可受理的程序及表件；不預設屏東縣府會把監事會的書面反映當成已報備。']];
  if(/臨時(?:大會|會議)|召集/.test(t))steps.push(['有需要可依法請求召開臨時大會','依人民團體法第25條及會務輔導辦法第15條，監事會可發函請理事長召開；理事過半或會員（代表）五分之一以上也可依法書面連署。召集未完成時循主管機關指定召集程序，不由監事自行以理事長名義召集。']);
  refs=[finance(11),finance(22),guidance(17),...(/臨時|召集/.test(t)?[law(25),guidance(15)]:[])];
 }else{
  title='監事會須本人到場，代簽或晚到前都不算';
  summary='監事會查帳或審決算，不能請理事或其他人代監事出席、簽到或簽核。監事本人還沒到，就不能先算他出席；先用當時依法應出席的人數和實際到場人數核對是否成會。';
  steps=[['先看當時是否成會，再看能不能作成決議','可以先準備資料，不在未成會時代替監事會決議。如果其他監事已合法達成會人數，按實際出席及表決辦；沒達成就不要先作決議。本人後來到場，如實記下到場時間和參與的議案，不用後簽替先前未成會或未通過的部分補正。必要時依法另行開會和決議。'],['準備資料不等於完成監事會審核','財務查核是監事會職權，理事會先依法備好資料。監事會形成真實審核結果後，再走會員（代表）大會和正式備查流程；個別理事簽字不能代替。']];
  refs=[law(31),guidance(16),guidance(12),finance(22),finance(11)];
 }
 return {direct:true,title,category:'一般協會｜決算審核與報備',summary,steps,refs,questionState:{focus:'compound'},decisionSupervisionContext:{kind},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationDecisionSupervision=route;
})(typeof window==='object'?window:globalThis);

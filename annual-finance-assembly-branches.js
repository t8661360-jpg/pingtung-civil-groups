'use strict';
(function(root){
const groups='(?:屏東)?縣(?:市)?商業會|商業同業公會|同業商業公會|同業公會|(?:一般|普通)(?:立案)?(?:社會團體|協會)|(?:我們|本會)(?:是|屬於)?社會團體|^社會團體|(?:只是|只有|僅)?(?:縣府|主管機關)立案(?:的)?協會';
const key=x=>/商業會/.test(x)?'chamber':/同業/.test(x)?'guild':'social';
const labels={chamber:'縣（市）商業會',guild:'商業同業公會',social:'一般社會團體'};
const excluded=/合作社|工會|工業|職業公會|同業公會聯合會|直轄市商業會|全國商業|有限(?:責任|公司)|行政法人|公益信託|監事(?:出缺|卸任|辭)|未(?:經)?(?:審核|查核)|利益迴避|利益衝突|詐欺|監事會或監事拒|(?:章程|改選|選舉|人事|會址|罷免)決議|(?:理事會|監事會|監事)(?:決議|表決)?(?:未通過|不通過|退回|否決)|(?:決算|財報)(?:被|遭)(?:理事會|監事會|監事)|會計師|董事會|補助|專戶|興辦事業|另立會計|募款|稅務|國稅|選舉|罷免|解散|扣繳|報表有哪些|欄位|填法|怎麼填/;
const annual=/年度(?:決算|收支決算|財務|財報|會計|帳|終了)|去年度(?:財務|決算|帳)|去年.{0,14}(?:財務|財報|整年|收支|決算|帳|年度)|去年整年的帳|(?:前年|上一(?:個|整)?年|前一年|上個會計年度).{0,12}(?:財務|財報|決算|會計|帳)|上年度.{0,10}(?:財務|決算|會計)|兩邊.{0,8}(?:決算|編表)|(?:年終|年底).{0,8}決算/;
const goal=/編|弄完|做完|收支|審|報(?:備|送|主管機關|主管)|送縣府|送承辦|送件|報正式|備查|先送|才報|先給主管|再給|等大會認|期限|幾月|月底|及時|如期|追認|延期|代表大會|會員大會/;
const groupList=t=>Array.from(t.matchAll(new RegExp(groups,'g')));
const lateSpeech=/(?:沒辦法|沒法|無法|不能|未能|尚未|沒有|趕不及|來不及|沒能|未|沒)(?:及時|如期|準時|按時|按期|照期|按原定(?:日期|時間)|照原定(?:日期|時間)|照預定時間)?(?:召開|開成|開會|開|舉行)|(?:大會|會議|會員代表開會).{0,7}(?:跟不上原定(?:日期|時間)|沒法(?:照|按)原定(?:日期|時間)(?:開|舉行)?|(?:不能|無法|未能)(?:如期|準時|按時|按期)(?=[，,；;。]|$))|(?:大會|會議).{0,5}(?:原本能開但已延期|照舊沒開)/;
const rejectionWords='(?:未獲通過|沒有通過|沒通過|未通過|不通過|沒過|否決|退回)';
const isRejected=t=>{
 const explicitAssembly='(?:會員(?:代表)?大會|代表大會|大會)';
 const actionable='(?:決算|財報|去年的帳|上年度帳|年度帳|帳|報表|表決|投票|決議|審議)';
 const clause='[^。；;，,]';
 return new RegExp(explicitAssembly+clause+'{0,24}'+actionable+clause+'{0,12}'+rejectionWords).test(t)||
   new RegExp(actionable+clause+'{0,10}(?:被|遭|經)'+explicitAssembly+clause+'{0,12}'+rejectionWords).test(t)||
   new RegExp(explicitAssembly+'(?:已|有|確實|實際|確定|真的|原定|已經|照常|如期|也|可以|當天|是){0,5}(?:開|閉會|召開)[^。；;]{0,25}(?:但|，|,|、|後)'+clause+'{0,13}'+actionable+clause+'{0,12}'+rejectionWords).test(t)||
   new RegExp(explicitAssembly+clause+'{0,18}'+rejectionWords+clause+'{0,12}'+actionable).test(t)||
   new RegExp(explicitAssembly+'[^。；;]{0,34}(?:決議|表決|投票)[^。；;]{0,13}'+rejectionWords).test(t)||
   new RegExp(explicitAssembly+'[^。；;]{0,20}(?:有開|已開|已經開|開完|已閉會)[，,、]?(?:但|卻)?(?:大家|代表|會員|全體會員)(?:決議|表決|投票)?'+rejectionWords).test(t)||
   new RegExp(explicitAssembly+'[^。；;]{0,14}(?:已開|開完)[^。；;]{0,6}(?:但|卻|，|,)'+actionable+'[^。；;]{0,12}'+rejectionWords).test(t)||
   new RegExp(explicitAssembly+'[^。；;]{0,12}(?:已開|有開|開了|開完)[，,、]?(?:但|卻)?'+actionable+'[^。；;]{0,13}'+rejectionWords).test(t)||
   new RegExp(explicitAssembly+'[^。；;]{0,8}(?:同樣|也)'+rejectionWords).test(t)||
   new RegExp('(?:開完|開了|閉會|實際召開)[^。；;]{0,6}'+explicitAssembly+'[，,、]?(?:但|卻)?'+actionable+'[^。；;]{0,12}'+rejectionWords).test(t)||
   new RegExp('(?:縣(?:市)?商業會|商業同業公會|一般協會|普通協會)(?:已開|已經開|確已開)(?:完)?[，,、]?(?:但|卻)[^。；;]{0,11}'+actionable+'[^。；;]{0,11}'+rejectionWords).test(t);
};
const phase=s=>{
 s=s.split(/[。；;，,](?:請(?:說|答|問|分|各)|分別|分開|說明|兩邊理事會|兩者理事會|兩邊(?:的)?編表|各要|哪(?:個|邊|些)|怎麼(?:辦|報)|先回答)/)[0];
 // Remove hypothetical recovery or comparison: it is not a finding that a meeting happened.
 const t=s.replace(/(?:不是|並非)(?:開了|已開|開完|已開完|已開後|開完後|開了後)(?:但|又|後|卻)?(?:決算)?(?:未通過|沒通過|不通過|被否決|否決|沒過)(?=[，,；;。也而]|$)/g,'').replace(/(?:如果|假如|若)(?:乙|甲)?(?:會員|代表)?(?:大會)?[^。；;，,]{0,35}(?:如期|及時|正常)[^。；;，,]{0,20}/g,'');
 if(/(?:還沒核實|還不確定|不確定|不清楚|沒有確認|尚待確認).{0,12}(?:大會|開完|開了|如期|能開)|(?:是否|有沒有).{0,13}(?:如期|按時|能不能|真的開完|已開完|通過決算)|(?:開完|開成|如期開).{0,10}(?:還沒核實|不確定|還不清楚|尚待確認)|(?:目前)?不知(?:道)?(?:會員|代表)?大會是否|還沒確認能不能(?:按時|如期|開)|大會.{0,5}(?:還)?不知(?:道)?開沒開|(?:還)?不確定(?:表決|決議)(?:的)?結果/.test(t))return 'unknown';
 if(isRejected(t))return 'rejected';
 if(lateSpeech.test(t)||/(?:沒辦法|無法|不能|未能|趕不及|沒能|沒)(?:及時|如期|正常)?(?:召開|開成|開會|開|舉行)|(?:大會|開會|會議)(?:因故|確實|也|都|原定|仍|只|還是|也確定|已確定|已|得|的|不){0,5}(?:延期|延後|開不了|開不成|開不下去)|大會.{0,6}(?:確定|確實)(?:沒開|未開)|(?:如期|及時)(?:開不了|開不成|開不下去)|(?:大會|會議)(?:仍|也|還是)?(?:沒開|未開|有延期)|確定(?:沒開|未開)/.test(t))return 'late';
 if(/(?:如期|及時|正常|照期|按期|按時)(?:召開|開完|開成|閉會|開)(?:並|且|也|並已|而)?(?:已)?(?:通過|通過決算)|(?:如期|正常|照期)(?:通過|開)|(?:開完|開成)(?:並|且|也|並已|而)?(?:已)?通過|大會(?:能|可以)(?:及時|如期|正常)(?:開|召開)|大會可(?:如期|正常)開/.test(t))return 'regular';
 return null;
};
const art=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
// Explicit failed-to-convene statements split by the stated statutory deadline.
const commercialDeadline='(?:五|5)月(?:底|末)(?:之)?前';
const commercialAssembly='(?:會員(?:代表)?|代表)?大會';
const commercialUnavailable='(?:未能|無法|不能|沒辦法|沒法|來不及|趕不及)(?:如期|及時|按時)?(?:召開|開(?:會)?|舉行)';
function explicitGuildDeadline(t){
 const fact=t.replace(/(?:不是|並非)(?:已開|開過|開完)(?:大會)?(?:但|被|又)?(?:決算)?(?:沒過|沒通過|未通過|被否決|否決)(?=[，,；;。]|而是|是)/g,'');
 const named=/商業同業公會|同業商業公會/.test(fact);
 if(!named||/(?:一般|普通)(?:協會|社會團體)|縣(?:市)?商業會|商業會|前兩個團體|兩個團體|甲乙/.test(fact))return null;
 if(!/決算|年度財報|年度會計報告|年度(?:收支)?報表/.test(fact)||!/先報|第一次報|報主管機關|報備|送縣府|備查|追認|三個月|五月底前/.test(fact))return null;
 const uncertainBeforeDeadline=new RegExp(commercialAssembly+commercialDeadline+'(?:能不能|可不可以|會不會)(?:召開|開)(?:還|仍)?(?:不確定|未確定|不清楚)|(?:不確定|尚未確認|還沒確認)'+commercialAssembly+commercialDeadline+'(?:能不能|可不可以|是否能|會不會)(?:召開|開)').test(fact);
 if(uncertainBeforeDeadline&&!/假設|如果|假如/.test(fact))return {phase:'unknown',text:fact};
 if(/(?:不確定|不清楚|不知道|可能|是否能|會不會|如果|假如|假設|若是|詢問其他公會)/.test(fact))return null;
 const rejected=isRejected(fact)||new RegExp('(?:已開|已經開|開過|開完)'+commercialAssembly+'[,，。]?[^。；;]{0,21}決算[^,，。；;]{0,8}'+rejectionWords).test(fact);
 if(rejected)return {phase:'rejected',text:fact};
 if(/(?:並非不能|不是不能|不是未能)/.test(fact))return null;
 const late=new RegExp(commercialDeadline+'(?:真的|確實|也|都|仍|確定)?'+'(?:'+commercialUnavailable+'|開不了|開不成)(?:那場)?'+commercialAssembly+'|'+commercialAssembly+commercialDeadline+'(?:真的|確實|也|都|仍|確定)?(?:開不了|開不成|沒法開|無法開|不能開|來不及開)|'+commercialUnavailable+commercialDeadline+commercialAssembly+'|'+commercialAssembly+'(?:確實|真的|已確定)?(?:開不了|開不成|沒法開|無法開|不能開|來不及開)').test(fact);
 if(!late)return null;
 const meetingFacts=fact.replace(/(?:等|等到|待|等候)(?:會員(?:代表)?|代表)?大會(?:開完|閉會|開過)/g,'');
 if(new RegExp('(?:已開|已經開|開完|開過)'+commercialAssembly+'|'+commercialAssembly+'(?:已開|已經開|開完|開過)').test(meetingFacts))return null;
 return {phase:'late',text:fact};
}
function explicitOrdinaryAccountsAndMinutes(q,prior){
 if(q.length>340||/商業會|公會|合作社|基金會|法人登記|往年已|另一場|同一天|假如|假設|如果|理事會紀錄|監事會紀錄/.test(q))return null;
 const same=/^(?:只)?更正/.test(q)&&prior?.scope==='annual-finance-assembly-branches'&&prior.ordinaryClosed===true&&!/換題|另問|另案|新題/.test(q);
 if(!/(?:一般|普通|我們的?|本)協會|一般社會團體/.test(q)&&!same)return null;
 if(!/紀錄|記錄|議事錄/.test(q)||!/決算|去年(?:的)?帳/.test(q)||!/大會.{0,9}(?:已閉會|正式閉會|已經散會|已散|散了)|(?:大會已閉會|大會真的閉會)/.test(q)||/尚未閉會|還沒散會|沒有閉會|未閉會|休會|續開/.test(q))return null;
 const endorsed=/(?:年度決算|決算).{0,10}(?:有|已|確實)(?:經|合法|正式|經合法){0,3}表決(?:並|且|而)(?:已)?通過|(?:年度決算|決算)(?:已經|已)(?:合法|正式)通過/.test(q);
 const unvoted=/(?:沒有|還沒|沒|未|從未)(?:正式)?(?:表決|投票)|只(?:有|是)?報告/.test(q);
 if(endorsed===unvoted)return null;
 if(endorsed&&/只是理事會|僅理事會|只有理事會|僅監事會|只由.+審|尚未通過/.test(q))return null;
 return {direct:true,guarded:true,category:'一般協會｜決算與大會紀錄',
  title:endorsed?'更正為合法通過：據實記錄並送備查':'大會已閉會：決算未表決，不得記成通過',
  summary:endorsed?'不用寫未通過。既然大會已合法表決通過決算，照實記載決議與結果；會議紀錄從實際閉會後30日內報主管機關備查。':'不能寫已通過。請在紀錄寫明該案只報告或討論、未表決；大會紀錄仍從實際閉會後30日內據實報主管機關備查，不必等決算重提。',
  steps:[['決算是另一份送件',endorsed?'把經大會合法通過的決算書表按實況報主管機關備查；會議紀錄30日不能直接當成全部書表的統一法定期限。':'按章程與法定程序完成監事審核後，再提會員（代表）大會正式表決；通過後才報決算備查。沒投票也不寫成否決。']],
  refs:[{title:'人民團體會務輔導辦法第12條：會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'},{title:'社會團體財務處理辦法第11條：書表及備查',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=11'}],
  questionState:{focus:'ordinary-assembly-verified-accounts-minutes'},annualFinanceAssemblyBranchesContext:{scope:'annual-finance-assembly-branches',states:{social:endorsed?'regular':'rejected'},minute:true,aliases:{},ordinaryClosed:true}};
}
function finance(raw,prior){
 let q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換個題|換(?:新)?(?:一)?題|新題|另問|改問)[：:，,]*/;
 if(reset.test(q)){q=q.replace(reset,'');prior=null;}
 if(!q||q.length>460)return null;
 const exact=explicitOrdinaryAccountsAndMinutes(q,prior);if(exact)return exact;
 const held=prior?.scope==='annual-finance-assembly-branches'?prior:null;
 const chip=q.match(/^櫃檯確認年度大會:(social|guild|chamber)(regular|late|rejected|approved-late)$/);
 let states,minute,aliases,explicitStatusUnclear=false;
 if(chip){const priorStage=held?.states?.[chip[1]];if(priorStage==='approved-undated'){if(chip[1]!=='guild'||!['regular','approved-late'].includes(chip[2]))return null;}else if(priorStage!=='unknown'||chip[2]==='approved-late')return null;states={...held.states,[chip[1]]:chip[2]};minute=held.minute;aliases=held.aliases;}
 else {
  const t=q.replace(/(?:不是(?:問)?|並非|不問)(?:社會團體的)?(?:(?:一般|普通)(?:立案)?(?:協會|社會團體)|工商團體|商業同業公會|(?:屏東)?縣(?:市)?商業會|商業會|(?:今年|本年度)(?:的)?期中(?:報表|收支)|一般協會的年度決算)(?=[，,；;。也而:：]|$)/g,'');
  if(excluded.test(t)||/(?:今年|本年度).{0,8}(?:期中|迄今|本月|最近|截至.{0,12}開會)/.test(t))return null;
  const found=groupList(t);
  const commercialForms=/(?:商業同業公會|同業公會|縣(?:市)?商業會)/.test(t)&&/年度決算|去年(?:那套帳|的帳|.{0,6}決算)|去年的決算|年度財務/.test(t)&&/哪些(?:財務)?(?:報)?表|哪幾張|哪幾份|書表|錢的表|哪些報表/.test(t);
  // A precise correction may reverse the known state for this same guild.
  // Do not infer a group when the turn names another one or resets the context.
  const guildMeetingCorrection=held&&!found.length&&Object.keys(held.states).length===1&&held.states.guild==='late'&&
   /^(?:(?:更正|補充)[：:，,]?)?(?:不是|並非)(?:開不了|開不成|不能開|沒開)[，,：:]?(?:而)?是/.test(t)&&
   /大會/.test(t)&&/決算|年度財報/.test(t)&&!/如果|假如|假設|其他團體|另一個|另問|換題/.test(t);
  const guildRejectionCorrection=guildMeetingCorrection&&(isRejected(t)||/(?:會員(?:代表)?大會|代表大會|大會)(?:已開|有開|開完)[，,]?(?:但|卻)(?:沒通過|沒有通過|未通過)(?:上年度|去年|年度)?決算/.test(t));
  const confirmedGuildApproval=guildMeetingCorrection&&!guildRejectionCorrection&&
   /^(?:(?:更正|補充)[：:，,]?)?(?:不是|並非)(?:開不了|開不成|不能開|沒開)[，,：:]?(?:而)?是(?:會員(?:代表)?大會|代表大會|大會)(?:(?:在)?(?:五|5)月底前(?:已經|已|就已經|就已|確實)|(?:已經|已|確實)(?:如期|按時|及時|(?:在)?(?:五|5)月底前)?)(?:召開|開完|開了)[，,]?(?:而且|並且|並|且|也)?(?:已經|已)?(?:正式)?通過(?:了)?(?:上年度|去年|年度)?(?:決算|年度財報)(?=[，,。；;！!]|$)/.test(t)&&
   !/(?:後來|嗣後|但其後).{0,9}(?:否決|廢止|撤銷|取消|不通過)/.test(t);
  const provenOnTime=confirmedGuildApproval&&/大會(?:(?:已經|已|確實)(?:在)?(?:五|5)月底前|(?:在)?(?:五|5)月底前(?:已經|已|就已經|就已|確實))(?:召開|開完|開了)/.test(t);
  const explicit=guildRejectionCorrection?{phase:'rejected',text:t}:confirmedGuildApproval?{phase:provenOnTime?'regular':'approved-undated',text:t}:explicitGuildDeadline(t);
  if(explicit){
   states={guild:explicit.phase};aliases={};explicitStatusUnclear=explicit.phase==='unknown';
   minute=Boolean((guildRejectionCorrection||confirmedGuildApproval)&&held.minute)||/紀錄|記錄/.test(explicit.text);
  }else{

  if(/(?:假設|如果|假如).{0,19}(?:決算|財報).{0,14}(?:沒過|不通過|否決)/.test(t))return null;
  const follow=held&&/^(?:只更正|更正|(?:只)?(?:再)?補充|只改)/.test(t);
  if(follow){
   const named=t.match(/^(?:只更正|更正|(?:只)?(?:再)?補充|只改)[：:，,]?(?:只有)?(甲|乙)/)?.[1];
   const label=found[0];aliases=held.aliases;
   const onlyNamedGuild=!label&&Object.keys(held.states).length===1&&Object.hasOwn(held.states,'guild')&&/只有公會|只改公會|只更正公會/.test(t)&&/如期通過決算/.test(t)&&!/另一|其他團體|商業會|協會/.test(t);
   const target=named&&aliases?.[named]|| (label?key(label[0]):onlyNamedGuild?'guild':null);
   if(!target||!Object.hasOwn(held.states,target))return null;
   const start=named&&aliases?.[named]?0:(label?.index??0);
   const finish=found.find(x=>x.index>start&&key(x[0])!==target)?.index??t.length;
   const one=t.slice(start,finish).split(/(?:，|,)(?:其他|其餘|甲(?:還|原|不|維持|確實)|乙(?:還|原|不|維持|確實))/)[0];
   const next=phase(one);
   if(!next)return null;
   states={...held.states,[target]:next};minute=held.minute;
  }else{
   const clearlyBothCommercial=found.length>=2&&found.every(x=>key(x[0])!=='social')&&/決算/.test(t)&&/如期通過決算|通過年度收支決算/.test(t);
   if(!found.length||(!annual.test(t)&&!clearlyBothCommercial&&!commercialForms)||(!goal.test(t)&&!commercialForms))return null;
   const hasSocial=found.some(x=>key(x[0])==='social');
   if(!/(?:商業同業公會|同業商業公會|縣(?:市)?商業會)/.test(t)&&!commercialForms&&!/不是工商團體|不適用工商/.test(q)&&!(hasSocial&&['late','rejected'].includes(phase(t))&&/報|送|備查|追認|審|紀錄/.test(t)))return null;
   states={};aliases={};
   for(const [i,x] of found.entries()){
    const k=key(x[0]);const label=t.slice(Math.max(0,x.index-4),x.index).match(/(甲|乙)(?:是|為|屬於)?$/)?.[1];
    if(label)aliases[label]=k;
    const sub=t.slice(x.index,found[i+1]?.index??t.length);
    const status=phase(sub)??(commercialForms&&/會員(?:代表)?大會如期通過|會員(?:代表)?大會都照常開.{0,8}已通過/.test(sub)?'regular':null);
    if(!Object.hasOwn(states,k)||states[k]===null)states[k]=status;
    else if(status!==null&&status!==states[k])states[k]='unknown';
   }
   const explicitSharedDelay=new RegExp('(?:'+groups+')(?:與|和|及|跟)(?:'+groups+')都[^。；;]{0,55}(?:大會|各大會)[^。；;]{0,14}(?:如期開不了|未能如期開|沒如期開|不能如期開|無法開|沒辦法及時開)').test(t);
   if(explicitSharedDelay||/(?:兩邊|兩者|雙方|甲乙|兩個團體).{0,12}(?:會員|代表)?大會.{0,10}(?:都|皆)(?:確定|原定|仍){0,4}(?:未能|無法|不能|開不了|不會|沒辦法)|兩邊.{0,16}(?:都|皆)(?:無法|不能)(?:及時|如期)?(?:召開|開)|兩邊(?:都|皆)[^。；;]{0,28}(?:但|且)(?:會員|代表)?大會[^。；;]{0,10}(?:如期開不了|未能如期開|沒如期開|不能如期開|沒辦法及時開)/.test(t)){
    for(const k of Object.keys(states))if(states[k]===null)states[k]='late';
   }
   const sharedDelay=t.match(/(?:兩場|兩邊|兩者|雙方|甲乙|兩個團體)[^。；;]{0,20}大會(?:都|皆)?([^。；;，,]{0,23})|大會(?:兩邊|兩場|兩者|雙方)(?:都|皆)[^。；;，,]{0,20}|決算[^。；;，,]{0,13}(?:都|皆)(?:沒能|不能|未能|無法|趕不及|來不及)(?:按期|如期|準時|及時|按時)?(?:召開|開)(?:會員|代表)?大會|(?:兩場|兩邊|兩者|雙方|甲乙)[^。；;]{0,10}(?:都|皆)(?:沒能|不能|無法|趕不及|來不及)(?:按期|如期|準時|及時|按時)?(?:召開|開)?(?:會員|代表)?大會|(?:會員|代表)?大會(?:都|皆)(?:趕不及|來不及|不能按時|不能如期|無法準時|沒法照原定)[^。；;，,]{0,13}/);
   if(Object.keys(states).length>1&&sharedDelay){
    const phrase=sharedDelay[0];
    if(!/如果|假如|不確定|是否/.test(phrase)&&(phase(phrase)==='late'||/(?:趕不及|來不及|不能如期|無法準時|不能按時|沒法照原定|沒能按期)/.test(phrase))){
     for(const k of Object.keys(states))if(states[k]===null)states[k]='late';
    }
   }
   // Later pronouns such as 甲...乙... cannot inherit the previous named organization's phase.
   const marks=[...t.matchAll(/(?:^|[；;。，,、：:])(?:而|但|只有)?(甲|乙)(?=(?:的)?(?:原訂|原定|原本|會員|代表|大會|先|已|還|確定|沒|照舊|能|不|不能|沒有|沒|是|曾|照期|如期))/g)];
   const phaseTagged=new Set();
   for(const [i,m] of marks.entries()){
    const k=aliases[m[1]];
    if(!k||phaseTagged.has(k))continue;
    const snippet=t.slice(m.index,marks[i+1]?.index??t.length).replace(/^[；;。，,、：:]/,'').split(/[；;。]/)[0];
    if(!/(?:大會|開完|閉會|如期)/.test(snippet))continue;
    const st=phase(snippet);if(st!==null){states[k]=st;phaseTagged.add(k);}
   }
   if(commercialForms&&Object.hasOwn(states,'guild')&&Object.hasOwn(states,'chamber')&&/都照常開會員(?:代表)?大會.{0,8}已通過/.test(t)&&!/未通過|不確定|沒通過/.test(t)){
    if(!states.guild)states.guild='regular';if(!states.chamber)states.chamber='regular';
   }
   if(new RegExp(rejectionWords).test(t)&&!Object.values(states).some(x=>x==='rejected')&&!/不是(?:開了|已開|開完|已開完|已開後|開完後|開了後)/.test(t))return null;
   // Only consider minutes when the question actually asks about them (rather than saying "not minutes").
   const m=t.replace(/(?:不是|不問|不用問)(?:要問|要算|要看|開會|大會)?會議(?:紀錄|記錄)/g,'');
   minute=/大會紀(?:錄|錄)|大會記錄|會議紀錄|閉會紀錄|(?:紀錄|記錄).{0,7}(?:多久|何時|要報|怎麼寫|哪一天)|(?:多久|何時|要報|另報).{0,8}(?:紀錄|記錄)|開完的(?:會議)?紀錄|閉會.{0,5}(?:三十|30)|(?:閉會|沒開|未開).{0,18}(?:三十|30)(?:天|日).{0,10}(?:紀錄|記錄)|沒開.{0,7}(?:會議)?(?:紀錄|記錄).{0,10}(?:三十|30)/.test(m);
  }
  }
 }
 const steps=[];
 const keys=Object.keys(states);
 const requestsCommercialForms=keys.some(k=>k!=='social')&&/哪些(?:財務)?(?:報)?表|哪幾張|哪幾份|書表|錢的表|哪些報表/.test(q);
 if(requestsCommercialForms)steps.push(['工商團體的年度決算書表','理事會編當年度工作報告，加上五張表：收支決算表、現金出納表或現金流量表（二擇一）、資產負債表、財產清冊及基金收支表。監事會（或監事）審核後出具審核意見書，送回理事會再提大會。不要拿預算書或會議紀錄取代決算表。']);
 for(const k of keys){
   const st=states[k],label=labels[k];
   if(st==='rejected'){
    const advise=k==='social'
      ?'會員（代表）大會已開，但沒有通過年度決算，不能當成正式通過報備，也不適用因故未如期開會的程序。建議理事會依實際決議修正，按應有程序送監事審查及重新提會；經大會通過後，方以通過的決算報主管機關備查。'
      :'會員（代表）大會已開，但沒有通過年度決算，不適用沒開大會先報的例外。依內政部台(85)內社字第8522961號函，理事會按大會決議重新編造或修正，送監事會審核，再提下次會員（代表）大會；審議通過後才報主管機關備查。不要把否決的版本當成正式通過，也不要自行認定原期限延長。';
    steps.push([label+'｜大會已開但決算未通過',advise]);continue;
   }
   if(k==='guild'&&/^(?:approved-undated|approved-late)$/.test(st)){
    const when=st==='approved-late'
      ?'若當初確實來不及開，後來通過不會補回「應先報主管機關」這一步。據實向主管機關補充實際日期、通過的決算和大會紀錄；若當時未先報，不倒填，也不要自行當成已如期送件。'
      :'若大會如期召開且通過，按正常流程於次年五月底前報請主管機關備查，不用另走延期追認。若當時確實未能及時召開，先報後追認的時序仍要核對；把實際日期、通過的決算及大會紀錄據實送原主管機關，不能用日後通過回填已先報。';
    steps.push([label+'｜已開且通過，另核有沒有如期',when]);continue;
   }
   if(k==='social'){
    const normal='大會如期並通過後報主管機關備查；第11條未訂同一個五月底期限。';
    const late='因故未能如期開會員（代表）大會，可先由理事會和監事會各正式通過，或由合法理監事聯席會議通過；事後由大會追認，追認後再報主管機關備查。不能只讓理事會看過就送。';
    steps.push([label+'｜按社會團體財務處理辦法第11條','理事會在年度終了後 3 個月內編上年度工作報告及會計報告，監事會先審核，再提大會。'+(st==='regular'?normal:st==='late'?late:normal+' '+late)]);
   }else{
    const normal='會員（代表）大會如期通過後，於次年五月底前報請主管機關備查。';
    const late='會員（代表）大會因故未能及時開，應先報主管機關，之後再提請大會追認，不能等追認後才第一次報。';
    steps.push([label+'｜按工商團體財務處理辦法第12條','理事會在年度終了後 3 個月內編工作報告及決算相關報表，由監事會審核、出具意見送還理事會，再由理事會提會員（代表）大會。'+(st==='regular'?normal:st==='late'?late:normal+(explicitStatusUnclear?' 先分清未能召開與已開未通過：':' 若非如此：')+late+(explicitStatusUnclear?' 若已開但決算未通過，不能套未能召開的例外，也不能報成已通過。':''))]);
   }
 }
 if(minute){
  const lines=['別把大會紀錄和年度決算報備當成同一個期限。未實際召開、未閉會，不能從原定日期起算閉會後期限。'];
  if(keys.some(k=>states[k]==='rejected'))lines.push('已閉會的那場仍按規定送會議紀錄，照實記載決算未通過及後續處理的決議，不可寫成通過；不能以後續補正日取代原會議的閉會日。');
  if(keys.includes('social'))lines.push('一般社會團體的會員（代表）大會紀錄，自實際閉會後 30 日內報主管機關備查。');
  if(keys.includes('guild'))lines.push('商業同業公會則依施行細則第25條於會議後 15 日內分送會員，並報主管機關與目的事業主管機關備查。');
  if(keys.includes('chamber')&&keys.length>1)lines.push('如果也在問縣商業會的某場紀錄，請只補是哪一場及是否實際開完，我們再另核其會務規定。');
  steps.push(['大會紀錄是另一份文件',lines.join(' ')]);
 }
 const refs=[];
 if(keys.some(x=>x!=='social'))refs.push(art('工商團體財務處理辦法第12條：編造及備查','D0050106',12));
 if(keys.some(k=>k!=='social'&&states[k]==='rejected'))refs.push({title:'內政部台(85)內社字第8522961號函：工商團體決算不通過',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219285'});
 if(keys.includes('social'))refs.push(art('社會團體財務處理辦法第11條：決算及大會追認','D0050097',11));
 if(minute&&keys.includes('social'))refs.push(art('人民團體會務輔導辦法第12條：大會會議紀錄','D0020094',12));
 if(minute&&keys.includes('guild'))refs.push(art('商業團體法施行細則第25條：會議紀錄','D0050101',25));
 const onlyCommercialDelay=keys.length===1&&keys[0]!=='social'&&states[keys[0]]==='late'&&/幾月|哪個月|月底|什麼時候.{0,6}報|何時.{0,6}報|報備期限|報送期限|何日前|先報|第一次報|追認/.test(q);
 const unknown=keys.filter(x=>states[x]==='unknown');
 const approvedUndated=states.guild==='approved-undated';
 const choices=approvedUndated?[{label:'五月底前已開並通過',question:'櫃檯確認年度大會:guildregular'},{label:'五月底後才開並通過',question:'櫃檯確認年度大會:guildapproved-late'}]:unknown.length===1?[{label:labels[unknown[0]]+'如期召開且通過',question:'櫃檯確認年度大會:'+unknown[0]+'regular'},{label:labels[unknown[0]]+'不能及時召開',question:'櫃檯確認年度大會:'+unknown[0]+'late'},...((explicitStatusUnclear||keys.some(k=>states[k]==='rejected'))?[{label:labels[unknown[0]]+'已開但決算未通過',question:'櫃檯確認年度大會:'+unknown[0]+'rejected'}]:[])]:null;
 return {direct:true,guarded:true,category:'團體財務｜年度決算與大會延期',title:'編造、審核、決議和備查是不同時點',summary:(requestsCommercialForms&&keys.every(k=>k!=='social'&&states[k]==='regular')?'如期通過後，年度決算於次年五月底前報主管機關備查。 ':'')+(approvedUndated?'已開且通過，不是未開會或未通過。只需再確認大會是否在五月底前召開並通過。 ':states.guild==='approved-late'?'大會逾期才通過，送件要保留實際日期。 ':'')+(onlyCommercialDelay?'工商團體決算通常在次年五月底前報備。大會確實來不及開，要先報主管機關，再提大會追認；不要等追認才第一次報，也不要自行認定期限順延。 ':'')+(/前年|以前的年度|指定年度/.test(q)?'年度收支按所問的完整會計年度':'年度收支按上一完整曆年')+'（1 月 1 日至 12 月 31 日），不填到開會當天。'+(followUp(held,q)?'只更新你更正的團體，其他條件不變。':'')+(unknown.length===1?'只需確認'+labels[unknown[0]]+'的大會是否及時召開且通過決算。':''),steps,refs,questionState:{focus:'cross-annual-finance-assembly-branches'},annualFinanceAssemblyBranchesContext:{scope:'annual-finance-assembly-branches',states,minute,aliases},...(choices?{choiceHeading:'只確認這一個團體的大會狀態',choices}:{})};
}
function followUp(h,q){return Boolean(h&&/^(?:只更正|更正|補充|只補充|櫃檯確認)/.test(q));}
if(typeof module==='object'&&module.exports)module.exports=finance;else root.verifiedAnnualFinanceAssemblyBranches=finance;
})(typeof window==='object'?window:globalThis);

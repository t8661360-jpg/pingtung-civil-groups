(function(root){
'use strict';
const assembly='會員（會員代表）大會',board='理事會',audit='監事會',joint='理監事聯席會議';
const types=()=>/(?:會員(?:（會員代表）|\(會員代表\)|代表)?大會|理監事聯席(?:會議|會)?|理事會(?!長|員)|監事會|(?<!代)大會)/g;
const canon=k=>k.includes('聯席')?joint:k.includes('大會')?assembly:k.includes('監事')?audit:board;
const org=/一般(?:協會|社會團體|人民團體)|普通(?:協會|社會團體|人民團體)|協會|社會團體|人民團體/;
const outside=/商業會|公會|工會|合作社|教育會|社團法人|(?:不是|並非)(?:一般)?(?:協會|社會團體)|選票|罷免|改選|補選|出席門檻|表決|未成會|流會|緊急事故|代簽|延期|改期|通知寄錯|遲報|漏報|補送|決算|財報|勸募|理監事辭職/;
const fields='會議日期、出席與缺席情形及決議';
const article=n=>({title:'人民團體會務輔導辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno='+n});
const doRecord=/紀錄|記錄/;
const doNotice=/通知|寄出|通知單|寄信/;
const future=/下[週周星期月次]|這[週周星期]|預計|要開|還沒開|未開|例行|開會前|提前|前幾天|提早|幾天前/;
const closed=/已(?:經)?|散會|閉會|開完|開過|上(?:次|月底|週|周|月)|前一次|前一場|昨天|完成|開完後|另一次/;
function chronology(t){
 const records=[],notices=[];
 const matches=[...t.matchAll(types())];
 for(let i=0;i<matches.length;i++){
  const m=matches[i], prev=matches[i-1], start=m.index+m[0].length, end=matches[i+1]?.index??t.length;
  const before=t.slice(prev?prev.index+prev[0].length:0,m.index).split(/[。；;！？!?，,]/).at(-1);
  const after=t.slice(start,end);
  const scope=before+m[0]+after, k=canon(m[0]);
  if(doRecord.test(after)&&closed.test(scope))records.push({k,idx:m.index, label:before.match(/([甲乙丙])(?:上[^：:]{0,6}|下[^：:]{0,6}|已[^：:]{0,6})?$/)?.[1]||null});
  if(doNotice.test(after)&&future.test(scope))notices.push({k,idx:m.index,label:before.match(/([甲乙丙])(?:上[^：:]{0,6}|下[^：:]{0,6}|已[^：:]{0,6})?$/)?.[1]||null});
 }
 return {records,notices};
}
function answer(primary){
 const steps=[];
 for(const k of primary.records)steps.push(['已開完或開完後的'+k+'紀錄',k===assembly?
  '從實際散會（閉會）起算，30 日內報團體主管機關備查，不是從紀錄寫好或發文日開始算。原紀錄亦應自行留存，提供會員（會員代表）查閱，至少載明'+fields+'。':
  '紀錄原則上自行留存，提供會員（會員代表）查閱，載明'+fields+'；不套用大會的 30 日例行報備。若個別決議依法另須報團體主管機關或目的事業主管機關核辦，另附相關文件依規定辦理。']);
 for(const k of primary.notices){
  const who=k===board?'由理事長召集':k===audit?'由監事會召集人（常務監事）召集':k===joint?'經理事長與監事會召集人（常務監事）同意後召集':'由理事長召集';
  steps.push(['還沒開的'+k+'通知',who+'。通常應於開會 '+(k===assembly?15:7)+' 日前通知應出席的人員，寫明會議種類、時間、地點及議程。以寄發通知為準，並保留寄發證明。']);
 }
 return {direct:true,guarded:true,category:'一般協會｜會議通知與紀錄',title:'會前通知和閉會後紀錄分開處理',summary:steps.map(x=>x.join('：')).join(' '),steps,refs:[article(12),...(primary.notices.length?[article(11)]:[]),...(primary.notices.includes(assembly)?[article(10)]:[])],closedRecordNoticeContext:primary,questionState:{focus:'closed-record-notice'}};
}
// Keep the actual assembly status separate from the date a report is compiled.
function assemblyRecess(raw,prior){
 const original=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const explicitOrdinary=/(?:一般|普通)(?:協會|社會團體|社團)/.test(original);
 const negatedGuild=explicitOrdinary&&/(?:不是|並非|不屬(?:於)?)(?:商業同業)?公會(?=[，,。；;、]|$)/.test(original);
 const correctedBoard=explicitOrdinary&&/(?:剛(?:才)?(?:說|講)成理事會不對|(?:不是|並非)理事會)[，,。；;、]/.test(original);
 const t=original.replace(negatedGuild?/(?:不是|並非|不屬(?:於)?)(?:商業同業)?公會(?=[，,。；;、]|$)/g:/(?!) /g,'')
  .replace(correctedBoard?/(?:剛(?:才)?(?:說|講)成理事會不對|(?:不是|並非)理事會)[，,。；;、]/g:/(?!) /g,'');
 if(!t||t.length>380||/(?:公會|商業會|合作社|工會|社團法人|法人登記|甲是|乙是|兩個團體|兩場|改選|補選|改期通知|提供會員|投票門檻|預算|附件|表式|補助)/.test(t))return null;
 const reset=/^(?:換新題|另問|換個問題|重新問|新的問題)/.test(t);
 const sameFollow=!reset&&prior?.assemblyRecess&&/^(?:不對|更正|補充|我說錯|剛剛|現在|同一場)/.test(t)&&/(?:同一場|那場|這場|大會|(?:已經?|真正|正式|尚未|還沒)(?:正式)?閉會|(?:只是|仍在)(?:中途)?休會)/.test(t);
 const knownOrg=/(?:一般|普通)?(?:社會團體|協會|社團)/.test(t)&&!/(?:不是|並非|不確定是不是)(?:一般|普通)?(?:協會|社會團體)/.test(t);
 if(!sameFollow&&(!knownOrg||!/(?:會員(?:代表)?大會|大會)/.test(t)||!doRecord.test(t)||!/(?:縣府|報備|備查|起算|開始算|算了嗎|期限|幾天|三十天|30天|幾日|要送|得送|怎麼算|何時報|什麼時候(?:送|報)|報(?:備)?(?:紀錄|記錄))/.test(t)))return null;
 const negative=/(?:還沒|尚未|沒有|未|不)\s*(?:正式|真正|實際)?(?:閉會|散會|開完)/;
 const resume=/(?:休會|先喊停|先休息|(?:先|中途|暫時|按了)暫停|中途休息|開到一半|開一半).{0,22}(?:續開|繼續|接著開|接下去|改天|下[週周次]|下禮拜|還沒)|(?:只(?:是|有)?|先)休會/;
 const ended=/(?:已經?|確實|真正|實際|正式)(?:正式)?(?:閉會|散會|開完)|(?:剛剛|今天)閉會/;
 // A later explicit correction of the assembly status supersedes older wording.
 const tail=t.split(/(?:更正[：:，,]?|我說錯[了，,。；;]*|(?:是)?我講錯[了，,。；;]*|不對[，,；;])/).at(-1);
 const status=negative.test(tail)||resume.test(tail)?'recess':ended.test(tail)||((negatedGuild||correctedBoard)&&/(?:開完(?:會)?|散會|閉會)/.test(tail))?'closed':null;
 if(!status||(!sameFollow&&status==='closed'&&!negatedGuild&&!correctedBoard&&!/(?:休會|(?<!不是)續開|(?:決算|會計報告).{0,14}(?:沒|未|沒有|不曾)表決)/.test(t)))return null;
 const statedFinance=/(?:去年|上年度)?決算|會計報告/.test(t);
 const statedNoVote=/(?:還)?(?:沒|未|沒有|不曾)(?:正式)?(?:表決|投票|投(?=[,，。;；!?！？]|$))/.test(t);
 const revisedVote=/(?:已經?|有)(?:正式)?(?:表決|投票)|已經?(?:正式)?通過|有投(?:票)?但沒過/.test(t);
 const noVote=!revisedVote&&(statedNoVote||sameFollow&&prior.noVote===true);
 const finance=statedFinance||sameFollow&&prior.noVote===true;
 const asksCompile=finance&&/(?:三個月|3個月|多久編|編製|編造|跟著延)/.test(t);
 const asksSubmit=finance&&noVote&&/(?:報備|備查|送件|送|當通過|寫成.{0,8}通過|寫通過|紀錄|記錄|怎麼記)/.test(t);
 if(finance&&!asksCompile&&!asksSubmit)return null;
 const steps=[['大會紀錄',status==='recess'?'如果是同一場會員（會員代表）大會暫時休會、尚未閉會，30 日報備期限還沒開始算。等這一場實際閉會，再從實際閉會起算，在 30 日內向團體主管機關報備查。':'這場既已正式閉會，會員（會員代表）大會紀錄應從實際閉會起算，在 30 日內報主管機關備查，不必等另外整理完決算。']];
 if(asksCompile)steps.push(['去年決算編製','理事會須於會計年度終了後三個月內編造上年度工作報告及會計報告。同一場大會休會或續開，不會延後這個編製期限；三個月不是大會紀錄的報備期限。']);
 if(asksSubmit)steps.push(['尚未表決的決算','在大會紀錄據實記載尚未表決；不要把決算當成已通過送備查。決算先經監事會審核，再由會員（會員代表）大會通過後另報主管機關備查。']);
 return {direct:true,guarded:true,category:'一般協會｜大會紀錄與期限',title:status==='recess'?'同一場大會只休會，30 日還沒起算':'大會正式閉會，紀錄開始起算',summary:steps.map(x=>x[1]).join(' '),steps,refs:[article(12),...(asksCompile||asksSubmit?[{title:'社會團體財務處理辦法第11條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=11'}]:[]),...(asksSubmit?[{title:'人民團體法第34條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=34'}]:[])],closedRecordNoticeContext:{assemblyRecess:true,...(asksSubmit?{noVote:true}:{})},questionState:{focus:'closed-record-notice'}};
}
function route(raw,prior){
 const assemblyStatusAnswer=assemblyRecess(raw,prior);
 if(assemblyStatusAnswer)return assemblyStatusAnswer;
 if(prior?.assemblyRecess)prior=null;
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'').replace(/^(?:換新問題|換個新問題|換個問題|換題|另問)[：:，,]?/,'');
 if(!t||t.length>430||outside.test(t))return null;
 if(prior&&/^(?:只)?更正/.test(t)&&/(?:第一(?:個|場)|上(?:週|周|次)|只(?:有)?[甲乙丙])/.test(t)){
  const parts=t.split(/[；;，,。]/).filter(Boolean);
  const head=parts.find((s,i)=>i<2&&[...s.matchAll(types())].length&&/(?:更正|其實|成|是|改為)/.test(s))||'';
  const fixed=[...head.matchAll(types())].at(-1);
  if(!fixed)return null;
  const k=canon(fixed[0]);
  const which=/下[週周]|還沒開/.test(head)?'notices':/已|開完|散會|閉會|上(?:週|周|月|次)/.test(head)?'records':null;
  if(!which||!prior[which]?.length)return null;
  const label=t.match(/只(?:有)?([甲乙丙])/)?.[1];
  const labelled=label&&prior.labels?.[label];
  const index=labelled&&labelled.which===which?prior[which].indexOf(labelled.k):prior[which].length===1?0:-1;
  if(index<0)return null;
  const result={records:[...prior.records],notices:[...prior.notices],labels:{...prior.labels}};
  result[which][index]=k;
  if(label&&labelled)result.labels[label]={k,which};
  result[which]=[...new Set(result[which])];
  return answer(result);
 }
 if(!org.test(t))return null;
 if(!doRecord.test(t)){
  // Narrow trigger: user expressly confirms this is an ordinary board meeting,
  // with identifiable board language and an explicit notice dispatch question.
  const colloquial=/(?:理事(?:們)?(?:碰面|一起開會)|例行理事會)/.test(t);
  const definite=/(?:例行|平常|不是會員大會)/.test(t)&&!/(?:臨時|緊急)/.test(t.replace(/不是臨時有急事/g,''));
  if(colloquial&&definite&&/(?:信|通知(?:單)?).{0,20}(?:寄|送出)/.test(t)&&/(?:多久|幾天)/.test(t))
   return answer({records:[],notices:[board],labels:{}});
  return null;
 }
 const without=/不是問(?:下一次|下次|這次)?(?:開會)?通知/.test(t);
 const clean=t.replace(/不是問(?:下一次|下次|這次)?(?:開會)?通知[，,、；;。]?/,'');
 const {records,notices}=chronology(clean);
 if(!records.length||(!without&&!notices.length))return null;
 const labels={};for(const [which,arr] of [['records',records],['notices',notices]])for(const r of arr)if(r.label)labels[r.label]={k:r.k,which};
 return answer({records:[...new Set(records.map(r=>r.k))],notices:[...new Set(notices.map(r=>r.k))],labels});
}
if(typeof module==='object'&&module.exports)module.exports={route,chronology};else root.verifiedAssociationClosedRecordNotice=route;
})(typeof window!=='undefined'?window:globalThis);

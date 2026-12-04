(function(root){
'use strict';
const source=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>source('人民團體法','D0050091',n), c=n=>source('合作社法','D0050112',n);
const choices={assoc:'一般協會／社會團體',coop:'普通合作社'};
// Count only votes or attendance stated for the ordinary co-op's social council.
const numberWord='(?:\\d{1,3}|[零一二兩三四五六七八九十]{1,3})';
function countOf(w){
 if(w==null)return null;
 if(/^\d+$/.test(w))return Number(w);
 const digit='零一二三四五六七八九',n=w.replace(/兩/g,'二');
 return n==='十'?10:n.includes('十')&&n.split('十').length===2 ?
  ((n[0]==='十'?1:digit.indexOf(n[0]))*10+(n.at(-1)==='十'?0:digit.indexOf(n.at(-1)))) :
  n.length===1?digit.indexOf(n):null;
}
function coopExpulsionVotes(t,prior,same){
 const n='(?<![0-9零一二兩三四五六七八九十百千])('+numberWord+')',unit='(?:名|位|人|個|席)';
 const directors='(?:理事(?:、|,|與|和|跟|及)?監事|理監事)';
 const read=patterns=>{
  for(const rx of patterns){
   const matches=[...t.matchAll(new RegExp(rx,'g'))].filter(m=>!/(?:不是|並非|原先|原本|說成|假設|若有)$/.test(t.slice(0,m.index)));
   if(matches.length===1)return countOf(matches[0][1]);
   if(matches.length>1)return null;
  }
  return undefined;
 };
 const unknown=/不確定.{0,18}(?:出席|幾人|幾名|幾個|來幾)|不知道.{0,16}(?:出席|幾人|幾個)/.test(t);
 const a=unknown?null:read([
  directors+'(?:合計|共有|實到|已到|來了|出席|親到)?'+n+unit+'(?:到場|出席|親到)',
  n+unit+directors+'(?:當天|那天)?(?:都|實際|親自|確實|真的|本人|有){0,6}(?:出席|到場|到會|到)',
  '(?:實到|實際出席|有效出席|親自出席|實際來了|實際到了)(?:有|合計)?'+n+unit+'(?:'+directors+')?(?!理事|監事|社員|會員|候補)',
  '社務會(?:那天|當天)?有'+n+unit+directors
 ]);
 const y=read([
  '(?:贊成|同意)(?:是|的有|的只有|只有|就只有|有|共|改成)'+n+'(?:票|人|位|名|個)',
  n+'(?:張)?(?:贊成票|同意票)',
  n+'(?:人|位|名|票|個)(?:贊成|同意|點頭)(?=除名|把|社員|[，、；。?!？！]|$)',
  '(?:勾同意|贊成|同意)[^，。；]{0,21}的只有'+n+'(?:票|人|位|名|個)'
 ]);
 const attendance=a===undefined&&same?prior?.attendance:a, votes=y===undefined&&same?prior?.votes:y;
 if(votes==null||votes<0)return null;
 return {attendance:attendance>0?attendance:null,votes};
}
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>425)return null;
 const picked=raw.match(/^櫃檯確認除名團體:(assoc|coop)$/)?.[1];
 const base=picked?prev?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非)(?:(?:剛剛的|原本的|先前的)(?:信用合作社|普通合作社|合作社)|信用合作社)(?=[，。！？、；:!?,]|$)/g,'').replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:協會|社會團體|合作社|剛欠費|欠費|欠繳會費|欠會費|自願退會|自動退會)(?=[，。！？、；:!?,]|$|而是)/g,'');
 if(/信用合作社|信合社|商業公會|同業公會|職業公會|工會|勞工公會|農會|漁會|公司股東|政黨|教師會|理事職位|職權解除/.test(t))return null;
 const assoc=/協會|社會團體|社團法人/.test(t), coop=/合作社/.test(t)||/不是信用合作社|並非信用合作社/.test(base)&&/社務會/.test(t)&&/社員/.test(t);
 if(assoc&&coop)return null;
 const next=!picked&&!assoc&&!coop&&!!prev?.group&&/^(?:那|更正|如果|所以|補充)/.test(t)&&!/換題|新題|另外|借款|交接/.test(t)&&/除名|書面通知|刪名|陳述|異議|投票|會費.{0,12}(?:期|繳)/.test(t);
 const group=picked||(assoc?'assoc':coop?'coop':next?prev.group:null);
 const noDue=/(?:期限|日期|繳費日|繳款日).{0,5}(?:還|尚)?(?:沒|未)(?:有)?到|還沒到期|未到期|未逾期|沒過期|未屆(?:期|期限)/.test(t);
 const hasDues=/會費|欠費|欠繳|補繳|繳費|繳款/.test(t);
 const rights=/刪.{0,4}(?:名|名字|名冊)|除名|開除|停權|投票|投給|表決|會籍/.test(t);
 const misconduct=/刑事判決|判刑|有罪|違(?:反|背).{0,7}(?:章程|會章|法令|決議)|違章程|危害.{0,5}(?:團體|協會)|紀律|鬧事|罵人/.test(t);
 const imposed=/除名|開除.{0,7}(?:會員|社員|他)|(?:理事會|經理|總幹事).{0,9}刪|踢出|把.{0,8}社員.{0,3}踢掉|踢掉社員|取消.{0,5}(?:會籍|會員|社員)/.test(t);
 if(group==='coop'&&imposed&&/(?:技術員|事務員|候補|代理|代投|無效票|廢票|未合法召集|未達出席門檻|已流會)/.test(t))return null; // specialised meeting and vote-validity route
 const premature=hasDues&&noDue&&rights&&(group==='assoc'||(!group&&!coop));
 const preMeeting=/下週|下周|(?:尚未|還沒|未)開|還沒召開|會前|下次|大會根本沒表決|大會未(?:表決|決議)/.test(t);
 const corporate=/(?:法院登記(?:為)?社團法人|已(?:經)?(?:辦妥|完成|辦理)?法人登記|本會是社團法人)/.test(t)&&!/未(?:辦|登記)|沒(?:有)?辦/.test(t);
 const earlyDrop=group==='assoc'&&!corporate&&imposed&&preMeeting&&/沒(?:有)?表決|口頭|先.{0,10}(?:不發|不讓|扣|刪|剔)|不算出席分母/.test(t)&&/除名|開除會員/.test(t);
 if(earlyDrop){
  const totalText=t.match(/(\d+|一百)\s*(?:個|位|名)?(?:有效|有資格|應出席的)?會員(?:含|包括|[，、；。,;]|$)/)?.[1]??t.match(/(?:有效|有資格|全體)會員(?:有|共)?(\d+|一百)(?:位|名|人)/)?.[1];
  const presentText=t.match(/(\d+|五十)(?:個|位|名|人)?(?:已確定|確定會|會|親自|已到場|有效)?出席/)?.[1];
  const nonmemberProxy=/委託.{0,12}(?:不是|非|並非|沒有(?:入會|會籍))的?會員|委託給不是會員|非會員.{0,8}(?:代投|代理|受託)/.test(t);
  const total=Number(totalText==='一百'?100:totalText),present=Number(presentText==='五十'?50:presentText);
  const hasCount=Number.isSafeInteger(total)&&total>0&&Number.isSafeInteger(present)&&present>0&&present<=total;
  const minimum=hasCount?Math.floor(total/2)+1:null;
  const count=hasCount?'以您給的'+total+'名有效會員計，至少要'+minimum+'名合法出席。按目前'+present+'位計'+(present<minimum?'仍不足；若到場時也不足，就不能開會表決除名或改選。':'已達成會人數，會議當天仍以實際簽到或報到為準。'):'先用有效會員名冊核對，全體應出席會員須過半數，才可開會；不能先扣掉擬除名的會員來湊門檻。';
  const steps=[
   ['先核對會籍和章程','只有理事長同意、口頭告知或打算提案，都不等於已除名。若沒有其他已生效的合法權利限制，仍列在有效會員名冊，選舉也不能只憑待議除名而拒發選票。欠會費應另核章程、繳費期限及限制是否已生效，不當成當然除名。'],
   ['先算合法出席，再表決',count+(nonmemberProxy?' 委託給非會員親友的那一份，不算代理出席或投票。':' 書面委託須交給其他合格會員，每人最多代理一人。')],
   ['除名與改選分開辦','合法成會後，依章程核對除名議程和程序。要有違反法令、章程或大會決議且危害團體情節重大，並由出席人數三分之二以上同意；改選另核投票資格與決議生效時點，不回頭改原出席人數或原票。'],
   ['照實記錄，不用紀錄補足人數','把出席、委託、異議及處理結果按實況記下。會員大會會議紀錄在閉會後三十日內報主管機關備查；不能補寫成早已合法成會。']
  ];
  return {direct:true,category:'會籍｜除名與大會成會',title:'先核合法出席，不能為了除名先刪會員',summary:'不能因口頭除名或尚待表決，就先從名冊扣人或不給選票。'+(hasCount?count:''),steps,refs:[p(14),p(27),p(42),source('人民團體會務輔導辦法','D0020094',10),source('人民團體會務輔導辦法','D0020094',12),source('人民團體會務輔導辦法','D0020094',16)],disciplinaryMembershipContext:{q:base,group},preAssemblyExpulsion:true,questionState:{focus:'cross-disciplinary-membership'}};
 }
 if(!(premature||imposed&&(misconduct||coop&&!hasDues)||next&&!hasDues&&/除名|書面通知|陳述|異議/.test(t)||group==='coop'&&prev?.coopNumbers&&/^(?:更正|同一|還是同一|補充)/.test(t)&&/贊成|同意/.test(t)&&/出席|除名|書面通知|報大會/.test(t)&&!/另外|新題|換題|換個問題/.test(t)))return null;
 const refs=[],steps=[];let summary='';
 const noticeOnly=next&&/書面通知|陳述|異議/.test(t)&&!imposed&&!premature;
 const sameCoop=group==='coop'&&prev?.group==='coop'&&!/換題|換個問題|新題|另一個|另外問/.test(t)&&
  (next||/^(?:更正|同一|還是同一|補充)/.test(t));
 const coopNumbers=group==='coop'&&/(?:社務會|理監事.{0,10}出席)/.test(t)&&imposed&&!hasDues?
  coopExpulsionVotes(t,prev?.coopNumbers,sameCoop):
  sameCoop&&prev?.coopNumbers&&/贊成|同意|出席/.test(t)?coopExpulsionVotes(t,prev.coopNumbers,true):null;

 if(!group){
  summary=premature?'期限還沒到，就不能當成逾期欠費。':'先分清是團體要除名，還是本人自願退會。不能由承辦人直接刪名來代替應有的決議。';
  steps.push(['除名由誰決定，要看團體類型','一般協會與普通合作社的開會門檻、決定單位及通知程序不同。']);
 }else if(group==='coop'){
  summary=noticeOnly?'普通合作社除名決議後，要書面通知被除名社員，並向社員大會報告。':'普通合作社要除名社員，不是經理自己決定，也不是由社員大會直接做除名決議。應依章程，由社務會依法議決。';
  steps.push(['先核對章程寫的除名事由','把實際行為與章程規定逐一核對；不要把違反章程、委任經理、社員退社或理監事解職當成同一件事。'],
             ['社務會的出席與同意門檻不同','依法由全體理事、監事合計三分之二出席，才能開會；除名要取得出席理事、監事合計四分之三以上同意。不能用各自出席過半或一般議案過半取代。'],
             ['決議後書面通知並報告社員大會','書面通知被除名社員並向社員大會報告。若問會前陳述或如何救濟，請先留存章程、社務會決議、通知及送達日期，依程序向主管機關或法律窗口確認，不把社員大會決議的異議期限直接套給社務會。']);
  if(coopNumbers){
   const {attendance,votes}=coopNumbers;
   if(!attendance||votes>attendance){
    summary='目前不能判定除名通過。'+(attendance?'贊成票比出席理監事還多，請先核對點票。':'請補社務會實際有效出席的理事、監事合計有幾人。')+'不要先憑這次未確認的除名刪名或扣掉社員的投票權。';
   }else{
    const minimum=Math.ceil(attendance*3/4);
    const passed=votes>=minimum;
    summary='按社務會出席理事、監事合計 '+attendance+' 人計，除名至少要 '+minimum+' 票同意。'+
     (passed?votes+' 票已達除名票數；仍須是合法成會及章程所定事由，並書面通知被除名社員、報告社員大會。':votes+' 票不足，這次除名未通過。不能只憑這次表決刪名或不讓他投票，也不應發已除名的通知。');
    steps[2]=['書面通知與報告','依法作成除名決議後，應書面通知被除名社員，再向社員大會報告，不是請社員大會再表決一次。不能把群組口頭公告當成已完成對本人的書面通知。'];
   }
  }
  refs.push(c(28),c(52));
 }else{
  summary=premature?'會費還沒到期，不能只用這個理由刪會員姓名、不發選票或停權。':noticeOnly?'一般協會的個別通知與陳述程序要先查章程；除名不得跳過會員（代表）大會。':'理事會不能用刪名代替會員大會除名。即使有刑事判決或被指違反章程，也不等於會員資格當然消失。';
  if(premature)steps.push(['先看章程的應繳期限與選權規定','期限還沒到不算逾期。章程沒有適用的自動退會規定，就不能把它當成已退會；即使章程有規定，也要依實際期限、條件及獨立的合法資格限制判斷。']);
  steps.push(['若是紀律除名，須有實際事由及法定決議','有違反法令、章程或不遵守大會決議，且危害團體情節重大，才可提會員（代表）大會決議除名。須有會員（代表）過半數出席、出席人數三分之二以上同意。資格已依法或依章程喪失則需另查具體依據，不能把除名、停權與本人退會混用。'],
             ['保留名冊並按決議程序處理','有會籍但依法暫無選舉權者，理監事改選名冊應保留姓名並註明限制。擬除名時，核對章程的提案、議程、送達及陳述程序，保留通知與紀錄；人民團體法第14條沒有訂一律適用的會前個別書面通知天數，不宜代填期限。']);
  refs.push(p(14),p(15),p(27),source('人民團體選舉罷免辦法','D0050093',5));
 }
 return {direct:true,category:'會籍｜除名、退會與表決權',title:'先確認會員身分，再分清誰能決定除名',summary,steps,refs,disciplinaryMembershipContext:{q:base,group,...(coopNumbers?{coopNumbers}:{})},...(coopNumbers?.attendance?{coopExpulsionTally:true}:{}),questionState:{focus:'cross-disciplinary-membership'},...(!group?{choiceHeading:'請問您是哪一種團體？',choices:Object.entries(choices).map(([k,label])=>({label,question:'櫃檯確認除名團體:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedDisciplinaryMembership=route;
})(typeof window!=='undefined'?window:globalThis);

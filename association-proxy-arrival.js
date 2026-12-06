(function(root){
'use strict';
const ref=(p,n,title)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const labels={unissued:'還沒發選票',issued:'已發票，還沒投',cast:'已投進票匭'};
const tag=/^櫃檯確認代理投票:(unissued|issued|cast)$/;
const assoc=/一般協會|普通協會|社區(?:發展)?協會|人民團體.{0,6}社會團體|一般社會團體|(?:我們|本)協會|(?:我們是|是)協會|(?:^|[:：])協會(?=改選|開大會|選理事|選監事)/;
function statedElectionBallotStage(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'')
  .replace(/(?:不是|並非)(?:還沒|尚未|未|沒)(?:把我的|替我|幫我|為我)?(?:領(?:選)?票|投(?:票)?)(?=[,。;]|是)/g,'');
 if(!t||t.length>290||!assoc.test(t)||/合作社|公會|工會|農會|漁會|理事會|監事會|視訊|遠距|電子投票|章程|除名|罷免|董事會|書面罷免|已經宣布結果/.test(t))return null;
 if(!/改選|選舉|選理事|選監事/.test(t)||!/委託|代理|幫我投/.test(t)||!/我(?:剛|才|也|已|現在)?(?:本人)?(?:來|到場|到了|趕到|到(?=[,。;]|$))|本人.{0,7}(?:到場|出席|趕到)|自己(?:也)?到/.test(t))return null;
 if(/不確定|有沒有|不知道|如果|假如|未確認/.test(t))return null;
 const notYet=/(?:還沒|尚未|還未|未|沒有|沒)(?:替我|幫我|為我)?(?:領(?:我(?:的)?|我的那張)?(?:選)?票|拿(?:我(?:的)?)?(?:選)?票|發(?:給我的)?(?:選)?票)/.test(t);
 const filed=/(?:代理人|受託人|朋友|他).{0,17}(?:早已|已(?:經)?|剛(?:剛)?|先)(?:替我|為我|幫我|把)?(?:投進|投下|投完|投了)/.test(t)||/(?:我的|替我|幫我).{0,6}(?:選)?票(?:已(?:經)?|剛)投(?:進|下|完|了)/.test(t);
 const issued=/已經?領(?:我(?:的)?|到)?(?:選)?票|已經?發(?:出|給)?(?:選)?票/.test(t)&&/(?:還沒|尚未|沒有|未)(?:替我|幫我|為我)?投/.test(t);
 if(![notYet,filed,issued].filter(Boolean).length||[notYet,filed,issued].filter(Boolean).length!==1)return null;
 // Force only the recognized state through the existing legal response; unknown facts get the old selectors.
 const pick=notYet?'unissued':filed?'cast':'issued';
 const base=t+(!/會員(?:代表)?大會|會員(?:代表)?開大會/.test(t)?'。會員大會改選。':'')+(!/本人/.test(t)?'本人已到場。':'');
 return route('櫃檯確認代理投票:'+pick,{text:base});
}
function route(q,ctx){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>260)return null;
 const key=raw.match(tag)?.[1];
 const reply=/^(?:那|補充[:：,，]?)?(?:已經|已)?(?:把)?(?:選票|票)?(?:投進去|投進票匭|入匭|投下去|投完)(?:了)?[。？！?]?$/;
 const next=key||(ctx&&reply.test(raw)?'cast':null);
 if(next&&!ctx?.text)return null;
 const t=(next?ctx.text:raw).replace(/(?:不是|並非|不是問)(?:職業|商業|工業)(?:同業)?公會|(?:不是|並非)(?:職業|企業|產業|勞工)?工會|(?:不是|並非)(?:在)?(?:開)?(?:理事會|監事會)(?:開會)?/g,'');
 if(!assoc.test(t)||/工會|公會|合作社|農會|漁會|理事會|監事會|電子投票|視訊|遠距|車禍|法院已判|章程(?:變更|修正)|修章|除名/.test(t))return null;
 if(!/委託|代理|代投|替.{0,5}(?:投|簽到)|幫.{0,6}投/.test(t)||!/本人|原本請他|委託人|請人代投的|被代的|託人者|我(?:才|後來|剛|剛剛|也)?(?:到|趕到|到達)(?:場|現場|會場)|我(?:才|後來|剛|也)趕到|自己.{0,7}(?:來|到)/.test(t))return null;
 const noVote=/不是問(?:選舉|選理事|投票)|不涉及(?:選舉|罷免)|只(?:是|問).{0,8}(?:討論|議案)|討論.{0,8}(?:議案|提案)/.test(t);
 const elect=!noVote&&/選理事|選監事|選理監事|改選|補選|選舉|選票|罷免|代投|投.*票匭/.test(t);
 const member=/會員(?:代表)?大會|會員(?:代表)?開大會|(?:協會|團體)(?:的)?(?:那場|開)?大會/.test(t);
 if(!member&&!(elect&&/會員|原本請他|被代|(?:替|幫)我投|請同會/.test(t)))return null;
 if(!/到(?:了|場|會)|親自(?:出席|來)|親到|趕到|才到|後到|來了|收回|撤回|終止|本人(?:突然|也|後來)?來/.test(t))return null;
 const notCast=/(?:還沒|尚未|沒有|並未|未)(?:把)?(?:選票|票)?(?:投|入匭)/.test(t);
 const noIssued=/(?:還沒|尚未|沒|未)發(?:選)?票/.test(t);
 const voteStage=next||(noIssued?'unissued':(/還沒投|尚未投|未投出|還未投/.test(t)&&!/(?:已|剛)(?:經)?投進/.test(t)?/(?:已|剛)(?:經)?發|發(?:了|出|下去)|發過/.test(t)?'issued':null:!notCast&&/(?:已|剛|先)(?:經)?把?.{0,10}(?:入匭|投進|投下|投掉|投完)|投進(?:去|票匭)|票已經投了/.test(t)?'cast':/(?:已|剛)(?:經)?發|發(?:了|出|下去)|發過/.test(t)?'issued':null));
 const steps=[['先清點每一份資格','一般社會團體的會員（代表）大會，不能親自出席的人可書面委託同一團體的合格會員（代表）；一人最多代理一人。本人和他的代理只代表同一份資格，不能重複計。若受託會員自己也有資格且有到場，他自己的那一份另算。']];
 const refs=[ref('D0050091',42,'人民團體法'),ref('D0020094',16,'人民團體會務輔導辦法')];
 let summary;
 if(elect){
  steps.push(['本人趕到，要書面終止並簽到','依人民團體選舉罷免辦法第7條，委託人親自出席後，先書面終止委託、完成本人簽到，再行使本人權利。選務人員同時更正代理欄及發票紀錄，不重複計人頭或發票。']);
  refs.push(ref('D0050093',7,'人民團體選舉罷免辦法'),ref('D0050093',8,'人民團體選舉罷免辦法'));
  if(voteStage==='cast'){
   summary='原委託已投進票匭，不要自行抽出那張票，也不能讓委託人就同一項選舉再投一次。本人到場後的簽到和終止委託仍要據實處理。';
   steps.push(['已投進票匭：保全選票和紀錄','把已有選票及何時到場記下，立即找主席和監票人員依選務程序處理。若對投票過程有異議，可依選罷辦法第25條當場提出，或在宣布結果後15日內以書面向團體提出。']);
   refs.push(ref('D0050093',25,'人民團體選舉罷免辦法'));
  } else if(voteStage==='issued'){
   summary='如果只是已經發選票、還沒投入票匭，請先由選務人員核對原發票，辦理書面終止委託與本人簽到後，再依規讓本人投；不要直接另發第二張。';
   steps.push(['已發、未投：先停止原受託票的使用','讓主席、發票和監票人員核對選票實際狀態，據實更正紀錄並避免同一資格兩張票。若其實已投入，不按未投處理。']);
  } else if(voteStage==='unissued'){
   summary='還沒發票時，委託人親自到場可先書面終止委託並完成簽到，再按本人的資格領票；受託人不再代他領票。';
  } else {
   summary='選舉時先由本人書面終止委託並簽到。能不能按原流程讓本人領票，還得看選票有沒有發出或已經投入。';
  }
 } else {
  summary='不能把同一個人的出席資格算兩次。請在簽到或報到紀錄註明本人到場，並取消原代理的重複計數；朋友如自己也是合格會員且有出席，他自己的那一份另外計。';
  steps.push(['一般議案和選舉程序不同','這是討論一般議案，不把選舉、罷免時的發票規則直接套進來。先按章程及會議規則辦妥代理終止、據實更正簽到；如果議案已經表決或票數有爭議，交主席查點並記錄，不補作同一資格的一票。']);
 }
 return {direct:true,title:elect?'會員大會選舉：委託後本人到場，先核對選票狀態':'會員大會一般議案：本人和代理不重複計',category:'一般協會｜會員大會代理',summary,steps,refs,associationProxyArrival:{text:raw===t?t:(next?ctx.text:raw)},questionState:{focus:'compound'},...(elect&&!voteStage?{choiceHeading:'原受託人的選票進行到哪一步？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認代理投票:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.statedElectionBallotStage=statedElectionBallotStage;}else {root.verifiedAssociationProxyArrival=route;root.verifiedStatedElectionBallotStage=statedElectionBallotStage;}
})(typeof window==='object'?window:globalThis);

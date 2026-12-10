(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
function duesEffect(q){
 const raw=String(q??'').normalize('NFKC'), t=raw.replace(/\s/g,'');
 if(!t||t.length>170||!/協會|社會團體/.test(t)||!/會費/.test(t)||!/新會費|改.{0,10}會費|調.{0,10}會費|會費.{0,10}(?:新標準|新金額|調整|改收)|新金額/.test(t)||!/大會|會員.{0,7}表決|決議|群組/.test(t))return null;
 if(/合作社|社員|公會|工會|農會|漁會|基金會|財團法人|罷免|除名|貸款|選舉|補助|捐款|刷卡|扣款|遺產|解散|法院|書面同意|法院登記/.test(t))return null;
 const fields=/(?:[;；]會費程序確認[:：](announce|pending|unknown))$/.exec(t);
 const explicit=fields?.[1];
 const notVoted=/沒(?:有)?表決|沒有投票|還沒.{0,3}(?:投票|表決|通過)|未(?:曾)?表決|未經(?:大會)?表決|(?:沒有|沒|未)(?:作|做|形成)(?:出)?決議|只(?:是)?宣布|只(?:是)?公告|只(?:在)?群組.{0,8}(?:公布|公告)|沒(?:經)?大會通過/.test(t);
 const unsure=/(?:不確定|不知道|尚未查明|還沒查|不清楚).{0,15}(?:表決|投票|通過|公告)/.test(t);
 const originalMethod=/(?:原本|原來|原有|原先|原|一樣|照舊|不變|不改|仍用|仍沿用).{0,10}(?:匯款|轉帳|繳法|付款|繳納方式|現金)|(?:繳法|匯款方式|繳納方式|付款方式).{0,7}(?:不變|不改|照舊)/.test(t);
 const noApproval=/(?:尚未|還未|還沒|沒有|沒|未)(?:經|獲)?(?:主管機關|縣府|政府)?(?:正式)?核備|(?:已送件|已報|已送|收件).{0,9}(?:等核備|等公文|還沒回|尚未回)|(?:主管機關|縣府)(?:仍|還|尚)(?:沒|未)(?:經|正式)?核備/.test(t);
 const approvedAssembly=/大會.{0,4}(?:已|正式)?(?:決議|表決|投票)(?:通過|的|了|後)|大會(?:已|正式)?通過|已.{0,8}(?:表決通過|決議通過|投票通過)/.test(t);
 const pending=(approvedAssembly&&noApproval)||/已.{0,8}(?:表決通過|決議通過|投票通過).{0,18}(?:尚未|還沒|未經|沒有|未)(?:經)?(?:送|報|完成|取得|核備|向)/.test(t);
 if(!explicit&&!notVoted&&!unsure&&!pending)return null;
 const kind=explicit||(unsure?'unknown':notVoted?'announce':'pending');
 const title=kind==='announce'?'只宣布新會費、沒有表決：不能先按新額收':kind==='pending'?'新會費已通過但未核備：先不要按新額收':'先查大會是否真的通過新會費，再核對核備';
 const summary=kind==='announce'?'不能。大會只宣布、沒有表決通過，事後把會議紀錄送縣府，也不會讓新會費生效。':kind==='pending'?'不能。合法表決是第一步，只要主管機關尚未核備，就不能先按新額收。'+(originalMethod?'沿用原本的匯款或其他繳納方式，不會讓新金額提前生效；請先依現行有效金額及繳法辦理。':''):'先不要改收。不能把群組公布當成表決紀錄，要先確認大會是否依法通過。';
 const refs=[law('人民團體法','D0050091',33),law('人民團體法','D0050091',27),law('人民團體法','D0050091',54),law('社會團體財務處理辦法','D0050097',14),law('人民團體會務輔導辦法','D0020094',12)];
 const steps=[
  ['先按現行有效的會費標準','依人民團體法第33條，入會費和常年會費的數額、繳納方式，應經會員（代表）大會通過並報主管機關核備後施行。若尚未表決，依合法程序另提大會；若要改現行章程的標準或方式，須另核修章程序。已收取新額時，保留明細與原收據，由有權人核對是否須更正或退還，別先塗改紀錄。'],
  ['大會紀錄的30日，不是新會費的生效日','會務輔導辦法第12條：大會紀錄於閉會後30日內報主管機關備查，應如實記載決議經過。'+(kind==='announce'?'只宣布、未表決，不能填成通過。':'')+'章程有異動，另依人民團體法第54條於異動後30日內報核備；未經核備不能直接按新額收。']
 ];
 const choices=kind==='unknown'&&!fields?{choiceHeading:'目前能確認哪一步？',choices:[{label:'只宣布，沒有表決',question:raw+'；會費程序確認:announce'},{label:'合法通過，還沒核備',question:raw+'；會費程序確認:pending'},{label:'還不能確認有沒有表決',question:raw+'；會費程序確認:unknown'}]}:{};
 return {direct:true,title,summary,steps,refs,category:'人民團體財務｜會費生效',questionState:{focus:'compound'},...choices};
}
function duesPrinciples(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!/(?:一般|我們|本|該|這個).{0,4}協會|(?:一般)?社會團體/.test(t)||t.length>190)return null;
 if(/合作社|社員|公會|工會|商業會|工業會|農會|漁會|基金會|財團法人|收據|退會|退出|除名|解散|補助|捐款|錯繳|重複繳|多繳|抵銷|免收|不必收|不用收|醫療費|學費|場地費|調高|調降|調整|調漲|改收/.test(t))return null;
 const dual=/(?:入會費|加入那筆|剛加入.{0,6}錢|第一次.{0,5}(?:會費|錢)).{0,20}(?:年費|每年那筆|每年.{0,5}錢)|(?:年費|每年那筆).{0,20}(?:入會費|加入那筆)/.test(t);
 const asksCharter=(dual||/會費的?標準|費用收不收.{0,20}(?:怎麼繳|怎麼交)/.test(t))&&/章程|寫在哪|寫在那|怎麼訂|怎麼定|如何訂/.test(t);
 const refund=/退費原則|退款原則|退一部分費用|會費.{0,7}(?:退費|退還|退款)/.test(t)&&/理事會|(?:會員|代表)?大會/.test(t);
 if(!asksCharter&&!refund)return null;
 const pending=/還沒|未經|沒有|尚未|只(?:有|經)|訂好就/.test(t);
 const uncertain=/(?:是否|有沒有|不清楚|不確定|不知道|沒查到).{0,18}(?:大會|有沒有|通過)|(?:大會).{0,8}(?:是否|有沒有)通過/.test(t);
 const approved=!uncertain&&!/(?:大會).{0,14}(?:通過.{0,8}(?:新會費|調費|另案|其他案))/.test(t)&&/(?:會員(?:代表)?大會|大會)(?:也|已|經|正式|都|有|已經|已正式){0,4}(?:表決|決議)?通過/.test(t)&&!/(?:還沒|未經|沒有|尚未|沒)(?:經過?|給)?(?:會員(?:代表)?大會|大會)(?:表決|決議)?通過|(?:會員(?:代表)?大會|大會)(?:還沒|尚未|沒|沒有|未)(?:表決|決議)?通過/.test(t);
 const clauses=[];
 if(asksCharter)clauses.push('入會費和常年會費的標準及繳納方式，都要寫進章程。');
 if(refund)clauses.push(approved?'可以依已經會員大會有效通過的退費原則辦理。':pending&&!uncertain?'還不能直接退。理事會先訂退費原則，再提會員（代表）大會通過後才能辦理。':'先看退費原則有沒有經會員（代表）大會通過。理事會訂好還不夠；通過後才能依原則退費。');
 const refs=[law('社會團體財務處理辦法','D0050097',14)];
 const steps=[];
 if(asksCharter){refs.push(law('人民團體法','D0050091',33));steps.push(['先核對章程和有效的會費標準','把入會費與常年會費各自的標準和繳納方式列清楚；數額和繳納方式應經會員（代表）大會通過、報主管機關核備後施行。']);}
 if(refund)steps.push(['退費按有效原則處理','核對大會通過的退費適用對象、金額或計算方式，不能把大會通過別的會費案當成已通過退費原則。']);
 return {direct:true,category:'社會團體財務｜會費及退費',title:asksCharter?'會費標準與繳法寫入章程'+(refund?'；退費另看大會通過的原則':''):'退費先看會員大會有沒有通過原則',summary:clauses.join('\n\n'),steps,refs,questionState:{focus:'verified-association-dues-principles'}};
}
function documentedDues(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>140||!/章程/.test(t)||!/會費/.test(t)||/合作社|社員|公會|工會|農會|漁會|基金會|財團法人|政黨|商業會|工業會|欠費|收據|扣款|退費|退還|要退|不退|退會|退出|名冊|除名|罷免|投票|補助|捐款|解散|會址|抵銷|追溯|前任|理事長|會計年度|臨時動議|志工|義工|抵|做工|勞務/.test(t))return null; /* 理解把關1201-43：會費用當志工抵，不是章程怎麼寫會費 */
 if(/調整|調高|提高|漲價|降價|改成|變更.{0,5}(費|金額|數額|標準)|刷卡|轉帳/.test(t))return null;
 /* 待處理佇列 2026-11-30 #184：問「可不可以不收會費」的交給會費減免已核對答案，不答成章程寫法 */
 if(/(不收|免收|不用收|不要收|不必收|不需要收|不需收)/.test(t))return null;
 /* 交叉巡檢 2026-12-01 第24輪：問「理事會可以自己定會費嗎」的交給 round-fixes 的直接結論（不可以，要大會通過報核備） */
 if(/理事會/.test(t)&&/(自己定|自行|自己決定|決定|可以定|來定)/.test(t))return null;
 if(!/(怎麼寫|怎麼訂|如何寫|如何訂|要寫|要不要寫|一定要寫|可以寫|能寫|寫進|寫在|訂在|載明|規定在|寫不寫|有沒有寫|要訂|忘了放|忘了寫|忘記寫|忘記放|沒寫|沒放|沒有寫|沒有放|漏寫|漏放|放進|放在|寫入|寫上|放入|一定要放|一定要訂|不寫|不放|(?:要不要|需不需要|是否|應否).{0,8}(?:列|記)|(?:繳納|繳交|收費)(?:標準|方式).{0,8}(?:可否|可以嗎|行不行))/.test(t))return null;
 const refs=[law('社會團體財務處理辦法','D0050097',14),law('人民團體法','D0050091',12),law('人民團體法','D0050091',33),law('人民團體法','D0050091',54)];
 return {direct:true,category:'人民團體財務｜章程與會費',title:'章程裡會費怎麼寫：要寫收費標準，也要寫繳納方式',
  summary:'一般協會不能只寫「每年收會費」，卻不寫怎麼繳。入會費和常年會費的標準及繳納方式，都應訂入章程。',
  steps:[
   ['章程應看得出收什麼、怎麼繳','依社會團體財務處理辦法第14條，可分開寫入會費與常年會費的明確標準和繳納方式。這不等於每種合法標準都只能寫一個固定數字；但不能只寫「由大會另定」而不在章程交代標準及繳納方式。'],
   ['已有章程但漏寫，就依法補正','會費數額及繳納方式依人民團體法第33條，經會員（會員代表）大會通過、報主管機關核備後施行。如要補改章程，依法走修章程序；章程異動後30日內報主管機關核備。']
  ],refs,statutes:refs,questionState:{focus:'compound'},
  actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function matches(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 return /會費/.test(t) && /章程|修章/.test(t)
  && /調高|調低|調降|調整|調漲|提高|漲|加收|改成|變更.{0,5}(費|金額|數額|標準)|改.{0,6}(收費|金額|數額|標準)/.test(t)
  && !/合作社|社員|公會|工會|農會|漁會|基金會|政黨|商業會|工業會|退費|退還|欠費|沒繳|補繳|不繳|拒繳|免繳|終身|追溯|按月分期/.test(t);
}
function feeCharter(q){
 if(!matches(q))return null;
 return {direct:true,category:'人民團體財務',title:'調整會費要不要修章：章程寫死金額或收費標準有變，就要修章',
 summary:'先看已核備的章程。一般社會團體依社會團體財務處理辦法第14條，入會費及常年會費的標準、繳納方式應訂入章程。\n\n• 章程寫了固定金額，例如每年500元要改600元，或要改章程所定的收費標準、繳納方式：必須一併修章，不能只通過一個和現行章程不同的收費案。修章須經會員（代表）大會過半數出席、出席人數三分之二以上同意，並依人民團體法第54條於異動後30日內報主管機關核備。\n\n• 若已核備章程有合法且明確的收費標準、繳納方式，新數額確實依原標準計算，且不需改任何章程條文，不一定需要修章。但入會費及常年會費的繳納數額和方式，仍須經會員（代表）大會通過並報主管機關核備後才能實施（人民團體法第33條第2項）。\n\n章程若只有「由大會決定」、沒有明確標準，不能直接認定不用修章。建議先拿現行核備章程和擬議金額向承辦確認適用程序。',
 statutes:[law('社會團體財務處理辦法','D0050097',14),law('人民團體法','D0050091',33),law('人民團體法','D0050091',27),law('人民團體法','D0050091',54)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function keepFeeCharterQuestion(q,normalize){return matches(q)?String(q):normalize(q);}
if(typeof module!=='undefined'&&module.exports){module.exports={feeCharter,documentedDues,duesEffect,duesPrinciples,keepFeeCharterQuestion};return;}
root.verifiedAssociationDocumentedDues=documentedDues;
root.verifiedAssociationDuesEffect=duesEffect;
root.verifiedAssociationDuesPrinciples=duesPrinciples;
const previous=root.verifiedRoundAnswer,normalize=root.normalizeQuestion;
root.verifiedRoundAnswer=function(q,ctx){return documentedDues(q)||feeCharter(q)||previous.call(this,q,ctx);};
root.normalizeQuestion=function(q){return keepFeeCharterQuestion(q,normalize);};
})(typeof window!=='undefined'?window:globalThis);

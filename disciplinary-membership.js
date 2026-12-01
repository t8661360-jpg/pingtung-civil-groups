(function(root){
'use strict';
const source=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>source('人民團體法','D0050091',n), c=n=>source('合作社法','D0050112',n);
const choices={assoc:'一般協會／社會團體',coop:'普通合作社'};
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>425)return null;
 const picked=raw.match(/^櫃檯確認除名團體:(assoc|coop)$/)?.[1];
 const base=picked?prev?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:協會|社會團體|合作社|剛欠費|欠費|欠繳會費|欠會費|自願退會|自動退會)(?=[，。！？、；:!?,]|$|而是)/g,'');
 if(/信用合作社|信合社|商業公會|同業公會|職業公會|工會|勞工公會|農會|漁會|公司股東|政黨|教師會|理事職位|職權解除/.test(t))return null;
 const assoc=/協會|社會團體|社團法人/.test(t), coop=/合作社/.test(t);
 if(assoc&&coop)return null;
 const next=!picked&&!assoc&&!coop&&!!prev?.group&&/^(?:那|更正|如果|所以|補充)/.test(t)&&!/換題|新題|另外|借款|交接/.test(t)&&/除名|書面通知|刪名|陳述|異議|投票|會費.{0,12}(?:期|繳)/.test(t);
 const group=picked||(assoc?'assoc':coop?'coop':next?prev.group:null);
 const noDue=/(?:期限|日期|繳費日|繳款日).{0,5}(?:還|尚)?(?:沒|未)(?:有)?到|還沒到期|未到期|未逾期|沒過期|未屆(?:期|期限)/.test(t);
 const hasDues=/會費|欠費|欠繳|補繳|繳費|繳款/.test(t);
 const rights=/刪.{0,4}(?:名|名字|名冊)|除名|開除|停權|投票|投給|表決|會籍/.test(t);
 const misconduct=/刑事判決|判刑|有罪|違(?:反|背).{0,7}(?:章程|會章|法令|決議)|違章程|危害.{0,5}(?:團體|協會)|紀律|鬧事|罵人/.test(t);
 const imposed=/除名|開除.{0,7}(?:會員|社員|他)|(?:理事會|經理|總幹事).{0,9}刪|踢出|取消.{0,5}(?:會籍|會員|社員)/.test(t);
 const premature=hasDues&&noDue&&rights&&(group==='assoc'||(!group&&!coop));
 if(!(premature||imposed&&(misconduct||coop&&!hasDues)||next&&!hasDues&&/除名|書面通知|陳述|異議/.test(t)))return null;
 const refs=[],steps=[];let summary='';
 const noticeOnly=next&&/書面通知|陳述|異議/.test(t)&&!imposed&&!premature;
 if(!group){
  summary=premature?'期限還沒到，就不能當成逾期欠費。':'先分清是團體要除名，還是本人自願退會。不能由承辦人直接刪名來代替應有的決議。';
  steps.push(['除名由誰決定，要看團體類型','一般協會與普通合作社的開會門檻、決定單位及通知程序不同。']);
 }else if(group==='coop'){
  summary=noticeOnly?'普通合作社除名決議後，要書面通知被除名社員，並向社員大會報告。':'普通合作社要除名社員，不是經理自己決定，也不是由社員大會直接做除名決議。應依章程，由社務會依法議決。';
  steps.push(['先核對章程寫的除名事由','把實際行為與章程規定逐一核對；不要把違反章程、委任經理、社員退社或理監事解職當成同一件事。'],
             ['社務會的出席與同意門檻不同','依法由全體理事、監事合計三分之二出席，才能開會；除名要取得出席理事、監事合計四分之三以上同意。不能用各自出席過半或一般議案過半取代。'],
             ['決議後書面通知並報告社員大會','書面通知被除名社員並向社員大會報告。若問會前陳述或如何救濟，請先留存章程、社務會決議、通知及送達日期，依程序向主管機關或法律窗口確認，不把社員大會決議的異議期限直接套給社務會。']);
  refs.push(c(28),c(52));
 }else{
  summary=premature?'會費還沒到期，不能只用這個理由刪會員姓名、不發選票或停權。':noticeOnly?'一般協會的個別通知與陳述程序要先查章程；除名不得跳過會員（代表）大會。':'理事會不能用刪名代替會員大會除名。即使有刑事判決或被指違反章程，也不等於會員資格當然消失。';
  if(premature)steps.push(['先看章程的應繳期限與選權規定','期限還沒到不算逾期。章程沒有適用的自動退會規定，就不能把它當成已退會；即使章程有規定，也要依實際期限、條件及獨立的合法資格限制判斷。']);
  steps.push(['若是紀律除名，須有實際事由及法定決議','有違反法令、章程或不遵守大會決議，且危害團體情節重大，才可提會員（代表）大會決議除名。須有會員（代表）過半數出席、出席人數三分之二以上同意。資格已依法或依章程喪失則需另查具體依據，不能把除名、停權與本人退會混用。'],
             ['保留名冊並按決議程序處理','有會籍但依法暫無選舉權者，理監事改選名冊應保留姓名並註明限制。擬除名時，核對章程的提案、議程、送達及陳述程序，保留通知與紀錄；人民團體法第14條沒有訂一律適用的會前個別書面通知天數，不宜代填期限。']);
  refs.push(p(14),p(15),p(27),source('人民團體選舉罷免辦法','D0050093',5));
 }
 return {direct:true,category:'會籍｜除名、退會與表決權',title:'先確認會員身分，再分清誰能決定除名',summary,steps,refs,disciplinaryMembershipContext:{q:base,group},questionState:{focus:'cross-disciplinary-membership'},...(!group?{choiceHeading:'請問您是哪一種團體？',choices:Object.entries(choices).map(([k,label])=>({label,question:'櫃檯確認除名團體:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedDisciplinaryMembership=route;
})(typeof window!=='undefined'?window:globalThis);

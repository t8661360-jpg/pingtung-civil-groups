(function(root){
'use strict';
const ref=(n,label)=>({title:'合作社法第'+n+'條：'+label,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
const address=/社址|會址|搬家|(?:搬|搬去|搬到|搬遷|換去).{0,6}(?:辦公|場地|新址)|(?:變更|異動|換|更換|改).{0,8}(?:登記地址|地址|辦公室|辦公地方)|(?:登記地址|地址|辦公室|辦公地方).{0,8}(?:已換|搬|異動|變動|變更|更換)/;
const accounts=/年度(?:書類|帳冊|帳|報表|財報|報告|決算|會計)|(?:財務|會計)報表|書類|結算|決算|財報|報表/;
const filing=/報哪|怎麼(?:報|算|送|辦)|報備|備查|申報|登記|送(?:件|一套)|一起送|起算|日期|一個月|1個月|多久|期限|要報|同時做/;
const reset=/^(?:另案|另問|換一題|換題|新題|重問一件|換個問題)/;
function opening(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/(?:不是|並非)(?:一般)?協會(?:籌組)?[，,；;]?(?:而是|是)?/g,'');
 if(!t||t.length>350||/信用合作社|信合社|合作社聯合社|農會|漁會|公會|協會|分公司|計程車|合併|清算|扣繳|免稅/.test(t))return null;
 const explicit=/合作社/.test(t)&&/(?:設立|登記成立|成立登記|成立).{0,22}(?:沒|尚未|還未|開始|經營|開業|開張|營業)|(?:沒開張|尚未開業|未營業).{0,24}(?:何時|多久|最晚|期限)/.test(t)&&/開業|開張|開始經營|開始做生意|開始營業|尚未營業/.test(t);
 const follow=prior?.opening===true&&!reset.test(t)&&/^(?:更正|補充|那)/.test(t)&&/展延|延期/.test(t)&&/風災|天災|事變|不可抗力|淡季|旺季/.test(t);
 const hazard=/(?:天災|風災|地震|淹水|事變|不可抗力)/.test(t)&&!/不是風災|不是天災|沒有天災|沒有不可抗力/.test(t);
 const ordinaryDelay=/(?:等|等待|只是|因為|只有|因).{0,9}(?:淡季|旺季|商機|訂單|內部準備)/.test(t);
 const named=explicit||/合作社/.test(t)&&/設立(?:已|後|滿)?[一二兩三四五六七八九十0-9]+個月/.test(t)&&/展延|延期/.test(t)&&(hazard||ordinaryDelay);
 if(!named&&!follow)return null;
 const branch=/分社/.test(t)&&(named||prior?.branch);
 const steps=[['本社開業期限','一般合作社設立後六個月內應開始經營。天災、事變或不可抗力可以提出事證向主管機關申請展延，不能自行延長；主管機關核定前不可把期限當作已延。']];
 if(branch)steps.push(['分社另起算，不從總社開業算','一般合作社有必要可設分社，從分社設立後一個月內報請主管機關備查。分社的一個月，與總社設立後開始經營的六個月是兩件事；如變更社址或修章另依法辦理。']);
 const penalty=/逾期|罰多少|罰鍰|處罰|罰款|罰錢/.test(t);
 if(penalty)steps.push(['到期未辦的後果另看實際情形','依合作社法第73條之1第1款，違反法定開始經營或分社備查期限，處合作社新臺幣2,000元以上1萬元以下罰鍰並限期改善；屆期未改善，按次處罰。須先核對起算日及展延狀態。']);
 const summary=ordinaryDelay?'純粹等待淡季過去不是天災、事變或不可抗力，不能據此認定可展延。':hazard?'如果風災等不可抗力確實使本社無法如期開始經營，可以附事證向主管機關申請展延，但不是自動延長。':'一般合作社在設立後六個月內要開始經營業務，也就是要在這個期限內開始實際開業。';
 return {direct:true,guarded:true,category:'一般合作社｜本社開業與分社備查',title:'本社開業六個月，分社備查另算',summary,steps,refs:[ref('10-1','開始經營及展延'),...(branch?[ref('10-2','分社設立後備查')]:[]),...(penalty?[ref('73-1','逾期、罰鍰與限期改善')]:[])],questionState:{focus:'compound'},cooperativeRegistryAccountsContext:{opening:true,branch}};
}
function route(q,prior){
 const opened=opening(q,prior);if(opened)return opened;
 if(prior?.opening)prior=null;
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>360)return null;
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:協會|社會團體)[，,；;]?(?:而是|是)?/g,'');
 if(/信用合作社|信合社|保險合作社|合作社聯合社|儲蓄互助社|公會|協會|社會團體|社員代表大會|地址.{0,5}(?:跨縣|跨市)|(?:社員|會員)(?:的)?住址|(?:理事|監事)(?:個人|的)地址|個資外洩|(?<!未)(?:申請|請求)撤銷/.test(t))return null;
 const ad=address.test(t), fin=accounts.test(t);
 const follow=!!prior&&!reset.test(t)&&/^(?:更正|補充|再問|那|如果|其實|改一下)/.test(t)&&
    (ad||fin||/一起送|同一天|分開送|兩件.{0,8}期限|看帳|查閱/.test(t));
 if(!follow&&(!/合作社/.test(t)||!ad||!fin||!filing.test(t)))return null;
 const cannotConfirmMove=/還沒搬|尚未搬|只是(?:想|打算|規劃)|還在找|尚未變更|還沒有變更|沒換社址/.test(t);
 const noApproval=/只(?:有)?討論|尚未(?:正式)?(?:通過|承認)|還沒(?:正式)?(?:通過|承認)|沒有(?:正式)?(?:通過|承認)|未經(?:大會)?承認|沒有表決/.test(t);
 const didApprove=/(?:已|後來|正式|昨天|上週|剛|當天).{0,10}(?:承認|通過|點頭|通過了|過了)|大會.{0,18}(?:點頭|承認了|通過了)/.test(t);
 const pendingMove=ad?cannotConfirmMove:!!prior?.pendingMove;
 const pendingApproval=noApproval?true:didApprove?false:!!prior?.pendingApproval;
 const title='一般合作社：社址變更與年度書類分開算一個月';
 const steps=[
 ['社址變更登記', (pendingMove?'你說目前還沒搬或尚在規劃。先核對新社址是否已正式變更生效；單純規劃不會開始算，搬家日也不一定就是生效日。':'先查社址這項登記事項何時實際變更生效，不是從報表通過日算。')+'社址變更生效後，一個月內向主管機關辦變更登記。社址也是章程應記載的事項。請對照章程；如需修章，要經社員大會決議，另依該決議後一個月內以書面檢附會議紀錄辦變更登記。'],
 ['年度書類備查', (pendingApproval?'只開會討論、還沒正式承認，這一個月還沒開始。':'以社員大會實際正式承認日為準，不從關帳、送監事會或社址變更日算。')+'社員大會正式承認年度書類後，一個月內以書面報該管主管機關備查。'],
 ['分開核對日子及資料','兩個起算日只有剛好同一天才會一致。原主管機關如為屏東縣政府，請向該機關合作社承辦確認變更登記文件與年度備查書類可否同時收件；即使同日送也是不同事項，不保證一套文件可以代替兩件，不要為等另一件而超過各自期限。']
 ];
 if(/查閱|看(?:帳|報表|資料)|複印/.test(t))steps.push(['查閱不等於備查','社員和合作社債權人可以依第37條查閱第35、36條的法定書類，不必把查閱與主管機關備查視為同一程序。']);
 const refs=[ref(2,'主管機關'),ref(9,'社址與變更登記'),ref('9-1','章程應記載事項'),ref(36,'年度書類承認後書面備查')];
 if(steps.length>3)refs.push(ref(37,'社員及債權人查閱'));
 return {direct:true,category:'一般合作社｜變更登記與年度備查',title,
 summary:'兩件事分開算。一般合作社是從社址登記事項實際變更生效算一個月辦變更登記；年度書類則從社員大會正式承認算一個月報備查。'+(pendingApproval?'尚未承認的報表，期限還沒開始。':''),
 steps,refs,questionState:{focus:'compound'},cooperativeRegistryAccountsContext:{pendingMove,pendingApproval},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedCooperativeRegistryAccounts=route;
})(typeof window==='object'?window:globalThis);

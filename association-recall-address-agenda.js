(function(root){
'use strict';
const groups={title:'人民團體法第14、22、26、27條：除名、罷免、通知及表決',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const elections={title:'人民團體選舉罷免辦法第29至34條：罷免提案、答辯與會議',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'};
const scopes={title:'人民團體會務輔導辦法第8、10條：會址與會議通知',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'};
const proposal=['正式提出罷免案，章程違反可寫入理由','理事、監事執行職務違反法令、章程或大會決議，得依人民團體法第22條由大會通過罷免，但不是寫在一般會務檢討或修章案裡就成立。按選舉罷免辦法第29、30條，就任未滿六個月不得提出；要以書面敘明事由，經原選舉人總數至少三分之一簽署，向團體提出並副知主管機關。'];
const deliberation=['不能臨時加案，跳過簽署和答辯程序','團體查核達法定簽署人數後，依規定送達罷免書影本讓被罷免人答辯。答辯截止後十五日內召開原選舉的會議；罷免一般協會的理事、監事，由會員（代表）大會按程序處理，應出席者過半數出席、出席者三分之二以上同意。把罷免案列為清楚可辨的項目，依適用規定通知，不用一條「違反章程」或臨時報告代替。'];
const mov=['真的搬登記會址：另走會址備查','會址確實搬遷時，依會務輔導辦法第8條，經理事會決議後報原主管機關備查。若章程明載舊地址而必須修改，另走修章議案及其報核程序；不是罷免案的一部分。'];
const venue=['會議通知上的場地，不等於登記會址','只換會議場地而登記會址沒變，不因而辦會址異動。會議通知仍應載正確會議種類、時間、地點、議程。已寄出錯誤場地，不要拿舊通知直接開會表決；先更正並依規定通知應出席人員，再核對需否改期或更正原報送資料。'];
const expulse=['另一位會員是否除名，不能跟罷免同案表決','依人民團體法第14條，會員違反法令、章程或不遵守大會決議，且已危害團體、情節重大，才可提會員（代表）大會除名；查章程及證據，列明議案並給說明機會，另依第27條達出席者三分之二以上同意。理事被罷免不當然失去會員資格，另一位會員也不會因理事被罷免就要除名。'];
const coopLaw={title:'合作社法第42、43、46條：解除職權與大會通知',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const coopRules={title:'合作社選舉罷免辦法：正式罷免的程序',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022'};
function cooperative(t){
 if(t.length>250||!/合作社|社員大會/.test(t)||!/理事|監事/.test(t)||!/章程|違法|失職/.test(t)||!/解除.{0,4}(?:職務|職權)|罷免/.test(t)||!/現場|臨時(?:提|加)|換.{0,9}(?:場地|會議地點)|會議通知/.test(t)||/信用合作社|信合社|聯合社|社員代表大會|不是合作社/.test(t))return null;
 return {direct:true,category:'合作事業｜理監事解除職權',title:'合作社違章失職的處理，不能套一般協會罷免門檻',summary:'不宜到場才加案直接表決。合作社理、監事違反法令或章程或失職時，依合作社法第42條由社員大會以全體社員過半數決議解除職權，不是算現場出席者的一半，也不是一般協會的三分之二。',steps:[
 ['會場換了，仍要處理通知與提議事項','合作社法第46條要求理事會召集大會，於七日前書面列明召集事由、提議事項並通知社員。把要處理的解除案和事由列清，告知正確場地；原通知未列或地點錯誤時，先依規定重新安排並通知，不逕判已作決議有效或無效。'],
 ['主管機關命令解除與社內處理不同','合作社法第43條另有主管機關在必要時得命令解除職權的程序。若實際辦法是正式罷免，另核對合作社選舉罷免辦法的提案、送達及投票程序；不要用一般人民團體的程序取代。']
 ],refs:[coopLaw,coopRules],questionState:{focus:'compound'}};
}

const tradeRecall={title:'商業團體法第66條：理事、監事職務罷免',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=66'};
function planned(q,prior){
 const withdrawal=signatureWithdrawal(q,prior);
 if(withdrawal)return withdrawal;
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>390)return null;
 const fresh=/^(?:另問|另案|換題|新題|換(?:個|一個)?問題|再換題|重新問)/.test(raw);
 const follow=!fresh&&prior?.known&&/^(?:只更正|更正|改問同一|補充|那|換句話說|其實|我們理事長)/.test(raw);
 // Remove a rejected intent only when it is an explicit, delimited clause.
 const t=raw.replace(/(?:不是|並非|不問)(?:要)?罷免(?:理事|監事)(?!長)(?=[,;。!?]|而是|是)/g,'').replace(/(?:不是|並非)(?:商業同業公會|普通合作社)(?=[,;。!?]|而是|$)/g,'').replace(/(?:不是|並非|沒有)(?:要)?(?:把(?:他|她|這位理事|這位監事))?(?:退會|除名|開除會籍)(?=[,;。!?]|而是|是)/g,'');
 if(/商業(?:同業)?公會|工業(?:同業)?公會|合作社|工會|農會|漁會|公職|里長|村長|職業公會|除名|解散|修章|會址|場地|提(?:出)?(?:書面)?異議|程序有錯|發現.{0,5}舞弊|重計票|罷免結果宣布|罷免(?:已經|已)?(?:通過|否決)後/.test(t))return null;
 const ordinary=/一般協會|普通協會|一般社會團體/.test(t);
 if(!(ordinary||follow))return null;
 // “會長” is read as the association chair only with an explicit board election.
 const oralBoardChair=/會長(?:就是|原本是|是|由)(?:那|這|原本)?(?:[0-9]{1,4}|[一二三四五六七八九])?(?:個|位|名|位原本的)?理事(?:互選|選出來|投票選)/.test(t);
 const atMeeting=/(?:現場|當場|當天|臨時).{0,12}(?:提案|動議|表決|投票)|(?:提案|動議).{0,8}(?:直接|當場).{0,5}(?:表決|投票)/.test(t);
 const officer=/理事|監事/.test(t);
 const targeted=/罷免|免職/.test(t)||officer&&(/把.{0,25}(?:理事|監事).{0,8}(?:換下來|撤下來|拉下來|踢掉|撤掉)/.test(t)&&atMeeting||/要幾.{0,3}(?:書面)?(?:連署|簽署).*誰來投票.*(?:當場|現場).{0,8}提案/.test(t)||/連署/.test(t)&&/答辯|再提同一案/.test(t));
 if(!targeted&&!(follow&&/理事會選(?:出|的)?理事長/.test(t)&&/連署|誰開會/.test(t)))return null;
 if(!/連署|簽署|怎麼提|開始提|想提|提出|答辯|被換掉|誰開會|誰來召集|誰來投|誰去召|哪場會|哪個會議|(?:由|讓)原理事會|由會員大會|直接.{0,6}(?:罷免|投)|誰.{0,8}能.{0,5}罷免|誰能對.{0,8}提出罷免|(?:可以|能不能|到底能不能|能否)(?:先|直接)?送罷免|會員大會.{0,12}罷免|哪個會議表決/.test(t)&&!atMeeting)return null;
 if(/不是要罷免|沒有要罷免|不打算罷免|(?:已完成|已走完|通過)合法提案和答辯/.test(t))return null;
 const heldOther=/另一位(?:理事長|理事)|兩(?:位|人)都|一名(?:一般)?理事.{0,20}另一位/.test(t);
 if(heldOther&&/理事長/.test(t))return null;
 const chairByBoard=oralBoardChair||/(?:理事會|理事們?|現任理事).{0,10}(?:互選|選任|選出來|選出|選的|選)的?(?:那個|這位|的那位)?理事長|理事長.{0,10}(?:由|是)(?:理事會|理事(?:們|中)?)(?:.{0,8})(?:互選|選|投)(?:出來)?|理事長.{0,10}理事會互選/.test(t);
 const heldChair=follow&&prior.role==='chair'&&/理事長|這位|此人|其他(?:條件)?(?:都)?不變/.test(t)&&!/原(?:是|由)?(?:會員|代表)大會(?:直選|選出)的理事長|普通理事職務|改問監事/.test(t);
 const rejectedChair=/(?:不是|並非|不問)(?:要)?罷免理事長(?:職務)?/.test(t);
 const chair=!rejectedChair&&(chairByBoard||heldChair||/罷免理事長|理事長.{0,12}(?:想提罷免|罷免)/.test(t));
 if((chair||/會長/.test(t))&&!chairByBoard&&!heldChair)return null;
 const role=chair?'chair':/(?:理事(?!長)|監事)/.test(t)?'board':follow?prior.role:null;
 if(!role)return null;
 const num=(...rs)=>{for(const r of rs){const x=t.match(r)?.[1];if(x==null)continue;if(/^\d+$/.test(x))return Number(x);const n='零一二三四五六七八九'.indexOf(x);if(n>=0)return n;}return null;};
 const boardCount=num(/理事(?:共有|有|共|是)?([0-9]{1,4}|[一二三四五六七八九])(?:名|人|位|席)/,/([0-9]{1,4}|[一二三四五六七八九])(?:位|名|人|個)理事/,/([0-9]{1,4}|[一二三四五六七八九])(?:位|名|人)(?:原選舉人|原選任理事)/);
 const total=role==='chair'?boardCount:num(/(\d{1,4})(?:名|位|人)(?:原|有權|合格)?(?:會員|選舉人)/,/(?:應到|應出席|全體(?:會員)?)(?:有|共)?(\d{1,4})(?:名|位|人)/);
 const signed=num(/([0-9]{1,4}|[一二三四五六七八九])(?:位|名|人)(?:已有|已|已經|都|有)?(?:秘密|書面|有效|寫(?:明)?理由)?(?:連署|簽署)/,/(?:連署|簽署)(?:已達|已有|有|共)(\d{1,4})(?:名|位|人)/,/(?:有|共)([0-9]{1,4}|[一二三四五六七八九])(?:個|人|份)(?:有效署名|簽名|人有效署名)/);
 const present=num(/(\d{1,4})(?:個|名|位|人)(?:有效)?(?:出席|到場|實到|到(?=[,;。!?]|要幾票|$))/,/(?:有效出席|實到|出席|到場)(?:有|共|為)?(\d{1,4})(?:位|名|人|個)?/);
 const yes=num(/(\d{1,4})票(?:同意|贊成|贊同)/,/(?:同意|贊成)(?:有|共|為)?(\d{1,4})票/);
 const years=num(/(?:上任|就任|任職|已經做了)(?:已滿|已|滿)?([0-9]{1,3}|[一二三四五六七八九])年/);
 const explicitUnderSix=/(?:就任|上任|任職)未滿(?:六|6)個月/.test(t);
 const months=num(/(?:上任|就任|任職|已任)(?:只有|已滿|剛好滿|已剛滿|剛滿|已|滿|才)?([0-9]{1,3}|[一二三四五六七八九])個?月/,/(?:才當|剛當|已剛滿|剛滿)([0-9]{1,3}|[一二三四五六七八九])個月/)??(/坐滿半年|就任滿半年|上任滿半年/.test(t)?6:years>0?years*12:null);
 const quota=total>0?Math.ceil(total/3):null, quorum=total>0?Math.floor(total/2)+1:null, tally=present>0?Math.ceil(present*2/3):null;
 const forum=role==='chair'?'原選出理事長的理事會':'原選出理事或監事的會員（代表）大會';
 const signers=role==='chair'?'原選這位理事長的理事':'原選舉人';
 const invalidSig=quota!==null&&signed!==null&&signed<quota;
 const steps=[
  ['先核對任期、簽署資格和人數', (explicitUnderSix?'題述就任未滿六個月，不得提出。':months!==null?(months<6?'題述上任 '+months+' 個月，未滿六個月，不得提出。':'題述上任 '+months+' 個月，已滿六個月。'):'先確認就任已滿六個月。')+'罷免由'+signers+'總數至少三分之一簽署載明理由的書面罷免案，向團體提出並副知主管機關。'+(quota!==null?'若'+(role==='chair'?'原選舉人是':'原選舉人共')+total+' 人，至少 '+quota+' 人簽署。':'')+(invalidSig?'題述 '+signed+' 人不足，不能視為已成案。':quota!==null&&signed!==null&&signed>=quota&&signed<=total?'題述 '+signed+' 份有效簽署即達簽署人數門檻，還要核對簽名。':'')+'團體要查核資格、真實簽署與依法撤回，不用未核對的紙本直接起動表決。'],
  ['先送達，再保留答辯時間','團體自收件起15日內將符合規定的罷免書影本送達被罷免人；被罷免人從收到影本起有15日書面答辯。答辯截止後15日內依法召開'+forum+'。'],
  ['由原選任會議處理，不用會員大會代替',role==='chair'?'理事長本人是被罷免人，應向主管機關申請指定其他理事、監事召集，不能由被罷免人主持。這裡是理事會選任的理事長，不把會員大會當成這次的罷免會。':'罷免由'+forum+'依法處理。有法定召集人不依規定召集或本人為被罷免人時，向主管機關申請指定其他理事、監事召集。'],
  ['出席和同意票分開算','先達應出席者過半，再達出席者三分之二以上同意。'+(quorum!==null?'若應出席 '+total+' 人，至少 '+quorum+' 人出席。':'')+(tally!==null&&(!total||present<=total)?'若有效出席 '+present+' 人，至少 '+tally+' 票同意。'+(yes!==null&&yes<=present&&(!quorum||present>=quorum)?'題述 '+yes+' 票'+(yes<tally?'不足。':'達票數門檻，但不能補足提案資格。'):''):(role==='chair'&&quorum!==null?'實際到場 '+quorum+' 人時，至少 '+Math.ceil(quorum*2/3)+' 票；全 '+total+' 人到時，至少 '+Math.ceil(total*2/3)+' 票。':''))],
  ['據實留紀錄，個資不整批公開','把提案審查、出缺席、票數及結果據實留存。已依法召集但流會或未達同意票門檻，按規定記否決；同任期、同人、同職務、同理由，不得在否決後重提。若是連署不足未成案，與法定否決分開記。依法向出席者分發應有資料及現場公告，不等於可把所有電話、無關身分資料或完整連署表貼上網。']];
 if(atMeeting)steps.unshift(['不能在大會當天才臨時提案直接投票','即使是適格的會員（代表）大會，仍要先完成正式書面提案、查核簽署、送達及答辯，再依法召集原選任會議。罷免職務不等於讓對方退會或除名。']);
 const answer=explicitUnderSix||months!==null&&months<6?'就任未滿六個月，現在不得提出罷免；不以先連署或先開會跳過法定期間。':invalidSig?'按題述，'+total+' 位原選舉人至少要 '+quota+' 人簽署；'+signed+' 人不足，不能直接視為已成案。':role==='chair'?(months!==null&&months>=6?'已滿六個月，可以依法提出，不代表可直接投票。':'')+'這位理事長由理事會選出，就由原選任的理事會處理，不是會員大會；他本人被罷免時，須向主管機關申請指定其他理事、監事召集。':'先核對就任時間和原選舉人；書面罷免案須有至少三分之一原選舉人簽署，由原選任的會員（代表）大會表決。';
 return {direct:true,guarded:role==='chair'&&(chairByBoard||heldChair),category:'一般協會｜提出罷免與表決',title:'先查簽署，再答辯與表決',summary:answer,steps,refs:[groups,elections,{title:'人民團體選舉罷免辦法第34至38條：召集、結果與撤回',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'},{title:'個人資料保護法第5、20條：目的與必要範圍',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'}],questionState:{focus:'compound'},plannedRecallContext:{known:true,role}};
}
// Narrow to ordinary associations and numeric director/supervisor recalls. Preserve
// the existing separate commercial-guild rule and planned (pre-vote) workflow.
const tallyNumeral='([0-9]{1,5}|[零〇一二兩三四五六七八九十百千]{1,8})';
const tallyUnit='(?:人|位|名|個)?';
function tallyValue(x){
 if(x==null)return null;
 if(/^\d+$/.test(x))return Number(x);
 const d='零一二三四五六七八九',s=x.replace(/[兩]/g,'二').replace(/〇/g,'零');
 if(!/[十百千]/.test(s))return Number([...s].map(c=>d.indexOf(c)).join(''));
 const size={十:10,百:100,千:1000};let n=0,digit=0,last=10000;
 for(const c of s){const v=d.indexOf(c);if(v>=0){digit=v;continue;}const unit=size[c];if(!unit||unit>=last)return null;n+=(digit||1)*unit;digit=0;last=unit;}
 return n+digit;
}
// Article 31 concerns signatures, not a vote or withdrawal of the entire case.
function signatureWithdrawal(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:理事自己辭|理事辭職|問商業同業公會|商業同業公會)(?=[,、;。!?]|而是)/g,'');
 if(!t||t.length>300||/公會|工會|合作社|理事長|會員代表.{0,5}罷免|撤回(?:整件|整個|罷免案)|修章|除名|監事會選|不是要罷免/.test(t))return null;
 const follow=prior?.signatureWithdrawal===true&&/^(?:更正|補充|那|只改|同一案)/.test(t)&&!/換題|另問|新案/.test(t)&&/撤回|撤簽|連署|簽|原選舉人|任職|就任|上任|只剩/.test(t);
 const hasScope=/協會|社會團體/.test(t)&&/理事|監事/.test(t)&&(/罷(?:免|理事|監事)/.test(t)||/原選舉人/.test(t)&&/\d+|[一二三四五六七八九十]/.test(t)&&/簽/.test(t));
 const hasWithdrawal=/撤回|抽掉|撤簽|反悔|不要簽|收回.{0,5}簽|取消連署/.test(t);
 if(!(hasScope&&hasWithdrawal||follow))return null;
 const a=tallyNumeral,u='(?:位|名|個|人)?';
 const pick=(...patterns)=>{for(const p of patterns){const n=tallyValue(t.match(new RegExp(p))?.[1]);if(Number.isInteger(n))return n;}return null;};
 const total=pick('(?:原選舉人(?:總數)?|選舉人總數|當初投票的總數)(?:有|共|是)?'+a+u,a+u+'(?:原)?選舉人',a+u+'(?:是)?(?:當初|原本)(?:投票|選他)')??(follow?prior.total:null);
 const signed=pick('原本不是[^,;。]{1,18}[,;。](?:而)?是'+a+u+'(?=[,;。!?]|(?:書面)?(?:連署|簽))','(?:原本是|原先有)'+a+u+'(?:書面)?(?:連署|簽)','(?:罷免連署|連署|書面簽署)(?:有|共|是)?'+a+u,a+u+'(?:有效|書面)?(?:連署|簽(?:了|名|要罷|$|[,;。!?]))');
 const current=pick('(?:現在剩|剩下|只剩|剩)'+a+u);
 const removed=pick('(?!^)'+a+u+'(?:在[^,;。!?]{0,18})?(?:有效|合法|依法)?(?:撤回|撤簽|收回簽名)', '(?:撤回|抽掉|剔除)(?:了)?'+a+'(?:份|位|人|個)',a+u+'(?:說)?(?:不要簽|反悔)');
 const days=pick('(?:提出|送件|送出)(?:後)?第'+a+'(?:天|日)', '(?:提出|送件|送出)後'+a+'(?:天|日)')??(/送件隔天|送出隔天|提出隔天/.test(t)?1:null);
 const months=pick('(?:就任|上任|任職|做了)(?:已滿|已|滿|才)?'+a+'個?月')??(follow?prior.months:null);
 const under=months!==null&&months<6||/未滿(?:6|六)個月/.test(t);
 const base=signed??(follow?prior.signed:null),delta=removed??(follow?prior.removed:null),clock=days??(follow?prior.days:null);
 const established=/(?:有效|合法|依法)撤回/.test(t)&&!/撤回(?:有沒有效|有效嗎)/.test(t);
 const nonSigner=/(?:不是|並非|非|未經)原簽署人(?:本人)?(?:提出)?撤回|(?:沒有|無人|沒有人|尚未)(?:申請|有效|合法|依法)?撤回/.test(t);
 const late=clock!==null&&clock>3;
 const no=late||nonSigner;
 const uncertain=/(?:不確定|不知道|還未查明).{0,14}(?:是否|有沒有|是不是).{0,10}(?:撤回|簽署人)/.test(t);
 const valid=!no&&!uncertain&&(established||clock!==null&&clock>=0||follow&&prior.valid===true);
 const computed=base!==null&&delta!==null&&valid?base-delta:base!==null&&no?base:null;
 const remaining=current??computed;
 const consistent=(remaining===null||remaining>=0&&(total===null||remaining<=total))&&(computed===null||current===null||computed===current);
 const needed=total>0?Math.ceil(total/3):null;
 const outcome=consistent&&needed!==null&&remaining!==null&&(valid||no);
 const below=outcome&&remaining<needed;
 const summary=under?'就任未滿六個月，不得提出罷免；簽名再多也不會成案。':outcome?(valid?'剔除有效撤回後，':nonSigner?'不是原簽署人有效撤回的簽名，不按撤回剔除；依題述，':'這份逾三日撤回不按第31條剔除；依題述，')+'原選舉人 '+total+' 人，至少要 '+needed+' 人簽署，現有 '+remaining+' 人，'+(below?'不足，不能往下辦。':'達到簽署人數門檻，仍須核對就任已滿六個月與簽署資格，並非已罷免。'):'先確認原選舉人總數、原有效簽署數及哪一份在提出罷免書之日起三日內撤回；才能確認剩下的簽署是否滿三分之一。';
 const steps=[
 ['確認哪份應剔除','從向協會提出罷免書那天起，三日內原簽署人撤回的簽名應剔除；查明不實的簽署也剔除。'+(late?'題述逾三日，不能當成第31條期限內撤回。':nonSigner?'沒有原簽署人的有效撤回，不按他人表示自行剔除。':'')+'簽署門檻用原選舉人總數，不用當天到場人數。'],
 ...(under||below||!outcome?[['剔除後不足就退還並副知','若因剔除致不足，協會自收到原罷免書起五日內退還罷免書，並副知主管機關。不是從撤回日重算，也不是已投票否決。']]:[]),
 ...(!under&&!below?[['仍達標才送達和答辯','協會收件起十五日內通知被罷免人並送達查核合格的罷免書影本。被罷免人從收到影本起十五日內向協會提出書面答辯，並把副本副知主管機關；答辯截止後十五日內再開原選任的會員（代表）大會。']]:[])
 ];
 return {direct:true,guarded:true,category:'一般協會｜罷免連署撤回',title:'先重新清點有效連署，再決定退件或送達',summary,steps,refs:[elections],questionState:{focus:'cross-association-signature-withdrawal'},plannedRecallContext:{known:true,role:'board',signatureWithdrawal:true,total,signed:base,removed:delta,days:clock,valid,months}};
}

function cooperativeDutyRemoval(t,prior){
 if(!t||t.length>360||/信合社|信用合作社|農會|漁會|商業會|公會|工會|代表大會|社員(?:除名|退社)|群組.{0,12}(?:補票|投票)|不是要解除|只是解聘經理/.test(t))return null;
 const same=prior?.kind==='cooperative-duty-removal'&&/^(?:更正|只改|只更正|剛才只有解除(?:理事|監事)(?:那案|的票))/.test(t)&&/其他(?:條件|人及程序)?(?:都)?不變|其餘不變|照舊|社員仍|其他不用重算/.test(t)&&!/換題|另問|改問|另一位|另一個|不同團體|不是合作社/.test(t);
 const twoBodies=t.match(/([，,。；;?!！？])(?:乙|另一個團體是)(?:一般|普通)協會(?:共|有|共有)([0-9]{1,5})(?:位|名|人)會員[，,、](?:實到|到|出席)([0-9]{1,5})人[，,、](?:有)?([0-9]{1,5})票[^。]*罷免/);
 const rootText=twoBodies?t.slice(0,twoBodies.index):t;
 const explicit=/合作社/.test(t)&&/社員大會|全體(?:合格)?社員|(?:全體|全部|總共)[0-9零一二兩三四五六七八九十百千]+(?:名|位|人|個)(?:社員)?/.test(t)&&/(?:監事|理事)(?:的)?(?:職權|職務).{0,6}(?:解除|撤掉|撤免)|(?:解除|撤掉|撤免).{0,7}(?:監事|理事)(?:的)?(?:職權|職務)|(?:監事|理事).{0,8}(?:被解除|要解除)(?:職權|職務)|(?:理事|監事).{0,8}失職.{0,16}解除|解除(?:違反(?:法令|章程)的|失職的)(?:理事|監事)(?:的)?職權|(?:理事|監事)(?:失職|違反(?:法令|章程))[^。；;!?！？]{0,24}解除(?:其|他|她|他的|她的)?職權/.test(t)||/合作社/.test(rootText)&&/社員大會/.test(rootText)&&/(?:理事|監事)(?:明確|確實)?(?:失職|違反(?:法令|章程))[^。；;!?！？]{0,36}解除(?:其|他的|她的)?職權/.test(rootText);
 if(!explicit&&!same)return null;
 if(/如果不是合作社|假設.{0,4}是公會|主管機關(?:要|可否|可以)直接解除/.test(t)&&!explicit)return null;
 const a=tallyNumeral,u=tallyUnit,end='(?=[,，、;；。!?！？]|啦|喔|啊|$)';
 const ordinaryMarker=/(?:[。；;，,]|另有|另外|另問)(?:(?:另有|另外|另問|另|那個|一個|有一個|的|是))*普通(?:議案|提案|決議|案)/;
 const ordinarySegment=t.match(ordinaryMarker);
 const board=rootText.match(/理事([0-9零一二兩三四五六七八九十百千]+)(?:位|名|人)[，,、]?(?:理事會)?(?:來|到|出席)([0-9零一二兩三四五六七八九十百千]+)(?:位|名|人)[，,、]?有([0-9零一二兩三四五六七八九十百千]+)(?:位|名|人|票)(?:贊成|同意|[，,。])/);
 const countText=(ordinarySegment?rootText.slice(0,ordinarySegment.index):rootText).replace(board?.[0]||'\u0000','').replace(/(?:有效)?贊成票[，,](?:現在|改為|改成)(?=[0-9零一二兩三四五六七八九十百千])/,'同意').replace(/社員(?:仍然|仍是|還是)/,'社員共').replace(/贊成(?:票數|票)?(?=[0-9])/g,'同意').replace(/([，,、]|^)到(?=[0-9])/g,'$1出席');
 if(ordinarySegment&&/選舉結果|債權人|撤銷|選舉人|異議/.test(t))return null;
 const pick=(src,...ps)=>{const v=new Set(ps.flatMap(p=>[...src.matchAll(new RegExp(p,'g'))].map(m=>tallyValue(m[1]))).filter(Number.isInteger));return v.size>1?NaN:v.size?[...v][0]:null;};
 const total=pick(countText,'(?:全體(?:合格)?社員|全體|全部|社員(?:共|共有|總共|總數|仍然|還是)|總共|應計社員)'+a+u+'?(?:社員(?=要解除|要撤掉|要撤免)|(?:社員)?'+end+')',a+u+'(?:合格)?社員'+end)??(same?prior.total:null);
 const count=pick(countText,'(?:實到|實際出席|有效出席|(?<!應)出席|親來|實際到場|今天來|到|來了?)'+a+u+'?'+end,a+u+'(?:本人)?(?:合法|有效)?(?:出席|出席了|到場|有到|來了)'+end)??(same?prior.count:null);
 const yes=pick(countText,'(?:有效同意(?:票)?|有效贊成(?:票)?|同意(?:票數|票)?|贊成(?:票數|票)?)(?:是|改成|改為|現在|有|共)?'+a+'(?:張|票|位|人)?'+end,a+'(?:票|張|位|人)(?:有效)?(?:同意|贊成|點頭)(?=[,，、;；。!?！？]|解除|撤掉|撤免|$)', '(?:同意|贊成)'+a+'票'+end,'(?:解除(?:其|他|她|他的|她的)?職權)[，,、]'+a+'票'+end)??null;
 const other=ordinarySegment?t.slice(ordinarySegment.index):'';
 const ordinary=pick(other,'普通(?:議案|提案|決議|案)(?:也|是|仍是|仍有|同樣|同意|贊成|有|共)*'+a+'(?:票|位|人|張)',a+'(?:票|位|人|張)(?:同意|贊成)(?:普通議案|普通提案)')??(same?prior.ordinary:null);
 if(same&&!Number.isInteger(yes))return null;
 if(!Number.isInteger(total)||total<1||total>99999){
  if(!explicit||!(/票|票數|門檻|多少|過半|有效出席|有沒有過|通過|解職/.test(t)))return null;
  return {direct:true,guarded:true,category:'合作社｜解除理事或監事職權',title:'需要全體社員人數',summary:'還不能判定解職。有出席人數和同意票也不夠；合作社法第42條採全體社員過半數，不是出席者過半。請確認全體應計社員有幾人，不必提供姓名。',refs:[{title:'合作社法第42條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'}]};
 }
 const ref=n=>({title:'合作社法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
 const needed=Math.floor(total/2)+1;
 const invalid=Number.isNaN(count)||Number.isNaN(yes)||Number.isInteger(count)&&(count>total||count<0)||Number.isInteger(yes)&&(yes>total||yes<0||Number.isInteger(count)&&yes>count);
 let conclusion='全體 '+total+' 名社員，成會至少 '+needed+' 人；解除理事或監事職權也須全體社員過半數同意，至少 '+needed+' 票，不以出席人數為同意票分母。';
 if(invalid)conclusion+='題述人數互相衝突，不能認定通過。';
 else if(Number.isInteger(count)&&count<needed)conclusion+='有效出席只有 '+count+' 人，未成會，不得作成有效決議。';
 else if(Number.isInteger(yes)&&yes<needed)conclusion+='實際 '+yes+' 票不足，不得把本次記為已解除。';
 else if(Number.isInteger(count)&&Number.isInteger(yes))conclusion+='有效出席 '+count+' 人、同意 '+yes+' 票，已達兩道人數門檻；仍須核對是否有法定事由、合法提案與表決，不能只憑數字解任。';
 else conclusion+='其餘請核對有效出席及同意票數後再判，不用提供姓名。';
 if(Number.isInteger(ordinary)&&Number.isInteger(count)&&!invalid&&count>=needed&&ordinary>=0&&ordinary<=count){const ordinaryNeeded=Math.floor(count/2)+1;conclusion+=' 另就普通議案，有效出席 '+count+' 人至少需 '+ordinaryNeeded+' 票，'+ordinary+' 票'+(ordinary>=ordinaryNeeded?'已達普通議案門檻。':'不足。');}
 const steps=[['先分這三種事','第42條是理事、監事違反法令、章程或失職，由社員大會依法解除；第48條的出席者過半是一般議案，不適用本題。第43條另規定，理監事違反法令或有足以危害合作社的情事，主管機關認為必要時，得令其解除職權，不是自動解職。'],
 ['對個別職務照實記錄','對不同人分案核對法定事由及決議，不能一位未達標卻另換別位、或由理事會把同意票改成全屆解職；保留提案、名冊、表決與會議紀錄。'],
 ['確實出缺才處理後續','經有效解除後才按合作社選舉罷免辦法第7條由同職候補依序遞補；遞補後若未達章程所定名額半數，再由社員大會或社員代表大會補選。所涉職員異動向原合作社主管機關確認報送，不能以一般協會書表代替。']];
 if(board){
  const [bn,ba,by]=board.slice(1).map(tallyValue);
  if([bn,ba,by].every(Number.isInteger)&&bn>0&&bn>=ba&&ba>=by){
   const bq=Math.floor(bn/2)+1,bv=Math.floor(ba/2)+1;
   steps.unshift(['另一場理事會的普通議案','依第53條，理事 '+bn+' 位須至少 '+bq+' 位出席；實到 '+ba+' 位。'+(ba<bq?'未成會。':'這場可開，至少 '+bv+' 票同意；'+by+' 票'+(by>=bv?'達標。':'不足。'))]);
  }
 }
 if(twoBodies){
  const [an,aa,ay]=twoBodies.slice(2,5).map(Number);
  const aq=Math.floor(an/2)+1,av=Math.ceil(aa*2/3);
  if(an>0&&aa<=an&&ay<=aa)steps.push(['一般協會的正式罷免另算','以題述原選舉大會及合法程序為前提，應到 '+an+' 人、至少 '+aq+' 人出席；到 '+aa+' 人，至少 '+av+' 票同意。'+ay+' 票'+(aa>=aq&&ay>=av?'達兩道人數門檻。':'未達門檻。')+' 依人民團體選舉罷免辦法第34條，不用合作社法。']);
 }
 return {direct:true,guarded:true,category:'合作社｜解除理事或監事職權',title:'解除職權依全體社員算，不是出席者過半',summary:conclusion,steps,refs:[ref(42),ref(48),ref(43),...(board?[ref(53)]:[]),...(twoBodies?[elections]:[]),{title:'合作社選舉罷免辦法第7條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050022&flno=7'}],questionState:{focus:'cross-explicit-answer-gate'},spokenRecallContext:{kind:'cooperative-duty-removal',total,count,yes,ordinary}};
}
function associationSpokenTally(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const coopDuty=cooperativeDutyRemoval(raw,prior);if(coopDuty)return coopDuty;
 if(!raw||raw.length>380)return null;
 const t=raw.replace(/(?:不是|並非)(?:要)?(?:把理事長職務拿掉|罷免理事長)(?=[，,、；;。？！!?]|而是|是)/g,'').replace(/(?:不是|並非|不是問|沒有要)(?:在)?(?:修改章程|改章程|修章|理事(?:自己)?(?:請)?辭(?:職)?|他(?:自己)?(?:請)?辭(?:職)?|改選)(?=[，,、；;。？！!?]|而是|是|$)/g,'');
 const explicitDirectorClarification=/^(?:不是|並非)(?:要)?(?:把理事長職務拿掉|罷免理事長)[,，、;；。](?:而)?是罷免.{0,14}理事(?!長)/.test(raw);
 const change=(/^(?:同案更正|更正|補充|不是剛才|其實)/.test(raw)||explicitDirectorClarification)&&prior?.kind==='association-recall';
 if(/合作社|工會|公會|農會|漁會|董事會|停權|除名|場地變更|會址|(?:是|要|改成|更正.{0,10})(?:修章|修改章程)|(?:不是要|並非要|沒有要|不打算)罷免/.test(t))return null;
 const roleDirect=/(?:罷免|罷掉|撤掉|解職).{0,14}(?:理事(?!長)|監事)|(?:換掉|撤下|拉下)(?:會員)?大會選的(?:那個|那位)?(?:理事(?!長)|監事)|(?:理事(?!長)|監事).{0,10}(?:罷免|罷掉|解職|職務被撤)/.test(t);
 if(/罷(?:免|掉).{0,7}理事長|理事長.{0,7}(?:罷免|罷掉)|(?:不罷免|不是罷免|並非罷免)(?:理事|監事)?/.test(t))return null;
 const same=change&&(!/換題|另問|新案/.test(t))&&(roleDirect||/票|同意人數|出席人數/.test(t));
 if(!((roleDirect||/同一種罷免/.test(t)&&prior?.kind==='association-recall')&&/協會|社會團體|(?:一般|普通)社團/.test(t)||same))return null;
 const pick=(...parts)=>{for(const p of parts){const token=t.match(new RegExp(p))?.[1];const n=tallyValue(token);if(Number.isInteger(n))return n;}return null;};
 const a=tallyNumeral,u=tallyUnit;
 const total=pick('(?:總共|共有|全體|應到|應出席|該來|應來|合格會員(?:代表)?共)'+a+'(?:人|位|名|個)',
                  a+u+'(?:有(?:權|資格)|可投|(?:合格)?會員(?:代表)?)', a+'(?:人|名|位)(?=有[0-9零〇一二兩三四五六七八九十百千]+(?:人|名|位)(?:有效|書面)?(?:簽名|簽署|連署))', '(?:會員(?:總數|共|有)?|全體有權會員)'+a+u+'(?=[,，、。；;!?]|$)',
                  '(?:全體|應到|有權)'+a+'(?=今天|這天|[，,、；;。？！?!])');
 // Exclude the denominator before scanning actual attendance; do not read 應出席 as 實出席.
 const totalClause=new RegExp('(?:應到|應出席|該來|應來|全體|總共|共有|合格會員(?:代表)?共)'+a+u,'g');
 const attended=t.replace(totalClause,'；');
 const count=(()=>{for(const p of [
  '(?:有效出席|實際出席|實到|出席|到場|親到|今天到了?|當天到了?|來了?|到會)'+a+u+'(?=[，,、。；;?!！？]|$|到|是)',
  a+u+'(?:正式簽到|有效出席|親自出席|有出席|出席|到場|親到|實到|個?有到|有來|來了?|到會|依法出席)'
 ]){const n=tallyValue(attended.match(new RegExp(p))?.[1]);if(Number.isInteger(n))return n;}return null;})();
 // A hypothetical group-chat addition is not the actual yes tally.
 const votesText=t.replace(/(?:群組|群聊|會後|事後)[^，,、。；;!?！？]{0,14}(?:補投|補票|補成|補到|再補)[^，,、。；;!?！？]*/g,'');
 const readVote=(...parts)=>{for(const p of parts){const token=votesText.match(new RegExp(p))?.[1];const n=tallyValue(token);if(Number.isInteger(n))return n;}return null;};
 const signed=pick(a+u+'(?:書面|有效|具名)?(?:簽名|簽署|連署|提案|書面提出|簽(?=[,，、。；;!?]|$))');
 const yes=readVote('(?:贊成|同意)(?:票)?(?:其實|更正)?(?:是|為|只有|有|共)?'+a+'(?:票|(?=[,，、。；;!?]|$))','(?:有效贊成票|實投|實際|贊成(?:罷免(?:該|這位|的)?理事|罷免(?:該|這位|的)?監事)?|同意(?:罷免(?:理事|監事))?)'+a+'(?:張|票|人|位)?(?=[，,、。；;?!！？]|$|票|人|贊成|要)',
                    a+'(?:票|人|位|個人|個)?(?:表示|說)?(?:贊成|同意|說要|要(?:把|罷))',
                    a+'(?:張有效贊成票|票(?:投)?(?:修改)?贊成|票要罷|票)(?=[，,、。；;?!！？]|$)')??(count!==null&&/現場(?:全都|都|全數)贊成/.test(t)?count:null);
 if(same&&total===null&&count===null&&yes===null&&!/(?:群組|群聊|事後|會後).{0,9}(?:補投|補票|再投)|臨時.{0,8}(?:加|提)/.test(t))return null;
 const T=total??(same?prior.total:null),C=count??(same?prior.count:null),Y=yes??(same?prior.yes:null);
 if(![T,C,Y].every(Number.isInteger)||T<1||C<1||C>T||Y>C)return null;
 const S=signed??(same?prior.signed:null), petition=Math.ceil(T/3);
 const required=Math.floor(T/2)+1, needed=Math.ceil(C*2/3), ready=C>=required&&Y>=needed;
 const q0=Y<needed?'，還差 '+(needed-Y)+' 票':'';
 const late=/臨時.{0,8}(?:加|提)|(?:沒|未).{0,7}(?:列|排).{0,5}議程|當天才/.test(t);
 const steps=[
  ['不能在群組補票','依正式會議的實際出席和實際投票記載，不用群組補投或事後把票數加上去。'],
  ['另外核對提案、答辯與召集',late?'若只是會上臨時追加、沒完成法定提案、答辯與召集程序，不能把票數達標當成有效罷免，不能據此公告為通過。':'按人民團體選舉罷免辦法核對正式書面提案、原選舉人簽署、答辯及依法召開原當選會議。不能用現場臨時加案取代。'+(S!==null?' 若原選舉人共有 '+T+' 人，需至少 '+petition+' 人有效簽署；'+S+' 人'+(S>=petition?'達人數門檻。':'不足，不可只靠會場票數彌補。'):'')],
  ['紀錄與公告分開','照實載明原議案、出缺席、實際贊成及其餘票數和程序結果。若依法召集但有效贊成未達門檻，記未通過；程序本身未完成則記實際狀況，不補寫成有效決議。不可憑這組算式就更改名冊或公告已解任。']
 ];
 if(/紀錄|記錄|向誰報|怎麼報|報縣府|送哪/.test(t))steps.push(['向誰提出及報送','罷免案向團體書面提出並副知主管機關；原選任的會員（代表）大會實際閉會後30日內，據實將會議紀錄報原主管機關備查。罷免票數達標不代表可以省略其他程序。']);
 if(/電話|名冊|公開|個資/.test(t))steps.push(['不公開整份個資','報送主管機關、會內依法查閱與向外公告不是同一件事。不要把會員電話、簽名和原始名冊整份貼上公網。']);
 return {direct:true,guarded:true,category:'一般協會｜理監事罷免',title:'理監事罷免：票數和程序要分開確認',
  summary:'若題述都是有效人數與票數，應到 '+T+' 人，至少 '+required+' 人出席；實到 '+C+' 人，'+(C<required?'沒有到出席門檻，不能算通過。':'至少 '+needed+' 票同意。實際 '+Y+' 票'+q0+'，'+(ready?'只代表達到出席及票數門檻，仍須核對程序。':'未達票數門檻，不能算罷免通過。')),
  steps,refs:[groups,elections,scopes],questionState:{focus:'compound'},spokenRecallContext:{kind:'association-recall',total:T,count:C,yes:Y,signed:S}};
}
function numeric(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>380||/(?:不是要|並非要|沒有要|不打算)罷免/.test(t)||!/會員|大會/.test(t)||!/罷免.{0,7}(?:理事(?!長)|監事)|(?:解除|解職).{0,8}(?:理事(?!長)|監事)|(?:理事(?!長)|監事).{0,10}(?:罷免|解職)/.test(t))return null;
 const v=t.replace(/(?:不是|而非|並非)(?:一般協會|商業同業公會|理事長)/g,'');
 if(/信用合作社|合作社|職業工會|工業同業公會|除名|改章程|修章|章程表決|場地|會址|停權|有爭議的委託|離席|部份無效|沒確認資格|監事會法定人數/.test(v))return null;
 if(/罷免.{0,3}理事長|理事長.{0,3}被罷免/.test(v)&&!/罷免.{0,8}(?:的)?理事身分|罷免.{0,5}監事/.test(v))return null;
 const trade=/商業同業公會|商業公會/.test(v);
 if(trade&&/一般協會/.test(v)||!trade&&!/一般協會|社會團體/.test(v))return null;
 const n=r=>{const z=v.match(r)?.[1];return z==null?null:Number(z);};
 const total=n(/(?:總共|共有|全體|應到|合格會員(?:代表)?共)(\d{1,5})(?:人|位|名|個)/)??n(/(\d{1,5})(?:人|位|名|個)(?:合格)?會員(?:代表)?/);
 const count=n(/(?:實到|出席|到場|來了|只有|來)(\d{1,5})(?:人|位|名|個|到|出席)/)??n(/(\d{1,5})(?:人|位|名|個)(?:出席|到場|有來)/);
 const yes=n(/(\d{1,5})(?:人|票)(?:同意|贊成|贊同)/)??n(/(?:同意|贊成)(\d{1,5})(?:人|票)/);
 if(![total,count,yes].every(Number.isInteger)||total<1||count<1||count>total||yes>count)return null;
 const required=trade?Math.ceil(total*2/3):Math.floor(total/2)+1;
 const votes=Math.ceil(count*2/3);
 const adequate=count>=required&&yes>=votes;
 return {direct:true,guarded:true,category:trade?'商業同業公會｜理監事罷免':'一般協會｜理監事罷免',title:trade?'商業同業公會罷免理事或監事：出席與同意都要達標':'一般協會罷免理事或監事：大會票數怎麼算',
 summary:'若題述人數與票數均有效，應到'+total+'人，至少'+required+'人出席；實到'+count+'人，'+(count<required?'出席不足，'+yes+'票不能讓本案通過。':'至少'+votes+'票同意；實際'+yes+'票，'+(adequate?'人數與票數達門檻，仍要核對正式程序。':'票數不足，不能當作已罷免。')),
 steps:[
  ['先核對罷免事由、提案及出席',trade?'商業團體法第66條適用於理監事執行職務違背該法或營私舞弊，由會員代表至少十分之一（按題述至少'+Math.ceil(total/10)+'人）提出；全體代表至少三分之二出席，出席至少三分之二同意，並由主管機關依法處理。不是公司改派代表。':'依人民團體法第22、27條，原則由會員（代表）大會依法處理，應有全體會員（代表）過半數出席、出席者三分之二以上同意。另要核對正式罷免案、書面簽署、答辯和投票程序。'],
  ['原紀錄要保留，不用群組補票',adequate?'保留實際提案、出缺席、表決與原始紀錄；按正式程序確認結果、生效與後續報送，不用群組投票替代會議。':'由團體依法保存原提案、出席、表決與會議紀錄。不能用群組補投，不把本次寫成通過、不憑本次票數更改職員名冊或宣布解除。'],
  ['罷免理事與卸任理事長不是先斬後奏','若理事資格確實依法喪失，另核原選任方式、章程、有效日期與職務資格，再處理理事長職務及登錄；在沒有有效結果之前，不自行宣布卸任或變更代表、印鑑。']
 ],refs:trade?[tradeRecall,elections]:[groups,elections,scopes],questionState:{focus:'compound'}};
}
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const coop=cooperative(t);if(coop)return coop;
 if(!t||t.length>250||!/協會|社會團體|人民團體/.test(t)||!/罷免.{0,4}(?:理事|監事)|(?:理事|監事).{0,22}罷免/.test(t)||!/章程|議程|提案|加案/.test(t)||/合作社|信合社|工會|公會|股東|管委會|罷免.{0,4}理事長|理事長.{0,8}罷免/.test(t))return null;
 const otherMember=/(?:另一位|另一個|另一名|另有|另問|另外).{0,7}會員.{0,14}(?:除名|開除)|(?:一般會員|普通會員).{0,8}(?:除名|開除)/.test(t);
 const hasAddress=/舊地址|新地址|會址|登記地址|場地|開會地點/.test(t);
 if(!hasAddress&&!otherMember)return null;
 if(!hasAddress&&otherMember)return {direct:true,category:'人民團體｜理監事罷免與會員除名',title:'理事罷免和另一位會員除名，要分案處理',summary:'一般協會是由會員（代表）大會依法處理，不用先猜是理事會或大會。罷免理事和會員除名是不同案：先完成罷免的書面提案、簽署及答辯，會員除名另按重大事由、章程與議程處理。不要把兩案綁成一票。',steps:[proposal,deliberation,expulse],refs:[groups,elections,scopes],questionState:{focus:'compound'}};
 const same=/(?:會址|登記地址).{0,8}(?:沒變|不變|沒有變|沒搬|未變)|只(?:有|是)?(?:換|改).{0,10}(?:場地|開會地點)/.test(t);
 const moved=!same&&/搬(?:了|遷|到|家)|會址.{0,6}(?:異動|搬|更換)|登記地址.{0,6}(?:異動|搬|要改)/.test(t);
 const base='建議獨立列「理事／監事罷免案」，把違反章程的具體情形寫成理由，不以修章或現場臨時表決取代法定罷免程序。';
 const cases=[{label:'登記會址真的搬了',question:'一般協會登記會址已搬遷，章程也許要改；要提罷免理事案，如何分開辦？'},{label:'會址沒變，只改會議場地',question:'一般協會登記會址沒變，只換大會場地；章程違反和罷免理事案怎麼分開辦？'}];
 return {direct:true,category:'人民團體｜罷免議案與會址／場地',title:'罷免理事與會址異動，分開處理',summary:base+(same?'登記會址沒變，不用因為場地變更辦會址備查，但應更正開會通知。':moved?'會址搬遷須另作決議與備查，開會通知也要有正確場地。':'舊地址可能是真搬家、也可能只是開會地點不同，先分清這兩個情況。'),steps:[proposal,deliberation,...(otherMember?[expulse]:[]),...(same?[]:[mov]),venue],refs:[groups,elections,scopes],questionState:{focus:'compound'},...(!same&&!moved?{choiceHeading:'您指的是哪種地址異動？',choices:otherMember?cases.map(c=>({...c,question:c.question+'另外，另一位會員可能也要除名，怎麼辦？'})):cases}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,numeric,planned,associationSpokenTally,signatureWithdrawal};return;}
root.verifiedAssociationRecallAddressAgenda=route;
root.verifiedCooperativeDutyRemoval=(q,prior)=>cooperativeDutyRemoval(String(q??'').normalize('NFKC').replace(/\s/g,''),prior);
root.verifiedOfficerRecallVote=numeric;
root.verifiedAssociationSpokenTally=associationSpokenTally;
root.verifiedPlannedAssociationRecall=planned;
})(typeof window!=='undefined'?window:globalThis);

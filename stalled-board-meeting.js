(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const act=(n,title)=>ref('人民團體法第'+n+'條：'+title,'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n);
const rules=(n,title)=>ref('人民團體會務輔導辦法第'+n+'條：'+title,'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno='+n);
const refs=[act(25,'臨時會員大會'),act(30,'無正當理由不召開'),act(31,'缺席及親自出席'),act(32,'指定召集'),rules(9,'視同辭職及依序遞補'),rules(13,'臨時理監事會連署'),rules(14,'指定召集條件'),rules(15,'臨時會員大會連署'),ref('內政部：依法召集後流會，不等於無故不召集','https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256698'),ref('內政部：如何認定無故缺席','https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220170'),ref('商業團體法施行細則第20、28、29條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101')];
const labels={absence:'已開會，但理監事缺席或請假',noCall:'理事長沒有召集理事會',noQuorum:'有發通知，但出席不足流會',assembly:'會員想連署開臨時大會'};
const sign=['理事過半數可書面請開臨時理事會','以雙掛號把連署送理事長，取得掛號回執後報主管機關備查。理事長收到連署後15日內要把臨時理事會開完；召集人無法親自召集時，依章程代理程序由代理人在同一15日期限內召集開完，不是等滿15天才由代理人接手。監事會則由監事過半數連署送監事會召集人。'];
const assign=['出席不足與逾期未開，都可依法請主管機關處理','連續三次以上依法召集仍未成會，或收到合法連署後15日內未開完臨時理事會，主管機關得依第32條及輔導辦法第14條指定一名理事召集（監事會相應指定監事）。附通知、簽到或流會紀錄、章程、連署及回執；沒有法定權限，不要自行當成合法召集。'];
const remove=['解除理事長，不等於理事也出缺','第30條是無正當理由不召開理事會超過二個會次，由主管機關解除理事長職務，另行改選。若已依法召集但人數不足，不能只憑流會就用第30條。指定召集也不是解除職務；只解除理事長職務，不自行把原理事席次當缺額。實際有理事空缺才依法遞補。'];
const absence=['核對兩次有沒有正當理由，不把請假一律算缺席','一般協會理事或監事須親自出席，不得委託。連續兩次無故缺席才可能視同辭職；先依既定原則核對兩次通知、簽到、請假與原因，不公開病歷。依法判斷後，分別由理事會或監事會依會務輔導辦法第9條決議後解任，才由候補依次遞補；程序未完成不要讓候補先投票。'];
const assembly=['臨時會員大會，另按30日及自己的提出人','理事過半數或會員（代表）五分之一以上書面連署，或由監事會發函，以雙掛號通知理事長，取得回執後報主管機關備查。理事長收到後30日內未開完，主管機關得依第32條指定一名理事召集；會議應出席人員依最近一次理事會審定名冊。不要把理事會的15日套在會員大會，也別把30日當成開會通知天數。'];
const guild=['商業同業公會要逐次查請假類型','依商業團體法施行細則第29條須親自出席，不得委託；除公假外，連續請假兩次按一次缺席，連續缺席滿兩會次者視同辭職；依第20條出缺後一個月內由候補依序遞補。按照實際會次、假別與順序核算，不把公假照病假累加；先留通知、請假證明及紀錄，起算爭議或候補投票日期向公會主管機關確認。'];
function answer(q,p){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>850||/^(?:換題|換一題|新題|另問|換個問題)|合作社|工會|農會|漁會|管委會|財團法人|工業同業公會/.test(s))return null;
 const pick=s.match(/;櫃檯卡會:(absence|noCall|noQuorum|assembly)$/)?.[1];
 const social=/協會|社團|人民團體/.test(s);
 const isGuild=/商業同業公會/.test(s);
 if(/公會/.test(s)&&!isGuild)return null;
 const convener=/理事長|會長|監事會召集人/.test(s);
 const absent=/缺席|未到|沒到|沒有出席|沒出席|請(?:病|公)?假|病假/.test(s)&&/理事|監事/.test(s);
 if(isGuild&&!absent)return null;
 const quorum=/流會|不成會|未成會|人數不夠|出席不足/.test(s)&&/理事會|理事|監事會|監事/.test(s);
 const multi=/連續|接連|[23二兩三]次|兩(?:個)?會次|超過|再召集/.test(s);
 const hasEvidence=/雙掛號|掛號回執|連署|聯署/.test(s);
 const board=/理事會|監事會|過半數理事|過半數監事|理事.{0,10}臨時會/.test(s);
 const general=/臨時會員(?:代表)?大會|臨時大會/.test(s);
 const noCall=convener&&/不開會|不開(?:理事|監事)會|未開過|不召開|不肯開|沒有召開|沒召開|沒開完|拒絕召集|根本沒開會|一直不開/.test(s);
 const fault=/要(?:先)?換理事長|無正當理由|解除|補選|視同辭職|直接當.{0,8}辭職|候補/.test(s);
 const index=/不知道|不確定|先選|選哪種/.test(s)&&/缺席|沒開會|流會/.test(s);
 if(!pick&&/請辭|辭呈|辭職書|主動辭職|口頭說要辭職|過世|死亡|罷免/.test(s))return null;
 /* 理解把關第41輪：流會後問能不能改用通訊投票、書面表決或視訊，交給會議表決方式的答案 */
 if(!pick&&/通訊(?:投票|表決)|書面(?:投票|表決)|線上(?:投票|表決)|(?:LINE|line|群組).{0,4}(?:投票|表決)|視訊/.test(s))return null;
 const follow=!!p&&/^(?:更正|補充|那|所以|其實)/.test(s)&&(hasEvidence||board&&noCall);
 if(!pick&&!index&&!(isGuild&&absent&&multi)&&!(general&&hasEvidence)&&!(absent&&multi&&(social||board)&&/無故|住院|請假|請病假|候補|沒通知/.test(s))&&!(board&&quorum&&multi&&(convener||hasEvidence))&&!(noCall&&convener&&(board||fault||/^理事長一直不開會怎麼辦[?]?$/.test(s)))&&!(board&&hasEvidence&&/15天|15日|十五天|十五日|逾期|超過/.test(s))&&!follow)return null;
 const k=pick||(index?'index':isGuild?'guild':general&&hasEvidence?'assembly':quorum&&(!follow||!/不是叫了沒人來/.test(s))?'noQuorum':noCall||follow||hasEvidence?'noCall':'absence');
 const who=/監事會/.test(s)&&!/理事會/.test(s)?'監事':'理事';
 function adapt(line){if(who==='理事')return line;return line.map(x=>x.replaceAll('臨時理事會','臨時監事會').replaceAll('送理事長','送監事會召集人').replaceAll('理事長收到','監事會召集人收到').replaceAll('指定一名理事召集','指定一名監事召集').replace('（監事會相應指定監事）','').replace('監事會則由監事過半數連署送監事會召集人。','').replaceAll('理事過半數','監事過半數'));}
 const num=s.match(/([0-9]+|[四五六七八九十])位理事/)?.[1],count=num?({'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10}[num]||Number(num)):0;
 const notes=count&&k==='noQuorum'?[['先確認理事總數',count+'人須超過全體理事半數才能走連署程序；例如全體最多'+(count*2-1)+'人時，這'+count+'人才過半。您可以先核對現任名冊，不要以到場人數當全體。']]:[];
 const title={index:'先分缺席、未召集、流會與會員臨時會',absence:'理事兩次沒到，先查是不是兩次無故缺席',noCall:'理事會沒開：可依法連署請求，逾期請主管機關指定',noQuorum:'有依法召集卻流會，不等於理事長無故不開',assembly:'臨時會員大會：先雙掛號連署，收件後30日內開完',guild:'商業同業公會監事請假、缺席與遞補'}[k].replace(/^理事會沒開/,who==='監事'?'監事會沒開':'理事會沒開');
 const sum={index:'先弄清楚會議是否真的通知了，以及缺席的是個別理監事，還是召集人沒有開會。',absence:/住院/.test(s)?'若第一次住院確有正當理由，不能直接算成連續兩次無故缺席，也不要讓候補先投票。':'先查每次沒有出席的原因。要符合連續兩次無故缺席才可能視同辭職，未完成程序不要讓候補先投票。',noCall:'書面連署收件後15日內要開完。召集人不能親自召集時先依章程代理；合法連署逾期仍未開完，再請主管機關依法指定，不是理事可自行接手。',noQuorum:'有依法通知但出席不夠，不能單靠這點換理事長。若連續三次以上未成會，可向主管機關請求指定召集；另可按過半數的連署程序請開臨時會。',assembly:'五分之一以上會員（代表）可書面請求。由理事長召集；收件30日內沒開完，請主管機關依法指定，不自行另開。',guild:'商業同業公會有自己的請假計算。公假不算在連續兩次請假折一次缺席中，不可委託他人代簽出席。'}[k];
 const steps=k==='index'?[]:k==='absence'?[absence]:k==='guild'?[guild]:k==='assembly'?[assembly]:[...notes,adapt(sign),adapt(assign),who==='監事'?['召集人職務另行依法處理','監事會召集人無正當理由不召開監事會超過二個會次，由主管機關解除其召集人職務並另行改推，不是流會就當然解任。']:remove];
 return {direct:true,category:'協會會務｜卡住的會議與缺席',questionState:{focus:'cross-stalled-board'},title,summary:sum,steps,refs,stalledBoardContext:{kind:k},...(k==='index'?{choiceHeading:'目前是哪一種情形？',choices:Object.entries(labels).map(([id,label])=>({label,question:raw+'；櫃檯卡會:'+id}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=answer;else root.verifiedStalledBoardMeeting=answer;
})(typeof window==='object'?window:globalThis);

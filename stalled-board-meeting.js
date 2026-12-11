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
// High-specificity lane: three meetings actually called, or an explicit
// correction to the legally different no-call scenario. Never guess a board.
// Treat a missed mandatory session as a summons issue, not a director's
// personal absence, nor the special 15-day rule for a signed request.
function ordinaryMissedBoard(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>420||/^[^。?]{0,5}(?:換(?:一)?題|另問|新案)|合作社|公會|工會|農會|漁會|財團法人|監事會|會員(?:代表)?大會|聯席|連署|聯署|臨時(?:理事)?會|辭呈|罷免案|出席名冊|公開|群組/.test(t))return null;
 const corrected=/^(?:同一個普通協會[,，])?(?:我|再)?(?:更正|補充|剛才說錯|剛說錯)/.test(t);
 const self=/協會|社會團體/.test(t)&&/理事會/.test(t)&&/理事長/.test(t);
 const old=corrected&&prior?.knownOrdinaryMissedBoard===true?prior:null;
 if(!self&&!old)return null;
 // Mask only the explicitly disclaimed premise; keep the replacement.
 const s=t.replace(/(?:不是|並非)(?:每次|三次|兩次|3次|2次)?(?:有(?:依法)?召集|有(?:依法)?發通知|依法召集)(?:但|卻|而)?(?:出席不足|沒成會|流會)?[喔哦]?(?=[,，。；;]|而是|是|$)/g,'')
          .replace(/(?:不是|並非)(?:有|無)?(?:開成|沒開(?:成)?|沒有召集|未召集)(?=[,，。；;]|而是|是|$)/g,'')
          .replace(/(?:不是|並非)(?:三|兩|二|3|2)(?:個)?(?:會次|次|場|回)(?=[,，。；;]|而是|是|$)/g,'');
 const premise=s.replace(/可以拿沒召集會議的規定/,'');
 const noNotice=/沒(?:有)?發通知|沒(?:有)?召開|沒(?:有)?召集|不召開|未召開|未召集|漏開|沒通知|沒開(?:理事會|會|剛好)|都沒發/.test(premise);
 const legalNotice=/依法.{0,5}(?:召集|通知)|照規定.{0,5}(?:召集|通知)|通知(?:都|均)?(?:發了|依法)|每次都有(?:發)?通知|都有(?:照規定發|發)通知/.test(s);
 const noReason=/沒理由|無正當理由|沒有正當理由|無故|講不出理由/.test(s);
 const contraryReason=/有正當理由|不確定.{0,6}(?:理由|召集)|理由還沒核實/.test(s)&&!noReason;
 const failed=/流會|沒成會|不成會|未成會|人不夠|出席不足/.test(s);
 const count=s.match(/(?:剛好|只(?:有)?|漏開|連續|接連|連|是|第|^)\D{0,2}([2-9二兩三四五六七八九])(?:個)?(?:會次|回|場|次|個應召開的理事會)/)?.[1]||
  s.match(/([2-9二兩三四五六七八九])(?:個)?(?:會次|回|場|次)(?:該開|應開|都|應召開|沒有召開|沒召集)/)?.[1];
 const n=count?({'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9}[count]??Number(count)):null;
 const missed=/超過(?:兩|二|2)(?:個)?會次|逾(?:兩|二|2)(?:個)?會次/.test(s)?3:n;
 const ask=/解除|解掉|拔掉|換掉|改選|誰.{0,6}處理|多久|指定/.test(s);
 if(!ask||contraryReason)return null;
 const isFailed=legalNotice&&failed&&!noNotice&&missed>=3;
 const isMissed=(noNotice&&noReason||old?.mode==='missed'&&noNotice&&!legalNotice)&&!failed&&missed>=2;
 if(!isFailed&&!isMissed)return null;
 const freq=/多久|頻率|幾個月|定期/.test(s);
 const refList=[act(30,'未召開會議'),act(32,'指定召集'),act(43,'社會團體的理事會頻率'),rules(14,'指定召集條件')];
 let summary=isFailed?'有依法通知卻連續流會，不等於無正當理由不召集，不能只憑流會解除理事長。連續三次以上依法召集均未成會，主管機關核實後得指定一名理事召集。':
  missed===2?'剛好兩個會次還不符合人民團體法第30條的門檻；不能只因這兩次解除理事長。要無正當理由不召開超過兩個會次，才適用這條。':
  '如果所說的無正當理由不召開理事會已超過兩個會次，屬第30條：由主管機關解除理事長職務並另行改選。不是由個別會員直接解除，也不當然失去理事席次。';
 if(freq)summary+=' 一般社會團體的理事會至少每六個月開一次；章程要求更頻繁就依章程。';
 const steps=isFailed?[['把實際流會情形留存','整理每次通知及送達、簽到或有效出席人數、流會紀錄，向原立案主管機關說明。沒有依法指定，不由個別理事自行召集。']]:[['先確認會次與事由','核對章程、原應開會次、通知紀錄和有無正當理由，再請原立案主管機關查明。這不同於個別理事無故缺席或書面連署召開臨時會。']];
 if(/公開|群組/.test(t))return null;
 return {direct:true,category:'一般協會｜理事會召集',title:isFailed?'依法通知仍流會，與沒召集不同':'定期理事會沒召集：先看會次與理由',summary,steps,refs:refList,questionState:{focus:'cross-stalled-board-confirmed-failures'},stalledBoardContext:{knownAssociationBoard:true,knownOrdinaryMissedBoard:true,mode:isFailed?'failed':'missed'}};
}
// Keep actual absences separate from lack of advance notice or approved leave.
function ordinaryDirectorAbsence(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>285||/公會|工會|合作社|農會|漁會|基金會|財團法人|^(?:換|另問|新題|新案)|臨時會|連署|聯席|流會|未成會|罷免|辭呈|臨時會員|出席門檻|報表|名冊|縣府|社區/.test(t))return null;
 const correction=/^(?:我)?(?:更正|補充|其實|剛才說錯)/.test(t);
 const old=correction&&prior?.kind==='ordinary-director-absence'?prior:null;
 if(!old&&(!/協會|社會團體|(?:普通|一般)社團/.test(t)||!/理事(?!長)|監事(?!會召集人)/.test(t)))return null;
 const secondFirst=/第[一二12](?:次|場)|上次|其中一次/;
 const twice=/(?:[兩二2](?:次|場|回|個(?:會次|會議))|第一(?:次|場).{0,45}第二(?:次|場))/;
 const absent=/缺席|沒來|沒有來|不到|沒到|沒出席|未出席|沒理由|事假|病假|請假|准假|核准|正當理由/;
 const ask=/候補|遞補|補人|視同辭職|解任|決議|換掉|代簽|替.{0,10}簽到|代出席|代理出席|代投|(?:算|當).{0,7}(?:無故|辭職)/;
 if(!(old||twice.test(t)&&absent.test(t)&&ask.test(t)))return null;
 if(/(?:財務|會費|收支|決算|報備|送件|改選|通知期限)/.test(t)&&!/(?:去年|年度)?決算.{0,8}(?:沒|未|沒有)表決.{0,10}(?:通過|報)/.test(t))return null;
 const text=t.replace(/(?:不是|並非)(?:連續)?兩次無故缺席(?=[,;。]|而是|是)/g,'').replace(/(?:算|是否|會不會|當成|算成|符合)(?:為)?(?:連續)?(?:[兩二2]次)?無故缺席/g,'').replace(/(?:不是|並非)請假(?=[,;。]|而是|是)/g,'');
 const unknown=/(?:不知|不清楚|不確定|尚未確認|不知道|還沒查到).{0,12}(?:假|理由|原因)|有沒有正當理由/.test(text);
 const excused=/(?:有|具|確實有)正當理由|(?:依法|合規)?核准的請假|(?:批准|核准|准了|准給|准)(?:了|過)?(?:病假|事假|公假|假)|(?:病假|事假|公假|請假).{0,5}(?:准了|核准|獲准)/.test(text)&&!/(?:不|沒|未)(?:核准|准假)|否認.{0,4}正當理由/.test(text);
 const affirmative=/(?:連續|接連|連著)?(?:[兩二2](?:次|場|回)|兩個會次).{0,16}(?:無故(?:缺席|沒來|不到|沒到)|毫無理由不到|沒理由|沒有理由|都無正當理由)|無故連(?:[兩二2])次|連續無故(?:[兩二2])次|(?:兩次|兩場|兩個會次).{0,12}(?:都沒|均無)(?:理由|正當理由)/.test(text)&&!/(?:不算|不是|並非)(?:連續)?(?:[兩二2]次)?無故/.test(text);
 if(old&&!secondFirst.test(text)&&!twice.test(text))return null;
 const status=unknown?'unknown':excused?'excused':affirmative?'unexcused':'unknown';
 const monitor=!!(old?.monitor||/監事/.test(t)&&!/理事/.test(t)),who=monitor?'監事':'理事',meeting=who+'會';
 const noProxy=who+'須親自出席'+meeting+'，不能請他人代為出席、代簽或代投。';
 const summary=status==='excused'?'有一次確有正當理由，就不算連續兩次無故缺席，不得據此視同辭職；沒有缺額，候補不能直接接任或先投票。':status==='unexcused'?'如果兩次都確定是連續且無正當理由的缺席，依法視同辭職，但須先由'+meeting+'決議通過後解任，缺額才由候補'+who+'依次遞補；候補不能提前投票。':'現在不能直接認定視同辭職或讓候補投票。沒請假不等於無故缺席，先確認兩個會次是否連續、是否依法通知，以及各次有沒有正當理由。若確認連續兩次無故缺席，須先由'+meeting+'決議通過後解任，才依序遞補。';
 const steps=[['出席與遞補分開',noProxy],['按順序辦理','留存會議通知、簽到與缺席原因。依法解任並遞補後，如選任職員簡歷冊或負責人名冊有異動，於30日內報主管機關核備。']];
 const refs=[act(31,'親自出席與兩次無故缺席'),rules(9,'決議解任後才依序遞補'),act(54,'選任職員簡歷冊異動')];
 if(/決算.{0,8}(?:沒|未|沒有)表決.{0,10}(?:通過|報)/.test(t)){
  steps.push(['尚未表決的決算','照實記載未表決，不可寫成通過；將尚未完成的決算提有權的會員（代表）大會議決。']);
  refs.push(ref('社會團體財務處理辦法第11條：決算報告程序','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=11'));
 }
 return {direct:true,category:'一般協會｜理監事缺席',title:'理監事沒有出席：先認定事由，再決議與遞補',summary,steps,refs,questionState:{focus:'ordinary-director-absence'},stalledBoardContext:{kind:'ordinary-director-absence',monitor,status}};
}
function confirmedFailures(q,previous){
 const absence=ordinaryDirectorAbsence(q,previous);if(absence)return absence;
 const oral=ordinaryMissedBoard(q,previous); if(oral)return oral;
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'')
  .replace(/(?:不是|並非)(?:普通|一般)?合作社(?:，|,|。|；|;|$)/g,'');
 const continuation=previous?.knownAssociationBoard===true&&/^(?:我)?(?:更正|補充|其實)/.test(t);
 if((!/協會|社會團體/.test(t)||!/理事會|理事.{0,5}(?:來|到)/.test(t))&&!continuation||/合作社|公會|工會|農會|漁會|監事會|聯席|臨時會員大會|請辭|辭呈|投票結果/.test(t))return null;
 const proposed=/是否|可不可以|還能|能不能|能請|可否/.test(t);
 const three=/(?:三|3)(?:個)?(?:次|回|會次)|第三次/.test(t);
 const failed=/流會|流掉|不成會|沒成會|未成會|出席不足|出席(?:門檻)?不足|未達出席|出席.{0,4}(?:未|不|沒)(?:過|達)半|沒過半|不夠一半|湊不(?:到|出).{0,4}過半|九個才到四個|9到4/.test(t);
 const called=/依法.{0,4}(?:召集|通知)|有(?:合法|發|寄|開會)?(?:通知|召集)|有叫.{0,6}理事來|通知.{0,5}(?:都|照常|合法)?(?:發|寄|出)|都通知了|都發通知/.test(t);
 const neverCalled=/(?:無正當理由|無故).{0,10}(?:沒有|未|不|沒)(?:真正|完全)?(?:召集|召開|開會)|(?:沒有|沒|不).{0,5}(?:召集|召開).{0,10}(?:無正當理由|無故)/.test(t);
 const callOver=/超過(?:兩|二|2)(?:個)?會次|逾(?:兩|二|2)(?:個)?會次/.test(t);
 const actualCorrection=/^(?:我)?(?:更正|其實|補充)/.test(t)&&/不是.{0,7}(?:出席不足|流會|湊不出)/.test(t);
 const directNoCall=neverCalled&&callOver&&(!called||actualCorrection)&&!/是否(?:構成|屬於)?無故|等於無故|算無故/.test(t);
 const repeatedFailure=three&&failed&&(!neverCalled||called)&&!actualCorrection&&(called||proposed||/解除|撤掉|無故/.test(t));
 if(!directNoCall&&!repeatedFailure)return null;
 const steps=[
  ['三次未成會的處理','若連續三次以上依法召集，卻都未能成會，保存通知及出席、流會紀錄，可呈請主管機關依人民團體法第32條及會務輔導辦法第14條，核實後指定一位理事召集；不是逕由任何理事自己開，也不必把理事長先撤掉。'],
  ['逾兩會次無故不召開是另一規定','依人民團體法第30條，理事長無正當理由不召開理事會超過兩個會次，由主管機關解除理事長職務並另行改選。解除理事長職務不等於自動解除理事席次。'],
  ['先確認各次的有效出席','理事會出席須過半，而且理事須親自出席，不得代簽、委託出席或代投。未達門檻就不能作成該案決議。']
 ];
 if(/公開|貼群組|貼到群組|群組證明/.test(t))steps.push(['佐證交有權審核的人，不貼整冊','留存原通知與紀錄；依法提供主管機關必要部分。群組如要說明，可用不含姓名、電話和簽名的出席總數，不能只為證明流會而公開整份具名名冊。']);
 return {direct:true,title:directNoCall?'逾兩會次無故不召集，交主管機關處理':'有依法通知卻三次流會，不等於無故不召集',category:'一般協會｜理事會是否成會',summary:directNoCall?'照您更正的情況，如果確實無正當理由、也已超過兩個會次，屬第30條的召集人職務處理，不是三次都有通知卻沒成會。':'依法通知、出席沒過半而流會，不等於理事長無正當理由沒開會。連三次以上未能成會，可報請主管機關依法指定一位理事召集；不能用委託補出席。',steps,refs:[...refs.filter(x=>/第(30|31|32|14)條|不等於無故/.test(x.title)),act(29,'理監事出席門檻'),...(/公開|群組/.test(t)?[ref('個人資料保護法第5與20條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021')]:[])],questionState:{focus:'cross-stalled-board-confirmed-failures'},stalledBoardContext:{knownAssociationBoard:true,kind:directNoCall?'noCall':'noQuorum'}};
}
// Only ordinary associations' own supervisor sessions. Attendance and the
// number of failed summons are different facts; never change the appointee.
// Separate three genuinely failed sessions, an overdue signed request,
 // and two uncalled sessions. They do not share a remedy.
function explicitMonitorNotHeld(q,prior){
 const s=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>570||/^(?:另問|換題|換一題|新題|換個問題)/.test(s))return null;
 const t=s.replace(/(?:不是|並非|不問)(?:在問|要問)?(?:會員(?:代表)?大會|理事會)(?=[,，。;；]|而是)/g,'');
 const carry=prior?.knownAssociationMonitorFailure===true&&/^(?:我)?(?:更正|再更正|補充|同一)/.test(t);
 if(!/監事會|監事(?:過半|連署)/.test(t)||!(/協會|一般社會團體/.test(t)||carry)||/合作社|同業公會|工會|會員(?:代表)?大會|聯席|罷免/.test(t))return null;
 const source=[act(30,'無正當理由不召開'),act(32,'指定召集'),rules(13,'臨時監事會書面連署'),rules(14,'指定召集條件')];
 const context={knownAssociationMonitorFailure:true,called:false};
 const mk=(title,summary,steps)=>({direct:true,category:'一般協會｜監事會召集',title,summary,steps,refs:source,questionState:{focus:'cross-stalled-monitor-remedies'},stalledBoardContext:context});
 const proof=['保留書面和收件憑據','將過半數監事的書面連署、雙掛號及實際送達回執、章程與是否開完的紀錄，送原立案主管機關核對。召集人不能親自召集時，按章程由代理人在同一 15 日期限內開完。'];
 const clauses=t.split(/[，,。；;！？?]/);
 const boardFail=clauses.some(c=>/理事會/.test(c)&&/(?:三|3)(?:次|回|場)/.test(c)&&/合法召集|依法召集/.test(c)&&/流會|未成會/.test(c));
 const monitorMissed=/監事會/.test(t)&&/無正當理由|無故/.test(t)&&/(?:已|仍|無正當理由)超過(?:兩|二|2)(?:個)?會次/.test(t)&&/沒(?:叫|有召集|召開)|不召開|未召開|完全沒開/.test(t);
 if(boardFail&&monitorMissed)return mk('理事會流會與監事會無故未召集，分開處理','理事會連續三次合法召集仍流會：主管機關核實後得指定一名理事召集，不能僅因流會解除理事長。監事會無正當理由不召開超過二個會次：由主管機關解除監事會召集人職務，再另行改推；不是會員自行解除。',[['分別保留紀錄','留原應召開會次及通知、送達和流會紀錄。指定一次是處理成會，與解除召集人不同，也不表示監事席次自動消失。']]);
 if(/(?:只有|剛好|僅有)(?:兩|二|2)(?:個)?(?:次|會次)/.test(t)&&/無故|無正當理由/.test(t)&&/沒召開|沒有召開|未召開|沒召集/.test(t)&&/解除|換掉/.test(t)){
  return mk('只有兩次未召集，尚未達解除門檻','即使無正當理由，只有兩次應開未開，還不符合第30條「超過二個會次」的解除門檻；不能只因這兩次解除監事會召集人。',[['不要把未召集記成流會','分別保留章程應開會次、通知與實際經過。連續三次依法召集仍未成會，或有效連署後逾期未開完，是另一個請主管機關指定召集的程序。']]);
 }
 const full=/(?:過半數(?:的)?監事|監事過半(?:數)?|多數監事)/.test(t)&&/書面|連署|聯署/.test(t)&&/連署|聯署/.test(t)&&!/(?:沒有|尚未|不確定).{0,6}(?:過半|連署)|未達過半/.test(t);
 const actual=/(?:召集人|對方).{0,9}(?:收到了|收到|簽收)|已(?:經)?(?:收到|送達|簽收)|收件後/.test(t)&&!/(?:還沒|未確認|不確定).{0,8}(?:收到|送達|簽收)/.test(t);
 const late=/(?:第|過了|超過|已到)(?:十[六七八九]|二十|1[6-9]|[2-9][0-9])(?:天|日)|逾期|超過(?:十五|15)(?:天|日)/.test(t);
 const notFinished=/沒(?:有)?開完|還沒開完|仍(?:未|沒)開完|還(?:沒有|沒)召開|仍未召開/.test(t);
 if(full&&actual&&late&&notFinished){
  return mk('監事連署逾期未開完，請主管機關確認指定','過半監事的有效書面連署由召集人收件後 15 日內要開完。現在已是第十六天或更晚仍未開完，可請主管機關核實並依法指定一名監事召集；不能由監事們自行指定開會。',[proof,['指定不等於解除','這是第32條與辦法第14條的指定召集，不自行把召集人解任或把監事席次當缺額。']]);
 }
 if(full&&!actual&&/不確定|還沒|未確認|不知道/.test(t)&&/收到|送達|簽收/.test(t)){
  return mk('先確認召集人是否收到連署','15 日從監事會召集人實際收到合法書面連署起算，不從交寄日推算。現在只需先確認實收日期；未確認前不能說已逾期，也不能自己召集。',[proof]);
 }
 return null;
}

function confirmedMonitorFailures(q,prior){
 const remedy=explicitMonitorNotHeld(q,prior); if(remedy)return remedy;
 const raw=String(q??'').normalize('NFKC').replace(/兩個人/g,'兩人').replace(/\s/g,'');
 if(!raw||raw.length>360)return null;
 const t=raw.replace(/(?:不是|並非|不問)(?:在問|要問|開)?(?:會員代表大會|會員大會|理事會|一般協會以外的合作社)(?=[,;、。!?]|$|也不是|而是)/g,'');
 const same=prior?.knownAssociationMonitorFailure===true&&!/新案|換題|另問|另一協會|另一團體/.test(t)&&/^(?:同一|還是同一|我更正|其實|更正|再更正|補充)/.test(t);
 if(/合作社|同業公會|公會|工會|農會|漁會|法人商業|管委會|理事會|會員(?:代表)?大會|聯席|請辭|辭呈|停權|罷免|表決票/.test(t) || !same&&(!/協會|一般社會團體/.test(t)||!/監事會|監事(?:們)?(?:自己|各自)?開會/.test(t)))return null;
 const premise=t.split(/[?？]/)[0].replace(/(?:不是|並非)(?:真的|完全)?(?:無故)?(?:完全)?(?:沒(?:有)?召集|未召集|沒通知)(?:[,;。]|而是|是)/g,'');
 const mandatoryMissed=/超過(?:兩|二|2)(?:個)?會次|(?:連續|連|整整)(?:三|3)(?:個)?(?:會次|場|次)|(?:三|3)(?:個)?(?:會次|場|次)都/.test(premise);
 const noCall=/沒有召集|完全沒召集|沒召集|不召集|未召集|沒發通知|從未召集|都沒通知|沒召開/.test(premise);
 const cause=/無故|無正當理由|沒有正當理由|沒有原因|沒有理由/.test(premise);
 const knownCalled=/都有.{0,8}通知|依(?:法|規定).{0,5}(?:通知|召集)|發了通知|有通知但/.test(premise);
 const asksRole=/解除|改推|換掉|失去|席次|資格|可不可以換/.test(t);
 if(mandatoryMissed&&noCall&&cause&&!knownCalled&&asksRole&&/召集人|常務監事/.test(premise)&&!/連署|聯署|代理|罷免|不是無故|理由未明|不確定|尚不知|可能|只聽說|到底有沒有/.test(premise)){
  return {direct:true,title:'監事會無正當理由未召集：先核對會次',category:'一般協會｜監事會召集',summary:'若無正當理由不召開監事會超過兩個會次，依人民團體法第30條由主管機關解除監事會召集人職務，再依法改推。不是會員自行解除，也不會因此自動失去原本的監事席次。',steps:[
   ['保留實際會次與事由','對照章程、原應開的會次及是否曾發通知，將必要紀錄送原立案主管機關核實。依法召集但人數不足是不同情況，不能只憑流會解除召集人。'],
   ['監事會定期召開','一般社會團體的監事會每六個月至少一次；章程規定更頻繁就從其規定。理事會不能抵算監事會。']
  ],refs:[act(30,'解除召集人職務'),act(32,'指定監事召集'),act(43,'監事會召開頻率')],questionState:{focus:'cross-stalled-monitor-confirmed'},stalledBoardContext:{knownAssociationMonitorFailure:true,cycle:3,called:false}};
 }
 // Questions about truly not calling a meeting must not go to a generic
 // recall answer when a valid reason is stated or remains unconfirmed.
 const missedOnlyTwo=/(?:連續|連|剛好|只有)(?:兩|二|2)(?:個)?(?:會次|場|次)/.test(premise);
 const affirmedReason=/(?:因|確實|有說明)有正當理由/.test(premise)&&!cause;
 if(asksRole&&!knownCalled&&noCall&&/召集人|常務監事/.test(premise)&&
    (affirmedReason&&mandatoryMissed||missedOnlyTwo&&cause)&&!/不確定|聽說|連署|聯署|代理|罷免/.test(premise)){
  const summary=affirmedReason?'若確實有正當理由，就不能單憑未召集超過兩個會次依人民團體法第30條解除召集人。':'若只是兩個會次，還不到人民團體法第30條「超過二個會次」的門檻，不能只因這兩次依該條解除召集人。';
  return {direct:true,title:'監事會未召集：先查理由與會次',category:'一般協會｜監事會召集',summary,steps:[['保留通知及原因','把實際會次、已知原因和章程送原立案主管機關核對，不宜自行解除職務；若依法召集卻連續三次未成會，指定監事召集是另一個程序。']],refs:[act(30,'解除召集人職務'),act(32,'指定監事召集'),rules(14,'指定召集條件')],questionState:{focus:'cross-stalled-monitor-confirmed'},stalledBoardContext:{knownAssociationMonitorFailure:true,called:false,cycle:affirmedReason?3:2}};
 }
 const countWords='[0-9一二三四五六七八九十兩倆]{1,2}',asN=x=>/^\d+$/.test(x)?+x:({一:1,二:2,兩:2,倆:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10}[x]??null);
 const find=ps=>{for(const p of ps){const m=t.match(new RegExp(p));if(m){const k=asN(m[1]);if(k!==null)return k;}}return null;};
 const nt='('+countWords+')',u='(?:名|個(?:人)?|位|人)';
 const failed=/流會|未成會|不成會|沒成(?:會)?|沒開成|未能成會|開不成|開不了|開不開得成|出席不足|人數不夠|人太少|不夠人|沒湊夠|叫了.{0,8}都沒開/.test(t);
 const cycle=find(['(?:只是|只)?(?:連續|連著|一連|連)(?:召集|叫了)?'+nt+'(?:個)?(?:次|回|會次)','(?:叫了|召集了|第)'+nt+'(?:個)?(?:次|回|會次)',nt+'(?:次|回|會次)(?:依法|合法|都|均|全|仍).{0,22}(?:流會|未成會|開不成|沒成)'])??(same?prior.cycle:null);
 const asks=/指定|請機關|請縣府|呈報|提報|紀錄|照實|三次|3次|三回/.test(t);
 if(!asks||(!(failed&&cycle!==null)&&!same))return null;
 if(/去開其餘|一場臨時.*逾期|書面連署.*多久|拒絕通知.*解除職務/.test(t))return null;
 const unknownCall=/沒說是否|沒有說是否|不確定.{0,7}(?:依法|法定|召集|通知)|尚不知.{0,5}(?:召集|通知)|不清楚.{0,7}(?:依法|通知|召集)/.test(t);
 const legal=!unknownCall&&/(?:依法|依規定).{0,3}(?:召集|通知)|合法.{0,4}(?:召集|通知)|(?:通知|召集).{0,5}(?:都|均)?依法|(?:都有|每次都)提前(?:依法)?(?:七|7)天/.test(t);
 const noEvidence=/不是依法|沒有依法召集|沒按章程通知|沒有發通知|從未召集/.test(t);
 const called=unknownCall?null:noEvidence?false:legal?true:same?prior.called:null;
 const total=find(['(?:全體|在任|共|共有|總共|法定應出席|應出席)(?:監事)?(?:共|有|是|仍|為)?'+nt+u,nt+u+'(?:監事)?(?:都在任|在任|應出席|應到|有權出席)','監事(?:仍|共|有|共計)?'+nt+u+'(?:應出席|在任|(?=[,;。]))'])??(same?prior.total:null);
 const here=find(['(?:每次|每回|每場)?(?:只有|只來|實到|到場|親自到)(?:了)?'+nt+u+'(?:親到|到場|出席|來|到)?',nt+u+'(?:本人|親自|實際)?(?:親到|到場|出席)(?=[,;。!?.]|$)'])??(same?prior.here:null);
 const sane=total!==null&&total>0&&here!==null&&here<=total;
 const min=sane?Math.floor(total/2)+1:null, short=sane&&here<min;
 const count=sane?'應出席監事 '+total+' 人，至少 '+min+' 位本人出席；實到 '+here+' 位，'+(short?'未達成會門檻，不能決議。':'出席達門檻；若依法召集且具資格，不能當成出席不足的流會。'):'監事會須由應出席監事過半數親自出席，不能以委託補人數。';
 let summary=count+' ';
 if(sane&&!short)summary+='先校對實際出席及各次紀錄，不認定已達連續三次未成會。';
 else if(cycle!==null&&cycle<3)summary+='連續 '+cycle+' 次不足三次，不能僅依「連續三次未成會」指定召集。';
 else if(called===false)summary+='若未依法召集，不把這些會次直接當作三次依法召集而未成會。';
 else if(cycle!==null&&cycle>=3&&called===true)summary+='可把連續 '+cycle+' 次依法召集卻未成會的事實送原主管機關；機關核實後得指定一名監事召集，不是指定理事，也不是一定會指定。';
 else summary+='若三次都是依法召集且確實未成會，原主管機關核實後，得指定一名監事召集；不是一定指定。先確認各次是否合法發通知及實際出席，不用提供個人證號。';
 const steps=[
  ['先保留佐證，不把流會寫成已決議','保存各次通知與送達證明、有效出席或簽到資料及未成會紀錄，並向原立案主管機關說明。只把依法查核需要的資料交主管機關；不要把具名簽到或聯絡資料貼公開群組。'],
  ['指定是個案召集，不是解任','這是會務輔導辦法第14條的程序；依法召集卻人數不足，不等於原召集人無正當理由不召集，也不能由個別監事自行召集。另一種合法連署後逾15日仍未開完，應按不同條件查核。']
 ];
 return {direct:true,title:'監事會未成會：先核實，再按本會指定召集',category:'一般協會｜監事會流會與指定召集',summary,steps,refs:[act(29,'過半數出席'),act(31,'親自出席'),act(32,'指定召集'),rules(12,'會議紀錄'),rules(13,'另有書面連署程序'),rules(14,'指定召集條件'),rules(16,'未達成會門檻')],questionState:{focus:'cross-stalled-monitor-confirmed'},stalledBoardContext:{knownAssociationMonitorFailure:true,cycle,called,total,here}};
}
if(typeof module==='object'&&module.exports){module.exports=answer;module.exports.confirmedFailures=confirmedFailures;module.exports.confirmedMonitorFailures=confirmedMonitorFailures;}else {root.verifiedStalledBoardMeeting=answer;root.verifiedConfirmedStalledBoard=confirmedFailures;root.verifiedConfirmedStalledMonitor=confirmedMonitorFailures;}
})(typeof window==='object'?window:globalThis);

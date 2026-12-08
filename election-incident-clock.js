(function(root){
'use strict';
const make=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const a=n=>make('人民團體選舉罷免辦法','D0050093',n),c=n=>make('合作社選舉罷免辦法','D0050022',n);
// Candidate fees are a different question from an objection after ballots are issued.
function associationElectionFee(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>320)return null;
 const t=raw.replace(/(?:不是|並非)(?:普通|一般)?(?:合作社|協會|社會團體|商業同業公會|職業公會)(?=[，,。；;、]|$)/g,'');
 if(!/協會|社會團體|人民團體/.test(t)||/合作社|公會|工會|農會|漁會|管委會|村長|里長|公職|議員|股東|選舉結果.{0,8}(?:異議|撤銷)/.test(t))return null;
 if(!/改選|選任|選舉|選(?:理事|監事|理監事)|參選|候選|選務|印選票/.test(t))return null;
 const unpaid=/不繳|沒交|不交|沒繳|不給錢|不付/;
 const donations=/自願捐|自由捐|不捐也(?:能|可)|捐不捐都/;
 const budget=/只問.{0,8}預算|用(?:既有|原有|已通過的)預算|既有選務預算/;
 const fee=/報名費|參選費|登記費|保證金|選舉經費|選務費|押金|收.{0,6}當報名費/;
 if(!(fee.test(t)||donations.test(t)&&/選務|選舉|參選/.test(t))||/(?:不問|不談|不是在問|不是問|不涉及)(?:選舉|參選|改選|報名費|登記費|收費|費用)/.test(t))return null;
 const deny=t.replace(/(?:不是|並非|不會|沒有)(?:不繳|不交|沒繳)(?:就)?(?:不能|不准|不給)(?:參選|投票|領票|登記)/g,'');
 const barrier=unpaid.test(deny)&&/(?:不給|不能|不准|不得|不讓|不列|排除).{0,6}(?:參選|投票|登記|領票|名單)/.test(deny)||/(?:交|繳).{0,18}(?:才(?:能|可|准)|方可).{0,6}(?:登記|參選|領票|投票)|(?:落選|得票不足|沒當選).{0,13}(?:充作|算|作為|轉成)捐款/.test(deny);
 const mode=barrier?'required':budget.test(t)?'budget':donations.test(t)?'voluntary':'clarify';
 const title={required:'不要把繳費當成參選、登記或投票門檻',voluntary:'自願捐款不等於選舉報名費',budget:'選務支出先看既有預算',clarify:'先分清選舉報名費是不是參選或投票條件'}[mode];
 const summary={required:'先不要執行這個條件。依法本來具資格的會員，不應因沒繳報名費或保證金就被擋在選舉之外。',voluntary:'不捐也能依原規則參選、投票，才是真的自願。要收受或入帳仍須核對適用規則，不能拿捐款當登記或領票條件。',budget:'先用依法通過且可支應選務的預算，按實際印票、場租等用途留憑證；不用先假定向會員加收報名費。',clarify:'如果不繳就不能登記、參選或投票，先不要這樣辦。若只是要支付選票或場地費，先查已通過的預算；真正自願捐款另外處理。'}[mode];
 const steps=[
 ['參考名單不是法定資格','依人民團體法第16條，先保障會員依法參與。採候選人參考名單的選票，選罷辦法第6條有留空白欄供選舉人填寫的規定。內政部就理監事候選保證金個案提醒平等參與，也不宜把落選或票數不足的保證金改列捐款。'],
 ['把費用、經費來源及既有收款分開','選務預算、真正自願捐款與強制收費不同；先查章程、已通過的預算和支用範圍，保留憑證。若已公告把繳費當資格或已收款，先暫停限制，保存通知及收款紀錄，向原立案主管機關與會務核對如何更正及處理款項，不自行把款改列捐款。']
 ];
 const choices=[
 ['不繳就不能參選或投票','一般協會理監事改選，這筆是選舉報名費，不繳費就不能登記參選或投票，該怎麼辦？'],
 ['不捐也能參選與投票','一般協會理監事改選，想收自願選務捐款，不捐也能參選及投票，怎麼處理？'],
 ['只問既有選務預算','一般協會理監事改選，只問既有選務預算怎麼付印選票費，不是要向會員收報名費。']
 ].map(([label,question])=>({label,question}));
 return {direct:true,guarded:true,category:'社會團體選務｜費用、捐款與資格',title,summary,steps,refs:[make('人民團體法','D0050091',16),make('人民團體法','D0050091',34),a(6),{title:'內政部台內團字第1050018552號：理監事選舉保證金',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256720'}],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'},...(mode==='clarify'?{choiceHeading:'這筆費用會影響什麼？',choices}:{})};
}
// A question about an already announced result is not a question about
// how to hold an election. Keep the Article 37 directions separate by attendance.
function ordinaryCoopResult(raw,last){
 const marker=raw.match(/^櫃檯確認合作社選舉在場:(yes|no|unknown)$/)?.[1];
 const fresh=/^(?:另問|我換問|換一?(?:個)?(?:新)?題|換個問題|新題|新案)/.test(raw);
 const t=(marker?last?.question:raw);
 if(!t||marker&&last?.issue!=='coop-result')return null;
 const s=t.replace(/(?:不是|而非|並非)(?:剛才的|一般|普通)?(?:協會|社會團體)(?=$|[，,、。；;]|是)/g,'');
 const scope=s.replace(/(?:也)?(?:不是(?:要|想)?|不(?:是)?問|不談|只是不涉及)(?:重開大會|決議方法(?:違法)?|召集程序(?:違法)?|(?:普通議案(?:的)?|一般)?決議(?:方法違法)?)(?=[，,、。；;]|$)/g,'')
   .replace(/(?:不是|並非|不問)(?:在問|想問|要問)?(?:理事|監事)?(?:選舉|改選)(?:結果|異議)?(?=[，,、。；;]|$)/g,'');

 const continuation=!fresh&&last?.issue==='coop-result'&&/^(?:更正|補充|其實|不是|那|我[有没沒未不]|原來)/.test(s);
 if(!/合作社/.test(s)&&!continuation||/信用合作社|信合社|農會|漁會|公會|工會|罷免|電子投票|通訊投票|線上選舉|通訊選舉|財務決算|補助|修章|股金/.test(scope)||/協會|社會團體/.test(s))return null;
 const followsMail=!fresh&&last?.issue==='coop-result'&&last.attendance==='no'&&/^同一(?:個)?合作社/.test(s)&&/郵戳|郵寄/.test(s);
 const election=/選舉|改選|選(?:出)?(?:理事|監事|理監事|社員代表)|開票|開出票|唱票|選票唱|投票/.test(scope)||followsMail;
 const result=/選舉結果|開票結果|改選結果|宣布(?:了|的)?(?:選舉|改選)?結果|公布(?:了|的)?(?:選舉|改選)?結果|(?:已|剛|當場)?(?:公布|宣布)(?:了)?(?:理事|監事|當選)(?:名單|選舉結果)|(?:選完|開完票|開出票|唱完).{0,12}(?:名單|當選|結果)|唸完誰選上|念完誰選上|(?:主席|現場).{0,10}(?:唸|念|宣布|公布).{0,10}(?:當選|誰選上|結果)|選舉.{0,14}有異議|(?:理監事|理事|監事)選舉.{0,25}(?:有出席|沒有出席|當天有到).{0,20}(?:等|兩週|再寫|反映)/.test(scope);
 const issue=/異議|抗議|不服|有(?:問題|意見)|算錯|不認同|名單.{0,4}(?:不對|不認)|反映|提出|寄哪|寄給|寄.{0,5}信|寫給誰|郵戳|等.{0,12}再|幾(?:天|日)/.test(s);
 // Mailing a challenge after a meeting is not voting by mail.
 const postMeetingResult=/(?:會後|散會(?:後)?|會議(?:結束|散了)後|(?:沒去|沒出席).{0,15}後來).{0,28}(?:看到|知道|聽到|聽說|才看|收到|宣布|公布|公告).{0,16}(?:結果|選出|當選|誰選上|理事.{0,5}(?:出來|選上))/.test(s);
 const directMailChallenge=/(?:郵戳|書面|異議|抗議|不服|提出|寄.{0,8}(?:信|反映)|(?:提出|意見|反映).{0,10}(?:郵寄|寄))/;
 // A resident may say they had voting rights but missed the meeting, and ask
 // about the mailed challenge without repeating "announced election result".
 const mailCase=/郵戳|去郵局寄|郵寄/.test(s)&&/異議|逾期|期限|在三天內|收到/.test(s)&&/會後|散會|開完會後/.test(s)&&/沒去|沒到|沒出席|未出席/.test(s)
    &&(/選舉|改選/.test(s)||followsMail)&&/主管機關|管這個社的機關/.test(s)
    &&!/是甚麼|不是郵戳|郵戳不明|選舉資格.{0,8}有爭議|想(?:補投|寄選票)|寄(?:紙本)?選票/.test(s);
 const isOutcome=result||mailCase||postMeetingResult&&directMailChallenge.test(s)&&!/要怎(?:麼|樣)投|怎麼寄選票|補投|還能投票|能不能投票|寄票投/.test(s);
 const meetingProcedure=/(?:召集程序|決議方法).{0,10}(?:不合法|違反|違法|有瑕疵|不符|有問題)|也(?:想|要)爭.{0,7}(?:召集程序|決議方法)/.test(scope);
 const distinct=election&&isOutcome&&issue&&meetingProcedure&&/分別|兩件|各自|各問|也想|另外|另有|各向|各幾|也涉嫌|也要|決議.{0,15}也/.test(s);
 const generalOnly=!election&&meetingProcedure&&/合作社/.test(s)&&/多久|幾(?:日|天|個月)|從.{0,8}算|書面|主管機關/.test(s);
 if(!(election&&isOutcome&&issue)&&!generalOnly&&!((marker||continuation)&&/在場|出席|有去|沒去|沒到|到場|拆.{0,5}票封|包好的選票/.test(s)))return null;

 if(/(?:尚未|還沒|還未)(?:開票|宣布|公布)|未宣布|未公布/.test(s))return null;
 // Differentiate a person's assertion from an option quoted in their question.
 const notStated=/(?:還沒|沒有|沒|尚未)(?:先)?(?:說|提|交代).{0,7}(?:有沒有|是否|有無)(?:親自)?(?:出席|到場|去)|(?:不知道|不清楚|不確定).{0,5}(?:有沒有|是否|有無)(?:親自)?(?:出席|到場|去)/;
 // Normalize a complete, first-person contrast, not a loose negative word.
 const attendanceText=s.replace(
  /(?:^|[，,、。；;：:])(?:我|本人)?(?:不是|並非)(?:沒(?:有)?|未曾?|不曾)(?:親自)?(?:出席|到場|參加|去|到|在場)[，,、]?(?:而)?是(?:我|本人)?(?:確實|其實|真的)?(?:有(?:親自)?(?:出席|到場|參加|去|到|在場|在現場)|親自(?:出席|到場)|在場|在現場)(?=$|[，,、。；;：:！？!?]|但|只是|卻)/g,
  '，我有到場，').replace(
  /(?:^|[，,、。；;：:])(?:我|本人)?(?:不是|並非)(?:有(?:親自)?)?(?:出席|到場|參加|在場|在現場|有到)[，,、]?(?:而)?是(?:我|本人)?(?:確實|其實|真的)?(?:沒有|沒|未曾?|不曾)(?:親自)?(?:出席|到場|參加|去|到|在場)(?=$|[，,、。；;：:！？!?]|但|只是|卻)/g,
  '，我沒有出席，');
 const facts=attendanceText.replace(/(?:不能把我當|不是說我|別記成我|不能當成我)(?:沒有|未曾?|沒)(?:親自)?(?:出席|到場|去|參加)/g,'').replace(/(?:未|沒|沒有)出席(?:者|人員|的人)?的?(?:會後)?(?:三|3)(?:天|日)(?:程序|規定|期限)?/g,'')
  .replace(/(?:能不能|可不可以|能否|是否|可以|還能|想)(?:改)?(?:套用|照|比照|用)?(?:未|沒|沒有)出席(?:者|的人|人員)/g,'')
  .replace(/(?:不是|並非)(?:當場|本人)?(?:真有|有|親自)?(?:出席|到場|到|去)(?:的(?:選舉人|社員|那一方|人員))?(?=[，,；;。]|$)/g,'')
  .replace(/(?:沒有|沒|未)(?:另外|另外去|去)?(?:投票|領票|圈選)/g,'');
 const absent=/(?:沒有|沒|未|不曾|未曾)(?:親自|有權)?(?:出席|到場|參加|去|到(?=[，,。；;、!！？?「]|$|普通合作社|一般合作社|那場|現場))|不在場/;
 const present=/(?:有(?:親自)?(?:出席|參加|到場|來|去|到)|在現場|在場|親自(?:出席|到場))/;
 const statedNo=/(?:我|本人).{0,8}(?:根本|實際|真的|確實|其實|沒有|沒|未|不曾|未曾|不在場)/.test(facts)&&absent.test(facts) && /(?:我|本人|那天).{0,9}(?:沒有|沒|未|不曾|未曾)(?:親自)?(?:出席|到場|參加|去|到)|本人不在場/.test(facts) || /我是沒(?:有)?去(?:現場|會場)|我是未出席|我缺席/.test(facts);
 const statedYes=/(?:我|本人)(?:當天|當時|那天|其實|確實|實際|也|是|已經|已|真的|剛才){0,4}(?:有(?:親自)?(?:出席|參加|到場|去|到)|親自(?:出席|到場)|出席|到場|坐在現場|在現場|在場)(?!底)/.test(facts.replace(/(?:沒有|沒|未)(?:親自)?(?:出席|到場|參加|去|到)/g,''));
 const both=statedYes&&/(?:如果|若|假如)是?(?:另(?:一|位))?(?:沒有|未|沒)出席的(?:社員|選舉人|被選舉人|人)(?:要|怎麼|應|何時|多久|在幾天)/.test(facts)||/(?:(?:有出席|出席者|在場|有到).{0,28}(?:另一(?:個|位)|另有|也有).{0,15}(?:沒出席|未出席|沒到|缺席)|(?:沒到|缺席|未出席).{0,25}(?:另一(?:個|位)|另有|也有).{0,12}(?:出席|在場|有到))/.test(facts);
 const mode=marker||(notStated.test(s)?'unknown':both?'both':statedYes&&!statedNo?'yes':statedNo&&!statedYes?'no':statedYes&&statedNo?'unknown':absent.test(facts)?'no':present.test(facts)?'yes':continuation?last.attendance||'unknown':'unknown');
 const attendee='出席的選舉人或被選舉人，對主席當場宣布的選舉結果有異議，應當場向會議主席提出。不能等到散會後再提，也不能改用未出席者的三日程序。';
 const absentee='未出席的選舉人或被選舉人，應在會議後三日內，以書面向原主管機關提出；郵寄以郵戳為準，不是等收到公告或向合作社口頭反映。';
 const procedural=make('合作社法','D0050112','49-1');
 if(generalOnly){
  return {direct:true,guarded:true,category:'普通合作社｜社員大會程序',title:'大會程序撤銷不套選舉三日',summary:'普通合作社社員大會的召集程序或決議方法若違反法令或章程，社員可於決議後一個月內，以書面向該管主管機關請求撤銷。'+(mode==='no'?'你沒有出席，不受當場異議限制；仍須說明程序違法或違章程的理由。':'有出席卻未當場提出程序異議者，不得依這一條請求。'),steps:[['先保留實際程序紀錄','留會議通知、議程、實際出席與決議、適用章程及相關證明。選舉結果異議另走不同規定。']],refs:[procedural],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'coop-assembly-procedure-not-election'}};
 }
 const yesNo=mode==='yes'&&/(?:但|卻|事後|散會|當時).{0,8}(?:沒(?:有)?|未)(?:在)?當場(?:向主席|向會議主席|找主席|跟主席)?(?:說|提|表示|講|反映|異議)|(?:沒(?:有)?|未)(?:在)?當場(?:向主席|向會議主席|找主席|跟主席)?(?:說|提|表示|講|反映|異議)/.test(s);
 const electionSummary=mode==='yes'?(yesNo?'不能用未出席者的三日書面程序。你有出席，對宣布結果的異議應當場向主席提出；當場沒提，會後才提出不予受理。':attendee):mode==='no'?absentee:attendee+' '+absentee;
 const procedureSummary='若同場另外主張社員大會召集程序或決議方法違法或違章程，依合作社法第49條之1，社員在決議後一個月內以書面向該管主管機關請求撤銷。出席未當場對程序提出異議者，不得依此請求。';
 const mailedThird=/(?:郵戳(?:是|在)?|去郵局寄).{0,10}(?:會後|散會(?:後)?|開完會後)(?:第)?(?:三|3)(?:天|日)|(?:會後|散會(?:後)?|開完會後)(?:第)?(?:三|3)(?:天|日).{0,10}(?:郵戳|(?:就)?去郵局寄)/.test(s);
 const mailedFourth=/(?:郵戳(?:是|在)?)(?:會後|散會(?:後)?|開完會後)?第(?:四|4)(?:天|日)|(?:會後|散會(?:後)?|開完會後)第(?:四|4)(?:天|日).{0,7}郵戳/.test(s);
 const directPost=mode==='no'&&mailCase&&(mailedThird!==mailedFourth)&&!/未寄|還沒寄|(?:不是|並非)第?(?:三|3|四|4)(?:天|日)|打算|可能|假如|如果|不確定|郵戳(?:是)?哪|郵戳.{0,10}(?:不清楚|不知道)/.test(s);
 const postVerdict=directPost?mailedThird?'如果郵戳確為會後第三日，就在三日內；不能只因主管機關第五日才收到就算逾期。': '如果依法計算的三日期限沒有因休假或其他事由順延，會後第四日的郵戳已逾期；請保留郵戳與送件證明供主管機關核對。':'';
 const summary=distinct?'兩件事分開，不能把一般決議的一個月套用到選舉結果。 '+electionSummary+' '+procedureSummary:(postVerdict?postVerdict+' '+electionSummary:electionSummary);
 const seal=/拆.{0,8}(?:封|票)|票封|包好.{0,8}選票|票袋/.test(s);
 const q=marker?last.question:election&&isOutcome?t:last?.question??t;
 const steps=[
  ['先照實際身分與出席處理','這裡是普通合作社現場選舉，不適用一般協會的十五日。出席者會後才提、未出席者逾期才提，依第37條的選舉結果異議程序不予受理；若當場已反映或程序受阻，保留證明，另向主管機關核對，不假定延長期限。'],
  ...(directPost&&/抄寄|再寄|自動|撤掉|撤銷結果/.test(s)?[['補寄與選舉效力分開','第37條的書面異議向主管機關提出，不以另寄合作社為要件。提出異議本身不會自動撤銷選舉結果。請保留郵戳與寄送證明，等主管機關審查。']]:[]),
  ...(distinct?[['另案：社員大會程序','依第49條之1以書面請求撤銷，從決議起算；兩條期限及理由分開處理，不互相取代。'+(mode==='no'?'未出席者不受當場異議的限制。':'')]]:[]),
  ...(seal?[['不要自行拆封原票','主席與監票員依第29條分別包封有效及無效選票、共同簽章，交合作社依法保存。請保留原始開票和反映紀錄，不要自行拆封或重算。']]:[])
 ];
 const choices=mode==='unknown'?[{label:'我有出席選舉',question:'櫃檯確認合作社選舉在場:yes'},{label:'我沒有出席',question:'櫃檯確認合作社選舉在場:no'}]:null;
 return {direct:true,guarded:true,category:'普通合作社｜現場選舉結果異議',title:'選舉結果有異議：出席和未出席要走不同程序',summary,steps,refs:[c(37),...(seal?[c(29)]:[]),...(distinct?[procedural]:[])],ballotIssueContext:{group:'coop',issue:'coop-result',question:q,attendance:mode},questionState:{focus:'verified-ballot-issue-clock'},...(choices?{choiceHeading:'這場選舉你有出席嗎？',choices}:{})};
}
function route(input,last){
 const fee=associationElectionFee(input);if(fee)return fee;
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>520)return null;
 const stated=ordinaryCoopResult(raw,last);if(stated)return stated;
 const t=raw.replace(/(?:不是|並非|而非)(?:一般|普通)?(?:協會|社會團體|合作社)(?=$|[，,、。；;]|是)/g,'');
 if(/信用合作社|信合社|農會|漁會|公會|工會|罷免|通訊選舉|電子投票|線上選舉|取消授權連結/.test(t))return null;
 const co=/合作社|社員大會/.test(t), as=/協會|社會團體/.test(t);
 if(co&&as)return null;
 const follow=!!last?.group&&!co&&!as&&!/換(?:個|一)?(?:新)?(?:問題|題)|另問|新題/.test(t)&&/^(?:更正|補充|那|如果|所以|其實)/.test(t)&&/異議|抗議|不服|書面|主席.{0,6}不|沒到|出席/.test(t)&&/票|選舉|開票|投票|箱子/.test(t);
 if(!co&&!as&&!follow)return null;
 const group=co?'coop':as?'assoc':last.group;
 const election=/選舉|改選|選(?:理事|監事|社員代表)|選票|開票|投票/.test(t);
 const issue=/領.{0,6}(?:兩張|二張|2張|多一張)|多領|選票.{0,10}(?:不符|不合|對不上|少了一張|多一張|掉|遺失)|票數.{0,12}(?:不一致|不符|不合|對不上)|箱子.{0,7}掉|(?:名冊|名單).{0,7}(?:刪|劃掉)|(?:刪掉|劃掉).{0,7}(?:名冊|名單)|漏發選票/.test(t);
 const directAsk=/異議|抗議|不服|不肯.{0,7}(?:記|寫)|還能.{0,7}提|先宣布|後補記錄|想提出書面|要書面提出|向主管機關寫信|當場.{0,15}反映/.test(t);
 if(!follow&&!(election&&issue&&directAsk))return null;
 const before=/(?:還沒|尚未|還未|未)(?:正式)?宣布(?:結果)?|先宣布.{0,9}(?:補|再)/.test(t);
 const personallyAttended=/(?:我.{0,5}(?:在場|現場|出席)|他有出席|社員在場|當時有到場)/.test(t);
 const personallyAbsent=/(?:我|本人).{0,8}(?:沒出席|未出席|沒到|不在場)|我那天.{0,6}未到/.test(t);
 const both=/(?:另有|另位|另一個|還有|隔天).{0,12}(?:沒出席|未出席)|(?:有出席|出席的人|在場).{0,34}(?:未出席|沒出席)/.test(t);
 const steps=[], refs=[], add=(h,body,...x)=>{steps.push([h,body]);for(const v of x)if(!refs.some(z=>z.source===v.source))refs.push(v);};
 let summary,title;
 if(group==='assoc'){
  title='協會現場選舉：先核選票，再留存異議';
  summary=before?'不宜明知領票或票數有疑義，先當作沒有問題宣布、再補記。請主席及監票人員當場核對，將異常和實際處理如實記下；不能事後靠改紀錄把票數補平。':'先保全選票、領票或舉證紀錄；如果在場，當場向主席或主持人反映，也可依規定在宣布結果起 15 日內書面向協會提出。';
  add('還未宣布時先核對，不用補造紀錄','由主席及監票人員核對名冊、領票數、票箱及開票結果，記下何時發現、實際票數、在場各方意見與處理經過。正常程序是當場開票、宣布，不自行補發或銷毀選票，也不先認定選舉當然無效。宣布後依法驗簽、包封保管。',a(5),a(25),a(26));
  add('參加選舉的人怎麼提異議','出席參加的會員或代表有異議，可當場向主席或主持人提出，或自結果宣布之日起 15 日內書面向協會提出。主席不記時保留當場反映、送件及收件證明。協會收到書面異議後 15 日內查明並書面回覆；仍有爭議可依法尋求救濟。未出席者不能直接當作適用這個出席者的程序，也不套合作社的 3 日。',a(25));
 }else{
  title='合作社現場選舉：出席與未出席，異議途徑不同';
  summary=personallyAbsent&&!both?'未出席的選舉人或被選舉人，應在會議後 3 日內書面向主管機關提出；郵寄看郵戳。不是從聽說結果或完成報備時重算。':personallyAttended&&!both?'已出席的選舉人或被選舉人，對主席宣布的結果應當場向主席提出；不是等一星期，也不能改用未出席者的 3 日規定。':'對主席宣布的現場選舉結果有異議，出席的選舉人或被選舉人應當場向主席提出；未出席者在會議後 3 日內書面向主管機關提出，郵寄以郵戳為準。';
  add('期限從會議算，不從報備或聽說算','出席者不能事後改用未出席者的期限；未出席者不要只寄給合作社。對選舉結果於會議後才由出席者提出，或未出席者逾期提出，依第 37 條不予受理。若當場曾反映或受阻，保留相關證明請承辦釐清，不先保證受理。',c(37));
  add('留原始憑證，另核是否有權遞補','先保留名冊資格、領票、選票、原始計票和會議紀錄，不曝光整份簽到個資。異議不等於自動重選；7 日通知和候補遞補另有適用條件，不表示 7 日內必須重開、或候補可立即簽文件。',c(7),c(36),c(37));
 }
 return {direct:true,guarded:true,category:'會務｜現場選舉異議',title,summary,steps,refs,ballotIssueContext:{group},questionState:{focus:'verified-ballot-issue-clock'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,associationElectionFee};return;}
root.verifiedBallotIssueClock=route;
})(typeof window!=='undefined'?window:globalThis);

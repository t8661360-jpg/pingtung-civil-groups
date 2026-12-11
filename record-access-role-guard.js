(function(root){
'use strict';
const law=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const minutes=law('人民團體會務輔導辦法第12條','D0020094',12);
const audit=law('社會團體財務處理辦法第22條','D0050097',22);
const coopAccess=law('合作社法第37條','D0050112',37);
const coopRoster=law('合作社法第35條：社員名簿','D0050112',35);
const coopAnnual=law('合作社法第36條：年度書類','D0050112',36);
const coopAudit=law('合作社法第39條','D0050112',39);
const privacy=law('個人資料保護法第5條','I0050021',5);
const disclosure=law('政府資訊公開法第18條','I0020026',18);
const choices=(pairs)=>pairs.map(([label,key])=>({label,question:'櫃檯確認查閱身分:'+key}));
function knownAssociationMemberMixed(q){
 if(!/(?:協會|社會團體|社團法人)/.test(q)||/合作社|公會|工會|已退會|以前是會員|前會員|不是會員|未入會|(?:不知道|不確定|還沒說).{0,10}(?:在籍|現任|正式)?會員|(?:我|本人)(?:同時|也是|現在)?是(?:現任)?監事/.test(q))return null;
 if(!/(?:在籍|現任|現有|正式)會員|(?:我|本人)(?:目前|現在|還)?是(?:一般)?會員|我是.{0,16}(?:協會|社會團體)的?會員/.test(q))return null;
 if(!/(?:查|看|閱|拿|索取|複印|影印|申請)/.test(q)||!/(?:會員|代表)?大會(?:的|怎麼決議|上次)?(?:會議)?(?:紀錄|記錄|決議)|(?:大會|會議)怎麼決議/.test(q))return null;
 if(!/(?:全員|會員|全體|完整|其他人).{0,10}(?:電話|手機|聯絡)|(?:電話|手機|聯絡)(?:簿|名單|名冊)/.test(q)||!/(?:會計|原始|整本|全部|所有).{0,5}(?:憑證|單據|收據)|憑證|收據/.test(q))return null;
 if(/(?:要|想|可否|能否)(?:兼任|當|應徵|受聘).{0,6}(?:總幹事|會計|監事)|(?:已|剛)(?:外流|誤寄|洩漏)|撤銷決議|報案/.test(q))return null;
 return {direct:true,guarded:true,category:'協會資料｜在籍會員查閱',title:'可以查指定會議紀錄，電話和原始憑證另分',
 summary:'在籍會員可向協會申請查閱上次會員大會紀錄；但會員身分不等於可以拿走全員電話、整本原始憑證或無條件複印。',
 steps:[
 ['會議紀錄：先告知協會日期和議案','可請協會安排查閱要看的會議紀錄與決議。查閱與索取完整影本不同；影本及附件的提供，須依資料性質、適用規定和必要範圍處理。'],
 ['電話名單：不是查紀錄就能一起拿','全員電話涉及他人個資。未有合法依據與必要範圍，不應整份提供或直接貼群組。'],
 ['原始憑證：提出想核對的項目','財務查核由監事會負責。一般會員不是以監事身分查帳，不能光憑會員資格取走或整批複印；可說明疑義及年度、項目，請協會依章程和適用規定核對閱覽範圍，或向監事會反映。']
 ],refs:[minutes,audit,privacy],recordAccessRoleContext:null,questionState:{focus:'confirmed-record-access-roles'}};
}
function associationMinutes(q,prior){
 const chosen=q.match(/^櫃檯確認查閱身分:(member|public)$/)?.[1];
 if(chosen&&prior?.domain==='assoc'&&prior?.purpose==='ordinaryMinutes')return associationMinutesAnswer(chosen,prior.contacts);
 if(!q||q.length>260||/工會|公會|合作社|政府資訊公開|向.{0,5}(?:縣府|主管機關)|核備|撤銷|補助|帳簿|原始憑證|收據|出席門檻|表決門檻|改選|除名|退會|前會員|以前是會員|個資(?:被|已)外洩|更正.{0,6}(?:手機|電話|住址|紀錄有誤|會議紀錄|會議記錄)/.test(q))return null;
 const lookup=/查閱|調閱|閱覽|看|翻|影印|複印|複製|索取|拿副本/.test(q);
 const record=/(?:監事(?:會)?(?:開會|的會議)?|理事會|理監事聯席(?:會議)?|會員(?:代表)?大會).{0,8}(?:紀錄|記錄|記(?:下|的)|決議)/.test(q);
 if(!lookup||!record||!/(?:協會|社會團體|社團法人)/.test(q))return null;
 const publicRole=/(?:不(?:是|算)|並非|非)(?:那個|這個|該|本)?(?:普通|一般)?(?:協會|社會團體|社團法人)?的?(?:在籍|現任|正式)?會員(?!名冊|名單|大會)|(?:我|本人)(?:只是|是|就是)(?:一般)?民眾/.test(q);
 const memberRole=/(?:我|本人)(?:目前|現在|確實|還)?是[^，,。；;]{0,18}(?:在籍|現任|正式|普通|一般)?會員(?!名冊|名單|大會)|以(?:現任|在籍|正式)?會員(?:代表)?身分|(?:協會|社會團體|社團法人)(?:的|之)?(?:在籍|現任|正式|普通|一般)?會員(?:可|能|想|要|是否|請求)/.test(q);
 const confirmedUnknown=/(?:不確定|不知道|不曉得|沒(?:有)?說|沒講|還沒確認).{0,8}(?:是不是|是否|算不算|是不是現任)?(?:會員|在籍|身分)/.test(q);
 const contacts=/(?:手機|住址|地址|電話|聯絡名單|會員名冊)/.test(q)&&/(?:一起|完整|整份|帶走|影印|複印|複製|外傳|寄|索取)/.test(q);
 if(confirmedUnknown&&!/(?:我|本人)(?:只是|是|就是)(?:一般)?民眾/.test(q))return associationMinutesAnswer(null,contacts);
 if(publicRole)return associationMinutesAnswer('public',contacts);
 if(memberRole)return associationMinutesAnswer('member',contacts);
 return null;
}
function associationMinutesAnswer(role,contacts){
 const out=(title,summary,steps,refs,opts={})=>({direct:true,guarded:true,category:'協會資料｜會議紀錄查閱',title,summary,steps,refs,recordAccessRoleContext:{domain:'assoc',purpose:'ordinaryMinutes',contacts},questionState:{focus:'confirmed-record-access-roles'},...opts});
 const limit=['查閱與取得副本要分開','第12條保障查閱，不是無條件取得或公開整份影本。若確有必要，先列明範圍，核對用途、適用規定及遮蔽方式。'];
 const separate=['別人的手機和住址不要一併帶走','查閱會議紀錄，不等於可以複印其他會員的完整手機、住址或名冊。沒有合法依據及必要性時，請協會遮蔽，仍提供可依法查閱的紀錄內容。'];
 const steps=[limit,...(contacts?[separate]:[])];
 if(role==='member')return out('可以向協會查閱指定會議紀錄','可以。您以現任會員或會員代表身分，可請協會安排查閱它留存的監事會、理事會、會員（會員代表）大會或理監事聯席會議紀錄。先說明想查哪一次、哪一個議案。',steps,[minutes,privacy]);
 if(role==='public')return out('非會員不能依同一條要求查閱協會內部紀錄','不能只憑一般民眾身分，依第12條要求協會提供內部會議紀錄；該條的查閱對象是會員或會員代表。可先找協會已公開的資料。如果要的是機關依法取得且確實持有的文件，另向持有機關申請，由它依法審查。',[...steps,['先確認文件在哪裡','不能假設縣府持有每次監事會或理事會紀錄；也不要在這裡張貼原件或個資。']],[minutes,disclosure,privacy]);
 return out('先確認是不是這個協會的現任會員','現任會員（會員代表）可向協會查指定會議紀錄；一般民眾不能援用同一條要求。先選您的身分，不必提供姓名、證號或其他會員資料。',steps,[minutes,privacy],{choiceHeading:'您是以哪個身分查閱？',choices:choices([['這個協會的現任會員','member'],['一般民眾／不是會員','public']])});
}

// The creditor is the person owed money by the cooperative, not its borrower.
function cooperativeClaimAccess(q,prior){
 if(!q||q.length>245||/^(?:另問|另開|換題|換個|換一|新題|新的一題)/.test(q))return null;
 if(/信用合作社|信合社|政府資訊|縣府|主管機關|公所|公會|工會|基金會|農會|漁會|監事|補助|法院|解散|選舉|報警|還款期限|利率|催收|自己的.{0,5}(?:借款|貸款|交易)(?:明細|資料|紀錄)|索取|影印|複製|副本|公開/.test(q))return null;
 const follow=prior?.coopClaim===true&&/^(?:更正|是我說反|剛才說錯|補充|其實)/.test(q)&&/欠款|欠我|欠合作社|欠社裡|債權|借錢|借了錢/.test(q);
 if(!follow&&!/合作社/.test(q))return null;
 const nonmember=/(?:不是|並非|非|沒有當)(?:一般|普通|本社|合作社|該社)?社員|沒(?:有)?入社|未入社|沒(?:有)?加入合作社|從沒當社員|(?:沒(?:有)?|不具)(?:合作社)?社員(?:身分|身份|資格)/.test(q)||/^(?!.*(?:協會|社會團體))(?=.*合作社)(?=.*(?:不是|並非|非)(?:該社|這個)?會員)/.test(q)||!!(follow&&prior.nonmember);
 if(!nonmember||/(?:我|本人)(?:現在|其實|也|仍)?是(?:合作社|本社|該社)?社員/.test(q))return null;
 const wants=/(?:查|閱|看|翻|調)[^,。;!?]{0,12}(?:帳|簿冊|書類|財報|資產負債表|社員名[簿冊]|社員大會(?:紀錄|記錄))/.test(q);
 if(!wants&&!follow)return null;
 const facts=q.split(/[,，。;；!?！？]/).filter(c=>c&&!/^(?:反例|或是|又或者|假如|如果是|即使|不確定|不知道|分不清|不曉得|不是|不是在說|並非|而非)/.test(c)).join('，');
 const claimant=/(?:合作社|本社|該社|社裡|他們)(?:才是|是|確實|還|仍|有|也)?(?:欠我(?:的)?(?:錢|貨款|款項|工資)?|向我借了?錢)|我(?:是|才是)(?:普通|一般|這家)?合作社的?債權人/.test(facts)&&!/不是(?:合作社|他們|該社|社裡)欠我/.test(facts);
 const debtor=/(?:^|，)(?:只是|只|僅|現在)欠(?:普通|一般|這家)?(?:合作社|社裡|本社|該社)|(?:我(?:才|只|目前|本人|還|有|們)?|(?:錢|這筆錢)是我)(?:是)?欠(?:普通|一般|這家)?(?:合作社|社裡|本社|該社)(?:錢|款)?|(?:我(?:本人)?|是我)向(?:該|這家)?合作社借了?(?:錢|款)|我(?:是|才是)合作社的?債務人|(?:是)?(?:我)?欠款(?:給|予)(?:這家|普通)?合作社的人/.test(facts)&&!/不是我欠(?:普通|一般)?合作社/.test(facts);
 if(claimant===debtor)return null;
 const mixed=/(?:協會|社會團體)/.test(q);
 const assocMember=/另是(?:一個)?(?:普通|一般)?協會的?會員|(?:另外|另|另案|另一邊)(?:我)?(?:是|當)一家協會會員/.test(q);
 const assocMinutes=/(?:查|看|閱)[^,。;!?]{0,16}(?:會員)?大會(?:的|會議)?(?:紀錄|記錄)/.test(q);
 if(mixed&&!(assocMember&&assocMinutes))return null;
 const step=['先釐清要看的書類與身分','具社員或合作社債權人身分，可請合作社安排查閱第35、36條的法定書類。這不等於取得整份原始憑證、未遮蔽副本或公開資料的權利；不要在這裡貼姓名、證件、帳號或單據。'];
 return {direct:true,guarded:true,category:'合作社｜法定書類查閱',title:'先分清楚是誰欠誰，再判斷查閱資格',
 summary:(claimant?'如果確實是合作社欠你款項，你是合作社的債權人。即使不是社員，也可依第37條向合作社查閱第35、36條的法定書類。':'如果只有你欠合作社錢，而且你不是社員，僅憑債務人身分不能依合作社法第37條要求查閱合作社帳簿或社員名簿。')+(mixed?' 另一個協會分開看：你是該協會會員，可向該協會查閱會員大會會議紀錄。':''),
 steps:[step,...(mixed?[['協會那一項','會員可向自己所屬協會申請查閱大會會議紀錄；請列會議日期與議案。這是另一個團體的查閱權。']]:[])],
 refs:[coopAccess,...(mixed?[minutes]:[]),privacy],recordAccessRoleContext:{coopClaim:true,nonmember},questionState:{focus:'cross-explicit-answer-gate'}};
}

function cooperativeClaimStatus(q,prior){
 const pick=q.match(/^櫃檯確認查閱身分:claim(current|none)$/)?.[1];
 if(pick&&!prior?.coopStatusPrompt)return null;
 if(q.length>255||/信用合作社|信合社|一般協會|社會團體|公會|工會|催收|利率|執行名義|法院|訴訟|強制執行|選舉|罷免|外洩|公共資料|政府資訊/.test(q))return null;
 const same=!/^(?:換題|換一題|另問|新題|不同團體)/.test(q)&&prior?.coopClaim===true&&/^(?:更正|補充|其實|不是)/.test(q);
 if(!pick&&!same&&!/(?:一般|普通)?合作社/.test(q))return null;
 const wants=/(?:查|看|閱|拿|要).{0,12}(?:財|帳|簿|章程|書類|紀錄|記錄|資產負債表)|查閱權/.test(q);
 if(!pick&&!wants&&!same)return null;
 const noMember=/既不是.{0,12}債權人也不是(?:該社|本社)?社員|(?:不是|並非|非|沒有|不具|沒)(?:它的|這家|其|本社|該社|合作社)?社員(?:身分|資格)?|沒有社員身分|一般民眾/.test(q)||!!(same&&prior.nonmember);
 const contrast=q.replace(/(?:並非|不是|尚未|還沒|沒有|未)(?:已|全部|完全)?(?:清償|還清|結清)|(?:沒還清|尚欠|仍欠)/g,'');
 const uncertain=/(?:不確定|不知道|不清楚|無法確認|尚未確認).{0,18}(?:仍|還)?(?:欠我|債權|清償|還清|債務)/.test(q);
 const paid=!uncertain&&(/(?:債務|貨款|這筆款|這筆錢|款項|債權).{0,6}(?:已(?:經)?|確實|全數|目前).{0,4}(?:清償|還清|結清)|合作社.{0,8}(?:已經|已|全部)(?:還清|清償|結清)|(?:既不是|不是).{0,10}債權人也不是.{0,7}社員/.test(contrast));
 const third=/銀行對帳單|銀行明細|私人帳號|私人存摺|全社(?:的)?原始憑證/.test(q);
 const current=/可提出證明.{0,6}債權人|(?:我是|確實是|我仍是)(?:該|本|普通|一般|這家)?合作社(?:的)?債權人/.test(q);
 if(!pick&&!(noMember&&(paid||uncertain)||third&&current))return null;
 const permitted=pick==='current'||!pick&&current&&!uncertain&&!paid;
 const denied=pick==='none'||!pick&&paid;
 const info=denied?'如果與合作社的債權已全部清償，現在也不是社員，就不能僅因曾有債權，依合作社法第37條主張相同的法定查閱權。':
  permitted?'若可證明仍是合作社的債權人，可以向合作社查閱法定的社員大會紀錄及年度資產負債表等，不必先成為社員。':
  '既然不是社員，請先確認此社目前是否仍欠你款項、你的債權是否仍存在。不能從曾經有交易就推定有法定查閱權。';
 const steps=[['查閱範圍另核','第37條保障社員或債權人查閱第35、36條書類。不等於可以要求把所有銀行對帳單、原始憑證或他人的私人帳號原樣寄給你。若屬依法應備書類仍依規安排查閱，提供個資時核對具體依據與必要範圍；不要上傳證明或原件。']];
 const opts=denied||permitted?{}:{choiceHeading:'先確認你現在是否仍有對這家合作社的債權。',choices:[{label:'仍有對合作社的債權',question:'櫃檯確認查閱身分:claimcurrent'},{label:'已清償，也不是社員',question:'櫃檯確認查閱身分:claimnone'}]};
 return {direct:true,guarded:true,category:'合作社｜查閱資格',title:denied?'目前不是社員或債權人，不能憑曾有債權查閱':'先確認合作社債權仍存在，再分法定查閱範圍',summary:info,steps,refs:[coopRoster,coopAnnual,coopAccess,privacy,law('個人資料保護法第20條','I0050021',20)],recordAccessRoleContext:{coopClaim:true,nonmember:noMember||!!pick,coopStatusPrompt:!denied&&!permitted},questionState:{focus:'confirmed-record-access-roles'},...opts};
}

function ordinaryCoopRoster(q){
 const cleaned=q.replace(/(?:不是我要|不是要|並非要)(?:在網路上|在網上)?(?:公開|公告|張貼)(?=[,。;])/g,'');
 if(!/普通合作社/.test(cleaned)||cleaned.length>220||/信用合作社|信合社|一般協會|社會團體|縣府|政府資訊|公所|選舉|罷免|監事|外洩|洩漏|點名|入社|退社|非社員|並非社員|不是社員|沒有社員|欠|借款|債權/.test(cleaned))return null;
 if(!/(?:查|閱|看|翻)[^,。;!?]{0,13}社員名[簿冊]/.test(cleaned))return null;
 const member=/(?:我|本人)(?:現在|實際上|目前|確實)?是(?:普通合作社|該社|本社|合作社)?(?:的)?(?:一份子|社員)|普通合作社社員本人|我(?:目前|確實)?有社員(?:身分|身份|資格)/.test(cleaned)&&!/(?:如果|假如|假設|是否|不確定|不知道|有沒有)[^,。;!?]{0,12}(?:社員|一份子)/.test(cleaned);
 if(!member)return null;
 const annual=/財報|決算|資產負債表|收支餘絀表/.test(cleaned);
 const privateDocs=/身分證|身份證|證件|存摺|帳號|戶籍|副本|影印|公開|帶走/.test(cleaned);
 const steps=[['怎麼查','向合作社核對社員身分，再安排查閱社員名簿；可以說明要查閱的項目。']];
 if(annual)steps.push(['年度報表','已備置的第36條年度書類可依法查閱；若還沒結帳，先問該年度報表是否已編製，不把尚無的報表當成已完成。']);
 if(privateDocs)steps.push(['個資和原件','查閱法定書類不等於可拿走名簿或其他人的身分證號碼、存摺或完整帳戶資料；不要上傳、帶走或公開非必要的個資。']);
 return {direct:true,guarded:true,category:'普通合作社｜社員名簿',title:'社員可查閱法定名簿，不是查團體名稱',summary:'可以，社員可依合作社法第35、37條向自己的普通合作社查閱社員名簿。'+(annual?' 已備置的第36條法定年度書類也可查閱。':'')+(privateDocs?' 查閱不等於可以帶走別人的身分證號或存摺。':''),steps,refs:[coopRoster,coopAccess,...(annual?[coopAnnual]:[]),privacy],questionState:{focus:'cross-explicit-answer-gate'}};
}

function route(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const status=cooperativeClaimStatus(q,prior);if(status)return status;
 const claim=cooperativeClaimAccess(q,prior);if(claim)return claim;
 const roster=ordinaryCoopRoster(q);if(roster)return roster;
 const known=knownAssociationMemberMixed(q);
 if(known)return known;
 const meetingAccess=associationMinutes(q,prior);
 if(meetingAccess)return meetingAccess;
 const pick=q.match(/^櫃檯確認查閱身分:(assoc|coop|member|supervisor|public)$/)?.[1];
 let domain,purpose,role;
 if(pick){
  if(!prior)return null;
  ({domain,purpose}=prior);
  if(pick==='assoc'||pick==='coop'){if(domain)return null;domain=pick;}
  else {if(!domain)return null;role=pick;}
 }else{
  if(!q||q.length>275||/撤銷|駁回|申訴救濟|公會|工會|信用合作社|持有機關|政府資訊公開|補助核銷|除名|退會|選舉|買賣|票數|個人資料外洩/.test(q))return null;
  const appearsUnknown=/(?:還|都|也)?(?:沒(?:有)?說|還未說|未說|沒(?:有)?交代|還沒講|沒講).{0,12}(?:身分|身份|我是|自己是|我算|我屬於)|(?:不知道|不確定|還不清楚).{0,13}(?:是|算)(?:社員|會員|監事|一般民眾)|(?:需要|先要|要不要).{0,10}(?:先說|先問|先知道|確認).{0,7}(?:身分|身份|我是)/.test(q);
  const unexplainedOrg=/(?:沒說|沒講|沒交代|還沒確認|不確定|不知道).{0,10}(?:團體類型|團體種類|哪一種團體|是協會還是合作社)/.test(q);
  const lookup=/查|看|閱|索取|拿/.test(q);
  const records=/帳|財務|報表|憑證|簽到簿|簽到表|(?:會議|大會).{0,8}(?:紀錄|記錄)/.test(q);
  const hasActualRole=/(?:我|本人)(?:目前|現在|實際上|確定|其實)?是(?:這個|本會|本社)?(?:正式)?(?:會員|社員|監事|一般民眾)(?=$|[，,。；;、]|，不是)/.test(q.replace(/(?:沒說|沒講|還沒說|不知道|不確定)[^，,。；;]{0,6}(?:我|本人)是[^，,。；;]*/g,''));
  if(!appearsUnknown||!lookup||!records||hasActualRole)return null;
  const actual=q.replace(/(?:不是|而非|並非)(?:普通|一般)?(?:協會|合作社)(?=$|[，,。；;、])/g,'');
  const a=/協會|社會團體|社團法人/.test(actual),b=/合作社/.test(actual);
  domain=unexplainedOrg||a===b?null:a?'assoc':'coop';
  purpose=/帳|財務|報表|憑證/.test(q)?'finance':'minutes';
 }
 const out=(title,summary,steps,refs,opts={})=>({direct:true,category:'團體資料｜查閱身分',title,summary,steps,refs,recordAccessRoleContext:role?null:{domain,purpose},questionState:{focus:'confirmed-record-access-roles'},...opts});
 const care=['先不要公開具名原件','不把整份簽到簿、電話、簽名或含第三人資料的憑證貼到群組。保留原始通知、書面申請及對方答覆；不必在這裡貼姓名、證件或帳號。'];
 if(!domain)return out('先確認團體類型與查閱身分','查閱權跟團體類型、您的身分及想看的資料都有關。您還沒表明這兩件事，因此我先不假定您是社員、監事或一般民眾。',[care],[privacy],{choiceHeading:'是哪一種團體？選完再確認查閱身分。',choices:choices([['一般協會','assoc'],['普通合作社','coop']])});
 if(!role)return out('已知道團體，下一步只確認查閱身分','已知道是'+(domain==='coop'?'普通合作社':'一般協會')+'。'+(domain==='coop'?'社員或債權人查法定書類，和監事查核內部帳務不同。':'會員查閱會議紀錄，和監事執行財務查核的範圍不同。')+' 一般民眾也不能直接索取內部帳簿。',[care],[domain==='coop'?coopAccess:minutes,privacy],{choiceHeading:'您是用哪一種身分申請查閱？',choices:choices([[domain==='coop'?'社員／債權人':'協會會員','member'],['執行查核的監事','supervisor'],['一般民眾／不是會員','public']])});
 if(role==='public')return out('一般民眾：先分公開資料與團體內部資料','只有一般民眾身分，不會因此取得協會或合作社的整份內部帳簿。若資料已公開，可先找該團體公告；若要查主管機關依法取得且持有的資料，可向持有機關申請，由機關依法審查是否提供。',[care],[disclosure,privacy]);
 if(role==='supervisor')return out('監事查核：向團體索取職務必要資料','如果是在執行監事職務，向'+(domain==='coop'?'合作社依監查程序':'協會依章程與監事查核程序')+'提出，說明要查的年度、項目和資料範圍。查核不等於將完整原件轉交外部或直接公開。',[care],[domain==='coop'?coopAudit:audit,privacy]);
 return out(domain==='coop'?'社員或債權人：向合作社查法定書類':'協會會員：先向協會申請查閱',domain==='coop'?'向合作社說明您要查的年度、法定報表或會議紀錄。第37條查閱指定書類，不等於取走、公開或一律取得原始憑證。':'可以向協會申請查特定會議的紀錄，說明日期與議案。若也想看財務報表、簽到簿或原始憑證，請分開列明，依章程、資料性質和查閱依據核對，不是整份都能拿走。',[care],[domain==='coop'?coopAccess:minutes,privacy]);
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedRecordAccessRoleGuard=route;
})(typeof window==='object'?window:globalThis);

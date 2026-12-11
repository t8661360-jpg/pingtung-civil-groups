(function(root){
'use strict';
const election='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093';
const minutesLaw='https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12';
const pickedAttendance=/^櫃檯確認協會選務出席:(present|absent)$/;
const coopLaw='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022';
const nonAssoc=/信用合作社|信合社|股東|管委會|公寓大廈|公會|農會|漁會|工會|村長|里長|公職|政黨/;
const leadingDayCorrection=/(?:不是|並非)(?:結果)?(?:宣布|公告|公布)?(?:之)?(?:後)?第?([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)[,，、；;。]?(?:而)?是(?:結果)?(?:宣布|公告|公布)?(?:之)?(?:後)?第?([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)(?!內)/;
const dayFollowup=/^(?:同一案更正|同案更正|承接上題更正|更正|補充|我剛(?:說錯|算錯))[,:：，]?(?:只(?:有)?(?:改|更正))?[^。；;]{0,28}?第([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)(?!內)/;
function elapsed(t,continuation){
 const reportedDay=t.match(/(?:選舉|改選)?結果(?:宣布|公告|公布)(?:之)?後[^。;；!?]{0,16}(?:今天|今天是|現在|現在是|已經)(?:正好|剛好)?第([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)(?!內)/)?.[1];
 const explicitLate=t.match(/(?:已經|已|確實)(?:超過|逾)(?:結果)?(?:宣布|公告|公布)(?:後|之後)?([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)(?!內)/)?.[1];
 const word=t.match(leadingDayCorrection)?.[2]??explicitLate??reportedDay??(continuation?t.match(dayFollowup)?.[1]:null)??t.match(/(?:唱完票|唱票(?:結果)?(?:宣布)?)(?:到現在|至今|已(?:經)?|後){0,3}([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)(?!內)/)?.[1]??t.replace(/(\d{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)內/g,'〔法定期限〕').match(/(?:(?:宣布|公布|公告|唸完|念完).{0,12}(?:結果|後)|結果.{0,6}(?:宣布|公布|公告|出來|唸完|念完)).{0,10}?(?:第|後|隔|已|到現在|現在第?|過|滿)?([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)/)?.[1]??t.match(/(?:^|[,。;])第([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)是從(?:宣布結果|結果宣布)(?:日)?算/)?.[1];
 if(!word)return null;
 if(/^\d+$/.test(word))return Number(word);
 const d='零一二三四五六七八九';const parts=word.split('十');
 if(parts.length===1)return d.indexOf(word);
 return (parts[0]?d.indexOf(parts[0]):1)*10+(parts[1]?d.indexOf(parts[1]):0);
}
function route(input,prior){
 const t=String(input||'').normalize('NFKC').replace(/\s+/g,'');
 const scoped=t.replace(/(?:不是|並非|非)(?:一般|普通)?(?:合作社|商業同業公會|公會)/g,'');
 if(!t||nonAssoc.test(scoped)||t.length>550)return null;
 const explicit=/(?:協會|社會團體|社團法人|一般人民團體|普通人民團體)/.test(scoped);
 const reset=/^(?:另問|換新題|換新問題|換個新問題|換題|新題)/.test(scoped);
 const selected=scoped.match(pickedAttendance)?.[1];
 if(selected&&prior?.kind!=='association-election-result')return null;
 const continuation=!/另外一場|另一場|另一家|別的協會/.test(scoped)&&prior?.kind==='association-election-result'&&!reset&&(!!selected||/^(?:不對[，,]?|只|再)?(?:同一案更正|同案更正|承接上題更正|更正|我剛|那如果)/.test(scoped)&&(/出席|到場|到選舉現場|參加|異議/.test(scoped)||dayFollowup.test(scoped)));
 if(!explicit&&!continuation)return null;
 const corrected=scoped.replace(/不是(?:對|問|要問).{0,14}(?:資格|提名|候選)[^,。;，；]{0,8}/g,'');
 const writtenAfterBallot=/(?:到場|到會|有去|有到|出席|在場)(?:有)?投票/.test(corrected)&&/(?:宣布|公告|公布)(?:了)?(?:選舉|投票)?結果|(?:選舉|投票)?結果(?:宣布|公告|公布)/.test(corrected)&&/(?:書面|寫成|寫一份|寫好|用寫的|要寫|交給)/.test(corrected)&&/(?:口頭|跟主席|向主席|異議|抗議|票數記錯|發現記錯)/.test(corrected);
 const hasBallot=writtenAfterBallot||/(?:協會會員.{0,10}(?:到場|出席).{0,15}結果宣布.{0,15}書面異議)|選舉|改選|開票|唱完票|唱票|選理事|選監事|理監事.{0,6}(?:選出|選完|結果)|投票過程|換理監事|換(?:一屆)?幹部(?=那場|那天|結果)/.test(corrected);
 const informalChallenge=/(?:十五日|十五天|15[日天])/.test(corrected)&&/(?:寫|寄|送|收|提出)/.test(corrected)&&/(?:拆票|驗票|沒進場|沒有參加)/.test(corrected);
 const asksAttendanceRule=/(?:出席|到場)(?:的)?(?:會員|代表).{0,10}(?:十五|15)(?:日|天)/.test(corrected)&&/寫給|書面|異議|申訴/.test(corrected);
 const seeks=writtenAfterBallot||/寫(?:下|出|了)?(?:不服|質疑)(?:選票|開票|計票|選務)|不服(?:選票|開票|計票)(?:處理|結果)|選票爭議.{0,10}(?:寫|交|寄|提)|書面向(?:辦理選舉的)?(?:該)?(?:團體|協會)提出|(?:書面異議期|多久內提異議|多久能提異議)/.test(corrected)||informalChallenge||asksAttendanceRule||(hasBallot&&/第25條/.test(corrected)&&/書面/.test(corrected))||/(?:寄|送|寫|交)(?:那張|這張|一張)?抗議書|法定異議程序/.test(corrected)||/(?:書面.{0,12}(?:交(?:給)?誰|送給誰|交給協會|主管機關)|(?:開票|計票).{0,12}(?:不合法|有疑義|(?:疑似|可能)?違反(?:選務規定|章程|法令)|違章程)|結果(?:宣布|公布).{0,18}(?:交給協會|主管機關))|(?:開票(?:的)?(?:做法|方式|程序).{0,8}(?:不對|不合法|有問題)|(?:開票|計票).{0,8}有(?:疑義|疑問)|寫去(?:會裡|公會以外的協會|協會)|收了信.{0,12}(?:回|答))|異議|申訴|反映|寫給誰|書面去找誰|(?:程序|選務|開票|投票過程)(?:有問題|不對|違章)|(?:寫信|寫書面).{0,14}(?:過程不對|程序|違章)|(?:法|第)25條.{0,7}程序|唱票.{0,18}(?:有疑義|有問題|和章程|與章程|不一樣)/.test(corrected);
 if(!continuation&&(!hasBallot||!seeks))return null;
 const coupled=/合作社/.test(scoped);
 const clauses=coupled?scoped.split(/(?:另一場|另有一場|普通合作社這邊|普通非信用合作社|乙(?:是)?普通合作社|隔壁普通合作社)/):[corrected];
 if(coupled&&clauses.length<2)return null;
 const a=clauses[0];
 if(!coupled&&/甲.{1,140}乙.{0,18}(?:沒到|未出席|沒到場|出席|到場)/.test(a))return null;
 if(/通訊投票|通訊選舉|非集會|電子投票/.test(a))return null;
 if(/個資|聯絡地址|會費|決算|改章程|修章|財務|解散|當選名單哪裡看/.test(a))return null;
 const attendanceText=a.replace(/(?:不是|並非)(?:在|要)?(?:問|說|指)(?:我|本人)(?:當天|那天)?(?:不曾|未曾|沒有|沒|未)(?:出席|到場|到|參加|去|進場)(?=[,;、。!?]|$)/g,'');
 const affirmativeNegation=/(?:我|本人)?(?:不是|並非)(?:沒|沒有|未)(?:去|到|出席|參加|進場)[,;、。]?(?:而)?是(?:我|本人)?(?:有|確實有)?(?:親自|確實)?(?:出席|到場|進場|參加|去投票)/.test(attendanceText);
 const attendance=attendanceText.replace(/(?:不確定|不知道|說不清|還要確認).{0,10}(?:有沒有|是否)?(?:出席|到場|參加|投票)/g,'').replace(/(?:當場|現場|當時)(?:沒有|沒|不曾|未)(?:提(?:出)?|反映|表示|說)/g,'');
 const absent=/(?:我|會員本人|社員本人|本人)(?:本人|自己|其實|當時|當天|當日|那天|那場|該場|這場|真的|剛才說錯){0,3}(?:並未|沒有|沒|未)(?:出席|到場|到|參加|去|進場)|是未出席|我(?:是)?[^,。；;！？!?]{0,16}會員[，,]?(?:但|卻|可惜|而)(?:選舉|改選)?(?:當天|那天|這次)?(?:並未|沒有|沒|未)(?:出席|到場|參加|去|進場)/.test(attendance)&&!/不是(?:並未|沒有|沒|未)(?:出席|到場|[參参]加|去|進場)/.test(attendance);
 const directAttendance=/(?:^|[,.。;；])(?:更正[:：,]?)?我(?:本人|當天|那天)(?:親自|有)?到場(?=[,。;]|$)|(?:^|[,.。;；])我(?:確實|實際)?有出席(?:參加)?(?:的是)?(?:這次|該次|本次|一般協會|普通協會)?(?:選舉|改選)|(?:^|[,.。;；])我是[^，,。；;]{0,12}(?:到場|親自)(?:參加|出席)(?:改選|選舉)(?:的)?會員|(?:協會|團體)(?:改選|選舉)我(?:本人|當天|那天)(?:親自|有)?到場(?=[,。;]|$)|(?:協會|團體)(?:選完|選出)(?:理監事|幹部)[,，]出席會員/.test(attendance);
 const present=!absent&&(writtenAfterBallot&&/(?:(?:我|本人)(?:是|當時|當天)?[^,。;!?]{0,14}(?:有|實際|親自|確實有)?(?:到場|在場|有去|出席)(?:有)?投票|(?:換成別場|另問)(?:一般|普通)?協會[,。;](?:我)?確實到場投票)/.test(attendance)||/(?:一般|普通)?協會(?:的)?會員(?:有|確實有|當日有)(?:到場|出席)(?:參加)?(?:選舉|改選)/.test(attendance)||directAttendance||affirmativeNegation||/(?:協會|社會團體)[,，]?(?:本人)?(?:有)?出席(?:參加)?(?:選舉|改選)|^(?:出席|參加)(?:一般|普通)?協會.{0,5}(?:選舉|改選)|(?:我|本人)(?:本人|自己|當時|當天|那天|實際|確定|肯定){0,4}(?:出席|有在場|有到|有去|有出席|有參加|實際出席|人有到|在場|在現場)|^(?:更正|補充)[,:：]?(?:其實|本人|我)?(?:有出席|有參加|有到場)|我是(?:有|實際)?出席|當天有到場|我是有去投票|不是沒到，我有實際參加|我有實際(?:出席|參加)|我人有到|我是.{0,9}出席(?:改選|選舉)的會員|我是.{0,9}會員[,.。;、]?當天有出席|協會會員有出席(?:改選|選舉)|我是[^，,。;；]{0,22}(?:改選|選舉)[^，,。;；]{0,5}有(?:親自)?到場(?:投票|參加)的會員|(?:一般|普通)?協會會員(?:本人|當天|那天)?(?:有|親自)?(?:到場|在場|出席)/.test(attendance));
 const asksMinutes=/(?:大會.{0,14}(?:紀錄|記錄)|(?:紀錄|記錄).{0,8}(?:大會|閉會|散會))/.test(a)&&/(?:閉會|散會|大會已開完|大會已開過|那天大會|當天大會|過了那次大會|報主管機關|報縣府|紀錄又最晚)/.test(a);
 const minutes=asksMinutes||!!(continuation&&prior.minutes);
 const known=selected|| (absent?'absent':present?'present':continuation?prior.attendance:null);
 if(!known&&!minutes&&!/(?:不確定|還不知道|說不清|有沒有|有參加和沒有出席|書面.{0,12}(?:提出|送|反映)|向誰.{0,8}(?:提出|反映|寫信))/.test(a))return null;
 const minuteStep=['大會紀錄另算','會員（會員代表）大會紀錄從實際閉會日起算，在 30 日內向團體主管機關報備，不從選舉結果公告或異議送出日算。此項是團體的程序，與出席人能否異議是兩件事。'];
 const withdrawnDay=continuation&&!leadingDayCorrection.test(a)&&!/(?:宣布|公告|公布)(?:到今天|到現在|至今)(?:是|已(?:經)?)?第?[0-9一二三四五六七八九十]+(?:日|天)/.test(a)&&!/(?:已經|已|確實)(?:超過|逾)(?:結果)?(?:宣布|公告|公布)/.test(a)&&/(?:不是|並非|還沒滿|未滿|不到|可能|大約|大概)(?:結果)?(?:宣布|公告|公布)?(?:後)?第?[0-9一二三四五六七八九十]+(?:日|天)|(?:第幾天|第幾日|日期)(?:還沒|不確定|未知|還不清楚)/.test(a);
 const day=withdrawnDay?null:elapsed(a,continuation)??((hasBallot&&known&&/宣布(?:後)?第/.test(a))?elapsed(a.replace(/宣布(?:後)?第/,"結果宣布後第"),false):null)??(continuation?prior.day:null);
 const first=!known?'只需確認：當事人有沒有出席參加這場選舉？有出席參加才可用第25條當場異議，或於結果宣布日起 15 日內書面向協會提出；沒出席參加則不能直接用這項程序。':known==='absent'?'你當時沒有出席，不能直接套用第25條給出席會員或會員代表的書面異議程序。保留資料，若要走其他途徑應就實際情形請團體主管機關或法律專業確認；這不等於沒有任何其他救濟。':day!==null&&day>15&&/(?:沒有|並無|無)(?:末日)?順延|沒有延假/.test(a)?'依已知第 '+day+' 天且沒有順延，已超過第25條的 15 日書面異議期。仍可保留當場提出的證明，不等於其他救濟一律失效。':day!==null&&day>15?'如果第 '+day+' 天是依實際日期算出的日數，通常已超過結果宣布日起 15 日的書面異議期；請核對宣布日期與末日是否依法順延。若曾當場提出就保留證明，勿認定其他救濟一律失效。':(day!==null?'結果宣布後第 '+day+' 天，依所述仍在通常的 15 日內。':withdrawnDay||/不知|不確定/.test(a)&&/宣布/.test(a)?'先只確認實際宣布結果的日期；不知道這一天，不能判定是否已過期。':'')+'可以在結果宣布日起 15 日內，以書面向辦理選舉的協會提出，不是送縣府。現場發現時也可當場向主席或主持人提出。';
 const steps=[...(minutes&&!known?[minuteStep]:[]),['協會這一場',first],['收件後與仍有爭議','協會收到依第25條提出的異議書後 15 日內查明，並書面回覆。異議人仍有爭議可向法院起訴。紙本選票由主席與監票員驗簽包封，交協會保管。'+(/銷毀|拆封|保存選票|保管選票/.test(a)?' 不能因書面異議期屆滿就銷毀；無爭訟時也須保存至該任期屆滿且改選完成。':'')+(/打電話|電話反映|口頭反映/.test(a)?'電話可以先詢問，不代替會後正式書面異議。':/口頭跟主席|口頭向主席|光跟主席說/.test(a)?'會後只口頭或電話詢問，不能代替正式書面異議。':'')+(/改.{0,4}(?:當選|名單)|更改結果/.test(a)?'沒有收到回覆也不能自行改寫當選名單或宣告選舉無效；留存異議書、收件與結果資料，循適用程序處理。':'')]];
 if(minutes&&known)steps.push(minuteStep);
 if(coupled)steps.push(['普通合作社另場','出席的選舉人或被選舉人，在會議主席宣布結果時當場提出；未出席者在會議後 3 日內書面向主管機關提出，郵寄以郵戳為準。不可把協會的 15 日搬用到這一場。']);
 if(known==='absent'||/保留|保全|拆票|驗票/.test(a))steps[minutes&&!known?2:1][1]+=' 保留合法取得的通知、公告、原始訊息與收件證明，記下日期與具體爭議。選票由協會依法包封保管，不自行拆票或帶走原件。向縣府反映或由機關收件，不等於選舉無效。';
 if(known==='present'&&/(?:只|只有|僅).{0,6}(?:跟|向|對)?(?:監票|監票員).{0,7}(?:說|提|講|反映)/.test(a))steps.push(['只跟監票員反映不當然是正式當場異議','確認是否有在會場向主席或主持人提出，或已轉達並有紀錄。若尚在宣布結果後十五日內，依規定以書面向團體提出並留收件證明。']);
 return {direct:true,guarded:true,title:'先確認哪一場選舉及出席身分，再算書面異議期限',category:'一般協會｜選舉或罷免異議',
 summary:minutes&&!known?minuteStep[1]+' '+first:first,steps,refs:[{title:'人民團體選舉罷免辦法第25、26條',source:election},...(minutes?[{title:'人民團體會務輔導辦法第12條：大會紀錄報備',source:minutesLaw}]:[]),...(coupled?[{title:'合作社選舉罷免辦法第37條',source:coopLaw}]:[])],
 context:{kind:'association-election-result',day,attendance:known,minutes},questionState:{focus:'compound'},...(!known?{choiceHeading:'當事人有出席參加這場選舉嗎？',choices:[{label:'有出席參加',question:'櫃檯確認協會選務出席:present'},{label:'沒有出席參加',question:'櫃檯確認協會選務出席:absent'}]}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else {
 root.verifiedAssociationElectionResultObjection=route;
 root.verifiedDatedAssociationElectionObjection=(input,prior)=>{
   const t=String(input||'').normalize('NFKC').replace(/\s+/g,'');
   if(/合作社|信合社|公會|罷免|個資|名冊|修章|財務|通訊|電子|解散/.test(t))return null;
   const a=route(t,prior);
   if(!a||!(a.context.day!==null||/不知|不確定/.test(t)&&/宣布/.test(t)&&/書面異議期/.test(t)))return null;
   return a;
 };
}
})(typeof window!=='undefined'?window:globalThis);

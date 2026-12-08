(function(root){
'use strict';
const audit='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050121';
const act='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112';
// A report sent to supervisors is not the same act as a notice or a filing.
function actualLeadTime(q){
 if(!/合作社/.test(q)||!/社員(?:代表)?(?:大會|年會)|社員.{0,8}開年會/.test(q)||
    !/帳都做好|(?:去年的?那本|年底那本|去年那包)帳|決算|年度(?:報告|會計|書類|財務|報表)|法定書類/.test(q)||
    /定期查帳|查帳報告|改期|延期|未經承認|五分之一|選舉|提前到|通知日期變更|[0-9]月[0-9]|[0-9]月[一二三四五六七八九十]|[0-9]\/\d/.test(q))return null;
 const t=q.replace(/(?:不是|並非|不)(?:問|在問)(?:會議)?(?:給)?(?:社員)?(?:的)?通知(?:社員|期限)?(?=[,、。;!?]|$)/g,'');
 const send=/(?:(?:送|給|交|提).{0,10}監事|給監事看)/;
 if(!send.test(t))return null;
 const ask=/幾[日天]|多久|最晚|最遲|有沒有趕上|趕得(?:上|及)|夠不夠|太晚|晚不晚|是否.{0,6}(?:來得及|合規|及時|達到)|期限/.test(t);
 if(!ask)return null;
 const regular=/(?:年度|例行|定期)社員大會|社員(?:開)?年會|社員(?:大會)?(?:是|仍是)(?:例行|定期)/.test(t)&&!/(?:不是|並非)(?:年度|例行|定期)|臨時社員大會/.test(t);
 const extra=/(?:確實|依法|另外|另行|另)(?:另行|額外|正式)?(?:召集|開|召開|召)(?:的)?臨時社員大會/.test(t)&&!/(?:不是|並非|不確定|還沒確認).{0,9}臨時社員大會/.test(t);
 const lead='(?:開會前|(?:大會|年會|會議)前|會前)(?:至少|只有|第|才)?([0-9]{1,2}|[一二兩三四五六七八九十]{1,3})(?:天|日)';
 const divider=/[。;!?]/;
 const contact=/(?:書面|議程).{0,10}通知社員|通知社員/;
 const number=s=>{const d='零一二三四五六七八九';if(/^\d+$/.test(s))return +s;const x=s.replace(/兩/g,'二');return x.includes('十')?(x.split('十')[0]?d.indexOf(x.split('十')[0]):1)*10+(x.split('十')[1]?d.indexOf(x.split('十')[1]):0):d.indexOf(x);};
 const collect=(kind)=>{
   const seen=new Set();
   for(const part of t.split(divider))for(const m of part.matchAll(new RegExp(lead,'g'))){
     const rest=part.slice(m.index+m[0].length).split(new RegExp(lead))[0].split(/同一天|同天|當天/)[0];
     const clause=rest.split(',').filter(Boolean)[0]||'';
     if(!/(?:可以|可不可以|能不能|如果|假設|不用|不必|才可以|天是否)/.test(clause)&&kind.test(clause))seen.add(number(m[1]));
   }
   return seen.size===1?[...seen][0]:null;
 };
 let auditDays=collect(send);
 // Common wording states the meeting is N days away and the audit packet is sent now.
 // Do not equate a later notice, a planned action or an ambiguous date with actual delivery.
 const todayLead=t.match(/(?:社員(?:代表)?大會(?:還有|還剩)|(?:離|距離)(?:例行|定期|年度)?社員(?:代表)?大會(?:只剩|剩|還有))([0-9]{1,2}|[一二兩三四五六七八九十]{1,3})(?:天|日)[,，](?:(?:現在|今天)(?:才|就|已|已經)?(?:把)?[^,，。;!?]{0,38}|(?:時)?(?:已經|已|就)[^,，。;!?]{0,20})(?:交給|送給|送到|送|交|給)監事/);
 const nineDaysLeft=t.match(/(?:離|距離)(?:例行|定期|年度)?社員(?:代表)?大會(?:只剩|剩|還有)([0-9]{1,2}|[一二兩三四五六七八九十]{1,3})(?:天|日)時(?:才|就|已)(?:交給|送給|送到|送|交|給)監事/);
 const oralMatch=todayLead||nineDaysLeft;
 const oral=oralMatch&&!/(?:打算|預計|準備|尚未|還沒|想要|才要|只要|可能|還可以)/.test(oralMatch[0])?oralMatch[1]:null;
 if(auditDays===null&&oral&&!new RegExp(lead).test(t))auditDays=number(oral);
 let noticeDays=collect(contact);
 if(noticeDays===null&&auditDays!==null&&/(?:同一天|同天|當天)(?:也|另|才)?[^。;!?]{0,14}通知社員/.test(t))noticeDays=auditDays;
 const nearNotice=contact.test(t);
 const writtenNotice=/(?:書面.{0,10}通知社員|通知社員.{0,10}書面)/.test(t)&&!/(?:沒有|未|不曾|不是)(?:用|以)?書面/.test(t);
 const noticeContents=/(?:事由|理由)(?:和|及|、|與)?(?:提議事項|提案|議程)|(?:提議事項|提案|議程)(?:和|及|、|與)?(?:事由|理由)/.test(t)&&!/(?:沒有|沒(?:有)?附|未(?:附|載)|欠缺)(?:召集)?(?:事由|理由|提議事項|提案|議程)/.test(t);
 const returnsAudit=/(?:監事(?:會)?[^。;!?]{0,34}(?:送回|送還|交還|還給|給回|交回)|(?:送回|送還|交還|還給|給回|交回)[^。;!?]{0,9}理事會)/.test(t);
 const clearlyUnapproved=t.split(/[,。;!?]/).some(x=>/^(?!.*(?:假設|如果|如果說|要是|假如|若是|倘若|不是|並非))(?=.*(?:決算(?:案)?|年度書類|年度報表))(?=.*(?:還沒|未|沒有|沒)(?:正式)?(?:承認|通過|表決))/.test(x)&&!/(?:承認|通過|表決)(?:之|以)?後/.test(x))
  && !/(?:但|不過|後來|現在)(?:已|已經)(?:正式)?(?:承認|通過|表決)/.test(t);
 const auditReturnRef={title:'合作社監事監查規則第6條之2：會前三日送還',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050122&flno=6-2'};
 const returnSummary='決算審核報告及原書類至少於開會3日前送還理事會。';
 const filesAsked=/報備|備查|向縣府報|直接(?:給|送)縣府|承認後.{0,16}(?:幾天|幾日|多久|報)|書面.{0,8}報主管/.test(t);
 const auditResult=extra?'依法另召的臨時社員大會，不硬套例行會前10日的送審規則。':auditDays===null?'例行社員大會至少要在開會10日前把年度書類送監事會審核。':
  (regular?'依例行社員大會計算，':'如果這是例行社員大會，')+'會前'+auditDays+'日才送監事會，'+(auditDays<10?'未達10日要求。':'已達10日的提前要求；仍要完成監事審核。');
 const noticeResult=noticeDays===null?'通知社員是另一件事，由理事會於開會7日前書面通知，並載明召集理由及提議事項。':
   '會前'+noticeDays+'日通知社員，'+(noticeDays>=7?(writtenNotice&&noticeContents?'依你所述已書面通知並附事由及議程，時間也已達7日要求。':'時間已達7日要求；'+(writtenNotice?'已用書面，再確認是否載明召集事由及提議事項。':noticeContents?'已附事由與議程，再確認是否以書面通知。':'請確認書面通知並載明召集事由及提議事項。')):'不到7日，時間不足。');
 const steps=[['送監事會不是報縣府',auditResult+'法定書類先經監事會審核，再提社員大會。'+(!regular&&!extra?'若確實依法另召臨時社員大會，第36條第1項另有例外。':'')]];
 if(nearNotice)steps.push(['通知社員則按七日另計',noticeResult]);
 if(returnsAudit)steps.push(['監事會的審核報告另有會前三日',returnSummary+'審核完畢後，由全體監事連署，連同理事會原送的書類一併送還；不要把這個期限當成通知社員或會後報備的期限。']);
 if(filesAsked||clearlyUnapproved)steps.push(['正式承認後才報備',(clearlyUnapproved?'目前尚未表決或承認，不得記成已承認，也還沒有開始算報備期限。':'')+'從社員大會正式承認後起算一個月內，以書面報該管主管機關備查，不是固定30天。']);
 return {direct:true,guarded:true,category:'普通合作社｜年度書類送審及社員通知',title:'看送監事與通知社員各是會前幾天',summary:[auditResult,nearNotice?noticeResult:'',returnsAudit?returnSummary:'',clearlyUnapproved?'決算未正式承認，還沒有開始算一個月。':filesAsked?'年度書類正式承認後一個月內書面報備。':''].filter(Boolean).join(' '),steps,
   refs:[{title:'合作社法第36條：年度書類送監事及會後報備',source:act},...(nearNotice?[{title:'合作社法第46條：社員大會書面通知',source:act}]:[]),...(returnsAudit?[auditReturnRef]:[])],auditLeadContext:{kind:'coop-annual-audit-lead',regular,extra},questionState:{focus:'compound',domain:'annual-finance-filing'}};
}

// The supervisors' return of their report has its own actor, clock and recipient.
function actualAuditReturn(q,prior){
 if(!q||q.length>350||/信用合作社|信合社|儲蓄互助社|公會|工會|一般協會|兩家|兩場|帳目審查|定期查帳|改期|延期|退社|股金|還股金/.test(q))return null;
 const clean=q.replace(/(?:不是|並非|不)(?:要)?(?:在)?問?(?:理事(?:會)?(?:什麼時候)?(?:送|交|給)監事|監事(?:會)?(?:什麼時候)?收件)(?=[,，。;；]|$)/g,'');
 const explicit=/合作社/.test(clean)&&/(?:社員(?:代表)?大會|年會|年度大會)/.test(clean);
 const correction=prior?.kind==='coop-annual-audit-return'&&/^(?:更正|修正)[,，:：]?/.test(clean);
 if(!explicit&&!correction)return null;
 const day='([0-9]{1,2}|[一二兩三四五六七八九十]{1,3})(?:天|日)';
 const anchor='(?:距(?:離)?(?:普通|一般)?(?:社員(?:代表)?)?(?:大會|年會)(?:只剩|還剩|還有|剩)|(?:社員(?:代表)?大會|年會)(?:開會)?前|(?:要開年會|開大會|開會)前(?:剩|還有)?|(?:大會|會議|年會)前|會前)';
 const returnActor=/(?:監事會|監事(?:們)?).{0,21}(?:送還|送回|交還|還回|給回|交回|還給|還)(?:.{0,22})理事(?:會)?|(?:決算)?審核報告[^。;；！？!?]{0,18}(?:送還|送回|交還|還回|還給)理事(?:會)?/;
 const returnAfter=/(?:已經|已|才|就){1,3}(?:把(?:原表|報告|原書類|原文件)(?:(?:和|及|連同)(?:原表|報告|原書類|原文件))?)?(?:送還|送回|交還|還回|還給|還)理事(?:會)?/;
 const simple=!/(?:書面)?通知社員|(?:理事會|理事).{0,14}(?:送|交|給)監事/.test(clean);
 const number=x=>{if(/^\d+$/.test(x))return +x;const d='零一二三四五六七八九',v=x.replace(/兩/g,'二');if(!v.includes('十'))return d.indexOf(v);const [l,r]=v.split('十');return(l?d.indexOf(l):1)*10+(r?d.indexOf(r):0);};
 const unique=new Set();
 for(const m of clean.matchAll(new RegExp(anchor+'(?:第|只剩|只有|才)?'+day,'g'))){
  const after=clean.slice(m.index+m[0].length).split(new RegExp(anchor))[0].split(/[。;；！？!?]/)[0];
  const before=clean.slice(0,m.index).split(/[。;；！？!?，,]/).at(-1);
  const action=before+after;
  if(/(?:^(?:想|要|打算|預計|如果|擬)|不是|沒有(?:送|還)|還沒(?:送|還)|沒有要還|預計|打算)/.test(after))continue;
  if((returnActor.test(action)||(correction||simple&&returnActor.test(clean))&&returnAfter.test(after))&&!/(?:給|通知)社員|(?:送|交|給)監事(?:會)?審核/.test(after.split(/[，,]/)[0]))unique.add(number(m[1]));
 }
 const recognizedReturn=returnActor.test(clean)||correction&&returnAfter.test(clean);
 if(!recognizedReturn||unique.size!==1||[...unique][0]<0)return null;
 if(/其他問題|換題|另問/.test(clean)&&correction)return null;
 const days=[...unique][0];
 const primary='會前'+days+'日送還理事會，'+(days>=3?'符合至少3日前送還的時點。':'未達至少3日前送還理事會的要求。');
 // Do not let timely delivery imply the missing signatures or documents were supplied.
 const assertions=clean.split(/[,。;!?]/).filter(x=>!/^(?:如果|若|假設|要是|能不能|請問|怎麼)/.test(x));
 const noNegatedAssertion=x=>!/(?:不是|並非)(?:只有|僅有|沒|未)|後來(?:已|補)/.test(x);
 const signNo=assertions.some(x=>noNegatedAssertion(x)&&/(?:只有|僅(?:有)?)(?:監事會)?(?:召集人|主席|一人)(?:有)?簽|(?:少|缺)(?:了)?(?:一|兩|二)(?:位|名)?監事.{0,4}(?:簽|連署)|(?:還沒|未|沒有)(?:全體|全員)連署/.test(x));
 const signYes=assertions.some(x=>!/(?:沒有|還沒|未|不是|不曾)(?:全體|全員)/.test(x)&&/(?:全體監事|監事全體|全員)(?:都)?(?:已)?(?:完成)?(?:簽|連署)/.test(x));
 const originalNo=assertions.some(x=>noNegatedAssertion(x)&&/(?:未|沒(?:有)?)(?:隨附|檢附|附上?|帶回|送還)(?:理事(?:會)?的?)?原(?:書類|資料|文件|表)/.test(x));
 const signature=signNo&&!signYes?'只有主席或部分監事簽署，不符全體監事連署要求。':signYes&&!signNo?'全體監事已簽，符合連署這一項。':'';
 const original=originalNo?'沒有一併送還原書類，不符合書類要求；送還時點符合也不能代替。':'';
 const steps=[['這是監事會的送還，不是理事會送審','決算審核完畢後，由監事會製作報告，全體監事連署，連同理事會原送的年度書類，在大會開會至少3日前一併送還理事會。']];
 if(signature)steps.push(['連署另外判斷',signature]);
 if(original)steps.push(['原書類另外判斷',original]);
 const hasOtherClock=/(?:書面)?通知社員|(?:理事會|理事).{0,14}(?:送|交|給)監事|(?:送|交|給)監事(?:會)?審核/.test(clean);
 const related=hasOtherClock?actualLeadTime(clean):null;
 const distinctNotice=/(?:社員通知|通知社員).{0,12}(?:代替|替代|取代|通用)|(?:能|可)(?:不)?(?:能|以)?(?:用|拿)(?:它|這個|送還報告).{0,8}(?:代替|替代|取代)/.test(clean)&&/(?:七|7)(?:日|天).{0,10}(?:社員通知|通知社員)/.test(clean);
 if(hasOtherClock&&!related&&!distinctNotice)return null;
 if(distinctNotice)steps.push(['通知社員不能用送還理事會代替','是不同收件對象與程序。依合作社法第46條，另於開會七日前書面通知社員，載明召集事由和提議事項。']);
 if(related)steps.push(...related.steps.filter(([label])=>!label.includes('審核報告另有')));
 const filing=/報主管機關|報備|備查|給縣府|交縣府|報縣府|可(?:以|能)直接報/.test(clean);
 const notApproved=/(?:還沒|未|沒有|沒)(?:正式)?(?:承認|表決|通過)/.test(clean);
 if(filing&&!steps.some(([label])=>label.includes('報備')))steps.push(['與主管機關備查分開',(notApproved?'還沒經社員大會承認，不能當成已承認報備。':'送還理事會不等於已經報備。')+'年度書類由社員大會承認後，於一個月內以書面報主管機關備查。']);
 return {direct:true,guarded:true,category:'普通合作社｜監事決算報告送還',title:'監事會送還報告以大會前3日為準',summary:[primary,signature,original].filter(Boolean).join(' ')+(related?' '+related.summary:''),steps,
 refs:[{title:'合作社監事監查規則第6條之2',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050122'},...(related?.refs??[]),...(filing||distinctNotice?[{title:distinctNotice?'合作社法第46條':'合作社法第36條',source:act}]:[])],auditLeadContext:{kind:'coop-annual-audit-return'},questionState:{focus:'compound',domain:'annual-finance-filing'}};
}
// When timing and agenda are both explicit, evaluate them independently.
function annualNoticeAgenda(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/^(?:另問|換題)[:,]?/,'');
 if(!t||t.length>170||/信用合作社|信合社|工會|公會|協會|監事|理事會|原件|原書類|表決|投票|報備|承認後|十日|十天|改期|緊急|臨時|臨時動議/.test(t))return null;
 const carry=prior?.kind==='coop-annual-notice-agenda'&&/^(?:更正|修正)/.test(t);
 const spokenPaper=/(?:書面通知|開會單|通知單|那張紙|開會通知|書面)/.test(t);
 const scoped=/合作社/.test(t)&&/(?:年度|去年的帳|社員大會|決算)/.test(t);
 if(!(scoped||carry)||!spokenPaper||!/(?:算|合規|可以|合格|夠嗎|符合|怎麼辦|過嗎)/.test(t))return null;
 if(/不確定|不知道|不清楚|沒收到|還沒收到|沒有收到|只寄出|只發出/.test(t))return null;
 const dd=(t.match(/(?:提前|提早|前)([0-9]{1,2}|[一二三四五六七八九十])(?:天|日)/)||t.match(/([0-9]{1,2}|[一二三四五六七八九十])(?:天|日)前/))?.[1];
 const enough=dd?(/^[0-9]/.test(dd)?+dd:'零一二三四五六七八九十'.indexOf(dd))>=7:carry&&/(?:七|7)(?:天|日)(?:沒問題|已足|夠)/.test(t)?true:null;
 if(enough===null)return null;
 const neg=/(?:沒有|沒|未|根本沒|漏)(?:有)?(?:把|載明|列明|提到|列出|列入|列|提|寫上|寫|附)(?:要|會|的)?(?:審)?(?:去年的帳|年度)?(?:決算|去年的帳)|沒寫要審去年的帳/.test(t);
 const yes=/(?:清楚|確實|有|已)(?:列明|載明|列出|寫明)(?:召集事由)(?:與|和|及|、)(?:年度)?決算(?:案|提議事項)?/.test(t);
 if(neg===yes)return null;
 const timing=enough?'依你提供的時點，通知日數已達會前7日。':'通知日數不足會前7日。';
 const agenda=neg?'通知未列擬審議的決算提議事項，內容不完整，不能只因提早7日就認為通知合規。':'已明列召集事由及決算提議事項，就所述通知內容符合要求。';
 return {direct:true,guarded:true,category:'普通合作社｜社員大會通知',title:'通知日數和議程內容要分開看',summary:timing+agenda,steps:[['日數和通知內容是兩個要求','依合作社法第46條，召集社員大會須在會前7日以書面載明召集事由及提議事項通知社員。'],...(neg?[['下一步','先循合法程序補正通知、核對實際送達及適用會期，不把未通知的決算案當成已依法通知。']]:[])],refs:[{title:'合作社法第46條：社員大會書面通知',source:act}],auditLeadContext:{kind:'coop-annual-notice-agenda'},questionState:{focus:'compound',domain:'annual-finance-filing'}};
}
// Compose the audit clocks only when both actors have actual, separately stated dates.
function combinedAnnualClocks(q,prior){
 const x=q.replace(/^(?:另問|換題)[:,，]?/,'');
 const follow=prior?.kind==='coop-annual-clock-pair'&&/^(?:更正一下|更正|修正)[:,，]/.test(x);
 if(!x||x.length>300||/信用|信合社|儲蓄互助|公會|工會|協會|臨時|改期|延期|選舉|查帳|退社|股金|如果|假設|可能|預計|打算|不確定|能不能等|沒有收到|沒收到|沒有交還|還沒交還/.test(x))return null;
 if(!follow&&(!/普通合作社|一般合作社/.test(x)||!/(?:一年一次|例行|年度|定期)社員(?:代表)?大會/.test(x)))return null;
 const n='([0-9]{1,2}|十[一二三四五六七八九]?|[一二兩三四五六七八九])(?:天|日)';
 const sep='[^,，。;；!?！？]';
 const read=rules=>{const hits=[...new Set(rules.flatMap(v=>[...x.matchAll(new RegExp(v,'g'))].map(m=>m[1])))];if(hits.length!==1)return null;const h=hits[0].replace('兩','二');return /^\d/.test(h)?+h:h.startsWith('十')?10+('零一二三四五六七八九'.indexOf(h[1]||'零')):'零一二三四五六七八九'.indexOf(h);};
 const received=read([
  '監事(?:會)?(?:只|是|才|已|已經)?(?:在)?(?:開會前|會前|大會前)'+n+'(?:才|就|已|已經)?收到(?:年度)?(?:五種)?(?:書類|書表|決算|報表|帳)',
  '監事(?:會)?(?:不是|並非)'+n.replace('(','(?:')+'前收到[，,](?:其實|實際)?是'+n+'前'
 ]);
 const returned=read([
  '(?:原件|原書類|原表)'+sep+'{0,24}(?:在|於)?'+n+'前(?:才|就|已|已經)?(?:交還|送還|送回|還給|交回)理事會',
  '(?:送還|交還|還給|送回)理事會(?:也)?(?:不是|並非)[^，,。;；]{0,12}[，,](?:其實|實際)?是'+n+'前'
 ]);
 if(received===null||returned===null||received<0||returned<0)return null;
 const notice=read(['(?:書面通知|通知(?:單)?)'+n+'前(?:就|已)?(?:送達|收到)']);
 const missingAgenda=/(?:忘了寫|沒寫|沒列|未載明|沒有列)(?:年度)?決算(?:案|議案)?/.test(x);
 const unapproved=/(?:決算(?:案)?|會後)(?:案)?(?:還沒|沒有|沒|尚未|未)(?:正式)?(?:承認|表決|通過)/.test(x)&&!/(?:但|現在|後來)(?:已|已經)(?:正式)?(?:承認|通過|表決)/.test(x);
 const facts=[
 ['年度書類送監事','會前'+received+'日才收到，'+(received<10?'未達至少10日送監事會審核的要求。':'已達至少10日送審的時間要求；仍須完成審核。')],
 ['監事的報告與原書類送還','會前'+returned+'日送還理事會，'+(returned<3?'未達至少3日的要求。':'已達至少3日的時間要求。')+'報告仍須由全體監事連署並與原書類一併送還。']
 ];
 if(notice!==null)facts.push(['社員通知是另一個期限','會前'+notice+'日收到，'+(notice<7?'不足7日。':'日數已達7日。')+(missingAgenda?'但未列決算提議事項，內容仍不完整，先依法補正。':'仍須核對書面通知、召集理由及提議事項。')]);
 if(unapproved||/報備|備查/.test(x))facts.push(['承認與報備',(unapproved?'依你所述，決算尚未經社員大會正式承認，報備的一個月還未起算。':'一個月從社員大會實際承認決算起算。')+'理事長簽會議紀錄不能代替承認。承認後一個月內以書面報主管機關備查。']);
 return {direct:true,guarded:true,category:'普通合作社｜年度決算',title:'按各程序分開核對，不把天數混在一起',summary:facts.map(f=>f[1]).join(' '),steps:facts,refs:[{title:'合作社法第36條、第46條',source:act},{title:'合作社監事監查規則第6條之2',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050122&flno=6-2'}],auditLeadContext:{kind:'coop-annual-clock-pair'},questionState:{focus:'compound',domain:'annual-finance-filing'}};
}
function actualAuditReturnOral(q,prior){
 const t=q.replace(/^(?:另問|換題|換一題)[,，:：]?/,'');
 if(!t||t.length>410||/信用合作社|信合社|儲蓄互助社|公會|工會|協會|兩家|兩場|退社|股金|定期查帳|假設|預計|改期|延期/.test(t.replace(/不是改期/g,'')))return null;
 const corrections=t===q&&prior?.kind==='coop-audit-return-oral'&&/^(?:更正|修正)/.test(t);
 const coop=/合作社/.test(t)&&/社員(?:代表)?大會/.test(t);
 if(!coop&&!corrections)return null;
 const reg=/(?:例行|普通年度|定期|年度)社員(?:代表)?大會/.test(t);
 const special=/(?:依法|確實|另行)(?:另)?(?:召集|召開|召)(?:的)?臨時社員(?:代表)?大會/.test(t)&&!/(?:不確定|不是)臨時/.test(t);
 const draft=/報告|原案|原書類|年度資料|那份|決算/.test(t);
 const action='(?:送回|送還|還給|還回|交還|交回|返還|送還了)';
 const n='([0-9]{1,2}|[一二兩三四五六七八九十]{1,3})(?:天|日)';
 const num=s=>{if(!s)return null;if(/^\d+$/.test(s))return +s;const a=s.replace('兩','二').split('十'),d='零一二三四五六七八九';return a.length===2?(a[0]?d.indexOf(a[0]):1)*10+d.indexOf(a[1]||'零'):d.indexOf(a[0]);};
 const clock=(pieces)=>{const a=[...new Set(pieces.map(re=>t.match(new RegExp(re))?.[1]).filter(Boolean).map(num).filter(x=>x>=0))];return a.length===1?a[0]:null;};
 if(!draft||!new RegExp(action).test(t)||/(?:尚未|還沒有|還沒|沒有)(?:把.{0,8})?(?:送還|送回|還給|交還)/.test(t))return null;
 const days=clock([
  '(?:監事(?:會|那份|的報告|報告)?[^,，。;；!?]{0,24})(?:開會前|大會前|會前|提前(?:了)?|提早(?:了)?)'+n+'[^,，。;；!?]{0,30}'+action,
  '(?:監事(?:會|那份|的報告|報告)?[^,，。;；!?]{0,24})'+n+'前[^,，。;；!?]{0,30}'+action,
  '(?:社員(?:代表)?大會|開會)前'+n+'[^,，。;；!?]{0,30}'+action,
  '倒數(?:只有|只剩)'+n
 ]);
 if(days===null)return null;
 const received=clock([
  '(?:社員(?:代表)?大會|開會|會)前'+n+'[^,，。;；!?]{0,16}(?:送|交|給)[^,，。;；!?]{0,10}監事',
  '理事會[^,，。;；!?]{0,16}'+n+'前[^,，。;；!?]{0,15}(?:給監事|送[^,，。;；!?]{0,7}監事|交[^,，。;；!?]{0,7}監事)'
 ]);
 const noticed=clock(['(?:會前|提前|開會前)'+n+'[^,，。;；!?]{0,6}通知(?:社員)?',n+'前(?:才|已|就)?(?:以書面)?通知(?:社員)?','書面通知'+n+'前']);
 const noAgenda=/漏(?:列|寫)|沒(?:有)?(?:列|寫|載明)(?:去年的?|年度)?決算/.test(t);
 const noAccepted=/(?:未|沒有|沒)(?:正式)?(?:表決|承認|通過)/.test(t)&&!/(?:其實|已|已經)(?:正式)?(?:承認|表決|通過)/.test(t);
 const record={kind:'coop-audit-return-oral',cooperative:true,regular:corrections?prior.regular:reg,extra:corrections?prior.extra:special,
   received:received??(corrections?prior.received:null),noticed:noticed??(corrections?prior.noticed:null),days,noAgenda:noAgenda||!!(corrections&&prior.noAgenda),noAccepted:noAccepted||!!(corrections&&prior.noAccepted),
   filing:/報備|備查|正式報/.test(t)||!!(corrections&&prior.filing)};
 const steps=[['監事送還報告和原書類','會前'+days+'日送還理事會，'+(days>=3?'符合至少3日前送還的時點。':'未達至少3日前送還的要求。')+'審核報告須由全體監事連署並連同原書類送還；不能只看簽名日。']];
 if(record.received!==null)steps.push(['理事會初次送監事會審核',record.extra?'依法另召臨時社員大會，不能硬套例行會的十日前初送；不等於免除決算審核。':
   (record.regular?'例行社員大會，':'如果是例行社員大會，')+'會前'+record.received+'日初送，'+(record.received>=10?'達至少10日前的日數。':'未達至少10日前的日數。')+(record.regular?'':'依法另召臨時大會另有例外。')]);
 if(record.noticed!==null||record.noAgenda)steps.push(['書面通知及議程另核',(record.noticed!==null?'會前'+record.noticed+'日通知，'+(record.noticed<7?'未達7日前。':'日數達7日前。'):'應在會前7日書面通知。')+(record.noAgenda?'未載決算提議事項，通知內容也不完整，先依法補正。':'仍要用書面載明召集事由及提議事項。')]);
 if(record.filing||record.noAccepted)steps.push(['決算承認與備查另計',(record.noAccepted?'沒有正式承認，不得記成通過或以已承認報備。備查的一個月尚未起算。':'要由大會正式承認才開始計算。')+'從正式承認起算，一個月內書面報主管機關備查。']);
 return {direct:true,guarded:true,category:'普通合作社｜年度決算送審與通知',title:'先核監事報告三日前送還，再分開查其他時點',summary:steps[0][1],steps,refs:[{title:'合作社監事監查規則第6條之2',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050122&flno=6-2'},{title:'合作社法第36條、第46條',source:act}],auditLeadContext:record,questionState:{focus:'compound',domain:'annual-finance-filing'}};
}
function route(raw,prior){
 const notice=annualNoticeAgenda(raw,prior);if(notice)return notice;
 const q=String(raw||'').normalize('NFKC').replace(/\s+/g,'');
 const combined=combinedAnnualClocks(q,prior);if(combined)return combined;
 const returned=actualAuditReturn(q,prior);if(returned)return returned;
 const oralReturn=actualAuditReturnOral(q,prior);if(oralReturn)return oralReturn;
 const follow=prior?.kind==='coop-annual-audit-lead'&&!prior.extra&&!/通知|理事會|查帳|信用|公會|協會|(?:不(?:是|再)|沒(?:有)?)(?:要)?(?:送|交)|其他事|換題/.test(q)
    &&q.match(/^(?:更正|修正|改一下)[,，:：]?(?:其實|我說的是|實際|只有|只改)?(?:是|在)?(會前|開會前|大會前)?([1-9][0-9]?|[一二兩三四五六七八九十]{1,3})(?:日|天)(?:前)?(?:就|才|已經|已|有){0,4}(?:送|交)(?:經|給|到)?監事(?:會)?(?:審核)?(?:了)?(?=[,，。;!?？]|$)/);
 if(follow){
   const prefix=prior.regular?'普通合作社例行社員大會，':'普通合作社社員大會，';
   const answer=actualLeadTime(prefix+'年度書類會前'+follow[2]+'日送監事會，期限有沒有趕上？');
   if(answer&&!follow[1]){
    return {...answer,title:'先確認修改的天數是不是以大會日倒算',
     summary:'你說的 '+follow[2]+' 天，是「開會前」還是「從今天往前算」？如果是開會前，'+answer.summary};
   }
   if(answer)return answer;
 }

 if(!q||q.length>520||!/合作社/.test(q)||/信用合作社|信合社|儲蓄互助社|公會|工會|一般協會|選舉異議|退社|股金|我(?:想|要)查閱|債權人.{0,5}查|請求查閱|可以查閱|想閱覽|董事監察人/.test(q))return null;
 const explicitLead=actualLeadTime(q);if(explicitLead)return explicitLead;
 const strip=(s,p)=>s.replace(p,'');
 const withoutDeniedAudit=strip(q,/(?:不是|不是要|不問|並非|不想|不要|非)(?:要)?(?:在)?(?:問|辦|報|送)?(?:合作社的)?(?:定期|年度|上年度|那份|的){0,3}(?:查帳|查賬)(?:報告書?|資料)?[^,，。;；]{0,14}?(?=[,，。;；]|我只|而是|只要|$)/g);
 const hasReport=/(?:定期|年度|上年度|去年).{0,7}(?:查帳|查賬)|(?:查帳|查賬)(?:的)?報告|合作社帳目審查辦法/.test(withoutDeniedAudit);
 const action=/什麼時候|哪時|何時|期限|最晚|最慢|多久|幾天|一個月|1個月|三個月|[^位]誰|報(?:送|哪|給|縣|主管)|送(?:哪|給|縣|主管)|看(?:誰|哪)|陳報|抽查|起算|要準備什麼/.test(q);
 if(!action)return null;
 const lawPart=withoutDeniedAudit.replace(/(?:不是|不問|並非|不想問|不要問)(?:要問|問)?[^,，。;；]{0,30}(?:書類|報表)[^,，。;；]{0,5}(?=[,，。;；]|而是|$)/g,'');
 const reports=q.split(/[,，。;；!?！？]/).filter(x=>!/^(?:若|如果|假如|倘若|假設|可以|能不能|能否|可否|是否|是不是)/.test(x));
 const factual=reports.filter(x=>!/(?:如果|假如|倘若|假設|若)[^,:：]{0,18}(?:獲得|承認|通過)/.test(x)).map(x=>x.replace(/(?:承認|通過)(?:之|以)?後.*$/,'')).join('，');
 const definiteUnapproved=/(?:年度(?:財務)?(?:書類|書件|帳表|文件|報表|決算)|年度書表|去年的?那(?:本|包)?帳|年終帳)[^,，。;；]{0,12}?(?:沒有(?:獲(?:得)?|正式)?|沒(?:有)?(?:獲(?:得)?|正式)?|未(?:獲(?:得)?|正式)?|尚未(?:獲(?:得)?|正式)?)(?:承認|通過)|(?:沒(?:有)?|未|尚未)(?:正式)?(?:承認|通過)(?:該|那份)?年度(?:財務)?(?:書類|書件|帳表|文件|報表|決算)|年度(?:書類|書件|帳表|文件|報表|決算)[^,，。;；]{0,12}(?:遭|被)(?:否決|退回)|(?:去年那本帳|上年度決算)[^,，。;；]{0,7}大會不給過/.test(factual)&&!/(?:不是|並非)(?:沒(?:有)?|未)(?:獲(?:得)?)?(?:承認|通過)|(?:但|不過|後來|現在).{0,6}(?:已|已經)(?:獲(?:得)?|依法|正式)?(?:承認|通過)/.test(factual);
 const books=/(?:第36條|第三十六條|年度(?:財務)?書類|法定書類|業務報告.{0,8}資產負債)/.test(lawPart)||!hasReport&&/普通合作社|一般合作社/.test(q)&&definiteUnapproved;
 if(books&&!hasReport&&definiteUnapproved&&/社員(?:代表)?大會|大會/.test(q)){
  const regular=/定期社員大會|年度社員大會|例行社員大會/.test(q)&&!/(?:不是|並非)(?:例行|年度|定期)|(?:真正|實際|另召|依法召集的)臨時社員大會/.test(q), extraordinary=/臨時社員大會/.test(q)&&!/(?:不是|並非)(?:要辦)?臨時社員大會/.test(q);
  const prior=q.match(/會前(?:也)?(?:只有|僅|才)?([1-9]|[一二兩三四五六七八九])(?:日|天).{0,8}(?:送|交|給)監事/);
  const steps=[['照實留存會議紀錄','不要把未表決、否決或未承認的年度書類寫成已承認。先保留實際議案、表決和會議紀錄，由理事會補正並依法再提社員大會。'],
   ['只有正式承認後才算一個月','《合作社法》第36條的年度書類，要從社員大會實際承認後的一個月內，以書面向該管主管機關備查；不是依本次閉會日、監事審查日或先送文件的日期起算。']];
  if(regular&&prior)steps.push(['定期社員大會：不足十日','依第36條，年度書類原則至少在社員大會開會十日前送經監事會審核。你說的不足十日不符定期大會的提前要求；勿自行倒填或把它當成臨時大會。']);
  else if(extraordinary&&/(?:十|10)日|十天|10天|監事/.test(q))steps.push(['真正另召的臨時社員大會有例外','第36條對臨時社員大會另有例外，不能硬套定期大會的十日前規定，也不能推成所有文件一概不必審。']);
  return {direct:true,guarded:true,category:'普通合作社｜年度書類',title:'已開會但未承認，不起算一個月',summary:'不能報成已承認，也還沒開始算一個月。社員大會有開完，不等於承認年度書類。',steps,refs:[{title:'合作社法第36條',source:act}],questionState:{focus:'compound',domain:'annual-finance-filing'}};
 }
 if(!hasReport&&!books)return null;
 const inspected=/抽查|派員查帳/.test(q);
 const steps=[],refs=[];
 if(hasReport){
  steps.push(['定期查帳報告：監事會查帳，經大會承認再陳報','監事會查帳後製作報告並由全體監事連署，連同相關書類，至少於社員大會或社員代表大會開會 3 日前送還理事會。經社員大會或社員代表大會承認後，合作社連同第4條相關書類，於業務年度終了後 3 個月內向原主管機關陳報，不從大會承認日另起算一個月。']);
  if(inspected)steps.push(['主管機關另有實地抽查','依第11條，主管機關以查帳報告與書類為依據，實地抽查合作社總數至少十分之一，並通知抽查結果。這不是要求每個合作社自行抽查自己。']);
  refs.push({title:'合作社帳目審查辦法第4、6、7、11條',source:audit});
 }
 if(books){
  steps.push(['年度法定書類：從承認日算','依合作社法第36條，年度業務報告、資產負債表等該條書類，應在社員大會承認後 1 個月內，書面報原主管機關備查；不是按固定 30 日，也不是從業務年度終了起算。']);
  refs.push({title:'合作社法第36條',source:act});
 }
 return {direct:true,guarded:true,category:'一般合作社｜定期查帳與年度法定書類',
 title:'兩種報送事項，分開找起算點',
 summary:[hasReport?'定期查帳報告：業務年度終了後 3 個月內，陳報原主管機關。':'',books?'第36條年度書類：社員大會承認後 1 個月內，書面報原主管機關備查。':''].filter(Boolean).join(' '),
 steps,refs,questionState:{focus:'compound',domain:'annual-finance-filing'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCooperativeAnnualAuditDeadlines=route;
})(typeof window!=='undefined'?window:globalThis);

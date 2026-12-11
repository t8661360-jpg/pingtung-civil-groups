(function(root){
'use strict';
const assoc={title:'人民團體法第25、26、27、29、31、42條：會議、通知、修章及委託',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const guide={title:'人民團體會務輔導辦法第10至12、16條：名冊、通知、紀錄及出席',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'};
const moi={title:'內政部台內社字第8735076號：大會延期及名冊',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220065'};
const video={title:'內政部：視訊會議須依章程及選務法規',source:'https://www.moi.gov.tw/News_Content.aspx?n=9&s=279373'};
const dateRule={title:'內政部：會議通知發送方式、可取閱及舉證',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256749&sms=12360'};
const coopLaw={title:'合作社法第36、46、48、50、51條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const types={assembly:'會員（代表）大會',board:'理事會',supervisor:'監事會',joint:'理監事聯席會議'};
const normalize=s=>String(s??'').normalize('NFKC').replace(/\s/g,'');
const dateRe=/(?:(民國|西元)?(\d{2,4})年|(明年|今年))?(\d{1,2})(?:月|[\/-])(\d{1,2})(?:日|號)?/g;
const hanNum=s=>{const m={'〇':0,'零':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};if(s.includes('十')){const [a,b]=s.split('十');return (a?m[a]:1)*10+(b?m[b]:0)}return [...s].map(x=>m[x]).join('')};
const numericDays=t=>t.replace(/([〇零一二兩三四五六七八九十]{1,3})(?=月|日|號)/g,(_,s)=>String(hanNum(s)));
const newDateMissing=/(?:新(?:的)?(?:會議)?日期|新會期|改定日期|改到哪天|改到幾號).{0,7}(?:還沒|尚未|未|沒|不曾)(?:選|定|決定|確定|確認|訂|排|敲定)|(?:新(?:的)?(?:會議)?日期|新會期)(?:未定|不確定)|只(?:知道|有).{0,8}(?:原訂|原定|舊日期)/;
function dateInfo(t){
 t=numericDays(t);
 const q=t.replace(/[；;]會議確認:[^；;]+/,'');const hits=[...q.matchAll(dateRe)];
 const marks=hits.map((m,i)=>{
   const before=q.slice(Math.max(i?hits[i-1].index+hits[i-1][0].length:0,m.index-24),m.index).split(/[，,。；;、？！?]/).at(-1)||'';
   const after=q.slice(m.index+m[0].length,m.index+m[0].length+16).split(/[，,。；;、？！?]/)[0];
   const rejected=/(?:不是|並非|不選|不要|排除|不是改到|而非|不是改為|不是改|不改|沒改)$/.test(before);
   const old=/(?:原訂|原定|舊日期|舊會期|原本|上次(?:通知)?是|原會議日期|只寫|只填|僅寫|僅填)(?:僅|只有|定在|在|是|的|為|敲在|原是|本來|當初)?$/.test(before)||/^(?:是|才是|為)(?:原訂|原定|舊(?:的)?日期|舊會期)/.test(after);
   const confirmed=/(?:新(?:的)?日期|新會期|改定日期)(?:確定|確認|最後|正式)?(?:是|為|排在|定在)?$/.test(before)||/^(?:才是|是|為)(?:新(?:的)?日期|新會期)/.test(after)||/(?:改到|延到|延至|提前到|改為|順延到|挪到|挪成|改至|要改成|改成|改|已確定|確定|確認是)(?:日期)?$/.test(before);
   return {m,old,rejected,confirmed,tentative:/(?:暫定|先暫排|可能排在|初步訂)$/.test(before)};
 });
 const valid=marks.filter(x=>!x.rejected&&!x.old);
 const specific=valid.filter(x=>x.confirmed);
 if(newDateMissing.test(t)&&!specific.length)return null;
 const selected=specific.at(-1)||valid.at(-1);const m=selected?.m;if(!m)return null;
 const timeWord=m[3]||(!m[2]&&hits.length===1?t.match(/明年|今年/)?.[0]:'')||'';
 const explicitYear=v=>v[2]?(+v[2]<1911?+v[2]+1911:+v[2]):null;
 const first=hits[hits.indexOf(m)-1], M=+m[4],D=+m[5];
 const linking=first?q.slice(first.index+first[0].length,m.index):'';
 const adoptYear=!m[2]&&!m[3]&&first&&+first[4]===M&&/(?:改到|改成|延到|延至|提前到|改為|順延到)/.test(linking)?explicitYear(first):null;
 const y=explicitYear(m)||adoptYear;
 if(M<1||M>12||D<1||D>31)return null;
 const year=y||(M===2&&D===29?2028:2026);
 const d=new Date(Date.UTC(year,M-1,D));if(d.getUTCMonth()!==M-1||d.getUTCDate()!==D)return null;
 if(!y&&M===2&&D===29)return {label:timeWord+M+'月'+D+'日',uncertain:true};
 return {label:(m[2]?(m[1]||'')+m[2]+'年':adoptYear?(first[1]||'')+first[2]+'年':timeWord)+M+'月'+D+'日',date:d,tentative:!!selected.tentative,uncertain:false,knownYear:!!y,roc:!!y&&+(m[2]||first?.[2])<1911};
}
function kind(t){
 if(/(?:不確定|不知道|沒確認|分不清).{0,10}(?:理事會|監事會|大會|會議類型)|到底是.{0,15}(?:還是|或)/.test(t))return null;
 if(/(?:改成|改為|改開|變成|確認是)(?:臨時)?(?:會員|會員代表)?大會/.test(t))return 'assembly';
 if(/(?:改成|改為|改開|變成|確認是)(?:臨時)?理監事/.test(t))return 'joint';
 if(/(?:改成|改為|改開|變成|確認是)(?:臨時)?監事會/.test(t))return 'supervisor';
 if(/(?:改成|改為|改開|變成|確認是)(?:臨時)?理事會/.test(t))return 'board';
 const clean=t.replace(/(?:不是|並非|沒有要開|沒有開|不用開|不開|不召開|非)(?:一般協會)?(?:要?開|要?召開)?(?:臨時)?(?:會員(?:（代表）|\(代表\)|代表)?大會|理監事聯席會議|理監事會議|理事會|監事會)/g,'');
 const xs=Object.keys(types).filter(k=>({assembly:/會員(?:代表)?大會|會員\(代表\)大會|臨時大會|定期大會|年度大會/,board:/理事會/,supervisor:/監事會/,joint:/理監事聯席|理事監事聯席/})[k].test(clean));
 /* 理解把關U34：只說「大會」又沒提其他會議（理事會、監事會），就是會員大會，不用先反問 */
 if(!xs.length&&/大會/.test(clean)&&!/成立大會|籌備|理監事|理事|監事/.test(clean))return 'assembly';
 return xs.length===1?xs[0]:null;
}
function cooperativeShift(t,prior){
 const neg=/信用合作社|信合社|(?:會議|大會).{0,10}改選|(?:要|有|辦)(?:改選|補選|選舉)|候選登記/.test(t.replace(/(?:沒(?:有)?|不)(?:要)?(?:改選|補選|選舉)/g,''));
 if(neg)return null;
 const explicit=/社員(?:代表)?大會/.test(t)&&/合作社|社員大會/.test(t)&&/(?:改期|延期|改到|延後|順延)/.test(t)&&/委託|代理/.test(t);
 const follow=prior?.type==='coop-assembly'&&/^(?:那|如果|所以|已經|請問)/.test(t)&&t.length<78&&/流會|不足|沒(?:有)?達成|未達|沒有成會/.test(t)&&!/換題|會員大會|理事會|保險/.test(t);
 if(!explicit&&!follow)return null;
 const lack=follow||/人數不足|流會|沒有成會|沒有達到開會|未達成會|沒有達成開會/.test(t);
 const second=/兩次以上|二次以上|第2次|第二次|連續.{0,4}(?:2|二|兩)次|已經.{0,5}(?:2|二|兩)次/.test(t);
 const datedProxy=/委託書.{0,14}(?:有列|只列|記載|填|限|寫).{0,10}(?:原日期|舊日期|原定|日期)|只能.{0,6}原日期/.test(t);
 const summary=lack?'原本有人到場但出席未過全體社員半數，沒有成會；記錄為流會，不是原會議可以繼續表決。由理事會依法重新召集。':(datedProxy?'委託書若限定原日期或原場次，不要直接用在新日期；先請委託人重新出具當次書面。':'改期後先核對委託書是否確實涵蓋新日期及當次議程；不確定就請本人重新出具書面。')+' 同時依新日期發出書面通知。';
 const steps=[['用新日期重新通知','合作社法第46條：由理事會召集，開會七日前以書面載明召集事由及提議事項，通知應出席社員並列實際日時、地點。若已不能保留期限，不要硬用原通知。'],['代理資格另核對','合作社法第50條：不能出席者以書面委託其他社員；同一受託人最多代理一人。舊日期是否限制以委託文義為準，不自行替委託人擴張或改寫。'],['決算先讓監事會審核','審年度決算前，依合作社法第36條在社員大會十日前送監事會審核；會議變更時核對實際時間與先前審核紀錄。']];
 if(lack)steps.push(['流會及再召集',second?'已流會兩次以上，依第51條理事會得就議案書面請全體社員通信表決，期限至少十日；選舉及有特別規定者另行確認。':'依第48條成會需全體社員過半出席。這次流會不要做成有效決議；依法重新召集，不能第一次就用第51條通信表決。流會兩次以上才另看第51條，書面通信表決期限至少十日。']);
 return {direct:true,category:'合作社會議｜改期、授權及流會',title:lack?'一般合作社未成會，另行召集':'一般合作社社員大會改期：按新日期通知、核對委託',summary,steps,refs:[coopLaw],noticeContext:{type:'coop-assembly'},questionState:{focus:'cross-coop-rescheduled-quorum'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function assemblyReissue(q,prior){
 const t=normalize(q);
 if(!t||t.length>275||/^(?:另問|新題|換題|換個問題)|工會|公會|合作社|農會|漁會|股東會|里民大會|成立大會|補助核銷|解散|已宣布流會|確定流會|個資已外流|(?:電話|個資|名冊).{0,12}(?:被轉給|誤寄|外洩|外流)|(?:誤發|誤寄|漏出|誤傳).{0,16}(?:電話|名冊|個資)|(?:電話|信箱).{0,9}給非會員/.test(t))return null;
 const dateOnly=/^(?:(?:民國|西元)?[0-9]{2,4}年|明年|今年)?[0-9]{1,2}(?:月|[/-])[0-9]{1,2}(?:日|號)?$/.test(numericDays(t));
 const amendNeg=/(?:不是|並非|沒有要|不會|不|沒)(?:想|要|問|在問|知道要不要|進行)?(?:修章|修(?:正|改)章程|改章程|改章)|章程(?:不|沒|沒有)(?:要)?(?:改|修改|變更|修正)/g;
 const explicitlyNoAmend=new RegExp(amendNeg.source).test(t);
 const remaining=t.replace(amendNeg,'');
 const positiveAmend=/(?:同時|也|還|另|打算|真的|確定|要)(?:會|想|要|拿來)?(?:修章|修(?:正|改)章程|改章程)|真的要修章/.test(remaining);
 if(positiveAmend||!explicitlyNoAmend&&/修章|改章程|修正章程/.test(remaining))return null;
 const meeting=/會員(?:[（(]?代表[）)]?)?大會/.test(t)||/協會|社團法人|法人登記|法院.{0,5}(?:登記|立案)|縣府立案|社會團體/.test(t)&&/大會/.test(t)&&!/理事會|監事會|聯席會/.test(t);
 const prev=prior?.reissue===true&&prior?.type==='assembly';
 const carry=prev&&(dateOnly||/^(?:那|補充|更正|其實|確定|已定|新日期)/.test(t)&&/日期|改期|通知|補寄|月/.test(t))&&!/沒改期|沒有改期|不需要改期|取消會議|改問|理事會|監事會|聯席會/.test(t);
 const delay=/改期|延期|延後|延到|改到|改成.{0,8}(?:星期|週|月|日)|延(?:一|兩|二|三|幾|[0-9]+)(?:天|週|周|日)|挪到|順延|改(?:大會|開會|會議)?日期|改日子|改會期|改週/.test(t);
 const asks=/通知|補寄|補發|重發|先公告|原紙本|領票|更正函|發哪/.test(t);
 const agenda=/改選|理監事(?:選舉|改選)|決算/.test(t);
 if(!carry&&!(meeting&&asks&&(delay&&(agenda||explicitlyNoAmend)||explicitlyNoAmend&&/補寄|重發|重新通知/.test(t))))return null;
 const election=/改選|選舉|補選/.test(remaining.replace(/(?:沒有|並非|沒有要|不是|不)(?:要|問)?(?:改選|選舉|補選)/g,''))||(carry&&!/只(?:問|談)通知|不(?:問|談)改選/.test(t)&&prior.election);
 const finance=/決算/.test(remaining)||(carry&&!/只(?:問|談)通知|不(?:問|談)決算/.test(t)&&prior.finance);
 const emergency=/(?:因|確有)緊急事故.{0,9}(?:召集|改開)(?:新的)?臨時(?:會員)?大會/.test(t)&&!/不是臨時|不屬臨時/.test(t);
 const hasOld=/原(?:通知|本|訂|定|會議)|舊(?:通知|日期|會期)/.test(t);
 const hasNewDate=/(?:改到|延到|改成|改為|延至|挪到|新(?:的)?(?:開會)?日期(?:確定|是|為)?)[0-9〇零一二兩三四五六七八九十民西今年明]/.test(t);
 const inferredDate=dateOnly||!hasOld||hasNewDate?dateInfo(t):null;
 const d=inferredDate||(carry&&!hasOld&&!/改到|改成|新日期.{0,4}(?:未|沒)/.test(t)&&prior.dateLabel?dateInfo(prior.dateLabel):null);
 const deadline=d?.date&&!d.uncertain?new Date(d.date.valueOf()-(emergency?1:15)*86400000):null;
 const dateHint=deadline?(d.tentative?'若最後定在 ':'以 ')+d.label+' 開會，'+(emergency?'前一日是 ':'依 15 日倒算，建議 '+(deadline.getUTCFullYear()!==d.date.getUTCFullYear()?'開會年份的前一年':''))+ (deadline.getUTCMonth()+1)+'月'+deadline.getUTCDate()+'日'+(emergency?'送達。':'或更早發出並保留通知證明。'):'如果要算哪天發，只需補新的開會月日，不用再選會議類型。';
 const steps=[
  ['先通知原收件人日期已更新，再依新日期發通知','通知實際應出席的會員或代表，列清日期時間、地點與議程，註明原通知已更正，留寄送、收受或可取閱紀錄。不以群組公告代替通知到各應出席人員。若已經把原會期報給主管機關，儘快更新日期並依規報請派員列席。'],
  ...(election?[['改選列入更新後的正式議程','原通知已列改選，可以隨新會期通知重列原議程；核對選務時程、資格與委託，必要時向主管機關確認。不要只憑舊通知假定程序都符合，也不要把未通知的改選臨時加進去直接投票。']]:[]),
  ...(finance?[['決算列明議案，通過後再走備查','原案有決算，列入新通知的議程。先依規經監事會審核、再提會員（代表）大會；仍未通過不當成已決議，不拿改期公告代替審議或備查。']]:[])
 ];
 const summary='先換成新會期的會員大會通知。只改日期，不會因為已辦社團法人登記就變成修章，不用套修章票數。'+(emergency?'確屬緊急事故另召集臨時大會，才用開會前一日送達。':'一般會員大會依新日期在開會 15 日前通知各應出席會員或代表。')+dateHint;
 const financeLaw={title:'社會團體財務處理辦法第 11 條：決算審議',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'};
 return {direct:true,category:'人民團體會務｜會員大會改期與議程',title:'會員大會改日期：先用新通知，不當成修章',summary,steps,refs:[assoc,guide,moi,...(finance?[financeLaw]:[])],noticeContext:{type:'assembly',reissue:true,active:true,delayed:true,election,finance,dateLabel:d?.label||null},questionState:{focus:'cross-association-assembly-reissue'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
// Separate a venue-only correction from a new meeting date. Never count backward
// from a date before the change marker when the revised date lacks a day.
function oralAssemblyVenueProxy(input,prior){
 const raw=String(input??'').trim(),t=normalize(raw),s=numericDays(t).replace(/(\d{1,2}月)([〇零一二兩三四五六七八九十]{1,3})(?=[,;。!?]|$)/g,(_,m,n)=>m+hanNum(n));
 if(!t||t.length>320||/緊急事故|救災|已流會|已(?:經)?開完|已(?:經)?閉會|法院撤銷|股東會|成立大會|視訊|表決數|罷免|改選|特別法|解散|監事會|理事會|社區發展協會|工業會|公會|工會|農會|合作社|管委會|社員/.test(t))return null;
 const clear=t.replace(/(?:不是|並非|又不是|沒有要|沒有)(?:要|在問)?(?:把|去)?(?:搬(?:協會)?會址|(?:協會)?會址(?:搬遷|變更|異動)|遷址|改(?:協會)?會址)/g,'');
 if(/辦公室|會址.{0,8}(?:正式|變更|異動|搬|遷)|搬.{0,8}會址|搬到別鄉|更正會員住址/.test(clear))return null;
 const active=!/^(?:換|新|另)(?:個|一個|一|的)?(?:題|問題|問)/.test(t);
 const carry=active&&prior?.oralAssemblyProxy&&/^(?:那|更正|補充|後來|其實|日期|最後)/.test(t);
 const assoc=/協會|社會團體|社團法人/.test(t)&&/會員(?:[（(]?代表[）)]?)?大會|(?:定期|臨時)大會|協會.{0,4}大會/.test(t);
 if(!assoc&&!carry)return null;
 const proxy=/委託書|授權書|代理出席|(?:先前|原本|舊|原先)(?:的)?委託|委託只寫|代我去的紙|代我出席的紙/.test(t)||carry;
 const notice=/通知|有沒(?:有)?收到|補告知|會議紀錄|申報紀錄|報送|備查/.test(t);
 const same=/(?:日期|時段|時間|會期)(?:時間|日期|和議程|時段議程|跟議程|與議程|及議程|和時間){0,2}(?:都|也|均)?(?:一樣|相同|不變|沒變|不改|未變)|同天|同一天|同日|不改日期|沒改日期/.test(t);
 const venue=/換(?:到|了|場地|會場|地點)|改(?:到|去|場地|地點|同一條街)|換.{0,12}(?:會場|場地|活動中心|禮堂|宴會廳)|(?:禮堂|場地|宴會廳).{0,12}(?:借不到|不能借|被取消)/.test(t);
 const changed=/(?:日期|日子|會期)(?:也|又|後來)?(?:改|挪|換|延)|(?:(?<!不|沒)改(?=\d{1,2}(?:月|[\/-]))|挪到|挪成|改到|改至|延到|延至|順延到)(?:下個星期|下週|隔週|(?:下|這|本)(?:個)?月|[0-9一二三四五六七八九十])|從\d{1,2}號(?:改到|改|挪到|挪成|挪|延到|延)\d{1,2}號/.test(s)&&!/日期也沒改|不(?:會|是要)?改日期/.test(s);
 if(!proxy||(!notice&&!changed)||!(changed||same&&venue))return null;
 // Once a date-change cue names the new date, don't let a later mention
 // of the prior date on an authorization form replace that confirmed date.
 const d=changed?dateInfo(s):null;
 const proxyDateText=s.search(/(?:委託書?|授權書|代我去的紙|代我出席的紙)(?:只|僅|限定|上面|有|還|仍|是|寫|填|記|列|簽)/);
 const proxyText=proxyDateText<0?'':s.slice(proxyDateText).split(/[,;。!?]/)[0];
 const written=[...proxyText.matchAll(dateRe)][0];
 const shortDay=proxyText.match(/(?:只|僅|限定|上面|還|仍)(?:可用|寫|填|記載)?(?:在|是)?(\d{1,2})(?:日|號)/);
 const explicitOld=/舊(?:的)?(?:日期|會期|那場)|原(?:來|訂|定|本)(?:的)?(?:日期|會期|那場)/.test(proxyText);
 const differs=d?.date&&(written?+written[4]!==d.date.getUTCMonth()+1||+written[5]!==d.date.getUTCDate():shortDay?+shortDay[1]!==d.date.getUTCDate():false);
 const compatible=/涵蓋新(?:日期|會期)|委託人.{0,10}(?:已|有)(?:重新|書面)(?:確認|出具)|新舊.{0,6}(?:都適用|均可用)/.test(proxyText);
 const oldDated=!compatible&&(explicitOld||differs);
 const day=d?.date?new Date(d.date.valueOf()-15*86400000):null;
 const target=day?(day.getUTCFullYear()<d.date.getUTCFullYear()?'開會年份的前一年':'')+(day.getUTCMonth()+1)+'月'+day.getUTCDate()+'日':null;

 const steps=changed?[
  ['以新會期重新通知應出席會員或代表','先說明舊通知已更正；依實際新開會日在15日前通知各應出席者，載明種類、時間、地點及議程，留發送及收悉佐證。若已報請主管機關派員，更新原函。'+(target&&!d.tentative?'本次以 '+d.label+' 為準，建議 '+target+' 或更早發出。':d?'新會期仍待確認，不用舊日期倒算。':'若要換算確切日期，只要補新的開會月日，不要用舊會期倒算。')],
  ['舊委託從本人授權內容看',oldDated?'舊委託已寫原日期，請原委託人確認並重新出具涵蓋新會期的書面委託，不能由會方自行改日期或直接算進出席。':'不假定舊書面委託自動適用。核對是否涵蓋新會期及議程；有疑義請本人重新出具書面。'],
  ['以實際閉會作為紀錄備查起點','大會有實際召開後，紀錄從實際閉會後30日內報主管機關，不沿用取消的舊會期。']
 ]:[
  ['直接補告知所有應出席人員','用先前的正式通知管道補發清楚的新地點，載明原地點不再使用，保留發送及收悉紀錄；可加原會場指引。已送主管機關的舊資料也請更正。有人還沒收到，先直接補聯絡；不要只貼群組就當全體知道。'],
  ['原委託按授權文字核對','若確為同一場、同日期和議程，原委託未限定地點，單純換場不當然使它失效。在會前查文義及章程；若委託另有限制或有疑義，請本人確認或另出書面，不由會方自行改寫。'],
  ['通知不足可能影響出席，就先評估另期','法規將地點列為應通知事項，但不能只憑換到同街，就認定補通知必定充分或一律重算期限。變更太晚或有會員無法得知時，先與主管機關確認是否需改期，不能強開。']
 ];
 return {direct:true,guarded:true,category:'一般協會｜會員大會通知與書面委託',title:changed?'改期要重發通知，舊日期的委託不直接沿用':'只換會場：補通知，先核對原委託',summary:changed?(oldDated?'只寫舊會期的委託書不要直接沿用，請原委託人確認並就新會期重新出具。':'先核對舊委託是否涵蓋新會期，不確定就請原委託人書面確認。')+'用新日期通知，會議紀錄從實際閉會後算。':'日期和議程沒變，仍要把新地點告知各應出席者。不是登記會址搬遷；舊委託也不因換會場自動失效。',steps,refs:[guide,assoc,moi],noticeContext:{type:'assembly',oralAssemblyProxy:true},questionState:{focus:'oral-assembly-venue-proxy'}};
}
function assemblyVenueOrDate(q,prior){
 const oral=oralAssemblyVenueProxy(q,prior);if(oral)return oral;
 const t=numericDays(normalize(q));
 if(!t||t.length>320||/公會|工會|社員|合作社|股東|管委|成立大會|特別法|緊急事故|急難|選舉|改選|罷免|修章|委託/.test(t))return null;
 const venue=/(?:同(?:天|日)|日期(?:時間)?不變|日期(?:時間)?(?:和議程)?(?:都)?不動|時間(?:都)?不動|日期沒改|不(?:改|換)日期).{0,14}(?:換|改|不同|另).{0,7}(?:房間|教室|樓層|樓上|樓下|場地|會場|地點)|(?:換|改).{0,6}(?:房間|教室|樓層|樓上|樓下|場地|會場|地點).{0,22}(?:同(?:天|日)|日期(?:時間)?不變|日期(?:時間)?(?:和議程)?(?:都)?不動|時間(?:都)?不動|日期沒改|不(?:改|換)日期)/.test(t);
 const timing=/(?:改到|延到|延至|挪到|順延到|改至|改成|改為|延後到)(?:民國|西元|明年|今年|下個月)?(?:(?:\d{2,4}年)?\d{1,2}月|下(?:個)?月|下週|隔月)/.test(t);
 const full=/(?:改到|延到|延至|挪到|順延到|改至|改成|改為|延後到)(?=(?:(?:民國|西元)?\d{2,4}年|今年|明年)?\d{1,2}月\d{1,2}(?:日|號)?(?:[^\d]|$))/.exec(t);
 const active=!/^(?:換|新|另)(?:個|一個)?(?:題|問題|問)/.test(t);
 const follow=active&&prior?.venueDate===true&&t.length<60&&/^(?:(?:更正|確認|確定|後來|是|最後|改到|改成|延到|定在|新日期)[，,:：]?)*\d{1,2}月\d{1,2}(?:日|號)?(?:[。！!]|[，,].{0,25})?$/.test(t);
 const roster=/名冊|誰核|資格誰審/.test(t), minutes=/紀錄|記錄|報縣府/.test(t), finance=/決算/.test(t);
 if(!follow&&(!/會員(?:代表)?大會|會員\(代表\)大會/.test(t)||!venue||!/通知|重(?:寄|發)|名冊|備查|紀錄|記錄/.test(t)))return null;
 const changed=follow||timing&&!/(?:不是|不會|不打算|沒有|沒要)(?:要)?(?:改到|延到|延至|挪到|改成|改為)/.test(t);
 const d=follow?dateInfo(t):changed&&full?dateInfo(t.slice(full.index)):null;
 const day=d?.date?new Date(d.date.valueOf()-15*86400000):null;
 const target=day?(day.getUTCFullYear()<d.date.getUTCFullYear()?'前一年的':'')+(day.getUTCMonth()+1)+'月'+day.getUTCDate()+'日':'';
 const steps=[];
 if(!follow)steps.push(['如果只換房間，原日期與議程不變','儘快把正確地點直接通知每位應出席者、保留通知紀錄，原會場也可貼指引；先前已報主管機關的也更新。不能只貼群組就假設大家收到。若通知時間不足，或新地點會影響出席，先和主管機關確認是否應另期依法通知，不把臨時更正說成一定合規。']);
 if(changed)steps.push(['如果改到另一日，按新開會日重發','告知原收件人舊通知已更正，按實際新開會日十五日前通知各應出席者，載明時間、地點與議程，並更新報請主管機關派員列席的資料。'+(target?'若確定 '+d.label+' 開會，保守建議 '+target+' 或更早發出。':'只有大概時間，還不能倒算。請只補新開會的月日，不用再選會議類型。')]);
 if(roster||follow&&prior.roster)steps.push(['出席名冊由理事會審定','理事會在會員大會十五日前審定應出席會員或代表資格，造具名冊供會員閱覽；若改期，按新會期及會籍異動核對，不從原通知日倒算。']);
 if(finance||follow&&prior.finance)steps.push(['決算先經監事會審核，再提會員大會','年度決算由理事會編造、由監事會查核，再提會員大會通過。若確實無法如期開大會，可依第11條先經理事會及監事會或理監事聯席會議通過，再提大會追認後報備查；只有理事會先審不算完成。']);
 if(minutes||follow&&prior.minutes)steps.push(['大會紀錄從實際閉會日起算','於實際閉會後30日內報主管機關備查，不從原會期或理事會先審決算的日期起算。']);
 return {direct:true,category:'人民團體會務｜大會日期與地點更正',title:follow?'已確認新會期，按新日期算通知':'會員大會：只換地點和改開會日要分開處理',summary:changed?'原訂開會日不能拿來算新會期的通知。'+(d?'確認的新開會日是 '+d.label+'。':''): '日期不變，不等於可以不告知新地點。',steps,refs:[assoc,guide,moi,{title:'社會團體財務處理辦法第11條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'}],noticeContext:{type:'assembly',venueDate:changed&&!d,roster:roster||follow&&prior.roster,finance:finance||follow&&prior.finance,minutes:minutes||follow&&prior.minutes},questionState:{focus:'assembly-venue-or-date'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}

// Scope: ordinary associations' board notice dates, not renewal/election or a change of meeting day.
function boardNoticeDelivery(raw,prior){
 const t=numericDays(normalize(raw));
 if(!t||t.length>240||/公會|工會|合作社|農會|漁會|法院|法人|停業|改選|新題|換題|另一場|監事會|聯席|改期|延到|挪到/.test(t))return null;
 const clean=t.replace(/(?:不是|並非|不是要開)(?:要開|開)?會員大會/g,'');
 if(/會員(?:代表)?大會/.test(clean))return null;
 const follow=prior?.scope==='board-notice-delivery'&&/^(?:更正|補充)/.test(t)&&/會議日期|會期|不變|原本/.test(t)&&/緊急|通知|送達/.test(t);
 if(!follow&&(!/協會/.test(t)||!(/理事會/.test(t)||/理事們?.{0,10}(?:碰面|開會)/.test(t))))return null;
 if(!/通知|告知|送達|收到/.test(t)||!/提前|日前|夠|太晚|符合|有滿|通知呢|差幾|還來得及/.test(t))return null;
 const re=/(\d{1,2})月(\d{1,2})(?:日|號)/g;
 const hits=[...t.matchAll(re)], meet=[], sent=[];
 for(let i=0;i<hits.length;i++){
  const m=hits[i], prev=hits[i-1], next=hits[i+1];
  const before=t.slice(prev?prev.index+prev[0].length:0,m.index).split(/[，,；;。]/).at(-1);
  const after=t.slice(m.index+m[0].length,next?.index??t.length).split(/[，,；;。]/)[0];
  const d={m:+m[1],d:+m[2]};
  if(/^(?:是|才是)?通知(?:日|日期)|^(?:才|已|已經|就)?(?:通知|送達|告知|收到|把.{0,18}告知)/.test(after)||/(?:通知|送達|告知|收到)(?:日|日期|是|為|在)?$/.test(before))sent.push(d);
  else if(/^(?:才)?(?:開會|碰面)|^(?:才是|是)開會日/.test(after)||/(?:開會|會議日期|會期)(?:是|在|訂在|定於)?$/.test(before))meet.push(d);
 }
 if(meet.length>1||sent.length>1||/\d{2,4}年|明年|今年|去年/.test(t))return null;
 const m=meet[0]??(follow?prior.meeting:null), s=sent[0]??(follow?prior.delivered:null);
 if(!m||!s||m.m!==s.m)return null;
 const ts=x=>{const dt=new Date(Date.UTC(2026,x.m-1,x.d));return dt.getUTCMonth()+1===x.m&&dt.getUTCDate()===x.d?+dt:NaN;};
 const days=(ts(m)-ts(s))/86400000;if(!Number.isInteger(days)||days<0||days>31)return null;
 const neg=/非緊急|沒有(?:什麼)?急事|沒有緊急|不是緊急/.test(t);
 const emergency=!neg&&(/(?:確因|因|確有)緊急事故.{0,7}臨時理事會/.test(t)||follow&&prior.emergency);
 const delivered=/已(?:經)?送達|確實送達|已(?:經)?收到/.test(t)||follow&&prior.knownDelivery;
 const summary='理事會開會日是 '+m.m+'月'+m.d+'日，通知日是 '+s.m+'月'+s.d+'日，相差 '+days+' 天。'+(emergency?(days<1?'不符合開會前一日送達。':delivered?'按你說的已送達時間，符合緊急臨時理事會前一日送達的時間要求。':'如已確實送達，日期符合緊急臨時理事會的時間要求；只有寄出不等於送達。'):(days>=7?'符合七日前通知的時間要求。':'一般理事會要在開會七日前通知，這次少 '+(7-days)+' 天。'));
 const steps=[['核對通知的送達與內容','通知各應出席理事並載明會議種類、時間、地點與議程。只有確因緊急事故另召臨時會議，才適用開會前一日確實送達；單純不及通知不構成例外。']];
 if(/紀錄|記錄|報縣府/.test(t)||follow&&prior.minutes)steps.push(['會議紀錄另處理','例行理事會紀錄由協會留存、供會員或會員代表查閱，不一律要會後30日報送；依法須報請核辦的個別決議，另依其程序檢附文件。']);
 return {direct:true,category:'一般協會｜理事會通知',title:'開會日與通知日分開算',summary,steps,refs:[guide],noticeContext:{scope:'board-notice-delivery',active:true,type:'board',meeting:m,delivered:s,emergency:!!emergency,knownDelivery:!!delivered,minutes:/紀錄|記錄|報縣府/.test(t)||follow&&prior.minutes},noticeFollowUp:!!follow,questionState:{focus:'cross-association-notice-correction'}};
}

function route(q,prior){
 const boardDates=boardNoticeDelivery(q,prior);if(boardDates)return boardDates;
 const raw=String(q??'').trim(),t=normalize(raw);
 const coopAnswer=cooperativeShift(t,prior);if(coopAnswer)return coopAnswer;
 if(!t||t.length>355||/^(?:新題|另問)|合作社|社員|公會|工會|農會|漁會|股東|管委會|管委|成立大會|發起人|補助核銷|勸募|解散/.test(t))return null;
 const priorKind=prior?.type==='coop-assembly'?null:prior?.type;
 const negativeEmergency=/(?:不是|並非|非|沒有|沒遇到)(?:臨時(?:的)?(?:會議|大會)|緊急(?:事故|情況)?)/.test(t);
 const regular=/(?:是|屬於|確認是)(?:原本的)?定期(?:會員(?:代表)?大會|大會|會議|理事會|監事會)/.test(t);
 const selection=t.match(/會議確認:(?:會員大會|理事會|監事會|理監事聯席會議)/)?.[0]?.split(':')[1];
 const choice={會員大會:'assembly',理事會:'board',監事會:'supervisor',理監事聯席會議:'joint'}[selection];
 const dateOnly=/^(?:(?:民國|西元)?\d{2,4}年|明年|今年)?\d{1,2}(?:月|[\/-])\d{1,2}(?:日|號)?$/.test(numericDays(t));
 const explicitKind=kind(t);
 const beginsFollow=/^(?:補充|更正|確認|是|這(?:一)?場是|其實是|對[，,]|那是|那前面說的是|不是|並非)/.test(t);
 const materialFollow=/日期|月|日子|定期|臨時|緊急|^是(?:會員(?:代表)?大會|監事會|理事會|理監事聯席會議)[。.!！]?$/.test(t);
 const unrelated=/誰召集|誰可以召集|出席人數|除名|表決|選舉|開票|改選|選票|聘任|議程要寫什麼|年報|錄音|成立|借款|薪水|退費|申請資格|章程怎麼修/.test(t);
 const contextual=!!(prior&&prior.type!=='coop-assembly'&&prior.active&&(dateOnly||t.length<78&&beginsFollow&&materialFollow&&!unrelated)&&!/換題|換一題|換個問題|新題|新問題|另問/.test(t));
 const type=choice||explicitKind||(contextual||dateOnly?priorKind:null);
 const delayed=/改期|延期|提前到|延到|延後|延一週|延一周|順延|改到|改時間|改日期|取消.{0,10}(?:原訂|原定|會議|大會)|會場關閉|場地臨時|未召開|改成|改為|改同天|換日期|更正通知|(?:新日期|日期改為|新會期)/.test(t)||(contextual&&prior.delayed);
 const notice=/通知|送達|寄送|重發|哪天|何時|怎麼分|幾天|名冊|委託/.test(t);
 const dated=!!dateInfo(t);
 const trueAdjourn=/簽到不足|人數不足|已宣布流會|主席宣告流會/.test(t)&&!/(?:不是|沒有|沒宣布)流會/.test(t);
 if(trueAdjourn||!choice&&!contextual&&!(priorKind&&dateOnly)&&!((delayed||dated)&&notice&&/會議|大會|理事會|監事會|理監事/.test(t)))return null;
 const explicitSingleCorrection=!!type&&/改期|改到|改為|提前到|延到|順延/.test(t)&&/(?:不是(?:要)?開|不開|不用開|不召開|沒有開)(?:會員(?:代表)?大會|理事會|監事會)/.test(t);
 const range=type==='assembly'?15:7;
 const d=dateInfo(t)||(contextual&&!newDateMissing.test(t)&&prior.dateLabel?dateInfo((prior.dateTentative?'暫定':'')+prior.dateLabel):null);
 const dateNeedsConfirmation=!d&&newDateMissing.test(t);
 const emergency=!negativeEmergency&&!regular&&(/因緊急事故|確有緊急|災害緊急/.test(t)||(contextual&&prior.emergency===true));
 const noticeContext={active:true,type:type||null,dateLabel:d?.label||null,dateTentative:!!d?.tentative,delayed:!!delayed,emergency:!!emergency};
 const justChange=/時間|改期|延期|延後|順延|改到|延到/.test(t)&&!/新任|任期|補選/.test(t);
 const hasProxy=/委託/.test(t)&&!/(?:沒有|沒|不用|不用談)委託/.test(t);
 const hasRoster=/名冊|新會員|會員申請|新申請/.test(t);
 const visual=/視訊/.test(t);
 const day=d?.date?new Date(d.date.valueOf()-(emergency?1:range)*86400000):null;
 const estimated=day?((d.date.getUTCFullYear()!==day.getUTCFullYear()?(d.knownYear?(day.getUTCFullYear()-(d.roc?1911:0))+'年':'開會年份的前一年'):'')+(day.getUTCMonth()+1)+'月'+day.getUTCDate()+'日'):null;
 if(!type){
  const ch=Object.entries(types).map(([k,label])=>({label,question:raw+'；會議確認：'+(k==='assembly'?'會員大會':label)+'。'}));
  return {direct:true,category:'人民團體會務｜改期通知',title:'先確認這場是會員大會、理事會還是監事會',
   summary:'若原會議根本沒有召開，先通知取消或改期，不把它當成已成會或流會。'+(d?'您已有日期 '+d.label+'；只要再選會議類型。':dateNeedsConfirmation?'原訂日期不是新日期。請先選類型，確定新日期後才能倒算。':'不用貼完整通知，先選類型；要算日期再補新的月日。'),
   choiceHeading:'要改的是哪一種會議？',choices:ch,refs:[assoc,guide],noticeContext,noticeFollowUp:contextual||dateNeedsConfirmation||!!d?.tentative};
 }
 const title=types[type]+'：'+(delayed?'改期用新的會議通知':'依實際開會日安排通知');
 const general=emergency?'只有確屬緊急事故召集臨時會議，才可用開會前一日送達；不是前一天寄出就算。':types[type]+'原則在開會'+range+'日前通知各應出席人員。';
 const summary=(dateNeedsConfirmation?'現在只有原訂日期，改期後的通知日要等新日期確定才能倒算。':'')+(delayed?'原通知如果是舊的會議種類、時間、地點或議程，不宜當成新一場的通知。':'')+general+(estimated?(d.tentative?'如果最後確定以 ':'以 ')+d.label+' 開會，'+(emergency?'緊急前一日是 '+estimated+'，要確實送達。':'為保留完整通知時間，建議 '+estimated+' 或更早發出。這是保守倒算，另核章程及通知方式，不當成個案最晚送達日。'):d?.uncertain?'2月29日請再補年份，確認是否存在。':'');
 const steps=[['用新資訊通知並留紀錄','將實際會議種類、日時、地點或視訊方式及議程告知應出席者，留發送與可取閱的佐證。'+(delayed?'有改期或取消，先通知原收件人，再依新一場的適用期限處理。':'')+(type==='assembly'&&/(?:原本|原先).{0,9}理事會/.test(t)?'原來只寄「理事會」不能替代大會通知。':'')+'一般發送與真正緊急的前一日送達是不同要求，另依章程或大會決議所定方式辦理。']];
 if(type==='assembly'&&delayed)steps.push(['大會改期與主管機關列席','會員（代表）大會仍應報請主管機關派員列席；已送舊函的，向原承辦說明取消或新日期、地點及議程，確認更正方式，不擅猜地方表單或期限。內政部就定期大會延期有依新日期十五日前通知的解釋。']);
 if(type==='assembly'&&hasRoster)steps.push(['核對會員資格，不把待審申請者先算進去','依審定名冊通知；資格有變更時，再依第10條按新一場會議核對應出席名冊。已送申請、尚未依法依章程取得會員資格的人，不當然能領票或表決。']);
 if(type==='assembly'&&hasProxy)steps.push(['舊的委託書先查日期、議程與範圍','有日期、會次、議程或章程限制時，不直接沿用。請各委託人就新一場書面確認；內政部函釋：若確為同一會議延期，原委託沒有限制、未終止，才可能沿用。是否可委託依章程及人民團體法第42條，受託人每人最多代理一人。']);
 if(type!=='assembly'&&/代理|委託|代出席|代為出席|代替出席/.test(t))steps.push(['理事、監事親自出席','依人民團體法第31條，理監事須親自出席，不得請同事或他人代理，也不能把代理人算進出席。延期後通知各該應出席理監事，不按會員大會通知全體會員。']);
 if(type==='assembly'&&/修章|改章程/.test(t))steps.push(['新修章議案列入通知','依人民團體法第27條，通常須會員（代表）過半出席、出席者三分之二以上同意；不能用原通知的不同議程或理事會代替。']);
 if(/紀錄|送縣府|報縣府/.test(t))steps.push(['會議紀錄何時報送',type==='assembly'?'依會務輔導辦法第12條，會員（代表）大會紀錄於閉會後30日內報主管機關備查；財務、修章或改選等事項若另有法定文件、核備或期限，分別處理。':'依會務輔導辦法第12條，理事會、監事會及聯席會議的紀錄原則由團體留存、提供會員（代表）查閱；只有依法令須報核辦的決議，才附資料依該程序送，不一律會後30日報送。']);
 if(type!=='assembly'&&/出席不足|出席不夠|人數不夠/.test(t))steps.push(['人數不足如實記錄，不作決議','理監事要有各該會議法定人數；未過半數出席，記實到、缺席及沒有成會，不作成決議。聯席會議的出席及決議門檻由理事、監事分開計算。']);
 if(/通訊軟體|群組|LINE|Line|line|電子郵件/.test(t))steps.push(['通訊通知要確實讓應出席者收得到','依章程或團體依法採行的議事規則核對能否使用電子通知；若以通訊軟體發送，要給到每位應出席者，資料能完整取閱並留存發送或收受證明。不可只貼群組就假定所有人都收到；查不到屏東個案要求請向原承辦核對。']);
 if(visual)steps.push(['同一天改晚上視訊也要看章程與議程','章程須允許視訊或有適用中央公告；有選舉、補選或罷免時，另依現行選務法規，不自行把實體選務改視訊。']);
 if(!d&&justChange)steps.push(['只需補新的月日','請提供改定的開會月日；遇2月29日再補年份。不用貼具名通知。']);
 return {direct:true,category:'人民團體會務｜改期通知',title,summary,steps,refs:[assoc,guide,dateRule,...(type==='assembly'&&delayed?[moi]:[]),...(visual?[video]:[])],noticeContext,noticeFollowUp:contextual||dateNeedsConfirmation||!!d?.tentative,questionState:{focus:explicitSingleCorrection?'cross-association-notice-correction':'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
// Notification delivery is a different fact from the date of the meeting.
// A hypothetical reschedule or an amended receipt date must not move the meeting.
function assemblyReceiptVersusMeeting(raw,prior){
 const t=numericDays(normalize(raw));
 if(!t||t.length>285)return null;
 const clean=t.replace(/(?:不是問|不是|並非)(?:這一場)?(?:理事會|監事會|理監事聯席會)(?=[,。;、!?？]|$)/g,'');
 if(/公會|工會|合作社|農會|漁會|股東|管委會|成立大會|法院|法人|改選|補選|臨時大會|罷免|緊急|視訊|重新召開已改|遷址|除名|理事會|監事會|聯席會/.test(clean))return null;
 const follow=prior?.scope==='assembly-receipt-timing'&&/^(?:更正|補充|其實|剛才|剛剛)/.test(clean)&&/同一(?:個協會|場|次)|日期仍是|會期不變|大會照原/.test(clean)&&!/另問|換題|不同場|另開|已改期|已改到|已延期/.test(clean);
 if(!(follow||/一般協會|普通協會|普通社會團體/.test(clean))||!/會員(?:代表)?大會/.test(clean)&&!follow)return null;
 if(/(?:已經|已|確定|正式|決定)(?:改期|改到|改為|延期|延到)|(?:會期|日期)改成/.test(clean))return null;
 if(!/差幾天|來得及|夠不夠|是否太晚|有太晚|照開|延期|改期|做決議|多久|哪天|期限/.test(clean))return null;
 const M='(?:([1-9]\\d{3}|民國\\d{2,3})年)?(\\d{1,2})月(\\d{1,2})(?:日|號)';
 const md=(arr)=>{for(const a of arr){const m=clean.match(new RegExp(a));if(m)return {y:m[1]?(m[1].startsWith('民國')?Number(m[1].slice(2))+1911:+m[1]):null,m:+m[2],d:+m[3]};}return null;};
 const meeting=md(['(?:會員(?:代表)?大會|會期)(?:日期)?(?:是|訂在|定在|預定|排在|在)?'+M,'(?:日期|會期)(?:仍然?是|仍是|還是|不變[,:]?)'+M])??(follow?prior.meeting:null);
 const delivered=md([M+'(?:大家|各會員|各人)?才(?:收(?:到)?(?:開會)?通知|(?:送達|送到)(?:開會)?通知)', '(?:開會)?通知(?:其實|實際|改為|更正為|是)?'+M+'(?:才|就|及時)?(?:送達|送到|收(?:到)?|大家收到)',M+'(?:大家|各會員|各人)(?:就)?收到(?:開會)?通知']);
 if(!meeting||!delivered)return null;
 if((meeting.y===null)!==(delivered.y===null)&&meeting.m!==delivered.m)return null;
 if(meeting.y===null&&delivered.y===null&&(meeting.m<delivered.m||meeting.m===2&&(meeting.d===29||delivered.m===2&&delivered.d===29)))return null;
 const valid=(x,y)=>{const a=new Date(Date.UTC(y,x.m-1,x.d));return a.getUTCMonth()+1===x.m&&a.getUTCDate()===x.d?a.getTime():NaN;};
 const day=86400000, base=meeting.y??delivered.y??2026;
 const days=(valid(meeting,meeting.y??base)-valid(delivered,delivered.y??base))/day;
 if(!Number.isInteger(days)||days<0||days>180)return null;
 const name=x=>(x.y?x.y+'年':'')+x.m+'月'+x.d+'日';
 const enough=days>=15, accounts=/決算|會計報告/.test(clean)||follow&&prior.accounts;
 const summary='開會日是 '+name(meeting)+'，通知送達是 '+name(delivered)+'，相差 '+days+' 天。'+(enough?'符合一般會員大會至少提前 15 日通知的時間要求；不能只因這個通知日要求改期，仍要核對是否已通知各應出席會員。':'一般會員大會要在 15 日前通知，這次少 '+(15-days)+' 天。若是一般非緊急會議，不建議照原日期表決；由召集人另定會期並依法重新通知。');
 const steps=[
  ['通知日不是開會日','更正通知送達日不會改變已定的開會日。'+(enough?'仍應依章程和合法召集程序逐一通知。':'若尚未定新的日期，不能把原會期當成已改定或自動延續。法定緊急事故召開臨時會議有另行規定；一般議程不自行套例外。')],
  ...(accounts?[['決算不用因為原來排了議程就先當通過','年度決算由理事會編造、經監事會審核，再提合法會員大會通過。改期或尚未通過，不以已通過送件；若確未能如期召開，可依法先經理事會及監事會或聯席通過，再提大會追認後報備。']]:[]),
  ['會議紀錄從實際閉會算','會員（會員代表）大會紀錄應於實際閉會後 30 日內報原主管機關備查。如果  '+name(meeting)+' 只是原訂日期、當天沒有開會，不從那天開始算。若已實際開會，紀錄照實，不把未表決或未通過寫成已通過。'.replace('如果  ','如果 ')]
 ];
 return {direct:true,category:'一般協會｜開會通知與紀錄',title:'分開算：通知送達、預定開會與實際閉會',summary,steps,
  refs:[{title:'人民團體法第26條：會員大會通知',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=26'},{title:'人民團體會務輔導辦法第12條：紀錄備查',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'},...(accounts?[{title:'社會團體財務處理辦法第11條：決算及備查',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=11'}]:[])],
  noticeContext:{scope:'assembly-receipt-timing',meeting,accounts:!!accounts},questionState:{focus:'cross-association-notice-correction'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,assemblyReissue,assemblyVenueOrDate,assemblyReceiptVersusMeeting};return;}
root.verifiedAssociationRescheduledNotice=route;
root.verifiedAssociationBoardNoticeDelivery=boardNoticeDelivery;
root.verifiedAssociationAssemblyReceiptVersusMeeting=assemblyReceiptVersusMeeting;
root.verifiedAssociationAssemblyReissue=assemblyReissue;
root.verifiedAssociationAssemblyVenueOrDate=assemblyVenueOrDate;
})(typeof window!=='undefined'?window:globalThis);

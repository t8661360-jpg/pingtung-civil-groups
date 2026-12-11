'use strict';
(function(root){
const cn='零一二三四五六七八九';
const num=s=>/^\d+$/.test(s)?Number(s):s.includes('十')?((s.split('十')[0]?cn.indexOf(s.split('十')[0]):1)*10+(s.split('十')[1]?cn.indexOf(s.split('十')[1]):0)):cn.indexOf(s);
const N='([0-9]{1,2}|[一二三四五六七八九十]{1,3})';
const D='(?:'+N+'月)?'+N+'[日號]';
const split=q=>q.split(/[，,、。；;？！?!]/);
const date=(s,defaultMonth)=>{
 const ms=[...s.matchAll(new RegExp(D,'g'))];if(ms.length!==1)return null;
 const [,m,d]=ms[0],month=m?num(m):defaultMonth,day=num(d);
 if(month>=1&&month<=12&&day>=1&&day<=new Date(Date.UTC(2000,month,0)).getUTCDate())return {month,day};
 return null;
};
function pickDate(parts, defaultMonth){
 const found=parts.map(p=>date(p,defaultMonth)).filter(Boolean);
 const unique=[...new Map(found.map(d=>[d.month+'-'+d.day,d])).values()];
 return unique.length===1?unique[0]:null;
}
const boardRef={title:'人民團體選舉罷免辦法第28條：理監事任期起算',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=28'};
const firstRef={title:'人民團體選舉罷免辦法第12條：首次理監事會',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=12'};
const recordRef={title:'人民團體會務輔導辦法第12條：大會會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'};
const officerRef={title:'人民團體法第54條：選任職員或負責人名冊異動',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=54'};
const format=k=>k.month+'月'+k.day+'日';
function direct(raw,previous){
 const initial=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const q=initial.replace(/^換(?:新)?題[:：]?/,'');
 const prior=previous?.scope==='association-first-board-term'?previous:null;
 const follow=prior&&/^(?:更正|只更正|只改)/.test(q);
 if(!q||q.length>365||/合作社|商業會|(?:同業|職業|技師|律師)公會|工會|工業會|國際性|任期屆滿|是否有效|選舉異議|撤銷|罷免|理事長|提前換屆|跨(?:團體|組織)|兩家協會|另一(?:家|個)協會|延期|逾期|補報|遺失|修章|改章程|解散|法人登記/.test(q))return null;
 if(!follow&&!/一般協會|普通協會|一般社會團體|我們(?:是|的)?協會/.test(q))return null;
 if(/公會/.test(q)&&!/不是(?:商業)?公會/.test(q))return null;
 const prefixDate=q.match(new RegExp(N+'月'+N+'[日號]')), anchor=prefixDate?num(prefixDate[1]):null;
 const parts=split(q);
 const deny=/不合法|未合法|未曾|沒有開成|流會|未成會|要開|預計開|沒(?:有)?開|不確定|不知道/;
 const boardParts=parts.filter(p=>/理事會|(?:新)?理事(?!長|會)|理事們/.test(p)&&/第一次|頭一次|首次|首度/.test(p)&&/合法|依規|依法/.test(p)&&!deny.test(p));
 const closeParts=parts.filter(p=>/(?:大會|改選散會)/.test(p)&&/閉會|散會|開完|結束/.test(p)&&!/(?:不確定|不知道|還沒|尚未|還未|不是從|是否|哪天|哪日|哪一天|哪一日)/.test(p)&&!/理事會|監事會/.test(p));
 const newBoard=pickDate(boardParts,follow?prior.board?.month??anchor:anchor);
 const board=follow?newBoard??(!/理事會/.test(q)?prior.board:null):newBoard;
 const close=pickDate(closeParts,follow?prior.close?.month??anchor:anchor)??(follow?prior.close:null);
 const lexicalTerm=/任期|開始算這一屆/.test(q)&&/理事|監事/.test(q);
 const record=/(?:大會|會議)(?:的)?[紀記][錄录]|紀錄.{0,12}(?:報備|報縣政府|報縣府|上報)/.test(q)&&/報備|備查|報送|報縣政府|報縣府|送件|起算|哪天|哪一天|多久|多快|怎麼算|期限/.test(q);
 const windowAsk=/(?:兩場)?首次會議|首次.{0,6}通常|(?:仍)?須分開召集|第一次會議.{0,9}(?:期限|何時)/.test(q)&&/分開召集|期限|哪段時間|哪天|何時|通常/.test(q);
 const officers=/(?:職員|負責人)(?:簡歷冊|名冊).{0,4}(?:異動|報備|核備|送件|要不要)/.test(q);
 const baseScenario=/改選|新任|本屆|這一屆|第一次理事會|首次理事會|新理事|頭一次開/.test(q);
 const term=follow?(lexicalTerm||Boolean(newBoard&&prior.term)):lexicalTerm;
 const wantsRecords=record||Boolean(follow&&prior.record);
 const wantsWindow=windowAsk||Boolean(follow&&prior.windowAsk);
 const wantsOfficers=officers||Boolean(follow&&prior.officers);
 if(!baseScenario&&!follow)return null;
 if(!term&&!record)return null;
 if(!follow&&term&&!board&&!record)return null;
 if(follow&&!newBoard&&!pickDate(closeParts,anchor))return null;
 if(!term&&!close&&!/(?:閉會|散會|開完|結束)/.test(q))return null;
 if(!term&&!wantsRecords)return null;
 const summary=[],steps=[],refs=[];
 if(term){
  summary.push(board?'理事和監事都從'+format(board)+'起算任期，也就是本屆第一次合法召開理事會的日子。':'理事和監事都以本屆第一次合法召開理事會之日開始算任期。要代入日期，只需確認那場理事會實際依法開成的日期；流會或預定日不能作起算。');
  steps.push(['不是選出日、第一次監事會日或備查函日','任期與兩場會議的召集及報備分開；不把大會改選日、第一次監事會日或縣府備查函日當作任期起算。']);
  refs.push(boardRef);
 }
 if(wantsRecords){
  const stamp=close?'從'+format(close)+'會員（代表）大會實際閉會起算':'從會員（代表）大會實際閉會起算';
  summary.push('會員大會紀錄'+stamp+'，閉會後30日內報原主管機關備查；不是從第一次理事會或備查函那天算。');
  if(follow&&newBoard&&close)steps.push(['只更正首理會，不改大會報備','大會仍在'+format(close)+'閉會，會議紀錄的起算日沒有變。']);
  refs.push(recordRef);
 }
 if(wantsWindow){
  steps.push(['首次兩場依法分開召集','原則於會員（代表）大會閉會後第7日起至第15日內分別召開。依法同日召集或經主管機關核准延長的例外另行判斷。']);refs.push(firstRef);
 }
 if(wantsOfficers){
  steps.push(['改選職員名冊異動是另一項核備','選任職員簡歷冊或負責人名冊有異動，依法於異動後30日內報主管機關核備；不能直接當作大會紀錄的閉會日或首次監事會日。']);refs.push(officerRef);
 }
 return {direct:true,guarded:true,category:'一般協會｜改選日期與報備',title:term&&wantsRecords?'任期和大會紀錄用不同起算日':term?'理事與監事的任期用同一個起算日':'大會紀錄以實際閉會日起算',summary:summary.join(' '),steps,refs,questionState:{focus:'cross-association-first-board-term'},firstBoardTermContext:{scope:'association-first-board-term',board,close,term,record:wantsRecords,windowAsk:wantsWindow,officers:wantsOfficers}};
}
function overdueFirstBoard(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const t=q.replace(/(?:我)?不是(?:在|要)?問?臨時理事會(?:連署)?/g,'');
 if(!q||q.length>360||/合作社|商業會|(?:同業|工業|職業|商業)公會|工會|罷免|解散|個資|調解|選舉異議|籌備|國際性|兩家|另一場|同日|急事|選票|決算|補助|表決門檻|理事辭職|卸任理事辭職/.test(t))return null;
 const follow=prior?.scope==='overdue-first-board'&&/^(?:更正|補充|只改)/.test(q);
 const identified=/協會|社會團體/.test(t)&&/(?:改選|換屆|選完|選出|閉會)/.test(t)&&/(?:第一(?:次|場)|首次|首(?:次)?屆|頭一場|首場|首會|新理事.{0,7}開)/.test(t)&&/理事|監事/.test(t);
 if(!identified&&!follow||/連署|臨時理事會/.test(t))return null;
 const affirmative=t.replace(/(?:沒有|未曾|從未|沒|未)(?:依法|合法|正式)?(?:召集|通知|發通知|約人|揪)/g,'');
 const notifiedAndFailed=/(?:有|已(?:經)?|確實|依法|合法).{0,14}(?:召集|合法通知|發通知|約人|約新理事|揪).{0,32}(?:流會|人不夠|人數不足|不成會|沒成會|沒開成)/.test(affirmative);
 const recount=/不知|不確定|不知道|沒說|未說/.test(t);
 const otherClock=/(?:收件|送達|收到|簽收|通知|寄出|公告|投票|登記)(?:的|日|後|已經|起算|至今|到現在){0,6}第?([0-9]|[一二三四五六七八九十])/.test(t);
 const notConvened=/(?:(?:首會|首次|第一(?:次|場)|頭一場|首場)(?:理事會|監事會)?.{0,6}(?:未召|沒召)|(?:原任|原理事長|舊理事長).{0,8}(?:未召|沒召))/.test(t)||/(?:仍未|尚未|從未|未曾|尚沒|還沒|一直沒|不曾|沒(?:有)?|根本沒|不為).{0,8}(?:召集|發過召集通知|發首會通知|發通知|約|揪|排).{0,12}/.test(t)&&!/不確定|不知是否/.test(t);
 if(!notifiedAndFailed&&!notConvened)return null;
 const counts=[...new Set([...t.matchAll(/(?:第|後|完|閉會|散會(?:已經)?|散了(?:已經)?)([0-9]{1,2}|[一二三四五六七八九十]{1,3})(?:天|日)(?![月號])/g)].map(x=>num(x[1])).filter(x=>x>=1&&x<=99))];
 const explicitClose=/(?:閉會|散會|散了)(?:的|後|第|至今|已經|到現在){0,6}(?:[0-9]|[一二三四五六七八九十])/.test(t);
 const days=notifiedAndFailed?(prior?.days??null):recount||otherClock&&!explicitClose?null:counts.length===1?counts[0]:!counts.length&&follow?prior.days:null;
 const withoutPermission=/(?:未|沒(?:有)?|無)(?:申請|核准|核可|報准).{0,7}(?:延後|展延|延長|延期)|無展延|(?:沒|未)准延(?:期|長)?/;
 const positiveExtension=/(?:已|核准了|核可了|有核准|有核可|主管機關核准|主管機關核可).{0,8}(?:核准|核可|准)?(?:延後|展延|延長|延期)|(?:延期|延長|展延).{0,8}(?:已獲核准|已核准|已核可)/.test(t.split(/[，,。；;！？]/).filter(x=>!withoutPermission.test(x)).join('。'));
 const noExtension=!positiveExtension&&(withoutPermission.test(t)||(follow&&prior.noExtension));

 const body=notifiedAndFailed?'原任已召集但未成會，不要直接當成逾期未召。保留原通知、簽到及流會紀錄，請主管機關依實況確認再召集方式。':days>15&&noExtension?'已逾通常期限、原任未召且未核准延長，首場理事會可由得票最多的理事或主管機關指定的理事召集；首場監事會另由得票最多的監事或主管機關指定的監事召集。':days===null&&(recount||otherClock||counts.length>1)?'先只確認會員大會實際閉會日期，未知時不能說最高票理事已能接手。':'一般協會首次理事會及監事會，通常於大會閉會後第7日起至第15日內，由原任理事長及監事會召集人分別召集。要判斷能否改由最高票者召集，需確認逾期且無核准延長。';
 const handover={title:'會務輔導辦法第18條：交接',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=18'};
 return {direct:true,guarded:true,category:'一般協會｜改選後首會',title:'首會未召與已召未成會要分開',summary:body,steps:[['最高票召集不等於當選理事長','原則自大會實際閉會後第7日至第15日舉行首會；依法核准延長另依核可。最高票是特定情形的召集人，不會因此當選理事長。'],['任期和交接各有起點','理事、監事任期從本屆首次依法召開的理事會起，不從大會投票日或流會起算。整屆交接是下屆理事長就任後15日內接收完畢。']],refs:[firstRef,boardRef,handover],firstBoardTermContext:{scope:'overdue-first-board',days,noExtension},questionState:{focus:'association-first-board-overdue'}};
}
if(typeof module==='object'&&module.exports){module.exports=direct;module.exports.overdueFirstBoard=overdueFirstBoard;}
else{root.verifiedAssociationFirstBoardTerm=direct;root.verifiedOverdueFirstBoard=overdueFirstBoard;}
})(typeof window==='object'?window:globalThis);

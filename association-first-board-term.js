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
if(typeof module==='object'&&module.exports)module.exports=direct;
else root.verifiedAssociationFirstBoardTerm=direct;
})(typeof window==='object'?window:globalThis);

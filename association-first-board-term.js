'use strict';
(function(root){
const cn='零一二三四五六七八九';
const num=s=>/^\d+$/.test(s)?Number(s):s.includes('十')?((s.split('十')[0]?cn.indexOf(s.split('十')[0]):1)*10+(s.split('十')[1]?cn.indexOf(s.split('十')[1]):0)):cn.indexOf(s);
const N='([0-9]{1,2}|[一二三四五六七八九十]{1,3})';
const D='(?:'+N+'月)?'+N+'[日號]';
function extract(text,role,defaultMonth){
 const pattern=role==='board'?'理事會|(?:新)?理事(?!長|會)|理事們':'監事會|監事(?!會)|監事們';
 for(const part of text.split(/[，,、。；;？！?!]/)){
  if(!new RegExp(pattern).test(part)||!/(?:第一次|頭一次|首次|首度)/.test(part))continue;
  if(role==='board'&&!/合法|依規|依法/.test(part)) continue;
  if(/不合法|未合法|沒有開成|流會|未成會|要開|預計開|沒(?:有)?開|不確定/.test(part))continue;
  const dates=[...part.matchAll(new RegExp(D,'g'))];if(dates.length!==1) continue;
  const [,m,d]=dates[0]; const month=m?num(m):defaultMonth,day=num(d);
  if(month>=1&&month<=12&&day>=1&&day<=new Date(Date.UTC(2000,month,0)).getUTCDate())return {month,day};
 }
 return null;
}
function direct(raw,previous){
 const q=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const prior=previous?.scope==='association-first-board-term'?previous:null;
 const follow=prior&&/^(?:更正|只更正|只改)/.test(q);
 if(!q||q.length>320||/合作社|商業會|公會|工會|工業會|國際性|換新題|任期屆滿|是否有效|選舉異議|報備期限|幾天內|撤銷|罷免|理事長|提前換屆/.test(q))return null;
 if(!follow&&(!/一般協會|一般社會團體|我們(?:是|的)?協會/.test(q)||!/監事/.test(q)||!/起算|算任期|任期.{0,10}(?:哪天|何時)|開始算這一屆/.test(q)))return null;
 if(follow&&!/理事/.test(q))return null;
 const base=q.match(new RegExp(N+'月'+N+'[日號]'));
 const defaultMonth=follow?prior.board.month:base?num(base[1]):null;
 const board=extract(q,'board',defaultMonth);
 if(!board)return null;
 const format=k=>k.month+'月'+k.day+'日';
 return {direct:true,guarded:true,category:'一般協會｜改選後任期起算',title:'理事與監事的任期用同一個起算日',summary:'理事和監事都從'+format(board)+'起算任期，也就是本屆第一次合法召開理事會的日子。',steps:[['不是選出日、第一次監事會日或備查函日','分別召開第一次理事會和監事會，是召集程序；任期起算則依本屆第一次理事會，兩種日期不要混算。']],refs:[{title:'人民團體選舉罷免辦法第28條：理監事任期起算',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=28'}],questionState:{focus:'cross-association-first-board-term'},firstBoardTermContext:{scope:'association-first-board-term',board}};
}
if(typeof module==='object'&&module.exports)module.exports=direct;
else root.verifiedAssociationFirstBoardTerm=direct;
})(typeof window==='object'?window:globalThis);

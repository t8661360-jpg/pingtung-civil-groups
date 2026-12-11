(function(root){
'use strict';
const G=/(?:商業)?同業公會/;
const C=/(?:(?:屏東|某|各)?縣(?:市|（市）)?|(?:某)?直轄市|屏東縣)商業會/;
const N='([0-9一二兩三四五六七八九十百零〇]{1,5})';
const U='(?:名|人|位|個|席)?';
const sep='(?:共有|恰有|共|有|人數(?:為|是)?|改成|改為|只剩|一共|合計|計有|是|為|派)?';
const direct='(?:直屬|直接(?:加入|入會|會員)?)?(?:公司[、，,和與]?(?:行號)?|行號)(?:直接)?(?:會員)?';
const ref=(code,no,title)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+no});
function numeric(s){
  if(/^\d+$/.test(s))return Number(s);
  const d='零一二三四五六七八九',t=s.replace(/兩/g,'二').replace(/〇/g,'零');
  const m=/^(?:([一二三四五六七八九])百)?(?:(?:([一二三四五六七八九])?十)|零)?([一二三四五六七八九])?$/.exec(t);
  return m?(m[1]?d.indexOf(m[1])*100:0)+(/十/.test(t)?(m[2]?d.indexOf(m[2]):1)*10:0)+(m[3]?d.indexOf(m[3]):0):null;
}
function pick(s,patterns){
  const hits=[];
  for(const p of patterns)for(const m of s.matchAll(new RegExp(p,'g'))){
    const v=numeric(m[1]); if(Number.isSafeInteger(v)&&v>0&&v<10000)hits.push(v);
  }
  const unique=[...new Set(hits)];
  return unique.length===1?unique[0]:null;
}
function fact(n,isGuild){
  if(n===null)return isGuild?'需要核對公會具出席資格的會員代表總數，不拿會員公司家數當代表數。':'需要核對直接加入商業會的公司、行號會員代表數；合計或團體會員代表數不能代替。';
  const who=isGuild?'有出席資格的會員代表':'直接加入的公司、行號會員代表';
  if(n===300)return who+'剛好 300 名。條文用語為「超過三百人以上」，卡在界線時，先以名冊和章程請主管機關確認，不先照分區方式開。';
  return who+'有 '+n+' 名，'+(n>300?'超過 300 名，可以依法選擇分區先開預備會議。':'未達門檻，不能按這條規定先用分區預備會議選代表。');
}
function route(raw,prior){
  let s=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
  const follow=prior?.scope==='commercial-regional-preassembly'&&prior.mixed&&/^更正剛才乙案[：:]?/.test(s)&&/甲仍/.test(s)&&/直屬公司/.test(s);
  if(follow)s=s.replace(/^更正剛才乙案[：:]?/,'更正剛才乙案：縣商業會，').replace(/甲仍/,'甲商業同業公會仍有');
  if(s.length>560||!/預備會|分區|按區|依地域|第三十條|第30條/.test(s)||!/代表|預備會|第三十條|第30條/.test(s))return null;
  // A distinct meeting, proxy, vote, or organization is not treated as this one procedure.
  if(/工業同業公會|職業公會|合作社|全國商業總會|聯合會|工會|代理|罷免|解散|表決|補選|改選理事/.test(s))return null;
  if(/不是(?:縣商業會|屏東縣商業會)(?=[，,；;。]|$)/.test(s))s=s.replace(/不是(?:縣商業會|屏東縣商業會)/g,'');
  if(/(?:不是|並非)(?:商業)?同業公會/.test(s))return null;
  const clauses=s.split(/[。；;！？]/);
  const gAt=s.search(G),cAt=s.search(C);
  if(gAt<0&&cAt<0)return null;
  let gText=gAt<0?'':gAt<cAt?s.slice(gAt,cAt):s.slice(gAt);
  if(gText&&clauses.length>1&&cAt<0)gText=s;
  const cText=cAt>=0?(gAt>cAt?s.slice(cAt,gAt):s.slice(cAt)):'';
  // Remove only an explicitly rejected figure before looking at numeric values.
  const clean=x=>x.replace(new RegExp('(?:並不是|不是|並非)'+N+U,'g'),'');
  const g=gAt>=0?pick(clean(gText),[
    '(?:會員)?代表(?:人數|總數)?'+sep+N+U,
    N+U+'(?:有效)?(?:會員)?代表',
    '(?:同業公會)(?:仍有|仍是|有|是|為)?'+N+'(?:名|人|位|個)'
  ]):null;
  const c=cAt>=0?pick(clean(cText),[
    direct+'(?:所派(?:的)?)?(?:會員)?代表(?:人數|總數)?'+sep+N+U,
    direct+'(?:只)?派'+N+U+'(?:會員)?代表',
    direct+N+'(?:位|名|人)(?=[,，。；;])',
    N+U+direct+'(?:的)?(?:會員)?代表'
  ]):null;
  const steps=[];
  if(gAt>=0)steps.push(['商業同業公會',fact(g,true)+' 符合時，可按地域先開會，依各區會員代表人數的比例選人，再合開代表大會行使會員大會職權。分區及名額比例先由理事會通過，再報主管機關備查，不是報請核准。']);
  if(cAt>=0)steps.push(['直轄市或縣（市）商業會',fact(c,false)+' 團體會員代表不併入這 300 名的判斷。符合時，只有公司、行號會員代表這一組先分區按比例選人，選出的人再與團體會員原派代表合開代表大會；分區及比例也依規報備查。']);
  return {direct:true,guarded:true,title:'分區預備會議：先分清公會和商業會的代表數',category:'商業團體｜分區預備會議',summary:steps.map(([title])=>title+'：'+fact(title==='商業同業公會'?g:c,title==='商業同業公會')).join(' '),steps,refs:[
    ref('D0050100',30,'商業團體法第30條：同業公會分區預備會議'),
    ...(cAt>=0?[ref('D0050100',62,'商業團體法第62條：商業會準用'),ref('D0050101',40,'商業團體法施行細則第40條：地方商業會分區及合開')]:[]),
    ref('D0050101',24,'商業團體法施行細則第24條：理事會通過後備查')],regionalPreassemblyContext:{scope:'commercial-regional-preassembly',mixed:gAt>=0&&cAt>=0},questionState:{focus:'commercial-regional-preassembly'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedCommercialRegionalPreassembly=route;
})(typeof window==='undefined'?globalThis:window);

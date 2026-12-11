(function(root){
'use strict';
const n='([0-9一二兩三四五六七八九十百千零〇]{1,6})';
function value(s){
 if(!s)return null;
 if(/^\d+$/.test(s))return +s;
 const d=c=>'零一二三四五六七八九'.indexOf(c==='兩'?'二':c==='〇'?'零':c);
 const m=/^(?:([一二兩三四五六七八九])千)?零?(?:([一二兩三四五六七八九])百)?零?(?:([一二兩三四五六七八九])?十)?([一二兩三四五六七八九])?$/.exec(s);
 return m?(m[1]?1000*d(m[1]):0)+(m[2]?100*d(m[2]):0)+(s.includes('十')?(m[3]?10*d(m[3]):10):0)+(m[4]?d(m[4]):0):null;
}
const ref=(label,p,no)=>({title:label,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+no});
const a30=ref('商業團體法第30條：分區預備會議','D0050100',30),a62=ref('商業團體法第62條：商業會準用','D0050100',62),
 a24=ref('商業團體法施行細則第24條：理事會及備查','D0050101',24),a40=ref('商業團體法施行細則第40條：公司、行號代表分區','D0050101',40),
 a60=ref('商業團體法第60條：商業會代表名額','D0050100',60),a28=ref('人民團體法第28條：一般人民團體分區','D0050091',28),a6=ref('商業團體法第6條：組織主管機關','D0050100',6);
const guild='(?:(?:商業)?同業公會|縣內同業會)',chamber='(?:商業會|縣商會)';
const split='(?:分區(?:嗎|可不可以|要不要|行不行)|分開預備|預備會|分區.{0,22}(?:選|小會|開|改選|代表)|按區.{0,16}(?:選|代表)|地域.{0,16}(?:代表|選)|按地區.{0,22}(?:開會|選代表))';
const companies='公司[、，及與或]?行號(?:的)?(?:直接)?(?:會員)?(?:的)?';
const reKinds=new RegExp('('+guild+'|'+chamber+')','g');
const cleanNeg=s=>s.replace(new RegExp('(?:不是|並非|不問)'+n+'(?:名|位|人|個)?[，、。；]?', 'g'),'')
 .replace(/(?:不是|並非|不問)(?:普通|一般)?(?:協會|社會團體)[，、。；，]*/g,'');
function parse(s){
 const q=s.replace(new RegExp(companies+'(?:會員)?代表(?:人數|總數)?(?:只有|僅有|共|有|是|達)?'+n+'(?:名|位|人|個)?','g'),'')
  .replace(/(?:團體會員|公會團體會員)[^，。；？！]{0,12}(?:代表|名|位|人)/g,'');
 const patterns=[
 '(?:會員)?代表(?:人數|總數)?(?:有|也有|為|是|共|計|剛好|正好)?'+n+'(?:位|人|個|名)(?![一二兩三四五六七八九十百千零〇0-9])',
 n+'(?:位|人|個|名)(?:有效)?(?:會員)?代表',
 '(?:代表(?:人數)?)(?:超過|高於|破)(?:三百|300)(?:人|名|位)?'];
 for(let i=0;i<patterns.length;i++){const m=q.match(new RegExp(patterns[i]));if(m){if(i===2)return {state:'over'};const k=value(m[1]);if(Number.isInteger(k)&&k>=0&&k<=9999)return {count:k,state:k>300?'over':'not'};}}
 return {};
}
function directCount(s){
 const patterns=[
 companies+'(?:會員)?代表(?:人數|總數)?(?:只有|僅有|共|有|是|達|剛好|正好)?'+n+'(?:位|名|人|個|(?=[，。；！？,.;!?]|$))',
 n+'(?:位|名|人|個)'+companies+'(?:會員)?代表',
 companies+'(?:會員)?代表(?:人數)?(?:超過|破)(?:300|三百)'];
 for(let i=0;i<patterns.length;i++){const m=s.match(new RegExp(patterns[i]));if(m){if(i===2)return {state:'over'};const k=value(m[1]);if(Number.isInteger(k)&&k>=0&&k<=9999)return {count:k,state:k>300?'over':'not'};}}
 return {};
}
function route(q,old){
 let t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const fresh=/^(?:重開一題|換題|換一題|另問|新問題|另外問)/.test(t);
 const continued=!!(old&&!fresh&&/^(?:更正|補充|只改|我補|那如果)/.test(t));
 if(t.length<=160&&/(?:一般|普通)協會/.test(t)&&/(?:不是|並非)商業同業公會/.test(t)&&/商業團體法第30條/.test(t)&&/適用|引用|照用/.test(t))return {
  direct:true,guarded:true,category:'會務｜分區選代表',title:'一般協會不直接適用商業團體法第30條',
  summary:'一般協會不直接用商業團體法第30條。人民團體法第28條另有規定：會員（會員代表）超過300人，得按地區和人數比例選出代表，再合開代表大會；地區與席次分配報主管機關核備。',
  steps:[],refs:[a28],questionState:{focus:'commercial-district-premeetings'},commercialDistrictContext:null
 };
 const labelledChange=continued&&old.guild&&old.chamber&&/只改甲/.test(t)&&/分區預備會/.test(t)&&/乙.{0,30}直接會員.{0,16}照舊/.test(t);
 t=cleanNeg(t);
 if(!t||t.length>340||(!new RegExp(split).test(t)&&!continued)||
 /全國|直轄市|省商業會|聯合會|工業(?:同業)?公會|協會|社會團體|合作社|職業公會|農會|漁會|黨團|書面委託|代理上限|罷免|購置|售產|停業|入會處分|基本會費/.test(t))return null;
 if(!new RegExp('代表|'+guild+'|'+chamber).test(t))return null;
 const ms=[...t.matchAll(reKinds)];
 const textBy={};
 for(let i=0;i<ms.length;i++){const [label]=ms[i];const k=/公會|同業會/.test(label)?'guild':'chamber';const start=ms[i].index;const prefix=k==='guild'?(t.slice(0,start).match(new RegExp(n+'(?:位|人|個|名)(?:有效)?會員代表的(?:屏東縣|屏東|縣)?$'))?.[0]||''):'';const span=prefix+t.slice(start+label.length,ms[i+1]?.index);textBy[k]=(textBy[k]||'')+span;}
 if(labelledChange){textBy.guild=t.slice(0,t.search(/乙.{0,30}直接會員/));textBy.chamber='直接會員代表上限';}
 if(!Object.keys(textBy).length){if(!continued||Object.keys(old).length!==1)return null;textBy[Object.keys(old)[0]]=t;}
 const chamberSeats=/(?:直接會員|直接入會|會員公司).{0,35}(?:想派|派幾|派兩|派二|派2|代表上限)|(?:想派|派幾).{0,25}(?:經理|兩個人)/.test(textBy.chamber||'');
 const chamberGroup=/(?:團體會員).{0,25}(?:經費|平均|比例)/.test(textBy.chamber||'');
 const result={};
 for(const [k,s] of Object.entries(textBy)){
  const newFacts=k==='guild'?parse(s):directCount(s);
  const statedTotal=k==='chamber'?parse(s):{};
  const held=continued?old[k]:null;
  const f=newFacts.state?newFacts:held&&!statedTotal.state?{...held}:{};
  if(k==='chamber'&&!f.state&&statedTotal.count!=null&&statedTotal.count<=300){f.state='not';f.totalOnly=statedTotal.count;}
  result[k]=f;
 }
 const lines=[],step=[];
 if(result.guild){
  const f=result.guild,noun=f.count==null?'':f.count+' 名';
  if(f.state==='over')lines.push('同業公會：'+(noun?'有 '+noun+'會員代表，':'')+'超過 300，得按地域分開召開預備會，再按各區會員代表人數比例選出代表，最後合開代表大會行使會員大會職權。');
  else if(f.state==='not')lines.push('同業公會：'+noun+'會員代表未超過 300，不符合第30條的分區預備會門檻。');
  else lines.push('同業公會：要看全體會員代表是否超過 300 名；只需補這個人數。');
 }
 if(result.chamber){
  const f=result.chamber,noun=f.count==null?'':f.count+' 名';
  if(chamberSeats&&!f.state)lines.push('縣商業會：公司、行號直接會員每家限一位，由負責人或經理人充任，不能派兩位。');
  if(chamberGroup)lines.push('縣商業會的團體會員：代表名額依所負擔的經費比例，照商業會章程訂定，不按地區平均。');
  if(f.state==='over')lines.push('縣商業會：'+(noun?'有 '+noun:'')+'公司、行號直接會員代表，這一批超過 300，僅由他們按地區及人數比例選出代表，再和團體會員原本的代表合開，不重選團體會員的代表。');
  else if(f.state==='not')lines.push('縣商業會：'+(f.totalOnly==null?'公司、行號直接會員代表 '+noun+'未超過 300；':'總代表 '+f.totalOnly+' 名，直接代表也不可能超過 300；')+'不符合分區門檻，不能把團體會員代表加進分母。');
  else if(!chamberSeats&&!chamberGroup)lines.push('縣商業會：全會代表總數不是分母。只需確認其中有多少名是公司、行號直接會員的代表；該批超過 300 才能先分區選，再與團體會員代表合開。');
 }
 if(!lines.length)return null;
 if(/草案|網路(?:說|傳)|新(?:版|規).{0,6}(?:未生效|不知|不知道)/.test(t))lines.push('未核實的新說法或草案不當作現行規定；以下以所列現行官方條文為準。');
 step.push(['先按人數比例，不直接平分','以各區適用的會員代表人數比例分配應選代表名額；人數不同不逕自平均分配，具體名額按該會規定與已確認的會員代表名冊計算。']);
 const allocation=(textBy.guild||'').match(new RegExp('兩區(?:原代表)?'+n+'(?:名|位|人)?[和與、及]'+n+'(?:名|位|人)?[，,。]?共選'+n+'名'));
 if(allocation&&result.guild?.state==='over'){
  const [x,y,pool]=allocation.slice(1).map(value);
  if([x,y,pool].every(k=>Number.isInteger(k)&&k>0)&&x+y===result.guild.count&&pool<=x+y&&!(x*pool%(x+y))&&!(y*pool%(x+y)))
   lines.push('這兩區原有 '+x+' 位和 '+y+' 位，若總席次為 '+pool+'，按比例分別是 '+x*pool/(x+y)+' 席和 '+y*pool/(x+y)+' 席；由合開的代表大會行使原會員大會職權。');
 }
 step.push(['理事會及主管機關程序','地域劃分及應選代表名額比例經該會理事會通過，報組織主管機關備查；屏東縣級由屏東縣政府主管，不套一般協會的分區規定。']);
 return {direct:true,guarded:true,category:'商業團體｜分區預備會議',title:'商業同業公會與縣商業會的三百分母不同',summary:lines.join(' '),steps:step,refs:result.chamber?[a30,a62,a24,a40,a6,...(chamberSeats||chamberGroup?[a60]:[])]:[a30,a24,a6],questionState:{focus:'commercial-district-premeetings'},commercialDistrictContext:result};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route};
else root.verifiedCommercialDistrictPremeetings=route;
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
const num='([0-9]{1,5}|[零〇一二兩三四五六七八九十百千]{1,9})';
const sep='[,，、；;。！？!?]';
const groups=/(?:商業同業公會|商業公會|同業公會|(?:縣市|縣|市)商業會)/g;
const id=s=>/商業會$/.test(s)?'commerce':'guild';
const label=x=>x==='commerce'?'縣市商業會':'商業同業公會';
function integer(s){
 if(/^\d+$/.test(s))return Number(s);
 const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}, u={十:10,百:100,千:1000};
 if(!/[十百千]/.test(s))return Number([...s].map(k=>d[k]).join(''));
 let p=null,sum=0; for(const k of s){if(k in u){sum+=(p??1)*u[k];p=null;}else p=d[k];}return sum+(p??0);
}
const keys=[
 '(?:全體(?:有效)?(?:會員)?代表|依法應計(?:有效)?(?:會員)?代表|依法應計|應出席(?:代表)?|有效應到|應到(?:代表)?|有資格的代表)',
 '(?:實際(?:有效)?出席|有效出席|(?:實際)?到場|實到|(?<!應)出席|來了?|到了)',
 '(?:有效(?:同意|贊成)(?:票)?|贊成(?:票)?|同意(?:票)?|說好)'
];
function tally(t){
 return keys.map((k,i)=>{
  const lead=k+'(?:共|有|為|是|只有|改為|改成)?'+num+'(?:位|人|名|個|席|票)?(?='+sep+'|$|(?:代表|會議|能過|會過|算過))';
  const leadWord=i===2?'(?:有|共)?'+num+'(?:位|人|名|個|票)(?:代表)?(?:說好|同意|贊成)(?='+sep+'|$)':'(?!)';
  const all=new Set([...[...t.matchAll(new RegExp(lead,'g'))].map(m=>integer(m[1])),...[...t.matchAll(new RegExp(leadWord,'g'))].map(m=>integer(m[1]))]);
  return all.size===1?[...all][0]:null;
 });
}
function modes(t){return {charter:/修章|章程修改|(?:修改|修正|修訂|變更|改)章程/.test(t), ordinary:/(?:普通|一般)(?:提案|議案|案)/.test(t)};}
function report(x,kind,v){
 const [total,present,yes]=v, special=kind==='charter', name=special?'修章案':'普通案', need=n=>special?Math.ceil(n*2/3):Math.floor(n/2)+1;
 if(total<1||present>total||yes>present)return [label(x)+'｜'+name,'出席、應到及同意數互相矛盾，請核對有效人數，不能直接算通過。'];
 const quorum=need(total), pass=need(present);
 return [label(x)+'｜'+name,'全體 '+total+' 位，須至少 '+quorum+' 位有效出席；實到 '+present+' 位。'+(present<quorum?'出席不足，這一案不能通過，同意票不能補足出席。':'出席達標；同意至少 '+pass+' 票，'+yes+' 票'+(yes<pass?'未達，還差 '+(pass-yes)+' 票。':'也達標。只就所給的有效人數與票數，可通過。'))];
}
function route(q,last){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>300||/合作社|工業|職業公會|協會|(?:法規|團體法)修|停權|罷免|除名|財產|會費|代理|委託|通知|理事會|監事會|章程議案以外|另場|別場|不同(?!意).{0,3}票|兩案各不|棄權|入會|手續|送件|核備|備查|核准|已登記|補選|改選|補簽|補票|抵押|契約/.test(t))return null;
 const singleOrdinary=/縣(?:市)?商業會/.test(t)&&!/商業同業公會|商業公會|同業公會|(?:不是|並非)(?:縣(?:市)?)?商業會|各案|兩案/.test(t)&&/(?:普通|一般)(?:提案|議案|案)/.test(t);
 if(singleOrdinary){
  const minutes=/會議紀錄|議事紀錄|大會紀錄/.test(t);
  const ordinaryText=t.replace(/(?:不是|不問|並非)(?:修章(?:案)?|修改章程)/g,'');
  if(!/不是|不問|並非|章程|修章/.test(ordinaryText)&&/過了|能過|會過|通過|過嗎|有過|門檻|至少/.test(ordinaryText)){
   const v=tally(ordinaryText.replace(/([0-9一二兩三四五六七八九十百千]+)(?:位)?代表到(?=[，,、；;。！？!?])/g,'實到$1位').replace(/([0-9一二兩三四五六七八九十百千]+)(?:位)?應到(?=[，,、；;。！？!?])/g,'應到$1位'));
   const complete=v.every(n=>n!==null);
   const missing=v[0]>0&&v[1]===null&&v[2]!==null&&/實際出席幾位我不知道|實到(?:人數)?(?:未知|不確定|不知道)/.test(t);
   if(complete||missing){
    const steps=complete?[report('commerce','ordinary',v)]:[['縣商業會｜普通案','至少需要 '+(Math.floor(v[0]/2)+1)+' 位有效出席。您已給同意票數，還缺實際有效出席人數，現在不能判斷是否通過。']];
    if(minutes)steps.push(['會後紀錄','會議後 15 日內分送各會員，並報主管機關及目的事業主管機關備查；不套一般協會會員大會 30 日。']);
    const refs=[{title:'商業團體法第29、62條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'}];
    if(minutes)refs.push({title:'商業團體法施行細則第25、41條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'});
    return {direct:true,guarded:true,category:'商業團體｜大會表決',title:'縣商業會普通案：先看出席，再看同意票',summary:steps[0][1],steps,refs,commercialSeparatedTallyContext:complete?{commerce:v}:null};
   }
  }
 }
 if(/紀錄|不知道|不確定/.test(t))return null;

 const how=modes(t), hasVoteQuestion=/門檻|能過|會過|通過|過了|過嗎|夠|幾票|至少|過沒|各有沒有過|各過|算過|過了沒/.test(t);
 if(!hasVoteQuestion||!(how.charter||how.ordinary)||/不是|不問|沒有要|並非/.test(t))return null;
 const locations=[...t.matchAll(groups)];
 const cases={}, localModes={};
 const change=/^(?:只更正|更正|只修改)(?:上一題|上一場|後半|前半|剛才|剛剛|這題)/.test(t);
 if(change){
  if(!last||!/其他照舊|其他不變|其餘照舊|其餘不變/.test(t))return null;
  const targets=locations.filter((m,i)=>tally(t.slice(m.index+m[0].length,locations[i+1]?.index??t.length)).slice(1).some(n=>n!==null));
  if(targets.length!==1)return null;
  const x=id(targets[0][0]), v=tally(t);
  if(!last[x]||v[1]===null&&v[2]===null)return null;
  cases[x]=v.map((n,i)=>n??last[x][i]);localModes[x]=how;
 }else{
  for(let i=0;i<locations.length;i++){
   const m=locations[i], x=id(m[0]), part=t.slice(m.index+m[0].length,locations[i+1]?.index??t.length);
   if(!part||part.length>160)continue;
   const v=tally(part);
   if(v.every(n=>n!==null)){
    if(cases[x])return null;
    cases[x]=v;localModes[x]=modes(part);
   }
  }
  // Combined votes are used only when the question supplies one shared set of
  // figures for that body's cases; separate tallies are not borrowed.
  if(!Object.keys(cases).length||locations.some(m=>!cases[id(m[0])]))return null;
  if(!/商業同業公會|商業公會|(?:縣|市)商業會/.test(t))return null;
  if(how.ordinary&&how.charter&&Object.values(localModes).some(m=>!m.charter&&!m.ordinary))return null;
  if(!(how.ordinary&&how.charter))for(const x of Object.keys(cases))localModes[x]=how;
  if(Object.keys(cases).length===1&&(!how.charter||how.ordinary||!/只問(?:修章|章程修改|修改章程)|算成會與同意票/.test(t)||/另有|另案|各有|同日|同一天/.test(t)))return null;
 }
 const steps=Object.entries(cases).flatMap(([x,v])=>[...(localModes[x].ordinary?[report(x,'ordinary',v)]:[]),...(localModes[x].charter?[report(x,'charter',v)]:[])]);
 return {direct:true,guarded:true,category:'商業團體｜大會表決',title:'各場大會、各案分開算',summary:steps.map(a=>a.join('：')).join(' '),steps,refs:[{title:'商業團體法第29條：大會各案出席及同意門檻',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=29'},{title:'商業團體法第62條：商業會準用',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=62'}],commercialSeparatedTallyContext:{...(change?last:{}),...cases},questionState:{focus:'cross-commercial-separated-tallies'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCommercialSeparatedTallies=route;
})(typeof window!=='undefined'?window:globalThis);

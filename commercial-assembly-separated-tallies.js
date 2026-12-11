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
const saleCase=/(?:(?:出售|賣掉)(?:自有|自己(?:的)?)?(?:會館|會所|不動產|房地|辦公室)|(?:自有|自己(?:的)?)(?:會館|會所|不動產|房地|辦公室)(?:要|擬|想)(?:出售|賣掉))/;
const saleLabels=/(?:屏東(?:縣|市)商業會|縣商業會|(?:屏東(?:縣)?(?:的)?(?:另一(?:個|家)?|這(?:個|家)?)?)?商業同業公會)/g;
function saleFigures(segment){
 const fields=[[
  new RegExp(num+'(?:名|位|人|個)?(?:有效)?會員代表'),
  new RegExp('(?:總(?:會員)?代表|全體(?:有效)?(?:會員)?代表|應到)'+num+'(?:名|位|人|個)?')
 ],[
  new RegExp(num+'(?:名|位|人|個)?(?:有效)?出席'),
  new RegExp('(?:實際)?(?:有效出席|出席|實到)'+num+'(?:名|位|人|個)?')
 ],[
  new RegExp(num+'(?:名|位|人|個|票)?(?:代表)?(?:同意|贊成)'),
  new RegExp('(?:同意|贊成)(?:票)?'+num+'(?:票|位|人)?')
 ]];
 return fields.map(f=>{
  const found=new Set(f.flatMap(p=>[...segment.matchAll(new RegExp(p.source,'g'))].map(m=>integer(m[1]))));
  return found.size===1?[...found][0]:null;
 });
}
function saleAnswer(t,last){
 if(!saleCase.test(t)||/不是|不問|並非|合作社|工業|協會|職業|抵押|購置|借|出租|修章|代理|委託|理事會|監事會/.test(t)||
   !/門檻|通過|過嗎|夠不夠|各過/.test(t))return null;
 const groupsFound=[...t.matchAll(saleLabels)];
 const change=/^(?:只)?更正/.test(t);
 const counts={};
 let order=[];
 if(change){
  const switchVote=t.match(new RegExp('(?:同意|贊成)(?:票)?從'+num+'(?:票)?改(?:成|為)?'+num+'(?:票)?'));
  if(groupsFound.length<1||new Set(groupsFound.map(g=>id(g[0]))).size!==1||!/(?:只改|只更正)/.test(t)||!switchVote||!last?.sale)return null;
  const k=id(groupsFound[0][0]), before=last.sale[k];
  const v=saleFigures(t.replace(switchVote[0],''));
  if(!before||v[0]!==before[0]||v[1]!==before[1]||integer(switchVote[1])!==before[2])return null;
  counts[k]=[v[0],v[1],integer(switchVote[2])];order=[k];
 }else{
  if(groupsFound.length!==2||!/(?:兩|二|2)場|各(?:自|案|通過)/.test(t))return null;
  for(let i=0;i<groupsFound.length;i++){
   const g=groupsFound[i],k=id(g[0]),part=t.slice(g.index+g[0].length,groupsFound[i+1]?.index??t.length);
   if(counts[k]||!saleCase.test(part))return null;
   const figures=saleFigures(part);if(figures.some(v=>v===null))return null;
   counts[k]=figures;order.push(k);
  }
 }
 const steps=order.map(k=>{
  const [total,present,yes]=counts[k],needPresent=Math.ceil(total*2/3),needYes=Math.ceil(present*2/3);
  if(total<1||present>total||yes>present)return [label(k)+'｜出售會館','人數和票數互相矛盾，請先核對有效名冊及投票紀錄。'];
  const summary='全體 '+total+' 位，至少 '+needPresent+' 位有效出席；實到 '+present+' 位。現場至少要 '+needYes+' 票同意，實得 '+yes+' 票。';
  if(present<needPresent||yes<needYes)return [label(k)+'｜出售會館',summary+(present<needPresent?'出席未達門檻，':'同意票未達門檻，')+'此案未通過，不可按通過案出售或報備。'];
  return [label(k)+'｜出售會館',summary+'出席及同意票都達標。核對議案、章程與簽署權限後始得辦理，並報團體主管機關備查。'];
 });
 return {direct:true,guarded:true,category:'商業團體｜會產表決',title:'出售會館：按團體各自計算出席與同意票',summary:steps.map(s=>s.join('：')).join(' '),steps,
  refs:[{title:'商業團體法第29、62條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'},{title:'工商團體財務處理辦法第16條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050106'}],
  commercialSeparatedTallyContext:{sale:{...(change?last.sale:{}),...counts}},questionState:{focus:'cross-commercial-separated-tallies'}};
}

const saleSubject='(?:賣(?:掉)?(?:自有)?(?:會館|會產|不動產|房地)|出售(?:自有)?(?:會館|會產|財產|不動產|房地))';
const article29={title:'商業團體法第29條：普通與重大議案的出席及同意門檻',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=29'};
const record25={title:'商業團體法施行細則第25條：會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=25'};
const finance16={title:'工商團體財務處理辦法第16條：不動產出售',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050106&flno=16'};
function guildSaleWithCounts(raw, prior){
 if(!raw||raw.length>315)return null;
 const reset=/^(?:換一題|換題|換個問題)[,，:：；;。]*/;
 const t=raw.replace(reset,'').replace(/(?:不是|不問|並非)(?:在問)?(?:普通|一般)?協會(?:的規則)?[,，;；]*/g,'');
 const change=!reset.test(raw)&&/^更正|^只更正/.test(t)&&prior?.guildSaleOne&&/票(?:數)?不變|票還是|票照舊/.test(t);
 if(/協會|合作社|工業|職業公會|縣商業會|直轄市|再一場|另場|隔場|股東|假(?:使|如|設)|抵押|購置|出租|借場|分兩場|撤回|代理|委託|離席|無效|停權/.test(t))return null;
 if(!change&&(!/商業同業公會|屏東(?:縣)?同業公會/.test(t)||!new RegExp(saleSubject).test(t)))return null;
 if(!change&&!/(?:代表|名單).{0,45}(?:實到|到場|出席|有夠|開會|只到|來)|門檻|能過|通過|夠不夠|達標|算過|可不可以說/.test(t))return null;
 function read(...patterns){const hits=new Set(); for(const pattern of patterns){for(const m of t.matchAll(new RegExp(pattern,'g')))hits.add(integer(m[1]));}return hits.size===1?[...hits][0]:null;}
 const total=change?prior.guildSaleOne.total:read('(?:全體|總共|代表有|名單有|名冊有|名冊)'+num+'(?:名|位|人|個|席)?(?:合格|有資格的)?(?:會員)?代表?',
  num+'(?:名|位|人|個|席)(?:合格|有資格的|有效的?|能出席的)(?:會員)?代表','(?:全體|名冊|代表有|名單有)'+num+'(?:個|名|位|人)?');
 const present=read('(?:實到|實際(?:有效)?出席|實際到場|有效出席|只有|只到|改成|(?:開會)?來)'+num+'(?:位|名|人|個|席)?(?='+sep+'|$|有效)',num+'(?:名|位|人|個)(?:合格|有效|合法)?(?:出席|到場)');
 const askUnknown=/(?:不確定|不知道|還沒確認).{0,5}(?:實到|實際|有效出席)|(?:實到|實際出席|有效出席).{0,8}(?:不確定|不知道|未知)/.test(t);
 const sale=change?prior.guildSaleOne.sale:read(saleSubject+'(?:案|有|得|是|同意)?'+num+'(?:位|名|人|個|票)(?:代表)?(?:都)?(?:同意|說好|贊成)?');
 const ordinary=change?prior.guildSaleOne.ordinary:read('(?:普通(?:活動|議|提)?案|(?:一般|例行)活動(?:案)?)(?:同意|得|有)?'+num+'(?:位|名|人|個|票)(?:同意|贊成)?');
 const charter=change?prior.guildSaleOne.charter:read('(?:修章(?:案)?|修改章程)(?:同意|得|有)?'+num+'(?:位|名|人|個|票)(?:同意|贊成)?');
 if(!Number.isSafeInteger(total)||total<1||sale===null||present===null&&!askUnknown||/兩案票數不變/.test(t)&&change&&prior.guildSaleOne.charter!==null&&prior.guildSaleOne.ordinary!==null)return null;
 if(change&&(!/有效出席|實到|出席人數|到場/.test(t)||/賣會館.+(?:改|少|多)|修章.+(?:改|少|多)|普通案.+(?:改|少|多)/.test(t)))return null;
 const ctx={total,sale,ordinary,charter};
 const minutes=/紀錄|閉會.{0,9}(?:報|送)/.test(t);
 const notes=['不能先賣再追認','不動產出售須先經大會依法通過、再辦理並報主管機關備查。先授權後追認的例外僅限第16條規定的特殊購置，不包括出售。'];
 const refs=[article29,finance16,...(minutes?[record25]:[])];
 const mk=(title,summary,steps)=>({direct:true,guarded:true,category:'商業同業公會｜分案驗算',title,summary,steps,refs,commercialSeparatedTallyContext:{guildSaleOne:ctx},questionState:{focus:'cross-commercial-separated-tallies'}});
 if(askUnknown)return mk('先確認有效出席數','至少要 '+Math.ceil(total*2/3)+' 位有效出席才能表決出售案。你提到有 '+sale+' 票同意，但未確認有效出席人數，不能判為通過。請先核對有效出席幾位。',[notes]);
 const rows=[['出售會館',sale,true],...(ordinary!==null?[['普通活動案',ordinary,false]]:[]),...(charter!==null?[['修章案',charter,true]]:[])];
 if(present>total||rows.some(([,v])=>v>present))return mk('人數或票數需先核對','票數與出席人數對不起來，請先核對有權名冊及各案有效票，不能直接報為通過。',[]);
 const steps=rows.map(([name,yes,special])=>{
  const entry=special?Math.ceil(total*2/3):Math.floor(total/2)+1;
  if(present<entry)return [name,'未達出席門檻：'+total+' 位須至少 '+entry+' 位，現在 '+present+' 位。有 '+yes+' 票也不能補足出席。'];
  const threshold=special?Math.ceil(present*2/3):Math.floor(present/2)+1;
  return [name,'已達出席門檻；'+present+' 位有效出席，至少 '+threshold+' 票同意。'+yes+' 票'+(yes>=threshold?'達標。請另核對通知、議程與程序。':'未達標，不能列成通過。')];
 });
 steps.push(notes);
 if(minutes)steps.push(['會議紀錄另算','會議後15日內分送各會員，並報團體主管機關及目的事業主管機關備查。']);
 return mk('商業公會逐案核對出席與同意票',steps.slice(0,rows.length).map(([k,v])=>k+'：'+v).join(' '),steps);
}
function route(q,last){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const oneSale=guildSaleWithCounts(t,last);if(oneSale)return oneSale;
 if(t&&t.length<=300){const sale=saleAnswer(t,last);if(sale)return sale;}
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

(function(root){
'use strict';
const source=(n,title)=>({title:'商業團體法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const city=/直轄市(?:的)?商業會|直轄市[^。；]{0,30}(?:已經?|直接|加[入進])[^。；]{0,10}商業會|(?:臺北|新北|桃園|臺中|臺南|高雄)市商業會/;
const county=/(?:縣(?:[（(]市[)）])?|縣市|縣級)(?:的)?商業會/;
const ordinaryChamber=/商業會/;
const guild=/商業同業公會|同業公會/;
const entities=/公司|行號|商號|店家|直接會員|直會員/;
const asked=/(?:派|派出|推派|指派|能有|可有|最多|幾|多少|兩個|兩位|幾位|七個|七位|七名|7(?:個|位|名)|誰).{0,14}(?:代表|投票|選理事|人|位|名)|代表(?:資格|名額|配額|人數)|代表.{0,9}(?:幾|怎麼|如何|兩個|七個)|(?:投票|表決|選理事).{0,10}(?:能|誰|資格)|(?:能|可|誰).{0,13}(?:投票|選理事)/;
const membership=/會員(?:是誰|條件|資格|有誰|分哪些|由誰|是什麼)|哪些是(?:法定)?會員|團體會員誰/;
const active=/已(?:經)?(?:直接)?(?:入會|加入|進|加進)|直接(?:加入|入會|會員)|(?:直接入會|已加入).{0,12}(?:公司|會員)|無.{0,7}(?:同業|公會)組織|沒(?:有|那).{0,10}(?:同業|公會)/;
const forbidden=/工業|職業公會|合作社|農會|漁會|工會|信合社|全國商業總會|商業同業公會聯合會|改派|換代表|監護宣告|破產|喪失|欠費|停業|註銷|撤免|罷免|表決門檻|代理出席|核銷|章程變更|不動產|買賣|抵押|通知期限|出席證明/;
const negative=/(?:不是|並非|不問)(?:直轄市(?:的)?商業會|(?:縣(?:[（(]市[)）])?|縣市|縣級)(?:的)?商業會|商業會的?直接會員)/g;
const guildBlock=/(?:不是|並非|不問)(?:商業)?同業公會(?:的會員)?/g;
const labels={city:'直轄市商業會',county:'縣（市）商業會',guild:'商業同業公會'};
const choose=(s)=>city.test(s)?'city':county.test(s)?'county':guild.test(s)&&!ordinaryChamber.test(s)?'guild':null;
const noRight=/(?:直接|縣|直轄市|負責人).{0,17}(?:投票|去表決)|(?:投票|表決).{0,12}(?:商業會|直接)|投票.*投票|乙.{0,20}投票/;
function classify(s){
 const p=s.replace(negative,'').replace(guildBlock,'');
 const k=choose(p);
 const alreadyGuild=/(?:已(?:經)?(?:加入|入會).{0,8}(?:同業)?公會|(?:商業)?同業公會(?:的)?會員|同業公會(?:裡|內|的)?(?:會員|公司)|公會會員公司|公司.{0,8}是公會會員)/.test(p);
 return {k,direct:active.test(p)&&(entities.test(p)||/^[甲乙](?:已|是|為|直接)/.test(p)),p,alreadyGuild};
}
// The spoken "縣商會" alias only wins after the county direct-member
// subject, appointment and employee status are all present.
function spokenCountyDirectEmployee(t){
 if(!/(?:屏東縣商會|屏東縣商業會|本縣商會|本縣商業會|縣商會)/.test(t)||!/(?:直接(?:加(?:入|進)?|入會)|直(?:接)?會員)/.test(t)||
 !/(?:會計|現任職員|公司員工|一般員工|普通員工)/.test(t)||!/(?:擔任|當(?:會員)?代表|派|找|推).{0,24}(?:會員代表|代表)|(?:會計|員工|職員).{0,16}(?:當|做|擔任)/.test(t)||
 /直轄市|全國|別縣|跨縣|商業同業公會聯合會|團體會員|甲公司|乙公司|委託|代理|會費|停權|成立|不動產|監護|選舉異議|是不是直接(?:加|入會)|能不能直接入會/.test(t))return null;
 if(/(?:不是|並非|不問)(?:(?:要|想)?問)?(?:屏東縣|本縣|縣)(?:的)?商(?:業)?會/.test(t))return null;
 const tNoAbsent=t.replace(/(?:沒有|沒|無)(?:相符|相應|對口|合適)?(?:的)?(?:縣內)?(?:商業)?(?:同業)?公會/g,'');
 if(/同業公會|(?:有|已加入)(?:相符|相應|對口)(?:的)?公會|改成|其實沒直接|不是直接/.test(tNoAbsent))return null;
 const manager=/就是.{0,9}經理人|也(?:是|已任命為|具).{0,9}經理人|(?:會計|職員|員工)[^,，。；;？?]{0,9}(?:同時|兼任)(?:本?公司)?(?:的)?(?:負責人|經理人)|(?:他|她|這位會計)(?:也|同時)?(?:是|擔任|兼任)(?:本?公司)?(?:的)?(?:負責人|經理人)/.test(t);
 const bothNo=/(?:不是|不具|並非|沒有).{0,3}(?:負責人|老闆).{0,8}(?:也|又)(?:不是|不具|並非|沒有).{0,3}經理人?|只是(?:一般)?(?:受僱)?(?:會計|員工|職員)/.test(t);
 const summary=manager&&!bothNo?'如果這位會計也確實是公司的經理人或負責人，且由公司合法指派，可以出任縣商業會的唯一代表；不是因為會計職稱才符合。':'不能只憑會計或一般員工身分擔任。縣商業會的直接公司會員每家限一名代表，須是公司負責人或經理人。'+(bothNo?'兩種身分都沒有，就不能派他當會員代表。':'若他不是經理人，就再確認是否具公司負責人身分；也不是，就不能派。');
 return {direct:true,guarded:true,category:'商業團體｜縣商業會直接會員代表',title:'直接加入縣商業會時，代表須為負責人或經理人',summary,
 steps:[['先按實際身分確認','公司若確實是縣商業會直接會員，依第60條由負責人或經理人其中一人充任。商業同業公會允許依法指派的成年現任職員，是另一套規定，不能搬到縣商業會。']],
 refs:[source(55,'縣（市）商業會會員'),source(60,'商業會會員代表')],commercialChamberActorContext:{scope:'commercial-chamber-actor',cases:[{type:'county',name:''}]},questionState:{focus:'commercial-chamber-actor'}};
}
function chamberProxyCaps(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>360||/理事會|監事會|職業公會|工業|合作社|股東|會產|修章|罷免|改選|入會|依法除名/.test(raw))return null;
 const q0=raw.replace(/(?:不是|並非)(?:普通|一般)協會(?=$|[，,。；;、])/g,'');
 if(/協會/.test(q0))return null;
 const join=prior?.scope==='chamber-proxy-caps'&&/^(?:只)?更正/.test(q0)&&!/換題|新題|另問/.test(q0);
 if(!join&&!/代表大會|會員大會/.test(q0))return null;
 if(!/代理|委託|代開會/.test(q0)||!/最多|上限|採|算|計入|幾份|幾位/.test(q0))return null;
 const matches=[...q0.matchAll(/(?:商業)?同業公會|(?:縣(?:[（(]?市[）)]?)?|市)商業會/g)];
 if(!matches.some(m=>!m[0].endsWith('公會')))return null;
 const cn=x=>{if(/^\d+$/.test(x))return Number(x);const d={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};const k=x.indexOf('十');return k<0?d[x]:(k?d[x[0]]:1)*10+(x[k+1]?d[x[k+1]]:0);};
 const n='(\\d{1,5}|[一二兩三四五六七八九]?十[一二兩三四五六七八九]?|[零一二兩三四五六七八九])';
 const read=(s,ps)=>{const xs=new Set(ps.flatMap(p=>[...s.matchAll(new RegExp(p,'g'))].map(m=>cn(m[1]))));return xs.size===1?[...xs][0]:null;};
 const groups=join?{...prior.groups}:{};
 for(let i=0;i<matches.length;i++){
  const m=matches[i], k=m[0].endsWith('公會')?'guild':'chamber';
  const scope=(matches.length===1?q0:q0.slice(m.index+m[0].length,matches[i+1]?.index??q0.length)).replace(/不是\d+(?:張|份|位|人)?(?=[，,。；;、]|$)/g,'');
  const present=read(scope,['(?:親自出席|親到|本人(?:到|出席)|真的來了)(?:人數為|人數|有|是|:){0,2}'+n+'(?!\\d)','(?<!\\d)'+n+'(?:名|位|人|個)?(?:親自出席|親到|本人到)']);
  const papers=read(scope,['(?<!最多|每人|可|能)(?:代理|委託)(?:是|共|有|書|:){0,2}'+n+'(?!\\d)','(?<!\\d)'+n+'(?:張|份)(?:的)?(?:代開會的)?(?:委託|代理)','(?<!\\d)'+n+'(?:份|張)?不是本人到場的人[,，]是(?:代理書|委託書)']);
  if(present!==null||papers!==null)groups[k]={present:present??(join?groups[k]?.present:null)??null,papers:papers??(join?groups[k]?.papers:null)??null};
 }
 if(!Object.keys(groups).length||!groups.chamber)return null;
 const names={chamber:'縣市商業會',guild:'商業同業公會'};
 const rule={title:'商業團體法第19、62條：代表大會委託上限',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'};
 const steps=Object.entries(groups).map(([k,v])=>{
  if(v.present===null)return [names[k]+'｜需核對親自出席數','計算上限還缺這一場的親自出席代表數，不用全體代表數或加完代理的出席數代替。'];
  const cap=Math.floor(v.present/2);
  return [names[k]+'｜代理上限','親自出席 '+v.present+' 位，書面代理最多 '+cap+' 位。'+(v.papers===null?'沒有確定收到幾份，先核對實際書面委託。':v.papers>cap?'收到 '+v.papers+' 份，超過上限 '+(v.papers-cap)+' 份，不能全數採計。':'收到 '+v.papers+' 份，沒有超過數字上限，還要核對有效資格及委託。')];
 });
 const summary=steps.map(([title,text])=>title.split('｜')[0]+'：'+text).join(' ');
 steps.push(['先查資格及書面委託','不能親自出席的會員代表，以書面委託其他會員代表；每位出席代表最多代理一位。不自行挑選哪一份有效或推定成會。']);
 if(/紀錄|記錄/.test(q0))steps.push(['兩場紀錄各自處理','各記本人出席和有效代理，會後十五日內分送各會員並報團體及目的事業主管機關。']);
 return {direct:true,category:'商業團體｜會員代表大會代理',title:'代理只用親自出席人數算半數',summary,steps,refs:[rule,...(/紀錄|記錄/.test(q0)?[{title:'商業團體法施行細則第25、41條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'}]:[])],commercialChamberActorContext:{scope:'chamber-proxy-caps',groups},questionState:{focus:'chamber-proxy-caps'}};
}

function route(raw,prior){
 const proxy=chamberProxyCaps(raw,prior);if(proxy)return proxy;
 const full=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!full||full.length>420||forbidden.test(full))return null;
 const reset=/^(?:換題|換個問題|換新題|另問)[:：，,]*/;
 let t=full.replace(reset,''); if(reset.test(full))prior=null;
 const employee=spokenCountyDirectEmployee(t); if(employee)return employee;
 const chosen=prior?.scope==='commercial-chamber-actor'&&prior.unknown?t.match(/^櫃檯確認商業代表:(city|county|guild)$/)?.[1]:null;
 if(chosen)t=chosen==='guild'?'公司是商業同業公會會員，要派幾位代表？':'公司已直接加入'+labels[chosen]+'，可派幾位會員代表？';
 if(!chosen&&guild.test(t)&&ordinaryChamber.test(t)&&/(?:分不清|不知道|不確定|不清楚|沒說明).{0,16}|還是.{0,8}商業會/.test(t)&&/(?:派人|代表|投票)/.test(t)&&!city.test(t)&&!county.test(t)){
  return {direct:true,guarded:true,category:'商業團體｜代表與投票資格',title:'先確認你要參加哪一個團體',summary:'公司是同業公會的會員，和公司本身直接加入商業會，是不同身分。你要問的是哪個團體的代表？若只是公會會員，不能僅憑公司身分到商業會投票。',steps:[],refs:[source(12,'同業公會會員與代表'),source(60,'商業會會員代表')],choiceHeading:'你要問哪一種？',choices:[{label:'商業同業公會的公司代表',question:'櫃檯確認商業代表:guild'},{label:'縣市商業會的直接公司會員',question:'櫃檯確認商業代表:county'},{label:'直轄市商業會的直接公司會員',question:'櫃檯確認商業代表:city'}],commercialChamberActorContext:{scope:'commercial-chamber-actor',unknown:true},questionState:{focus:'commercial-chamber-actor'}};
 }
 const change=/^(?:只更正|更正)\s*([甲乙])/.exec(t);
 const selected=classify(t);
 let cases=[], overview=false;
 // Named correction only replaces the explicitly named company; no context reuse from other routes.
 if(change&&prior?.scope==='commercial-chamber-actor'&&prior.cases?.some(x=>x.name===change[1])&&selected.k&&selected.direct&&asked.test(t)){
  if(selected.k==='guild')return null;
  cases=prior.cases.map(x=>x.name===change[1]?{name:x.name,type:selected.k}:x);
 }else{
  const hasDual=/甲(?:公司|行號)?(?:已|是|為|直接)/.test(t)&&/乙(?:公司|行號)?(?:已|是|為|直接)/.test(t);
  if(hasDual&&asked.test(t)){
   const a=t.search(/甲(?:公司|行號)?(?:已|是|為|直接)/),b=t.search(/乙(?:公司|行號)?(?:已|是|為|直接)/);
   const parts=(a<b?[[a,b,'甲'],[b,t.length,'乙']]:[[b,a,'乙'],[a,t.length,'甲']]);
   for(const [start,end,name] of parts){
    const x=classify(t.slice(start,end));
    if(x.alreadyGuild&&!city.test(x.p)&&!county.test(x.p))return null;
    if(x.alreadyGuild&&noRight.test(t)&&!/(?:直接(?:加入|入會|會員))[^。；]{0,6}(?:縣|直轄市)?商業會/.test(x.p))cases.push({name,type:'indirect',target:city.test(x.p)&&!county.test(x.p)?'city':'county'});
    else if(x.alreadyGuild&&noRight.test(t)&&/(?:不是|想去|想在|也想|只憑|負責人).{0,10}(?:商業會|投票)|乙可否/.test(t.slice(start,end)))cases.push({name,type:'indirect',target:city.test(x.p)&&!county.test(x.p)?'city':'county'});
    else if(x.k&&x.k!=='guild'&&x.direct)cases.push({name,type:x.k});
    else return null;
   }
  }else if((selected.k==='city'||selected.k==='county')&&asked.test(t)&&((membership.test(t)&&/團體會員|代表名額|配額|同業公會/.test(t))||/團體會員.{0,20}(?:代表|公司)/.test(t))) {
   overview=true;
   cases=[{type:selected.k,name:''}]; if(/縣商業會/.test(selected.p)&&guild.test(selected.p)&&noRight.test(t))cases.push({type:'indirect',target:'county',name:''});
   if(/選理事|理事.{0,10}選舉權/.test(t)&&guild.test(selected.p))cases.push({type:'guild',name:''});
  }else if(asked.test(t)&&selected.k==='city'&&selected.direct&&!/尚未入會|還沒入會|不是公司會員/.test(t)){
   cases=[{type:'city',name:change?.[1]||''}]; overview=membership.test(t);
   if(county.test(selected.p)&&/(?:縣商業會|縣市商業會).{0,8}(?:也|一樣|照搬|相同)/.test(t))cases.push({type:'county',name:''});
  }else if(asked.test(t)&&selected.k==='county'&&selected.alreadyGuild&&noRight.test(t)&&!/無(?:相應|相符|對應)|沒有(?:相應|相符|對應)|尚未成立/.test(t)){
   cases=[{type:'indirect',target:'county',name:''}];
  }else if(asked.test(t)&&(selected.k==='county'||chosen==='county')&&selected.direct&&!/團體會員|尚未入會|還沒入會|不是公司會員/.test(t)&&(!!change||chosen==='county')){
   cases=[{type:'county',name:change?.[1]||''}];
  }else if(asked.test(t)&&selected.k==='guild'&&selected.alreadyGuild&&entities.test(t)){
   cases=[{type:'guild',name:''}];
  }else return null;
 }
 const refMap=new Map();
 const refs=(n,label)=>{if(!refMap.has(n))refMap.set(n,source(n,label));};
 const steps=[];
 for(const x of cases){
  if(x.type==='indirect'){
   refs(12,'同業公會會員與代表');refs(x.target==='city'?57:55,'商業會會員');refs(60,'代表名額');
   const body=labels[x.target];
   steps.push([(x.name?x.name+'｜':'')+body+'的投票資格','不可以只憑加入商業同業公會、或擔任公司負責人，就直接在'+body+'投票。同業公會是商業會的團體會員，由團體依法產生的代表出席；你若另被該公會合法選派並具代表資格，才以那個代表身分出席，不是公司直接投票。']);
  }else if(x.type==='guild'){
   refs(12,'公司與指派代表');refs(15,'每家一至七人');refs(16,'代表資格');refs(18,'每位代表一權');refs(20,'理監事互選');
   steps.push(['商業同業公會：一至七位','公司或行號依會費等級及自己公會的章程指派一至七位，不是每家固定七位，也不套商業會直接會員的一位。代表須為成年負責人、經理人或現任員工，符合資格後每位代表各有一權，理監事由會員代表互選。']);
  }else{
   const territory=x.type==='city'?'直轄市':'縣（市）'; const body=labels[x.type];
   refs(x.type==='city'?57:55,'商業會會員'); refs(60,'團體與公司代表名額');
   if(overview)steps.push([body+'：團體會員與直接會員','團體會員是'+territory+'內的各業商業同業公會。'+territory+'內領有登記證照、沒有相應同業公會的公司或行號，可依該團體規定直接入會。團體會員的出席名額由各自分攤經費比例按商業會章程決定，不是一律一位。']);
   steps.push([(x.name?x.name+'｜':'')+body+'公司直接會員：只派一位','已直接入會的公司或行號，每家最多一位，由負責人或經理人其中一人擔任，不能兩人都當代表投票，也不適用同業公會一至七位。']);
  }
 }
 return {direct:true,guarded:true,category:'商業團體｜代表與投票資格',title:'先看參加的是哪個團體，再算代表名額',summary:steps.map(x=>x.join('：')).join(' '),steps,refs:[...refMap.values()],commercialChamberActorContext:{scope:'commercial-chamber-actor',cases},questionState:{focus:'commercial-chamber-actor'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedCommercialChamberActorSeats=route;
})(typeof window==='undefined'?globalThis:window);

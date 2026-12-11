(function(root){
'use strict';
const num='([0-9]{1,5}|[零〇一二兩三四五六七八九十百千]{1,9})';
const unit='(?:名|位|人|個|席|票)';
const stop='(?=[,，、；;。！？!?]|$)';
const guild='(?:商業(?:同業)?公會|同業公會)';
const county='(?:縣市|縣|市)商業會';
const groups=new RegExp(guild+'|'+county+'|同業公會','g');
const labels={guild:'商業同業公會',commerce:'縣市商業會'};
const domain=s=>s.endsWith('商業會')?'commerce':'guild';
const refs={
 recall:{title:'商業團體法第66條：大會罷免',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=66'},
 action:{title:'商業團體法第67條：主管機關的處分及核准',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=67'},
 minutes:{title:'商業團體法施行細則第25、41條：會議紀錄及商業會準用',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'},
 consent:{title:'商業團體法施行細則第43條：涉及目的事業時',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=43'}
};
function toNumber(s){
 if(/^\d+$/.test(s))return Number(s);
 const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},e={十:10,百:100,千:1000};
 if(!/[十百千]/.test(s))return Number([...s].map(x=>d[x]).join(''));
 let n=0,v=null;for(const c of s){if(e[c]){n+=(v??1)*e[c];v=null;}else v=d[c];}return n+(v??0);
}
function take(t,patterns){
 const values=new Set(patterns.flatMap(p=>[...t.matchAll(new RegExp(p,'g'))].map(m=>toNumber(m[1]))));
 return values.size>1?NaN:values.size?[...values][0]:null;
}
function read(t){return [
 take(t,['^(?:各有)?'+num+'席'+stop,'(?:總共|合計)'+num+'張代表票'+stop,'(?:全體(?:有效)?(?:會員)?代表|有效代表|合法代表|依法應計(?:代表)?|應到(?:代表)?|應出席(?:代表)?|全體|代表共)'+num+unit+'?(?:代表)?'+stop,num+unit+'(?:有效|合法|合格)?(?:會員)?代表(?=[裡中,，、；;。！？!?]|$)','^(?:的|會員(?:代表)?大會|(?:另一場|另外一場)也是罷免|罷免案|這一場)?(?:有|共有)?'+num+unit+'(?=[,，、；;。！？!?])','(?:罷免|該場|另一場)[,，、](?:有|共有|應到)'+num+unit+stop]),
 take(t,['(?:代表提出|提案者|提案人數|提議人數|提案|提議)'+num+unit+'?'+stop,num+unit+'(?:會員)?代表(?:依法)?(?:提出|連署|提案|提)(?=[,，、；;。！？!?]|$)',num+unit+'?(?:代表)?(?:代表出面提|出面提|提出|提起|提罷免(?:理事|監事)?|提|提議)'+stop,num+unit+'(?:代表)?出面提要拔(?:他|她)'+stop]),
 take(t,['(?:實際(?:有效)?出席|實到|(?<!應)出席|到場|有到|來了)'+num+unit+'?(?:代表)?'+stop,num+unit+'?(?:代表)?(?:出席|到場|到|來了|人到)'+stop]),
 take(t,['(?:同意(?:票)?|贊成(?:票)?|有效同意)'+num+unit+'?(?:同意未變|未變|不變)?'+stop,num+unit+'?(?:同意|贊成|點頭|說好)(?:未變|不變|都沒改)?'+stop])
 ];}
function summary(x,a){
 const [t,p,c,y]=a;
 if(a.some(Number.isNaN)||t<1||p!==null&&p>t||c!==null&&c>t||y!==null&&(y>t||c!==null&&y>c))return [labels[x]+'｜大會罷免','提供的人數或票數不一致，先核對有效名冊、提案人、出席及有效同意票，不能判定通過。'];
 const a0=Math.ceil(t/10), a1=Math.ceil(2*t/3), a2=c===null?null:Math.ceil(2*c/3);
 const failed=p!==null&&p<a0||c!==null&&c<a1||c!==null&&y!==null&&y<a2;
 const missing=[p===null?'有權提出的代表人數':null,c===null?'有效出席人數':null,y===null?'有效同意票數':null].filter(Boolean);
 const content='全體 '+t+' 位代表，至少 '+a0+' 位提出'+(p===null?'。':'，實際 '+p+' 位'+(p<a0?'不足。':'達標。'))+'出席至少 '+a1+' 位'+(c===null?'。':'，實到 '+c+' 位'+(c<a1?'不足。':'達標。'))+(c===null?'同意票門檻要用實際有效出席人數另外算。':'按有效出席計，同意至少 '+a2+' 票'+(y===null?'。':'，'+y+' 票'+(y<a2?'不足。':'達標。')));
 return [labels[x]+'｜大會罷免',content+(failed?'至少一關未達，不能通過。':missing.length?'還缺'+missing.join('、')+'，目前不能判定；只需補數字，不用提供姓名。':'已達三道人數門檻，不等於已依法解任。仍須核對是否確屬執行職務違法或營私舞弊、正式提案及表決程序，並由主管機關依法處理。')];
}
function route(q,last){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(new RegExp('(?:不是|並非|而非)(?:'+guild+'|'+county+'|改選)(?=[,，、；;。！？!?]|$)','g'),'');
 if(!t||t.length>380||/換(?:新|一)?題|(?<!不是普通)協會|工業|合作社|職業公會|工會|理事長|罷免.{0,3}代表|改派|代理|委託|除名|改選|修章|抵押|財產|補票|辭職|理事會|監事會|停權|假設|如果只是/.test(t)||/(?<!是)(?:不是|不問|不用|並非)(?:在問|要)?罷免/.test(t))return null;
 const twoChange=last?.guild&&last?.commerce&&/^延續/.test(t)&&/只更正公會贊成票從/.test(t)&&!/不同(?:大會|會議)|另開/.test(t);
 if(twoChange){
  const m=t.match(new RegExp('只更正公會贊成票從'+num+'變'+num+'[，,。]商業會仍是'+num+'人出席'));
  if(!m||toNumber(m[1])!==last.guild[3]||toNumber(m[3])!==last.commerce[2])return null;
  const g=last.guild.map((v,j)=>j===3?toNumber(m[2]):v);
  const steps=[summary('guild',g),summary('commerce',last.commerce)];
  return {direct:true,guarded:true,category:'商業團體｜大會罷免',title:'只更新公會的同意票',summary:steps.map(x=>x.join('：')).join(' '),steps,refs:[refs.recall],commercialRecallCountsContext:{...last,guild:g},questionState:{focus:'cross-commercial-recall-counts'}};
 }
 const linked=!!(last&&/^(?:更正|只更新|補充更正)/.test(t)&&/(?:同一場|上一題|剛才)/.test(t)&&!/另一場|另外一場|重開|改問|新會議/.test(t));
 if(!/(?:罷免|撤掉|換掉|要拔|提要拔|舞弊.{0,32}罷免|舞弊.{0,38}各自).?/.test(t)&&!linked&&!(/各有.{0,9}會員代表/.test(t)&&/舞弊/.test(t)&&/票數夠/.test(t))||!/理事(?!長)|監事/.test(t)&&!(linked||/(?:商業同業公會|縣商業會)罷免案/.test(t)&&last&&/同一場|剛才|上一題/.test(t)))return null;
 if(!new RegExp(guild+'|'+county).test(t))return null;
 const loc=[...t.matchAll(groups)], bodies={}, rawTallies={};
 if(!linked&&loc.length===2&&domain(loc[0][0])!==domain(loc[1][0])){
  const tail=t.slice(loc[1].index+loc[1][0].length);
  const shared=tail.match(new RegExp('各有'+num+'位會員代表[^。]*。[^。]*各自有'+num+'人提出[、，,]'+num+'人到場[、，,]'+num+'人贊成'));
  if(shared){for(const m of loc)rawTallies[domain(m[0])]=shared.slice(1).map(toNumber);}
  const separate=tail.match(new RegExp('[。；;]公會'+num+'席[、，,]'+num+'人提[、，,]'+num+'人到[、，,]'+num+'人贊成[；;]商業會'+num+'席[、，,]'+num+'人提[、，,]'+num+'人到[、，,]'+num+'人贊成'));
  if(separate){rawTallies.guild=separate.slice(1,5).map(toNumber);rawTallies.commerce=separate.slice(5,9).map(toNumber);}
  // Explicit shared total and separately attributed counts. Do not use the
  // chamber proposal count to fill a guild proposal that was not provided.
  const partial=tail.match(new RegExp('各有'+num+'(?:位|名|人)會員代表[^。;；]*[。]公會只有'+num+'(?:名|位|人)出席(?:及|和|、)'+num+'票(?:贊成|同意)[，,](?:沒說|未提供|不知道)幾(?:位|人)提案[；;]商業會'+num+'席[、，,]'+num+'人提[、，,]'+num+'人到[、，,]'+num+'人贊成'));
  if(partial){
   const [nt,gc,gy,ct,cp,cc,cy]=partial.slice(1).map(toNumber);
   if(nt!==ct)return null;
   rawTallies.guild=[nt,null,gc,gy];rawTallies.commerce=[ct,cp,cc,cy];
  }
 }
 const change=linked;
 const matchedPair=!!rawTallies.guild&&!!rawTallies.commerce;
 for(let i=0;!matchedPair&&i<loc.length;i++){
  const x=domain(loc[i][0]), part=t.slice(loc[i].index+loc[i][0].length,loc[i+1]?.index??t.length);
  let a=read(part);
  if(loc.length===1)a=read(t);
  if(a.some(Number.isNaN))return null;
  if(!a.some(v=>v!==null))continue;
  const old=rawTallies[x];
  if(old&&a.some((v,j)=>v!==null&&old[j]!==null&&v!==old[j]))return null;
  rawTallies[x]=old?a.map((v,j)=>v??old[j]):a;
 }
 for(const [x,values] of Object.entries(rawTallies)){
  let a=values;
  if(change&&last?.[x]&&/同一場|只更新|沒改|未變|不變/.test(t))a=a.map((v,j)=>v??last[x][j]);
  if(a[0]!==null)bodies[x]=a;
 }
 if(!Object.keys(bodies).length||Object.keys(bodies).length>1&&change)return null;
 const agency=/主管機關.{0,12}(?:直接|處分|撤免|報上級)|是否.{0,6}報上級|上級.{0,5}核准|需要.{0,5}報上級|要不要報上級|需不需要報上級|第67條/.test(t);
 const minutes=/會議紀錄|散會.{0,8}(?:紀錄|送誰)|紀錄仍|已散會|仍要記錄/.test(t);
 if(!change&&loc.some(m=>!bodies[domain(m[0])])&&!agency)return null;
 const steps=Object.entries(bodies).map(([x,a])=>summary(x,a));
 if(/等於解散|合在一起算/.test(t))steps.push(['各案分開','兩個會員大會各自算，不合併代表或票數；第66條是個別理監事罷免，不等於第67條解散團體。']);
 if(minutes)steps.push(['會議紀錄另外處理','不論罷免案是否通過，照實記提案、出席與表決結果。各場自實際閉會後 15 日內分送各會員（包括未到者），並報團體主管機關及目的事業主管機關備查。縣市商業會準用；不能把這兩場用一份紀錄合算，也不要把紀錄備查當成罷免解任。']);
 if(agency)steps.push(['主管機關撤免不是大會罷免','主管機關依第67條第1項第4款撤免是另一種處分，不用把它與第66條的大會罷免票數混算。下級主管機關作該款處分須報上級主管機關核准；目的事業主管機關依第67條第4項僅得作第1項第1到3款處分，不能因此自行撤免。涉及目的事業事項另依施行細則第43條先商得目的事業主管機關同意。']);
 return {direct:true,guarded:true,category:'商業團體｜大會罷免',title:'提案、出席、同意三關分開算',summary:steps.slice(0,Object.keys(bodies).length).map(x=>x.join('：')).join(' '),steps,refs:[refs.recall,...(minutes?[refs.minutes]:[]),...(agency?[refs.action,refs.consent]:[])],commercialRecallCountsContext:{...(change?last:{}),...bodies},questionState:{focus:'cross-commercial-recall-counts'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCommercialRecallCounts=route;
})(typeof window!=='undefined'?window:globalThis);

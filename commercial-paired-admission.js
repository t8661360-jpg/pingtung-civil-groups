(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const moi={title:'內政部函釋：區域內無相應同業公會的公司、行號入會',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219420'};
const prohibited=/工業會|工業同業公會|合作社|職業公會|工會|一般協會|社團法人|買會館|改選|罷免|選舉|投票|退會|出缺|罰鍰|罰款|裁罰|懲處|處罰|欠費|停業|歇業|第二階段|無照|逾期入會|通知限期|分公司|總公司|工廠|門市/;
const location=/屏東|當地|縣內|本縣|同一縣/;
const group=/(?:商業同業公會|同業公會|商業公會|公會|商業會)/;
const guild='(?:商業同業公會|同業公會|商業公會|相符公會|公會)';
const noty=/不確定|不知道|不清楚|尚未確認|還沒查|待查|是否有|有沒有|不曉得/;
const no=new RegExp('(?:沒有|確無|未成立|未設|尚無|找不到|查無|無)[^。！？,;]{0,24}'+guild+'|^(?:在屏東|在縣內|縣內|本縣|這一行|這邊|這個業別|也|確定|目前|證實|其實|早就){0,6}(?:沒有|確無|尚無|無)(?=$|[。！？,;、])');
const yes=new RegExp('(?:找得到|查到|設有|(?<!沒)有(?:了)?|已有|有組織|存在)[^。！？,;]{0,24}'+guild+'|'+guild+'(?:已成立|有成立|確實有|已經有|找得到)');
const openYes=/(?:已(?:經)?|實際|開始|都|也|早就)(?:實際)?(?:開業|營業|開張|開始做)|開業後|營業後|開了.{0,5}(?:天|日|週|個月)/;
const openNo=/(?:尚未|還沒|沒有|未)(?:開始|實際)?(?:開業|營業|開張|開始做)/;
const fresh=/^(?:換(?:新|一|個|一個)?題|另問|另外問|換案|換家公司)/;
const topic=/入會|加入|要加|加哪|去哪裡加|哪(?:裡|個團體|一種團體)|開始算|起算|加哪邊/;
function facts(t){
 const x=t.replace(/^[：:,;、。]*(?:公司|行號)?[：:]?/,'').replace(/(?:不再是|已不再是)(?:沒有|未成立|無)[^。！？,;]{0,18}(?=[,;。！？]|$)/g,'').replace(/(?:不是有|並非有)(?:相符|適當|對應|縣內)?(?:的)?(?:商業)?(?:同業)?公會/g,'').replace(/(?:還是|或|哪裡加|去哪裡).{0,3}(?:縣商業會|屏東縣商業會)/g,'');
 const status=noty.test(x)&&group.test(x)||noty.test(x)&&/有沒有|業別/.test(x)?'unknown':no.test(x)?'none':yes.test(x)?'local':null;
 const opened=openNo.test(x)?false:openYes.test(x)?true:null;
 return {status,opened,many:/兼營(?:兩|二|2|多)|兩(?:個營業項目|個業別|業)|至少加幾業/.test(x),rep:/代表|派幾位|負責人|經理|店員/.test(x)};
}
// A county trade guild and an operating company are separate applicants.
function countyGuildAndCompany(t,prior){
 if(!t||t.length>380||/工業會|工業同業公會|合作社|職業公會|工會|一般協會|社團法人|直轄市|全國|聯合會|分公司|總公司|服務據點|代表名額|理監事|投票|會費|退會|解散|停業|無照|兼營|兩業/.test(t))return null;
 const follow=!fresh.test(t)&&prior?.guildCompanyPair===true&&/^(?:我說錯|更正|只更正|只改|補充)/.test(t);
 const match=[...t.matchAll(/(?:^|[,:;、。]|[甲乙](?:和|跟|與))([甲乙])(?:是|為|那間|這邊|[：:]|確定|已確認|仍|有|要|應|均|現在|還|沒)/g)];
 let caseA,caseB;
 if(!follow){
  if(!location.test(t)||!/(?:入會|加入|加誰|加哪|催)/.test(t))return null;
  const tagged=[...t.matchAll(/([甲乙])(?:是(?!否)|為|[：:])/g)];
  if(tagged.length!==2||tagged[0][1]===tagged[1][1])return null;
  const parts=tagged.map((x,i)=>[x[1],t.slice(x.index+x[0].length,tagged[i+1]?.index??t.length).split(/[；;。]/)[0]]);
  const findsGuild=parts.find(([k,x])=>/^(?:未加入的|縣內|當地|屏東縣?(?:的)?|依法設立的|已成立的){0,5}(?:商業)?同業公會(?:本身|自己)?(?:[,、。;]|$)/.test(x));
  const findsCo=parts.find(([k,x])=>k!==findsGuild?.[0]&&/(?:公司|行號|商號)/.test(x));
  if(!findsGuild||!findsCo)return null;
  caseA=findsGuild[0];caseB=findsCo[0];
  prior={caseA,caseB,opened:null};
 }else{
  caseA=prior.caseA;caseB=prior.caseB;
  const explicitCounterpartCorrection=/(?:更正|說錯)/.test(t)&&/(?:原(?:先|本)(?:說|講)|不是|並非)/.test(t)&&/(?:對口|相符).{0,32}(?:不對|不正確|查到|確認)/.test(t)&&/(?:已(?:經)?查到有|已(?:經)?確認有|(?:確定|確認)(?:是)?沒有)/.test(t);
  if(!match.some(m=>m[1]===caseB)&&!new RegExp('^(?:只更正|更正|只改|補充)'+caseB+'[：:]').test(t)&&!/(?:公司|行號)/.test(t)&&!explicitCounterpartCorrection)return null;
 }
 let data=t;
 if(!follow){
  const tagged=[...t.matchAll(/([甲乙])(?:是(?!否)|為|[：:])/g)], i=tagged.findIndex(x=>x[1]===caseB);
  data=t.slice(tagged[i].index+tagged[i][0].length,tagged[i+1]?.index??t.length).split(/[；;。]/)[0];
 }else{
  const companyMarker=new RegExp('(?:只更正|更正|[,:;、。])'+caseB+'(?:[：:]|是|為|確定|已確認|現在|有|這邊|仍)?');
  const m=companyMarker.exec(t); if(m)data=t.slice(m.index+m[0].length-(/[有]/.test(m[0].slice(-1))?1:0));
  data=data.split(new RegExp('[,:;、。]'+caseA+'(?:仍|是|為|[：:])'))[0];
 }
 // Negating a prior 'no guild' is not the same as confirming that no guild exists.
 const verifiedLocal=follow&&/(?:不是|並非|原(?:先|本)(?:說|講))[^。！？;]{0,35}(?:沒(?:有)?|無)[^。！？;]{0,14}(?:對口|相符)[^。！？;]{0,36}(?:已(?:經)?查到有|已(?:經)?確認有|確定有)(?!沒有)/.test(data);
 const resolvedNo=/(?<![不未])確定(?:沒有|無|沒)(?:[。.;!?]|$)|(?:仍|依舊)(?:是|已|已經)?確定(?:沒有|無|沒)(?:[。.;!?]|$)/.test(data)&&/(?:對口|相符|公會)/.test(data);
 const counterpart=verifiedLocal?'local':resolvedNo?'none':/(?:不確定|不知道|不清楚|還沒查|有沒有|是否有).{0,16}(?:對口|相符|公會)/.test(data)?'unknown':/(?:沒有|確無|尚無|找不到|查無|無|(?<!還)沒).{0,12}(?:對口|相符|同業公會)/.test(data)?'none':/(?:有|查到|設有).{0,12}(?:對口|相符|同業公會)/.test(data)?'local':null;
 if(follow&&counterpart===null)return null;
 const opened=openNo.test(data)?false:openYes.test(data)||/新開業|已開店|依法開業|已(?:經)?在屏東(?:縣)?實際開業/.test(data)?true:prior.opened??null;
 const company=counterpart==='local'?'加入屏東同一業別的商業同業公會':counterpart==='none'?'加入屏東縣商業會，不是免入會':'若有對口就加屏東該業公會；確認沒有才加屏東縣商業會';
 const time=opened===false?'目前尚未實際開業，不從領照開始算；將來實際開業後一個月內辦理。':opened===true?'公司應於實際開業後一個月內辦理。既已開業，期限已從實際開業日起算；公會本身沒有這個開業起算點。':'公司的期限從實際開業後起算一個月，不從領照日算。';
 const steps=[[caseA+'｜同業公會本身','依商業團體法第55條第1款，應加入屏東縣商業會為團體會員。公司的開業後一個月規則，不套用在公會本身。'],[caseB+'｜公司行號',company+'。'+time]];
 if(/催|罰|通知|沒加|未加入|不加|寬限|入會程序/.test(t)){
  steps.push([caseA+'｜公會未入會','由縣商業會報請主管機關通知限期加入，逾三個月仍未加入依第63條第2項、第67條處理，不套公司罰鍰。'],[caseB+'｜公司未入會','由依法應加入的商業團體先書面通知，期限不得少於三個月；仍未入會，報主管機關另通知於三個月內加入，再逾期才依第63條第1項處理。']);
 }
 const choices=counterpart==='local'||counterpart==='none'?{}:{choiceHeading:'只確認'+caseB+'公司的業別是否有對口公會',choices:[{label:caseB+'有對口同業公會',question:'只更正'+caseB+'：確定有對口同業公會；其他照舊。'},{label:caseB+'沒有對口同業公會',question:'只更正'+caseB+'：確定沒有對口同業公會；其他照舊。'}]};
 return {direct:true,guarded:true,category:'商業團體｜公會與公司分開',title:'公會與公司不是同一種入會對象',summary:caseA+'公會本身要加入屏東縣商業會。'+caseB+'公司'+company+'。',steps,refs:[law(12),law(55),law(62),law(63),law(67),{title:'商業團體法施行細則第42條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=42'},moi],questionState:{focus:'cross-commercial-paired-admission'},localGuildContext:{guildCompanyPair:true,caseA,caseB,opened},...choices};
}
function route(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/个/g,'個').replace(/\s/g,'');
 const split=countyGuildAndCompany(t,prior);if(split)return split;
 if(!t||t.length>380||prohibited.test(t))return null;
 // "甲業/乙業" of one company is not the two-company case.
 if(/(?:公司|行號|商號)(?:的)?甲(?:業|項業務)/.test(t)&&/乙(?:業|項業務)/.test(t)&&/(?:尚|還|仍)?(?:未|沒)(?:有|實際|正式|真的)?(?:開始|開張|開業|營運|經營)/.test(t)&&!/兩(?:家|間)|兩家公司|另一家|另一間|甲公司|乙公司|甲行號|乙行號/.test(t))return null;
 const correction=!fresh.test(t)&&prior?.pairAdmission===true&&/^(?:只更正|只改|更正|補充|更改)/.test(t);
 const carry=correction&&/照舊|不變|只.{0,3}(?:更正|改)|其他|其餘/.test(t);
 const singleCorrection=t.match(/^(?:只更正|只改|更正|補充)(?:公司|行號)?([甲乙])(?:這邊|案|這一家|公司|行號)?[:，,、]?/)?.[1];
 const named=[...t.matchAll(/[甲乙]/g)];
 if(!correction&&(!named.some(m=>m[0]==='甲')||!named.some(m=>m[0]==='乙')||!/(?:公司|行號|商號|兩間|兩家|開業|開張)/.test(t)||!location.test(t)||!group.test(t)||!(topic.test(t)||/先答|要查什麼/.test(t))))return null;
 if(correction&&(!group.test(t)||!singleCorrection))return null;
 const parsed={甲:null,乙:null};
 for(let i=0;i<named.length;i++){
  const key=named[i][0];
  if(correction&&singleCorrection&&key!==singleCorrection)continue;
  const suffix=t.slice(named[i].index+1,named[i+1]?.index??t.length).split(/(?:兩(?:間|家)都|各要|兩個團體分開|兩家公司分開|請分開|到底各|各去哪裡|分開說|兩家各|這兩家各)/)[0];
  const before=t.slice(Math.max(0,named[i].index-64),named[i].index).split(/[。;!?、，,：:]/).at(-1)||'';
  const lead=/(?:公司|行號|商號)$/.test(before)&&group.test(before)?facts(before):{};
  const next=facts(suffix);
  next.status??=lead.status??null;next.opened??=lead.opened??null;
  if(!next.status&&next.opened===null&&!next.many&&!next.rep)continue;
  const old=parsed[key]||{};
  parsed[key]={status:next.status??old.status??null,opened:next.opened??old.opened??null,many:next.many||old.many,rep:next.rep||old.rep};
 }
 const explicitBothOpen=/(?:甲乙|兩(?:家|間)(?:公司)?|兩家公司)(?:[^,。;！？]{0,7})?(?:都|均|已經都)(?:在屏東(?:縣)?)?(?:已(?:經)?|開始|實際){0,3}(?:開業|開張|營業|開始做)/.test(t);
 const data={};
 for(const key of ['甲','乙']){
  const now=parsed[key]||{},old=carry?prior.cases?.[key]||{}:{};
  data[key]={status:now.status??old.status??null,opened:now.opened??(explicitBothOpen?true:old.opened??null),many:!!(now.many||old.many),rep:!!(now.rep||old.rep)};
 }
 if(!data.甲.status&&!data.乙.status)return null;
 const askRep=/代表|派幾位|負責人|經理|店員/.test(t);
 const unknown=[];
 const summaries=[],steps=[];
 for(const key of ['甲','乙']){
  const d=data[key];
  if(d.status==='local'||d.status==='none'){
   const place=d.status==='local'?'屏東相符業別的商業同業公會':'屏東縣商業會';
   const time=d.opened===false?' 尚未實際開業，不從領照日起算；將來開業後一個月內辦理。':d.opened===true?' 依實際開業日起算一個月，不從領照起算。':' 若已實際開業，期限從開業後起算一個月；尚未開業則不從領照日算。';
   summaries.push(key+'應加入'+place+'。');
   const repr=d.status==='none'?'如屬縣商業會直接公司、行號會員，只派一名負責人或經理，不能派一般店員。':'公司或行號本身是會員；商業同業公會的代表由公司依章程指派，依第15、16條，可由成年負責人、經理或現任職員充任，名額依其公會章程及法定範圍。';
   steps.push([key+'｜'+place,(d.status==='local'?'已知有相符的縣內同業公會，依第12條由依法登記且實際經營該業的公司或行號入會。':'確認實際業別沒有相符的縣內同業公會，依法登記的公司或行號依第55、62條及內政部函釋，加入屏東縣商業會。')+time+((askRep||d.rep)?' '+repr:'')+(d.many?' 同時經營兩業以上，除其他法律另有規定，至少選擇一業加入相符的業別公會。':'')]);
  }else{
   unknown.push(key);
   summaries.push(key+'先確認實際業別在屏東有沒有相符的同業公會。');
   steps.push([key+'｜只補這一個關鍵資料','有相符的同業公會則加入該公會；確認沒有則依資格改辦縣商業會。不必把其他家已提供的資料再問一次。']);
  }
 }
 return {direct:true,guarded:true,questionState:{focus:'cross-commercial-paired-admission'},title:'兩家公司各看自己的業別及公會',category:'商業團體｜分案入會',summary:summaries.join(' '),steps,refs:[law(12),law(15),law(16),law(55),law(60),law(62),moi],localGuildContext:{pairAdmission:true,cases:data},...((unknown.length===1)?{choiceHeading:'確認'+unknown[0]+'有沒有相符公會',choices:[{label:unknown[0]+'有相符同業公會',question:'只更正'+unknown[0]+'：屏東有相符同業公會，其他照舊；請分說入會。'},{label:unknown[0]+'沒有相符同業公會',question:'只更正'+unknown[0]+'：屏東沒有相符同業公會，其他照舊；請分說入會。'}]}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;return;}
root.verifiedCommercialPairedAdmission=route;
})(typeof window!=='undefined'?window:globalThis);

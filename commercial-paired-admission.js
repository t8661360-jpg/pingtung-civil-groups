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
function route(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/个/g,'個').replace(/\s/g,'');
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

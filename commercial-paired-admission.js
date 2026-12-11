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
// Keep the two roles separate even when a speaker does not label them 甲 and 乙.
function explicitLocalRoles(t,prior){
 if(!t||t.length>310||/工業|工會|合作社|協會|社團法人|直轄市|全國|外商|聯合會|總公司|分公司|服務據點|多業|兼營|投票|罷免|改選|理監事|停業|退會|會費|遞補/.test(t))return null;
 const freshText=t.replace(/^(?:另問|另外問|換個題目|換題)[:,]?/,'');
 const follow=!fresh.test(t)&&prior?.plainGuildCompanyPair===true&&/^(?:更正|補充|只更正).{0,10}(?:另外那家|那家|這家|這間)?(?:公司|行號|商號)/.test(t);
 let companyPart='',isOpen=null;
 if(follow){
  companyPart=t.split(/[。!?](?=(?:屏東)?這個(?:商業)?同業公會|(?:另一案|原本的|原來的)(?:這家)?公會)/)[0];isOpen=prior.opened??null;
 }else{
  const pieces=freshText.split(/(?:[!?;。]|,)(?=(?:另外|另有|還有|另一)(?:在)?(?:一)?(?:家|間|邊)?(?:在)?(?:屏東(?:縣)?)?)/);
  if(pieces.length!==2||!location.test(freshText)||/代表|罰|處分|通知|未入會|欠費/.test(freshText))return null;
  const isGuild=x=>/(?:商業同業公會|同業公會)(?:本身|自己|自身)/.test(x)&&
    /(?:要|應|得|需要|也)(?:不要|不必)?(?:加入|加|入|進)(?:(?:屏東(?:縣)?|縣|本縣)商業會|哪(?:一)?(?:個|裡|邊)|誰)/.test(x)&&
    !/不是(?:商業同業公會|同業公會)|並非|不確定|別的縣|外縣|公司|行號|商號/.test(x);
  const isCompany=x=>/(?:公司|行號|商號)/.test(x)&&/(?:要|得|該|應)(?:加入|加|入|進)(?:哪(?:一)?(?:個|裡|邊)|誰)/.test(x)&&!/(?:同業公會|公會)(?:本身|自己|自身)/.test(x);
  if(isGuild(pieces[0])&&isCompany(pieces[1]))companyPart=pieces[1];
  else if(isCompany(pieces[0])&&isGuild(pieces[1]))companyPart=pieces[0];
  else return null;
 }
 if(/(?:還沒|尚未|沒有|未)(?:開始|實際)?(?:開業|營業|開張)/.test(companyPart))isOpen=false;
 else if(openYes.test(companyPart)||/新開(?:張|業)?的|已開店|今天(?:才|已)?(?:實際)?(?:開始)?(?:開業|營業)|剛(?:開始)?營業/.test(companyPart))isOpen=true;
 const evidence=companyPart.split(/(?:如果|若(?:是|有|查|將來)|假設|倘若)/)[0];
 const cleaned=evidence.replace(/(?:,|;|。)?(?:而)?不是(?:沒有|無)(?:對口|相符|對應)?(?:的)?(?:商業同業)?公會?(?=[,!?.。;]|$)/g,'').replace(/[,;](?:而)?不是沒有(?=[,;。!?]|$)/g,'');
 const topicCounterpart=/(?:對口|對應|相符)(?:的)?(?:商業同業|商業|同業)?公會/;
 const pos=/(?:已(?:經)?查(?:明|到)|查到|確認|確定|已經|確實)(?:本縣|屏東縣?|縣內)?有(?:對口|相符|對應)(?:的)?(?:商業同業|商業|同業)?公會/.test(cleaned);
 const neg=/(?:已(?:經)?查明|確認|確定|確實)(?:本縣|屏東縣?|縣內)?(?:沒有|無)(?:對口|相符|對應)(?:的)?(?:商業同業|商業|同業)?公會/.test(cleaned);
 const uncertain=/(?:不確定|不知道|尚未確認|還沒查|只是在網路|查不到|找不到|有沒有|是否有|可能|聽說)/.test(cleaned);
 if(!topicCounterpart.test(companyPart)&&!follow)return null;
 const counterUnchanged=follow&&/對口(?:公會)?不變|相符(?:公會)?不變|對應(?:公會)?不變/.test(companyPart)&&!uncertain&&!pos&&!neg;
 if(follow&&!topicCounterpart.test(companyPart)&&!counterUnchanged)return null;
 const status=counterUnchanged?(prior.counterpart??'unknown'):uncertain||pos===neg?'unknown':pos?'local':'none';
 const guildText='依商業團體法第55條第1款，屏東縣的商業同業公會本身要加入屏東縣商業會，是團體會員。';
 const companyText=status==='local'?'若已依法登記且實際開業，加入屏東當地相符的商業同業公會；同一業別不因此直接加入縣商業會。':status==='none'?'若已依法登記且實際開業，並確定該業在縣內沒有相符的同業公會，就直接加入屏東縣商業會，是公司、行號會員。':'公司要先確認該業在屏東有沒有相符的商業同業公會。網路查不到不等於確定沒有；有就加入相符公會，確實沒有才直接加入縣商業會。';
 const timing=isOpen===false?'尚未實際開業，不從領證日開始起算。':isOpen===true?'公司實際開業後一個月內辦理，不從領登記證起算。'+(/今天(?:才|已)?(?:實際)?(?:開始)?(?:開業|營業)/.test(companyPart)?'你說今天才開業，因此期限以今天的實際開業日為基準。':'既已實際開業，期限已依實際開業日起算。')+'公會本身不套公司的開業起算。':'公司實際開業後一個月內辦理，不從領登記證起算；公會本身不套公司的開業起算。';
 const sameProcedure=follow&&/(?:公會(?:本身|自己)?(?:未加|未入|沒加|不加|不入)|公會那案).{0,12}(?:罰|處分)|(?:公會|商業會).{0,12}(?:套用|比照|用)(?:公司|行號).{0,6}(?:罰|處分)/.test(t);
 const procedure='公會本身未依法加入，由縣商業會報請屏東縣政府通知限期加入；逾三個月仍不入會，依第63條第2項及第67條處理，不套第63條第1項的公司罰鍰。';
 const options=status==='unknown'?{choiceHeading:'只確認這家公司的實際業別在屏東有沒有對口公會',choices:[{label:'這家公司有對口公會',question:'只更正公司：確認有對口公會，其餘照舊。'},{label:'這家公司確定沒有對口公會',question:'只更正公司：確定沒有對口公會，其餘照舊。'}]}:{};
 return {direct:true,guarded:true,title:'公會和公司分開辦入會',category:'商業團體｜公會與公司分開',summary:guildText+companyText,steps:[['公會本身',guildText],['另外那家公司',companyText],['期限從實際開業起算',timing],...(sameProcedure?[['公會未入會的處理',procedure]]:[])],refs:[law(12),law(55),law(62),...(sameProcedure?[law(6),law(63),law(67)]:[]),moi],questionState:{focus:'cross-commercial-paired-admission'},localGuildContext:{plainGuildCompanyPair:true,opened:isOpen,counterpart:status},...options};
}
// One existing guild and one newly registered business; track their proceedings independently.
function boundedCountyNewBusiness(t,prior){
 if(!t||t.length>255||/工業|工會|合作社|一般協會|職業公會|全國|直轄市|外商|聯合會|總公司|分公司|服務據點|(?:甲|乙)(?:是|為|公司|公會)|兩家公司|第二家|別的縣|外縣|改選|投票|會費|停業|復業|退會|兼營|違反章程|吊銷|解散|如果|假設|可能已經/.test(t))return null;
 const x=t.replace(/^(?:另問|另外問|換題)[:,]?/,'');
 const a=/^(?:更正|只更正|我說錯了)[:,]?(?:這家|那家|另外那家)?(?:公司|行號|商號)/.test(x)&&prior?.newBusinessCountyPair===true&&!fresh.test(t);
 const business='(?:公司|行號|商號)';
 let section=x;
 if(!a){
  if(!/屏東/.test(x)||!/(?:各(?:自)?(?:加入|加|入)|兩邊|兩方|誰加(?:入)?誰|公會和公司|分開說)/.test(x)||!/(?:加入|入會|加誰|入誰)/.test(x))return null;
  const trailingGuild=/[。;]屏東縣?商業同業公會[。!?]?$/.test(x)&&/(?:^|[,;。])公會(?:那邊|本身|自己)(?:還沒|未|尚未)(?:入|加|加入)縣商業會/.test(x)&&/公會和公司/.test(x);
  const declaredGuild=trailingGuild||/屏東(?:縣)?(?:的)?(?:商業)?同業公會(?:本身|自己|自身)?(?:目前|目前還|仍|一直)?(?:尚未|還未|還沒|未|沒有|沒)(?:加入|入|加)(?:屏東(?:縣)?|本縣|縣)?(?:商業會|商會)/.test(x);
  const marker=x.match(new RegExp('[;。,:、](?:另一家|另外一家|一家公司以外)?'+(trailingGuild?'(?:店|公司|行號|商號)':business)+'(?:新|才|剛|剛剛|已經|已|只是)?(?:領到|領|拿到|有了|登記)'));
  if(!declaredGuild||!marker)return null;
  section=x.slice(marker.index+1);
 }else{
  if(/不是同一|另一家|改問別|公會也改|公會已經入|公會已加入/.test(x))return null;
  section=x.split(/[,;。](?=公會(?:本身|自己|那邊)?(?:仍|還|不變|也|未|沒有))/)[0];
 }
 const alone=section.split(/(?:誰加誰|各自|兩邊|分開說|我想問|請問|是否可以不用通知)/)[0];
 const negative=/(?:還沒|尚未|沒有|還沒有)(?:開始|正式|實際|對外)?(?:開業|開張|營業|開門做生意|做生意)/;
 const currently=alone.replace(/(?:不是|並非)(?:還沒|尚未|沒有)(?:開始|正式|實際|對外)?(?:開業|開張|營業|開門做生意|做生意)/g,'');
 const newOpen=/(?:今天|今日)(?:才|已|已經|剛)?(?:正式|實際|正式開始|開始)?(?:開業|開張|營業|開門做生意|做生意)/.test(currently);
 const notOpen=negative.test(currently);
 if(!a&&(!notOpen||newOpen))return null;
 if(a&&newOpen===notOpen)return null;
 const inCounty='(?:在)?(?:本縣|屏東(?:縣)?|縣內|當地)?';
 const context=/(?:主管機關|縣政府|縣府).{0,7}(?:正式確認|確認|證實|說|已查到|查明)/;
 const local=new RegExp(inCounty+'(?:確實|確定|已經|早已)?有(?:對口|相符|對應)(?:的)?(?:商業同業|同業|商業)?公會');
 const none=new RegExp(inCounty+'(?:確實|確定)?(?:沒有|無)(?:對口|相符|對應)(?:的)?(?:商業同業|同業|商業)?公會');
 const uncertainAuthority=/(?:主管機關|縣政府|縣府).{0,6}(?:沒(?:有)?|還沒|無法|尚未)(?:正式)?(?:確認|證實)|(?:不確定|未確認|還不清楚|可能|尚未).{0,9}(?:有沒有|有|沒有|無)(?:對口|相符|對應)/.test(currently);
 const verified=uncertainAuthority?null:currently.match(context);
 const finding=verified?currently.slice(verified.index+verified[0].length):'';
 const bare='(?:在)?(?:縣內|本縣|屏東縣?)?(?:確實|確定|已經)?';
 const trueNone=none.test(finding)||new RegExp('^'+bare+'(?:沒有|無)對口(?=[,;。!?]|$)').test(finding);
 const positiveFinding=finding.replace(/(?:沒有|並無|確無)有?(?:對口|相符|對應)[^,;。]{0,12}/g,'');
 const trueLocal=local.test(positiveFinding)||new RegExp('^'+bare+'有對口(?=[,;。!?]|$)').test(positiveFinding);
 const online=/(?:網路(?:上)?|網站|網頁|查詢|網上).{0,8}(?:找不到|查不到|沒看到|查無)/.test(currently);
 if(!a&&!online&&!trueLocal&&!trueNone)return null;
 if(a&&!trueLocal&&!trueNone&&!online)return null;
 const kind=trueLocal&&!trueNone?'local':trueNone&&!trueLocal?'none':'unknown';
 const guildAnswer='屏東縣商業同業公會本身應加入屏東縣商業會，成為團體會員（商業團體法第55條第1款）。';
 const status=kind==='local'?'主管機關確認有對口，依法登記且實際開業後應加入該業的屏東商業同業公會。':kind==='none'?'主管機關確認沒有相符同業公會，依法登記且實際開業後應直接加入屏東縣商業會。':'網站找不到不是確認無對口；先向屏東縣政府核對實際營業業別及公會，確認有就加入該業公會，確實沒有才加入屏東縣商業會。';
 const deadline=newOpen?'公司今天才實際開業，從今天起算一個月辦理。':'公司尚未實際開業，一個月還未起算，不從領照日算。';
 return {direct:true,guarded:true,category:'商業團體｜公會與新開業公司',title:'分開看入會對象、開業日期與通知',summary:guildAnswer+deadline+status,
  steps:[['公會｜未加入的程序','由縣商業會報請主管機關通知限期入會，逾三個月仍未加入才依第63條第2項、第67條處理，不套公司罰鍰。'],['公司｜未加入的程序',deadline+'若已屆期而依法應加未加，先由應加入的團體發書面通知至少三個月、再報主管機關另通知三個月；再次逾期才依第63條第1項處理，不會現在不經通知直接開罰。']],
  refs:[law(12),law(55),law(62),law(63),law(67),{title:'商業團體法施行細則第42條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=42'},moi],
  questionState:{focus:'cross-commercial-paired-admission'},localGuildContext:{newBusinessCountyPair:true,opened:newOpen,counterpart:kind}};
}
function route(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/个/g,'個').replace(/\s/g,'');
 const bounded=boundedCountyNewBusiness(t,prior);if(bounded)return bounded;
 const plain=explicitLocalRoles(t,prior);if(plain)return plain;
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

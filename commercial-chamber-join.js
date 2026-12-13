/* 公會「加入商業會」的問題：主體是公會，不是公司、行號入公會。依商業團體法第55、63、67條原文。 */
(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const rules=n=>({title:'商業團體法施行細則第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno='+n});
const noGuildOpinion={title:'內政部函釋：縣內無相符同業公會時應加入所在地商業會',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219420'};
const hasGuild=/(?:商業(?:同業)?公會|同業公會)/;
const hasChamber=/(?:商業會(?!員)|商業會會員)/;
const actorCompany=/(?:公司|行號|商號|店家)/;
const joining=/(?:加入|入會|團體會員|直接會員|未加入|沒參加|沒入|尚未入)/;
// 商會 is ambiguous by itself. Expand it only inside a scoped commercial-guild admission question.
function chamberAlias(raw){
 const clearGuild=hasGuild.test(raw);
 const corrected=/(?:講|問)的是公會(?:本身|自己|自身)[，,。；;](?:並非|不是)(?:會員)?(?:公司|行號|商號|店家)/.test(raw);
 if(!clearGuild&&!corrected)return raw;
 if(!/(?:加入|入會|(?:不|沒|要|可|須|得|能|否)加|(?:不|沒|要|可|須|得|能|否)進|(?:不|沒|要|可|須|得|能|否)入)/.test(raw))return raw;
 if(/外國商會|外商商會|美國商會|日本商會|歐洲商會|青年商會|跨國商會|國際商會|台商會|臺商會|總商會|商會的?(?:電話|地址|名冊|網站)|直轄市|全國/.test(raw))return raw;
 let t=raw.replace(/((?:加入|[進加入])(?:屏東(?:縣)?|本縣|縣)?|[，,。；;])商會(?=[嗎呢喔啦，,。；;？?！!的由自]|$)/g,'$1商業會');
 if(!clearGuild&&corrected)t=t.replace(/(^|[，,。；;])公會(?=(?:不|沒|還沒|未|尚未)(?:進|加|入))/g,'$1商業同業公會');
 return t.replace(/((?:公會(?:自己|自身|本身)?).{0,12}(?:不|沒|未|要|得|須))(?:進|加|入)(?=(?:屏東(?:縣)?|本縣|縣)?商業會)/g,'$1加入');
}
const guildMembership=['公會本身：加入縣（市）商業會','縣（市）商業同業公會是縣（市）商業會的團體會員。公會依法應入會而未入會，由商業會報請團體主管機關通知限期入會；逾三個月仍不入會，依第63條第2項及第67條由主管機關依法處分。不能直接套第63條第1項的公司罰鍰。'];
function scopedCountyMembership(t,prior){
 if(!t||t.length>230||/工業同業公會|職業公會|工會|合作社|全國|直轄市|高雄|國際|外商|日本商會|青年商會|改選|退會|欠費|遷址|兼營|分公司|復業|停業/.test(t))return null;
 const scoped=/(?:屏東(?:縣)?|本縣|縣內|縣(?:市)?)(?:的)?商業同業公會/.test(t)||/商業同業公會(?:本身|自己)/.test(t);
 if(/(?:我們|本會|這個團體)(?:並)?不是.{0,8}商業同業公會|不是問商業同業公會|而是一般協會/.test(t))return null;
 const shopNegation=/(?:[，,。；;]|^)(?:不是|並非)(?:在問|問|我們的?|下面的?|旗下的?|底下的?|會員的?)*(?:公司行號|公司|行號|商號|店家)(?=[，,。；;！？?!]|$)/;
 const noJoin=/(?:不|沒|未|還沒|尚未)(?:加(?:入)?|進|入)(?:屏東縣?|本縣|縣)商(?:業)?會/;
 const asksDuty=/(?:要不要|可以選擇不|一定要|須不須|是否(?:需|要)?|能不能不)(?:加(?:入)?|進|入)(?:屏東縣?|本縣|縣)?商(?:業)?會/;
 const groupLinked=(noJoin.test(t)||asksDuty.test(t))&&scoped;
 const split=t.split(/(?:公司|行號|商號|店家)?另問[，,：:]?|再問[，,：:]?/);
 const explicitBusiness=split.length===2&&/(?:公司|行號|商號|店家)/.test(t)&&/開張|營業|開業/.test(split[1])&&/期限|(?:[一1])個月|起算|開始算/.test(split[1]);
 const correction=prior?.scopedCountyBusiness===true&&/^(?:更正|只更正)/.test(t)&&/公司|行號|店家/.test(t)&&/公會本身.{0,13}(?:不變|照舊|還是)/.test(t)&&/期限|(?:[一1])個月|起算|開始算/.test(t)&&!/換題|另問/.test(t);
 if(!groupLinked&&!correction)return null;
 const solo=groupLinked&&shopNegation.test(t)&&!/另問|另外|另有|兩件|兩者/.test(t)
  &&/縣政府|主管機關|誰.{0,5}(?:通知|處理|報)|罰|處分|不加.{0,7}怎麼辦/.test(t);
 if(!solo&&!explicitBusiness&&!correction)return null;
 const intro='縣（市）商業同業公會本身應加入所在地縣（市）商業會。未依法加入，由商業會報請主管機關通知限期入會；逾三個月仍不加入，再依第67條由主管機關依法處分。這不是對店家的公司罰鍰，也不是由商業會自行開罰。';
 const business=explicitBusiness?split[1]:t.split(/(?:其他|公會本身)/)[0];
 const notOpen=/(?:確定|確實|從未|從來(?:都)?沒).{0,10}(?:沒開張|未開張|沒開業|未開業|還沒開|沒營業|未營業|從未開張|從未開業)|從未(?:開張|開業|營業)/.test(business)&&!/可能|不確定|不是還沒|不是未|不是從未/.test(business);
 const ending=solo?'':notOpen?'公司如果確實從未實際開業，入會的一個月尚未起算；公司這項更正不會改變公會的入會義務。':'公司是否實際開業尚待確認。若已實際開業且有相符的同業公會，§12 的一個月從實際開業日起算，不從登記日。請只確認這家公司現在是否實際開始營業。';
 return {direct:true,guarded:true,category:'商業團體｜入會主體及通知',title:solo?'公會不加入：由商業會報請主管機關通知':'先分公會入會和公司開業日',summary:intro+ending,steps:[guildMembership],refs:[law(55),law(63),law(67),...(!solo?[law(12)]:[])],countyActorContext:{countyActorMembership:true,scopedCountyBusiness:!solo},questionState:{focus:'cross-explicit-answer-gate'}};
}
function countyActorMembership(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const oral=scopedCountyMembership(t,prior);if(oral)return oral;
 const correctedCompany=t.match(/^(?:更正[，,：:]?)?(?:我)?(?:不是|並非)(?:在)?問(?:商業同業)?公會(?:本身)?(?:要不要)?(?:加入|加)(?:屏東縣?|本縣|縣)?(?:商業會|商會)[，,；;。](?:而|我|我們)?(?:是|現在)?(?:在)?問(.+)$/);
 if(correctedCompany&&/^(?:剛|新|最近|已)?(?:開的|開業的|登記的)?(?:公司|行號).{0,10}(?:加入|加|入)同業公會/.test(correctedCompany[1])&&/多久|何時|什麼時候|起算/.test(correctedCompany[1])&&!/欠費|罰|稅|幾票|選舉|競合|停業|從來沒開|尚未開|還沒開|工業|工會|合作社|沒有(?:相符)?同業公會|另一/.test(correctedCompany[1])){
  return {direct:true,guarded:true,category:'商業團體｜公司開業與入會',title:'從實際開業起算，不是登記日',
   summary:'你問的是公司。依法登記的公司、行號若當地有相符的商業同業公會，應於實際開業後一個月內加入，不是從登記那天起算。',
   steps:[['確認實際業別及公會','如果確認所在地沒有相符的商業同業公會，另按第55條第2款判斷是否加入縣（市）商業會；找不到名冊不等於確定沒有。']],
   refs:[law(12),law(55)],countyActorContext:{countyActorMembership:true}};
 }
 const county=/(?:屏東縣?(?:的)?|本縣(?:的)?|縣(?:市)?(?:的)?)商業會/;
 const groups=/(?:屏東(?:縣)?(?:的)?|本縣(?:的)?|縣(?:內|市)?(?:的)?)?(?:商業(?:同業)?公會|同業公會)/;
 const join=/(?:加入|入會|要(?:不要)?加|加屏東|進縣|直接進)/;
 if(!t||t.length>260||!county.test(t)||/直轄市|全國商業總會|工業同業公會|職業公會|外商商會|日本商會|同業公會.{0,6}成立第二|代表|理事|監事|會費|地址|電話/.test(t))return null;
 const clean=t.replace(/(?:^|[，,；;。！？?!])(?:不是|並非|不問|不要回答)(?:在問|問|我們的?|下面|旗下|底下|會員|某間|某家)*(?:公司(?:[、／/]?行號)?|行號|商號|店家|店)(?:要入公會|要不要入會|入會|啦|喔)?(?=[，,；;。！？?!]|$)/g,';');
 const contrast=/^(?:更正|補充)/.test(clean)&&prior?.countyActorMembership&&/(?:公司|商號|行號)/.test(clean)&&/不是沒有相符公會|已(?:確認|確定).{0,12}有相符/.test(clean)&&/已實際開業|已開業|已營業/.test(clean);
 const form={direct:true,guarded:true,category:'商業團體｜縣商業會與公會分流',refs:[law(12),law(55),law(63),law(67)],countyActorContext:{countyActorMembership:true}};
 const companyYes='這家若已在當地依法登記且實際開業，有相符公會，就應自實際開業後一個月內加入當地該業商業同業公會，不用無相符公會的理由直接加入縣商業會。';
 const companyNo='這家若已在縣內依法登記並營業，且經確認確無相符的同業公會，依第55條第2款應直接加入所在地縣商業會。';
 if(contrast)return {...form,title:'既有相符公會，不用無公會例外',summary:companyYes,steps:[]};
 const missingActor=/(?:公司(?:還是|或是?)公會|公會(?:還是|或是?)公司).{0,10}(?:沒說|沒講|不清楚|不確定)|(?:沒說|不確定).{0,8}(?:誰要加入|哪個主體)/.test(clean);
 if(missingActor&&join.test(clean))return {...form,title:'先確認是哪一方要加入',summary:'請先確認要加入的是縣內同業公會本身，還是已登記並開業的公司或行號？若說的不是縣（市）商業會，也請提供商會正式名稱，不先套同一規定。',steps:[],countyActorContext:null};
 const shopOnly=/^(?:另問[：:,，]?)?(?:這家(?:店|公司|行號|商號)|我們公司|我是公司)/.test(clean)&&!/(?:公會本身|公會自己|兩件|一家.{0,40}另一家|這兩家|未開業|還沒開|沒營業)/.test(clean);
 if(shopOnly&&join.test(clean)&&/(?:已登記開業|已在.{0,12}(?:登記並|登記及|登記後)開業|正式開業)/.test(clean)&&/(?:確認|確定|確實)有相符.{0,7}(?:公會|業別)/.test(clean)&&!/不確定|還沒確認|兼營/.test(clean))return {...form,title:'同一業別已有相符公會，按開業後一個月辦',summary:companyYes,steps:[]};
 const slices=clean.split(/[。；;！？?!]/).map(x=>x.replace(/^[，,]+/,'')).filter(Boolean);
 const guildSelf=/(?:問|講|指)的是(?:縣內|本縣|屏東縣)?(?:商業)?同業公會(?:本身|自己|自身)/.test(clean);
 const guildPart=slices.find((part,i)=>{
  if(!county.test(part)||!join.test(part)||/^(?:不是|並非)(?:屏東縣|本縣)?(?:商業)?同業公會/.test(part))return false;
  return (groups.test(part)||slices.slice(0,i).some(x=>groups.test(x)))&&(guildSelf||/公會(?:本身|自己|自身|整個公會)|(?:本縣|屏東縣)(?:的)?商業同業公會.{0,8}(?:不加入|未入|應加入|須加入)/.test(part))||/^(?:請問|我們)?(?:這個)?(?:同業公會|商業同業公會).{0,15}(?:要不要加|是否應加入).{0,12}(?:縣|屏東)/.test(part)||/^(?:要不要|是否|應否|是不是)(?:要)?(?:加|加入)(?:屏東縣?|本縣|縣).{0,3}商業會/.test(part)&&slices.slice(0,i).some(x=>groups.test(x)&&/整個公會|本身|自己/.test(x));
 });
 if(!guildPart||/^(?:不是|並非)(?:在問|說)?(?:商業)?同業公會(?:本身|自己|自身)/.test(clean))return null;
 const company=/公司|行號|商號|店家/.test(clean);
 const pair=/兩件|兩種|三種|另一家|一家公司|一家實際|這兩家|一邊|另一方面/.test(clean);
 if(company&&!pair&&!/公司(?:未入會|的)?罰鍰|有沒有跟公司一樣/.test(clean))return null;
 if(pair){
  const rows=slices.filter(x=>/(?:公司|行號|商號|店家)/.test(x)&&!/(?:處理、能否照|罰鍰？|不加入.+罰鍰)/.test(x));
  const exists=rows.some(x=>/(?:有對應|有相符|確認有).{0,9}(?:公會|業別)/.test(x.replace(/(?:沒有|無)相符.{0,6}(?:公會|業別)/g,'')));
  const absent=rows.some(x=>/(?:確認|確實|確定)(?:沒有|無)相符.{0,6}公會/.test(x));
  if(!exists&&!absent)return null;
  const steps=[guildMembership,...(exists?[['有相符公會的公司或商號',companyYes]]:[]),...(absent?[['確實無相符公會的公司或商號',companyNo]]:[])];
  return {...form,title:'公會和公司、行號各自判斷',summary:'題述縣（市）商業同業公會本身應加入所在地縣（市）商業會。'+(exists?companyYes:'')+(absent?companyNo:''),steps};
 }
 return {...form,title:'同業公會本身應加入所在地縣商業會',summary:'要。問的是公會本身，不是旗下店家。縣（市）商業同業公會依商業團體法第55條第1款加入所在地縣（市）商業會。',steps:[guildMembership]};
}
function mixed(t){
 if((!hasGuild.test(t)&&!/甲公會.{0,8}(?:沒|未)(?:加入|入)縣商業會/.test(t))||!actorCompany.test(t)||!joining.test(t))return null;
 const companyRole=/(?:公司|行號|商號)(?:本身|一方|這邊|的情況|會員)?[^。；;!?！？]{0,22}(?:有相符|有對應|沒有相符|沒有對應|無相符|已開業|業別|(?:不知|不確定).{0,10}(?:有沒有|是否有))|(?:有相符|有對應|沒有相符|沒有對應|無相符)公會的(?:公司|行號|商號)|一個是.{0,12}(?:公司|行號|商號)|一(?:家|間).{0,12}(?:公司|行號|商號)|(?:公司|行號|商號)與公會/.test(t);
 const guildRole=/公會(?:本身|自身|自己|(?:是)?要不要加入)|(?:商業(?:同業)?公會|同業公會|甲公會)(?:還是|尚|仍|一直)?(?:沒|未|沒有|尚未|未曾|不)(?:加入|入會|入).{0,10}(?:商業會|各自應加入的團體)/.test(t);
 const splitExplicit=/(?:各|分別).{0,12}(?:加誰|入會|通知|期限)/.test(t)&&/(?:商業同業公會|同業公會)(?:本身|自己|自身).{0,8}(?:不|沒|未)加入.{0,5}商業會/.test(t)&&/(?:公司|行號|商號).{0,9}(?:不|沒|未)(?:入|進|加)(?:相符|對應)的?(?:商業)?同業公會/.test(t);
 if((!companyRole&&!splitExplicit)||(!guildRole&&!splitExplicit)||!/(?:兩|各|分別|另一|一個是|分答|甲.{0,35}乙)/.test(t))return null;
 const twoCases=/兩種情形|分(?:別)?答|各自|有(?:相符|對應)公會時|確無時/.test(t)&&/(?:不知|不確定).{0,14}(?:有沒有|是否有)|有無/.test(t);
 const companySections=t.split(/[。；;!?！？]/).filter(s=>actorCompany.test(s)||/^(?:本縣|屏東縣|縣內)(?:已有|確有|確實沒有|確無)(?:相符|對應)/.test(s));
 const missing=companySections.some(s=>/(?:確(?:認|實))?(?:沒有|沒有任何|無|找不到)(?:相符|對應|適合)的?(?:商業同業|同業|商業)?公會/.test(s)&&!/(?:不是|不等於|不代表).{0,5}(?:沒有|無)(?:相符|對應)/.test(s));
 const existing=splitExplicit||companySections.some(s=>/(?:已有|有|確有|已有依法設立的)(?:相符|對應)的?(?:商業同業|同業|商業)?公會/.test(s.replace(/(?:沒有|無)(?:相符|對應)的?(?:商業同業|同業|商業)?公會/g,'')));
 const member=!twoCases&&missing&&!existing?'若該公司在縣內依法登記並已營業，且確無相符公會，依第55條第2款屬縣（市）商業會的直接會員類別。':!twoCases&&existing&&!missing?'若該公司在縣內依法登記並營業，且已有相符公會，依第12條應於開業後一個月內加入所在地的相符同業公會。':'公司是否有相符同業公會仍不清楚：如有相符公會，已依法登記營業的公司應按第12條在開業後一個月內加入該公會；若確無相符公會，縣內依法登記營業的公司依第55條第2款加入縣（市）商業會。';
 const steps=[['公司、行號：依有無相符公會分流',member+'若經確認依法應加入卻未加入，由應加入的商業團體先書面通知至少三個月；若仍未入會，報請主管機關另通知於三個月內入會，再逾期仍未入會，才由主管機關依第63條第1項處新臺幣1,500元至10,000元罰鍰。'],guildMembership];
 return {direct:true,guarded:true,category:'商業團體｜兩種入會與未入會程序',title:'公司與公會的加入對象、通知和後果分開',
 summary:member+' 公會本身加入縣（市）商業會；未依法入會適用團體程序，不套公司的罰鍰。',steps,docs:[],laws:[],refs:[law(12),law(55),law(63),law(67),rules(42)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
}
function singleCompany(t){
 if(!actorCompany.test(t)&&!/我店|開店/.test(t))return null;
 if(!joining.test(t)||!/(?:商業會|同業公會|要加哪|哪個規則|入會.{0,6}(?:怎麼|如何))/.test(t))return null;
 if(/(?:還沒|目前沒|暫時|只是|網路上|上網|搜尋|沒有確定).{0,10}找不到/.test(t))return null;
 const facts=t.replace(/(?:不是|不代表|不等於)(?:說)?(?:沒有|沒|無).{0,9}(?:公會|同業公會)/g,'');
 if(/不確定|還沒查|沒查到到底|不知道|尚未確認|可能沒有|有沒有|是否有|如果有|如果沒有/.test(facts))return null;
 const missing=/(?:沒有|沒|無)(?:這行的|本縣的|可以入的|對應的?|相符的?|任何相符的?)?(?:商業同業|商業|同業)?公會/.test(facts);
 const existing=/(?:已有|已經有|有相符的?|有對應的?|有合法的?|確實有)(?:屏東(?:縣)?|縣內|本縣)?(?:商業同業|商業|同業)?公會/.test(facts.replace(/(?:沒有|無)(?:相符的?|對應的?)?(?:商業同業|商業|同業)?公會/g,''));
 const unconfirmed=!missing&&!existing&&/找不到(?:相符|對應)?的?(?:商業)?同業公會/.test(facts)&&/能|可以|可否|該|要/.test(facts)&&/直接(?:加入|入會|入|加).*商業會/.test(facts);
 if(missing===existing&&!unconfirmed)return null;
 const result=unconfirmed?'可以，但前提是公司、行號已在縣內依法登記並營業，且確實沒有相符的同業公會，才依第55條第2款直接加入縣（市）商業會。「找不到」不一定等於沒有；先依實際營業業別查名冊或向主管機關確認，若有相符公會，依第12條加入該公會。':missing?'公司、行號若已在縣內依法登記並營業，且確實沒有相符的縣內商業同業公會，應加入縣（市）商業會，屬直接會員（第55條第2款）。':'公司、行號若已在當地依法登記並營業，且已有相符的商業同業公會，應於開業後一個月內加入該公會，不以這個業別直接加入縣（市）商業會（第12條、第55條）。';
 const penalty=['公司、行號應入會卻未入會','由應加入的商業團體先以書面通知限期入會，其期限不得少於三個月。逾期未入會，報請主管機關另通知於三個月內入會；再逾期未入會，才由主管機關依第63條第1項處新臺幣1,500元至10,000元罰鍰。'];
 return {direct:true,guarded:true,category:'商業團體｜公司、行號加入哪個團體',title:unconfirmed?'先確認縣內是否確無相符公會':missing?'沒有相符公會：公司加入縣（市）商業會':'已有相符公會：公司加入同業公會',summary:result,
  steps:[penalty],docs:[],laws:[],refs:[law(12),law(55),law(63),rules(42)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
}

function pairedShop(t){
 if(!hasGuild.test(t)||!hasChamber.test(t)||!/(?:同業公會|公會本身|公會自己).{0,18}(?:加入|加|入|進).{0,6}(?:縣|屏東).{0,5}商業會|縣商業會.{0,22}同業公會.{0,12}團體會員/.test(t))return null;
 const bits=t.split(/[，,。；;!?！？]/);
 const shop=bits.find(x=>/(?:店家|那(?:家|間)店|公會裡的店|底下店家|公司|行號)/.test(x)&&!/^不是/.test(x)&&/(?:再(?:跟著|另外)?加|加一次|另外(?:加|入)會|還要加|跟著加|再入會|重複入會)/.test(x));
 if(!shop)return null;
 const affirmative=/(?:已經有|已有|確有)(?:合法)?(?:相符|對應)的?(?:商業)?同業公會|公會裡的店家/.test(shop)&&!/未確認|不確定|沒有|不知/.test(shop);
 const direct='有相符公會的公司、行號不因該公會加入縣商業會，就必須以同一業別再加入縣商業會。';
 const company=['公司、行號：看自己的業別是否有相符公會',direct+' 若在縣內依法登記營業，且確無相符公會，才依第55條第2款加入縣商業會，成為直接會員。不同業別要分別核對。'];
 return {direct:true,guarded:true,category:'商業團體｜公會與公司分流',title:'公會要入縣商業會，店家不因此重複入會',
 summary:'是兩件事。縣內商業同業公會本身依法加入縣商業會。'+(affirmative?direct:'公司、行號是否直接加入，則要看該業別在縣內有沒有相符公會。'),
 steps:[guildMembership,company],docs:[],laws:[],refs:[law(12),law(55),law(63),law(67)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
}
// First-time opening is independent of certificate issue and of existing-member suspension.
function startupWindow(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>225||/工業|工會|合作社|(?:普通|一般)協會|代表|會費|停業|歇業|復業|搬遷|曾經開業|之前(?:已)?開業|先前(?:已)?營業|以前(?:已)?開店|兼營|不知道.{0,8}(?:開業|營業)|不確定.{0,8}(?:開業|營業)/.test(t))return null;
 if(!/(?:入會|加入公會|加入商業會|加入的?一個月|要入誰|開罰)/.test(t))return null;
 const before=/(?:還|尚)?(?:未|沒|沒有)(?:開始|實際|正式|真的)?(?:開業|開張|開店(?:營業)?|營業|做生意)|門都還沒開.{0,4}沒做生意/;
 const registration=/(?:登記|領照|領證|拿到(?:了)?(?:證|執照)|證(?:已)?經拿到)/;
 const noNotice=/(?:從未|還沒|尚未|未曾|沒有|沒)(?:收到|接到|經過|經)(?:任何|書面|公會的?)?(?:入會)?(?:書面)?通知|不經(?:書面)?通知/;
 const open=/(?:已(?:經)?|確實|正式)(?:實際|對外)?(?:開業|開張|開店(?:營業)?|營業)/;
 const pair=/(?:甲(?:是|為)?[^。！？?!]{0,22}(?:商業)?同業公會|甲仍是尚未入會的公會)/.test(t)&&/乙/.test(t);
 const local=/(?:本縣|縣內|當地|所在地)(?:已)?有(?:相符|對應)?的?(?:同行|商業同業|同業)?公會/.test(t);
 const form={direct:true,guarded:true,category:'商業團體｜入會起算與通知',docs:[],laws:[],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 const never=before.test(t);
 if(never&&registration.test(t)&&/(?:從領|起算|開始算|開始了|一個月|現在入|逾期|開罰)/.test(t)){
  const cleaned=t.replace(/(?:不是|並非)(?:已(?:經)?|確實|正式)?(?:實際|對外)?(?:開業|開張|開店(?:營業)?|營業)/g,'');
  if(open.test(cleaned)&&!/(?:更正|剛才)/.test(t))return null;
  const applies=local?'日後實際開業，依第12條在一個月內加入當地相符同業公會。':'等實際開業後，再依實際業別及當地是否有相符公會判斷入會對象，不一律假定已有公會。';
  const program='尚未實際開業，就還沒有開始算這一個月；不是從登記、領照或拿到證的那一天算。';
  const company=['公司或行號｜實際開業才起算',program+applies+' 若是登記證照列的業別尚未經營，可向相關工商團體提出資料，經理事會查明確實後得決議暫緩入會。'];
  return {...form,title:pair?'公會入會與公司尚未開業要分開':'還沒實際開業，不從領證日算入會期限',summary:pair?'甲若是題述縣內商業同業公會，仍應加入所在地縣（市）商業會，走團體的通知程序。乙'+program:program,steps:pair?[guildMembership,company]:[company],refs:pair?[law(12),law(55),law(63),law(67),{title:'內政部函：尚未實際經營登記業別',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219938'}]:[law(12),{title:'內政部函：尚未實際經營登記業別',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219938'}]};
 }
 if(!never&&!pair&&actorCompany.test(t)&&registration.test(t)&&open.test(t)&&/(?:合法|已有|有)相符(?:的)?(?:商業)?(?:同業)?公會/.test(t)&&noNotice.test(t)&&/(?:罰|處分)/.test(t)){
  return {...form,title:'逾入會期限也不能跳過兩次通知直接裁罰',
   summary:'不能不經通知直接罰。已依法登記且實際開業、有相符公會的公司或行號，原則應於開業後一個月內入會；逾期未加入仍要依第63條第1項先走通知程序。',
   steps:[['先由公會書面通知','應加入的同業公會先以書面通知限期入會，此次期限至少三個月（施行細則第42條）。'],['再由主管機關另行通知','公會通知期限過後仍未入會，才報請主管機關另通知三個月。再逾期不入會，才由主管機關依法處1,500元至10,000元罰鍰，不是自動按月罰。']],refs:[law(12),law(63),rules(42)]};
 }
 return null;
}
// 只問「公司、行號沒加入公會會不會被罰」
function companyPenalty(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>60||!/公司|行號|商號/.test(t)||!/公會/.test(t)||!/(?:沒有|沒|不|未)(?:去)?(?:加入|參加|入|加)(?:當地|所在地)?(?:的)?(?:商業同業|商業|同業)?公會/.test(t)||!/罰|處分|後果|會怎/.test(t))return null;
 if(/商業會|商會|工業|工廠|工會|合作社|協會|醫|護理|律師|會計師|建築師|技師|地政士|社工|會費|代表|理事|監事|退出|退會|停業|歇業|解散|輸出/.test(t))return null;
 return {direct:true,guarded:true,category:'商業團體｜公司、行號未加入公會',title:'公司、行號沒加入商業同業公會：通知後仍不加入會被罰鍰',
  summary:'會，但不是一沒加入就馬上罰。公會先書面通知限期入會（期限不得少於三個月）；逾期不入會，報請主管機關通知三個月內入會；再逾期不入會，由主管機關處新臺幣1,500元以上10,000元以下罰鍰（商業團體法第63條第1項）。',
  steps:[['原本什麼時候要加入','依公司法或商業登記法取得登記證照的公司、行號，應於開業後一個月內加入該地區商業同業公會；兼營兩種以上商業者，除其他法律另有規定外，至少選一業加入（第12條）。'],
   ['個案怎麼確認','當地有沒有相符的公會、要加入哪一個，請洽縣府社會處承辦人員，縣府總機 08-7320415。']],
  docs:[],laws:[],refs:[law(12),law(63),rules(42)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
}
// Separate a clearly labeled hypothetical from the actual opening of a named company.
function reverseOpeningContrast(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>220||/競合|兼營|不確定|不是甲|不是乙|直轄市|工業|工會|退出|代表|會費/.test(t))return null;
 const split=t.match(/^(.+?)[，,、；;。]((?:若|如果|假如)(?:只改|僅改)?甲(?:尚未|還沒|沒有)(?:實際)?(?:開業|營業|開張).*)$/);
 if(!split)return null;
 const actual=split[1];
 if(!/甲(?:是|為)[^。；;！？?!]{0,25}(?:公司|行號)[，,；;].{0,35}乙(?:是|為)[^。；;！？?!]{0,20}(?:商業)?同業公會/.test(actual))return null;
 if(!/甲.{0,28}(?:已開業|已營業|已實際開業)/.test(actual)||!/合法登記|依法登記|已登記|取得登記證照/.test(actual))return null;
 if(!/(?:當地|縣內|本縣)(?:已)?(?:確認|確實|確)(?:沒有|無)(?:甲這一行|這一行|該業|相符|對應)的?(?:商業)?同業公會/.test(actual)||!/(?:甲乙各|甲.{0,10}乙.{0,10}(?:分別|各))/.test(actual))return null;
 return {direct:true,guarded:true,category:'商業團體｜公司開業與公會入會分流',
  title:'甲是已開業公司，乙是公會；假設尚未開業只改甲的期限',
  summary:'甲既已依法登記並實際開業，且縣內確無該業同業公會，應在實際開業後一個月內直接加入所在地縣（市）商業會。乙是縣內商業同業公會，本身是商業會的團體會員，應加入所在地商業會。兩者不是同一種會員，也不走同一套程序。',
  steps:[['甲沒入會，不能直接裁罰','縣商業會先書面通知至少三個月；仍未加入再報請主管機關另通知三個月；再逾期才由主管機關依法處罰鍰。'],['乙沒入會',guildMembership[1]],['若只把甲改成尚未實際開業','甲的一個月尚未起算，從日後實際開業才算；乙的團體入會程序不受影響。']],
  docs:[],laws:[],refs:[law(12),law(55),law(62),law(63),law(67),rules(42),noGuildOpinion],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
function boundedQuestion(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const shell={direct:true,guarded:true,category:'商業團體｜先確認入會對象',steps:[],docs:[],laws:[],refs:[],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 if(t.length<=75&&hasGuild.test(t)&&!/公司|行號|商號|店家|代表|會費|電話|地址|名冊|網站/.test(t)&&/(?:加入|要加|可加|能加|可以加)(?:日本|美國|歐洲|外商|青年)商會/.test(t)){
  return {...shell,title:'先確認你說的是哪一個商會',summary:'你問的是公會本身能不能加入另一個商會，不是公司加入同業公會。不能只憑「商會」兩字套用縣（市）商業會的入會規定。請提供該商會的正式全名，再依它的會員資格及章程確認。'};
 }
 if(t.length<=95&&actorCompany.test(t)&&!/工業|工會|合作社|代表|理事|監事|選舉|會費|兼營|直接罰|不開業|沒開業/.test(t)&&
  /(?:不確定|不知道|還沒查清楚)(?:縣內|本縣|當地)?(?:有沒有|是否有)(?:相符的?)?(?:商業)?同業公會/.test(t)&&/(?:要|該|應|需要)(?:先)?(?:加入|加|入)(?:哪個|哪一個|哪一種|哪邊|哪裡|誰)/.test(t)){
  return {...shell,title:'先確認有沒有相符的同業公會',summary:'已依法登記、實際開業的公司，原則上在開業後一個月內辦理：縣內有相符的商業同業公會，就加入該公會；確實沒有，才直接加入所在地縣（市）商業會。還沒查到並不等於沒有。',
   steps:[['下一步','請先確認公司所在地和實際營業業別，再向主管機關核對公會名冊；尚未實際開業則不先起算。']],refs:[law(12),law(55),law(62),noGuildOpinion]};
 }
 return null;
}
// Identify the applicant before reading a negated comparison or representative role.
function spokenChamberSplit(q){
 const s=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>235||/全國|直轄市|高雄|臺北|台北|外商|青年商會|工業|工會|合作社|協會|退會|兼營|成立公會|名冊|地址|電話|會費|罷免|改選|借場地|修章/.test(s))return null;
 const chamber=/(?:屏東(?:縣)?|本縣|縣)(?:商業會|商會)/;
 const subjects=/各自|各(?:要)?加|分別|另一家/;
 const business=/(?:公司|行號|商號|店家)/;
 const countyGuild=/商業同業公會|各業同業公會/;
 const asks=/要不要|是否|要(?:加入|加哪|進)|各自|分別|加入誰|派(?:幾|多少)|哪(?:裡|個|邊)|由誰/;
 const nonbusiness=s.replace(/(?:^|[,;。])(?:不是|並非|不問)(?:在問|問)?(?:某家店|店家|公司|行號|商號)(?:要)?(?:入|加|加入)(?:同業)?公會(?:的事)?(?=[,;。!?]|$)/g,'');
 const shell={direct:true,guarded:true,category:'商業團體｜辨明縣商業會的會員',docs:[],laws:[],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 const namedGuild=/(?:整個|整間)公會|公會(?:本身|自己|自身)/;
 if(chamber.test(s)&&namedGuild.test(s)&&!business.test(nonbusiness)&&!/(?:某家店|某公司)/.test(nonbusiness)&&/(?:進(?:入)?|加入)(?:屏東(?:縣)?|本縣|縣)(?:商業會|商會)/.test(nonbusiness)&&asks.test(nonbusiness)&&/(?:不是|並非|不問).{0,12}(?:某家店|店家|公司|行號|商號)/.test(s)&&!/代表|罰|限期|誰.{0,5}通知/.test(nonbusiness)){
  return {...shell,title:'商業同業公會本身入縣商業會',summary:'如果你說的是縣內依法成立的商業同業公會本身，要加入所在地的縣（市）商業會，是團體會員；不是在問某家店加入同業公會。',steps:[guildMembership],refs:[law(55),law(63),law(67)]};
 }
 const factText=s.replace(/(?:不是|並非|不問)(?:在問|問)?(?:他們的?|這些)?(?:員工|雇員|同事).{0,6}(?:加誰|入會|加入)(?=[,;。!?]|$)/g,'');
 const uncertain=/(?:不知道|不確定|可能|尚未確認|有沒有|是否有).{0,12}(?:對口|同業公會)/.test(factText);
 const negative=/(?:沒有|確無|無)(?:對口|相符|對應)(?:的)?(?:商業同業)?公會/.test(factText);
 const positive=/(?:已有|有|確有)(?:對口|相符|對應)(?:的)?(?:商業同業)?公會|(?:商業同業公會)[,;]不是沒有/.test(factText.replace(/(?:沒有|確無|無)(?:對口|相符|對應)(?:的)?(?:商業同業)?公會/g,''));
 const twoActors=countyGuild.test(factText)&&business.test(factText)&&subjects.test(factText)&&/(?:同時有|一(?:家|間).{0,23}(?:公司|行號).{0,10}(?:和|與|跟).{0,9}(?:屏東(?:縣)?的?)?商業同業公會|公會本身.{0,8}加入誰)/.test(factText);
 if(twoActors&&asks.test(factText)&&(positive||negative||uncertain)&&/(?:各自.{0,7}(?:加|入)|公會本身.{0,8}加入誰)/.test(factText)){
  const company=!uncertain&&positive&&!negative?'公司如已依法登記並開業，而且有相符同業公會，應於實際開業後一個月內加入所在地的相符公會。':!uncertain&&negative&&!positive?'公司已依法登記並開業，而且本縣確無相符同業公會時，直接加入所在地縣（市）商業會。若只有領證、尚未實際開業，勿先起算。':'已登記且開業的公司，有相符公會就加入該公會，確無才直接加入所在地縣（市）商業會；先查實際業別與公會名冊，不把查不到當不存在。';
  const steps=[['公司的加入對象',company],guildMembership];
  if(/出席|代表|派.{0,8}人/.test(factText))steps.push(['直接加入縣商業會的公司代表','取得直接會員資格後只派一人，由公司或行號的負責人或經理人充任。一般行政人員不會僅因是員工就取得資格。公會團體會員則按分擔經費比例及商業會章程算名額。']);
  return {...shell,title:'公會與公司的加入對象分開',summary:'商業同業公會本身加入所在地縣（市）商業會。'+company,steps,refs:[law(12),law(55),law(60),law(62),law(63),law(67)]};
 }
 const follow=/^(?:同一家公司)?(?:我)?更正[,;。]/.test(s)&&/(?:同一家公司|這家公司)/.test(s)&&/(?:有|已有)對口商業同業公會[,;]不是沒有/.test(s)&&/開業/.test(s)&&chamber.test(s)&&/還是(?:對口|同業)公會/.test(s);
 if(follow&&!/第二家|另一家|可能|不確定|直接入會是否合法/.test(s)){
  return {...shell,title:'有對口公會，按實際開業起算',summary:'照你更正的情況，若這家公司已依法登記並實際開業，本縣已有相符公會，就應加入所在地的對口商業同業公會，不以同一業別直接加入縣商業會。期限是實際開業後一個月，不是從領證、催告或詢問這天算。',steps:[['核對開業日','先核對實際開業日期及對口業別，按實際時間算一個月；不要把一個月一律換成30日。']],refs:[law(12),law(55)]};
 }
 return null;
}
// Treat words like 成為會員 as a membership question, not forming a new guild.
function guildMembershipIntent(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>140||/直轄市|全國|工業|工會|合作社|社團法人|外商|外國|美國|日本|歐洲|青年商會|國際|台商|臺商|聯合會|工廠|分公司|總公司|派代表|委託|改選|會費|名冊|地址|電話|網站|借場地|成立第二|籌組|怎麼成立|退會|兩邊|分別|各自|另一家|一個是|甲是|乙是/.test(t))return null;
 const county=/(?:屏東(?:縣)?|本縣|縣(?:市|裡的|內的)?)(?:商業會|商會)/;
 // Resolve the explicitly contrasted applicant without treating the negated shop as the applicant.
 const negativeStore=/(?:^|[,:;。！？!?])(?:我|我們)?(?:不是|並非|不問)(?:在問|問)?(?:旗下|下面|會員|某家)?(?:公司|商號|行號|店家)(?:個別)?(?:要(?:再)?辦入會|要不要(?:加入|入會)|要加入(?:同業)?公會|的入會問題)(?=[,;。！？!?]|$)/;
 const stripped=t.replace(negativeStore,'');
 const guildSubject=/(?:商業同業公會|同業公會)[,;。]?(?:這|那)(?:一)?塊招牌本身|(?:屏東縣?(?:已立案的|依法成立的|的)?|本縣(?:的)?)(?:商業同業公會)(?:本身|自己)?/;
 const plainIntent=county.test(t)&&guildSubject.test(stripped)&&/(?:想進|要進|該誰加入|當.{0,11}(?:會友|會員)|加入.{0,9}(?:商業會|商會))/.test(stripped);
 if(plainIntent&&t!==stripped&&!actorCompany.test(stripped)&&!/代表|罰|限期|通知|催|入會期限/.test(stripped)){
   const known=/商業同業公會/.test(stripped)&&!/(?:不是|並非|不確定是不是).{0,9}商業同業公會/.test(stripped);
   return {direct:true,guarded:true,category:'商業團體｜公會本身的會員資格',title:known?'商業同業公會本身加入縣商業會':'先核對是不是本縣的商業同業公會',summary:known?'由公會本身加入所在地縣（市）商業會，成為團體會員；不是要求旗下店家另外加入。':'若這是本縣依法成立的商業同業公會，由公會本身加入所在地縣商業會，成為團體會員，不是旗下店家。若立案類型尚未確認，先查正式名稱。',steps:[guildMembership],refs:[law(55),law(63),law(67)],docs:[],laws:[],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 }

 if(!county.test(t)||!/(?:成為|當)(?:屏東(?:縣)?|本縣|縣)(?:商業會|商會)|公會這塊招牌本身|成為(?:屏東縣|本縣|縣)的?(?:商業會|商會)/.test(t)||/理事|監事|代表/.test(t))return null;
 const clean=t.replace(/(?:^|[,:;。！？!?])(?:我|我們)?(?:不是|並非|不)(?:在)?(?:問)?(?:旗下|底下|會員|某家)?(?:公司|行號|商號|店家)(?:個別)?(?:要不要(?:加(?:入)?(?:公會)?|入會)|加入(?:同業)?公會|怎麼入會)?(?=[,;。！？!?]|$)/g,'');
 if(actorCompany.test(clean))return null;
 const clear=/(?:商業(?:同業)?公會|各業同業公會)/.test(clean)&&!/(?:不是|並非|不確定是不是)(?:縣內|本縣)?商業(?:同業)?公會/.test(clean);
 const plain=/(?:公會這塊招牌本身|公會這一整會|公會整個組織|公會這個組織|公會本身|整個公會)/.test(clean);
 const asks=/(?:應不應該|應該|需要|是否|必須|一定要|要不要|可不可以|能不能|可以|是不是|有沒有義務).{0,10}(?:成為|算作|當|加入|入會|進|登一個會員)|(?:成為|當).{0,10}(?:的會員|團體會員)|縣(?:商業會|商會).{0,8}(?:登一個會員|入會)/.test(clean);
 if(!asks||(!clear&&!plain))return null;
 const summary=clear?'要。縣內商業同業公會依商業團體法第55條第1款應加入所在地的縣（市）商業會，成為團體會員；不是旗下店家。':'如果你說的是本縣依法成立的商業同業公會，公會這個組織要加入所在地縣商業會，成為團體會員，不是店家個別入會。若是別種公會，先核對正式立案種類，不能只憑叫「公會」就套用。';
 return {direct:true,guarded:true,category:'商業團體｜公會本身的會員資格',title:clear?'商業同業公會是縣商業會的團體會員':'先核對是否為縣內商業同業公會',summary,steps:[guildMembership],docs:[],laws:[],refs:[law(55),law(63),law(67)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
// Separate the rejected applicant from the affirmative question, before general routing.
function correctedCountyApplicant(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const m=raw.match(/^(?:(?:另問|更正)[:,])?(?:我)?(?:不是|並非|不問)(?:在問|要問)?(?:公會(?:裡|內|底下|旗下)(?:面)?的?|旗下|底下|一般)?(?:公司|行號|商號|店家)(?:個別)?(?:要不要|要|會不會)?(?:再|另)?(?:加入|入會|加|怎麼入會)(?:同業公會)?[,;。](?:我)?(?:是(?:在)?問|想問|問的是)([^,;。!?]+)[,]?([^,;。!?]*)[!?。]?$/);
 if(!m||raw.length>130)return null;
 const t=m[1]+m[2];
 if(!/(?:縣商業會|縣內商業會|縣裡的商業會|屏東商業會)/.test(t)||
    !/(?:公會(?:本身|自己|自身)|整個(?:商業)?同業公會)/.test(t)||
    !/(?:要(?:不要|不必)?(?:加入|加|進)|(?:是否|必須|須|該|能不能)(?:也)?(?:加入|加|進))/.test(t)||
    /並非|不是|不確定|工業|工會|合作社|協會|外縣|全國|直轄市|另一|代表|會費|罰|期限|以及|還要問|還想問|公司|店家|行號|商號/.test(t))return null;
 const known=/商業同業公會/.test(t);
 return {direct:true,guarded:true,category:'商業團體｜公會本身的入會義務',title:known?'商業同業公會本身應加入縣商業會':'先辨認公會立案類型，再判斷是否應加入',summary:(known?'要。':'如果是本縣依法成立的商業同業公會，就要。')+'依商業團體法第55條第1款，公會本身應加入所在地縣（市）商業會，成為團體會員。你問的不是旗下店家要加入哪裡。'+(known?'':'若公會的正式立案類型還不確定，請先核對正式名稱，不用猜。'),steps:[guildMembership],docs:[],laws:[],refs:[law(55),law(63),law(67)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
// A confirmed absence is not a failed directory lookup. Keep named-organizations queries separate.
function confirmedLocalCounterpart(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/^(?:另問|換題|換個問題)[:,]?/,'');
 if(!t||t.length>115||!/^屏東(?:縣)?(?:這邊|縣內|本地)?/.test(t)||
    !/公司|行號|商號/.test(t)||!/(?:新開(?:張|業)?|已(?:實際)?開業|已營業|已開店)/.test(t)||
    !/(?:最後|到底|應|要|該)(?:加入|加|入)(?:哪(?:個|裡|一個|邊)|誰)|(?:加入|入會)的對象/.test(t))return null;
 if(/另外|第二家|另一家|公會本身|公會自己|工會|工業|合作社|協會|(?:還|尚)未開業|還沒開業|兼營|分公司|罰|停業|代表|超商|公司名稱|改選|會費|名冊|電話|地址|日期|幾天|多久|[?!。;].+[?!。;]/.test(t))return null;
 if(/並非沒有|不是沒有|不確定|尚未確認|不知道|找不到|查不到|可能|沒查清|網路|聽說|有人說|如果|假設|未必/.test(t))return null;
 const check=/(?:查過(?:已)?|已查明(?:並)?|已核對(?:並)?|主管機關已(?:查明|查證))?確(?:定|認)(?:屏東(?:縣)?|本縣|當地|縣內)?(沒有|無|有)(?:對口|對應|相符)(?:的)?(?:商業同業|商業|同業)?公會/g;
 const hits=[...t.matchAll(check)];if(hits.length!==1)return null;
 const present=hits[0][1]==='有';
 if((present&&/(?:沒有|確無|並無)(?:對口|相符|對應)/.test(t))||(!present&&/(?:已有|確有|其實有)(?:對口|相符|對應)/.test(t)))return null;
 return {direct:true,guarded:true,category:'商業團體｜確認業別的公司入會',title:present?'已確認有對口：加入相符的商業同業公會':'已確認無對口：加入屏東縣商業會',
 summary:present?'如果這家公司已依法登記並實際開業，而且確認有相符公會，應在實際開業後一個月內加入當地對口的商業同業公會，不因同一業別再直接加入縣商業會。':'如果這家公司已依法登記並在屏東實際開業，且確認縣內沒有該業別相符的商業同業公會，應直接加入屏東縣商業會，成為公司、行號會員（商業團體法第55條第2款）。',
 steps:[['先確認的是實際業別','依公司的實際營業業別及所在地判斷，不因公司名稱相近就當作有對口。不同業別或登記、開業狀態不同，要另核對。']],docs:[],laws:[],refs:[law(12),law(55)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
// A short discarded shop clause must not become the applicant.
function excludedShopCountyGuild(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/^(?:另問|更正)[:,]?/,'');
 if(!raw||raw.length>150||/工業|工會|合作社|協會|外縣|全國|直轄市|代表|會費|罰|期限|投票|另外|順便|再問|並非公會|不是公會/.test(raw))return null;
 const explicitOpen=/^(?:我們是|本會是)?屏東(?:縣)?(?:內(?:的)?|的)?商業同業公會(?:本身|自己|自身)(?:依法|原則上|現在|到底){0,3}(?:該|應該|應|要|需要)(?:加入|入會|加)(?:哪(?:一)?個(?:商業團體|團體|商業會|公會)|哪(?:裡|邊)|誰)[!?.。]?$/;
 const directOpen=explicitOpen.test(raw);
 const clauses=raw.split(/[,;。!?]/).filter(Boolean);
 const ignored=/^(?:(?:我|我們)?(?:(?:不是|並非)(?:在問|要問|問|在講|講)(?:的是)?|先不問|不問|先不談|不談)(?:旗下|底下|下面|會員|某家|我們的)?(?:的)?(?:店家|公司|行號|商號)(?:(?:要不要|是否)(?:加|加入|入會)(?:該業|這個|同業)?(?:公會)?|的入會)?|(?:底下|旗下|下面)(?:的)?(?:店家|公司|行號|商號)(?:(?:是否|要不要)(?:入會|加入(?:同業)?公會)|入會(?:的事)?|加入(?:同業)?公會(?:的事)?)(?:先不用答|先不問|不用回答|不用答))$/;
 if(!directOpen&&clauses.filter(x=>ignored.test(x)).length!==1)return null;
 const t=clauses.filter(x=>!ignored.test(x)).join(',');
 if(/店家|公司|行號|商號|不確定|不清楚|如果|假如|別家|別的縣|不是同業公會/.test(t))return null;
 if(!directOpen&&(!/(?:屏東(?:縣)?|本縣|縣內|縣)(?:的)?商業會/.test(t)||!/(?:商業同業公會|同業公會|公會)(?:本身|自己|自身)/.test(t)||
   !/(?:也)?(?:要(?:不要)?|是否|該不該|應不應該|應|需要|想|能不能)(?:也)?(?:加入|進入|進去|進|加進去|加|入會)/.test(t)))return null;
 const known=/商業同業公會/.test(t);
 return {direct:true,guarded:true,category:'商業團體｜公會本身的入會義務',title:known?'商業同業公會本身應加入縣商業會':'先辨認公會立案類型，再判斷是否應加入',summary:(known?'要。':'如果是本縣依法成立的商業同業公會，就要。')+'商業同業公會本身依商業團體法第55條第1款應加入所在地縣（市）商業會，成為團體會員，不是旗下店家。未入會由商業會報請主管機關通知限期加入（第63條第2項）。'+(known?'':'請核對公會的正式立案種類。'),steps:[guildMembership],refs:[law(55),law(63),law(67)],docs:[],laws:[],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
// For a one-applicant question, ignore a complete discarded shop clause only.
function countyChamberOralApplicant(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'').replace(/^(?:另問|換題)[:,]?/,'');
 if(!t||t.length>105||/青年|外商|日本|美國|國際|外縣|全國|直轄市|跨縣|工會|工業|合作社|協會|兼營|代表|投票|費用|會費|地址|電話|名冊|另外|罰|處分|未營業|尚未開業/.test(t))return null;
 const segments=t.split(/[,;。!?]/).filter(Boolean);
 const drop=/^(?:我|我們)?(?:不是|並非|不)(?:在)?問(?:底下|旗下|會員|公會底下)?(?:的)?(?:店家|公司|行號|商號)(?:要不要入會|要加哪裡|入會|要不要加入(?:同業)?公會)?(?:啦|喔)?$/;
 const dropped=segments.filter(x=>drop.test(x));
 const keep=segments.filter(x=>!drop.test(x)).join('');
 const prefix='(?:同業(?:大家)?(?:自己)?組(?:成)?的公會|(?:屏東(?:縣)?(?:內)?(?:的)?)?(?:商業)?同業公會(?:自己|本身|自身)?|公會(?:自己|本身|自身))';
 const city='(?:屏東(?:縣)?|縣|本縣|縣(?:裡|內)(?:那個|的)?)(?:商會|商業會)';
 const match=new RegExp('^'+prefix+'(?:是不是(?:也)?要|要不要|還要|要|是否(?:也)?要|應不應該|應該)(?:加入|入|進|加)(?:那個)?'+city+'(?:嗎|呢|喔|啊)?$');
 if(dropped.length===1&&match.test(keep)){
  const known=/商業同業公會/.test(keep);
  return {direct:true,guarded:true,category:'商業團體｜公會本身的入會義務',title:'先看是公會自己要入會，不是問店家',summary:(known?'要。':'如果你說的是依法成立的縣（市）商業同業公會，要。')+'商業同業公會依商業團體法第55條第1款應加入所在地縣（市）商業會，成為團體會員。'+(known?'':'若「公會」的立案類型不清楚，先核對正式名稱。'),steps:[guildMembership],docs:[],laws:[],refs:[law(55),law(63),law(67)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 }
 const verifiedNone=/^屏東(?:縣)?(?:的)?(?:已(?:實際)?營業|已(?:實際)?開業)(?:的)?(?:公司|行號|商號)[,;](?:經|已向)?主管機關(?:已)?確認(?:這一行|該業|這個業別|當地|本縣|屏東(?:縣)?)(?:確實)?(?:沒(?:有)?|無)(?:對口的?|相符的?)?(?:商業)?同業公會[,;](?:可以|能不能|能|可否|是不是要)?直接(?:加入|加|入)(?:屏東縣|縣|本縣)商業會(?:可以嗎|嗎|呢)?[.!?。]?$/;
 if(!verifiedNone.test(t))return null;
 return {direct:true,guarded:true,category:'商業團體｜無對口的公司入會',title:'已確認沒有對口的同業公會，加入縣商業會',summary:'在屏東已依法登記並實際開業、又經主管機關確認該業別沒有相符的商業同業公會，應直接加入屏東縣商業會，屬公司、行號會員，不是公會的團體會員。',steps:[['下一步','備妥登記與實際營業業別資料，向屏東縣商業會洽辦；若只是網上查不到，不能直接當成確認無對口。']],docs:[],laws:[],refs:[law(12),law(55),law(62),noGuildOpinion],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
function writtenMembershipPenalty(q){
 const raw=chamberAlias(String(q??'').normalize('NFKC').replace(/\s/g,''));
 if(!raw||raw.length>225||/工業|工會|合作社|醫師|會計師|律師|職業|協會|全國|直轄市|商業會|甲.*乙|公會(?:自己|本身|自身)|不確定|不知道/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非)(?:在)?問(?:會費|誰主管|我該不該加入|該不該加入)[,，。;；]?/g,'');
 if(/會費|欠費|停權|停業|解散|還沒開業|未營業|沒有對口|確無|既有罰單|裁罰救濟|假設/.test(t))return null;
 if(!/公司|行號|商號|(?:我是|我們是|我這家)開店的/.test(t)||!/同業公會|商業公會|對口公會|相符公會|第一次書面.*主管機關|公會.*書面.*主管機關/.test(t)
    ||!/入會|加入|對口|相符|公會.*(?:信|紙本|通知)/.test(t)||/處罰公司董事/.test(t)
    ||!/罰款|罰鍰|逕行.{0,5}罰|直接.{0,4}罰|立刻.{0,5}罰|馬上.{0,4}罰|開罰|開單|罰錢|裁罰|現在.{0,8}罰|(?:可否|能不能|會不會)罰|可處多少/.test(t))return null;
 const none=/(?:從未|一直沒|從來沒|都還沒|都沒|還沒|尚未|沒有|沒)(?:曾)?(?:接到|接獲|收到|受過|收過)?(?:任何|第一次|依法|入會|公會|催加入|限期){0,4}(?:書面|紙本|通知|那封紙本)|(?:書面|紙本|通知).{0,8}(?:一封都沒收到|都沒收到|還沒收到|從未收到)/.test(t.replace(/不是完全沒通知/g,''));
 const shortFirst=/(?:第一次|第一封|公會).{0,14}(?:只|僅).{0,5}(?:一個月|1個月|30天|三十天)/.test(t);
 const first=/(?:公會(?:已|先|最先).{0,23}|第一次.{0,9})書面.{0,14}(?:三|3)個月/.test(t);
 const beyondFirst=/(?:三|3)個月(?:也|並|早就|均)?(?:已)?(?:經)?(?:過了|屆滿|逾期|到期)/.test(t);
 const beyondSecond=/主管機關.{0,17}(?:再|另)(?:行)?通知.{0,12}(?:三|3)個月(?:期限)?(?:也|都|已經|已|均)*(?:過了|過(?=仍未|還沒)|屆滿|逾期|到期)/.test(t);
 const notJoined=/(?:還|仍|尚|再|一直|至今)(?:然)?(?:未|不|沒有|沒)(?:完成)?(?:入會|加入)/.test(t);
 const complete=first&&beyondFirst&&beyondSecond&&notJoined;
 if(!complete&&!shortFirst&&!none||complete&&none)return null;
 const title=complete?'兩道合法限期都屆滿，才進入裁罰':shortFirst?'第一次給一個月不足，不能當作已完成通知':'還沒完成第一次書面通知，不能直接罰';
 const summary=complete?'若公司依法應加入、兩道限期均合法通知且都已屆滿，仍未入會，主管機關可依法裁罰新臺幣1,500元至10,000元。':
   shortFirst?'不能把只給一個月當成符合規定。第一次書面限期不得少於三個月，不能據此跳過程序直接罰。':'不能單憑開業已逾一個月就直接開罰，也不能不經通知直接罰。依法應入會的公司或行號，仍須在開業後一個月內辦理入會。';
 return {direct:true,guarded:true,category:'商業團體｜公司入會通知及裁罰',title,summary,
   steps:[['第一次由應加入的商業團體依法書面通知','初次限期至少三個月。若主張沒有接到，核對通知及送達紀錄，不自行認定已合法送達或已屆期。'],
   ['第一次屆滿後才由主管機關另通知','仍未入會者，商業團體報請主管機關另通知三個月；第二次期限再屆滿且仍未入會，才由主管機關依第63條第1項依法裁罰，不是自動按月罰。不把這套金額套給公會未加入商業會。'],
   ['入會義務和裁罰分開','依法登記並實際開業、且有相符同業公會時，公司或行號原則上應從開業後一個月內加入，不是接到通知後才有入會義務。']],
   refs:[law(12),law(63),rules(42)],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
// A complete discarded-clause contrast must not change the active applicant.
function countyGuildContrast(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>145)return null;
 // When the sole missing condition is the guild's legal type, ask for that fact, not a company.
 if(/^(?:(?:換題|另問)[,:])?(?:說的只是)?(?:本縣|屏東(?:縣)?)(?:的)?(?:某個|某家|一個|這個)?公會[,;](?:不知道|不確定|尚未確認)(?:它)?(?:是不是|是否為)商業同業公會[,;](?:請問)?(?:一定要|要不要|是否要|需要)(?:加入|入|進)(?:本縣|縣|屏東(?:縣)?)(?:商業會|商會)(?:嗎|呢|喔)?[.。!?]{0,2}$/.test(raw)){
  return {direct:true,guarded:true,category:'商業團體｜先確認公會類型',title:'先確認正式立案類型',
   summary:'不一定。若是本縣依法成立的商業同業公會，公會本身依法加入縣（市）商業會，成為團體會員。還不知道團體類型時，請先核對公會立案證書上的正式類型，不能看到「公會」就當作必須加入。',
   steps:[],docs:[],laws:[],refs:[law(3),law(55)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 const clauses=raw.split(/[,;。!?]/).filter(Boolean);
 const subject='(?:屏東(?:縣)?(?:內)?(?:的)?|本縣(?:內)?(?:的)?)?(?:這個|這家|該)?(?:商業同業公會|同業商業公會)(?:這個團體|這個組織)?(?:自己|本身|自身)?';
 const target='(?:屏東(?:縣)?|本縣|縣)(?:的)?(?:商業會|商會)';
 const intro='(?:(?:我|我們)(?:現在|原本)?(?:問|講)的是|(?:我|我們)?(?:是問|是說))?';
 const ask=new RegExp('^'+intro+subject+'(?:該不該|應不應該|是否(?:要)?|是不是要|有沒有必要|要不要|要|應該)(?:也)?(?:加入|進入|進|加|入)'+target+'(?:嗎|呢|喔|啦|啊)?$');
 const reject=/^(?:我|我們)?(?:不是|不是在問|不是要問|不是問|並非|不是在講|不問)(?:我們|我們的|底下|旗下|會員)?(?:公司(?:行號)?|行號|店家|商號)(?:(?:要不要|是否|要)?(?:去)?(?:加入|入|加)(?:同業公會|公會)|(?:要不要|要)?入會|的事)?(?:喔|啦|啊)?$/;
 const active=clauses.filter(x=>!reject.test(x));
 if(clauses.length<2||clauses.length>3||clauses.length-active.length!==1||!ask.test(active.join('')))return null;
 return {direct:true,guarded:true,category:'商業團體｜公會本身的入會義務',title:'商業同業公會本身加入縣商業會',
  summary:'要。這個商業同業公會本身依商業團體法第55條第1款應加入所在地的縣（市）商業會，成為團體會員，不是由旗下店家另外入會。',
  steps:[guildMembership],docs:[],laws:[],refs:[law(55),law(63),law(67)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
// Preserve the company and the already-established guild as independent applicants.
function separateExistingCountyApplicants(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>220||/跨縣|外縣|全國|直轄市|工業|工會|合作社|協會|外國|聯合會|分公司|總公司|兼營|停業|退會|會費|改選|財產|借場|如何成立|怎麼成立/.test(t))return null;
 const shell={direct:true,guarded:true,category:'商業團體｜縣商業會入會對象',docs:[],laws:[],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 const dropped=t.replace(/(?:^|[,;。?!、])(?:不是|並非)(?:在)?問(?:各家|旗下|底下)?(?:店家?|公司|行號)(?=[,;。?!、]|$)/g,'');
 if(dropped!==t&&!actorCompany.test(dropped)&&/(?:我們|本會)(?:這個|這間|這家)?(?:商業同業)?公會(?:已)?(?:組好了|成立好了|成立了)/.test(dropped)&&/(?:縣商業會|屏東縣商業會).{0,12}(?:還(?:得|要)|也(?:得|要))(?:再)?(?:加|加入|入會)/.test(dropped)){
   const known=/商業同業公會/.test(dropped);
   return {...shell,title:'公會自己的入會義務',summary:(known?'要。':'若你說的是本縣依法成立的商業同業公會，要。')+'公會本身加入所在地縣（市）商業會，成為團體會員，不是旗下店家另外入會。'+(known?'':'若只知道叫「公會」，請先確認立案類型。'),steps:[guildMembership],refs:[law(55),law(63),law(67)]};
 }
 const both=/(?:分別要加入誰|分別要加誰|兩邊的入會義務|另一業|另一行業)/.test(t)&&/(?:依法成立|已(?:經)?成立|有成立|既存)的?(?:商業)?(?:同業)?公會/.test(t)&&/(?:同(?:一)?縣|縣商業會)/.test(t);
 if(!both||!/(?:入會|加入|加誰|未入)/.test(t))return null;
 const company=t.match(/(?:公司|行號|商號)(?:那一業|這一業|該業|本身)?(?:其實|確實|已經|現在|原本)?(沒有|確無|無|有)(?:相符|對應)的?(?:商業)?(?:同業)?公會/);
 if(!company||/不確定|沒確認|網上查不到|可能|假設/.test(t))return null;
 const present=company[1]==='有';
 const branch=present?'有相符公會：依法登記且實際開業後一個月內，加入所在地相符的同業公會，不因同一業再直接加入縣商業會。':'確無相符公會：依法登記並在縣內開業的公司或行號，依第55條第2款加入所在地縣（市）商業會，屬公司、行號會員，不是團體會員；依第62條準用第12條，以實際開業後一個月計。';
 const steps=[['公司或行號',branch+' 尚未實際開業不從領證日起算；業別或組織區域不明時先核對。'],guildMembership];
 if(/通知|通報|罰|未入|剩下/.test(t))steps.push(['公司沒入會時，通知程序不同','由應加入的商業團體先書面通知，限期不得少於三個月；逾期報主管機關另通知三個月內加入，仍未加入才由主管機關依法處罰鍰，不由公會直接罰。公會本身沒入縣商業會則依前述團體程序。']);
 if(/代表/.test(t))steps.push(['縣商業會的代表','同業公會這個團體會員按分擔經費比例，由商業會章程定代表名額；直接加入的公司或行號限一名，由負責人或經理人充任。']);
 return {...shell,title:'公司與公會各自有入會義務',summary:branch+' 另一個依法成立的縣內商業同業公會本身，仍加入所在地縣（市）商業會。',steps,refs:[law(12),law(55),law(60),law(62),law(63),law(67),rules(42),...(present?[]:[noGuildOpinion])]};
}
// A pharmacist's professional guild is not the western-medicine trade guild.
const pharmacyOpinion={title:'內政部台內團字第1100282176號：藥局與西藥商業同業公會',source:'https://www.miaoli.gov.tw/SOCIAL_AFFAIRS/News_Content.aspx?n=709&s=462359'};
const pharmacyAct={title:'藥事法第19、27、34條：藥局與藥商登記',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0030001'};
function pharmacyGuildScope(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>245||/工會|合作社|一般協會|成立第二|名冊|電話|地址|虛構|其他藥品適應症|藥物劑量/.test(t))return null;
 const explicitCorrection=/^(?:更正|只改|補充)[,，]?(?:甲|乙|這家|該)藥局[^。;]{0,70}(?:入會|不是縣商業會)/.test(t)&&/藥局(?:許可|執照)/.test(t)&&/兼(?:營|賣|販售|銷售).{0,4}非藥/.test(t)&&/商業登記/.test(t)&&!/外縣|醫療|處方|貸款|稅|選舉/.test(t);
 if(!/藥局|西藥商(?:店|業)|藥師開/.test(t)||!explicitCorrection&&!/西藥(?:商業)?(?:同業)?公會|商業(?:同業)?公會|西藥公會|開業.{0,8}(?:入會|加入)|(?:要求|要不要|應不應).{0,12}(?:入會|加入)/.test(t))return null;
 if(/^(?:我|我們|本會)?(?:不是|並非)(?:開)?藥局/.test(t)&&!/另一方面|另一邊|另外|那一邊/.test(t))return null;
 // Keep each explicitly labeled pharmacy's facts local; a guild becoming a chamber member is separate.
 const pair=t.match(/^甲(?:是|為)?(.{5,105}?)[;；。](?:乙(?:是|為)?)(.{5,105}?)[;；。](.+)$/);
 if(pair&&!/(?:不問|只問)(?:甲|乙)/.test(t)&&/(?:既存|已成立|依法成立)(?:的)?(?:縣內)?西藥(?:商業)?(?:同業)?公會.{0,15}(?:入|加)(?:所在地|縣|本縣|縣市)?商業會/.test(pair[3])){
  const left=pharmacyGuildScope(pair[1]+'，問要加入西藥商業同業公會嗎？');
  const right=pharmacyGuildScope(pair[2]+'，問要加入西藥商業同業公會嗎？');
  if(left&&right)return {...left,title:'甲乙藥局及公會的入會對象分開',summary:'甲：'+left.summary+' 乙：'+right.summary+' 公會本身：已依法成立的縣內西藥公會另應入所在地縣（市）商業會。',steps:[['依題述核對甲',left.summary],['依題述核對乙',right.summary],guildMembership],refs:[pharmacyOpinion,pharmacyAct,law(12),law(55),law(63),law(67)]};
 }
 const both=/(?:已(?:依法)?成立|依法成立|已設立|既存)(?:的)?西藥(?:商業)?(?:同業)?公會|西藥商業同業公會(?:本身)?(?:要|沒有|沒|未)|西藥商業同業公會那題照舊/.test(t)&&/(?:另一邊|另一個|另一家|另外|兩個|兩邊|那題照舊)/.test(t);
 const statusUnknown=/(?:不知道|不知|不確定|還沒查清|沒查明|不知道是否).{0,18}(?:持照|執照|許可|非藥品|登記|營業主體|會籍)|只(?:知道|知).{0,15}(?:賣藥|招牌)|(?:招牌寫|看起來像)藥局/.test(t);
 const lackRegistration=/(?:還沒|尚未|未辦|沒辦|沒有其他|沒有|沒有辦|不確定有無)(?:完成|辦理|辦好)?(?:公司|商業)登記/.test(t);
 const sellsOther=/(?:另(?:外|也)?|也|兼|同時).{0,11}(?:販售|銷售|賣|販賣|銷售|販售).{0,7}(?:非藥(?:品)?|藥品以外)/.test(t.replace(/(?:不|沒|沒有|未)(?:另外|兼營|另外做|另營利)?(?:賣|販售|銷售|另外做)(?:非藥品|藥品以外)/g,''));
 const commercial=sellsOther&&
   /(?:已(?:依法)?|並|而且|且|也|同時)(?:已)?(?:依法)?(?:有|完成|辦妥|辦好|辦理|辦|取得)(?:公司|商業)登記/.test(t)&&!/還沒開業|並未開業|未開始營業/.test(t);
 const onlyProfessional=/(?:只(?:是|有)?|僅|純)(?:依|做|提供|辦|做的)?(?:依法|藥師|藥局|合法){0,3}(?:專業(?:業務)?|藥事(?:業務)?|業務|調劑|調藥|抓藥|零售藥品)|(?:只(?:是|有)?|純)(?:做)?(?:抓藥|調藥|賣藥|藥事)(?:業務)?|(?:沒有|沒在|沒|不)(?:另(?:外)?|兼營|另外做)?(?:販售|銷售|販賣|賣|做|經營)(?:非藥品|別的|藥品以外)/.test(t);
 const licensed=/有藥局執照|領(?:有)?藥局(?:執照|許可)|藥局(?:執照|許可)|持(?:照|有許可)藥局|藥師開的藥局|合法藥局|同一家藥局/.test(t)||both&&/藥局改為純調劑/.test(t);
 const hasPremise=licensed||statusUnknown||onlyProfessional||/連鎖(?:分店|門市)/.test(t);
 if(!hasPremise)return null;
 const hasTrade=!statusUnknown&&!lackRegistration&&commercial&&licensed;
 const pure=!statusUnknown&&!sellsOther&&onlyProfessional&&licensed;
 const role=hasTrade?'依這份內政部函，這家持照藥局另營利銷售非藥品並完成商業登記，應加入所在地西藥商業同業公會。':pure?'僅依法執行藥師專業（包括許可範圍內調劑、零售藥品）的持照藥局，不因這部分業務就必須加入西藥商業同業公會。':!licensed&&onlyProfessional&&!statusUnknown&&!sellsOther?'如果這間確實持有藥局許可、只依法調劑及零售藥品，這部分不必加入西藥商業同業公會。請先確認是持照藥局，不是另行登記的藥商。':'目前不能只憑藥局招牌、門市有賣藥或跨縣經營，就判定必須入會或能處罰。';
 const steps=[['先分藥局與藥師個人','西藥商業同業公會與藥師職業公會是兩件事；這裡只判斷營業主體的商業入會。持照藥局另營利銷售非藥品並辦妥商業登記時，依內政部函核對所在地的西藥公會。']];
 if(!pure&&!hasTrade)steps.push(['先確認哪個主體在營業','請先確認該址核發的是藥局還是藥商許可、許可持有人，以及該營業主體是否另營利賣非藥品並有商工登記；另核當地相關公會會籍。不能先把招牌當執照；不用貼證號或完整公文。']);
 if(hasTrade||/限期|罰|一個月|開業/.test(t))steps.push(['確認適用第12條後才走通知','依法應入會的公司或行號，以實際開業後一個月為原則，不是看到招牌就起算。尚未入會時，依第63條先由商業團體書面通知，再由主管機關限期通知；仍未加入才依法處理，不是直接罰。']);
 if(both)steps.push(guildMembership);
 if(both&&/代表|派誰/.test(t))steps.push(['另算縣商業會代表','西藥商業同業公會本身是縣商業會的團體會員，依分擔經費比例及縣商業會章程定其代表名額；不由每一家藥局各自派縣商業會代表。']);
 return {direct:true,guarded:true,category:'商業團體｜藥局與西藥公會',title:'先分藥局業務、藥師個人和商業公會',summary:role+(both?' 已依法成立的縣內西藥商業同業公會本身，另須加入所在地縣（市）商業會。':''),steps,docs:[],laws:[],notes:[],refs:[pharmacyOpinion,pharmacyAct,law(12),law(63),...(both?[law(55),law(60),law(67)]:[])],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
function route(q){
 const pharmacy=pharmacyGuildScope(q);if(pharmacy)return pharmacy;
 const separated=separateExistingCountyApplicants(q);if(separated)return separated;
 const contrast=countyGuildContrast(q);if(contrast)return contrast;
 const written=writtenMembershipPenalty(q);if(written)return written;
 const applicant=countyChamberOralApplicant(q);if(applicant)return applicant;
 const excluded=excludedShopCountyGuild(q);if(excluded)return excluded;
 const confirmed=confirmedLocalCounterpart(q);if(confirmed)return confirmed;
 const corrected=correctedCountyApplicant(q);if(corrected)return corrected;
 const scopedMembership=guildMembershipIntent(q);if(scopedMembership)return scopedMembership;
 const spoken=spokenChamberSplit(q);if(spoken)return spoken;
 const bounded=boundedQuestion(q);if(bounded)return bounded;
 const reverse=reverseOpeningContrast(q);if(reverse)return reverse;
 const stage=startupWindow(q);if(stage)return stage;
 const fine=companyPenalty(q);if(fine)return fine;
 const raw=chamberAlias(String(q??'').normalize('NFKC').replace(/\s/g,''));
 if(!raw||raw.length>240||/工業|工會|合作社|(?:普通|一般)協會|全國商業總會|直轄市|高雄市|台北市|臺北市|成立第二|籌組|成立公會|退出|退會|代表|理事|監事|選舉|會費|經費|幾人|幾位|名額/.test(raw))return null;
 if(/(?:^|[。；;，,])(?:我|我們|本團體|本會|這個團體)(?:並)?不是(?:縣內|本縣|屏東)?(?:商業)?同業公會(?=[。；;，,！？?!]|$)/.test(raw))return null;
 // Treat a comparison with a company's penalty as a comparison, not a second applicant.
 // Do not remove an actual independent question about a shop, or outside the explicit guild→chamber scope.
 const guildNotice=/(?:商業(?:同業)?公會|公會(?:本身|自己|自身)).{0,24}(?:尚未|還沒|沒有|沒|未|不)(?:有)?(?:加入|入|加|參加)(?:屏東縣|縣|本縣)?商業會/.test(raw);
 let notice=raw;
 if(guildNotice){
  notice=notice
   .replace(/(?:^|[，,。；;])(?:不是|並非)(?:我們|本會|任何)?(?:的)?(?:會員)?(?:公司(?:、?行號)?|店家|行號)(?=[，,。；;？！?!]|$)/g,'')
   .replace(/(?:可否|能否|可以|會不會)?直接(?:依|按|用)(?:公司(?:、?行號)?|行號)(?:未入會)?(?:的)?罰鍰(?:處理)?/g,'可否直接罰鍰')
   .replace(/(?:會不會|會|能否|是否)?(?:用|照|套)(?:公司(?:、?行號)?|行號)(?:的)?罰鍰(?=罰公會|處罰公會|[，,。；;？！?!]|$)/g,'能否罰鍰')
   .replace(/(?:跟|和|與)(?:公司(?:、?行號)?|店家|行號)(?:被罰|的罰鍰|一樣被罰)(?:一樣)?(?=嗎|[，,。；;？！?!]|$)/g,'直接罰鍰')
   .replace(/((?:尚未|還沒|沒有|沒|不|未))加(?=(?:屏東縣|縣|本縣)?商業會)/g,'$1加入');
 }
 const t=notice
   .replace(/(?:縣裡的|縣內的|本縣的)商業會/g,'縣商業會')
   .replace(/((?:尚未|還沒|沒|未|不))(?:進|加)(?=(?:屏東縣|本縣|縣)商業會)/g,'$1加入')
   .replace(/(?:屏東縣|本縣|縣)商會/g,m=>m.replace(/商會$/,'商業會'))
   .replace(/(?:要不要|還要|要|須|得)(?:進|進入)(?=(?:屏東縣|本縣|縣)商業會)/g,m=>m.replace(/進(?:入)?$/,'加入'))
   .replace(/(?:要不要|還要|要|須|得)加(?=縣商業會)/g,m=>m+'入')
   .replace(/(?:^|[，,。；;])(?:不是|並非|不)(?:在)?(?:問)?(?:店家|公司|行號|商號)(?:怎麼入會|要不要(?:入會|入公會|加(?:入)?公會)|加入公會)?(?:啦|喔)?(?=[，,。；;！!？?]|$)/g,'')
   .replace(/(?:^|[，,。；;！!？?])(?:也)?(?:不是|並非)(?:在)?(?:問)?(?:商業同業)?公會(?:本身|自身|自己)?(?:要不要加入|要不要入會)?(?=[，,。；;！!？?]|$)/g,'')
   .replace(/(?:[，,。；;])沒有任何(?:商業同業)?公會(?:沒加|未加入|沒加入)商業會(?=[，,。；;]|$)/g,'');
 // Route only explicit actor-to-chamber obligation questions, not names, voting, or unrelated company tasks.
 const obligation=/(?:一定|必須|非加不可|選擇|自願|強制|應不應|要不要|誰還是|得不得)/.test(t);
 const asksChamber=/(?:縣|屏東|本縣)(?:縣)?商業會/.test(t);
 const guildActor=/(?:商業同業公會|縣內公會|同業公會)(?:本身|自己)?(?:還未|還沒|尚未|沒有|未|沒)(?:加入|入|參加).{0,8}商業會/.test(t)||/行號和原本那個屏東縣商業同業公會/.test(t);
 const namedBusiness=/(?:屏東|縣內|本縣|剛開業).{0,18}(?:公司|行號|商號)|(?:公司|行號|商號).{0,18}(?:屏東|開業|營業|本縣)/.test(t);
 const operation=/(?:剛|已|確實有|有|實際|一)開業|(?:依法登記|政府核給).{0,9}(?:營業|領照)|開業[，,。]|實際營業/.test(t);
 const noRelevant=/(?:本縣|縣內)(?:沒有|確無|無)(?:其業別的|跟它業別相符的|相符的|對應的)同業公會/.test(t);
 const knownRelevant=/(?:當地|縣內|本縣)(?:有對應同業公會|有它這一業的公會|有相符的同業公會)/.test(t);
 const noScope=/(?:兼營|不是.{0,4}(?:公司|行號)|不確定|尚未確認|還沒查|未開業|沒開業|未營業|可否成立|變更登記)/.test(t);
 if(asksChamber&&namedBusiness&&operation&&!noScope&&((guildActor&&(knownRelevant||noRelevant)&&/(?:各|兩邊|分開|和原本)/.test(t))||(!guildActor&&noRelevant&&obligation))){
  const member=noRelevant?'若這家行號已在屏東依法登記並實際開業，且確實沒有該業同業公會，又沒有其他已符合的兼營入會情形，應加入屏東縣商業會，不是自願選項（第55條第2款、第62條準用第12條及內政部函釋）。':'若該行號已依法登記並實際開業，且當地已有相符公會，應自實際開業後一個月內加入該同業公會（第12條）。';
  const company=['公司、行號：和團體的程序不同',member+' 原則自實際開業後一個月內辦理。依法應加入而未加入時，由應加入的商業團體先以書面通知限期至少三個月；逾期才報主管機關另通知三個月，仍未入會才依法處理罰鍰，不是自動按月罰（第63條第1項、細則第42條）。'];
  return {direct:true,guarded:true,category:'商業團體｜入會義務分開判斷',title:'先分清楚誰要加入哪一個團體',summary:(guildActor?'屏東縣商業同業公會本身應加入縣商業會，不套公司的罰鍰。':'')+member,steps:guildActor?[guildMembership,company]:[company],docs:[],laws:[],refs:[law(12),law(55),law(62),law(63),law(67),rules(42),noGuildOpinion],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
 }
 // Match the subject before removing a comparison with a company or shop.
 const tail=t
   .replace(/(?:[。；;，,！？?!]|^)(?:我|我們)?(?:不是|並非)(?:在)?問(?:底下|旗下|會員)?(?:店家|公司|行號)(?:要(?:不要)?加入哪裡|要(?:不要)?加入公會|怎麼入會)?(?=[。；;，,！？?!]|$)/g,'')
   .replace(/(?:[。；;，,！？?!]|^)(?:跟|和|與)(?:底下|旗下)?(?:店家|公司|行號)(?:入|加入|加)(?:該|當地)?(?:同行會|同業公會|公會)(?:那題|這題|那件事)?(?:無關|沒有關係)(?=[。；;，,！？?!]|$)/g,'');
 const guildSubject=/(?:商業同業公會|同業公會)(?:自己|本身|自身)?|公會(?:自己|本身|自身)/;
 const guildQuestion=/(?:要不要|是不是(?:也)?要|一定要|是否(?:也)?要|必須|應不應|應否|依法須|依法應|須|要|得)(?:也)?(?:加入|入|進|加)(?:屏東縣|本縣|縣(?:市)?)?商業會/;
 if(tail.length<=100&&guildSubject.test(tail)&&guildQuestion.test(tail)&&!actorCompany.test(tail)&&!/(?:為什麼|怎麼辦|如何辦|程序|申請|罰|後果|哪一縣|不是.{0,10}(?:同業)?公會|只是.{0,10}公會|但|另外|另問|同時)/.test(tail)){
  return {direct:true,guarded:true,category:'商業團體｜公會加入商業會',
   title:'商業同業公會本身應加入所在地縣（市）商業會',
   summary:'要。問的是商業同業公會本身，不是旗下店家。縣內同業公會依商業團體法第55條第1款應加入所在地縣（市）商業會。未依法加入時，由商業會報請主管機關通知限期入會（第63條第2項），不直接套用公司罰鍰。',
   steps:[guildMembership],docs:[],laws:[],refs:[law(55),law(63),law(67)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 }
 const both=t.match(/甲(?:是|為)[^。；;！？?!]{0,16}(?:商業)?同業公會[^。！？?!]{0,25}[，,；;]乙(?:是|為)?([^。！？?!]{1,75})/);
 const explicitPair=both&&actorCompany.test(both[1])&&/(?:各.{0,5}加入|分開.{0,10}加入|分別答加入|各加哪|另直接加入|另外加入|甲要入誰.{0,6}乙要入誰)/.test(t);
 const missingParty=both&&/(?:縣內|本縣|當地)(?:確實)?(?:沒有|確無|無)(?:乙這一行|該業|相符|對應)的?(?:商業)?(?:同業)?公會/.test(both[1]);
 const existingParty=both&&/(?:縣內|本縣|當地)(?:已)?有相符(?:的)?(?:商業)?(?:同業)?公會/.test(both[1]);
 if(explicitPair&&missingParty!==existingParty&&!/(?:可能沒有|不確定|未確認|有沒有|不是.{0,3}沒有|還沒開|尚未開|未開業|沒開始營業|兼營|代表|改選)/.test(t)){
  const company=missingParty
   ?'乙如果已在縣內依法登記並實際開業，且確定沒有相符公會，則依第55條第2款、第62條準用第12條，應加入縣（市）商業會，不是自願選項。'
   :'乙是公司或行號，縣內有相符的商業同業公會，乙應加入該公會，不因甲入會就要以同一業別再直接加入縣商業會。';
  const notice=/(?:罰|限期|催告|通知)/.test(t);
  return {direct:true,guarded:true,category:'商業團體｜公會與公司分流',title:missingParty?'都加入縣商業會，但會員身分不同':'公會加入縣商業會，公司加入相符同業公會',
   summary:'甲是公會本身，應加入所在地縣（市）商業會。'+company,
   steps:[guildMembership,['公司以實際開業起算','依法登記且實際開業後一個月內加入應加入的商業團體。'+(notice?'應入會卻未加入的公司或店家，由該商業團體先書面通知至少三個月；逾期再報主管機關另通知三個月。仍不加入，才依法由主管機關罰1,500元至10,000元；不是自動按月罰款。':'')]],
   docs:[],laws:[],refs:missingParty?[law(12),law(55),law(62),law(63),law(67),rules(42),noGuildOpinion]:[law(12),law(55),law(63),law(67),rules(42)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 }
 if(actorCompany.test(t)&&/(?:已有|有合法|有相符|有對應)(?:合法|相符|對應)?的?(?:商業)?(?:同業)?公會/.test(t)&&/(?:已加入|已經加入)(?:該|這個|該地區)?(?:商業)?(?:同業)?公會/.test(t)&&/(?:同一行業|同一業別).{0,25}(?:再入|再加|另外加).{0,8}商業會/.test(t)&&!/(?:不確定|沒有|兼營|還沒加入|未加入|退出)/.test(t)){
  return {direct:true,guarded:true,category:'商業團體｜公司加入哪個團體',
   title:'同一業別已有相符公會，不需再直接加入縣商業會',
   summary:'不用。該公司已加入所在地相符的同業公會，就同一業別，不另依第55條第2款直接加入縣（市）商業會。',
   steps:[['公司和公會是兩個身分','公司依第12條加入同業公會；同業公會本身則依第55條第1款加入所在地縣（市）商業會。']],docs:[],laws:[],refs:[law(12),law(55)],notes:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 }
 const paired=pairedShop(t);if(paired)return paired;
 const solo=/^(?:換(?:一件事|題)|另問|新問題|更正)[：:,，]?/.test(t)||/(?:是這家|這(?:家|間)公司|這家公司|(?:本縣|縣內).{0,5}登記.{0,7}(?:營業|開店)|我店在縣內)/.test(t);
 const roles=/公會(?:本身|自身|自己)|(?:商業(?:同業)?公會|同業公會)(?:尚未|未|沒)(?:加入|入會).{0,10}(?:商業會)/.test(t);
 if(solo&&!roles){
  const company=singleCompany(t);if(company)return company;
 }

 const pair=mixed(t);if(pair)return pair;
 if(t.length>110||(!hasGuild.test(t)&&!/公會(?:本身|自己|自身)/.test(t))||!hasChamber.test(t))return null;
 if(!/(?:加入|入會|不入|沒入|未入|入(?=(?:屏東縣|本縣|縣(?:市)?)?商業會)|加(?=(?:屏東縣|本縣|縣(?:市)?)商業會)).{0,10}商業會|商業會.{0,6}(?:加入|入會)|(?:本身|自己|自身).{0,12}(?:成為|是).{0,8}(?:縣(?:市)?商業會).{0,8}(?:團體)?會員/.test(t))return null;
 if(actorCompany.test(t)||/(?:直接(?:加入|入會|會員))|沒有.{0,6}公會|無.{0,6}公會|未組織/.test(t)||(!guildNotice&&/直接/.test(t)))return null;
 const penalty=/罰|處分|後果|會怎/.test(t);
 return {direct:true,guarded:true,category:'商業團體｜公會加入商業會',
  title:penalty?'公會沒加入商業會：有處分程序，但不是直接罰錢':'商業同業公會要依法加入商業會，不加入有處分程序',
  summary:'要。縣（市）商業同業公會應加入所在地商業會（商業團體法第55條第1款）。未依法加入時，由商業會報請主管機關通知限期入會；逾三個月仍不入會，依第63條第2項及第67條處分，不直接套用公司、行號的罰鍰。',
  steps:[['第67條的處分','警告、撤銷決議、停止業務之一部或全部、撤免理事監事、整理、解散。實際採哪一種由主管機關依法決定。'],
   ['不要和公司、行號的罰鍰搞混','新臺幣一千五百元以上一萬元以下罰鍰，是第63條第1項對不依法入會的公司、行號所定，不是對公會。'],
   ['加入哪一個商業會','縣（市）商業同業公會是縣（市）商業會的會員（第55條）；直轄市及全國層級另依第57、58條。個案請洽縣府社會處承辦人員，縣府總機 08-7320415。']],
  docs:[],laws:[],refs:[law(55),law(63),law(67)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
}
// The site's own wrong-answer report formats the question and the old answer separately.
function guildReportQuestion(raw){
 const m=String(raw||'').trim().match(/^〔答錯回報〕\s*([^｜\r\n]{1,90})｜\s*小屏答[：:]\s*([^｜\r\n]{1,480})$/);
 if(!m||!m[2].trim())return null;
 const question=m[1].trim();
 if(!/^(?:請問\s*)?(?:屏東縣?|本縣|縣內)?(?:的)?商業同業公會(?:本身|自己|自身)?[，,\s]*(?:一定要|要不要|是否(?:一定)?要|是不是要|應不應該|需不需要|必須|應否|要)?(?:加入|入會到|進|加)(?:屏東縣?|本縣|縣(?:市)?)?商業會(?:會員)?(?:嗎|呢|咩|啦|不)?[？?。\s]*$/.test(question))return null;
 const answer=route(question);
 if(!answer||answer.category!=='商業團體｜公會加入商業會')return null;
 return {question,answer};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,countyActorMembership,guildReportQuestion};return;}
root.verifiedCountyGuildReportQuestion=guildReportQuestion;
root.verifiedCountyActorMembership=countyActorMembership;
if(typeof renderAnswer==='function'){const prev=renderAnswer;renderAnswer=function(q,a){return prev(q,a?.countyActorContext?a:route(q)||a)}}
})(typeof window!=='undefined'?window:globalThis);

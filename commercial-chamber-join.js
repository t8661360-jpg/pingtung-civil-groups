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
// The county and direct-controlled municipality are separate legal cases, not interchangeable shortcuts.
function crossChamberJurisdiction(t,prior){
 if(!t||t.length>255||!/屏東/.test(t)||!/高雄/.test(t)||/全國|外國|國際|青年|其他縣市|工業|工會|合作社|代表選|團體解散|未登記|分公司|外商/.test(t))return null;
 const answer=(title,summary,steps,refs,metro=false)=>({direct:true,guarded:true,localActorPriority:true,category:'商業團體｜縣與直轄市分開',title,summary,steps,refs,localActorContext:{metro},actions:[{label:'回到常見問題',view:'home',sub:''}]});
 const county='屏東縣商業同業公會加入屏東縣商業會，是團體會員（第55條第1款）。';
 const metro='高雄市商業同業公會加入高雄市商業會，是直轄市商業會的團體會員（第57條第1款），不是縣商業會。';
 const refs=[law(55),law(57)];
 const corrected=prior?.metro===true&&/^(?:我)?更正[,，]/.test(t)&&/只改高雄.{0,10}公司/.test(t)&&/已確認高雄有相符的?(?:商業)?同業公會/.test(t)&&/屏東.{0,10}不變/.test(t)&&!/不是有相符|如果|不確定|沒有相符/.test(t);
 if(corrected)return answer('只改高雄公司：有相符公會就加入該公會','按你更正的條件，若這家高雄公司已依法領有登記證照並實際開業，現在有相符同業公會，應於實際開業後一個月內加入該公會，不就同一業別改成直接加入高雄市商業會。屏東兩件入會方向不變。',[['原本兩地的公會會員身份',county+metro]],[law(12),...refs],true);
 const named=/(?:甲是|甲為)屏東縣商業同業公會/.test(t)&&/(?:乙是|乙為)高雄市商業同業公會/.test(t)&&/加入/.test(t)&&!/(?:未|沒|不)開業|罰|會費|票|代表|不確定|高雄公司|屏東公司|公司.{0,6}自己要/.test(t);
 if(named)return answer('屏東縣和高雄市各加入自己的商業會',county+metro,[],refs);
 const explicit=/兩地分開/.test(t)&&/屏東公會和高雄市公會本身各加入/.test(t)&&/在屏東開業的公司已有相符(?:的)?公會/.test(t)&&/高雄開業的公司[^。？！?!]{0,10}確定無相符(?:的)?公會/.test(t);
 if(!explicit||/(?:不是|還沒|尚未|不確定)(?:實際)?開業|可能沒有|開了但不確定|不是公會|我們是一般協會|沒有確定/.test(t))return null;
 const penalty=/直接罰|可不可以罰/.test(t);
 const steps=[
 ['公會本身（題述兩家皆為商業同業公會才適用）',county+metro+' 若你只知道是「公會」，先確認其法定類型，不把其他團體算進去。'],
 ['屏東公司有相符公會','如果已依法登記並實際開業，應自開業後一個月內加入所在地相符同業公會，不以同一業別直接入縣商會。'],
 ['高雄公司沒有相符公會','如果在高雄依法領有登記證照並實際開業、確認沒有該業別商業同業公會，應依第57條第2款加入高雄市商業會，身分是直接公司會員。']
 ];
 if(penalty)steps.push(['屏東縣商業會不能自行開行政罰',guildMembership[1]]);
 return answer('先按地區，再分公會或公司','若題目所說兩地公會均為依法設立的商業同業公會，各加入自己的商業會。兩家公司則各看所在地是否有同業公會；同業公會的未入會程序不套公司的罰鍰。',steps,[law(12),...refs,...(penalty?[law(63),law(67)]:[])],true);
}
// Bind opening and jurisdiction to the business clause, not the guild clause.
function admissionOpeningAndNotice(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>275||/工業|職業|合作社|農會|分公司|遷址|罷免|改選|兼營|退會|復業|歇業|會費|外商|全國/.test(t))return null;
 const group='屏東縣商業同業公會本身是屏東縣商業會的團體會員。未入會時由縣商業會報請主管機關通知限期入會；逾三個月仍未加入，依第63條第2項及第67條由主管機關處理，不直接套用公司罰鍰。';
 const notStarted=/(?:還沒|暫未|尚未|未|沒開始)(?:實際|正式|對外)?(?:開(?:門)?(?:做生意|業)|做生意|營業)/;
 const start='一個月以實際開業為起算點，而非領證或登記；如果確實還未對外營業，期限尚未起算。';
 const pack=(title,summary,steps,refs,ctx)=>({direct:true,guarded:true,localActorPriority:true,category:'商業團體｜入會期限及負責對象',title,summary,steps,refs,localActorContext:ctx,actions:[{label:'回到常見問題',view:'home',sub:''}]});
 const isBranch=/^(?:更正|補充)[^，。；]{0,10}(?:高雄|屏東)(?:的)?公司/.test(t)&&/起算|一個月|開始算/.test(t)&&notStarted.test(t)&&!/不確定|不是沒|不是未/.test(t);
 if(isBranch&&prior?.admissionBusiness&&t.includes(prior.admissionBusiness))return pack('只更新這家公司的開業起算',start,[],[law(12)],prior);
 const noMember=/(?:欠|缺)(?:縣|本縣)商(?:業)?會(?:那個|的)?會籍|(?:(?:還|尚)?沒|未)入(?:本縣|縣)商(?:業)?會/;
 if(/屏東(?:縣)?(?:的)?(?:同行公會|同業公會本身)/.test(t)&&noMember.test(t)&&/(?:不是|並非)(?:底下|會員|旗下)?(?:公司|店家)/.test(t)&&/誰通知|找誰|誰報|三個月|公司罰單/.test(t)&&!/另外|另一|分開|兩件/.test(t))
  return pack('先確認「同行公會」的法定類型','如果你說的是依法成立的屏東縣商業同業公會：'+group+' 若是其他類型團體便不套用。請問這個公會是商業同業公會嗎？',[],[law(55),law(63),law(67)]);
 const companyNoGuild=/(?:找不到|沒有|確實沒有|確無)(?:相符|對應|合適|該業)(?:的)?(?:商業)?同業公會/;
 const notSure=/不確定|尚未確認|可能沒有|不知道|還沒查|不曉得/;
 if(/(?:^|換題[,，])屏東(?:縣)?(?:的)?公司/.test(t)&&/已(?:經|實際)?開業/.test(t)&&companyNoGuild.test(t)&&/(?:縣|本縣)商(?:業)?會/.test(t)&&/直接收公司|直接入會|直接加(?:入)?/.test(t)&&!/同時|另外|另一|分開|兩件/.test(t)&&!notSure.test(t))
  return pack('沒有相符公會，依法加入縣商業會','如果公司已依法在屏東登記、實際開業，確認本縣確無相符的同業公會，可以依第55條第2款直接加入屏東縣商業會。不是公會本身加入的第1款。',[],[law(55),law(12)],{admissionBusiness:'屏東'});
 const mixed=/(?:還沒|尚未|未|沒開始)(?:實際|正式|對外)?(?:開(?:門)?(?:做生意|業)|做生意|營業)/.test(t)&&/屏東[^；。？！]{0,10}公司/.test(t)&&/相符(?:的)?同業公會/.test(t)&&/(?:另一件|另有一件)(?:是|問)?公會(?:自己|本身).{0,10}縣商(?:業)?會/.test(t)&&/(?:起算|[一1]個月)/.test(t)&&!notSure.test(t)&&!/高雄/.test(t);
 if(mixed)return pack('先分公司與公會，再看開業日','屏東公司尚未開業，入會的一個月還沒開始；實際開業後，加入所在地相符的商業同業公會。公會自己加入縣商業會是另一件。',[['公司期限',start],['公會會籍',group]],[law(12),law(55),law(63),law(67)],{admissionBusiness:'屏東'});
 const cross=/屏東(?:縣)?商業同業公會(?:本身|自己)/.test(t)&&/(?:沒|未|尚未)加入(?:屏東縣|縣|本縣)商(?:業)?會/.test(t)&&/高雄(?:市)?(?:已開業的?|實際開業的?)?公司/.test(t)&&/有相符(?:的)?(?:同業)?公會/.test(t)&&/兩地|分屏東和高雄|分開/.test(t)&&!/不確定|沒(?:有)?相符公會|高雄公司沒開業/.test(t);
 if(cross)return pack('屏東公會與高雄公司分開判斷','屏東公會應加屏東縣商業會；高雄公司若已開業且有相符公會，應加高雄所在地相符的同業公會，不加屏東縣商業會。',[['屏東公會程序',group],['高雄公司起算','從高雄這家公司的實際開業起算一個月；不從登記或屏東公會收到限期通知起算。']],[law(12),law(55),law(57),law(63),law(67)],{admissionBusiness:'高雄'});
 return null;
}
// An admission direction must have a grammatical actor, not just words about both organizations.

// Keep independently stated county guild and shop facts separate, including oral corrections.
function countyMembershipConversation(t,prior){
 const chamber=/(?:屏東縣|本縣|縣|縣裡(?:面)?(?:的)?(?:那個|那間)?)商(?:業)?會/;
 if(!t||t.length>245||!chamber.test(t)||/全國|高雄|直轄市|外商|工業|工會|合作社|代表|會費|選舉|分公司|兼營|遷址/.test(t))return null;
 const pack=(title,summary,steps=[],refs=[law(55)],ctx)=>({direct:true,guarded:true,localActorPriority:true,category:'商業團體｜入會主體分開',title,summary,steps,refs,localActorContext:ctx,actions:[{label:'回到常見問題',view:'home',sub:''}]});
 if(/^(?:主詞換成|換一題[：:]?)(?:一般)?社區發展協會/.test(t)&&/不是公司也不是商業同業公會/.test(t)&&/(?:入會|加入).{0,6}商(?:業)?會/.test(t))
  return pack('社區發展協會不用因此加入縣商業會','不用。一般社區發展協會不是第55條的商業同業公會，也不是該條的公司、行號會員，不會因為同樣叫團體就有這項入會義務。');
 if(/^不是問(?:店家|公司|行號)要不要(?:入|加)(?:入)?公會[，,]是(?:我們)?同行公會(?:本身|自己)(?:還)?沒(?:進|入|加)(?:入)?(?:縣|本縣)商(?:業)?會/.test(t))
  return pack('先確認「同行公會」是哪種公會','如果你說的是依法成立的縣內商業同業公會，是公會本身要加入縣商業會，身分是團體會員；不是你特別排除的店家入會。若是其他類型公會，就不適用。請問你們是依法成立的商業同業公會嗎？');
 // Resolve the speaker's subject before applying the company pathway. “同行” alone is not a legal registration classification.
 const brief=t.length<=100&&!/另外|另問|還有|兩家|各自|會員店家|公司的|代表|章程/.test(t);
 const localShort=/(?:屏東縣|縣裡(?:面)?(?:的)?(?:那個|那間)?|本縣|縣)商(?:業)?會/.test(t);
 const explicitLocal=/(?:屏東縣|本縣|縣內)(?:的)?商業同業公會/.test(t);
 const alone=/(?:同行那個公會|商業同業公會是團體本身)|(?:同行(?:公會)?|同業公會|商業同業公會)(?:本身|自己|這個團體)|(?:這個|那個)同行(?:公會)?/.test(t);
 const onlyNotShop=/(?:不是|並非)(?:問)?(?:開店的?|商家|店家|公司|行號)(?:那一家|那家|要不要入會)?(?:喔|啦)?[，,。；;。]|(?:不是|並非)商家/.test(t);
 const asksDuty=/(?:要不要|一定(?:要|得)|是否|必須|沒|還沒|沒有|未)(?:.{0,16})(?:入會|加入|入|加|進)|(?:商會|商業會)(?:.{0,8})(?:一定|要不要|得)(?:要|得)?(?:入|加|進)/.test(t);
 if(brief&&localShort&&alone&&onlyNotShop&&asksDuty){
  const procedure='未依法加入的公會，由縣商業會報請主管機關通知限期入會；逾三個月仍未入會，依第63條第2項及第67條由主管機關處理，不套公司、行號的罰鍰，也不由商業會按月開罰。';
  if(explicitLocal)return pack('加入的是公會這個團體','是。屏東縣商業同業公會本身應加入屏東縣商業會，是團體會員；不是你已排除的店家。',[['未加入怎麼處理',procedure]],[law(55),law(63),law(67)]);
  return pack('先確認「同行公會」的正式類型','如果你說的是依法成立的縣內商業同業公會，要加入縣商業會的是公會自己，不是店家。'+procedure+' 如果不確定，可以先看立案證書上的團體類型。',[ ],[law(55),law(63),law(67)]);
 }
 const shopArea=/^(?:我們店|這家店|這間店)(?:在|開在)屏東(?:縣)?[，,]/;
 const shopMissing=/對口公會(?:還)?沒查清楚|不確定(?:有沒有|是否有)對口公會/;
 const asksAlternatives=/跟(?:屏東縣|本縣|縣)商(?:業)?會還是跟(?:商業)?同業公會|加(?:入)?縣商(?:業)?會還是(?:加(?:入)?)?(?:商業)?同業公會/;
 if(shopArea.test(t)&&shopMissing.test(t)&&asksAlternatives.test(t))
  return pack('先查有沒有相符公會，不必猜','如果店家已依法登記並實際開業，有相符公會就加入所在地同業公會；查明確實沒有，才直接加入縣商業會。沒查清楚不等於沒有。可先提供實際營業業別，讓承辦核對，不必提供店名、統編或完整地址。',[],[law(12),law(55)]);
 const corrected=prior?.countyPaired===true&&/^只更正公司/.test(t)&&/公會未加(?:入)?縣商(?:業)?會的情況不變/.test(t)&&/(?:有|已有)對口公會/.test(t)&&!/沒有對口公會|不確定/.test(t);
 const split=/(?:屏東(?:縣)?的?)?商業同業公會沒(?:加|入)(?:入)?縣商(?:業)?會/.test(t)&&/(?:另有|另有一家|另有一間)(?:一家|一間)?沒有對口公會的公司/.test(t);
 const simple=/^(?:一家|一間)店已有對口公會[，,]店自己(?:入|加)(?:入)?哪裡/.test(t)&&/它的公會.{0,9}加(?:入)?屏東縣商(?:業)?會/.test(t);
 if(!corrected&&!split&&!simple)return null;
 const member=split?'若公司已依法登記、實際開業，而且確認縣內沒有這個業別的公會，公司應直接加入所在地縣商業會（第55條第2款）。':'已依法登記且實際開業的公司或行號，有對口公會就加入所在地相符的商業同業公會；一個月從實際開業算，不是從領照算（第12條）。';
 const group='如果是屏東縣商業同業公會，公會本身應加入屏東縣商業會，身分是團體會員（第55條第1款）。';
 const fine='公會未依法入會，縣商業會報請主管機關，主管機關通知限期入會；逾三個月仍未加入，依第63條第2項及第67條由主管機關處理，不套公司罰鍰。縣商業會不能直接開行政罰單。公司若逾期仍不入會，另走第63條第1項的通知與主管機關裁罰程序。';
 return pack('公司與公會加入對象分開',member+group,simple?[]:[['怎麼通知、由誰處理',fine]],simple?[law(12),law(55)]:[law(12),law(55),law(63),law(67)],{countyPaired:true});
}

function localMembershipActors(q, prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const conversation=countyMembershipConversation(t,prior);if(conversation)return conversation;
 const separated=admissionOpeningAndNotice(t,prior);if(separated)return separated;
 const cross=crossChamberJurisdiction(t,prior);if(cross)return cross;
 if(!t||t.length>210||/全國|直轄市|高雄|外國|外商|國際|青年商會|輸出業|工業|工會|合作社|改派|罷免|辭職|選舉|互選|委託|兼營|停業|復業|歇業|遷址|分公司|假如|假設/.test(t)||/如果/.test(t.replace(/如果(?:公會|它)?沒加入/g,'')))return null;
 const follow=prior?.both===true&&/^(?:我)?更正[,，]/.test(t)&&/(?:最後|上一題|剛才).{0,8}(?:那家|那間|這家|這間)(?:店|公司|行號)/.test(t)&&/(?:還沒|尚未|並未|未|沒有)(?:實際)?(?:開業|營業)/.test(t)&&/領照|登記/.test(t)&&/起算|一個月|期限要開始/.test(t)&&!/已開業|已經開業|說錯|不確定|換題|不是還沒開業/.test(t);
 const nonGuild=/^(?:我們|本會|這個團體)(?:並)?不是(?:屏東縣?(?:的)?|本縣(?:的)?)?(?:商業)?同業公會[，,。；;](?:而)?是一般(?:社會團體|協會)[，,。；;](?:還|也)?(?:要不要|是否要|需不需要|需要|要)加入(?:屏東縣|本縣|縣)商(?:業)?會[嗎？?。]*$/;
 const nonGuildReverse=/^(?:換個問題[,，]|換題[,，])?(?:我們是|這是|我問的是|我們)?(?:普通的?|一般的?)?(?:屏東(?:縣)?的?)?(?:普通的?|一般的?)?(?:社區發展協會|一般社會團體|一般協會)[,，。；;]?(?:而)?不是(?:商業)?同業公會(?:[,，。；;]也?不是公司)?[,，。；;](?:是否因為也叫團體就|會因團體會員這四個字而|是不是也|是否|需要|要不要|要|需不需要){1,3}加入(?:屏東縣|本縣|縣)商(?:業)?會[嗎？?。]*$/;
 if(nonGuild.test(t)||nonGuildReverse.test(t))return {direct:true,guarded:true,localActorPriority:true,title:'一般協會不因這個身分而須加入縣商業會',category:'商業團體｜團體類型對照',summary:'不用。你說的是一般社會團體，不是商業同業公會，不能套商業團體法第55條第1款的團體會員義務，也不是第2款的公司、行號會員。',refs:[law(55)],steps:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 const local=/屏東|本縣|縣內|縣商(?:業)?會/.test(t);
 const plain=t.replace(/(?:^|[，,。；;：:])(?:但|而)?(?:我)?(?:並非|不是|不在)問(?:的是)?(?:底下|旗下|會員)?(?:店家|公司|行號|那些開店的會員)(?:是否入會|要不要入會|怎麼入會)?(?=[，,。；;？?]|$)/g,'');
 const direction=/(?:商業同業公會|同業公會)(?:本身|自己|這個團體)?(?:尚未|還沒|沒|未|要不要|要|應不應|是不是要|是否應該?|是否須?|需不需要|需要|一定要|是不是一定要)?(?:加入|入會於?|入|進|掛進|加)(?:屏東(?:縣)?|本縣|縣)?商(?:業)?會/;
 const pronoun=/(?:我們|本會)是(?:屏東(?:縣)?(?:的)?|縣內的?)(?:商業)?同業公會[,，](?:這個|我們的)?公會(?:本身|自己)(?:是不是)?(?:一定)?(?:要|應|須)(?:掛進|進|加入)(?:縣|本縣)商(?:業)?會/;
 const attachment=/(?:在?縣內|屏東縣?(?:的)?)?(?:商業)?同業公會(?:本身|自己)(?:想|要不要|要|應)?掛在(?:屏東縣|本縣|縣)商(?:業)?會下面/.test(plain)&&/團體會員|只問公會|公會這個團體/.test(t);
 const sameSpeaker=/(?:我是|我們是)(?:屏東縣?(?:的)?|本縣的?)(?:某業)?(?:商業)?同業公會(?:本身|這一邊)?[,，。；;](?:問的是|我們公會本身(?:是否|應該|應)?)(?:應該|應|要不要|要|需不需要)?加入(?:屏東縣|本縣|縣)商(?:業)?會/.test(plain);
 const reversed=/(?:縣商會|縣商業會|屏東縣商業會)(?:收不收|是否接受|會不會收)(?:屏東那個|本縣的?)?(?:商業)?同業公會(?:本身|自己)/;
 const clearGuild=!/(?:我們|本會|這個團體)(?:並)?不是(?:屏東縣?|本縣)?(?:商業)?同業公會|不是公會自己加入|(?:不是|不問)商業同業公會本身/.test(plain)
   &&(direction.test(plain)||pronoun.test(plain)||attachment||sameSpeaker||reversed.test(plain)||/(?:同業公會這個團體|同業公會本身)[，,](?:公會)?(?:要不要|要|得|須)掛進縣商(?:業)?會/.test(plain));
 const explicitCompany=/^(?:換個問題[，,]|換題[，,])?我問的是已開業的屏東(?:縣)?公司[，,]有(?:相符|合適|對應)的商業同業公會[，,]不是公會自己加入縣商業會[，,]這家公司要(?:加入|進)(?:哪個|哪一個)團體[？?]?$/.test(t);
 const vague=/^(?:我問的是)?屏東(?:縣)?的?公會(?:本身|這邊|自己)?(?:還)?沒加入(?:屏東縣|本縣|縣)商(?:業)?會/.test(plain)&&/誰報|誰去報|報主管機關|自己罰|過了三個月/.test(plain)&&!/商業同業公會|工業同業公會|全國|直轄市|公司已/.test(plain);
 if(vague)return {direct:true,guarded:true,localActorPriority:true,category:'商業團體｜先確認公會類型',title:'先確認是不是屏東縣商業同業公會',summary:'縣商業會不能自行對公會開行政罰。如果你說的是屏東縣商業同業公會，由縣商業會報請主管機關，主管機關通知限期加入；逾三個月仍不入會，由主管機關依第63條第2項及第67條處理。若是其他類型公會，不能套用此規定。請問你指的是屏東縣商業同業公會嗎？',refs:[law(55),law(63),law(67)],steps:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 const moreDirect=/(?:屏東縣?|屏東的|本縣(?:的)?)(?:商業)?同業公會(?:本身|自己)?(?:要不要|是否|要|應)(?:加入|入)(?:屏東縣|本縣|縣)商(?:業)?會/.test(plain)&&!/不是(?:商業)?同業公會|這是.*協會|是普通協會|工業|外商/.test(plain);
 const partyAsk=local&&/(?:屏東縣|本縣|縣內)(?:的)?(?:商業)?同業公會本身(?:跟|和)(?:屏東縣|本縣|縣)商(?:業)?會這層/.test(plain)
    &&/沒加.{0,10}(?:可不可以被|能不能被|能否被)(?:縣|本縣)商(?:業)?會直接罰/.test(plain)
    &&!/不是(?:商業)?同業公會|我們是一般|社區發展協會/.test(plain);
 const peer=local&&/^屏東(?:縣)?(?:這個|的)?同行公會(?:想|要|要不要)(?:進|加入)(?:本縣|縣)商(?:業)?會/.test(plain)&&/公會這個團體.{0,16}會員店家.{0,8}跟著進/.test(plain);
 if(peer)return {direct:true,guarded:true,localActorPriority:true,category:'商業團體｜先確認公會類型',title:'公會入商業會，不等於會員店家重複入會',summary:'如果你說的「同行公會」是依法成立的屏東縣商業同業公會，加入屏東縣商業會的是公會這個團體。已有相符同業公會的店家，不會因公會加入縣商業會而要以同一業別跟著加。若這個同行組織不是商業同業公會，就不能套上述規定。請問它的法定類型是商業同業公會嗎？',refs:[law(12),law(55)],steps:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 if(!follow&&(!local||!clearGuild&&!moreDirect&&!explicitCompany&&!partyAsk))return null;
 const asksGuNotice=partyAsk||/拖著不加|還沒加入|還沒進|還沒入|沒有加入|誰發|誰去報|誰報|報誰|可以自己裁罰|怎麼催|每月罰/.test(plain);
 const company=plain.match(/(?:另外|另一家|另一間|另問|再問)(?:甲|乙|這家|那家)?(?:一家|一間|有一家)?(?:公司|行號|店(?:家)?)[^。！？?!]{0,60}/)?.[0]??plain.match(/(?:另問|另外|再問)(?:已在屏東(?:縣)?(?:開業|登記))?的?(?:甲|乙|這家|那家)(?:公司|行號|店(?:家)?)[^。！？?!]{0,66}/)?.[0];
 const companyFull=company??plain.match(/(?:另問|另外|再問)(?:一|那|這)(?:家|間)(?:已(?:在屏東)?開業的?)?(?:公司|行號)[^。！？?!]{0,85}/)?.[0];
 const explicitPair=!!companyFull&&/各|兩個|兩件|另一家|另外|另問|再問|分開/.test(t)&&/入會|加入|要去哪加|要向誰加入|要進|要加|這業別縣內沒有公會|有對口/.test(companyFull);
 const onlyAct=/(?:公司|店家|行號).{0,14}(?:先繳|退出|內部選|重複|改選)/.test(plain);
 if(onlyAct&&!explicitPair&&!follow)return null;
 const answer=(title,summary,steps,refs,both=false)=>({direct:true,guarded:true,localActorPriority:true,category:'商業團體｜公會與公司入會分流',title,summary,steps,refs,localActorContext:{both},actions:[{label:'回到常見問題',view:'home',sub:''}]});
 const rightCompany='這家公司已開業且有相符商業同業公會，應於實際開業後一個月內向所在地相符的同業公會辦理，不改成直接加入縣商業會。';
 if(explicitCompany)return answer('公司加入當地相符的同業公會',rightCompany,[],[law(12),law(55)]);
 const start='公司、行號的一個月從實際開業起算，不從領照算。若確實還沒開業，這一個月尚未起算。';
 if(follow)return answer('只改店家：尚未開業，這一個月還沒起算',start+' 公會本身加入縣商業會，以及團體未入會的程序不因此改變。',[guildMembership],[law(12),law(55),law(63),law(67)],true);
 if(!asksGuNotice&&!explicitPair&&/電話|地址|網站|會費|代表|名冊/.test(t))return null;
 const guildSummary='屏東縣商業同業公會本身應加入屏東縣商業會，身分是團體會員，不是會員店家直接入會。';
 const steps=[guildMembership];
 const notice='縣商業會須報請主管機關，由主管機關通知公會限期入會；逾三個月仍不入會按第67條由主管機關依法處理，不是縣商業會自行罰，也不是罰公會底下每家店。';
 const refs=[law(55),law(63),law(67)];
 if(/派誰代表|派代表|誰代表|代表名額|安排公會代表/.test(t)){steps.push(['公會的出席代表','團體會員按分擔經費的比例產生代表人數，以該商業會章程為準。不要套公司直接會員只能由負責人或經理人一人充任的規定。']);refs.push(law(60));}
 if(/會費看|常年會費|會費.{0,8}章程/.test(t)){steps.push(['公會的會費','團體會員繳納額在其常年會費十分之一至十分之二範圍，由所加入的商業會章程訂定。']);refs.push(law(59));}
 let companyAnswer='';
 if(explicitPair){
  const company=companyFull;
  const noGuild=/(?:沒有|確無|沒有它這行的|沒有這一行的)(?:相符的?|對應的?|這行的?|該業的?)?(?:商業)?同業公會|(?:這|該)業別(?:在)?縣內沒有(?:同業)?公會/.test(company)&&!/不確定|不知道|不是沒有/.test(company);
  const yesGuild=/(?:已有|有|確有)(?:相符合?|對應|合適|對口)的?(?:商業)?(?:同業)?公會/.test(company)&&!/沒有|不確定|不知道/.test(company);
  const hasStarted=/(?:已經|已|確已)(?:在屏東(?:縣)?)?(?:開業|開始營業|做生意)/.test(company)&&!/(?:還沒|未|尚未|沒有)(?:正式|實際)?(?:開業|做生意|營業)/.test(company);
  const hasNotStarted=/(?:還沒|未|尚未|沒有)(?:正式|實際)?(?:開業|做生意|營業)/.test(company)&&!/(?:不是|並非)(?:還沒|未|尚未|沒有)/.test(company);
  companyAnswer=hasNotStarted?start:noGuild?'另一家公司若已依法在屏東登記並開業，而其業別確實沒有相符的同業公會，應依第55條第2款加入屏東縣商業會，身分是公司直接會員。':yesGuild?(hasStarted?rightCompany:'若這家公司已實際開業，應於開業後一個月內向所在地相符的同業公會辦理；若僅領證而尚未開業，還不用起算。'):'公司的部分要看自己的業別：已依法在當地登記並開業，有相符同業公會就加入該公會；確無相符公會才加入所在地縣商業會。';
  steps.push(['另一家店是不同的入會義務',companyAnswer]);refs.push(law(12),law(62));
 }
 return answer(explicitPair?'公會及公司分開判斷加入對象':'公會本身應加入屏東縣商業會',guildSummary+(asksGuNotice?notice:'')+companyAnswer,steps,refs,explicitPair);
}
function route(q){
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
if(typeof module!=='undefined'&&module.exports){module.exports={route,localMembershipActors};return;}
root.verifiedLocalChamberMembershipActors=localMembershipActors;
if(typeof renderAnswer==='function'){const prev=renderAnswer;renderAnswer=function(q,a){return prev(q,a?.localActorPriority?a:(route(q)||a))}}
})(typeof window!=='undefined'?window:globalThis);

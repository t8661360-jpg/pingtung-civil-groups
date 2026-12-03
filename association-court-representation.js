(function(root){
'use strict';
const civil={title:'民事訴訟法第40、52、68至70、76條：當事人、訴訟代理與輔佐',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=B0010001'};
const nonLawyer={title:'民事事件委任非律師為訴訟代理人許可準則第2條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0010032&flno=2'};
const form={title:'司法院：民事委任狀（一般與特別委任）',source:'https://www.judicial.gov.tw/tw/cp-1361-3974-0f9f4-1.html'};
const mediation={title:'司法院：法院民事調解',source:'https://www.judicial.gov.tw/tw/cp-1448-56928-185b3-1.html'};
const postal={title:'中華郵政：郵務營業規章的招領及委託代領',source:'https://www.post.gov.tw/post/internet/Law/index.jsp?ch_class_id=27&law_ch_name=&law_ch_no=34&law_id=15'};
const service={title:'民事訴訟法第138條：寄存送達不是一般郵局招領',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0010001&flno=138'};
const coopLaw={title:'合作社法第34條：對外代表',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=34'};
const admin={title:'司法院：行政訴訟的強制律師代理事件及例外',source:'https://www.judicial.gov.tw/tw/cp-1303-902426-df0fa-1.html'};
const civilCode={title:'民法第27、31、48條：法人代表、登記與第三人',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=B0000001'};
const labels={civil:'民事開庭／簽訴狀',mediation:'法院民事調解',mail:'只領法院信件',other:'行政、刑事或其他'};
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
function internalRegistryContext(body){
 // A court that keeps the corporation register is not necessarily a court handling a lawsuit.
 const internalMeeting=/(?:會員|社員|理事|監事)(?:代表)?(?:大會|會議|會)|臨時(?:大)?會|開會通知|出席門檻|委託出席/.test(body);
 const governance=/章程|修章|改選|換屆|會議紀錄|票數|名冊|表決|議程|選舉|備查/.test(body);
 const courtRegistry=/法院.{0,12}(?:登記|變更登記|證書)|(?:登記|證書).{0,8}法院|(?:縣府|縣政府|主管機關|立案).{0,12}法院|法院.{0,12}(?:縣府|縣政府|主管機關|備查)/.test(body);
 const realProceeding=/出庭|開庭|傳票|庭期|訴訟|訴狀|簽狀|起訴|提告|被告|原告|支付命令|訴願|言詞辯論|調解|和解|判決|裁定|書記官|寄存送達|收到法院|法院.{0,9}(?:通知|來函|信件)|郵局|招領|領法院/.test(body);
 return internalMeeting&&governance&&courtRegistry&&!realProceeding;
}
function route(q){
 const raw=String(q??'').trim(),t=norm(raw);
 if(!t||t.length>430||/^(?:新題|另問)|管委會|管委|股東|工會|公會|農會|漁會/.test(t))return null;
 if(/支付命令/.test(t)&&!/(?:總幹事|訴訟代理|委任|代表人)/.test(t))return null; /* 第37輪交叉：支付命令改固定用語 */
 if(/判刑|判決有罪|有罪判決|服刑|坐牢|入獄|被關/.test(t)&&/解任|停職|下台|下臺|誰代理|代理|還能當|換人/.test(t)&&!/出庭|開庭|訴狀|委任|簽收|和解|調解/.test(t))return null; /* 交叉巡檢11-30第14輪：理事長被法院判刑要不要解任、誰代理，不是代協會出庭 */
 const ctx=t.match(/;所選程序:(civil|mediation|mail|other)$/)?.[1];
 const body=t.replace(/;所選程序:[a-z]+$/,'');
 if(!ctx&&internalRegistryContext(body))return null;
 const coop=/(?:合作社|社員)/.test(body.replace(/(?:不是|並非|非)合作社/g,''));
 const group=/協會|社團|人民團體|社會團體|總幹事|秘書長|理事長/.test(body)||coop;
 const court=/法院|法庭|庭期|出庭|開庭|民事事件|民事訴訟|訴狀|言詞辯論/.test(body);
 const authority=/代理|代替|代表|委託|委任|出庭|開庭|陪.{0,12}法庭|輔佐人|簽收|簽.{0,5}(?:字|起訴狀)|簽送|領.{0,8}(?:信|文|通知|文件)|收文件/.test(body);
 const mail=/郵局|招領|代領|領.{0,7}(?:法院信|法院通知|法院文書)|收發/.test(body);
 const bareUnknown=/法院.{0,12}通知|收到法院/.test(body)&&/不確定|不知道|不清楚|分不清/.test(body)&&/民事|調解|行政|何種|哪種|哪兩/.test(body);
 const med=/調解通知|調解.{0,10}(?:出席|到場|代理|委任)|法院.{0,15}調解|法院民事調解/.test(body);
 const pureMail=ctx==='mail'||(!ctx&&court&&mail&&(!/出庭|開庭|簽訴狀|簽和解|談和解|調解/.test(body)||/(?:只問|只想|只是|只是要|只要|只需|僅).{0,16}(?:領|郵局)|(?:不用|不會|不去)出庭.{0,20}(?:領|郵局)/.test(body)));
 const party=group&&/非法人|沒有法人|沒法人|沒.{0,5}法院法人登記|未.{0,6}法人登記|只有立案|尚未登記/.test(body)&&/當事人|起訴|訴狀|提告|出庭/.test(body);
 if(!ctx&&!bareUnknown&&!pureMail&&!(group&&((court&&authority)||(med&&authority)||party)))return null;
 const result=(title,summary,steps,refs,extra={})=>({direct:true,category:'團體會務｜法院通知與代表',title,summary,steps,refs,...extra});
 const mailSteps=[
  ['依招領通知單和信件種類','先核對收件人是協會還是理事長個人。一般國內掛號可由收件人委託代領：帶招領通知單及收件人委託書或印章；代領人出示自己的身分證明，並簽名或蓋章。團體用印與特殊件要求依通知單，請先向招領郵局確認。'],
  ['司法期限不等於郵局招領期限','法院文書可能已用其他方式合法送達，例如民事寄存送達。不要把實際領件日當成一定的起算日。留存信封及通知單，盡快向通知上的法院書記官確認送達日、開庭或補件期限。']
 ];
 if(pureMail)return result('只代領法院信件：與代協會出庭不同','總幹事若只是替協會領一般掛號，能否代領看收件人、委託資料及招領通知單，不是看職稱。領到信不等於有簽狀、出庭或和解的權限。',mailSteps,[postal,service]);
 const outside=ctx==='other'||(!ctx&&!bareUnknown&&/行政訴訟|行政法院|刑事|檢察官|勞資爭議調解|鄉鎮市調解|鄉公所調解|區公所調解|調解委員會.{0,4}通知|(?:區公所|公所).{0,5}調解/.test(body));
 if(outside)return result('先向通知上的機關確認代理方式與日期','行政訴訟、刑事案件、勞資爭議調解、公所調解的代理資格和到場規則不同，不能套用民事訴訟的規則。總幹事職稱不會自行取得代理權。',[
  ['先看通知的程序與身分','確認承辦機關、程序名稱、通知對象與應到場／補件期限；另外核對可否代為到場和須附的授權。請勿貼姓名、案號或完整通知。']
 ],[admin,mediation]);
 if(!ctx&&(bareUnknown||med&&!court))return result('先確認是哪一種法院通知','先看兩件事：① 發文機關及通知標題，是法院民事調解、民事開庭、行政／刑事，還是公所或其他機關？② 通知送給誰、要求何時做哪件事（到場、補件或只領信）？總幹事職稱或理事會決議，不等於每一種程序都有代理權。',[
  ['不要等到期日才確認','依通知上的書記官或發文機關核對，不用在這裡貼案號、姓名或完整通知。']
 ],[mediation],{choiceHeading:'通知上寫哪一種？',choices:Object.entries(labels).map(([key,label])=>({label,question:raw+'；所選程序:'+key}))});
 if(ctx==='mediation'||!ctx&&med&&!/民事事件|言詞辯論|起訴狀/.test(body))return result('法院民事調解：到場協助和代表簽成不一樣','總幹事帶章程和理事會決議，不等於自然有權代協會到場並簽成調解。應由有權的代表人處理，或先向書記官確認可否由代理人到場、接受何種委任及證明。',[
  ['先問代表與權限','查通知是否要求特定人到場。若要代為作成調解或在民事訴訟中簽和解，不宜用一張概括委託代替。把案件、可談範圍和可否簽成寫清楚，先由有權代表的人確認並向法院核對；調解成立可能與確定判決有同樣效力。'],
  ['理事長不在也不要擅自換人簽','備妥最新的代表權資料、章程、相關會議紀錄與委任文件，在期日前問書記官。公所或勞資調解另依其程序，不能直接套用。']
 ],[mediation,civil,form]);
 const steps=[];
 if(coop)steps.push(['先確認合作社的對外代表','合作社法第34條是由理事互推一人或數人對外代表。若有兩位，先看現行章程、代表推選決議及登記資料，核對本案須共同簽署或可分別代表，不以職稱或人數直接判斷。總幹事不能僅憑職稱自己簽起訴狀。']);
 if(party)steps.push(['未辦法人登記，也可能以協會名義作當事人','民事訴訟法第40條第3項：有代表人或管理人的非法人團體有當事人能力。只立案不代表一律可列或一律不能列，須核對協會是否符合條件，並由有代表權的人證明其身分；這和本案請求是否成立不同。']);
 if(!coop)steps.push(['先核對誰能代表協會','代表人依協會的組織、章程和現任代表權判定。法院要求補代表人資料時，按通知備妥現行章程、改選及代表產生紀錄、登記證明（已登記者）或可證明立案及代表的文件。不因銀行印鑑尚未更換就判定法院的代表權。']);
 steps.push(['出庭或具名簽訴狀','民事訴訟可由有權代表的人依法辦理；如委任訴訟代理人，原則委任律師。非律師須經審判長許可，例如受僱且實際從事法務工作並受委任者可依準則申請，總幹事並不當然適用。第一次為訴訟行為原則提出委任書；依法在法院以言詞委任且記明筆錄，才可以不另提。']);
 if(!coop||/和解|委任|收文件/.test(body)){
  steps.push(['普通委任、再委任、和解分開看','應由有權代表協會的人就本案委任；舊的多用途委託書先核對簽名權、案件、有效範圍及是否終止。訴訟代理人要再選任代理人或簽和解，須有特別委任；現場簽名要看簽的是簽到、收件、訴狀還是和解，效力不同。只陪同協助，與取得代理權不同，民事訴訟的輔佐人也須經法院許可。']);
  if(/領|收文件|簽收|送達|當事人|立案/.test(body))steps.push(['收件不等於簽委任或出庭',mailSteps[0][1]+mailSteps[1][1]]);
 }
 steps.push(['先確認本案期限','請依官方通知向受理法院書記官確認需誰出庭、如何補正及期限；如可能適用強制律師代理，先確認該程序要求。請勿在櫃檯貼全份通知或個資。']);
 return result(coop?'合作社簽起訴狀：先確認代表人和委任':'總幹事出庭、簽委任與簽收，權限不一樣',coop?'合作社不比照一般協會。總幹事不因受聘就能代表合作社簽狀、出庭；應先核對對外代表及本案委任。':'總幹事不能只憑職稱代表協會出庭。先分清楚是在問協會能否當事人、誰代表協會，或是否有本案的訴訟代理權。',steps,[civil,nonLawyer,form, ...(coop?[coopLaw]:[civilCode,postal,service])]);
}
function registryMeeting(q){
 const t=norm(q);
 if(!t||t.length>430||!/(?:協會|社會團體|社團法人)/.test(t)||!/章程|修章/.test(t)||!/委託|會員代理|代理出席|代為出席|找人代理|要人代理|票數|表決/.test(t)||!internalRegistryContext(t))return null;
 if(/(?:合作社|公會|工會|管委會|農會|漁會|公司)|(?:\d+|[零一二三四五六七八九十百]+)(?:人|票)|罷免|解散|既已|已經(?:開完|投完|決議)|不服|無效|訴願/.test(t))return null;
 const leadership=/換人|改選|換屆|補選|理事長改|職員異動/.test(t);
 const memberMeeting=/會員(?:[（(]?代表[）)]?)?大會|社員(?:總|大)會/.test(t)&&!/(?:不是|並非)(?:會員|社員)/.test(t);
 const registered=/(?:法院(?:已)?登記(?:的)?|法院法人(?:登記)?證書|已(?:辦妥|完成)(?:法院)?法人登記)/.test(t)&&!/(?:不確定|尚未|沒有|沒辦|還沒|未經).{0,14}(?:法院|法人登記)|不是.{0,6}(?:在法院登記|法院登記)/.test(t);
 const refs=[
  {title:'人民團體法第25至27、31、42及54條：會議召集、委託與報送',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'},
  {title:'民法第53條：社團章程變更',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=53'},
  {title:'人民團體會務輔導辦法第12條：原會議紀錄與報備',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'},
  civilCode
 ];
 return {direct:true,category:'協會會務｜臨時大會、修章與登記',title:leadership?'修章、換人與法人登記分開':'修章表決與法人變更登記分開',
 summary:(memberMeeting?(leadership?'既然是會員（代表）大會，先把修章和換人分成兩個正式議案。':'既然是會員（代表）大會，先確認修章已列入正式議程及如何計算有效出席。'):'先確認要開的是會員（代表）大會，還是理事會；修章不能由理事會自行決定。')+'縣府核備與法院法人變更登記分開辦。'+(!registered?'請先確認是否已領法院的法人登記證書，這會改變修章門檻與後續登記。':''),
 steps:[
 ['先通知對的人，不要現場才臨時加進去','臨時會員（代表）大會原則由理事長依法召集；理事會認為必要、會員（代表）五分之一以上請求或監事會函請時可召開。一般要在會前15日通知各會員（代表），列明日期、地點及議程，並報請主管機關派員列席。只有符合法定緊急事故且前一日已送達通知，才適用例外；不要把臨時會一律當成可少通知。原通知沒有修章或改選時，先依法重排議程與通知，不要直接現場表決。'],
 ['委託與修章票數分開判斷','會員（代表）大會可依法書面委託其他會員（代表），每人限代理一人；理事會的理事不能代簽出席。已完成法院社團法人登記，若走全體會員大會路線，民法第53條是全體會員過半數出席、出席者四分之三以上同意；全體會員三分之二以上書面同意是另一條路，不能和現場票混加。若只有行政立案，人民團體法第27條的修章門檻是過半數出席、出席人數三分之二以上同意；代表大會、章程另有規定或委託效力有疑問時，應先核對，不能用不確定的分母算票。'],
 [leadership?'先確認要換的是誰，再整理會後文件':'會議紀錄、縣府核備與法院變更',(leadership?'改選理監事、補選缺額、改由理事互選理事長不是同一種程序，要先確認職務、缺額原因、任期、章程與選舉規則。':'')+'會員大會紀錄載明實際日期、出缺席與決議，閉會後30日內報主管機關備查。章程、職員簡歷冊或負責人名冊異動另依人民團體法第54條於30日內報主管機關核備；已完成法院法人登記者，若變更法院登記事項，另向登記法院確認並辦理變更，不用其中一件代替另一件。']
 ],refs};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,registryMeeting};return;}
root.verifiedAssociationCourtRepresentation=route;
root.verifiedRegistryMeeting=registryMeeting;
})(typeof window!=='undefined'?window:globalThis);

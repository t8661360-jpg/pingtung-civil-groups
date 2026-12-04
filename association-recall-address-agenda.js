(function(root){
'use strict';
const groups={title:'人民團體法第14、22、26、27條：除名、罷免、通知及表決',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const elections={title:'人民團體選舉罷免辦法第29至34條：罷免提案、答辯與會議',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'};
const scopes={title:'人民團體會務輔導辦法第8、10條：會址與會議通知',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'};
const proposal=['正式提出罷免案，章程違反可寫入理由','理事、監事執行職務違反法令、章程或大會決議，得依人民團體法第22條由大會通過罷免，但不是寫在一般會務檢討或修章案裡就成立。按選舉罷免辦法第29、30條，就任未滿六個月不得提出；要以書面敘明事由，經原選舉人總數至少三分之一簽署，向團體提出並副知主管機關。'];
const deliberation=['不能臨時加案，跳過簽署和答辯程序','團體查核達法定簽署人數後，依規定送達罷免書影本讓被罷免人答辯。答辯截止後十五日內召開原選舉的會議；罷免一般協會的理事、監事，由會員（代表）大會按程序處理，應出席者過半數出席、出席者三分之二以上同意。把罷免案列為清楚可辨的項目，依適用規定通知，不用一條「違反章程」或臨時報告代替。'];
const mov=['真的搬登記會址：另走會址備查','會址確實搬遷時，依會務輔導辦法第8條，經理事會決議後報原主管機關備查。若章程明載舊地址而必須修改，另走修章議案及其報核程序；不是罷免案的一部分。'];
const venue=['會議通知上的場地，不等於登記會址','只換會議場地而登記會址沒變，不因而辦會址異動。會議通知仍應載正確會議種類、時間、地點、議程。已寄出錯誤場地，不要拿舊通知直接開會表決；先更正並依規定通知應出席人員，再核對需否改期或更正原報送資料。'];
const expulse=['另一位會員是否除名，不能跟罷免同案表決','依人民團體法第14條，會員違反法令、章程或不遵守大會決議，且已危害團體、情節重大，才可提會員（代表）大會除名；查章程及證據，列明議案並給說明機會，另依第27條達出席者三分之二以上同意。理事被罷免不當然失去會員資格，另一位會員也不會因理事被罷免就要除名。'];
const coopLaw={title:'合作社法第42、43、46條：解除職權與大會通知',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const coopRules={title:'合作社選舉罷免辦法：正式罷免的程序',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022'};
function cooperative(t){
 if(t.length>250||!/合作社|社員大會/.test(t)||!/理事|監事/.test(t)||!/章程|違法|失職/.test(t)||!/解除.{0,4}(?:職務|職權)|罷免/.test(t)||!/現場|臨時(?:提|加)|換.{0,9}(?:場地|會議地點)|會議通知/.test(t)||/信用合作社|信合社|聯合社|社員代表大會|不是合作社/.test(t))return null;
 return {direct:true,category:'合作事業｜理監事解除職權',title:'合作社違章失職的處理，不能套一般協會罷免門檻',summary:'不宜到場才加案直接表決。合作社理、監事違反法令或章程或失職時，依合作社法第42條由社員大會以全體社員過半數決議解除職權，不是算現場出席者的一半，也不是一般協會的三分之二。',steps:[
 ['會場換了，仍要處理通知與提議事項','合作社法第46條要求理事會召集大會，於七日前書面列明召集事由、提議事項並通知社員。把要處理的解除案和事由列清，告知正確場地；原通知未列或地點錯誤時，先依規定重新安排並通知，不逕判已作決議有效或無效。'],
 ['主管機關命令解除與社內處理不同','合作社法第43條另有主管機關在必要時得命令解除職權的程序。若實際辦法是正式罷免，另核對合作社選舉罷免辦法的提案、送達及投票程序；不要用一般人民團體的程序取代。']
 ],refs:[coopLaw,coopRules],questionState:{focus:'compound'}};
}

const tradeRecall={title:'商業團體法第66條：理事、監事職務罷免',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=66'};
function planned(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>390)return null;
 const fresh=/^(?:另問|另案|換題|新題|換(?:個|一個)?問題|再換題)/.test(raw);
 const follow=!fresh&&prior?.known&&/^(?:更正|改問同一|補充|那|換句話說|其實)/.test(raw);
 // Remove a rejected intent only when it is an explicit, delimited clause.
 const t=raw.replace(/(?:不是|並非|不問)(?:要)?罷免(?:理事|監事)(?!長)(?=[,;。!?]|而是|是)/g,'').replace(/(?:不是|並非)(?:商業同業公會|普通合作社)(?=[,;。!?]|而是|$)/g,'').replace(/(?:不是|並非|沒有)(?:要)?(?:把(?:他|她|這位理事|這位監事))?(?:退會|除名|開除會籍)(?=[,;。!?]|而是|是)/g,'');
 if(/商業(?:同業)?公會|工業(?:同業)?公會|合作社|工會|農會|漁會|公職|里長|村長|職業公會|除名|解散|修章|會址|場地|提(?:出)?(?:書面)?異議|程序有錯|發現.{0,5}舞弊|重計票|罷免結果宣布|罷免(?:已經|已)?(?:通過|否決)後/.test(t))return null;
 const ordinary=/一般協會|普通協會|一般社會團體/.test(t);
 if(!(ordinary||follow))return null;
 const atMeeting=/(?:現場|當場|當天|臨時).{0,12}(?:提案|動議|表決|投票)|(?:提案|動議).{0,8}(?:直接|當場).{0,5}(?:表決|投票)/.test(t);
 const officer=/理事|監事/.test(t);
 const targeted=/罷免|免職/.test(t)||officer&&(/把.{0,25}(?:理事|監事).{0,8}(?:換下來|撤下來|拉下來|踢掉|撤掉)/.test(t)&&atMeeting||/要幾.{0,3}(?:書面)?(?:連署|簽署).*誰來投票.*(?:當場|現場).{0,8}提案/.test(t)||/連署/.test(t)&&/答辯|再提同一案/.test(t));
 if(!targeted&&!(follow&&/理事會選(?:出|的)?理事長/.test(t)&&/連署|誰開會/.test(t)))return null;
 if(!/連署|簽署|怎麼提|開始提|想提|提出|答辯|被換掉|誰開會|誰來召集/.test(t)&&!atMeeting)return null;
 if(/不是要罷免|沒有要罷免|不打算罷免|(?:已完成|已走完|通過)合法提案和答辯/.test(t))return null;
 const chairByBoard=/(?:理事會|理事們?|現任理事).{0,10}(?:互選|選任|選出來|選出|選的|選)的?理事長|理事長.{0,8}(?:由|是)理事會選/.test(t);
 const chair=chairByBoard||/罷免理事長|理事長.{0,12}(?:想提罷免|罷免)/.test(t);
 if(chair&&!chairByBoard)return null;
 const role=chair?'chair':/(?:理事(?!長)|監事)/.test(t)?'board':follow?prior.role:null;
 if(!role)return null;
 const num=(...rs)=>{for(const r of rs){const x=t.match(r)?.[1];if(x==null)continue;if(/^\d+$/.test(x))return Number(x);const n='零一二三四五六七八九'.indexOf(x);if(n>=0)return n;}return null;};
 const boardCount=num(/理事(?:共有|有|共|是)?([0-9]{1,4}|[一二三四五六七八九])(?:名|人|位|席)/,/(\d{1,4})(?:位|名|人)理事/);
 const total=role==='chair'?boardCount:num(/(\d{1,4})(?:名|位|人)(?:原|有權|合格)?(?:會員|選舉人)/,/(?:應到|應出席|全體(?:會員)?)(?:有|共)?(\d{1,4})(?:名|位|人)/);
 const signed=num(/(\d{1,4})(?:位|名|人)(?:已有|已|已經|都|有)?(?:秘密|書面|有效)?(?:連署|簽署)/,/(?:連署|簽署)(?:已達|已有|有|共)(\d{1,4})(?:名|位|人)/);
 const present=num(/(\d{1,4})(?:個|名|位|人)(?:有效)?(?:出席|到場|實到|到(?=[,;。!?]|要幾票|$))/,/(?:有效出席|實到|出席|到場)(?:有|共|為)?(\d{1,4})(?:位|名|人|個)?/);
 const yes=num(/(\d{1,4})票(?:同意|贊成|贊同)/,/(?:同意|贊成)(?:有|共|為)?(\d{1,4})票/);
 const years=num(/(?:上任|就任|任職|已經做了)(?:已滿|已|滿)?([0-9]{1,3}|[一二三四五六七八九])年/);
 const explicitUnderSix=/(?:就任|上任|任職)未滿(?:六|6)個月/.test(t);
 const months=num(/(?:上任|就任|任職)(?:只有|已滿|已|才)?([0-9]{1,3}|[一二三四五六七八九])個?月/)??(years>0?years*12:null);
 const quota=total>0?Math.ceil(total/3):null, quorum=total>0?Math.floor(total/2)+1:null, tally=present>0?Math.ceil(present*2/3):null;
 const forum=role==='chair'?'原選出理事長的理事會':'原選出理事或監事的會員（代表）大會';
 const signers=role==='chair'?'原選這位理事長的理事':'原選舉人';
 const invalidSig=quota!==null&&signed!==null&&signed<quota;
 const steps=[
  ['先核對任期、簽署資格和人數', (explicitUnderSix?'題述就任未滿六個月，不得提出。':months!==null?(months<6?'題述上任 '+months+' 個月，未滿六個月，不得提出。':'題述上任 '+months+' 個月，已滿六個月。'):'先確認就任已滿六個月。')+'罷免由'+signers+'總數至少三分之一簽署載明理由的書面罷免案，向團體提出並副知主管機關。'+(quota!==null?'若'+(role==='chair'?'原選舉人是':'原選舉人共')+total+' 人，至少 '+quota+' 人簽署。':'')+(invalidSig?'題述 '+signed+' 人不足，不能視為已成案。':'')+'團體要查核資格、真實簽署與依法撤回，不用未核對的紙本直接起動表決。'],
  ['先送達，再保留答辯時間','團體自收件起15日內將符合規定的罷免書影本送達被罷免人；被罷免人從收到影本起有15日書面答辯。答辯截止後15日內依法召開'+forum+'。'],
  ['由原選任會議處理，不用會員大會代替',role==='chair'?'理事長本人是被罷免人，應向主管機關申請指定其他理事、監事召集，不能由被罷免人主持。這裡是理事會選任的理事長，不把會員大會當成這次的罷免會。':'罷免由'+forum+'依法處理。有法定召集人不依規定召集或本人為被罷免人時，向主管機關申請指定其他理事、監事召集。'],
  ['出席和同意票分開算','先達應出席者過半，再達出席者三分之二以上同意。'+(quorum!==null?'若應出席 '+total+' 人，至少 '+quorum+' 人出席。':'')+(tally!==null&&(!total||present<=total)?'若有效出席 '+present+' 人，至少 '+tally+' 票同意。'+(yes!==null&&yes<=present&&(!quorum||present>=quorum)?'題述 '+yes+' 票'+(yes<tally?'不足。':'達票數門檻，但不能補足提案資格。'):''):(role==='chair'&&quorum!==null?'實際到場 '+quorum+' 人時，至少 '+Math.ceil(quorum*2/3)+' 票；全 '+total+' 人到時，至少 '+Math.ceil(total*2/3)+' 票。':''))],
  ['據實留紀錄，個資不整批公開','把提案審查、出缺席、票數及結果據實留存。已依法召集但流會或未達同意票門檻，按規定記否決；同任期、同人、同職務、同理由，不得在否決後重提。若是連署不足未成案，與法定否決分開記。依法向出席者分發應有資料及現場公告，不等於可把所有電話、無關身分資料或完整連署表貼上網。']];
 if(atMeeting)steps.unshift(['不能在大會當天才臨時提案直接投票','即使是適格的會員（代表）大會，仍要先完成正式書面提案、查核簽署、送達及答辯，再依法召集原選任會議。罷免職務不等於讓對方退會或除名。']);
 const answer=explicitUnderSix||months!==null&&months<6?'就任未滿六個月，現在不得提出罷免；不以先連署或先開會跳過法定期間。':invalidSig?'按題述，'+total+' 位原選舉人至少要 '+quota+' 人簽署；'+signed+' 人不足，不能直接視為已成案。':role==='chair'?'這位理事長由理事會選出，就由原選任的理事會處理；他本人被罷免時，須向主管機關申請指定其他理事、監事召集。':'先核對就任時間和原選舉人；書面罷免案須有至少三分之一原選舉人簽署，由原選任的會員（代表）大會表決。';
 return {direct:true,category:'一般協會｜提出罷免與表決',title:'先查簽署，再答辯與表決',summary:answer,steps,refs:[groups,elections,{title:'人民團體選舉罷免辦法第34至38條：召集、結果與撤回',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'},{title:'個人資料保護法第5、20條：目的與必要範圍',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'}],questionState:{focus:'compound'},plannedRecallContext:{known:true,role}};
}
function numeric(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>380||/(?:不是要|並非要|沒有要|不打算)罷免/.test(t)||!/會員|大會/.test(t)||!/罷免.{0,7}(?:理事(?!長)|監事)|(?:解除|解職).{0,8}(?:理事(?!長)|監事)|(?:理事(?!長)|監事).{0,10}(?:罷免|解職)/.test(t))return null;
 const v=t.replace(/(?:不是|而非|並非)(?:一般協會|商業同業公會|理事長)/g,'');
 if(/信用合作社|合作社|職業工會|工業同業公會|除名|改章程|修章|章程表決|場地|會址|停權|有爭議的委託|離席|部份無效|沒確認資格|監事會法定人數/.test(v))return null;
 if(/罷免.{0,3}理事長|理事長.{0,3}被罷免/.test(v)&&!/罷免.{0,8}(?:的)?理事身分|罷免.{0,5}監事/.test(v))return null;
 const trade=/商業同業公會|商業公會/.test(v);
 if(trade&&/一般協會/.test(v)||!trade&&!/一般協會|社會團體/.test(v))return null;
 const n=r=>{const z=v.match(r)?.[1];return z==null?null:Number(z);};
 const total=n(/(?:總共|共有|全體|應到|合格會員(?:代表)?共)(\d{1,5})(?:人|位|名|個)/)??n(/(\d{1,5})(?:人|位|名|個)(?:合格)?會員(?:代表)?/);
 const count=n(/(?:實到|出席|到場|來了|只有|來)(\d{1,5})(?:人|位|名|個|到|出席)/)??n(/(\d{1,5})(?:人|位|名|個)(?:出席|到場|有來)/);
 const yes=n(/(\d{1,5})(?:人|票)(?:同意|贊成|贊同)/)??n(/(?:同意|贊成)(\d{1,5})(?:人|票)/);
 if(![total,count,yes].every(Number.isInteger)||total<1||count<1||count>total||yes>count)return null;
 const required=trade?Math.ceil(total*2/3):Math.floor(total/2)+1;
 const votes=Math.ceil(count*2/3);
 const adequate=count>=required&&yes>=votes;
 return {direct:true,guarded:true,category:trade?'商業同業公會｜理監事罷免':'一般協會｜理監事罷免',title:trade?'商業同業公會罷免理事或監事：出席與同意都要達標':'一般協會罷免理事或監事：大會票數怎麼算',
 summary:'若題述人數與票數均有效，應到'+total+'人，至少'+required+'人出席；實到'+count+'人，'+(count<required?'出席不足，'+yes+'票不能讓本案通過。':'至少'+votes+'票同意；實際'+yes+'票，'+(adequate?'人數與票數達門檻，仍要核對正式程序。':'票數不足，不能當作已罷免。')),
 steps:[
  ['先核對罷免事由、提案及出席',trade?'商業團體法第66條適用於理監事執行職務違背該法或營私舞弊，由會員代表至少十分之一（按題述至少'+Math.ceil(total/10)+'人）提出；全體代表至少三分之二出席，出席至少三分之二同意，並由主管機關依法處理。不是公司改派代表。':'依人民團體法第22、27條，原則由會員（代表）大會依法處理，應有全體會員（代表）過半數出席、出席者三分之二以上同意。另要核對正式罷免案、書面簽署、答辯和投票程序。'],
  ['原紀錄要保留，不用群組補票',adequate?'保留實際提案、出缺席、表決與原始紀錄；按正式程序確認結果、生效與後續報送，不用群組投票替代會議。':'由團體依法保存原提案、出席、表決與會議紀錄。不能用群組補投，不把本次寫成通過、不憑本次票數更改職員名冊或宣布解除。'],
  ['罷免理事與卸任理事長不是先斬後奏','若理事資格確實依法喪失，另核原選任方式、章程、有效日期與職務資格，再處理理事長職務及登錄；在沒有有效結果之前，不自行宣布卸任或變更代表、印鑑。']
 ],refs:trade?[tradeRecall,elections]:[groups,elections,scopes],questionState:{focus:'compound'}};
}
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const coop=cooperative(t);if(coop)return coop;
 if(!t||t.length>250||!/協會|社會團體|人民團體/.test(t)||!/罷免.{0,4}(?:理事|監事)|(?:理事|監事).{0,22}罷免/.test(t)||!/章程|議程|提案|加案/.test(t)||/合作社|信合社|工會|公會|股東|管委會|罷免.{0,4}理事長|理事長.{0,8}罷免/.test(t))return null;
 const otherMember=/(?:另一位|另一個|另一名|另有|另問|另外).{0,7}會員.{0,14}(?:除名|開除)|(?:一般會員|普通會員).{0,8}(?:除名|開除)/.test(t);
 const hasAddress=/舊地址|新地址|會址|登記地址|場地|開會地點/.test(t);
 if(!hasAddress&&!otherMember)return null;
 if(!hasAddress&&otherMember)return {direct:true,category:'人民團體｜理監事罷免與會員除名',title:'理事罷免和另一位會員除名，要分案處理',summary:'一般協會是由會員（代表）大會依法處理，不用先猜是理事會或大會。罷免理事和會員除名是不同案：先完成罷免的書面提案、簽署及答辯，會員除名另按重大事由、章程與議程處理。不要把兩案綁成一票。',steps:[proposal,deliberation,expulse],refs:[groups,elections,scopes],questionState:{focus:'compound'}};
 const same=/(?:會址|登記地址).{0,8}(?:沒變|不變|沒有變|沒搬|未變)|只(?:有|是)?(?:換|改).{0,10}(?:場地|開會地點)/.test(t);
 const moved=!same&&/搬(?:了|遷|到|家)|會址.{0,6}(?:異動|搬|更換)|登記地址.{0,6}(?:異動|搬|要改)/.test(t);
 const base='建議獨立列「理事／監事罷免案」，把違反章程的具體情形寫成理由，不以修章或現場臨時表決取代法定罷免程序。';
 const cases=[{label:'登記會址真的搬了',question:'一般協會登記會址已搬遷，章程也許要改；要提罷免理事案，如何分開辦？'},{label:'會址沒變，只改會議場地',question:'一般協會登記會址沒變，只換大會場地；章程違反和罷免理事案怎麼分開辦？'}];
 return {direct:true,category:'人民團體｜罷免議案與會址／場地',title:'罷免理事與會址異動，分開處理',summary:base+(same?'登記會址沒變，不用因為場地變更辦會址備查，但應更正開會通知。':moved?'會址搬遷須另作決議與備查，開會通知也要有正確場地。':'舊地址可能是真搬家、也可能只是開會地點不同，先分清這兩個情況。'),steps:[proposal,deliberation,...(otherMember?[expulse]:[]),...(same?[]:[mov]),venue],refs:[groups,elections,scopes],questionState:{focus:'compound'},...(!same&&!moved?{choiceHeading:'您指的是哪種地址異動？',choices:otherMember?cases.map(c=>({...c,question:c.question+'另外，另一位會員可能也要除名，怎麼辦？'})):cases}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,numeric,planned};return;}
root.verifiedAssociationRecallAddressAgenda=route;
root.verifiedOfficerRecallVote=numeric;
root.verifiedPlannedAssociationRecall=planned;
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const assoc=n=>law('人民團體法','D0050091',n);
const guide=n=>law('人民團體會務輔導辦法','D0020094',n);
const interpretation={title:'內政部台內團字第1020287241號函：依法召集但出席不足',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256698'};
function veto(t){
 if(!/理事長|會長|監事會召集人|常務監事/.test(t)||!/一人|一個人|單方面|說了算|自己決定|想開才開|拒絕|不肯|不願|不想|擅自/.test(t)||!/開會|開大會|開會員|開理事|開監事|召開|召集|大會.{0,8}(?:不開|要不要開)|理事會.{0,8}不開|監事會.{0,8}不開/.test(t))return null;
 if(/延期|改期|取消通知|流會|未成會|出席不足|選舉|除名|罷免|補助|報表|決算|解散|合併|代理|代為|代替|接手|過世|往生|去世|死亡|辭職|請辭|出缺|聯席|主席|主持|視訊|LINE|line|線上|遠端/.test(t))return null;
 if(/(?:沒有|沒|未)(?:開過|召開過|開|召開|經過|經)理事會|不經(?:過)?理事會/.test(t))return null; // 交叉第31輪：「沒開過理事會，理事長自己決定召開大會」交給 round-fixes
 const assembly=/會員(?:（會員代表）|\(會員代表\)|代表)?大會|代表大會|定期大會|臨時大會|開大會|(?:召集|召開|辦)大會|大會.{0,4}(?:不開|不召集|不召開)/.test(t); // 2026-11-28：「理事長不肯召集大會」已講明是大會
 const directors=/(?:開|召集|召開)理事會|理事會(?:議)?.{0,6}(?:要不要開|不開|該不該開)|理事會不(?:召集|召開)/.test(t);
 const supervisors=/(?:開|召集|召開)監事會|監事會(?:議)?.{0,6}(?:要不要開|不開|該不該開)|監事會不(?:召集|召開)/.test(t);
 if(Number(assembly)+Number(directors)+Number(supervisors)>1)return null;
 const category='人民團體會務｜召集權限';
 const actions=[{label:'聯絡承辦',view:'contact',sub:''}];
 if(assembly)return {direct:true,category,title:'理事長負責召集會員大會，不能一人決定不開',
  summary:'定期會員（代表）大會每年召開一次。理事長是召集人，不是可以單方面取消法定召開義務的人；臨時大會也要看是否有法定事由。',
  steps:[['臨時大會什麼時候應開','依人民團體法第25條，理事會認為必要、會員或會員代表五分之一以上請求，或監事會函請召集時，就應召開。依會務輔導辦法第15條，理事過半數或會員（代表）五分之一以上書面連署，或監事會發函，應以雙掛號通知理事長，取得回執後報主管機關備查。'],['逾期不是自己直接開','理事長收件後30日內未開完臨時大會，主管機關得依第32條指定一名理事召集。定期大會如不能依法召開，也可向主管機關反映並請其依第32條處理。無法定權限的會員不要自行召集；也不能直接套用理事會或監事會不開會的解任規定。']],
  refs:[assoc(25),guide(10),guide(15),assoc(32)],actions};
 if(directors||supervisors){
  const name=directors?'理事會':'監事會',role=directors?'理事長':'監事會召集人',people=directors?'理事':'監事';
  return {direct:true,category,title:name+'不能由一人任意決定不開',
   summary:name+'由'+role+'召集，須遵守法定定期會議和章程規定；收到'+people+'過半數正式連署後，臨時會議須於15日內開完。',
   steps:[['定期與臨時會議','以一般社會團體而言，每六個月至少開一次；其他適用人民團體法一般規定的團體原則為三個月，另有特別規定時從其規定。過半數'+people+'連署以雙掛號通知召集人，取得回執後報主管機關備查。'],['逾期不是自動解任','逾期未依法召開臨時會議等情形，主管機關得指定一名'+people+'召集。無正當理由不召開'+name+'超過二個會次，才依人民團體法第30條由主管機關解除對應職務，另行改選或改推，不是自動解任。']],
   refs:[assoc(29),assoc(30),assoc(32),assoc(43),guide(11),guide(13),guide(14)],actions};
 }
 return {direct:true,category,title:'先確認是哪一種會議，再看召集義務',
  summary:'不能把會員大會、理事會和監事會混作同一種。三者的召集人、請求門檻及期限不同；請先選你說的會議。',
  choiceHeading:'你是問哪一種會議？',choices:[{label:'會員（代表）大會',question:'一般協會的理事長可以自己決定不召開會員大會嗎？'},{label:'理事會',question:'一般協會的理事長可以自己決定不召開理事會嗎？'},{label:'監事會',question:'一般協會的監事會召集人可以自己決定不召開監事會嗎？'}]};
}
function charterBeforeAssembly(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>178||!/協會|人民團體|社會團體/.test(t)||!/會員(?:代表)?大會|定期大會/.test(t)||!/理事長|會長/.test(t)
 ||!/章程.{0,8}(?:明定|規定|載明|寫|要求).{0,15}(?:先|應經|須經|要經).{0,6}理事會.{0,4}(?:決議|通過)|(?:先經|需經|須經|應經)理事會.{0,4}(?:決議|通過).{0,5}(?:依|是)章程/.test(t)
 ||!/沒(?:有|經|開)|未(?:經|開)|不用|不開|跳過|自行|自己|先寄|已開/.test(t)
 ||/合作社|工會|公會|農會|漁會|公司|成立大會|罷免|除名|改選|解散|改章程|財務決算/.test(t))return null;
 return {direct:true,category:'協會會務｜會員大會召集與章程',title:'理事長有召集權，但不能跳過章程要求的先行理事會決議',
  summary:'依題目所述，章程明定須先經理事會決議，理事長不能僅憑召集權自行略過。召集人是誰、是否已完成章程所定程序，是兩件事。',
  steps:[['還沒開：依章程先補齊程序','人民團體法第25條由理事長召集定期或臨時會員大會；第22條要求理事、監事依法律、章程與大會決議執行職務。依現行有效章程先確認理事會決議事項、門檻與紀錄，再由理事長按規定召集。會前審定出席名冊是會務輔導辦法第10條的另一件事，不能代替章程要求的召開決議。'],
  ['已發通知或已經開會：不要直接認定有效或無效','留下章程、通知及會議紀錄，向主管機關確認補正、重行通知或爭議處理。一般大會應依第10條於會前15日通知；若是臨時大會依法由會員書面連署或監事會函請，另有第15條程序，不能用內部規定堵住合法請求。']],
  refs:[assoc(22),assoc(25),guide(10),guide(15),{title:'內政部：理事長執行職務仍應遵守法令與章程',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220131'}],questionState:{focus:'compound'}};
}
function stalledOrdinaryDirectors(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const bare=/^理事會(?:議)?不依規定召開[,，]?(?:怎辦|怎麼辦|怎麼處理)[?。！!]?$/.test(t);
 if(t.length>180||!bare&&!/協會|社會團體/.test(t)||!/理事會/.test(t)
  ||/會員(?:代表)?大會|監事會|理監事聯席|合作社|公會|工會|工業會|商業會|公司|董事|農會|漁會|基金會|公務人員協會|另問|另外|順便|還想問|也想問|補簽|代理|表決票數/.test(t))return null;
 const failed=/流會(?!議)|沒(?:有)?成會|未(?:能)?成會|開不成|出席(?:不足|不夠|沒過半)|出席人數不足|(?:沒有|未達|不到)過半數出席/.test(t)
  &&!/(?:沒有|並未|不是|未曾)(?:發生)?流會/.test(t);
 const missed=/不依規定召開|沒照章程開|理事會.{0,10}(?:一直|長期|好久)(?:都)?(?:沒有|未|沒|不)(?:召集|召開|開)|理事長.{0,12}(?:根本不|根本沒|一直不|一直沒|從未|無故不)(?:通知|召集|召開|開會|開理事會)/.test(t);
 const question=/是否|可以|能不能|會不會|要不要|一定要|怎辦|怎麼辦|怎麼做|怎麼處理|同一回事|一樣嗎|解職嗎|解任嗎/.test(t);
 const repeated=/連續(?:[2-9]|十|[兩二三四五六七八九])(?:個會次|次|場)/.test(t);
 if(!question||(!missed&&!(failed&&(/理事長|召集人/.test(t)&&(repeated||/解職|解任|撤換|解除|不召集/.test(t))||repeated&&/指定|派理事/.test(t)))))return null;
 const comparison=failed&&missed, onlyFailed=failed&&!missed;
 const knownThree=/連續(?:[3-9]|[1-9][0-9]|[三四五六七八九十])(?:個會次|次|場)/.test(t);
 return {direct:true,guarded:true,category:'一般協會｜理事會召集與流會',
  title:comparison?'依法召集卻流會，和理事長不召集是兩件事':onlyFailed?'理事會流會，不會自動解除理事長職務':'理事會未依章程召開，先核對會次與召集程序',
  summary:comparison?'不是同一回事：出席不足是有依法召集但沒成會；無正當理由不召開，才可能適用人民團體法第30條。':onlyFailed?(knownThree?'如果已連續三次以上依法召集都未成會，主管機關得指定一名理事召集；這不是解除理事長職務。':(/(?:兩|二|2)次/.test(t)?'不能單憑兩次流會就解除理事長職務。':'不能單憑流會就解除理事長職務。')+'要區分是否已依法召集。'):(bare?'若是一般協會（社會團體），':'一般社會團體的')+'理事會每六個月至少一次，也要照章程。先把原應召開的會次、日期、通知及未召開原因核對清楚，再向原立案主管機關反映。',
  steps:[
   ['未召開：先依章程與會次查證','人民團體法第30條是無正當理由不召開理事會超過二個會次，由主管機關解除理事長職務、另行改選；不是兩次就自動解職。不是每個會員都能自行召集。'],
   ['已依法召集但流會：保存通知、出席和流會紀錄','出席沒過半數，不能作成決議。依會務輔導辦法第14條，連續三次以上召集仍未成會，或合法請求的臨時理事會未在法定期限內開完，主管機關得依人民團體法第32條指定一名理事召集；兩個原因各自可以成立，不必同時符合。'],
   ['需要臨時理事會時','可由理事過半數正式連署，以雙掛號通知理事長、取得回執後報主管機關備查。理事長收到後15日內須開會完畢。']
  ],
  refs:[assoc(29),assoc(30),assoc(32),assoc(43),guide(13),guide(14),guide(16),interpretation],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function answer(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(/合作社|公會|工會|公司|董事|財團法人|農會|漁會|大廈|業主委員會|理監事聯席|公務人員協會|工業會/.test(t))return null;
 const approval=charterBeforeAssembly(q);if(approval)return approval;
 const refusal=veto(t);
 if(refusal)return refusal;
 if(/會員(?:代表)?大會/.test(t))return null;
 if(!/協會|人民團體|社會團體|本會|理事會|監事會/.test(t))return null;
 if(/理事會|監事會/.test(t)&&/流會|開不成|未成會|不足額|出席不足|不到半數|沒有過半數出席|出席不夠/.test(t)&&/理事長|召集人|常務監事/.test(t)&&/撤換|罷免|解除|免職|不(?:召集|開會)|不為召集|同一回事/.test(t)){
  const spec=/監事會/.test(t)&&!/理事會/.test(t)?'監事':'理事';
  return {direct:true,category:'人民團體會務說明',title:'依法召集但流會，不等於召集人無故不開會',
   summary:'不一定要換人。若已依法令或章程召集，只因出席不足而流會，不能單憑兩次流會就依人民團體法第30條解除職務。',
   steps:[['無故不召開','第30條要件是無正當理由不召開對應的理事會或監事會，且超過二個會次；由主管機關依法解除理事長或監事會召集人職務，不是流會兩次就自動解任。'],
    ['會議仍開不成','依人民團體會務輔導辦法第14條，連續召集三次以上仍未成會，或未在收到合法書面連署後的法定期限內開完臨時會議時，主管機關得依第32條指定一名'+spec+'召集。這是協助成會，不是解除職務。可把通知、簽到和流會紀錄交主管機關判斷。']],
   refs:[assoc(29),assoc(30),assoc(32),guide(13),guide(14),interpretation]};
 }
 const direction=/監事會|監事.{0,4}(?:逾期|不開|未開|不召集|沒開)|常務監事.{0,4}(?:不開|不召集)/.test(t)&&/理事長|會長/.test(t)&&/代(?:為|替)?(?:召集|召開|開會|接手)|由理事長接手|理事長.{0,8}(?:接手|召集監事會|開監事會)|理事長來召集/.test(t);
 // When the actor is the supervisor and the office being deputized is the chair, retain that question's own route.
 if(!direction||/監事.{0,6}(?:代理|代替|代為執行)理事長/.test(t))return null;
 return {direct:true,category:'人民團體會務說明',title:'監事會逾期未開：理事長不能只憑職位直接接手',
  summary:'理事會與監事會分別召集。監事會原則由監事會召集人（常務監事）召集，不是由理事長直接代替；監事會不能依法召開時，主管機關得指定一名監事召集。',
  steps:[['先核對召集程序','監事過半數可以書面連署要求開臨時監事會，以雙掛號通知監事會召集人、取得回執後報主管機關備查。收到連署後15日內應開完；召集人不能親自召集時，按章程所定代理程序辦理，不能只憑理事長身分接管。'],
   ['請主管機關處理','若連續召集三次以上未成會，或未在法定期限內開完臨時監事會，主管機關得依人民團體法第32條及輔導辦法第14條指定一名監事召集。若監事會召集人無正當理由不開超過二個會次，則另依第30條處理解除職務、另行改推；不是理事長自行解任或取代。']],
  refs:[guide(11),guide(13),guide(14),assoc(30),assoc(32)]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={answer,charterBeforeAssembly,stalledOrdinaryDirectors};return;}
root.verifiedStalledOrdinaryDirectors=stalledOrdinaryDirectors;
root.verifiedMeetingConveningAnswer=answer;
root.verifiedCharterBeforeAssembly=charterBeforeAssembly;
})(typeof window!=='undefined'?window:globalThis);

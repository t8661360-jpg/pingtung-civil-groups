(function(root){
'use strict';
const source=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const industrial=source('工業團體法第3、5、25、31、32、57、58條','D0050103');
const industrialRules=source('工業團體法施行細則第29、30條','D0050104');
const association=source('人民團體法第17、54條','D0050091');
const election=source('人民團體選舉罷免辦法第17、27條','D0050093');
const community={title:'衛生福利部：社區發展工作要點',source:'https://www.mohw.gov.tw/cp-190-229-1.html'};
const labels={approved:'理事會已通過辭職',pending:'還沒由理事會通過'};
const tidy=s=>String(s||'').normalize('NFKC').replace(/\s+/g,'');
function route(q,prev){
 const raw=tidy(q);
 if(!raw||raw.length>460||/^(?:換題|新題|換個問題|換一題|另問)/.test(raw))return null;
 const choose=raw.match(/^確認辭職進度:(approved|pending)$/)?.[1];
 const corrected=raw.replace(/(?:不是|並非|而非|不屬於)(?:一般|職業|勞工)?(?:工會|公寓大廈管理委員會|公寓管委會|大樓管委會|管委會)(?=[，,。；;、]|是|$)/g,'');
 const union=corrected.replace(/(?:不是|並非|而非|不屬於)(?:一般)?(?:工業(?:同業)?公會|工業會)(?=[，,。；;、]|是|$)/g,'');
 if(union!==corrected&&/工會/.test(union)&&!/工業會|工業公會|工業同業公會|社區發展協會|合作社/.test(union)&&/理事|監事/.test(union)&&/辭職|請辭|辭任|出缺|遞補|補人/.test(union)){
  return {direct:true,category:'業務分流｜勞工工會',title:'勞工工會理監事出缺：不套協會的補選門檻',summary:'這是勞工工會，先看工會章程及當屆候補名冊，確認是否已出缺、候補是否足夠，以及章程規定的成會人數。不要直接套一般協會的三分之二補選門檻。',steps:[['先查候補，再查是否需要補選','候補實際遞補時只補原任者未滿的任期；遞補後仍不足章程規定的成會人數，再依工會章程及勞動部指引補選缺額。具體程序可洽登記地主管勞工的機關。']],refs:[source('工會法第17、26條','N0020001'),source('工會法施行細則第19條','N0020002'),{title:'勞動部：工會組織運作實務參考手冊',source:'https://www.mol.gov.tw/media/j4vphve1/112-11%E5%B7%A5%E6%9C%83%E7%B5%84%E7%B9%94%E9%81%8B%E4%BD%9C%E5%AF%A6%E5%8B%99%E5%8F%83%E8%80%83%E6%89%8B%E5%86%8A-%E4%BF%AE%E8%A8%82%E7%89%88.pdf#page=41'}],resignationTypeContext:null,questionState:{focus:'cross-board-resignation-type'}};
 }
 const kind=/工業(?:同業)?公會/.test(corrected)?'guild':/工業會/.test(corrected)?'industry':/社區發展協會/.test(corrected)?'community':null;
 const wrong=/工會|管委會|公寓大廈|合作社|商業(?:同業)?公會/.test(corrected);
 const follow=prev&&(!kind||kind===prev.kind)&&(choose||/^(?:那|剛剛|補充|更正|其實|已經|還沒)/.test(raw)&&/准辭|辭職|候補|遞補|補選|出席|票|代|剩|通知|紀錄/.test(raw));
 if(wrong||(!kind&&!follow))return null;
 const k=kind||prev.kind, c=k==='community';
 const resign=/辭職|辭任|請辭|卸任|辭掉|不做了/.test(corrected)&&!/(?:不打算|沒有要|沒有|不想|不會|並非)(?:辭職|辭任|請辭)/.test(corrected);
 if(!follow&&!(resign&&(c?/理事長/.test(corrected)&&/補選|暫代|先代|代理|投票|報縣府/.test(corrected):/理事(?!長)|監事/.test(corrected)&&!/理事長.{0,4}(?:辭職|辭任|請辭)/.test(corrected)&&/候補|遞補|通知|出席|成會/.test(corrected))))return null;
 // Leave full numeric and multiple-board cases with the existing specialist.
 if(!c&&!follow&&/聯席|理事會.{0,18}監事會|監事會.{0,18}理事會|(?:\d|[一二三四五六七八九十兩])(?:名|位|個|席|人).{0,4}(?:理事|監事|到場|同意|出席)/.test(cleanRole(corrected)))return null;
 const old=follow?prev:{};
 const mon=!c&&(/監事(?:臨時)?(?:辭|請辭)|監事會/.test(corrected)||old.mon)&&!/理事會/.test(corrected);
 const body=mon?'監事會':'理事會', role=mon?'監事':'理事';
 const pending=/尚未(?:准辭|通過|表決|同意)|還沒(?:由.{0,4})?(?:表決|通過|同意|決議|准辭)|只(?:是)?口頭|還沒開會|未經.{0,5}(?:同意|通過|決議)/.test(raw);
 const approved=new RegExp(body+'.{0,6}已(?:經)?(?:正式)?(?:准辭|(?:通過|同意).{0,6}(?:辭職|辭任|請辭))').test(raw)||follow&&/已(?:經)?(?:正式)?准辭/.test(raw)&&!/(理事會|監事會)/.test(raw);
 const status=choose||(pending?'pending':approved?'approved':old.status||null);
 if(choose&&!old.kind)return null;
 const answer=(title,summary,steps,refs)=>{
   const a={direct:true,title,summary,category:c?'社區發展協會｜理事長出缺':'工業團體｜辭職與會議',steps,refs,resignationTypeContext:{kind:k,status,mon},questionState:{focus:'cross-board-resignation-type'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
   if(!status){a.choiceHeading='辭職目前到哪一步？';a.choices=Object.entries(labels).map(([key,label])=>({label:mon?label.replace('理事會','監事會'):label,question:'確認辭職進度:'+key}));}
   return a;
 };
 if(c)return answer('社區發展協會理事長出缺：由理事補選，不由理監事合投',
  status==='pending'?'理事長尚未經理事會准辭，先不要當成已出缺或逕行安排補選。':status==='approved'?'理事會已依法准辭而出缺，原則自出缺日起一個月內由理事會補選。':'先確認理事長有沒有書面請辭、理事會有沒有准辭。真正出缺後才起算一個月的補選期限。',[
  ['先確定辭職生效與原任職務','搬家本身不等於辭職已生效。請核對章程及會員資格；就請辭本身，第27條要求書面、理事會決議准辭，並在會員大會報告。'],
  ['理事長由理事方面選，不把監事算進去','有常務理事時，由理事自常務理事中互選；不設常務理事才由理事互選。監事身分不能投理事長補選票。'],
  ['剩下不到六個月，才有法定代理例外','出缺原則一個月內補選。原任期不足六個月，可於出缺日起一個月內依章程，或由常務理事互推一人代理；未設常務理事，由理事互推一人。不是常務理事自動接任。'],
  ['補選後保存紀錄及更新名冊','備妥補選會議紀錄、異動後選任職員簡歷冊或負責人名冊等，向主管機關核對表件。依人民團體法第54條，相關名冊異動三十日內報核備；核對立案及該案應送窗口。']
 ],[community,association,election]);
 const name=k==='guild'?'工業同業公會':'工業會';
 return answer(name+body+'：先確認辭職是否通過，再算正式出席',
  status==='pending'?'尚未由'+body+'通過辭職，不先把該'+role+'當成解任；候補不能先算成有表決權。':status==='approved'?'若'+body+'已合法通過辭職，該'+role+'出缺按順位遞補；尚未完成遞補的候補只能列席，不計表決。':'不能只看有人說要辭職。先確認'+body+'有沒有通過；尚未遞補的候補只能列席，不計作正式出席或表決人。',[
  ['先看出席與同意門檻','由各自的'+body+'處理。依工業團體法第32條，'+role+'過半數出席；一般決議須出席過半同意，'+role+'辭職須出席者三分之二以上同意。該職務依法解任後按第25條由候補依序遞補。沒有確認在任名冊和有效出席數前，不判定能否成會。'],
  ['會前通知不能用會後紀錄替代','先核對原通知的召集人、日期、地點、議程、應收通知名冊及章程。如果已改期、改場所或換了應收通知的人，先按有效規定補送或重發，不逕用舊通知。'],
  ['是否通知一般會員，要分會前和會後',k==='guild'?'理事會的會前通知和大會不是同一件事；不要把全體會員當理事會表決人。施行細則第30條另有會議紀錄七日內分送各會員與報主管機關的規定。':'工業會依工業團體法第58條準用第二章有關條文，但施行細則第30條文字直接列的是工業同業公會；工業會請依適用章程及主管機關指引核對會後是否分送會員與報送，不把兩種程序混在一起。']
 ],[industrial,industrialRules]);
}
function cleanRole(s){return s.replace(/(?:三分之二|過半數)/g,'');}
if(typeof module==='object'&&module.exports)module.exports={route,labels};
else root.verifiedResignationOrganizationType=route;
})(typeof window==='object'?window:globalThis);

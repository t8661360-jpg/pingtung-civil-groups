(function(root){
'use strict';
const src=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const refs=[src('合作社選舉罷免辦法第6至8條','D0050022'),src('合作社法施行細則第13條','D0050113'),src('合作社法第9、11、26、27、30條','D0050112')];
const creditRefs=[src('信用合作社法','G0380058'),src('信用合作社社員代表理事監事經理人應具備資格條件及選聘辦法','G0380069')];
const labels={absent:'主席只是請假或缺席',resign:'已書面辭主席或理事',exit:'另有提出退社或要求退股'};
const normalize=s=>String(s||'').normalize('NFKC').replace(/\s/g,'');
function monitorChair(t,p){
 const prior=p?.chairSide==='monitor';
 const named=/(?:信用)?合作社|信合社/.test(t);
 const follow=prior&&/^(?:更正|補充|其實|那|所以|確認)/.test(t);
 const marker=t.match(/^櫃檯合作社監事主席確認:(absent|resign)$/)?.[1];
 const subject=/監事會主席|監事主席/.test(t)&&!/(?:不是|並非)(?:監事會主席|監事主席)/.test(t);
 const active=/請假|缺席|代理|代投|辭|請辭|出缺|補選|接任|主持|投票/.test(t);
 if(!((named&&subject&&active)||(follow&&active&&!/不是監事會主席|不是合作社|現在問理事會主席/.test(t)&&(!/理事會主席/.test(t)||subject))||(prior&&marker)))return null;
 if(/合作社聯合社|撤銷立案|監事長期失職|撤換全部理監事|理事會主席也辭/.test(t))return null;
 const credit=/(?:信用合作社|信合社)/.test(t)&&!/(?:不是|並非)(?:信用合作社|信合社)/.test(t)||!named&&!!p?.credit;
 const unresolved=/不確定|不清楚|分不清|先選/.test(t)&&/請假|缺席/.test(t)&&/辭|出缺/.test(t);
 const resume=follow&&!marker&&!/已送達|未送達|沒送達|剛寄|已收到|書面|辭|出缺|請假|缺席/.test(t);
 const pending=/只口頭|只有口頭|未送達|沒送達|未寄|尚未收到|還在郵寄/.test(t)||resume&&p.chairStatus==='pending';
 const absent=marker==='absent'||resume&&p.chairStatus==='absent'||(/請假|缺席/.test(t)&&!/提出書面|出缺已成立|辭職已生效|已送達|還在郵寄/.test(t)&&!/不是請假|不是缺席/.test(t));
 const inactive=absent||pending;
 const short=/未滿(?:六|6)個月|剩(?:餘|下)?(?:任期)?[一二兩三四五1-5]個月/.test(t);
 const result=(title,summary,steps,rr=refs)=>({direct:true,category:'合作社會務｜監事會主席與監事席',title,summary,steps,refs:rr,questionState:{focus:'cross-coop-chair-transition'},coopChairTransitionContext:{credit,chairSide:'monitor',chairStatus:unresolved&&!marker?'unknown':pending?'pending':absent?'absent':'resign'}});
 if(unresolved&&!marker)return {...result('先分清是請假，還是監事會主席出缺','請假只涉及當場主持，出缺才會辦補選；只辭主席也不等同辭監事。',[],credit?creditRefs:refs),choiceHeading:'目前是哪一種？',choices:[{label:'本次只是請假或缺席',question:'櫃檯合作社監事主席確認:absent'},{label:'要處理監事會主席辭職',question:'櫃檯合作社監事主席確認:resign'}]};
 if(credit)return result('信用合作社的監事主席：按金融專法分開辦','不套一般合作社「未滿六個月可代理」例外。',[
  ['是否真的出缺',inactive?'先核對是否只是缺席或辭職尚未生效，依信合社章程及監理規範核對當次主持，不能先當人事已換。':'依信合社選聘辦法第44條，監事主席出缺時，由監事二分之一以上連署，向所在地直轄市政府財政局或縣（市）政府報備召開監事會選舉。不是由理事會或理事長任命。'],
  ['監事席位要另查','只處理主席不表示監事席位也同時出缺；涉及監事遞補或交接，按信合社監理規範查實際資格。']
 ],creditRefs);
 const explicitSeatExit=!/(?:不|沒|沒有|未)(?:也|一併|一起|再)?辭監事(?!會主席)/.test(t)&&/(?:也|一併|一起|另|連)辭(?:掉)?監事(?!會主席)|監事席(?:位)?也(?:要|已)?辭/.test(t);
 const steps=[
  ['先看書面寫哪一職、是否送達社址','依合作社選舉罷免辦法第8條，辭職要書面，送達合作社社址才生效；保留送達日期與書面。只辭監事會主席，原監事席沒有因此空出。已生效的辭職，當事人同一任期不得再當選原來辭掉的職務。'],
  ['缺席和正式出缺要分開','只是缺席，依施行細則第13條，由監事互推一人主持當次監事會，不因此換主席。真正出缺後，依選罷辦法第6、7條，自出缺日起一個月內開監事會補選，由監事互選；不是理事長指定，也不用等下次社員大會。'+(short?' 您說的剩不到六個月，如實際剩任確實未滿六個月，可由監事互推一人代理。':' 若出缺時所遺任期未滿六個月，監事得互推一人代理，剛好六個月不適用。')],
  ['候補監事不能先代投','只辭主席時原監事仍可依身分參與監事會；候補沒有正式遞補不得代投。'+(explicitSeatExit?'若書面同時辭監事且生效，才由候補監事依序遞補。':'如果另外依法辭監事、監事席真的出缺，才啟動候補順位。')+' 遞補後監事仍未達章程定額半數，由社員（代表）大會補選。主席與監事席各自交接並於會議報告；有法定登記事項才依合作社法第9條查期限。']
 ];
 return result(pending?'監事會主席辭職未送達：暫不視為出缺':absent?'監事會主席請假：監事互推主持當次會議':'普通合作社監事會主席：由監事會補選，不由理事長指定',inactive?(pending?'書面尚未送達時，不當成主席已出缺。代理主持也不等於補選。':'這次只是缺席，由監事互推主持當次監事會，不會由候補監事先代投。'):'只辭監事會主席不會自動辭監事；若已生效，先排監事會補選，可依法查剩餘任期。',steps);
}
function route(q,p){
 const raw=normalize(q), reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>460||/合作社聯合社|會計師簽證|罷免申請|銀行印鑑|調閱存款/.test(t))return null;
 const rejectedCoop=/(?:不是(?:在問)?|並非|不屬於|不談)(?:一般|普通|信用)?(?:合作社|信合社)/g;
 if(/(?:不是(?:在問)?|並非|不屬於|不談)(?:一般|普通|信用)?(?:合作社|信合社)/.test(t)&&!/(?:合作社|信合社)/.test(t.replace(rejectedCoop,"")))return null;
 const watch=monitorChair(t,p);if(watch)return watch;
 if(p?.chairSide==='monitor')p=null;
 const pick=t.match(/^櫃檯合作社主席確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const named=/合作社|信合社/.test(t);
 const follow=!!(p&&/^(?:更正|補充|其實|那|所以|我分不清|我不確定)/.test(t));
 const chair=/理事長|理事會主席|辭主席|卸主席|主席/.test(t)||(follow&&/誰.{0,4}(?:主持|代理)|只問.{0,8}主持/.test(t));
 const stateSignal=/辭|卸|請假|缺席|出缺|代理|接任|主持|退社|股金|社股/.test(t);
 if(!pick&&/社員大會|社員代表大會|監事會主席/.test(t)&&!/理事長|理事會主席|辭主席|卸主席/.test(t))return null;
 if(!pick&&(!(named||follow)||!chair||!stateSignal))return null;
 const wantsSelect=/分不清|給我選|先用選項|先選/.test(t)&&!/尚不確定.{0,6}是否送達/.test(t);
 const negativeExit=/(?:沒(?:有)?|不|不是)(?:辦|要|打算|想)?(?:退社|退出|領股金)|仍(?:是|為)社員/.test(t);
 const wantsExit=(!negativeExit&&/(?:申請|提出|已辦|辦了|另行|要).{0,6}退社|年末退社/.test(t))||pick==='exit';
 const pending=/還在郵寄|尚未送達|未寄出|沒(?:有)?收到|只有口頭|只是口頭/.test(t);
 const arrived=!pending&&/(?:已|剛|今天|昨日).{0,7}送(?:達)?社址|已.{0,4}送達合作社|合作社.{0,6}已(?:簽收|收受)|已送達/.test(t);
 const seatExit=!/(?:沒有|沒|不|未)(?:有)?(?:一起|一併|另)?辭理事/.test(t)&&/理事(?:也|也一併|也一起|席次也|亦).{0,5}辭|也(?:一併|一起)?辭理事|連理事(?:也)?辭/.test(t);
 const remaining=/未滿(?:六|6)個月|剩(?:餘|下)?(?:任期)?[一二兩三四五1-5]個月|剩餘任期.{0,3}[一二兩三四五1-5]個月/.test(t);
 const credit=/信用合作社|信合社/.test(t)&&!/(?:不是|並非)(?:信用合作社|信合社)/.test(t)||(!named&&!!(p?.credit&&(follow||pick)));
 const absent=pick==='absent'||/只(?:是|有)?.{0,5}(?:請假|因病請假|缺席)|主席.{0,8}(?:請假|缺席)|只問誰能主持/.test(t);
 const mode=wantsSelect?'unknown':pick||(wantsExit?'exit':absent?'absent':'resign');
 const result=(title,summary,steps,refs2=refs)=>({direct:true,category:'合作社會務｜主持、出缺與退社',title,summary,steps,refs:refs2,questionState:{focus:'cross-coop-chair-transition'},coopChairTransitionContext:{credit}});
 const menu=(a)=>({...a,choiceHeading:'請選目前實際發生的事',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯合作社主席確認:'+k}))});
 if(mode==='unknown')return menu(result('合作社主席請假、辭職與退社分開','主持一次會議、正式離開職位以及退出合作社，是三個不同程序。先選已發生哪一件；不用提供姓名、辭職信或社員資料。',[],credit?creditRefs:refs));
 if(credit)return result('信用合作社：先按金融專法和章程確認','不要套一般合作社的六個月代理例外。'+(absent?'只是因病請假或缺席，並非主席出缺；先確認是哪一場會議，按信合社章程及適用的會議規範核對當次主席。':'如果是正式出缺，依信用合作社選聘辦法，由理事二分之一以上連署，向所在地直轄市政府財政局或縣（市）政府報備召開理事會選舉。'),[['實際要核對的資料','可先向信合社或所在地金融監理窗口確認章程與會議規則；若另問退社與股金，應依信用合作社法，與主席代理分開。']],creditRefs);
 const title=mode==='absent'?'主席只是缺席：理事互推主持，不是出缺':mode==='exit'?'退社與辭主席分開，各有生效日':'合作社主席辭職：先查送達，退股另辦';
 const summary=mode==='absent'?'這次普通合作社理事會，由理事互推一人主持。監事或副主席不會因為職稱就當然接替。':pending?'還在郵寄、未送達或只是口頭，就不要先當作主席已出缺；另有退社申請，也不等於職務辭職已送達。':arrived?'書面送達社址，所寫明的辭職才生效。只辭主席不會自動辭理事、退出合作社或領回股金。':'先查書面辭職的職務和送達日；辭主席不是退社，不能只憑辭職要求立即退股。';
 const steps=[
  ['一次缺席不等於出缺','依合作社法施行細則第13條，理事會主席缺席時，由理事互推一人主持該場理事會。主持該場不會自動取得對外簽約或用印授權。'],
  ...(mode==='absent'?[]:[['送達、出缺及補選','依合作社選舉罷免辦法第7、8條，書面辭職送達合作社社址時生效；主席出缺日起一個月內由理事會補選。所遺任期未滿六個月，得由理事互推一人代理；剛好六個月不適用。'+(remaining?' 若確是您說的不足六個月，仍要等出缺成立後，由理事互推，不是自動接替。':'')],['理事席次、交接與登記','只辭主席不造成理事缺額。'+(seatExit?'書面另辭理事且已生效時，':'如書面另辭理事並生效，')+'候補理事依次遞補，遞補後理事仍未達章程名額半數，應由社員（代表）大會補選。交接與異動應於會議報告；涉及合作社法第9條的應登記事項，向主管機關確認一個月內的變更登記。']]),
  ['社員退社、股金及期限分開','只辭職務不啟動退社退款。若確有退社，依合作社法第27條通常在營業年度終了時退社，應於三個月前提出請求書，另有法定例外。第30條依章程請求退還全部或一部，按營業年度終了時的財產計算，不保證立即領回或照原額退。']
 ];
 return result(title,summary,steps);
}
function oralChairProcedure(q){
 const t=normalize(q);
 if(!t||t.length>330||!/合作社/.test(t)||/信用合作社|信合社|聯合社|協會|公會|兩場|一場.{0,30}另一場/.test(t))return null;
 const present=t.match(/(?:到場|出席|實到)(\d+)人/)?.[1];
 const rule=src('合作社法施行細則第12、13條','D0050113');
 const ans=(title,summary,steps)=>({direct:true,category:'普通合作社｜會議主持與召集',title,summary,steps,refs:[rule],questionState:{focus:'cross-coop-chair-oral-procedure'}});
 if(/社員(?:代表)?大會/.test(t)&&!/不是(?:正常|臨時)?社員(?:代表)?大會/.test(t)&&/主席.{0,8}(?:沒來|沒到|缺席|請假)/.test(t)&&/推不出|無法產生|互推不成/.test(t)){
  const n=Number(present);
  const yes=[...t.matchAll(/(\d+)(?:位|人|個|票)(?:同意|贊成|呢)/g)].map(m=>Number(m[1])).filter(y=>y<=n);
  const min=Math.floor(n/2)+1;
  const calc=n>0?'如果當時有效出席'+n+'人，至少要'+min+'人同意。'+yes.map(y=>y+'人'+(y>=min?'達到':'未達')+'門檻。').join(''):'需要出席人數過半同意，不是半數剛好。';
  return ans('社員大會的主席怎麼產生',calc,[['依序產生當次主席','由理事會主席主持；這位主席缺席時由理事互推一人，理事確實推不出人才由出席者過半同意臨時公推。須先確認該場已合法成會。這不是宣布主席辭職或重新選任。']]);
 }
 const side=/監事會主席/.test(t)&&!/理事會主席/.test(t)?'監事':/理事會主席/.test(t)&&!/監事會主席/.test(t)?'理事':null;
 if(side&&/書面.{0,4}連署|連署.{0,7}書面/.test(t)&&/(?:15|十五)天|(?:15|十五)日/.test(t)&&/沒開完|未開完|未.{0,5}開.{0,5}完畢|還沒開/.test(t)&&!/社員(?:代表)?大會/.test(t)){
  const n=Number(t.match(/(?:理事|監事)(?:共|合計)(\d+)(?:位|人)/)?.[1]);
  const y=Number(t.match(/(\d+)(?:位|人|名)(?:已|有)?(?:書面|連署)/)?.[1]);
  const min=Math.floor(n/2)+1;
  const count=n>0&&y>0&&y<=n?('全體'+side+n+'人，至少'+min+'人。'+y+'人'+(y>=min?'達到':'未達')+'過半。'):'先核對是否確有過半數'+side+'書面連署。';
  return ans(side+'會主席逾期未開完：過半數可共同召集',count+'符合法定書面送達且逾15日未開完者，由過半數'+side+'共同署名召集，並互推一人為主席。',[['原連署及副知','原書面連署應敘明理由，以雙掛號寄合作社社址並取得掛號回執後報主管機關備查。改由過半數共同召集時，亦應將開會通知副知主管機關備查。不是套用一般協會由主管機關指定召集人的程序。']]);
 }
 if(/理事會/.test(t)&&/理事長|理事會主席/.test(t)&&!/社員(?:代表)?大會|監事會|出缺已成立/.test(t)&&/不是辭(?:職|主席)|沒有辭(?:職|主席)|沒辭(?:職|主席)/.test(t)&&/缺席|沒到|沒來|請假/.test(t)&&/主持/.test(t)){
  return ans('理事會主席單次缺席，不是辭職','由理事互推一人主持當次理事會。經理不能只憑經理職稱自行主持。',[['只處理當次會議','普通合作社理事會主席缺席，依施行細則第13條由理事互推。單次缺席不表示出缺，不啟動補選，也不因此移轉對外授權。']]);
 }
 return null;
}
if(typeof module==='object'&&module.exports)module.exports={route,oralChairProcedure};
else {root.verifiedCooperativeChairTransition=route;root.verifiedCooperativeOralChairProcedure=oralChairProcedure;}
})(typeof window==='object'?window:globalThis);

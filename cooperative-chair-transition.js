(function(root){
'use strict';
const src=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const refs=[src('合作社選舉罷免辦法第6至8條','D0050022'),src('合作社法施行細則第13條','D0050113'),src('合作社法第9、11、26、27、30條','D0050112')];
const creditRefs=[src('信用合作社法','G0380058'),src('信用合作社社員代表理事監事經理人應具備資格條件及選聘辦法','G0380069')];
const labels={absent:'主席只是請假或缺席',resign:'已書面辭主席或理事',exit:'另有提出退社或要求退股'};
const normalize=s=>String(s||'').normalize('NFKC').replace(/\s/g,'');
function route(q,p){
 const raw=normalize(q), reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>460||/合作社聯合社|會計師簽證|罷免申請|銀行印鑑|調閱存款/.test(t))return null;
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
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCooperativeChairTransition=route;
})(typeof window==='object'?window:globalThis);

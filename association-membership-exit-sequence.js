(function(root){
 "use strict";
 const scope=/一般協會|普通協會|社會團體|社團法人|協會/;
 const other=/合作社|信合社|商業同業公會|工業會|職業公會|工會|農會|漁會|社區發展協會/;
 const deny=/(?:並非|不是|不屬於|不問|不是在問)(?:一般|普通|商業同業|職業|信用)?(?:合作社|信合社|商業同業公會|公會|工業會|工會|農會|漁會|社區發展協會)/g;
 const own=/退會|(?:申請|要求|想要|打算)退出|退出(?:協會|團體)|不想繼續參加|自行退出|不想當會員/;
 const removal=/除名|開除(?:我|會員)|取消會員資格/;
 const death=/已過世|過世|往生|身故|會員死亡/;
 const asset=/欠.{0,8}會費|欠款|會費|退費|退還/;
 const electorate=/理事|監事|投票|表決|委託|名冊|通知|出席/;
 const rule=/章程|書面|多久|期限|生效|日期|時候|時間|天|還要不要|怎麼|當作|算是/;
 const alone=/(?:理事長|會長).{0,14}(?:說我已|自己|一人|一個人|直接|單獨|自己決定|要把人)|(?:自己|一人|一個人|直接|單獨).{0,7}決定/;
 const stepsBasic=[
  ['先看退會手續與何時生效','人民團體法第15條把聲明退會列為出會事由。請依章程提出（若規定書面就用書面），保留送達證明，向協會確認收件、適用程序與生效日期；不要把沒繳會費或沒參加當成已辦退會。沒有全國一個固定天數能套用。通訊軟體留言算不算聲明，要核對身分、內容、送達及章程是否接受該方式；不要把未確認的留言當成已退會。'],
  ['欠費與退款另處理','退會不會讓已發生而依法或依章程應繳的費用自動免除，也不保證要補繳才能提出退會。已繳費能不能退，要看依財務處理辦法第14條由理事會訂定、經會員大會通過的退費原則，不自動退還。'],
  ['核對通知、名冊及名單','先核實會員資格是否已終止、何時生效，再依當次開會的經審定名冊確認通知、表決和委託資格；不能單憑有人提議除名、說要退或欠費就刪名與略過通知。不因為有委託就延長已喪失的會員資格。']
 ];
 const rules=[
  ['理事長或理事會不能自己除名','法定除名與自行退會是兩回事。重大違反法令、章程或不遵守大會決議致危害團體，才可能由會員（代表）大會依法決議除名。大會須有應出席會員（代表）過半數出席；除名須有出席人數三分之二以上同意。'],
  ['先查書面資料並反映','請向協會索取相關通知、決議、所依章程及處理理由，保留您提出意見的紀錄；陳述、送達與爭議處理的具體做法要核對章程及個案，不臆定期限。有疑義可請主管機關查核，或就權益尋求法律協助。']
 ];
 const offices=['理事身分和大會委託另外確認','如果確已喪失會員（代表）資格，人民團體法第23條的理事或監事解任、候補遞補程序要另辦。尚未確認時，不要把大會委託或理事會席次當作互相替代。'];
 const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 const refs=[ref('人民團體法第14條：除名原因與大會決議','D0050091',14),ref('人民團體法第15條：出會原因','D0050091',15),ref('人民團體法第23條：理監事解任及遞補','D0050091',23),ref('人民團體法第27條：大會決議門檻','D0050091',27),ref('社會團體財務處理辦法第11條：預算與大會','D0050097',11),ref('社會團體財務處理辦法第14條：會費及退費原則','D0050097',14)];
 function route(question,prior){
  const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  if(!q||q.length>390||/^(?:新題|新問題|換一題|換題|另問)/.test(q)||other.test(q.replace(deny,'')))return null;
  const ordinary=scope.test(q.replace(/(?:不是|並非|不屬於)(?:一般|普通)?(?:協會|社會團體|社團法人)/g,''))||!other.test(q)&&!scope.test(q)&&!!prior;
  if(!ordinary)return null;
  const pickDeath=!!prior&&/^(?:更正|補充|其實|不是).{0,22}(?:過世|往生|身故|死亡)/.test(q)&&death.test(q);
  const voluntary=own.test(q)&&!/(?:不是|沒有|沒|並非)(?:要|打算|想|提出|申請|辦)?退會|(?:不是|並非)欠費要退會/.test(q);
  const forced=removal.test(q)&&(!voluntary||/也|還|有人提議|或|加上/.test(q));
  const joins=(asset.test(q)&&rule.test(q))||(electorate.test(q)&&rule.test(q))||(forced&&alone.test(q));
  if(!pickDeath&&!joins)return null;
  if(!pickDeath&&!voluntary&&!forced)return null;
  const mode=pickDeath?'death':voluntary?'voluntary':'forced';
  const title=mode==='death'?'會員已過世：依出會處理，不是退會或除名':mode==='forced'?'理事長不能自行除名，應核對會員大會決議':'可以聲明退會；欠費、除名與理事職務分開處理';
  const summary=mode==='death'?'會員過世是法定出會事由，不必請家屬補寫退會書，也不需要以除名替代。先核對事實與變動日期，再更新名冊；先前的委託不能讓已不存在的會員資格繼續。':mode==='forced'?'理事長一個人不能決定除名。先確認是否真的有會員（代表）大會依法表決；會員有爭議可請協會提供理由、決議與依據，不要只看理事長口頭說法。':'可以依章程提出退會。欠下的會費要另核對，不會因申請退會就自動免除，欠費也不等於被除名。請先確認退會生效日，再處理名冊、委託及理事席次。';
  const steps=mode==='death'?[stepsBasic[1],offices]:mode==='forced'?[...rules,stepsBasic[2],...(electorate.test(q)?[offices]:[])]:[...stepsBasic,...(forced?rules:[]),...(electorate.test(q)?[offices]:[])];
  if(/預算/.test(q))steps.push(['預算表決的程序不因這一案改變','年度收支預算由理事會編造、提會員（代表）大會通過再報備。是否可表決、委託及出席分母先依當次合法名冊核對。']);
  return {direct:true,questionState:{focus:'cross-association-membership-exit'},category:'社會團體會籍｜退會、欠費及除名',title,summary,steps,refs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],associationExitSequenceContext:{mode}};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationMembershipExitSequence=route;
})(typeof window==='object'?window:globalThis);

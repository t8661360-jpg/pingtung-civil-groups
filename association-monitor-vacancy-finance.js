(function(root){
 "use strict";
 const scope=/協會|社會團體|社團法人|人民團體/;
 const different=/合作社|信合社|公會|工會|工業會|農會|漁會|基金會|社區發展協會/;
 const finance=/財務|決算|財報|會計|查帳|查核|報表|核章|簽證/;
 const vacant=/(?:監事(?:會)?(?:已經|已|確定)?(?:都|全部|全數|全體|全員|通通|均)(?:已經|已|確定|正式)?(?:辭職|請辭|解任|出缺|沒人|無人|空缺|收辭呈)|(?:所有|全體|全部)監事.{0,12}(?:辭職|請辭|解任|出缺)|(?:全數|全體).{0,4}出缺|監事會無人|監事會沒有(?:任何)?監事)/;
 const mereAbsence=/(?:只是|只是本次|只是兩人|只是三人|這次|今天|本次).{0,10}(?:請假|未到|暫離)|(?:監事)?(?:沒有|未|還沒)(?:辭職|請辭|解任)|(?:不是|沒有|未|並未)(?:出缺|辭職)/;
 const replaceable=/候補.{0,6}(?:還有|有|在|剩|兩名|一名|一位|2人|1人)|尚有候補|仍有候補/;
 const zero=/沒有候補|候補(?:也|都)?沒了|候補.{0,5}(?:無人|用完|不存在)|無候補|沒有順序可遞補/;
 const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 const refs=[ref('社會團體財務處理辦法第22條：監事會查核','D0050097',22),ref('社會團體財務處理辦法第11條：年度會計報告及大會流程','D0050097',11),ref('人民團體選舉罷免辦法第17條：遞補與補選','D0050093',17),ref('人民團體法第29條：理事會與監事會成會','D0050091',29),ref('人民團體會務輔導辦法第9條：監事辭職決議','D0020094',9)];
 function route(question,prior){
  const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  if(!q||q.length>330||/^(?:新題|換題|換一題|其他問題|另外一題)/.test(q))return null;
  const t=q.replace(/(?:不是|並非|不談)(?:合作社|信合社|工會|公會|工業會|農會|漁會|基金會|社區發展協會)/g,'');
  if(different.test(t))return null;
  const direct=scope.test(q)&&vacant.test(q)&&finance.test(q);
  const follow=!!prior&&/^(?:更正|補充|不是|如果|那|其實)/.test(q)&&/監事|候補|核章|財報|決算|查核/.test(q)&&
    (vacant.test(q)||mereAbsence.test(q)||replaceable.test(q)||zero.test(q)||/理事.{0,6}代|會計師.{0,6}簽/.test(q));
  if(!direct&&!follow)return null;
  const abs=mereAbsence.test(q)&&!/(?:不是|非|並非)(?:只是)?請假/.test(q);
  const status=abs?'absent':direct||vacant.test(q)?'vacancy':prior?.status||'vacancy';
  const candidates=zero.test(q)?'none':replaceable.test(q)?'some':direct?'unknown':prior?.candidates||'unknown';
  const steps=[
    ['編報表與法定查核分開','理事會可整理憑證及編造決算、會計報告。依法由監事會辦理的財務查核，不能以理事會的審查、理事代簽或會計師簽證冒充；可以另做核帳或專業查驗，但不能當成已有監事會的正式查核或決議。'],
    ['先確認監事狀態及恢復能開會的人數',status==='absent'?'只是請假或當次不能到場，不等於席位已出缺；先核對監事會的合法召集和出席人數，必要時依規則另期召開，不能讓理事代監事表決。':'先核對是否確實無在任監事、各席辭職是否已依法生效，不能只憑收到辭呈認定已全數出缺。確定出缺，先由合資格候補依序遞補，遞補後未達章程名額三分之二就要補選足額。'+(candidates==='none'?'如果沒有候補，請依章程及選罷程序安排補選，不由理事自行指派監事。':candidates==='some'?'僅有部分候補並不代表已恢復監事會，仍要核對名額及合法成會人數。':'請先核對正式候補名單與剩餘任期。')],
    ['期限將到，先向原主管機關確認','把辭職或請假狀態、候補、預定補選或開會日期和已編資料整理清楚，儘早向原主管機關確認本案文件及時程。年度報告依法辦理；若屬大會未能如期召開，第11條的先行程序仍須符合監事會或聯席會議的合法決議要求，不能把未作的程序寫成已完成，也不自行認定可延後報送。']
  ];
  const summary=status==='absent'?'只是請假，不用按監事出缺辦遞補。財務查核仍由合法召集並達成會人數的監事會辦理；本次人數不足，就不能由理事代簽。':'理事會可先把決算編好，但不能代監事會完成法定財務查核。沒有查到規定讓理事或會計師在監事全數出缺時接替這項職責。先核對候補並依法補選；期限將到，先向原主管機關確認本案如何補正及報送。';
  return {direct:true,questionState:{focus:'cross-association-monitor-vacancy-finance'},category:'協會財務｜監事查核與缺額',title:status==='absent'?'監事只是請假，要查當次能否成會，不辦補選':'監事全數出缺：先編報表，不能代做監事會查核',summary,steps,refs,associationMonitorVacancyFinanceContext:{status,candidates},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationMonitorVacancyFinance=route;
})(typeof window==='object'?window:globalThis);

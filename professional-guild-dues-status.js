(function(root){
 "use strict";
 const profession=/職業(?:同業)?公會|專業(?:人員)?公會|(?:中醫師|牙醫師|醫師|藥師|藥劑生|護理師(?:暨|及|與)?護士|護理人員|護理師|護士|社工師|社會工作師|物理治療師|職能治療師|獸醫師|建築師|會計師|律師|地政士|消防設備師|植物診療師)公會/;
 const other=/職業工會|工會|商業(?:同業)?公會|商業會|工業(?:同業)?公會|工業會|協會|合作社|信用合作社|農會|漁會/;
 const deny=/(?:不是|並非|不屬於|不是指|不是問)(?:一般(?:的)?|縣市(?:級)?|商業同業)?(?:職業工會|工會|商業(?:同業)?公會|商業會|工業(?:同業)?公會|工業會|協會|合作社|信用合作社|農會|漁會)/g;
 const issue=/欠費|欠.{0,6}會費|補繳|會費.{0,7}(?:欠|補繳|繳清|沒繳)|停權|復權|恢復權利|被限制.{0,8}權利/;
 const rights=/停權|復權|查名冊|退出|退會|投票|表決|出席|候選|參選|當選|選舉|委託|受託|資格|處分|恢復|改選|理監事/;
 const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 const choices=[['醫師公會','doctor'],['護理人員公會','nursing'],['其他職業公會','other']];
 function route(question,previous){
  const raw=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  const reset=/^(?:新題|換題|換一題|換個問題|另外一題)[，。:：,、;；]*/;
  if(reset.test(raw))previous=null;
  const q=raw.replace(reset,'');
  if(!q||q.length>400)return null;
  const cleaned=q.replace(deny,'').replace(/(?:不是|並非)(?:職業(?:同業)?公會|專業(?:人員)?公會|醫師公會|藥師公會|護理人員公會|護理師公會|護士公會)/g,'');
  if(other.test(cleaned))return null;
  const pick=q.match(/^櫃檯確認專業公會會籍:(doctor|nursing|other)$/)?.[1];
  if(pick&&!previous)return null;
  /* 交叉 2026-11-30 第17輪：理監事開會缺席問能不能停權，不是欠費停權（交給人民團體法第31條規則） */
  if(!previous&&/(理事|監事)/.test(q)&&/(缺席|沒來|沒到|不來|不出席|請假)/.test(q)&&!/(欠|會費|補繳)/.test(q))return null;
  const direct=profession.test(cleaned)&&issue.test(q)&&rights.test(q);
  const follow=!!previous&&!direct&&/^(?:更正|補充|那|如果|其實|我們是|我問的是|是)/.test(q)&&(issue.test(q)||profession.test(cleaned))&&!/章程修改|遷址|搬家/.test(q);
  if(!direct&&!pick&&!follow)return null;
  const med=/(?<!中)(?<!牙)醫師公會/.test(cleaned);
  const nursing=/(?:護理師(?:(?:暨|及|與)?護士)?|護理人員|護士)公會/.test(cleaned);
  const named=/中醫師|牙醫師|藥師公會|護理師公會|社工師公會|社會工作師公會|職能治療師公會|物理治療師公會|獸醫師公會|建築師公會|會計師公會|律師公會|地政士公會|消防設備師公會|植物診療師公會/.test(cleaned);
  const kind=pick||(med?'doctor':nursing?'nursing':named?'other':direct?'unknown':previous?.kind||'unknown');
  const title=kind==='doctor'?'醫師公會停權：查醫師法、章程與正式處分':kind==='nursing'?'護理人員公會停權：查護理人員法、章程與正式處分':'職業公會停權：不套商業公會的欠費期間';
  const steps=[
   ['先確認真的是停權，不只是欠費或被提醒','請核對適用的職業專法、現行公會章程、繳費或催繳紀錄、正式處分的機關、原因、生效日、期間及限制哪些權利；只聽說欠費，不等於已合法停權。'+(kind==='doctor'?' 醫師法第41條規定，會員若違反法令或章程，公會依法可作處分；仍須核對章程、適用的理事會、監事會或會員（代表）大會決議與個案處分內容。':kind==='nursing'?' 護理人員法第55條規定，會員違反法令或章程時，公會依法可作處分；仍須核對章程、適用的理事會、監事會或會員（代表）大會決議與個案處分內容。':' 其他職業公會須先知道實際專業種類，不能用醫師或商業公會規則代答。若還沒說是哪一種，補充類型即可，不用提交姓名或處分函。')],
   ['會議、候選及委託都看當次資格','出席、表決、參選、委託別人或受委託、列在名冊等，是不同權限。先按正式處分與名冊各自核對；不要認定停一項就全部不能，也不要用委託規避經核實的限制。會籍退出與職業執業資格不是同一件事。'],
   ['補繳不表示當場就恢復','保留收據及繳費期間，請公會會務確認有無欠費、核對處分有無撤銷或復權、何時生效，並確認這一場會議的資格；沒有查實前，不承諾立刻可以投票、候選或退出後繼續執業。']
  ];
  const refs=[ref('人民團體法第1條：其他法律有特別規定時依其規定','D0050091',1),...(kind==='doctor'?[ref('醫師法第41條：公會會員處分','L0020001',41)]:kind==='nursing'?[ref('護理人員法第55條：公會會員處分','L0020166',55)]:[]),ref('商業團體法第64條：僅供對照商業團體規則','D0050100',64)];
  const summary=kind==='doctor'?'醫師公會不是商業同業公會。不直接把商業公會欠費的 3、6、9 個月套到醫師公會；先核對章程及正式處分，再逐項確認當次出席、投票、候選及恢復資格。':
   kind==='nursing'?'護理人員公會包含民眾俗稱的護士公會，不直接用商業公會欠費的 3、6、9 個月規則。先分是催繳還是已依法停止哪些權利，再依章程及當次名冊確認出席和投票；補繳不是當場復權的保證。':
   '不能把商業同業公會欠費的 3、6、9 個月規則直接套用到職業公會。先核對這個職業的專法、公會章程及實際處分，才知道影響哪些權利；補繳也不一定當場復權。';
  return {direct:true,questionState:{focus:'cross-professional-guild-dues'},category:'職業公會｜停權、會籍與選務',title,summary,steps,refs,
   ...(kind==='unknown'?{choiceHeading:'您的是哪一種職業公會？',choices:choices.map(([label,x])=>({label,question:'櫃檯確認專業公會會籍:'+x}))}:{}),
   professionalGuildDuesContext:{kind},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedProfessionalGuildDuesStatus=route;
})(typeof window==='object'?window:globalThis);

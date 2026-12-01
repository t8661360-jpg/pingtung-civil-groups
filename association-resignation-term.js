(function(root){
'use strict';
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const election=(n)=>ref('人民團體選舉罷免辦法第'+n+'條','D0050093',n);
const guidance=(n)=>ref('人民團體會務輔導辦法第'+n+'條','D0020094',n);
const act=(n)=>ref('人民團體法第'+n+'條','D0050091',n);
const n={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
const num=s=>n[s]??Number(s);
function route(q,last){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:另案|另問|換題|新題|換一題|換個問題)/.test(raw);
 const follow=!reset&&last?.kind&&/^(?:更正|再更正|補充|改一下|重講|其實|那|如果)/.test(raw);
 const corrected=raw.replace(/(?:不是|並非)(?:只有|只|僅有)?理事長(?:一人)?(?:辭職|請辭|辭|不做)[，,；;](?:而是|是)?/g,'').replace(/說不做了|不幹了|說不做/g,'口頭請辭');
 const t=corrected.replace(/(?:不是|並非)(?:一般|普通)?(?:合作社|商業同業公會|工業同業公會)(?=[，,。；;、]|而|也|$)/g,'');
 if(!t||t.length>600||/合作社|公會|工會|基金會|農會|漁會|管委會|公司/.test(t))return null;
 const assoc=/協會|社會團體|人民團體|社團法人/.test(t)||follow;
 const one=/(?:只有|僅有|只是|僅|兩位|二位|兩個|二個|幾位|部分).{0,8}理事(?!長).{0,15}(?:請辭|准辭|離任|辭職|出缺)|(?:部分|幾位|一位|兩位|二位|一個|兩個|二個|\d+位)(?:理事|監事)(?!長)/.test(t);
 const all=/總辭|集體辭|(?:全體|全數|全部|所有|通通|全都).{0,18}(?:辭|離任|不幹|不上任)|(?:理監事|理事.{0,4}監事).{0,12}(?:全數|全部|都).{0,10}(?:辭|已離任|不幹)/.test(t);
 const absent=/(?:不是|並非|還沒|還未|尚未|未曾|沒有|未經|沒收到|未收到|沒正式).{0,8}(?:限期整理)|(?:限期整理).{0,5}(?:還沒|未|尚未)(?:正式|下來|核發|處分|通知)/.test(t);
 const formal=!absent&&/(?:已經|業經|已|現正|正在).{0,7}限期整理|(?:縣府|主管機關).{0,6}(?:作成|決定|發函).{0,6}限期整理|收(?:了|到).{0,8}限期整理.{0,4}(?:處分|公文)|限期整理.{0,5}公文已到/.test(t);
 const term=/補選|下一屆|下屆|下一任|新一屆|新屆|重新改選|整屆|整批|原任期|這一屆|同一屆|同屆|重算任期|還有候補|召集|交接/.test(t);
 const slots=/(?:沒|未|無).{0,4}(?:人可遞補|候補)|候補.{0,10}(?:放棄|用完|用盡|沒人)/.test(t);
 const clearTotal=/全數離任|全(?:體|部).{0,12}(?:已(?:經)?|依法|合法).{0,6}(?:離任|出缺|准辭)|(?:已合法|依法都)離任/.test(t);
 const generalExact=/^(?:我們(?:是)?(?:一般)?協會)?理事[、,，和與]?監事總辭/.test(t)&&term;
 if(!(assoc||generalExact)||!(formal&&term||absent&&slots&&(all||clearTotal||follow)||all&&term&&(/辭|離任/.test(t))||one&&term&&/辭|離任|出缺|遞補/.test(t)||follow&&/辭呈|准辭|出缺|遞補|補選|改選|整理/.test(t)))return null;
 if(!formal&&/罷免(?:案|程序)|延後改選|專設.*公會|任期(?:已|已經)屆滿/.test(t))return null;
 const pending=/未(?:曾)?決議|尚未.{0,4}(?:決議|准辭|通過)|還沒.{0,5}(?:決議|准辭|通過|開會)|只(?:把|有|是)?(?:交|遞|送).{0,6}辭呈|僅口頭/.test(t);
 const m=t.match(/(?:章程.{0,3})?(\d{1,2}|[一二兩三四五六七八九十])席.{0,16}遞補後.{0,6}(\d{1,2}|[一二兩三四五六七八九十])(?:人|位|席)/);
 const held=m&&num(m[2]),total=m&&num(m[1]);
 const steps=[];
 let title,summary,kind;
 if(formal){
  kind='formal';title='正式限期整理後依法選出，才是新一屆';
  summary='依主管機關正式限期整理的程序，由整理小組依法召開會員（代表）大會選出的理事、監事，算新一屆。這不是原屆的普通補選。';
  steps.push(['誰接手、何時交接','整理小組依第22條接管立案證書、圖記、紀錄檔案、案件、財務及人事資料，清查會籍並依法召開大會。新任理事長選出後，由整理小組召集人在10日內辦妥交接，辦完小組即解散；這不是一般換屆的15日交接。']);
  if(/延|沒人|無人|完成|重選/.test(t))steps.push(['遇到困難要在期限內申請，不是自動重選','第25條：確有困難須在整理期間內敘明理由申請延長，最多三個月、以一次為限；申請不等於核准。未如期完成屬人民團體法第59條的解散事由，不會自動變成再選一次。']);
  if(/銀行|印鑑|印信|帳戶/.test(t))steps.push(['團體印信與銀行印鑑分開','核對交接清冊、合法授權和原開戶機構的變更要求，不以持有舊章當作銀行用印的授權。']);
  if(/個資|地址|名冊.{0,6}公開/.test(t))steps.push(['查閱不等於公開','審定會籍用的地址及聯絡資料不因此要公開；提供給有權人依規定查閱，並限制在法定目的及必要範圍。']);
 }else if(absent&&slots&&(clearTotal||all||follow)){
  kind='blocked';title='沒有候補也無法召集：先請主管機關確認程序';
  summary='如果理監事確已全部依法離任、候補又都書面放棄，且還沒有正式限期整理，不要自行召集或把補選當成下一屆。先檢附准辭、候補放棄、名冊與章程，請主管機關確認有無合法召集人及是否須依法處理。';
  steps.push(['先保全資料，不假定小組已有權','保管原會議紀錄、在任資料、證書、印信和帳冊，不丟棄、不先改章，也不要由未獲授權的人自行接管。若主管機關依法作成限期整理處分，再依第21、22、26條處理。']);
 }else if(one||m){
  kind='ordinary';title='遞補或補選是補原屆缺額，不是新一屆';
  summary=pending?'只有辭呈、未經應作決議的會議准辭，不能先算該席出缺。依法出缺後，才分別由候補依序遞補。':'一般協會理事或監事出缺，由同職候補依序遞補；遞補後不足各自章程名額三分之二才補選足額。遞補或補選補的是本屆缺額，不另起一屆。';
  if(!pending&&m&&total>=1&&held>=0&&held<=total){
   const director=/理事(?!長)/.test(t)&&!/只有(?:一位|兩位|二位)?監事/.test(t);
   if(total%2===0||director&&total<9||!director&&total<3){
    steps.push(['先確認合法席次，不用錯誤分母算','你提到章程'+total+'席。一般協會的理事、監事依法分別為奇數，理事至少9席、監事至少3席；請先核對立案章程及適用法規，再按依法確認的各自名額計算。現場實到人數不是遞補門檻，也不能把理事與監事合算。']);
   }else{
   const limit=Math.ceil(2*total/3);
   steps.push(['把在任人數與實到人數分開','按你提供的同一職務，章程'+total+'席、遞補後'+held+'位在任，門檻至少'+limit+'位。'+(held<limit?'低於門檻，應補選足額。':'已達門檻，不因這項規定強制補選。')+' 不是看某場會議的實到人數；理事與監事分開算。']);
   }
  }
  if(/換掉|仍在任的監事/.test(t))steps.push(['原本在任的監事不因此換掉','理事的缺額不影響仍合法在任的監事；監事要解任或罷免需有獨立事由及合法程序。']);
 }else{
  kind='verify';title='總辭不會自動改選，先查哪些席次真的出缺';
  summary='不能只因全體提出辭職就直接改選下一屆。書面辭職由對應的理事會或監事會決議准辭，再在會員（代表）大會報告；理事會的准辭不能代替監事會。尚未被依法准辭的席次不能先算出缺。';
  steps.push(['確定出缺才遞補','理事和監事分開算，由同職候補依序遞補。不足各自章程名額三分之二時補選足額；遞補或補選不另開新屆。全體確已離任、又無候補或合法召集人，應先請主管機關確認程序。']);
 }
 if(/名冊.{0,8}(?:報|異動)|報.{0,6}(?:名冊|縣府|主管機關)/.test(t)&&kind==='ordinary')steps.push(['名冊異動另依第54條報核備','選任職員簡歷冊或負責人名冊有實際異動時，依第54條在異動後30日內報主管機關核備；不是從原本大會閉會時算。']);
 return {direct:true,category:'一般協會｜選務分流',title,summary,steps,refs:[election(17),election(27),...(kind==='formal'||kind==='blocked'?[guidance(21),guidance(22),guidance(25),guidance(26),act(58),act(59)]:[act(54),guidance(9)]),...(/個資|地址/.test(t)?[ref('個人資料保護法第5條','I0050021',5)]:[])],resignationTermContext:{kind},questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationResignationTerm=route;
})(typeof window==='object'?window:globalThis);

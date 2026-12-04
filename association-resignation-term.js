(function(root){
'use strict';
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const election=(n)=>ref('人民團體選舉罷免辦法第'+n+'條','D0050093',n);
const guidance=(n)=>ref('人民團體會務輔導辦法第'+n+'條','D0020094',n);
const act=(n)=>ref('人民團體法第'+n+'條','D0050091',n);
const n={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
const num=s=>n[s]??Number(s);
function preciseChairStatus(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>135||/(?:不是|並非|不確定是)(?:一般)?(?:協會|社會團體)|合作社|公會|工會|基金會|農會|漁會|公司|管委會|總辭|集體|選舉無效|限期整理|罷免|定期會議|交接|印鑑|圖記|帳戶|召集|不准開|訴訟|死亡|失聯|撤回辭呈/.test(raw))return null;
 const follow=prior?.preciseChair===true&&/^(?:更正|補充|那|如果|改成|其實)/.test(raw);
 if(!/協會|社會團體|人民團體|社團法人/.test(raw)&&!follow)return null;
 const ordinary=/(?:不是|並非)理事長|辭的?是理事(?!長)|辭掉理事(?!長)|只辭理事(?!長)/.test(raw);
 const chair=/理事長|會長/.test(raw);
 const vacancy=/職位(?:已經|已|確實|正式)出缺|(?:已|確實|正式)出缺/.test(raw);
 const asked=/是不是|還是|是否|位子|空缺|空了|多久|何時|幾天|能不能|可以|要不要|還要|能先|有沒有/.test(raw);
 if(!asked||!/(?:辭職|請辭|辭呈|要辭|辭去|不做了|不幹了|還沒准|已准辭)/.test(raw)&&!(follow&&vacancy))return null;
 const suspension=/(?:還沒|還未|未曾|尚未|沒有|沒|部分|沒開過|未經).{0,7}(?:表決|決議|准辭|通過|有開會)|(?:還沒|尚未|沒)開過理事會|只(?:是)?(?:在群組|在LINE)?(?:口頭|說)|(?:群組|LINE).{0,6}(?:說|講).{0,6}(?:不做|不幹)|口頭說(?:想|要)?辭/i.test(raw.replace(/(?:不是|並非)(?:只|單純)?(?:在)?(?:群組|LINE)?(?:的)?口頭說說/ig,''));
 const confirmed=/(?:已經|已|確已|正式|依法)(?:經|經過)?(?:理事會)?(?:表決|決議|同意|通過|准辭)|理事會(?:已經|已|正式)(?:准辭|接受|通過|同意|表決|決議)|職位確實出缺/.test(raw);
 const card=(title,summary,steps,focus)=>({direct:true,category:'一般協會｜請辭與出缺',title,summary,steps,refs:[election(17),election(27),act(17),act(18)],resignationTermContext:{kind:'chairScope',preciseChair:focus!=='director'},questionState:{focus:'cross-association-chair-explicit-stage',domain:'association-chair-status'}});
 if(ordinary&&confirmed&&/候補/.test(raw)&&!/也辭|同時辭|兩個都/.test(raw))return card('辭的是理事：先依順序遞補','已依法准辭且有有效候補時，先依序遞補，不為這一席立刻開會員大會補選。',[
  ['再看補完的人數','遞補後理事仍不足章程理事席次三分之二，才依法補選足額；先查候補資格及是否就任。在大會報告已准辭；理事長補選是另一件事。']
 ],'director');
 if(!chair&&!follow||ordinary)return null;
 if(/(?:不知道|不確定|還沒確認|不清楚).{0,16}(?:准辭|是否出缺|有沒有決議)/.test(raw)&&!vacancy)return card('先確認理事會是否已決議准辭','目前不確定理事長是否已出缺，先核對理事會的正式決議；不能把「尚未確認」當成已准辭或未准辭。',[
  ['如果尚未依法准辭','理事長以書面請辭並經理事會決議准辭前，不能只從口頭或辭呈先認定出缺。'],
  ['如果查到確實依法出缺','原則上從出缺日起一個月內由理事會補選。'+(/(?:還有|剩)(?:7|七)(?:個)?月/.test(raw)?'你提到的剩餘任期若是七個月，不適用不足六個月的代理例外。':'若不足六個月，可另看法定代理。')+'只辭理事長不等於理事席也出缺。']
 ],'chair');
 if(suspension&&!confirmed)return card('尚未依法准辭，先不要辦理補選','只是口頭說不做，或還沒經理事會決議准辭，不能因此認定理事長已出缺，不先辦補選。',[
  ['先確認理事會是否依法准辭','理事長以書面提請辭，由理事會決議是否准辭，並在會員（代表）大會報告。書面寫清楚辭的是理事長、理事，還是其他兼任職務；只辭理事長不會自動讓理事席次出缺。']
 ],'chair');
 if(confirmed&&vacancy&&!suspension&&/補選|多久|幾天|何時/.test(raw)){
  const remaining=raw.match(/(?:尚有|還有|剩(?:下)?|所遺任期(?:為|有|是|還有)?)(\d{1,2}|[一二兩三四五六七八九十])(?:個)?月(?!多|半)/)?.[1];
  const months=remaining===undefined?null:num(remaining);
  const short=(months!==null&&months>=1&&months<6)||/所遺任期不足六個月|剩不到六個月|還剩不到六個月/.test(raw);
  const knowsLong=months!==null&&months>=6;
  const title=short?'理事長出缺且任期不足六個月：得依規代理':'理事長確實出缺：從出缺日起算';
  const summary=short?'不一定要補選。理事長已依法出缺、原任期剩不到六個月，得依法依章程或規定的互推方式代理。':'理事長已經依法准辭並確實出缺，原則上從出缺日起一個月內辦補選。'+(knowsLong?'剩'+(months===7?'七':months===6?'六':months)+'個月，不適用不足六個月的代理例外。':'');
  return card(title,summary,[
   ['理事會依法互選或依法代理','補選時，設常務理事的，由理事在常務理事中選出；未設的，由理事互選。所遺任期不足六個月時，依章程規定或由常務理事互推代理；未設常務理事的，由理事互推。口頭指定、單純主持會議，不等於依法代理。'],
   ['不把這次出缺當成新一屆','據實記載出缺日期。補選或代理是接續本屆剩餘任期，不重啟整屆；只辭理事長不會自動讓理事席次出缺，仍要核對書面請辭的職務與理事會決議。']
  ],'chair');
 }
 return null;
}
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
if(typeof module==='object'&&module.exports)module.exports=Object.assign(route,{preciseChairStatus});else {root.verifiedAssociationResignationTerm=route;root.verifiedPreciseAssociationChairStatus=preciseChairStatus;}
})(typeof window==='object'?window:globalThis);

(function(root){
'use strict';
const body=/(?:商業同業公會|直轄市(?:的)?商業會|(?:縣(?:[（(]市[)）])?|縣市|縣級)(?:的)?商業會)/g;
const allowed=/(?:商業同業公會|直轄市(?:的)?商業會|(?:縣(?:[（(]市[)）])?|縣市|縣級)(?:的)?商業會)/;
const banned=/工業|職業公會|合作社|一般協會|工會|農會|漁會|信合社|全國商業總會|商業同業公會聯合會|罷免|選舉|表決門檻|法院|監護宣告|破產|永久停業|永久關店|廢業|遷出|退費|股份|分公司|理事會紀錄|通知期限/;
const cessation=/停(?:業|營業|開|店)|(?:暫時|暫停)(?:停|營業|開店)|暫停(?=(?:[一二兩三四五六七八九十]{1,2}|[0-9]{1,2})個?月)|歇業|歇了|關(?:門|店)|店門.{0,5}拉下來|門(?:已經|已|就|先)?關|停(?:了|滿|一)|還沒開張|不再營業|停止營業|結束營業/;
const dues=/(?:未|沒有|還沒|沒)繳會費|欠(?:繳)?(?:會費)?|會費.{0,5}(?:未交|沒繳|不繳)|勸告.{0,10}未繳|警告.{0,10}未繳/;
const memberAsk=/會籍|會員|劃掉|刪名|刪掉|註銷|取消(?:會員|資格)|報(?:備|送|給|誰|哪)|停權|警告|勸告|怎麼(?:辦|處理)|如何處理|各(?:種|家|怎麼)|各自|法(?:律|規).{0,8}怎麼/;
const fullYear=/(?:一|1)整年|整(?:整)?(?:一|1)年|(?:滿|超過|至少|已經|已)?(?:一|1)年(?!半)|(?:(?:十|\d)二|12)個?月/;
const shortYear=/(?:還沒滿|未滿|沒滿|不滿|不到|未達|沒到)(?:一|1)年|(?:[1-9](?!\d)|1[01](?!\d)|十一|十|[一二兩三四五六七八九])個?月/;
const continued=/(?:還|尚|仍)?未(?:再|正式)?復業|(?:沒(?:有)?|並未|未曾|還沒|仍沒|未再)(?:再|正式)?(?:復業|開(?:張|店|門|回來)?|重新(?:營業|開店|開門|做生意)|營業|做生意|開張)|仍未(?:營業|開張)|不是(?:已經|已)復業/;
const resumed=/(?:已經|早已|已|剛(?:剛)?|後來)(?:在.{0,7})?(?:就)?(?:復業|恢復營業|重新營業|重新開門)/;
const plans=/(?:只(?:是)?|還)?(?:打算|計畫|規劃|預計|考慮|尚未實際|尚未真正|還沒真的)(?:暫時)?(?:歇業|停(?:業|營業|開|店)?|關(?:門|店))|(?:只是|還在)(?:籌備|想|準備)停/;
const marker=/(?:^|[：:；;，,、。！？!?]|的|是|有|公會|商業會)([甲乙丙丁戊己A-E])(?:直接公司會員|公司會員|公司|行號|店家|會員)?(?=是|為|在|屬於|欠|警告|已|只|實|確|真|未|被|打算|預計|暫|停|歇|關|還|沒|仍|原|(?:商業同業公會|(?:縣|直轄市)商業會)(?:的)?(?:公司|直接公司|會員))/gi;
const scope='commercial-member-business-stages';
const ref=(n,what)=>({title:'商業團體法第'+n+'條：'+what,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const dispatch='由實際所屬的商業團體查明停業已滿一年、現在仍未復業，提理事會通過才辦註銷；註銷後報團體主管機關備查，並分送原發證機關。';
function status(raw){
 const s=raw.replace(/不是(?:已經|已)復業/g,'尚未復業').replace(/(?:沒有|沒|還未|還沒|未)(?:已經|已)滿(?:一|1)年/g,'未滿一年');
 if(dues.test(s)&&!cessation.test(s)){
  const n=s.match(/(?:[0-9]{1,2}|[一二三四五六七八九十])(?=個?月)/)?.[0];
  if(!n)return null;
  const m=({一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10})[n]??Number(n);
  const warn=/(?:警告後|經警告|警告了|警告(?:仍|還|不理)|警告也|已警告|收到警告|警告過)/.test(s)&&!/(?:還沒|未經|沒有|從未)警告/.test(s);
  const advice=/(?:勸過|勸告後|已(?:經)?勸告|被勸告|受勸告|經勸告|勸告仍|勸告(?:不理|而未))/ .test(s)&&!/(?:沒|未經|從未)勸告/.test(s);
  if(m>=9&&warn)return 'suspend';
  if(m>=6&&advice&&!warn)return 'warning';
  if(m>=6)return 'verifyDues';
  if(m>=3)return 'advice';
  return 'shortDues';
 }
 if(plans.test(s)&&!/(?:確實|已經|已|實際上)(?:停了|停業|關門|歇業)/.test(s))return 'planned';
 if(!cessation.test(s)&&!/(?:復業|重新開門|恢復營業)/.test(s))return null;
 if(resumed.test(s.replace(/(?:沒有|尚未|還沒|仍未|沒)(?:再|已)?復業/g,'')))return 'resumed';
 const below=shortYear.test(s)&&(!fullYear.test(s)||/(?:沒有|並未|未|還沒|不是)(?:滿|已滿)一年/.test(s)||/只有十一|只停業十一|只停業11/.test(s));
 if(below)return 'short';
 if(fullYear.test(s)&&continued.test(s)&&!/(?:不確定|不知道|未確認|待查).{0,14}(?:是否|有無)?(?:滿一年|復業|營業|重新做生意|重新開門)/.test(s))return /理事會.{0,8}(?:已經|已|正式)(?:決議)?(?:通過|決議)/.test(s)&&!/理事會.{0,9}(?:未|還沒|沒有)(?:通過|決議)/.test(s)?'approved':'full';
 if(fullYear.test(s))return 'checkRestart';
 return null;
}
const messages={
 advice:'目前欠費滿三個月，依第64條先勸告，不是直接警告、停權或刪名。',
 warning:'欠費已滿六個月，且勸告後仍未履行，依第64條應警告，還不能只憑這一步停權或註銷。',
 suspend:'欠費滿九個月，經警告仍未繳，依法走完先勸告再警告的程序後應停權。停權不是註銷會籍；不得參加各類會議、當選理監事或享受團體權益。已當選理事或監事者應解職。',
 verifyDues:'欠費期間到了也不能跳過前置處分。依法滿三個月先勸告，滿六個月且勸告仍未履行再警告，滿九個月且警告後仍不履行才停權；請先核對勸告、警告有無實際完成。',
 shortDues:'所述欠費尚未滿三個月，不宜用第64條直接勸告、警告或停權；可先依章程核對到期與繳費。',
 planned:'只是打算停業，還沒有實際停業；不從計畫日算一年，也不能依第65條先註銷會籍。',
 short:'目前停業未滿一年，即使還沒復業，也不能依第65條先註銷會籍。',
 resumed:'若在註銷決議前已復業，就不符合第65條「尚未復業」；如果依法完成註銷後才復業，不直接說舊會籍已恢復。先核對復業日、決議和註銷日期。',
 checkRestart:'只知停業期間，尚不能確定仍未復業，不能先註銷。'+dispatch,
 full:'不會自動註銷，也不能直接從名冊刪掉。'+dispatch,
 approved:'即使提過理事會，也要核對是否已查明及通過，不能當然視為已辦完。確實依法註銷後，報主管機關備查並分送原發證機關。'
};
function render(cases,changed=false){
 const steps=cases.map(x=>[(x.name?x.name+'｜':'')+x.owner,messages[x.state]]);
 const isFee=cases.some(x=>['advice','warning','suspend','verifyDues','shortDues'].includes(x.state));
 const isClosure=cases.some(x=>['planned','short','resumed','checkRestart','full','approved'].includes(x.state));
 return {direct:true,guarded:true,title:'欠費、實際停業與預計停業分開處理',category:'商業團體｜各公司會籍',summary:cases.length===1&&cases[0].state==='short'?'暫停營業未滿一年，不會自動失去會籍，也不能依第65條先註銷。':(changed?'只更新你指定的公司；其他公司保留。':'按各公司的已知狀態分別判斷。')+'欠費處分不是停業註銷。',steps,refs:[...(isFee?[ref(64,'欠費處分的三個階段')]:[]),...(isClosure?[ref(65,'停業滿一年尚未復業')]:[])],commercialMemberBusinessContext:{scope,cases},questionState:{focus:scope}};
}

function sameGuildRelocation(q,prior){
 const correction=/^(?:只|再)?更正[，,：:]?/.test(q)&&prior?.relocation===true;
 if(q.length>270||/商業會|工業|職業工會|合作社|聯合會|分公司|總公司|法院|甲.{0,60}乙|乙.{0,60}甲|改業|轉業|不同業別|停權|選舉|表決/.test(q))return null;
 const explicit=/商業(?:同業)?公會/.test(q);
 const localGuild=/屏東.{0,5}同業公會|原(?:來)?同業公會|本(?:地)?同業公會/.test(q);
 if(!explicit&&!localGuild&&!correction)return null;
 if(!/(?:公司|商號|行號|店家|店面|會員|原本就有加|店搬)/.test(q)&&!correction)return null;
 if(!/退(?:會|掉)|會籍|重新加|重辦|名冊|入會|重派/.test(q))return null;
 if(/(?:公會自己|公會本身).{0,8}(?:搬|遷|改址)|還不確定|尚不確定|不知道是否|不確定是不是|不確定.{0,10}(?:同區|原區)|聽說|如果已遷出/.test(q))return null;
 const neg=/(?:沒|沒有|未|不是|並非|不曾)(?:有)?(?:移|遷|搬)出(?:原|這個)?公會[^，。！；;!?]*/g;
 const facts=q.replace(neg,'');
 const movedOut=/(?:已經|已|真的|正式|確實)(?:搬|遷)出(?:原|這個)?公會.{0,11}(?:區域|範圍|管轄)/.test(facts);
 const same=/(?:同一|同個|原|本)(?:一個)?(?:公會)?(?:的)?(?:組織區域|管轄區域|區域|區內)|在(?:原|同一|該)?區內|(?:還|仍)在原(?:來)?公會.{0,13}(?:區域|範圍)|還在(?:這個|原本|同一)公會(?:的)?(?:地盤|區域|管轄)|原(?:來)?同業公會(?:的區域|管的地方)/.test(q)||new RegExp(neg.source).test(q);
 if(movedOut&&same&&!correction)return null;
 if(/(?:已|確實)(?:廢業|受永久停業)|實際停業滿/.test(facts))return null;
 if(!movedOut&&!/搬(?:家|店|門市|址|到|一下|遷|去)|換(?:個|一條|一個|營業)?(?:地址|門牌|店面|街|址)|遷址|(?:變更|改)(?:公司(?:的)?)?登記地址|登記地址(?:變更|改|換)|地址已改登記/.test(q))return null;
 const refs=[ref(12,'所在地區加入公會'),ref(14,'退會事由'),{title:'商業團體法施行細則第13條：會籍平時異動',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=13'}];
 if(movedOut&&correction)return {direct:true,guarded:true,category:'商業同業公會｜搬出原區',title:'確實搬出原公會組織區域：向原會退會，再確認新址入會',
  summary:'既然已遷出原公會章程所定的組織區域，不是只改原會地址。依商業團體法第14條，向原公會辦退會；業別不變也不取消這項義務。',
  steps:[['新址另查','新址如已依法登記並實際營業，且有相符地區及業別的同業公會，依第12條向新公會辦入會，期限以新址實際開業情形核對，不直接拿原遷址登記日替代。找不到相符公會時，確認該地商業會可否依第55條或第57條辦公司、行號會員。']],refs:[...refs,ref(55,'縣商業會直接會員條件'),ref(57,'直轄市商業會直接會員條件')],commercialMemberBusinessContext:{relocation:true}};
 if(!same||movedOut)return null;
 const items=[['更新而非重辦','請核對新址實際仍在原公會組織區域、營業業別及登記事項。按公司或商業登記規定辦地址異動，再通知原公會更新會員會籍資料，不必因單純換門牌重辦入會。']];
 if(/代表/.test(q))items.push(['代表沒有換人','只因公司地址變更，不等於更換會員代表；原代表仍符合資格、授權不變，就不需要重派。若代表自己的戶籍或通訊資料也變，分開向原公會更新。']);
 if(/入會費/.test(q))items.push(['沒有重新入會，不另繳一次','入會費是在入會時繳納。同區域、同業別單純改址，不因地址異動再繳一次入會費。']); 
 if(/欠|常年費|常年會費/.test(q))items.push(['既有欠費另外核對','照原公會章程的費期與繳納紀錄核對；地址變更本身不會讓已發生的會費自動消失，也不因搬址就直接停權。']);
 return {direct:true,guarded:true,category:'商業同業公會｜會員同區換址',title:'同公會區域內搬店，會籍不因換址消失',
  summary:'如果是同一家公司、行號在原公會組織區域內換地址，持續同一業別，單純換址不必退會或重新入會。確實遷出、廢業或受永久停業處分，才另按第14條辦理退會。',steps:items,refs:[...refs,...(/入會費/.test(q)?[ref(33,'入會費及常年會費')]:[])],commercialMemberBusinessContext:{relocation:true}};
}
function confirmedRestart(q){
 if(q.length>340||!/商業同業公會|屏東(?:縣)?(?:的)?同業公會/.test(q)||!/公司|行號|店家|公會的店|同業公會(?:的)?會員.{0,6}停業/.test(q)||!/一年|12個?月|十二個?月/.test(q)||!/停業|暫停營業|停做|沒開/.test(q)||!/會籍|除名|劃掉|註銷|投票|原發證/.test(q))return null;
 if(/聯合會|商業會|合作社|工業|職業|一般協會|共同事業|所辦事業|其實不確定|尚未復業|仍未復業|未曾復業|並沒復業|尚未重新開|兩家|三家|一家.{0,25}另.*家|確定已.{0,6}(?:永久停業|廢業)|已決議.{0,7}註銷/.test(q))return null;
 const board=/理事(?:會)?.{0,14}(?:還沒|尚未|未|沒|前)|(?:在|於).{0,8}理事會(?:查核|處理|決定|通過|決議)(?:以前|之前|前)/.test(q);
 const past=/(?:已經|早已|已|就|才|又)(?:經|就|又)?(?:復業|恢復營業|重新開|開了)|(?:再次|重新)營業/.test(q);
 if(!board||!past)return null;
 return {direct:true,guarded:true,category:'商業同業公會｜停業與復業',title:'理事會處理前已復業，不得按未復業註銷',
 summary:'不能。停業滿一年本身不會自動喪失會籍；理事會處理前已復業，就不符合第65條的「尚未復業」。',
 steps:[['保留原會籍並核對事實','請由公會核對停業、復業以及理事會紀錄，不把先前停業當作已註銷。若無另行依法退會、停權或代表失格，不因這次停業排除原合格代表的出席、表決。'],['不寄不存在的會籍註銷','沒有依第65條註銷，就不按這條報送註銷結果。依法註銷才報主管機關備查並分送原發證機關。廢業、遷出組織區域或受永久停業處分另依第14條核對，不和復業混用。']],
 refs:[ref(14,'會籍退會事由'),ref(65,'仍未復業才辦註銷')],questionState:{focus:scope}};
}
function route(raw,prior){
 const original=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const moving=sameGuildRelocation(original,prior);if(moving)return moving;
 const restart=confirmedRestart(original);if(restart)return restart;
 // Remove only clearly disclaimed alternative statuses; subsequent affirmative facts remain.
 const feeOnly=/(?:會費|常年費)(?:已|整整|拖了)?(?:[1-9][0-9]?|[一二兩三四五六七八九十]{1,2})個?月(?:沒交|沒繳|未繳)/.test(original)&&/停權|解職/.test(original);
 const scoped=feeOnly?original.replace(/(^|[，,、；;。])(?:不是(?:在問|問)?|並非)(?:公司)?(?:歇業|停業|廢業)(?=[，,、；;。])/g,'$1'):original;
 const full=scoped.replace(/(?:也)?(?:不是|並非|而非)(?:問)?(?:永久(?:停業|廢業|歇業|關店)|欠(?:繳)?會費)(?=[，,；;。！？!?]|(?:而是|只是|只暫停)|$)/g,'');
 if(!full||original.length>510||banned.test(full.replace(/(?:不是|並非)(?:永久廢業|永久停業)/g,'')))return null;
 const reset=/^(?:換題|換個問題|換新題|另問)[：:，,]*/;
 const t=full.replace(reset,'');if(reset.test(full))prior=null;
 if(allowed.test(t)&&/(?:公會自己|自己(?:所)?興辦|公會(?:所)?辦|所辦的?|公會只是結束自己辦).{0,10}(?:共同)?事業/.test(t)&&/停止|停辦|結束|停了|停(?:業)?了/.test(t)&&/退會|註銷|解散|清算/.test(t)&&!/(?:公司|行號).{0,8}(?:已|實際)停業/.test(t)){
  return {direct:true,guarded:true,title:'公會停止一項事業，不等於會員退會或公會解散',category:'商業同業公會｜停止所辦事業',summary:'公會自己辦的一項事業停止，依第40條應由會員大會決議，停辦後該事業的權利義務由公會承擔。不能因此把正常營業的會員公司退會，也不等於公會本身解散或要直接清算。',steps:[],refs:[ref(40,'興辦事業停止')],questionState:{focus:scope}};
 }
 const change=t.match(/^(?:只更正|再更正|只改|更正)(?:公司)?([甲乙丙丁戊己A-E])(?=[：:，,；;、]|公司|目前|現在|不是|只|停)/i);
 if(change&&prior?.scope===scope&&prior.cases.some(x=>x.name===change[1].toUpperCase())){
  const first=t.split(/[；;。]/)[0];
  const value=status(first);
  if(!value)return null;
  const current=prior.cases.find(x=>x.name===change[1].toUpperCase());
  const fees=['advice','warning','suspend','verifyDues','shortDues'];
  if(fees.includes(current.state)!==fees.includes(value))return null;
  const said=first.match(allowed)?.[0];
  if(said&&said!==current.owner)return null;
  return render(prior.cases.map(x=>x===current?{...x,state:value}:x),true);
 }
 if(!allowed.test(t)||!memberAsk.test(t)||!cessation.test(t)&&!dues.test(t)||/^(?:只更正|只改|更正)/.test(t))return null;
 const normalizedBody=t.replace(/(?:不是|並非)(?:同業公會|商業同業公會)的(?:公司店|公司|會員)/g,'該公司');
 const groups=[...t.matchAll(body)];
 const marks=[...t.matchAll(marker)];
 const obvious=[...t.matchAll(/(?:^|[：:；;，,、。！？!?]|的|有|公會|商業會)([甲乙丙丁戊己A-E])(?:直接公司會員|公司會員|公司|行號)(?=欠|已|未|被|確|真|停|歇|在|是|只|還|沒|仍)/gi)];
 if(obvious.some(x=>!marks.some(y=>y.index===x.index&&y[1]===x[1])))return null;
 if(marks.length>=2&&marks.length<=5){
  if(new Set(marks.map(x=>x[1].toUpperCase())).size!==marks.length)return null;
  const cases=[];
  for(let i=0;i<marks.length;i++){
   const m=marks[i],start=m.index+m[0].length,end=marks[i+1]?.index??t.length;
   let part=t.slice(start,end);
   // A new group heading at the end of a case applies to the next named company, not this one.
   part=part.replace(/[；;。](?:另外是|另為|乙|甲)?(?:商業同業公會|(?:縣市|縣|直轄市)(?:的)?商業會)(?:有|的)?(?:[一二三四五]家)?(?:公司)?[：:]?$/,'');
   const own=part.match(/^(?:在|是|為|屬於)?(?:商業同業公會|(?:縣市|縣|直轄市)(?:的)?商業會)/)?.[0]?.match(allowed)?.[0];
   const prev=groups.filter(g=>g.index<start).at(-1)?.[0];
   const inherited=i===0&&groups.length===1?groups[0][0]:null;
   const owner=own||prev||inherited;
   const v=status(part);if(!owner||!v)return null;
   cases.push({name:m[1].toUpperCase(),owner,state:v});
  }
  return render(cases);
 }
 if(marks.length>1||groups.length!==1||/兩家|三家|四家|五家|各家|甲.{0,44}乙|乙.{0,44}甲/.test(t))return null;
 if((cessation.test(t)&&/(?:公司|行號|店|商號|會員)/.test(t))&&!dues.test(t)){
  const v=status(normalizedBody);
  if(v&&['full','planned','short','checkRestart'].includes(v))return render([{name:'',owner:groups[0][0],state:v}]);
 }
 return null;
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedCommercialMemberBusinessStages=route;
})(typeof window==='undefined'?globalThis:window);

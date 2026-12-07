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
function route(raw,prior){
 const original=String(raw??'').normalize('NFKC').replace(/\s/g,'');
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

(function(root){
'use strict';
const group=/(?:商業(?:同業)?公會|(?:縣市|縣|市)商業會|同業公會(?=承辦))/;
const suspend=/停業|暫停營業|暫停開店|停開|歇(?:業|了|停)|還沒重新做生意|(?:暫時)?關(?:店|門)|店先收起來|尚未開回來|沒開回來/;
const member=/會籍|會員|退會|註銷|除名|劃掉|刪(?:掉|名冊|名|會員)|理事.{0,7}解任/;
const script='https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=';
const ref=(n,what)=>({title:'商業團體法第'+n+'條：'+what,source:script+n});
const order='先由實際所屬團體查明停業期間及仍未復業，提該團體理事會通過後才註銷會籍；註銷後報團體主管機關備查，並分送原發證機關。';
function classify(raw){
 let x=raw.replace(/(?:不是|並非)(?:會員公司|公司)?(?:永久廢業|永久停業|正式廢業)/g,'').replace(/(?:沒(?:有)?|不是|並非|未)(?:正式)?(?:永久停業處分|永久停業|廢業|遷出(?:公會)?(?:組織)?區域)(?=[,，、；;。]|$)/g,'');
 const same=!/(?:暫停|只是停)營業/.test(x)||/(?:已正式|正式|已經|確定)廢業/.test(x);
 if(same&&/(?:正式廢業|已廢業|已遷出|遷出(?:公會)?(?:組織)?(?:的)?區域|受永久停業處分)/.test(x))return 'exit';
 if(/欠(?:繳)?會費|欠費/.test(x)){
  if(/(?:未曾|從未|從沒|還沒|尚未|未經|沒(?:有)?).{0,10}(?:勸告|警告)/.test(x))return 'notWarned';
  if(/滿(?:九|9)個?月/.test(x)&&/(?:已|經|收到).{0,16}勸告.{0,10}(?:警告)/.test(x)&&/(?:至今|仍|還|現在).{0,6}(?:沒|未|不)(?:繳|履行)/.test(x))return 'duesSuspended';
  return 'duesCheck';
 }
 const resumed=/(?:已(?:經)?|早已|上週|剛(?:剛)?|前幾天|去年)(?:經)?復業|(?:已(?:經)?|確認已)(?:在)?第(?:[一二三四五六七八九十]+|[0-9]{1,2})個?月(?:就)?(?:恢復營業|復業)|(?:已(?:經)?|確認已)恢復營業|已重新(?:開門|營業|做生意)/.test(x.replace(/(?:沒有|還沒|尚未|並未|沒|未)(?:再|已)?復業/g,''));
 if(/(?:不確定|尚未確認|未知|不知道|待查).{0,12}(?:復業|重新開門|恢復營業)/.test(x)&&/(?:滿|超過|已)(?:一|1)年|一年以上/.test(x))return 'unknownResumption';
 if(resumed)return /第(?:八|8)個月/.test(x)?'resumedShort':'resumed';
 const less=/(?:未滿|不到|還沒滿|未達)(?:一|1)年|(?:停業|停開|停了|暫停|停工|停)(?:已|才|只有|滿|了|營業|開店){0,4}(?:[1-9]|1[01]|[一二兩三四五六七八九十]|十一)個?月(?!\d)/.test(x);
 if(less)return 'short';
 const full=/(?:一|1)整年|一整年|整整(?:一|1)年|滿(?:一|1)年|(?:停業|暫停營業)(?:已|滿)?(?:一|1)年|停(?:業|開|了)(?:已)?(?:十二|12)個?月|歇了(?:整整)?(?:一|1)年/.test(x);
 const noBack=/(?:尚未|沒有|還沒|沒|未|不曾|未見)(?:再|能|已)?(?:復業|重新(?:營業|做生意|開店|開門)|恢復營業|開回來|開門|開(?=[，,。；;？?!！]|$)|再開)|仍未復業/.test(x);
 if(full&&noBack){
  if(/(?:理事會.{0,8}(?:已經|已|正式).{0,4}(?:通過|決議)|經查證且理事會通過)/.test(x)&&!/理事會.{0,8}(?:還沒|未|沒有)/.test(x))return 'approved';
  return 'pending';
 }
 if(/停業(?:滿|已滿)?(?:一|1)年/.test(x)&&/經查證.{0,6}理事會通過/.test(x))return 'unknownConfirmed';
 return null;
}
function tell(mark,state,ctx=''){
 const title=mark?mark+'｜會籍':'會籍處理';
 let msg={
 pending:'停業已滿一年仍未復業，不會自動失去會籍；目前不能先刪名。'+order,
 approved:'查明滿一年仍未復業、理事會通過後，由實際所屬團體辦註銷；應報團體主管機關備查，並分送原發證機關。若只確定有理事會決議，先核對決議原件及是否已依法完成註銷，不直接說已報備。',
 short:'還未滿一年，不能依第65條註銷或先刪名；另問其他依法可退會或停權事由，不能只憑本次暫停營業推定。',
 exit:'符合法定廢業、遷出組織區域或永久停業處分的，依第14條應退會；不需要等暫時停業滿一年才處理。先核實正式原因及生效時間。',
 unknownConfirmed:'已知理事會通過，還須確認會議查明其停業已滿一年且當時尚未復業，以及有無依法完成註銷。確實完成註銷後，報主管機關備查並分送原發證機關；若其代表在任理事或監事，才按第25條解任及遞補。',
 resumed:'第65條要求尚未復業。若是在作成註銷決議前已復業，不符合該條的這項條件；若註銷已合法完成後才復業，不能直接判定舊會籍已恢復。先核對復業日、決議及實際註銷日。',
 unknownResumption:'先確認目前是否已復業及實際停業日期。僅知停業期間、尚未查明仍未復業，不得先註銷會籍。查明滿一年且仍未復業後才依第65條辦理。'+order,
 resumedShort:'第八個月已復業，不能因這次停業依第65條註銷會籍：既未停滿一年，也不是尚未復業。',
 duesSuspended:'依第64條，欠費滿九個月，依法先勸告、再警告而仍未履行，應停權，不是取消會籍。停權後不得參加各種會議、當選理事或監事或享有團體權益；已當選的理事、監事應解職。',
 duesCheck:'欠費不等於停業註銷或直接除名。依第64條，滿三個月先勸告，滿六個月、勸告仍未履行再警告，滿九個月、警告仍未履行才停權。先核對帳期及勸告、警告的實際進度。',
 notWarned:'沒有依法先勸告及警告，欠費滿九個月也不能直接算已停權或刪名；依第64條查明並走完前置程序，和停業註銷無關。'
 }[state];
 if(state==='approved'&&/理事|監事/.test(ctx))msg+='其代表擔任理事、監事的，須在公司會籍確已依法註銷後依第25條解任並由候補依序遞補。';
 if(state==='pending'&&/理事.{0,8}解任|當理事|擔任理事/.test(ctx))msg+='未證實會籍已依法註銷，不憑暫停營業先宣布原代表已解任。';
 if(state==='exit'&&/理事.{0,8}解任|當理事|擔任理事/.test(ctx))msg+='已依法退會生效後，原代表擔任的理事、監事依第25條解任，由候補依序遞補。';
 return [title,msg];
}
// Keep the same identified company's business status and dues enforcement separate.
function singleStatusAndDues(t,prior){
 const commercial=/(?:商業同業公會|商業公會)/.test(t);
 const follow=prior?.singleDues===true&&/^(?:(?:只|再)?更正|補充)/.test(t);
 if(!t||t.length>390||!(commercial||follow)||/^(?:換題|另外|另問)|縣(?:市)?商業會|聯合會|(?:另|兩|三)(?:有)?(?:一個|一間|一家|間|家|個團體)|(?:甲|乙)(?:會員|公司)|不是(?:這個|原本的)?商業同業公會|合作社|一般協會|工業|職業公會|清算|解散|罷免|永久停業|廢業|正式遷出|個資|退費|投票門檻|票數|買賣/.test(t))return null;
 if(!follow&&!/(?:會員公司|公司會員|會員(?:行號|公司))/.test(t))return null;
 if(!/會費|常年費|欠費/.test(t)||!/停業|(?:已|剛|上週)復業|恢復營業/.test(t))return null;
 if(/假如|假設|如果|若是|也許|會不會其實/.test(t))return null;
 const nums={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,十一:11,十二:12};
 const n='(十一|十二|十|[一二兩三四五六七八九]|[0-9]{1,2})';
 const hits=[...t.matchAll(new RegExp('(?:欠(?:繳|了)?(?:公會)?(?:的)?(?:會費|常年費)|(?:會費|常年費)(?:已)?(?:欠(?:了|繳)?|沒繳)|欠費)(?:滿|已有|已經|了)?'+n+'個?月','g'))].map(m=>nums[m[1]]??+m[1]);
 const other=[...t.matchAll(new RegExp('(?:會費|常年費)(?:仍|還是|已)?'+n+'個?月(?:仍|都)?(?:沒|未|不)(?:有)?(?:繳|交)','g'))].map(m=>nums[m[1]]??+m[1]);
 hits.push(...other);
 if(new Set(hits).size>1)return null;
 const months=hits[0];
 if(!Number.isInteger(months)||months<0)return null;
 const uncertainResume=/(?:不確定|不能確認|不清楚|不知道|還沒查到|尚待查).{0,10}(?:復業|恢復營業)|(?:是否|有沒有|到底有無)(?:已(?:經)?)?(?:復業|恢復營業)/.test(t);
 const resumed=!uncertainResume&&/(?:上週已|上週|這週已|已經|已|剛剛|剛|實際已)復業|(?:已|已經)恢復營業/.test(t.replace(/(?:尚未|還沒|未|沒|沒有|不是|並非|不確定是否|不知道是否)(?:已(?:經)?)?復業/g,''));
 const noResume=/尚未復業|仍未復業|還沒復業|(?:還)?沒復業|沒有復業|一直未復業/.test(t);
 const known=/停業(?:已經|已|滿|屆滿){0,2}(?:一(?:整)?年|1年|十二個?月|12個?月)|暫停營業(?:已)?滿(?:一|1)年/.test(t);
 const short=/停業(?:只|才|已有|已|目前|了){0,3}(?:1[01]|[1-9]|十一|十|[一二兩三四五六七八九])個?月(?![0-9])|停業(?:未滿|還沒滿|不到)(?:一|1)年/.test(t);
 const state=resumed?'resumed':short?'short':known&&!uncertainResume&&noResume?'pending':known?'unknownResumption':null;
 if(!state)return null;
 const warned=!/(?:沒有|未曾|沒|尚未|未經|不確定是否)警告/.test(t)&&/(?:已|經|受到|收到|時已).{0,5}(?:書面|正式)?警告|(?:再|又)警告/.test(t);
 const advised=/(?:已|經|時已|受到|收到).{0,5}(?:書面|正式)?勸告/.test(t);
 const unpaid=/(?:還|仍|至今)(?:沒有|沒|未|不)(?:繳|履行)|(?:欠(?:繳)?(?:公會)?會費|會費欠)/.test(t);
 const confirmed=months>=9&&warned&&advised&&unpaid;
 const dues=months<3?'欠費 '+months+' 個月，尚未到第64條滿三個月的勸告階段，不能先停權。':months<6?'欠費 '+months+' 個月，滿三個月先勸告；未滿六個月，不能逕行警告或停權。':months<9?'欠費 '+months+' 個月，滿六個月且已經勸告仍未履行才警告；未滿九個月不能直接停權。':confirmed?'依你提供的欠費 '+months+' 個月、已勸告、已警告仍未繳，核實程序後應依第64條停權；不是註銷會籍。依法停權後不得出席或投票、不得當選；已當選理事或監事應解職，按第25條辦候補遞補。':'欠費已滿 '+months+' 個月，但仍需查是否依法勸告、警告後仍不履行；不能只憑月數停權或解職。';
 return {direct:true,guarded:true,category:'商業團體｜同一公司停業與欠費',title:'復業、會籍與欠費處分各自判斷',
 summary:tell('',state,t)[1]+' '+dues,steps:[
 ['停業或復業只決定本條會籍程序',tell('',state,t)[1]+(state==='resumed'||state==='short'?' 本次如未依第65條辦理註銷，不走該條分送發證機關程序。':'')],
 ['會費依章程與實際欠繳時間另處理',dues+' 停業本身不當成免繳，停權也不是停業註銷。核對帳期、章程、勸告和警告證明。']
 ],refs:[ref(25,'代表解任與遞補'),ref(64,'欠費處分'),ref(65,'暫時停業會籍')],commercialClosureOralContext:{singleDues:true},questionState:{focus:'cross-commercial-closure-oral'}};
}
function route(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const single=singleStatusAndDues(t,prior);if(single)return single;
 if(!t||t.length>520||!group.test(t)||!suspend.test(t)||!member.test(t)&&!(/^(?:只)?更正/.test(t)&&prior)||/^(?:換|另外換)|工業|職業公會|合作社|一般協會|工會|買賣|清算|退費|退還|股金|票數|出席|投票|選舉|罷免|個資|自辦事業|公會自己.{0,12}辦|停辦公會|解散公會|(?:代表.{0,12}(?:兩位|兩人|兩名|一人為限|幾個人|幾位|幾人)|(?:派|推)(?:兩位|兩人|兩名).{0,4}代表|任意公司|任何公司).{0,1}|(?:通知|紀錄).{0,10}(?:幾天|期限)/.test(t))return null;
 if(/(?:不是|並非|不問)(?:商業(?:同業)?公會|縣商業會)/.test(t))return null;
 if(t.match(group)[0]==='同業公會')return {direct:true,guarded:true,category:'公會｜會籍狀態',title:'先確認公會是哪一類',summary:'你說的同業公會是商業同業公會，還是工業或其他類型的公會？暫時停業與永久廢業不同；請先不要直接刪除公司會籍。確認公會類型後，才能判斷決議和報送程序。',steps:[],refs:[]};
 const namedGroups=[...t.matchAll(/(?:^|[。！？!?；;])([甲乙])((?:縣市|縣|市)商業會|商業(?:同業)?公會)的公司(?:直接)?會員/g)];
 const pairedGroups=namedGroups.length===2&&namedGroups[0][2]!==namedGroups[1][2];
 const markers=[...t.matchAll(/(?:^|[：:；;，,、。！？!?]|公會|商業會|直接會員|的)([甲乙丙丁戊己])(?:會員公司|公司會員|會員|公司|行號)?(?=暫時|暫停|停|歇|已|正式|只有|欠|是|原|還|查|正常|繼續|從未)/g)];
 const steps=[], states={}, owners={};
 const correction=/^(?:(?:再|只)?更正)/.test(t);
 const alt=/[；;。！!，,](?:另一(?:間|家)|第二(?:間|家))/.exec(t);
 if(!markers.length&&alt&&/(?:一間|一家|某間|某家)/.test(t.slice(0,alt.index))){
  const a=t.slice(0,alt.index),b=t.slice(alt.index+1);
  const sa=classify(a),sb=classify(b);
  if(sa&&sb){for(const [who,part,state] of [['甲',a,sa],['乙',b,sb]]){states[who]=state;owners[who]=t.match(group)[0];steps.push(tell(owners[who]+'的'+who,state,part));}}
 }
 if(!steps.length&&correction&&/復業/.test(t)&&prior&&/只(?:有)?更正|只更新|只有.{0,4}變/.test(t)){
  const who=t.match(/的([甲乙丙丁戊己])(?=[：:，,、]|會員|公司)/)?.[1];
  const own=t.match(group)[0],state=classify(t.split(/[；;。]/)[0]);
  if(who&&prior._owners?.[who]===own&&(['resumed','resumedShort','short','unknownResumption'].includes(state))){steps.push(tell(own+'的'+who,state,t));states[who]=state;owners[who]=own;}
 }
 if(!steps.length&&pairedGroups){
  for(let i=0;i<2;i++){
   const a=namedGroups[i], who=a[1], part=t.slice(a.index+a[0].length,namedGroups[i+1]?.index??t.length), state=classify(part);
   if(state){states[who]=state;owners[who]=a[2];steps.push(tell(a[2]+'的'+who,state,part));}
  }
  if(steps.length!==2)return null;
 }
 if(!steps.length&&correction&&prior?._owners){
  const pieces=t.split(/[；;。]/);
  const shifted=pieces[0].match(/只有(?:[A-Z])?(公會|(?:縣市|縣|市)商業會)的([甲乙丙丁戊己])(?:公司|行號)/i);
  const unchanged=pieces[1]?.match(/(?:[A-Z])?((?:縣市|縣|市)商業會|商業同業公會)的([甲乙丙丁戊己])(?:公司|行號)/i);
  if(shifted&&unchanged&&shifted[2]!==unchanged[2]){
   const moved=shifted[2], kept=unchanged[2], actual=prior._owners[moved];
   const sameBody=actual&&(shifted[1]===actual||(shifted[1]==='公會'&&/^商業(?:同業)?公會$/.test(actual)));
   const revised=classify(pieces[0]),other=classify(pieces[1]);
   if(sameBody&&prior._owners[kept]===unchanged[1]&&revised==='resumedShort'&&['notWarned','duesSuspended','duesCheck'].includes(other)){
    for(const [who,state] of [[moved,revised],[kept,other]]){states[who]=state;owners[who]=prior._owners[who];steps.push(tell(owners[who]+'的'+who,state));}
   }
  }
 }
 if(!steps.length&&markers.length>=2){
  for(let i=0;i<markers.length;i++){
   const a=markers[i], who=a[1], part=t.slice(a.index+a[0].length,markers[i+1]?.index??t.length);
   const state=classify(part);
   if(!state)continue;
   if(states[who]&&states[who]!==state)return null;
   if(states[who])continue;
   states[who]=state;
   const lastGroup=t.slice(0,a.index+a[0].length).match(/商業(?:同業)?公會|(?:縣市|縣|市)商業會/g)?.at(-1);
   owners[who]=lastGroup;steps.push(tell((lastGroup?lastGroup+'的':'')+who,state,t));
  }
  if(Object.keys(states).length!==new Set(markers.map(m=>m[1])).size)return null;
 }
 if(!steps.length){
  if(new Set(t.match(/商業(?:同業)?公會|(?:縣市|縣|市)商業會/g)).size>1)return null;
  if(/兩家|三家|各家|甲.{0,130}乙|丁.{0,120}戊/.test(t)||!/會員公司|公司|行號|商號|這家店|那家店|這間店|那間店|甲會員/.test(t))return null;
  const state=classify(t);if(!state||state==='resumed'&&!correction)return null;
  if(['notWarned','duesSuspended','duesCheck'].includes(state))return null;
  states._=state;steps.push(tell('',state,t));
 }
 return {direct:true,guarded:true,category:'商業團體｜會籍狀態',title:'暫停營業、復業和退會要分開',summary:steps.slice(0,3).map(x=>x.join('：')).join(' '),steps,refs:[ref(14,'依法退會'),ref(65,'暫時停業的會籍註銷'),...(Object.values(states).some(s=>['notWarned','duesSuspended','duesCheck'].includes(s))?[ref(64,'欠繳會費的處分順序')]:[]),...(/理事|監事/.test(t)?[ref(25,'原理監事解任及遞補'),ref(62,'各級商業會準用')]:[])],commercialClosureOralContext:{...(correction?prior:{}),...states,_owners:{...(correction?prior?._owners:{}),...owners}},questionState:{focus:'cross-commercial-closure-oral'}};
}
if(typeof module==='object'&&module.exports)module.exports={route,classify};
else {root.verifiedCommercialClosureOral=route;root.verifiedCommercialSingleStatusDues=(s,p)=>singleStatusAndDues(String(s??'').normalize('NFKC').replace(/\s+/g,''),p);}
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
const group=/(?:商業(?:同業)?公會|(?:縣市|縣|市)商業會|同業公會(?=承辦))/;
const suspend=/停業|暫停營業|暫停登記|暫停開店|停開|歇(?:業|了|停)|還沒重新做生意|(?:暫時)?關(?:店|門)|店先收起來|尚未開回來|沒開回來/;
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
 const less=/(?:未滿|不到|還沒滿|未達)(?:一|1)年|(?:停業|停開|停了|暫停|停工|停)(?:已|才|只有|滿|了|營業|開店){0,4}(?:1[01]|[1-9]|十一|[一二兩三四五六七八九十])個?月(?!\d)/.test(x);
 if(less)return 'short';
 const full=/(?:一|1)整年|一整年|整整(?:一|1)年|滿(?:一|1)年|(?:停業|暫停營業)(?:已|滿)?(?:一|1)年|(?:停(?:業|開|了)|暫停(?:營業|登記))(?:已|滿|已滿)?(?:十二|12)個?月|歇了(?:整整)?(?:一|1)年/.test(x);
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
function route(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(t&&t.length<=370&&prior?._==="pending"&&/^(?:再|只)?更正/.test(t)&&/(?:其他|其餘).{0,6}(?:不變|沒變|照舊)/.test(t)&&/(?:停業|停)(?:滿)?(?:一|1)年前.{0,9}(?:已|辦好|完成|就|正式).{0,5}復業/.test(t)&&!/另一(?:案|家)|另問|換題|工業|合作社|公會.+公會/.test(t)){
  const step=tell('','resumed',t);
  return {direct:true,guarded:true,category:'商業團體｜會籍狀態',title:'在停滿一年之前已復業，不依停業一年註銷',summary:'按你更正的情況，這家公司未持續停業滿一年且已復業，不能依第65條註銷。',steps:[step],refs:[ref(65,'暫時停業的會籍註銷')],commercialClosureOralContext:{...prior,_:'resumed'},questionState:{focus:'cross-commercial-closure-oral'}};
 }
 if(t&&t.length<=310&&/業界公會/.test(t)&&!group.test(t)&&suspend.test(t)&&member.test(t)&&/會員(?:店|公司)|行號|商號/.test(t)&&!/協會|合作社|工業|工會|職業公會/.test(t)&&classify(t)==='pending'){
  return {direct:true,guarded:true,category:'公會｜會籍狀態',title:'先核對公會類型，勿自行刪除會籍',summary:'不能只由行政人員直接刪除。若是商業同業公會，停業滿12個月仍未復業須查證，經理事會通過後註銷、報主管機關備查並分送原發證機關。',steps:[['只需確認公會種類','你的停業期間和未復業已說明；請確認是商業同業公會，還是其他種類的公會。']],refs:[ref(65,'暫時停業的會籍註銷')],questionState:{focus:'cross-commercial-closure-oral'}};
 }
 if(!t||t.length>520||!group.test(t)||!suspend.test(t)||!member.test(t)&&!(/^(?:只)?更正/.test(t)&&prior)||/^(?:換|另外換)|工業|職業公會|合作社|一般協會|工會|買賣|清算|退費|退還|股金|票數|出席|投票|選舉|罷免|個資|自辦事業|公會自己.{0,12}辦|停辦公會|解散公會|(?:代表.{0,12}(?:兩位|兩人|兩名|一人為限|幾個人|幾位|幾人)|(?:派|推)(?:兩位|兩人|兩名).{0,4}代表|任意公司|任何公司).{0,1}|(?:通知|紀錄).{0,10}(?:幾天|期限)/.test(t))return null;
 if(/(?:不是|並非|不問)(?:商業(?:同業)?公會|縣商業會)/.test(t))return null;
 if(t.match(group)[0]==='同業公會')return {direct:true,guarded:true,category:'公會｜會籍狀態',title:'先確認公會是哪一類',summary:'你說的同業公會是商業同業公會，還是工業或其他類型的公會？暫時停業與永久廢業不同；請先不要直接刪除公司會籍。確認公會類型後，才能判斷決議和報送程序。',steps:[],refs:[]};
 const namedGroups=[...t.matchAll(/(?:^|[。！？!?；;])([甲乙])((?:縣市|縣|市)商業會|商業(?:同業)?公會)的公司(?:直接)?會員/g)];
 const pairedGroups=namedGroups.length===2&&namedGroups[0][2]!==namedGroups[1][2];
 const markers=[...t.matchAll(/(?:^|[：:；;，,、。！？!?]|公會|商業會|直接會員|的)([甲乙丙丁戊己])(?:會員公司|公司會員|會員|公司|行號)?(?=暫時|暫停|停|歇|已|正式|只有|欠|是|原|還|查|正常|繼續|從未|沒有停業|沒停業)/g)];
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
else root.verifiedCommercialClosureOral=route;
})(typeof window!=='undefined'?window:globalThis);
